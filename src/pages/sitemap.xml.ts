import type { APIContext } from 'astro';
import {
  MANUALS_MANIFEST,
  docsIndexRoutePath,
  getDefaultManualVersion,
  isLatestManualVersion,
  manualRoutePath,
} from '../data/manuals';
import { getSortedPosts, url } from '../utils/url';

export async function GET(context: APIContext) {
  const origin = context.site ?? new URL('https://clafer.org');
  const posts = await getSortedPosts();
  const latestDate = posts[0]?.data.date.toISOString().slice(0, 10) ?? '2026-12-22';
  const defaultManuals = getDefaultManualVersion();

  const corePages = [
    { path: '/', priority: '1.0', lastmod: latestDate },
    { path: '/first-model/', priority: '0.9', lastmod: latestDate },
    { path: '/about/', priority: '0.8', lastmod: latestDate },
    { path: '/examples/', priority: '0.9', lastmod: latestDate },
    { path: '/documentation/', priority: '0.9', lastmod: latestDate },
    { path: '/evaluation/', priority: '0.9', lastmod: latestDate },
    { path: '/evaluation/backends/', priority: '0.8', lastmod: latestDate },
    { path: '/evaluation/sat-smt/', priority: '0.8', lastmod: latestDate },
    { path: '/evaluation/case-studies/', priority: '0.8', lastmod: latestDate },
    { path: '/install/', priority: '0.9', lastmod: latestDate },
    { path: '/publications/', priority: '0.8', lastmod: latestDate },
    { path: '/people/', priority: '0.6', lastmod: latestDate },
    { path: '/releases/', priority: '0.8', lastmod: latestDate },
  ];

  // Include canonical latest manual pages and archived older-version manual pages.
  // Versioned permalinks for the current latest release canonicalize to the unversioned latest routes.
  const manualPages = [
    ...defaultManuals.manuals.map((m) => ({
      path: manualRoutePath(m.slug),
      priority: '0.8',
      lastmod: defaultManuals.released,
    })),
    ...MANUALS_MANIFEST.versions
      .filter((v) => !isLatestManualVersion(v.version))
      .flatMap((v) => [
        { path: docsIndexRoutePath(v.version), priority: '0.4', lastmod: v.released },
        ...v.manuals.map((m) => ({
          path: manualRoutePath(m.slug, v.version),
          priority: '0.4',
          lastmod: v.released,
        })),
      ]),
  ];

  const entries = [
    ...corePages.map(
      (p) =>
        `  <url>\n    <loc>${new URL(url(p.path), origin).toString()}</loc>\n    <lastmod>${p.lastmod}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`
    ),
    ...manualPages.map(
      (p) =>
        `  <url>\n    <loc>${new URL(url(p.path), origin).toString()}</loc>\n    <lastmod>${p.lastmod}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`
    ),
    ...posts.map(
      (post) =>
        `  <url>\n    <loc>${new URL(url(post.data.legacyPath), origin).toString()}</loc>\n    <lastmod>${post.data.date.toISOString().slice(0, 10)}</lastmod>\n    <priority>0.6</priority>\n  </url>`
    ),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
