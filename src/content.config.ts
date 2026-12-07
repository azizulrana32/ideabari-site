import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const post = z.object({
  title: z.string(),
  description: z.string().default(''),
  date: z.coerce.date(),
  tag: z.string().default(''),
  image: z.string().optional(),
  youtube: z.string().optional(),
  featured: z.boolean().default(false),
  popular: z.boolean().default(false),
});

const md = (dir: string) => glob({ pattern: '**/*.md', base: `./src/content/${dir}` });

const section = (dir: string) => defineCollection({ loader: md(dir), schema: post });

export const collections = {
  news: section('news'),
  updates: section('updates'),
  ideas: section('ideas'),
  tutorials: section('tutorials'),
  health: section('health'),
  plugins: defineCollection({
    loader: md('plugins'),
    schema: post.extend({
      download: z.string().optional(),
      version: z.string().optional(),
      // paid plugins: price cards + a Buy button (Messenger for now)
      prices: z.array(z.object({ plan: z.string(), price: z.number(), period: z.string().default(''), note: z.string().default(''), best: z.boolean().default(false) })).optional(),
      buyLink: z.string().optional(),
      buyLabel: z.string().default('এখনই কিনুন'),
    }),
  }),
  products: defineCollection({
    loader: md('products'),
    schema: z.object({
      title: z.string(),
      price: z.string(),
      description: z.string().default(''),
      image: z.string().optional(),
      orderLink: z.string().optional(),
      order: z.number().default(0),
    }),
  }),
  tools: defineCollection({
    loader: md('tools'),
    schema: z.object({
      title: z.string(),
      subtitle: z.string().default(''),
      badge: z.string().default('Free'),
      icon: z.string().default('spark'),
      app: z.string().default('none'),
      order: z.number().default(0),
      // SEO: page <title> and meta description (falls back to title/subtitle)
      seoTitle: z.string().optional(),
      description: z.string().optional(),
    }),
  }),
  pages: defineCollection({
    loader: md('pages'),
    schema: z.object({
      title: z.string(),
      description: z.string().default(''),
      showInMenu: z.boolean().default(false),
      blocks: z
        .array(
          z.object({
            type: z.string(),
            heading: z.string().optional(),
            text: z.string().optional(),
            buttonLabel: z.string().optional(),
            buttonLink: z.string().optional(),
            youtube: z.string().optional(),
            image: z.string().optional(),
            cards: z
              .array(
                z.object({
                  title: z.string(),
                  text: z.string().optional(),
                  link: z.string().optional(),
                  image: z.string().optional(),
                }),
              )
              .optional(),
          }),
        )
        .default([]),
    }),
  }),
};
