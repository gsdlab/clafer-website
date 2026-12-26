import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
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
console.log('Built site URLs, metadata, and feed are consistent.');
