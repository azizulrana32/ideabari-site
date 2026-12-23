// Takes hidden data out of a photo without touching the picture itself, so there is no quality loss.
const cat = (p: Uint8Array[]) => { const o = new Uint8Array(p.reduce((s, a) => s + a.length, 0)); let i = 0; for (const a of p) { o.set(a, i); i += a.length; } return o; };
const txt = (d: Uint8Array, a: number, n: number) => String.fromCharCode(...d.subarray(a, a + n));

// The turn mark (EXIF orientation) must stay, or photos from phones would lie on their side
const turn = (o: number) => new Uint8Array([0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
function orientation(d: Uint8Array, at: number, len: number) {
  const v = new DataView(d.buffer, d.byteOffset + at, len), le = v.getUint16(0) === 0x4949; if (len < 14) return 1;
  const p = v.getUint32(4, le); if (p + 2 > len) return 1; const n = v.getUint16(p, le);
  for (let i = 0; i < n && p + 14 + i * 12 <= len; i++) if (v.getUint16(p + 2 + i * 12, le) === 0x112) return v.getUint16(p + 10 + i * 12, le);
  return 1;
}
function jpeg(d: Uint8Array) {
  const out = [d.subarray(0, 2)], keep: Uint8Array[] = []; let i = 2, o = 1;
  while (i < d.length - 1) {
    if (d[i] !== 0xff) throw new Error('bad'); const m = d[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd9) { keep.push(d.subarray(i, i + 2)); break; } // whatever follows the picture (video of a motion photo, previews) goes too
    const len = (d[i + 2] << 8) | d[i + 3], end = i + 2 + len; if (len < 2 || end > d.length) throw new Error('bad');
    if (m === 0xda) { let j = end; while (j < d.length - 1 && !(d[j] === 0xff && d[j + 1] !== 0 && d[j + 1] !== 0xff && !(d[j + 1] >= 0xd0 && d[j + 1] <= 0xd7))) j++; if (j >= d.length - 1) { keep.push(d.subarray(i), new Uint8Array([0xff, 0xd9])); break; } keep.push(d.subarray(i, j)); i = j; continue; }
    const app = m >= 0xe0 && m <= 0xef, icc = m === 0xe2 && txt(d, i + 4, 11) === 'ICC_PROFILE';
    if (m === 0xe1 && txt(d, i + 4, 4) === 'Exif') o = orientation(d, i + 10, len - 8);
    if ((!app && m !== 0xfe) || m === 0xe0 || m === 0xee || icc) keep.push(d.subarray(i, end));
    i = end;
  }
  if (o > 1 && o < 9) { const j = keep[0]?.[1] === 0xe0 ? 1 : 0; keep.splice(j, 0, turn(o)); }
  return cat([...out, ...keep]);
}
function png(d: Uint8Array) {
  const v = new DataView(d.buffer, d.byteOffset, d.length), out = [d.subarray(0, 8)];
  for (let i = 8; i + 12 <= d.length; ) { const n = v.getUint32(i) + 12, t = txt(d, i + 4, 4); if (i + n > d.length) throw new Error('bad'); if (!['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME'].includes(t)) out.push(d.subarray(i, i + n)); i += n; if (t === 'IEND') break; }
  return cat(out);
}
function webp(d: Uint8Array) {
  const v = new DataView(d.buffer, d.byteOffset, d.length), out = [d.slice(0, 12)];
  for (let i = 12; i + 8 <= d.length; ) { const n = v.getUint32(i + 4, true), e = i + 8 + n + (n & 1), t = txt(d, i, 4), c = d.slice(i, e); if (t === 'VP8X') c[8] &= ~0x0c; if (t !== 'EXIF' && t !== 'XMP ') out.push(c); i = e; }
  const r = cat(out); new DataView(r.buffer).setUint32(4, r.length - 8, true); return r;
}
export function stripMeta(b: ArrayBuffer): { type: string; data: Uint8Array } | null {
  const d = new Uint8Array(b);
  if (d[0] === 0xff && d[1] === 0xd8) return { type: 'image/jpeg', data: jpeg(d) };
  if (txt(d, 1, 3) === 'PNG') return { type: 'image/png', data: png(d) };
  if (txt(d, 0, 4) === 'RIFF' && txt(d, 8, 4) === 'WEBP') return { type: 'image/webp', data: webp(d) };
  return null;
}

/** The EXIF block of a WebP or HEIC file, which the reading library does not find by itself */
export function exifBlock(b: ArrayBuffer): ArrayBuffer | null {
  const d = new Uint8Array(b), is = (i: number) => (d[i] === 0x4d && d[i + 1] === 0x4d && !d[i + 2] && d[i + 3] === 42) || (d[i] === 0x49 && d[i + 1] === 0x49 && d[i + 2] === 42 && !d[i + 3]);
  for (let i = 10; i < d.length - 4; i++) if ((d[i] === 0x4d || d[i] === 0x49) && is(i) && (txt(d, i - 6, 4) === 'Exif' || txt(d, i - 8, 4) === 'EXIF' || (!d[i - 1] && !d[i - 2] && !d[i - 3] && !d[i - 4]))) return b.slice(i);
  return null;
}
