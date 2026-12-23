// Shared helpers for the in-browser file tools. Nothing here ever uploads a file.
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const val = (id: string) => $<HTMLInputElement>(id).value;

// Messages live in hidden page elements, so the site translator can translate them like any other text.
export const msg = (key: string, vars: Record<string, string | number> = {}) =>
  Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`[${k}]`, String(v)), document.querySelector(`[data-m="${key}"]`)?.textContent?.trim() || key);

export const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);

export const save = (blob: Blob, name: string) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
};

export const canvasOf = (w: number, h: number, fill = '') => {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d', { willReadFrequently: true })!; x.imageSmoothingQuality = 'high';
  if (fill) { x.fillStyle = fill; x.fillRect(0, 0, c.width, c.height); }
  return { c, x };
};

// Phone photos carry their rotation in EXIF; the browser applies it here. Huge photos are scaled so phones do not run out of memory.
export async function loadImage(file: Blob, maxSide = 5000) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const s = Math.min(1, maxSide / Math.max(b.width, b.height));
  const { c, x } = canvasOf(b.width * s, b.height * s);
  x.drawImage(b, 0, 0, c.width, c.height); b.close();
  return c;
}

export const encode = (c: HTMLCanvasElement, type = 'image/jpeg', q = 0.9) =>
  new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('encode'))), type, q));

// Halve step by step: one big jump down makes thin lines and text look broken
export const scaled = (c: HTMLCanvasElement, w: number, h: number) => {
  let cur = c;
  while (cur.width / 2 > w && cur.height / 2 > h) { const n = canvasOf(cur.width / 2, cur.height / 2); n.x.drawImage(cur, 0, 0, n.c.width, n.c.height); cur = n.c; }
  const n = canvasOf(w, h); n.x.drawImage(cur, 0, 0, n.c.width, n.c.height); return n.c;
};

export const onWhite = (c: HTMLCanvasElement) => { const n = canvasOf(c.width, c.height, '#fff'); n.x.drawImage(c, 0, 0); return n.c; };

export const turned = (s: HTMLCanvasElement) => { const { c, x } = canvasOf(s.height, s.width); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(s, 0, 0); return c; };

// Best quality that still fits under maxBytes. Null when even the lowest allowed quality is too big.
export async function fitBytes(c: HTMLCanvasElement, type: string, maxBytes: number, minQ = 0.05) {
  let best = await encode(c, type, 0.95);
  if (best.size <= maxBytes) return best;
  let lo = minQ, hi = 0.95;
  best = await encode(c, type, lo);
  if (best.size > maxBytes) return null;
  for (let i = 0; i < 6; i++) { const q = (lo + hi) / 2; const b = await encode(c, type, q); if (b.size <= maxBytes) { best = b; lo = q; } else hi = q; }
  return best;
}

// File picker + drop area. The .fdrop label wraps the file input.
export function drop(id: string, onFiles: (f: File[]) => void) {
  const input = $<HTMLInputElement>(id), box = input.closest('.fdrop') as HTMLElement;
  input.addEventListener('change', () => { const f = [...(input.files || [])]; input.value = ''; if (f.length) onFiles(f); });
  box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('over'); });
  box.addEventListener('dragleave', () => box.classList.remove('over'));
  box.addEventListener('drop', (e) => { e.preventDefault(); box.classList.remove('over'); const f = [...(e.dataTransfer?.files || [])]; if (f.length) onFiles(f); });
}

export const el = (tag: string, props: Record<string, any> = {}, ...kids: (Node | string)[]) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export const note = (id: string, text: string, bad = false) => { const n = $(id); n.textContent = text; n.classList.toggle('bad', bad); };

// Rows with a thumbnail and up / down / remove buttons
export function orderList<T extends { name: string; info: string; thumb?: string }>(box: HTMLElement, items: T[], redraw: () => void) {
  box.replaceChildren(...items.map((it, i) => {
    const b = (t: string, label: string, off: boolean, fn: () => void) => { const x = el('button', { type: 'button', textContent: t, disabled: off, onclick: () => { fn(); redraw(); } }); x.setAttribute('aria-label', `${label}: ${it.name}`); return x; };
    return el('div', { className: 'item glass frow' },
      it.thumb ? el('img', { src: it.thumb, alt: '' }) : el('span', { className: 'fnum', textContent: String(i + 1) }),
      el('span', { className: 'fname' }, it.name, el('small', { textContent: it.info })),
      el('span', { className: 'fbtn' },
        b('↑', 'Move up', i === 0, () => items.splice(i - 1, 0, items.splice(i, 1)[0])),
        b('↓', 'Move down', i === items.length - 1, () => items.splice(i + 1, 0, items.splice(i, 1)[0])),
        b('✕', 'Remove', false, () => items.splice(i, 1))));
  }));
}

const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (d: Uint8Array) => { let c = 0xffffffff; for (const b of d) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

// Plain ZIP without compression (photos are compressed already)
export async function zip(files: { name: string; blob: Blob }[]) {
  const out: BlobPart[] = [], dir: BlobPart[] = []; let at = 0, size = 0;
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), name = new TextEncoder().encode(f.name), c = crc(data);
    const common = (v: DataView, o: number) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, name.length, true); };
    const l = new DataView(new ArrayBuffer(30)); l.setUint32(0, 0x04034b50, true); common(l, 4);
    const d = new DataView(new ArrayBuffer(46)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); common(d, 6); d.setUint32(42, at, true);
    out.push(l, name, data); dir.push(d, name); at += 30 + name.length + data.length; size += 46 + name.length;
  }
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e], { type: 'application/zip' });
}

// A result line with a copy button
export const copyRow = (text: string) => {
  const b = el('button', { type: 'button', textContent: 'Copy' }) as HTMLButtonElement;
  b.onclick = () => { navigator.clipboard.writeText(text); b.textContent = 'Copied ✓'; setTimeout(() => (b.textContent = 'Copy'), 1500); };
  return el('div', { className: 'item glass' }, el('span', { textContent: text }), b);
};

// Drag the photo inside its frame. `move` gets the distance as a share of the frame.
export function dragging(c: HTMLElement, move: (dx: number, dy: number) => void) {
  let p: PointerEvent | null = null;
  c.onpointerdown = (e) => { p = e; c.setPointerCapture(e.pointerId); };
  c.onpointermove = (e) => { if (!p) return; const r = c.getBoundingClientRect(); move((e.clientX - p.clientX) / r.width, (e.clientY - p.clientY) / r.height); p = e; };
  c.onpointerup = c.onpointercancel = () => { p = null; };
}

export const MM_PT = 72 / 25.4; // PDF points per millimetre
export const px300 = (mm: number) => Math.round((mm / 25.4) * 300);

// Browsers write no print size into a JPG; photo labs then guess. Put 300 DPI into its JFIF header.
export async function at300dpi(b: Blob) {
  const d = new Uint8Array(await b.arrayBuffer());
  if (d[2] === 0xff && d[3] === 0xe0 && d[6] === 0x4a && d[7] === 0x46) { d[13] = 1; d[14] = d[16] = 1; d[15] = d[17] = 0x2c; }
  return new Blob([d], { type: 'image/jpeg' });
}
