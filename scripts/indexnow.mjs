// Tells Bing and Yandex about new pages. Run after the page is live:
//   node scripts/indexnow.mjs https://ideabari.com/news/<slug>/
// The key is public by design; it must match public/<key>.txt
const key = 'cbfd4f6ccbb7429b9b83e3f035a4cde9';
const urlList = process.argv.slice(2);
if (!urlList.length || urlList.some((u) => !u.startsWith('https://ideabari.com/'))) throw new Error('Give one or more https://ideabari.com/... URLs');
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'ideabari.com', key, keyLocation: `https://ideabari.com/${key}.txt`, urlList }) });
console.log(r.status, r.ok ? 'accepted' : await r.text());
if (!r.ok) process.exitCode = 1;
