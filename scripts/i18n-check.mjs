// Asks the live site for one or more pages in every language and reports what is still untranslated.
// Also fills the translation store, so visitors get these pages at once.
// node scripts/i18n-check.mjs / /news/ [--langs=de,fr]
import langs from '../src/i18n/langs.json' with { type: 'json' };
const SITE = 'https://ideabari.com';
const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--langs='))?.slice(8).split(',');
let bad = 0;
for (const p of args.filter((a) => a.startsWith('/'))) {
  const v = (await (await fetch(SITE + p)).text()).match(/data-tv="(\w+)"/)?.[1];
  const { list } = await (await fetch(`${SITE}/i18n${p}t.json`)).json();
  const todo = [...(only || Object.keys(langs))];
  const worker = async () => { while (todo.length) await check(todo.shift()); };
  const check = async (l) => {
    const t = Date.now();
    const got = {};
    let failed = '?';
    try {
      const r = await fetch(`${SITE}/api/t?p=${p}&l=${l}&v=${v}`);
      for (const line of (await r.text()).split('\n')) if (line) { const o = JSON.parse(line); Object.assign(got, o.m); if (o.done) failed = o.failed; }
    } catch (e) { failed = e.message; }
    const bn = (s) => (s.match(/[ঀ-৿]/g) || []).length > (s.match(/[a-z]/gi) || []).length;
    const miss = list.filter((s, i) => !got[i] && !(l === 'bn' ? bn(s) : l === 'en' && !/[\u0980-\u09f2\u09f4-\u09ff]/.test(s)));
    if (miss.length || failed) bad++;
    console.log(`${p} ${l} ${((Date.now() - t) / 1000).toFixed(1)}s of ${list.length} missing ${miss.length} failed ${failed}`, miss.slice(0, 2).map((s) => s.slice(0, 50)));
  };
  await Promise.all([1, 2, 3, 4].map(worker));
}
process.exitCode = bad ? 1 : 0;
