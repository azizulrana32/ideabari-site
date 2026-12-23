// Shows the finished file before it is saved: PDF pages are drawn, pictures are shown as they are. Download and print start from here.
import { $, el, encode, kb, msg, save } from './filetool';
import { openPdf, drawPage, type Pdf } from './pdfview';
type Out = { blob: Blob; name: string };
const MAX = 40;
let turn = 0, urls: string[] = [];

const pic = (b: Blob) => { const u = URL.createObjectURL(b); urls.push(u); return el('img', { src: u, alt: '' }) as HTMLImageElement; };

export async function preview(files: Out[], hint = '') {
  const box = $<HTMLDialogElement>('pv'), body = $('pv-body'), mine = ++turn, open = () => mine === turn && box.open, size = files.reduce((s, f) => s + f.blob.size, 0);
  urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; body.replaceChildren(); body.classList.remove('big'); $('pv-hint').textContent = hint;
  const isPdf = files[0].blob.type === 'application/pdf', print = $<HTMLButtonElement>('pv-print'); let pdf: Pdf | null = null;
  print.hidden = !isPdf; print.disabled = true; $('pv-info').textContent = `${files[0].name} · ${kb(size)}`;
  $('pv-dl').onclick = () => files.forEach((f) => save(f.blob, f.name));
  // The close event can come late, so the page may scroll again at once
  const shut = () => { document.documentElement.style.overflow = ''; box.close(); };
  $('pv-x').onclick = $('pv-back').onclick = shut;
  box.onclick = (e) => { if (e.target === box) shut(); };
  body.onclick = (e) => { if ((e.target as HTMLElement).tagName === 'IMG') body.classList.toggle('big'); };
  box.onclose = () => { turn++; document.documentElement.style.overflow = ''; pdf?.loadingTask.destroy(); };
  if (!box.open) box.showModal(); document.documentElement.style.overflow = 'hidden'; body.scrollTop = 0; body.style.setProperty('--fit', `${Math.max(240, body.clientHeight - 32)}px`);
  if (!isPdf) { body.append(...files.map((f) => pic(f.blob))); return; }
  try {
    pdf = await openPdf(await files[0].blob.arrayBuffer()); if (!open()) return void pdf.loadingTask.destroy();
    const n = pdf.numPages, show = Math.min(n, MAX), doc = pdf;
    $('pv-info').textContent = msg('pv-info', { n, kb: kb(size) }); if (n > MAX) $('pv-hint').textContent = [hint, msg('pv-more', { n: MAX })].join(' ');
    print.hidden = n > MAX; print.disabled = false; print.onclick = async () => { print.disabled = true; try { await printPages(doc); } finally { print.disabled = false; } };
    for (let i = 1; i <= show; i++) {
      const wait = el('span', { className: 'wait' }), v = (await doc.getPage(i)).getViewport({ scale: 1 }); wait.style.aspectRatio = `${v.width} / ${v.height}`; body.append(wait);
      const c = await drawPage(doc, i, 1400 / Math.max(v.width, v.height)), b = await encode(c, 'image/jpeg', 0.88); if (!open()) return;
      const im = pic(b); im.style.setProperty('--w', `${Math.round(v.width * 1.6)}px`); wait.replaceWith(im);
    }
  } catch { if (open()) { body.replaceChildren(el('p', { textContent: msg('pv-fail') })); print.hidden = true; } }
}

// The browser's own PDF printing is missing on phones, so the pages are printed as pictures, each on paper of its exact size
async function printPages(doc: Pdf) {
  const n = doc.numPages, dpi = n > 12 ? 150 : n > 4 ? 200 : 300, frame = el('iframe', { title: 'print' }) as HTMLIFrameElement; let css = '', html = ''; const mine: string[] = [];
  for (let i = 1; i <= n; i++) {
    const v = (await doc.getPage(i)).getViewport({ scale: 1 }), w = (v.width / 72) * 25.4, h = (v.height / 72) * 25.4, u = URL.createObjectURL(await encode(await drawPage(doc, i, dpi / 72), 'image/jpeg', 0.93)); mine.push(u);
    css += `@page p${i}{size:${w.toFixed(2)}mm ${h.toFixed(2)}mm;margin:0}`; html += `<div style="page:p${i};width:${w.toFixed(2)}mm;height:${(h - 0.3).toFixed(2)}mm"><img src="${u}"></div>`;
  }
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0'; document.body.append(frame);
  const d = frame.contentDocument!; d.open(); d.write(`<!doctype html><title>ideabari</title><style>${css}html,body{margin:0}div{overflow:hidden;break-after:page}div:last-child{break-after:auto}img{display:block;width:100%}</style>${html}`); d.close();
  await Promise.all([...d.images].map((m) => m.decode().catch(() => {})));
  const w = frame.contentWindow!; w.addEventListener('afterprint', () => setTimeout(() => { frame.remove(); mine.forEach((u) => URL.revokeObjectURL(u)); }, 1000));
  w.focus(); w.print();
}
