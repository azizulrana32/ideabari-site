import { drawWords } from './art';

type Lang = { flag: string; name: string; cc: string; note: string; orig: string; busy: string; fail: string };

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
  const box = document.getElementById('lang')!;
  const btn = box.querySelector('button')!;
  const list = document.getElementById('lang-list')!;
  const opts = [...list.children] as HTMLElement[];
  let active = 0;
  const pick = (k: string) => {
    btn.querySelector('img')!.src = `/flags/${langs[k].flag}.svg`;
    btn.querySelector('span')!.textContent = langs[k].name;
    opts.forEach((o, i) => { const on = o.dataset.lang === k; o.setAttribute('aria-selected', String(on)); if (on) active = i; });
  };
  const focusOpt = (i: number) => {
    active = (i + opts.length) % opts.length;
    opts.forEach((o, n) => o.classList.toggle('cur', n === active));
    list.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  };
  const open = (on: boolean) => {
    box.classList.toggle('open', on);
    btn.setAttribute('aria-expanded', String(on));
    if (on) { focusOpt(opts.findIndex((o) => o.getAttribute('aria-selected') === 'true')); list.focus({ preventScroll: true }); }
  };
  const bar = document.getElementById('trbar')!;
  const [note, orig] = [...bar.children] as HTMLElement[];
  const header = document.querySelector('header.top')!;
  const menu = document.getElementById('menu')!;
  const blocks = [...document.querySelectorAll('[data-t]')].map((el) => ({ el, i: el.getAttribute('data-t')!, html: el.innerHTML, cur: el.innerHTML }));
  // sample text in empty fields
  const hints = [...document.querySelectorAll<HTMLInputElement>('[data-tp]')].map((el) => ({ el, i: el.getAttribute('data-tp')!, was: el.placeholder }));
  const title = document.title;
  const pageLang = document.documentElement.lang;
  let run = 0;

  // Long words (German, Greek…) do not all fit on one line: the last links move into "More", one by one
  const nav = header.querySelector('.nav')!;
  const more = menu.querySelector('.moremenu')!;
  const drop = more.querySelector('.drop')!;
  const links = [...menu.children].filter((c) => c !== more);
  const fit = () => {
    for (const a of links) menu.insertBefore(a, more);
    const burger = getComputedStyle(header.querySelector('.burger')!).display !== 'none';
    for (let i = links.length - 1; i > 0 && !burger && nav.scrollWidth > nav.clientWidth; i--) {
      if (!links[i].classList.contains('df')) drop.prepend(links[i]);
    }
    more.querySelector('button')!.classList.toggle('on', !!drop.querySelector('.on'));
  };
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);

  const reset = () => {
    for (const b of blocks) if (b.el.innerHTML === b.cur && b.cur !== b.html) { b.el.innerHTML = b.html; b.cur = b.el.innerHTML; }
    for (const h of hints) h.el.placeholder = h.was;
    drawWords('');
    document.title = title;
    document.documentElement.lang = pageLang;
    document.body.dir = 'ltr';
    bar.hidden = true;
    fit();
  };

  async function show(lang: string) {
    const me = ++run;
    reset();
    pick(lang);
    const L = langs[lang];
    const byId = new Map<string, typeof blocks>();
    for (const b of blocks) byId.set(b.i, [...(byId.get(b.i) || []), b]);
    let changed = false;
    const end = (text: string) => {
      clearTimeout(wait);
      box.classList.remove('busy');
      bar.classList.remove('busy');
      note.textContent = '🌐 ' + text;
      bar.hidden = !changed && text === L.note; // the page was already in this language
    };
    box.classList.add('busy');
    bar.classList.add('busy');
    // a stored translation is there at once; only show the bar early when the visitor has to wait
    const wait = window.setTimeout(() => { if (me === run) bar.hidden = false; }, 350);
    const apply = (m: Record<string, string>) => {
      for (const [i, tr] of Object.entries(m)) {
        for (const b of byId.get(i) || []) {
          if (b.el.innerHTML !== b.cur) continue; // a tool has written its own result here
          fill(b.el, b.html, tr); b.cur = b.el.innerHTML;
          if (b.el.closest('main')) changed = true;
        }
        const hint = hints.filter((h) => h.i === i);
        for (const h of hint) h.el.placeholder = tr.replace(/<\/?\d+\/?>/g, '');
        if (!byId.has(i) && !hint.length) document.title = tr;
      }
      fit();
    };
    note.textContent = L.busy;
    orig.textContent = L.orig;
    try {
      const path = location.pathname.replace(/\/?$/, '/');
      const r = await fetch(`/api/t?p=${encodeURIComponent(path)}&l=${lang}&v=${document.documentElement.dataset.tv}`);
      if (me !== run) return;
      if (r.status === 409) {
        // the site was updated while this page was open: load the new page once, then translate it
        const v = document.documentElement.dataset.tv!;
        if (sessionStorage.getItem('ib-reload') !== v) { sessionStorage.setItem('ib-reload', v); location.reload(); return; }
      }
      if (!r.ok || !r.body) return end(L.fail);
      document.documentElement.lang = lang;
      drawWords(lang);
      document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
      const rd = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = '', failed = 0;
      for (;;) {
        const { value, done } = await rd.read();
        if (me !== run) return void rd.cancel();
        buf += value || '';
        const lines = buf.split('\n');
        buf = lines.pop()!;
        for (const l of lines) if (l) { const o = JSON.parse(l); if (o.m) apply(o.m); if (o.failed) failed = o.failed; }
        if (done) break;
      }
      end(failed ? L.fail : L.note);
    } catch { if (me === run) end(L.fail); }
  }

  const choose = (i: number) => { const k = opts[i].dataset.lang!; open(false); btn.focus(); save('ib-lang', k); show(k); };
  btn.addEventListener('click', () => open(!box.classList.contains('open')));
  opts.forEach((o, i) => { o.addEventListener('click', () => choose(i)); o.addEventListener('mousemove', () => { if (active !== i) focusOpt(i); }); });
  let typed = '', timer = 0;
  list.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') focusOpt(active + 1);
    else if (e.key === 'ArrowUp') focusOpt(active - 1);
    else if (e.key === 'Home') focusOpt(0);
    else if (e.key === 'End') focusOpt(opts.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape') { open(false); btn.focus(); }
    else if (e.key.length === 1) {
      clearTimeout(timer); timer = window.setTimeout(() => (typed = ''), 700); typed += e.key.toLowerCase();
      const i = opts.findIndex((o) => o.innerText.trim().toLowerCase().startsWith(typed)); if (i >= 0) focusOpt(i);
      return;
    } else return;
    e.preventDefault();
  });
  // pointerdown as well: Safari does not focus a clicked button, so focusout alone is not enough
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target as Node)) open(false); });
  box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget as Node)) open(false); });
  orig.addEventListener('click', () => { run++; save('ib-lang', 'orig'); box.classList.remove('busy'); reset(); pick(pageLang in langs ? pageLang : 'en'); });

  fit();
  pick(pageLang in langs ? pageLang : 'en');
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
