import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Prefix an internal site path with Astro's BASE_URL cleanly.
 * Works identically at `/` (clafer.org) and `/clafer-website/` (gsdlab.github.io/clafer-website/).
 */
export function url(path: string): string {
  if (/^https?:\/\//.test(path) || path.startsWith('#') || path.startsWith('mailto:')) {
    return path;
  }
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

export async function getSortedPosts(): Promise<CollectionEntry<'posts'>[]> {
  const posts = await getCollection('posts');
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getLatestRelease(): Promise<CollectionEntry<'posts'> | undefined> {
  const posts = await getSortedPosts();
  return posts.find((p) => Boolean(p.data.version)) ?? posts[0];
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
