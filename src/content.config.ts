import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    author: z.string().default('Clafer Team'),
    authorUrl: z.string().optional(),
    version: z.string().optional(),
    shortTitle: z.string().optional(),
    summary: z.string(),
    year: z.string(),
    month: z.string(),
    postSlug: z.string(),
    legacyPath: z.string(),
  }),
});

const manuals = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/manuals' }),
  schema: z.object({
    version: z.string(),
    manualSlug: z.string(),
    title: z.string(),
    shortTitle: z.string(),
    section: z.enum(['language-reference', 'solvers-and-toolchains']),
    description: z.string(),
    repo: z.string(),
    sourcePath: z.string(),
    tag: z.string(),
    commit: z.string(),
    sourceUrl: z.url(),
    released: z.string(),
    isLatest: z.boolean(),
  }),
});

export const collections = { posts, manuals };
