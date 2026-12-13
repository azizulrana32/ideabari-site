type Lang = { name: string; cc: string; note: string; orig: string; busy: string };

const bot = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit/i;
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

// Rebuilds one text block. Links and bold parts are the page's own elements; the translation only supplies text.
function fill(el: Element, html: string, tr: string) {
  const box = document.createElement('template');
  box.innerHTML = html;
  const parts = [...box.content.querySelectorAll('*')];
  const out = document.createDocumentFragment();
  const stack: Node[] = [out];
  for (const t of tr.split(/(<\/?\d+\/?>)/)) {
    const m = t.match(/^<(\/?)(\d+)(\/?)>$/);
    if (!m) { if (t) stack[stack.length - 1].appendChild(document.createTextNode(t)); continue; }
    if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
    const src = parts[+m[2]];
    if (!src) return;
    const c = src.cloneNode(false);
    stack[stack.length - 1].appendChild(c);
    if (!m[3]) stack.push(c);
  }
  el.replaceChildren(out);
}

export function startI18n(langs: Record<string, Lang>) {
  const sel = document.getElementById('lang') as HTMLSelectElement;
  const bar = document.getElementById('trbar')!;
  const [note, orig] = [...bar.children] as HTMLElement[];
  const header = document.querySelector('header.top')!;
  const menu = document.getElementById('menu')!;
  const blocks = [...document.querySelectorAll('[data-t]')].map((el) => ({ el, i: el.getAttribute('data-t')!, html: el.innerHTML, cur: el.innerHTML }));
  const title = document.title;
  const pageLang = document.documentElement.lang;
  let run = 0;

  // long words (German, Greek…) do not fit the one-line menu: fall back to the ☰ menu
  const fit = () => {
    header.classList.remove('compact');
    const nav = header.querySelector('.nav')!;
    if (nav.scrollWidth > nav.clientWidth + 1) header.classList.add('compact');
  };
  addEventListener('resize', fit);

  const reset = () => {
    for (const b of blocks) if (b.el.innerHTML === b.cur && b.cur !== b.html) { b.el.innerHTML = b.html; b.cur = b.el.innerHTML; }
    document.title = title;
    document.documentElement.lang = pageLang;
    document.body.dir = 'ltr';
    bar.hidden = true;
    fit();
  };

  async function show(lang: string) {
    const me = ++run;
    reset();
    sel.value = lang;
    const L = langs[lang];
    const byId = new Map<string, typeof blocks>();
    for (const b of blocks) byId.set(b.i, [...(byId.get(b.i) || []), b]);
    let changed = false;
    const apply = (m: Record<string, string>) => {
      for (const [i, tr] of Object.entries(m)) {
        for (const b of byId.get(i) || []) {
          if (b.el.innerHTML !== b.cur) continue; // a tool has written its own result here
          fill(b.el, b.html, tr); b.cur = b.el.innerHTML;
          if (b.el.closest('main')) changed = true;
        }
        if (!byId.has(i)) document.title = tr;
      }
      if (changed) bar.hidden = false;
      fit();
    };
    note.textContent = '🌐 ' + L.busy;
    orig.textContent = L.orig;
    try {
      const path = location.pathname.replace(/\/?$/, '/');
      const r = await fetch(`/api/t?p=${encodeURIComponent(path)}&l=${lang}`);
      if (!r.ok || !r.body || me !== run) return;
      document.documentElement.lang = lang;
      document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
      const rd = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = '';
      for (;;) {
        const { value, done } = await rd.read();
        if (me !== run) return void rd.cancel();
        buf += value || '';
        const lines = buf.split('\n');
        buf = lines.pop()!;
        for (const l of lines) if (l) { const o = JSON.parse(l); if (o.m) apply(o.m); }
        if (done) break;
      }
      note.textContent = '🌐 ' + L.note;
    } catch { note.textContent = '🌐 ' + L.note; }
  }

  sel.addEventListener('change', () => { save('ib-lang', sel.value); show(sel.value); });
  orig.addEventListener('click', () => { run++; save('ib-lang', 'orig'); reset(); sel.value = pageLang in langs ? pageLang : 'en'; });

  fit();
  sel.value = pageLang in langs ? pageLang : 'en';
  (async () => {
    // search engines always get the original page
    if (bot.test(navigator.userAgent) || navigator.webdriver) return;
    let lang = read('ib-lang');
    if (lang === 'orig') return;
    if (!lang || !langs[lang]) {
      const cc = (await fetch('/cdn-cgi/trace').then((r) => r.text()).catch(() => '')).match(/^loc=(\w\w)/m)?.[1];
      if (!cc) return;
      lang = Object.keys(langs).find((k) => langs[k].cc.split(' ').includes(cc)) || 'en';
    }
    show(lang);
  })();
}
