import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const stringList = z.preprocess(
  (value) => (value == null ? [] : Array.isArray(value) ? value : [value]),
  z.array(z.coerce.string()),
);

const posts = defineCollection({
  loader: glob({ base: './content/posts', pattern: '*.md' }),
  schema: z.object({
    title: z.coerce.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    categories: stringList,
    tags: stringList,
    featuredImage: z.string().optional(),
    featuredImagePreview: z.string().optional(),
    url: z.string().optional(),
    series: z.coerce.string().optional(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { posts };
