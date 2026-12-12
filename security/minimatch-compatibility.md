# Development glob dependency remediation

GHSA-g3hv-75wg-m249 affects minimatch >=7 and <11.0.1. GHSA-cf2h-pxjq-68xw
affects 11.0.0 through 11.0.6, and GHSA-c859-jr93-m5j4 affects 7.4.0 through
11.0.7. Later advisories extend the affected v11 range through 11.0.11.
The TypeScript-ESLint and ESLint consumers resolve minimatch 11.0.12, which
supports the repository's Node 22/24 runners.

These dependencies classify checked-in source/config paths during linting and
TypeScript project discovery; they are not imported by product runtime source.
The security concern is malicious glob preprocessing with optimizationLevel 2.
The targeted consumers use the modern named `Minimatch`/`minimatch` APIs, which
remain available in v11. CI runs the actual lint, compiler and build/browser
suite, plus the bounded compatibility fixture below. No forced peer resolution,
blanket audit ignore, or vulnerable version downgrade is used.

`verify-minimatch.mjs` resolves minimatch from each affected installed consumer
and verifies named APIs, brace/globstar/exclusion behavior, and bounded
optimization-level-2 preprocessing. Run it from the package directory after a
frozen-lockfile install. The checked lockfile is the installed-version authority.

References:

- https://github.com/advisories/GHSA-g3hv-75wg-m249
- https://github.com/advisories/GHSA-cf2h-pxjq-68xw
- https://github.com/advisories/GHSA-c859-jr93-m5j4
- https://github.com/advisories/GHSA-3924-r96c-gp9w
- https://github.com/isaacs/minimatch/security/advisories/GHSA-49wm-jrhm-7jr8
