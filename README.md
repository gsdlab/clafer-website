# clafer.org Website

Static site for the [Clafer](https://clafer.org) lightweight modeling language, built with [Astro](https://astro.build) and Tailwind CSS.

## Local Development

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # production build into dist/
npm run preview   # preview built site
```

To test subpath deployment (as hosted on GitHub Pages without a custom domain):

```bash
SITE_URL=https://kbak.github.io SITE_BASE=/clafer-website/ npm run build
```

## Publishing a New Release Post

Add a Markdown file to `src/content/posts/YYYY-MM-your-slug.md`:

```markdown
---
title: "Clafer tools and web tools 0.6.2 released: ..."
date: 2027-01-15
author: "Michał Antkiewicz"
authorUrl: "https://uwaterloo.ca/waterloo-intelligent-systems-engineering-lab/profiles/michal-antkiewicz"
version: "0.6.2"
shortTitle: "Short summary shown in the homepage hero link"
summary: "One or two sentence summary shown on the homepage and Releases archive."
year: "2027"
month: "01"
postSlug: "clafer-tools-and-web-tools-062-released"
legacyPath: "/2027/01/clafer-tools-and-web-tools-062-released.html"
---

Release announcement content in standard Markdown. Fenced `clafer` code blocks are syntax-highlighted at build time using the TextMate grammar from `gsdlab/clafer-vscode`.
```

Adding a release post automatically updates:
- The latest-release link at the top of the homepage hero
- The **Latest Releases** list on the homepage
- The current version badge on `/install/`
- The `/releases/` archive and `/rss.xml` feed

## URL Compatibility

All legacy Blogger URLs from 2012–2026 are preserved so existing links and academic citations do not break:
- All 62 historical posts render directly at `/YYYY/MM/<slug>.html`
- `/p/about.html`, `/p/examples.html`, `/p/documentation.html`, `/p/software.html`, `/p/people.html`, and `/p/publications.html` redirect cleanly to their modern paths

## Moving to `gsdlab` and Enabling `clafer.org`

1. Transfer this repository from `kbak/clafer-website` to `gsdlab/clafer-website` (or push to a new repo under `gsdlab`).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Create `public/CNAME` containing the canonical domain (recommended: `clafer.org`, or `www.clafer.org`). The deploy workflow automatically detects `public/CNAME` and switches `SITE_BASE` from `/clafer-website/` to `/`.
4. Point DNS records at your registrar to GitHub Pages:
   - Apex `A` records for `clafer.org`:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - `CNAME` record for `www`: `gsdlab.github.io`
5. Enable **Enforce HTTPS** in **Settings → Pages** once DNS propagates (GitHub Pages automatically redirects `www.clafer.org` ↔ `clafer.org`).
