import { getCollection } from 'astro:content';
import { abs, langOf } from '../lib/seo';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Google News only wants the last 2 days; the site is rebuilt with every post
export async function GET() {
  const since = Date.now() - 2 * 864e5;
  const items = [...(await getCollection('news')), ...(await getCollection('deep-footnote'))].filter((p) => +p.data.date >= since).sort((a, b) => +b.data.date - +a.data.date);
  const urls = items.map((p) => `<url><loc>${abs(`/${p.collection}/${p.id}/`)}</loc><news:news><news:publication><news:name>Idea Bari</news:name><news:language>${langOf(p.data.title + p.body)}</news:language></news:publication><news:publication_date>${p.data.date.toISOString().slice(0, 10)}</news:publication_date><news:title>${esc(p.data.title)}</news:title></news:news></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls.join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}
