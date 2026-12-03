import { getCollection } from 'astro:content';
import { sections, type SectionKey } from '../data/sections';
import { abs, AUTHOR_PATH } from '../lib/seo';

export async function GET() {
  let out = `# Idea Bari (আইডিয়া বাড়ি)

> Idea Bari is a Bangladesh-focused site by Md Azizul Islam. It explains business, marketing, AI and economy news in simple Bangla and English.

- Founder and author: [Md Azizul Islam](${abs(AUTHOR_PATH)})
- About: ${abs('/about/')}
- Contact: ${abs('/contact/')}
`;
  for (const key of Object.keys(sections) as SectionKey[]) {
    const posts = (await getCollection(key)).sort((a: any, b: any) => b.data.date - a.data.date);
    if (!posts.length) continue;
    out += `\n## ${sections[key].title}\n\n`;
    for (const p of posts as any[]) out += `- [${p.data.title}](${abs(`/${key}/${p.id}/`)}): ${p.data.description} (${p.data.date.toISOString().slice(0, 10)})\n`;
  }
  return new Response(out, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
