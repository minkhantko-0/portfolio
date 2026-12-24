import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Case studies, one per /work/<file name>. Everything rendered is a fact from
 * the CV, resume.ts or the product's own public site.
 */
const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      order: z.number(),
      title: z.string(),
      /** the browser and search title, when it should say more than `title` */
      pageTitle: z.string().optional(),
      summary: z.string(),
      /** meta description */
      description: z.string(),
      role: z.string(),
      client: z.string(),
      period: z.string().optional(),
      /** the one line on the home page card */
      fact: z.string(),
      link: z.object({ href: z.url(), label: z.string() }),
      stores: z.object({ ios: z.string(), android: z.string() }).optional(),
      /** a public screenshot, or `drawing` for a product with no public screen */
      cover: z.object({ src: image(), alt: z.string(), caption: z.string() }).optional(),
      drawing: z.object({ app: z.enum(['kbz']), caption: z.string() }).optional(),
      extra: z.object({ src: image(), alt: z.string(), caption: z.string() }).optional(),
      /** the sketch: the parts by layer, top to bottom */
      layers: z.array(z.object({ name: z.string(), icon: z.enum(['screen', 'server', 'data', 'cloud', 'press']), parts: z.array(z.string()) })),
      tech: z.array(z.string()),
    }),
});

export const collections = { work };
