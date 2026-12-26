import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getSortedPosts, url } from '../utils/url';

export async function GET(context: APIContext) {
  const posts = await getSortedPosts();
  return rss({
    title: 'Clafer: Lightweight Modeling Language',
    description: 'Releases and news for the Clafer lightweight modeling language and toolchain.',
    site: new URL(url('/'), context.site ?? 'https://clafer.org').toString(),
    items: posts.slice(0, 25).map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: url(post.data.legacyPath),
    })),
  });
}
