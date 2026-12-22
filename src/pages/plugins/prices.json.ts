// Price list for the site chat's bot (chat.ideabari.com reads this), built from each plugin page.
// Change a price in the plugin's .md file and the bot follows after the next deploy.
import { getCollection } from 'astro:content';

export async function GET() {
  const plugins = (await getCollection('plugins')).filter((p) => p.data.prices?.length);
  const list = plugins.map((p) => ({
    slug: p.id,
    title: p.data.title.split(':')[0].trim(),
    url: `https://ideabari.com/plugins/${p.id}/`,
    prices: p.data.prices!.map(({ plan, price, period, note, best }) => ({ plan, price, period, note, best })),
  }));
  return new Response(JSON.stringify(list), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
