// SPDX-License-Identifier: GPL-3.0-or-later
import {
  COLLECTION_EXPORT_TYPE,
  MAX_COLLECTION_ROW_BYTES,
  checkBackupSize,
  normalizeImported,
  validateStoredItem,
  type CollectionItem,
} from '../../../packages/collection/src/index';
import { CollectionDatabase } from './collection-database';

// Options runs on the trusted extension origin. No backup bytes cross the MV3
// messaging boundary. The worker and this page serialize mutations on one lock.
const storage = new CollectionDatabase(
  chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' }),
);
const maxItems = 10000;
const maxRow = MAX_COLLECTION_ROW_BYTES;
const maxFrame = maxRow + 1024;
const maxBytes = maxItems * maxFrame + 4096;
const prefix =
  '{"type":"' + COLLECTION_EXPORT_TYPE + '","schemaVersion":2,"chunks":[\n';
const encoder = new TextEncoder();
async function digest(data: string) {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(data));
  return Array.from(new Uint8Array(hash), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('');
}
function requireValid(ok: unknown): asserts ok {
  if (!ok)
    throw Error(
      'Invalid, incomplete or oversized backup. Original collection retained.',
    );
}
function transaction<T>(
  db: IDBDatabase,
  store: string,
  mode: IDBTransactionMode,
  work: (s: IDBObjectStore) => IDBRequest<T>,
) {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(store, mode);
    tx.onabort = () => reject(tx.error ?? Error('Backup transaction aborted'));
    try {
      const r = work(tx.objectStore(store));
      tx.oncomplete = () => resolve(r.result);
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}
function checked(item: unknown) {
  const row = validateStoredItem(item);
  checkBackupSize(row);
  return row;
}
export async function backup(
  write: (part: string) => Promise<void>,
  signal: AbortSignal,
) {
  return storage.transfer(async (db) => {
    await write(prefix);
    const hashes: string[] = [];
    let last: string | undefined;
    let count = 0;
    let limit = 32;
    while (true) {
      signal.throwIfAborted();
      const batch: CollectionItem[] = await transaction(
        db,
        'items',
        'readonly',
        (s) =>
          s.getAll(
            last === undefined ? undefined : IDBKeyRange.lowerBound(last, true),
            limit,
          ),
      );
      if (!batch.length) break;
      let payload: CollectionItem[] = [];
      let size = 0;
      async function flush() {
        if (!payload.length) return;
        const hash = await digest(JSON.stringify(payload));
        await write(
          (hashes.length ? ',\n' : '') +
            JSON.stringify({ index: hashes.length, hash, items: payload }),
        );
        hashes.push(hash);
        payload = [];
        size = 0;
      }
      for (const item of batch) {
        const row = checked(item);
        const bytes = encoder.encode(JSON.stringify(row)).length + 1;
        if (size + bytes > 512 * 1024) await flush();
        requireValid(++count <= maxItems);
        payload.push(row);
        size += bytes;
        last = row.id;
        if (bytes > 128 * 1024) limit = 2;
      }
      await flush();
    }
    signal.throwIfAborted();
    const seal = await digest(JSON.stringify({ count, hashes }));
    await write('\n],"count":' + count + ',"seal":"' + seal + '"}');
    return count;
  });
}
async function* lines(file: File) {
  const reader = file.stream().getReader();
  const decode = new TextDecoder('utf-8', { fatal: true });
  let line = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      const parts = decode.decode(value, { stream: true }).split('\n');
      line += parts[0];
      for (const next of parts.slice(1)) {
        requireValid(line.length <= maxFrame);
        yield line;
        line = next;
      }
      requireValid(line.length <= maxFrame);
    }
    yield line + decode.decode();
  } finally {
    await reader.cancel();
  }
}
async function stage(db: IDBDatabase, rows: CollectionItem[]) {
  await transaction(db, 'stage', 'readwrite', (store) => {
    for (const item of rows) store.add(item);
    return store.count();
  });
  // Independent transaction before activation. Never treat a partial stage as live.
  const copies = await new Promise<unknown[]>((resolve, reject) => {
    const tx = db.transaction('stage');
    const reads = rows.map((row) => tx.objectStore('stage').get(row.id));
    tx.oncomplete = () => resolve(reads.map((r) => r.result));
    tx.onabort = () => reject(tx.error);
  });
  requireValid(JSON.stringify(copies) === JSON.stringify(rows));
}

