import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

// Check the emitted files: Astro's route pathname can differ from its output URL
// when build.format is "preserve". A successful build alone misses this regression.
const dist = resolve('dist');
const site = new URL(process.env.SITE_URL || 'https://clafer.org');
const base = `/${(process.env.SITE_BASE || '/').replace(/^\/+|\/+$/g, '')}`.replace(/\/?$/, '/');
const home = new URL(base, site).href;
const sitemap = await readFile(resolve(dist, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.ok(locations.length > 0, 'Sitemap must contain page URLs');
assert.ok(locations.includes(home), 'Sitemap must include the deployed homepage');
assert.equal(new Set(locations).size, locations.length, 'Sitemap URLs must be unique');

for (const location of locations) {
  const url = new URL(location);
  assert.equal(url.origin, site.origin, `Wrong origin: ${location}`);
  assert.ok(url.pathname.startsWith(base), `Missing deployment base: ${location}`);
  let relative = decodeURIComponent(url.pathname.slice(base.length));
  if (!relative || relative.endsWith('/')) relative += 'index.html';
  const file = resolve(dist, relative);
  assert.ok(file.startsWith(dist + sep), `URL leaves the output directory: ${location}`);
  assert.ok((await stat(file)).isFile(), `No emitted page for ${location}`);
  const html = await readFile(file, 'utf8');
  assert.equal(html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1], location,
    `Canonical must match the emitted page: ${location}`);
  assert.equal(html.match(/<meta\s+property="og:url"\s+content="([^"]+)"/)?.[1], location,
    `Social URL must match the emitted page: ${location}`);
  assert.ok(!/<meta\s+name="robots"\s+content="[^"]*noindex/.test(html),
    `Sitemap must not include noindex pages: ${location}`);
  for (const match of html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(match[1]);
    if (data.url) assert.equal(data.url, location, `Structured-data URL differs: ${location}`);
  }
}

const rss = await readFile(resolve(dist, 'rss.xml'), 'utf8');
const feedLinks = [...rss.matchAll(/<link>([^<]+)<\/link>/g)].map((m) => m[1]);
assert.equal(feedLinks[0], home, 'RSS channel must link to the deployed homepage');
for (const link of feedLinks.slice(1)) assert.ok(locations.includes(link), `RSS item missing from sitemap: ${link}`);

const notFound = await readFile(resolve(dist, '404.html'), 'utf8');
assert.match(notFound, /<meta\s+name="robots"\s+content="noindex, follow"/);
assert.doesNotMatch(notFound, /<link\s+rel="canonical"/);

// Verify all versioned and unversioned manual pages exist and have valid internal links & anchors.
const manifest = JSON.parse(await readFile(resolve('src/data/manuals.json'), 'utf8'));
const defaultVersion = manifest.versions.find((v) => v.version === manifest.defaultVersion);
assert.ok(defaultVersion, 'Default manual version missing from manuals.json');

const expectedDocPages = new Set(['documentation/index.html']);
for (const m of defaultVersion.manuals) {
  const rel = `documentation/${m.slug}/index.html`;
  expectedDocPages.add(rel);
  const expectedLoc = new URL(`${base}documentation/${m.slug}/`, site).href;
  assert.ok(locations.includes(expectedLoc), `Sitemap missing latest manual page: ${expectedLoc}`);
}
for (const v of manifest.versions) {
  expectedDocPages.add(`documentation/${v.version}/index.html`);
  for (const m of v.manuals) {
    expectedDocPages.add(`documentation/${v.version}/${m.slug}/index.html`);
  }
}

async function listHtmlFiles(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  const out = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...(await listHtmlFiles(resolve(dir, entry.name), rel)));
    } else if (entry.name.endsWith('.html')) {
      out.push(rel);
    }
  }
  return out;
}

const emittedDocPages = await listHtmlFiles(resolve(dist, 'documentation'), 'documentation');
for (const rel of expectedDocPages) {
  assert.ok(emittedDocPages.includes(rel), `Missing emitted documentation page: ${rel}`);
}

const idCache = new Map();
async function getPageIds(relFile) {
  if (!idCache.has(relFile)) {
    const html = await readFile(resolve(dist, relFile), 'utf8');
    const ids = new Set();
    for (const match of html.matchAll(/\bid="([^"]+)"/g)) {
      ids.add(decodeURIComponent(match[1]));
    }
    idCache.set(relFile, ids);
  }
  return idCache.get(relFile);
}

const UNPINNED_BRANCH_RE = /https:\/\/github\.com\/gsdlab\/(?:clafer|clafer-java|chocosolver)\/(?:blob|raw|tree)\/(?:main|master)\//;

for (const relPage of emittedDocPages) {
  const html = await readFile(resolve(dist, relPage), 'utf8');
  const body = html.replace(/<head[\s\S]*?<\/head>/i, '');
  assert.doesNotMatch(
    body,
    UNPINNED_BRANCH_RE,
    `Unpinned gsdlab default-branch link found in ${relPage}`
  );

  const pageUrl = new URL(`${base}${relPage.replace(/index\.html$/, '')}`, site);
  for (const match of body.matchAll(/href="([^"]+)"/g)) {
    const rawHref = match[1].replaceAll('&amp;', '&');
    if (/^(?:https?:|mailto:|tel:|javascript:)/i.test(rawHref)) continue;
    const resolved = new URL(rawHref, pageUrl);
    if (resolved.origin !== site.origin) continue;
    assert.ok(
      resolved.pathname.startsWith(base),
      `Internal link escapes SITE_BASE (${base}) in ${relPage}: ${rawHref} -> ${resolved.pathname}`
    );
    let targetRel = decodeURIComponent(resolved.pathname.slice(base.length));
    if (!targetRel || targetRel.endsWith('/')) targetRel += 'index.html';
    const targetFile = resolve(dist, targetRel);
    assert.ok(targetFile.startsWith(dist + sep), `Internal link leaves dist/ in ${relPage}: ${rawHref}`);
    assert.ok((await stat(targetFile)).isFile(), `Broken internal link in ${relPage}: ${rawHref} -> ${targetRel}`);
    if (resolved.hash && targetRel.endsWith('.html')) {
      const frag = decodeURIComponent(resolved.hash.slice(1));
      const ids = await getPageIds(targetRel);
      assert.ok(ids.has(frag), `Broken anchor in ${relPage}: ${rawHref} (missing #${frag} in ${targetRel})`);
    }
  }
}

for (const curated of ['index.html', 'first-model/index.html', 'install/index.html', 'llms.txt', 'llms-full.txt']) {
  const content = await readFile(resolve(dist, curated), 'utf8');
  assert.doesNotMatch(
    content,
    UNPINNED_BRANCH_RE,
    `Unpinned gsdlab default-branch link found in ${curated}`
  );
}

console.log(
  `Built site URLs, metadata, feed, and ${emittedDocPages.length} versioned documentation page(s) are consistent.`
);
