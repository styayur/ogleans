# Collection storage and recovery

Baseline 53e85fd0a8e3af1252f37e75dfcc5ba53949eaf9 follows v0.2.0-alpha.2. The intervening changes concern dependency security, tests, guides and workflows. chrome.storage.local config and its credentials stay behind TRUSTED_CONTEXTS. The sender checks and manifest permissions are unchanged. Content scripts receive the existing public configuration and collection messages. Collection data includes sensitive original text, sources, translations, selectors, tags and notes. Translation jobs, ports and bounded working caches are transient. No chrome.storage.session, web storage, cookies, file database, SQLite or OPFS is required. Uninstalling or changing extension ID may remove access.

The worker opens ogleans.collections v1 on first collection access. collection-database.ts reads ogleans.collections.v1, translationKernel.collections or tk.collections in priority order. It applies the existing import normalization and inserts records by ID with the schema marker in one transaction. Duplicate IDs abort. After commit, a fresh read compares every normalized row. Legacy keys remain available. A worker restart reopens the database. Only the worker writes. CollectionStore serializes mutations, using optional count, find and change methods for single items. Existing load/save adapters remain supported. Bulk import is atomic. Full search and export still materialize the collection.

Export JSON before upgrading, uninstalling or downgrading. Restore with JSON import and check counts and sources. Markdown and bookmarks are existing export formats, not lossless restore formats. The existing import message limit is 10,000,000 characters and the collection limit is 10,000 entries. Keep smaller backups as the collection grows. Downgrades see only the original values. On quota errors or corrupt data stop editing and keep the original profile. Never clear global storage. The extension origin is separate from Pages. An estimate would not measure the chrome.storage.local limit. No additional permissions or persistence request are needed.

## Chromium measurements

With unpacked dist/chromium in a disposable persistent context, use 1,100 ASCII characters per item, a numeric string ID and example.org source. Measure chrome.storage.local set/get versus collection.import replace, update note and get through options.html. Windows Chromium 1260 single-run ms. Batch includes normalization and annotation generation and the first batch includes startup. Old columns are raw storage calls.

| Rows  | Old write / read                               | Import             | Single write / read |
| ----- | ---------------------------------------------- | ------------------ | ------------------- |
| 100   | 31.8 / 1.5                                     | 69.5               | 1.8 / 0.7           |
| 5000  | 153.2 / 67.2                                   | 411.8              | 2.1 / 1.1           |
| 10000 | 11808891 bytes rejected against 10485760 quota | outside import cap | not measured        |

An intermediate whole-list lookup took 148 / 145 ms at 5000 rows. Indexed lookup removes that scan. No autosave timer. Run pnpm check after installing Chromium. The extension suite injects a quota failure, stops the MV3 worker via CDP, verifies the previous item and writes again in a fresh worker. Provider availability and browser-store distribution are outside these measurements.
