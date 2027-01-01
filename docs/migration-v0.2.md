# Migrating Translation Kernel v0.1 to Ogleans v0.2

## Configuration

Ogleans accepts `schemaVersion: 1` configuration and migrates it to `schemaVersion: 2` when loaded.

Preserved fields:

- source and target language;
- display mode and placement;
- provider definitions, base URLs, model names, keys, headers and timeouts;
- primary and fallback provider IDs;
- site rules;
- custom URL actions.

New defaults added by migration:

- translation mode `built-in`;
- round-robin strategy;
- global concurrency `3`;
- one retry and a 20-second scheduler timeout;
- provider concurrency `1` and weight `1`;
- default gesture and keyboard mappings;
- collection dictionary and bookmark settings;
- optional bookmarks disabled.

After migration, configuration validation still applies. Invalid or unsafe entries reject rather than silently becoming permissive. Exported configuration remains secret-redacted.

## Stored collections

Ogleans v0.2.0-alpha.6 stores collections in the `ogleans.collections` IndexedDB database (version 2). When migrating for the first time, it reads the first available key from `chrome.storage.local` in this order:

- `ogleans.collections.v1`
- `translationKernel.collections`
- `tk.collections`

Ogleans reads the migrated records back and verifies them before activating the collection. The old keys remain as snapshots. They do not track later edits. See [Collection storage and recovery](STORAGE.md) for backup formats, size limits and restore options.

## Translation nodes

Generated translation nodes are page-session data and are not stored. Restore or reload the page after changing extension identity or path. No page-history database exists.

## Unpacked extension IDs

Repository rename does not by itself define browser compatibility. For an unpacked Chrome extension, the extension ID may depend on the installation path. If moving from the old folder to a new one changes that ID, local extension storage may not be visible in the new installation.

Before moving an unpacked installation:

1. Export configuration without secrets.
2. Use **Backup JSON** for collections.
3. Load Ogleans from its new folder.
4. In Options, choose **Import configuration** and review the settings. Importing a full configuration replaces the provider entries in the form.
5. Re-enter provider API keys and custom headers, then click **Save settings**.
6. Use **Import collection** to restore your collection backup.

There is no claim that an unpacked extension ID can always be preserved across arbitrary path or packaging changes.

## Rollback

Configuration still uses the `config` key. Keep a backup made with the earlier version before upgrading. Alpha.3 cannot open database version 2. To restore a framed JSON v2 backup, keep a copy of a compatible reader such as alpha.5. A v0.1 build does not understand collection records or v2 configuration fields.

## Firefox

Firefox packaging was not independently validated for v0.1 or v0.2. Migration does not add a Firefox support claim.
