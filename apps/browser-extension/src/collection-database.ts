// SPDX-License-Identifier: GPL-3.0-or-later
import {
  validateStoredItem,
  type CollectionItem,
  type CollectionStorage,
} from '../../../packages/collection/src/index';

const legacyKeys = [
  'ogleans.collections.v1',
  'translationKernel.collections',
  'tk.collections',
];

function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('ogleans.collections', 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      request.result.createObjectStore('items', { keyPath: 'id' });
      request.result.createObjectStore('meta');
    };
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Close older extension pages and retry'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
  });
}

function transact<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  run: (items: IDBObjectStore, meta: IDBObjectStore) => IDBRequest<T>,
) {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(['items', 'meta'], mode);
    tx.onabort = () =>
      reject(tx.error ?? new Error('Collection transaction aborted'));
    try {
      const request = run(tx.objectStore('items'), tx.objectStore('meta'));
      tx.oncomplete = () => resolve(request.result);
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}

async function initialize() {
  const db = await open();
  try {
    const marker: unknown = await transact(db, 'readonly', (_, meta) =>
      meta.get('schema'),
    );
    if (marker === 1) return db;
    if (marker !== undefined) throw new Error('Unknown collection schema');
    const values = await chrome.storage.local.get(legacyKeys);
    const key = legacyKeys.find((k) => values[k] !== undefined);
    const source: unknown = key ? values[key] : [];
    if (!Array.isArray(source))
      throw new Error('Invalid collection. Original retained');
    const records = source.map(validateStoredItem);
    await transact(db, 'readwrite', (store, meta) => {
      for (const item of records) store.add(item);
      return meta.add(1, 'schema');
    });
    const rows: CollectionItem[] = await transact(db, 'readonly', (store) =>
      store.getAll(),
    );
    const found = new Map(rows.map((item) => [item.id, item]));
    if (
      rows.length !== records.length ||
      records.some(
        (item) => JSON.stringify(found.get(item.id)) !== JSON.stringify(item),
      )
    )
      throw new Error('Collection verification failed. Original retained');
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export class CollectionDatabase implements CollectionStorage {
  private connection?: Promise<IDBDatabase>;
  constructor(private readonly ready: Promise<void>) {}

  private async database() {
    await this.ready;
    this.connection ??= initialize()
      .then((db) => {
        db.onversionchange = () => {
          db.close();
          this.connection = undefined;
        };
        db.onclose = () => {
          this.connection = undefined;
        };
        return db;
      })
      .catch((error: unknown) => {
        this.connection = undefined;
        throw error;
      });
    return this.connection;
  }

  async load(): Promise<CollectionItem[]> {
    const rows: CollectionItem[] = await transact(
      await this.database(),
      'readonly',
      (store) => store.getAll(),
    );
    for (const row of rows) validateStoredItem(row);
    return rows;
  }

  async find(id: string): Promise<CollectionItem | undefined> {
    const row: unknown = await transact(
      await this.database(),
      'readonly',
      (store) => store.get(id),
    );
    return row === undefined ? undefined : validateStoredItem(row);
  }

  async count() {
    return transact(await this.database(), 'readonly', (store) =>
      store.count(),
    );
  }

  async change(id: string, item?: CollectionItem) {
    await transact(await this.database(), 'readwrite', (store) => {
      if (item) store.put(item);
      else store.delete(id);
      return store.getKey(id);
    });
  }

  async save(items: CollectionItem[]) {
    // Only explicit bulk imports replace the set. A duplicate id aborts the whole transaction.
    await transact(await this.database(), 'readwrite', (store) => {
      store.clear();
      for (const item of items) store.add(item);
      return store.count();
    });
  }
}
