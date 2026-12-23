// Astro integration. After the build it marks every piece of text in each page with data-t="n"
// and writes the page's text list to /i18n/<path>/t.json for the translator (functions/api/t.js).
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, renderSync, ELEMENT_NODE, TEXT_NODE } from 'ultrahtml';

const SKIP = new Set(['script', 'style', 'iframe', 'pre', 'textarea', 'noscript', 'head', 'template']);
const INLINE = new Set(['a', 'b', 'strong', 'em', 'i', 'small', 'br', 'span', 'mark', 'u', 'sup', 'sub', 'code']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => ENT[e] ?? (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : m));
// Bangla vowel signs are marks, not letters, and stand between the letters: "গ্রেড", "কোন"
const hasWords = (s) => /\p{L}\p{M}*\p{L}/u.test(s);
// Codes, links and sample numbers in menus and empty fields stay as they are: "USD", "DE89 3704"
const prose = (s) => hasWords(s) && /[\p{Ll}\p{Lo}]/u.test(s) && !/https?:|www\.|@/.test(s);
const simple = (n) => n.children.every((c) => c.type !== ELEMENT_NODE || (INLINE.has(c.name) && !('id' in c.attributes) && simple(c)));

function flat(node, st) {
  return node.children.map((c) => {
    if (c.type === TEXT_NODE) return decode(c.value).replace(/\s+/g, ' ');
    if (c.type !== ELEMENT_NODE) return '';
    const k = st.n++;
    const inner = flat(c, st);
    return inner ? `<${k}>${inner}</${k}>` : `<${k}/>`;
  }).join('');
}

export function extract(html) {
  const doc = parse(html);
  const list = [];
  const index = new Map();
  const add = (s) => { if (!index.has(s)) { index.set(s, list.length); list.push(s); } return String(index.get(s)); };
  const walk = (n) => {
    if (n.type === ELEMENT_NODE) {
      if (n.name === 'title' && hasWords(flat(n, { n: 0 }))) return;
      const ph = n.attributes.placeholder;
      if (ph && prose(decode(ph)) && !('data-no-t' in n.attributes || 'translate' in n.attributes)) n.attributes['data-tp'] = add(decode(ph).replace(/\s+/g, ' ').trim());
      if (SKIP.has(n.name) || 'data-no-t' in n.attributes || 'translate' in n.attributes) return;
      if (n.name === 'option' && !prose(flat(n, { n: 0 }))) return;
      const own = n.children.some((c) => c.type === TEXT_NODE && hasWords(decode(c.value)));
      if (own && simple(n) && !('id' in n.attributes && n.children.length === 0)) { n.attributes['data-t'] = add(flat(n, { n: 0 }).trim()); return; }
      if (own) {
        // text next to an input or a block: give the text its own span
        n.children = n.children.map((c) => {
          if (c.type !== TEXT_NODE || !hasWords(decode(c.value))) return c;
          return { type: ELEMENT_NODE, name: 'span', attributes: { 'data-t': add(decode(c.value).replace(/\s+/g, ' ').trim()) }, children: [c], parent: n, loc: c.loc };
        });
      }
    }
    for (const c of n.children || []) if (!(c.type === ELEMENT_NODE && 'data-t' in c.attributes)) walk(c);
  };
  walk(doc);
  const title = html.match(/<title>([\s\S]*?)<\/title>/);
  if (title) add(decode(title[1]).trim());
  // translations are matched by number, so page and list carry the same version: a cached answer
  // for an older version of the page can never be put on a newer one
  const v = createHash('sha256').update(JSON.stringify(list)).digest('hex').slice(0, 12);
  return { html: renderSync(doc).replace('<html', `<html data-tv="${v}"`), list, v };
}

async function* pages(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!['admin', 'i18n', '_astro', 'uploads'].includes(e.name)) yield* pages(p); } else if (e.name === 'index.html') yield p;
  }
}

export default function i18n() {
  return { name: 'i18n-extract', hooks: { 'astro:build:done': async ({ dir, logger }) => {
    const root = fileURLToPath(dir);
    const all = [];
    const seen = new Map();
    for await (const file of pages(root)) {
      const page = extract(await readFile(file, 'utf8'));
      for (const s of page.list) seen.set(s, (seen.get(s) || 0) + 1);
      all.push({ file, ...page });
    }
    for (const { file, html, list, v } of all) {
      // lines that stand on several pages (menus, card titles) are translated once for the whole site
      const common = list.flatMap((s, i) => (seen.get(s) > 1 ? [i] : []));
      const out = join(root, 'i18n', dirname(file).slice(root.length), 't.json');
      await mkdir(dirname(out), { recursive: true });
      await Promise.all([writeFile(file, html), writeFile(out, JSON.stringify({ v, common, list }))]);
    }
    logger.info(`${all.length} pages ready for translation`);
  } } };
}
