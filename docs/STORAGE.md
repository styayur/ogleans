# Collection storage and recovery

Baseline 53e85fd0a8e3af1252f37e75dfcc5ba53949eaf9 follows v0.2.0-alpha.2. The intervening changes concern dependency security, tests, guides and workflows. chrome.storage.local config and its credentials stay behind TRUSTED_CONTEXTS. The sender checks and manifest permissions are unchanged. Content scripts receive the existing public configuration and collection messages. Collection data includes sensitive original text, sources, translations, selectors, tags and notes. Translation jobs, ports and bounded working caches are transient. No chrome.storage.session, web storage, cookies, file database, SQLite or OPFS is required. Uninstalling or changing extension ID may remove access.

## Upgrade and recovery

Before changing versions, save JSON locally and keep the profile and extension ID. Never clear the browser origin. Open Options to create a framed JSON v2 backup. Use Stream to file above 96 MiB in a supported Chromium file picker. Protect the file as sensitive plaintext. SHA-256 detects damage and missing or reordered chunks, without authenticating the author.

Options accepts v1 JSON up to 64 MiB and v2 up to 10,000 items. Keep the v2 bytes unchanged, including newlines. Each frame has at most 32 rows with a 512 KiB target and a 4 MiB single-row ceiling. The total budget is 10,000 times (4 MiB + 1 KiB) plus 4 KiB. Available browser and device space can be lower. The inline v1 message path accepts 48 MiB. Markdown and bookmarks remain export-only.

The trusted Options page and MV3 worker serialize writes with Web Locks. IndexedDB ogleans.collections v2 adds the byDate index and stage store. Existing active items stay in place. For a first migration, read ogleans.collections.v1, translationKernel.collections or tk.collections in that order. A separate read must match all normalized records before activation. An interrupted attempt is checked again. Legacy keys are retained. Edits in old versions cannot overwrite an active collection. Alpha.3 cannot open database v2. Keep the newer reader to restore v2 backups and keep a separate pre-upgrade export for rollback.

Restore verifies staged records in independent transactions. Replace requires confirmation and replaces the entire collection. Merge keeps the newer updatedAt per ID and imported ties win. Cancellation, corruption, excess rows and quota errors leave the original intact. After a closed tab, reopen Options and select the file again. A fresh restore discards incomplete staging. Allow space for the live and staged copies. Browser storage can be evicted. No persistence permission is added.

## Qualification

Windows Chromium, synthetic bilingual field journals, 10,000 records. Formatted v1 was 33,195,880 bytes and failed on alpha.3. The new inline path restored it. A 313-frame v2 file of 24,236,787 bytes matched byte for byte after replacement, worker stop, browser restart and merge. SHA-256 was 132b2cf8b297f54a1adcc47455c35926bea360507e8c20a668e28086945fed43. Single observations in ms for first page, search and offset 9,700 were 351 / 338 / 391 before and 11.6 / 355.1 / 107.1 after. Date paging uses an index cursor. Text and tag filtering still scans the collection. The earlier alpha.3 baseline follows.

Windows Chromium 1260 single-run ms. Batch includes normalization and annotation generation and the first batch includes startup. Old columns are raw storage calls.

| Rows  | Old write / read                               | Import             | Single write / read |
| ----- | ---------------------------------------------- | ------------------ | ------------------- |
| 100   | 31.8 / 1.5                                     | 69.5               | 1.8 / 0.7           |
| 5000  | 153.2 / 67.2                                   | 411.8              | 2.1 / 1.1           |
| 10000 | 11808891 bytes rejected against 10485760 quota | outside import cap | not measured        |

An intermediate whole-list lookup took 148 / 145 ms at 5000 rows. Indexed lookup removes that scan. No autosave timer. Run pnpm check after installing Chromium. The extension suite injects a quota failure, stops the MV3 worker via CDP, verifies the previous item and writes again in a fresh worker. Provider availability and browser-store distribution are outside these measurements.

The alpha.5 follow-up accepts long legacy percent-encoded anchors only when they match the exact selection. Arbitrary fragments retain their 4096-character limit. The previous inline importer could save an unreadable 10,000-character Chinese selection or admit an oversized timestamp. The collection adapter now checks the canonical backup budget before replacing live rows. Reopen with this reader to recover a long generated fragment. Preserve the original file if a malformed record must be corrected.
