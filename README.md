# clafer.org Website

Static site for the [Clafer](https://clafer.org) lightweight modeling language, built with [Astro](https://astro.build) and Tailwind CSS.

## Local Development

```bash
npm ci            # install exact locked dependencies (scripts disabled via .npmrc)
npm run dev       # http://localhost:4321
npm run check     # Astro type and template diagnostics
npm run build     # production build into dist/
npm run preview   # preview built site
```

Pull requests and deployments verify dependency locks (`node scripts/check-dependencies.mjs`), npm registry signatures (`npm audit signatures`), and Astro type/template checks before building the site.

To test subpath deployment (as hosted on GitHub Pages without a custom domain):

```bash
SITE_URL=https://gsdlab.github.io SITE_BASE=/clafer-website/ npm run build
```

## Publishing a New Release Post

Add a Markdown file to `src/content/posts/YYYY-MM-your-slug.md`:

```markdown
---
title: "Clafer tools and web tools 0.7.0 released: ..."
date: 2027-01-15
author: "Michał Antkiewicz"
authorUrl: "https://uwaterloo.ca/waterloo-intelligent-systems-engineering-lab/profiles/michal-antkiewicz"
version: "0.7.0"
shortTitle: "Short summary shown in the homepage Latest News list"
summary: "One or two sentence summary shown on the homepage and Releases archive."
year: "2027"
month: "01"
postSlug: "clafer-tools-and-web-tools-070-released"
legacyPath: "/2027/01/clafer-tools-and-web-tools-070-released.html"
---

Release announcement content in standard Markdown. Fenced `clafer` code blocks are syntax-highlighted at build time using the TextMate grammar from `gsdlab/clafer-vscode`.
```

Adding a release post automatically updates:
- The **Latest News** list on the homepage
- The current version badge on `/install/`
- The `/releases/` archive and `/rss.xml` feed

## Publishing Versioned Manuals for a New Release

Manuals stay in their source repositories (`gsdlab/clafer` and `gsdlab/clafer-java`, formerly `gsdlab/chocosolver`) as the single source of truth and are fetched at build time by `scripts/sync-manuals.mjs` from immutable commit SHAs pinned in `src/data/manuals.json` (verified by SHA-256).

- The latest stable release is served at unversioned paths (`/documentation/` and `/documentation/<slug>/`), while every published release also has immutable versioned URLs (`/documentation/<version>/` and `/documentation/<version>/<slug>/`).
- To add a new release (for example `0.7.1` once tagged):
  1. Add a new version entry to `src/data/manuals.json` (with each repo's release `tag`, 40-char `commit` SHA, and `manuals` list) and set `defaultVersion` to the new release.
  2. Run `node scripts/sync-manuals.mjs --update-hashes` to fetch the release-tag sources, record their SHA-256 hashes in `src/data/manuals.json`, and verify all internal links and heading anchors.
  3. Run `npm run check && npm run build && node scripts/check-built-site.mjs`.
  - For offline development, pass `CLAFER_REPO_DIR=/path/to/clafer CHOCOSOLVER_REPO_DIR=/path/to/chocosolver` to read the pinned commits from local git checkouts instead of GitHub.

## URL Compatibility

All legacy Blogger URLs from 2012–2026 are preserved so existing links and academic citations do not break:
- All 62 historical posts render directly at `/YYYY/MM/<slug>.html`
- `/p/about.html`, `/p/examples.html`, `/p/documentation.html`, `/p/software.html`, `/p/people.html`, and `/p/publications.html` redirect cleanly to their modern paths

## Enabling `clafer.org`

This repository lives at `gsdlab/clafer-website` and currently publishes to its GitHub Pages project URL (`https://gsdlab.github.io/clafer-website/`). Coordinate the following domain cutover steps with Michał (the domain owner).

1. In **Settings → Pages**, verify **Source** is set to **GitHub Actions** and that the project URL builds and serves correctly. Restrict the `github-pages` environment to deployments from `main` (skip required reviewers for now).
2. [Verify ownership of the domain for the `gsdlab` GitHub organization](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages). Keep the verification TXT record in place. Do this before pointing the web-serving DNS records at GitHub, and avoid wildcard DNS records.
3. In the repository's **Settings → Pages → Custom domain**, save the chosen canonical host (`clafer.org` or `www.clafer.org`) **before changing DNS**. Also create `public/CNAME` containing that same host and deploy `main`. In this repository, the file tells the build workflow to use the custom origin and `SITE_BASE=/`; it does **not** register the domain with GitHub Pages. [GitHub ignores CNAME files for custom Actions publishing workflows](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), so both the Pages setting and our build configuration must agree.
4. Point DNS records at the registrar to GitHub Pages, replacing conflicting Blogger records:
   - Apex `A` records for `clafer.org`:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - `CNAME` record for `www`: `gsdlab.github.io`
5. Enable **Enforce HTTPS** in **Settings → Pages** once the certificate is available. With both apex and `www` DNS configured, check that GitHub redirects the alternate host to the canonical one.
6. Check the homepage, a historical `.html` article, a `/p/*.html` redirect, and an unknown URL over HTTPS. Confirm assets load, the unknown URL returns a real 404, and canonical URLs, sitemap entries, RSS links, and agent-reference links all use the chosen host. Check `/robots.txt` at the origin root and submit `/sitemap.xml` in the search-console properties for the domain.

On the project URL, `/clafer-website/robots.txt` is not the origin's robots policy; crawlers read `https://gsdlab.github.io/robots.txt`. After the custom-domain cutover, the generated file will be at the correct origin-root location.

If a cutover must be rolled back, restore the previous hosting/DNS arrangement before removing the Pages custom-domain association. Do not leave DNS pointing at an unclaimed Pages site.
