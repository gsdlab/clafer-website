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

export const collections = { posts };
