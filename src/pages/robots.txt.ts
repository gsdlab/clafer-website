import type { APIContext } from 'astro';
import { url } from '../utils/url';

export function GET(context: APIContext) {
  const origin = context.site ?? new URL('https://clafer.org');
  const sitemapUrl = new URL(url('/sitemap.xml'), origin).toString();
  const llmsUrl = new URL(url('/llms.txt'), origin).toString();

  const body = [
    '# Welcome search engines and AI agents!',
    `# Machine-readable overview: ${llmsUrl}`,
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
