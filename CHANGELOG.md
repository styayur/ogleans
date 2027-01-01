# Changelog

## 0.2.0-alpha.6

Clarify how provider credentials are used and excluded from configuration exports in Chromium Options. Update the backup and migration guides, build tooling and release verification. Keep alpha.5 permissions, storage formats and SDK APIs.

## 0.2.0-alpha.5

Read long generated text fragments from earlier JSON imports. Refuse records outside the framed backup budget before committing them, including oversized translation metadata.

## 0.2.0-alpha.4

Back up large collections from Options with checked JSON chunks. Stage imports before atomic merge or replacement. Verify legacy data before activating it and page by date in IndexedDB. No permission changes.

## 0.2.0-alpha.3

Move collections to extension IndexedDB, preserve trusted configuration access and retain recovery copies.

## 0.2.0-alpha.2 — 2026-12-03

- Ship the segmenter ReDoS fix in the Chromium extension and reusable SDK.
- Escape reflected text in the development fixture server and retain browser regression coverage.
- Include the dependency security updates and their regression checks merged since alpha.1.
- Keep the Chromium alpha support scope and publish both packages with SHA-256 checksums.

## 0.2.0-alpha.1 — 2026-11-07

- Renamed the project and extension identity to Ogleans while retaining the reusable Translation Kernel v1 APIs.
- Added independent gesture, collection and multi-provider scheduler packages.
- Added explicit built-in, external and disabled translation modes.
- Added configurable mouse gestures, keyboard alternatives, conflict detection, floating selection controls and a borderless collection surface.
- Added concurrent paragraph scheduling with global/provider concurrency, rate windows, retry, fallback, cancellation and ordered partial rendering.
- Added independent W3C-compatible collections with text anchors, Text Fragments, search, tags, notes, editing, deletion, JSON/Markdown import/export and backup.
- Added optional native browser bookmark export and permission-free HTML bookmark fallback.
- Added v1 configuration migration and legacy collection-key migration.
- Added English/Chinese documentation, API/schema specifications, browser E2E coverage, performance data and a release workflow.

## 0.1.0 — 2026-10-08

- Introduced the TypeScript translation microkernel and version 1 public contracts.
- Added HTML semantic discovery, incremental mutation handling and reversible pure-text rendering.
- Added bounded caching, batch scheduling, cancellation, timeout, retry and fallback.
- Added Google convenience, OpenAI-compatible and Ollama-compatible provider examples.
- Added minimal Chromium MV3 popup/settings, keyboard commands and portable config.
- Added isolated typed events, safe URL actions, memory adapter and external bridge projections.
- Added deterministic unit, DOM and real-extension E2E tests, CI, dependency updates and benchmarks.
- Defined MPL library and GPL application boundaries under the studio license policy.
