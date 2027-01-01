# Ogleans

Save passages from articles, revisit them with gestures and translate paragraphs on demand. Collections work even when translation is disabled.

[简体中文](README.zh-CN.md) · [CI](https://github.com/styayur/ogleans/actions) · [Roadmap](https://github.com/styayur/ogleans/issues/24) · [Releases](https://github.com/styayur/ogleans/releases)

The [v0.1.0 release](https://github.com/styayur/ogleans/releases/tag/v0.1.0) contains Translation Kernel packages. For the Ogleans reading panel shown below, use the **v0.2.0-alpha.6** preview and its matching checksum file.

![Ogleans floating collection surface while built-in translation is disabled](docs/assets/collection-disabled.png)

## Install v0.2.0-alpha.6 on Chromium 120+

1. Download `ogleans-chromium-v0.2.0-alpha.6.zip` from the [alpha release](https://github.com/styayur/ogleans/releases/tag/v0.2.0-alpha.6). Check the ZIP against `SHA256SUMS.txt` before extracting.
2. Extract it and open `chrome://extensions`.
3. Enable Developer mode and choose **Load unpacked**.
4. Select the extracted folder containing `manifest.json`.
5. Open settings to choose translation mode, provider policies and gestures.
6. Open an ordinary HTTP(S) article. Use the extension popup, a shortcut or a configured gesture to activate Ogleans.

The Chrome Web Store is not part of this alpha. Restricted browser pages cannot be read.

## Default gestures

Use **Alt + primary drag** on an active page. Drag up to save a selection, down to open collections or up then right to toggle built-in translation. Keyboard equivalents are `Alt+Shift+S`, `Alt+Shift+C` and `Alt+Shift+T`.

Search and tag saved passages, add notes or export JSON, Markdown or bookmarks. Back up settings and collections before moving the unpacked extension. Chrome may assign a different ID.

![Ogleans settings showing translation modes, provider policies, gestures and collections](docs/assets/extension-settings-v0.2.0-alpha.1.png)

## Translation modes

| Mode       | Built-in scheduling | Gesture layer | Collections | Selection behavior                                                              |
| ---------- | ------------------- | ------------- | ----------- | ------------------------------------------------------------------------------- |
| `built-in` | Active              | Active        | Active      | Original text and Ogleans translation provenance when available                 |
| `external` | Off                 | Active        | Active      | Saved as a displayed selection; Ogleans never claims the original was recovered |
| `disabled` | Off                 | Active        | Active      | Normal page selection capture                                                   |

Ogleans does not inspect another extension's storage, credentials or private runtime messages. There is no universal cross-extension translation API, so external compatibility is passive. See [external translation mode](docs/external-translation.md).

## Privacy and security

- Only trusted extension contexts can read provider API keys and custom headers. Edit them in Options. The service worker makes provider requests.
- Content scripts never receive secrets.
- Translation happens only after an explicit user action.
- Provider requests reject redirects and omit browser credentials.
- Translation output is text, never executable markup.
- Collections stay in [extension IndexedDB](docs/STORAGE.md). Back up from Options before upgrading and protect the exported file as sensitive plaintext.
- Exports omit provider credentials and custom secret headers.
- Browser bookmark permission is optional and requested only when enabled.
- Ogleans does not request persistent all-site host access; provider origins remain optional.
- There is no telemetry, cloud sync or remote JavaScript.

Read [SECURITY.md](SECURITY.md) and [license boundaries](docs/licensing.md).

## Compatibility and limitations

- Chromium 120+ is the validated browser line.
- Firefox packaging is not validated and is not claimed.
- External translation extensions cannot be universally controlled; Ogleans ships passive coexistence, not private interop.
- Cross-origin iframes and shadow roots are outside the current page adapter.
- Text anchors cannot guarantee restoration after arbitrary page changes.
- Provider quality, availability and cost are external concerns.
- Image, PDF, EPUB, OCR, audio, AI chat, accounts, vocabulary training and cloud sync are intentionally out of scope.

## Development

```sh
pnpm install
pnpm exec playwright install chromium
pnpm check
pnpm format:check
pnpm benchmark
```

`pnpm check` runs lint, strict typecheck, unit/DOM/lifecycle tests, production builds, SDK/example verification and the real Chromium extension E2E suite.

## Architecture

<!-- architecture:overview:start -->

```mermaid
flowchart TB
  subgraph page[Page context]
    DOM[Article DOM]
    Adapter[HTML adapter and rules]
    Gesture[Gesture recognizer and floating UI]
    CollectionUI[Independent collection surface]
    Renderer[Text-only DOM renderer]
    DOM --> Adapter
    Adapter --> Renderer
    Gesture --> CollectionUI
  end

  subgraph core[Reusable reading core]
    Engine[Translation engine]
    Scheduler[Multi-provider scheduler]
    Store[Collection store and anchors]
    GestureAPI[Gesture and action API]
    Adapter --> Engine
    Engine --> Scheduler
    Gesture --> GestureAPI
    CollectionUI --> Store
  end

  subgraph worker[Trusted extension worker]
    Config[(Provider config and keys)]
    Providers[Google / OpenAI-compatible / Ollama]
    Local[(Local collections)]
    Exports[JSON / Markdown / bookmark export]
    Scheduler --> Config
    Config --> Providers
    Store --> Local
    Local --> Exports
  end

  Engine --> Renderer
  Providers -->|streamed plain-text results| Engine
```

<!-- architecture:overview:end -->

The page never receives provider secrets. The content script gets public settings only. Provider calls are made in the trusted service worker. Collection data is local until the user explicitly exports it.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full layer contracts and failure behavior.

## Documentation

- [Architecture](ARCHITECTURE.md)
- [Default shortcuts and gesture API](docs/gesture-api.md#default-mappings)
- [Provider scheduling](docs/provider-scheduling.md)
- [External translation mode](docs/external-translation.md)
- [Collection schema](docs/collection-schema.md)
- [Annotation and anchors](docs/annotation-anchors.md)
- [Bookmark integration](docs/bookmark-integration.md)
- [Migration](docs/migration-v0.2.md)
- [Browser E2E report](docs/e2e-report.md)
- [Performance](docs/performance.md)
- [Verification](docs/verification.md)

## License

Reusable packages, SDK, examples, documentation and test/build support are **MPL-2.0**. The browser application under `apps/browser-extension/` and its distributed bundle are **GPL-3.0-or-later**. Third-party dependencies retain their original licenses. See [NOTICE](NOTICE), [THIRD_PARTY.md](THIRD_PARTY.md) and [license boundaries](docs/licensing.md).

[Additional AGPL option for selected application files](APPLICATION-LICENSE.md)
