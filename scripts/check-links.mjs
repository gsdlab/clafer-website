import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/**
 * Check external links on curated pages of the built site (dist/).
 * - Confirmed dead links (HTTP 404/410, invalid DOI handle, DNS ENOTFOUND) fail the check.
 * - Transient server errors or bot protection (403/429/5xx/999/timeouts) are reported as warnings.
 * - DOI links (https://doi.org/...) are validated against the DOI Handle API to avoid publisher bot blocks.
 */

const dist = resolve('dist');
const manifest = JSON.parse(await readFile(resolve('src/data/manuals.json'), 'utf8'));
const defaultVersion = manifest.versions.find((v) => v.version === manifest.defaultVersion);
const curatedPages = [
  'index.html',
  'first-model/index.html',
  'about/index.html',
  'examples/index.html',
  'documentation/index.html',
  ...(defaultVersion ? defaultVersion.manuals.map((m) => `documentation/${m.slug}/index.html`) : []),
  'evaluation/index.html',
  'evaluation/backends/index.html',
  'evaluation/sat-smt/index.html',
  'evaluation/case-studies/index.html',
  'install/index.html',
  'publications/index.html',
  'people/index.html',
  'releases/index.html',
];

const siteOrigin = new URL(process.env.SITE_URL || 'https://clafer.org').origin;
const urlToPages = new Map();

for (const page of curatedPages) {
  const html = await readFile(resolve(dist, page), 'utf8');
  // Strip <head> so canonical/og:url self-links aren't checked as external
  const body = html.replace(/<head[\s\S]*?<\/head>/i, '');
  for (const match of body.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    const raw = match[1].replaceAll('&amp;', '&');
    if (new URL(raw).origin === siteOrigin) continue;
    if (!urlToPages.has(raw)) urlToPages.set(raw, new Set());
    urlToPages.get(raw).add(page);
  }
}

const confirmedBroken = [];
const warnings = [];
let okCount = 0;

async function checkDoi(rawUrl) {
  const doi = new URL(rawUrl).pathname.replace(/^\/+/, '');
  const apiUrl = `https://doi.org/api/handles/${encodeURIComponent(doi)}`;
  try {
    const res = await fetch(apiUrl, {
      headers: { 'User-Agent': 'clafer-website-link-check/1.0' },
      signal: AbortSignal.timeout(12_000),
    });
    if (res.status === 404) {
      return { status: 'broken', reason: 'DOI handle not found (404)' };
    }
    if (!res.ok) {
      return { status: 'warn', reason: `DOI API HTTP ${res.status}` };
    }
    const data = await res.json();
    if (data.responseCode === 1) {
      return { status: 'ok' };
    }
    if (data.responseCode === 100) {
      return { status: 'broken', reason: 'DOI handle does not exist (responseCode 100)' };
    }
    return { status: 'warn', reason: `DOI API responseCode ${data.responseCode}` };
  } catch (err) {
    const code = err?.cause?.code || err?.code || '';
    if (code === 'ENOTFOUND' || code === 'EAI_NONAME') {
      return { status: 'broken', reason: `DOI API DNS lookup failed (${code})` };
    }
    return { status: 'warn', reason: `DOI API ${err?.name || 'Error'}: ${err?.message || code}` };
  }
}

async function checkHttp(rawUrl) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (compatible; clafer-website-link-check/1.0; +https://clafer.org)',
    Accept: 'text/html,application/xhtml+xml,application/pdf,*/*;q=0.8',
  };
  try {
    let res = await fetch(rawUrl, { method: 'HEAD', redirect: 'follow', headers, signal: AbortSignal.timeout(12_000) });
    if (res.status === 405 || res.status === 403 || res.status === 400) {
      res = await fetch(rawUrl, { method: 'GET', redirect: 'follow', headers, signal: AbortSignal.timeout(12_000) });
    }
    if (res.status >= 200 && res.status < 400) return { status: 'ok' };
    if (res.status === 404 || res.status === 410) {
      return { status: 'broken', reason: `HTTP ${res.status}` };
    }
    return { status: 'warn', reason: `HTTP ${res.status} (transient or bot protection)` };
  } catch (err) {
    const code = err?.cause?.code || err?.code || '';
    if (code === 'ENOTFOUND' || code === 'EAI_NONAME') {
      return { status: 'broken', reason: `DNS lookup failed (${code})` };
    }
    return { status: 'warn', reason: `${err?.name || 'Error'}: ${err?.message || code}` };
  }
}

const urls = [...urlToPages.keys()].sort();
console.log(`Checking ${urls.length} unique external URLs across ${curatedPages.length} curated pages...`);

// Run with modest concurrency (6) to avoid triggering rate limits
const CONCURRENCY = 6;
let idx = 0;

async function worker() {
  while (idx < urls.length) {
    const target = urls[idx++];
    const isDoi = new URL(target).hostname === 'doi.org';
    const result = isDoi ? await checkDoi(target) : await checkHttp(target);
    const pages = [...urlToPages.get(target)].join(', ');
    if (result.status === 'ok') {
      okCount++;
    } else if (result.status === 'broken') {
      confirmedBroken.push({ url: target, reason: result.reason, pages });
    } else {
      warnings.push({ url: target, reason: result.reason, pages });
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

console.log(`OK: ${okCount} | Warnings (transient/bot): ${warnings.length} | Confirmed broken: ${confirmedBroken.length}`);
for (const w of warnings) {
  console.warn(`  WARN   ${w.reason} | ${w.url} (in ${w.pages})`);
}
for (const b of confirmedBroken) {
  console.error(`  BROKEN ${b.reason} | ${b.url} (in ${b.pages})`);
}

if (confirmedBroken.length > 0) {
  process.exit(1);
}