function publish(
  db: IDBDatabase,
  mode: 'merge' | 'replace',
  expected: number,
  signal: AbortSignal,
) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(['items', 'stage'], 'readwrite');
    const dest = tx.objectStore('items'),
      source = tx.objectStore('stage');
    const cancel = () => {
      try {
        tx.abort();
      } catch {
        /* already committed */
      }
    };
    signal.addEventListener('abort', cancel, { once: true });
    let reason: unknown;
    tx.onabort = () => {
      signal.removeEventListener('abort', cancel);
      reject(reason ?? tx.error ?? Error('Restore interrupted'));
    };
    tx.oncomplete = () => {
      signal.removeEventListener('abort', cancel);
      resolve();
    };
    if (mode === 'replace') dest.clear();
    let moved = 0;
    const cursor = source.openCursor();
    cursor.onsuccess = () => {
      const item = cursor.result;
      if (!item) {
        const count = dest.count();
        count.onsuccess = () => {
          if (moved !== expected || count.result > maxItems) {
            reason = Error(
              'Restore count mismatch or merge exceeds 10,000 items',
            );
            tx.abort();
            return;
          }
          source.clear();
        };
        return;
      }
      moved++;
      const row: CollectionItem = item.value;
      if (mode === 'replace') {
        try {
          dest.add(row);
          item.continue();
        } catch (error) {
          reason = error;
          tx.abort();
        }
        return;
      }
      const current = dest.get(row.id);
      current.onsuccess = () => {
        try {
          if (
            !current.result ||
            checked(current.result).updatedAt <= row.updatedAt
          )
            dest.put(row);
          item.continue();
        } catch (error) {
          reason = error;
          tx.abort();
        }
      };
    };
  });
}

export async function restore(
  file: File,
  mode: 'merge' | 'replace',
  signal: AbortSignal,
) {
  requireValid(file.size > 0 && file.size <= maxBytes);
  return storage.transfer(async (db) => {
    signal.throwIfAborted();
    const clear = () => transaction(db, 'stage', 'readwrite', (s) => s.clear());
    await clear();
    let count = 0;
    try {
      if ((await file.slice(0, prefix.length).text()) === prefix) {
        const hashes: string[] = [];
        let ended = false,
          started = false,
          empty = false,
          comma = false;
        for await (const line of lines(file)) {
          signal.throwIfAborted();
          requireValid(!ended && encoder.encode(line).length <= maxFrame);
          if (!started) {
            requireValid(line + '\n' === prefix);
            started = true;
            continue;
          }
          if (line.startsWith('],')) {
            const seal = await digest(JSON.stringify({ count, hashes }));
            requireValid(
              !comma &&
                line === '],"count":' + count + ',"seal":"' + seal + '"}',
            );
            ended = true;
            continue;
          }
          if (!line) {
            requireValid(!count && !empty);
            empty = true;
            continue;
          }
          requireValid(!empty && (!count || comma));
          comma = line.endsWith(',');
          const frame = JSON.parse(comma ? line.slice(0, -1) : line);
          requireValid(
            frame.index === hashes.length &&
              Array.isArray(frame.items) &&
              frame.items.length > 0 &&
              frame.items.length <= 32,
          );
          requireValid((count += frame.items.length) <= maxItems);
          const hash = await digest(JSON.stringify(frame.items));
          requireValid(frame.hash === hash);
          const rows = frame.items.map(checked);
          requireValid(JSON.stringify(rows) === JSON.stringify(frame.items));
          await stage(db, rows);
          hashes.push(hash);
        }
        requireValid(ended);
      } else {
        // Older releases returned a single string through Chrome messaging.
        requireValid(file.size <= 64 * 1024 * 1024);
        const json = JSON.parse(
          new TextDecoder('utf-8', { fatal: true }).decode(
            await file.arrayBuffer(),
          ),
        );
        const items = Array.isArray(json)
          ? json
          : json?.schemaVersion === 1 && json?.type === COLLECTION_EXPORT_TYPE
            ? json.items
            : null;
        requireValid(Array.isArray(items) && items.length <= maxItems);
        const now = new Date().toISOString();
        count = items.length;
        for (let i = 0; i < count; i += 32) {
          signal.throwIfAborted();
          await stage(
            db,
            items
              .slice(i, i + 32)
              .map((v: unknown) => checked(normalizeImported(v, now))),
          );
        }
      }
      signal.throwIfAborted();
      await publish(db, mode, count, signal);
      return count;
    } catch (error) {
      await clear().catch(() => {});
      throw error;
    }
  });
}
