# Build Dependency Security Triage

This repository builds a **purely static site** (`output: 'static'`) hosted on GitHub Pages. No Astro server, SSR adapter, upload endpoint, or runtime image optimizer runs in production. All build-time assets (Markdown posts, SVG components, PNG logo) are repository-owned and reviewed in Git.

## Resolved Advisories (Upgraded Toolchain)

| Package | Previous | Updated | Notes |
| :--- | :--- | :--- | :--- |
| `astro` | `5.18.2` | `7.5.3` | Resolves upstream Astro 5.x advisories, upgrades bundled `sharp` to `0.35.6` and `zod` to `4.6.7`, and removes `esbuild` (Vite 8). |
| `@astrojs/rss` | `4.0.17` | `4.0.20` | Current release compatible with Astro 7. |
| `tailwindcss` / `@tailwindcss/vite` | `4.1.18` | `4.3.5` | Latest Tailwind CSS v4. |
| `@tailwindcss/typography` | `0.5.19` | `0.5.20` | Kept at latest release (not downgraded). |
| `postcss-selector-parser` | `6.0.10` | `6.1.6` (override) | Same-major 6.x fix for `GHSA-rj75-hqrm-r3gf` / `GHSA-67xj-gfww-g738` pinned by `@tailwindcss/typography`. |

CI workflows (`.github/workflows/check.yml`, `.github/workflows/deploy.yml`, and `.github/workflows/link-check.yml`) were updated to Node 24 LTS to satisfy Astro 7's `node >= 22.23.4` engine requirement.

## Supply-Chain Locking & Hardening

- **Exact manifest pins:** `package.json` pins exact versions (no `^` or `~` ranges) for all direct `dependencies`, `devDependencies`, and `overrides`.
- **Complete SHA-512 lockfile integrity:** Every non-bundled entry in `package-lock.json` is pinned to `https://registry.npmjs.org/` with a `sha512-` integrity digest, verified on every CI run via `node scripts/check-dependencies.mjs` and `npm audit signatures`.
- **Install scripts disabled:** `.npmrc` sets `ignore-scripts=true`, `save-exact=true`, `package-lock=true`, and `registry=https://registry.npmjs.org/`. CI workflows additionally invoke `npm ci --ignore-scripts`.
- **Pinned GitHub Actions:** All workflow actions are pinned to immutable 40-character commit SHAs with least-privilege `contents: read` workflow permissions and `persist-credentials: false` on checkout.
- **Dependabot cooldown:** `.github/dependabot.yml` enforces a 7-day `cooldown` on routine `npm` and `github-actions` version updates (while allowing security updates immediately) and uses `versioning-strategy: increase` to preserve exact pins.

## Remaining Accepted Build-Time Exceptions

| Transitive Chain | Advisories | Applicability & Disposition |
| :--- | :--- | :--- |
| `astro@7.5.3` → `svgo@4.1.0` → `css-select@6.0.0` → `css-what@7.0.0`, `domutils@3.2.2` | `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff`, `GHSA-42h4-gpjh-8xhf`, `GHSA-qx47-vpjg-465w` (and related `domutils` DoS advisories) | **Not exploitable at runtime:** `svgo` is a build-time-only transitive dependency of Astro and never processes untrusted visitor input on this static site. The upstream fixes require breaking major bumps (`css-what@8.x`, `domutils@4.x`) inside `svgo`; forcing overrides risks breaking `svgo` internals. Tracked for automatic resolution via `.github/dependabot.yml` once `svgo` / `astro` ship compatible updates. |
