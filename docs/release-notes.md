# Ogleans v0.2.0-alpha.6

The Chromium Options page now explains where you can edit API keys and custom headers, how the service worker uses them, and why they are absent from configuration exports. When you move a configuration to another profile, enter those values again in Options.

The [migration guide](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.6/docs/migration-v0.2.md) distinguishes configuration from collection backups. The [provider guide](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.6/docs/provider-api.md) explains what content scripts receive. This preview also includes updates to the build tools, dependency checks and release verification. For the additional license option on selected source files, see [APPLICATION-LICENSE.md](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.6/APPLICATION-LICENSE.md).

## Install or update

1. Download `ogleans-chromium-v0.2.0-alpha.6.zip` and `SHA256SUMS.txt`. Match the ZIP's SHA-256 digest to its entry before extracting it.
2. For a first installation, open `chrome://extensions`, enable Developer mode and choose **Load unpacked**. Select the folder containing `manifest.json`.
3. For an existing unpacked installation, export your collections first. Keep the same folder and extension ID when replacing the files, then reload the extension. See [storage and recovery](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.6/docs/STORAGE.md) before downgrading.

The extension targets Chromium 120 and later. This preview keeps the permissions and storage formats from alpha.5. Firefox packaging remains unverified.

## SDK and source

`ogleans-sdk-v0.2.0-alpha.6.zip` contains the ESM library and TypeScript declarations. Its public API is unchanged. Both archives use [the same source tag](https://github.com/styayur/ogleans/tree/v0.2.0-alpha.6). The [README](https://github.com/styayur/ogleans/blob/v0.2.0-alpha.6/README.md) covers gestures, translation modes and local collections.
