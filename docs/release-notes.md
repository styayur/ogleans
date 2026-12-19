# Ogleans v0.2.0-alpha.5

This patch also recovers older generated anchors for long multilingual passages and checks the backup row budget on writes.

A Chromium MV3 reading layer with replaceable translation and independent local collections.

This alpha adds framed JSON backups, cancellable staged restore and indexed collection pages. Export from Options before changing versions. Use Stream to file for backups over 96 MiB. Earlier readers cannot open the new database or framed JSON. Keep a JSON backup and the same extension ID. The old key remains a point-in-time recovery copy. Downgrades cannot see new changes. See [migration and capacity limits](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.5/docs/STORAGE.md). No new permissions are requested.

Source is identified by the `v0.2.0-alpha.5` tag. The release workflow runs formatting, lint, typecheck, unit tests, builds, SDK examples, the real Chromium extension suite, the production dependency audit and package checksum verification before publication.

- Three independent layers: gestures, translation scheduling and collections.
- Explicit translation modes: `built-in`, `external` and `disabled`.
- Configurable mouse gestures, keyboard alternatives, conflict detection and floating controls.
- Concurrent multi-provider paragraph scheduling with bounded concurrency and rate windows.
- Round-robin, weighted, language-aware, manual and primary/fallback distribution.
- Streaming partial completion with stable source order.
- Independent W3C-compatible collection records, robust anchors, tags, notes, search, JSON import and export, Markdown export.
- Optional native browser bookmark export that preserves existing bookmarks, plus permission-free HTML fallback.
- v1 configuration migration and legacy collection-key support.
- English and Chinese README, migration guide, API/schema documentation, performance data and real Chromium E2E evidence.

## Downloads

`ogleans-chromium-v0.2.0-alpha.5.zip`: extract, open `chrome://extensions`, enable Developer mode and load unpacked.

`ogleans-sdk-v0.2.0-alpha.5.zip`: reusable ESM library and TypeScript declarations.

`SHA256SUMS.txt`: verify both ZIPs.

## Known limitations

Chromium is validated. Firefox packaging is not validated and is not claimed as supported. Other translation extensions cannot be universally controlled; Ogleans offers passive external mode and user-mediated display capture. Cross-origin iframes, shadow roots, provider service quality and arbitrary page-change anchor restoration remain external or explicitly limited. No cloud sync, accounts, telemetry, AI chat, TTS/STT, OCR, vocabulary training or full knowledge management are included.

Full architecture, API, collection schema, tests and compatibility: [README](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.5/README.md), [E2E report](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.5/docs/e2e-report.md), [performance](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.5/docs/performance.md) and [migration](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.5/docs/migration-v0.2.md).
