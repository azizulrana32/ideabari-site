// Puts drawn clothes under a cut-out head: head, a clean neck, the collar, and the beard over the collar again.
import { canvasOf } from './filetool';
import type { Face, P } from './face';
import { wear, type Wear } from './suits';
const cache = new Map<string, Promise<HTMLImageElement[]>>();
const svgs = (w: Wear, fit = 160) => { const k = JSON.stringify(w) + fit; if (!cache.has(k)) { const g = wear(w, fit); cache.set(k, Promise.all([g.back, g.front].map(async (s) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode(); return i; }))); } return cache.get(k)!; };
export const thumb = (w: Wear) => svgs(w);
const lum = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b;
// Blur by making it small and large again: Safari has no canvas filter
const soft = (m: HTMLCanvasElement, r: number) => { let c = m; for (const q of [r, r * 0.6]) { const k = 1 / (1 + q), a = canvasOf(m.width * k, m.height * k), b = canvasOf(m.width, m.height); a.x.drawImage(c, 0, 0, a.c.width, a.c.height); b.x.drawImage(a.c, 0, 0, b.c.width, b.c.height); c = b.c; } return c; };
const cutBy = (c: HTMLCanvasElement, m: HTMLCanvasElement) => { const o = canvasOf(c.width, c.height); o.x.drawImage(c, 0, 0); o.x.globalCompositeOperation = 'destination-in'; o.x.drawImage(m, 0, 0); return o.c; };

export type Stage = { c: HTMLCanvasElement; p: P[]; w: number; ax: number; ay: number; k: number };
/** A roomy canvas around the head, at a size where the clothes stay sharp even if the photo is small */
export function stage(cut: HTMLCanvasElement, f: Face): Stage {
  const k = Math.min(440, Math.max(300, f.w)) / f.w, w = f.w * k, cx = (f.p[8][0] + f.p[27][0]) / 2, ax = cx * k - 2.3 * w, ay = f.p[8][1] * k - 2.6 * w, { c, x } = canvasOf(4.6 * w, 5.2 * w);
  x.drawImage(cut, -ax, -ay, cut.width * k, cut.height * k); return { c, w, ax, ay, k, p: f.p.map(([a, b]): P => [a * k - ax, b * k - ay]) };
}
/** Top of the head, hair or cap included */
export function crown(s: Stage) {
  const d = s.c.getContext('2d')!.getImageData(0, 0, s.c.width, s.c.height).data, W = s.c.width, a = Math.round(s.p[27][0] - s.w * 0.3), b = Math.round(s.p[27][0] + s.w * 0.3);
  for (let y = 0; y < s.p[27][1]; y++) { let n = 0; for (let x = a; x < b; x += 2) if (d[(y * W + x) * 4 + 3] > 40) n++; if (n > (b - a) * 0.08) return Math.min(y, s.p[27][1] - s.w * 0.68); } return s.p[27][1] - s.w * 0.75;
}
/** Long hair or a scarf beside the face: drawn clothes would cut it off */
export function draped(s: Stage) {
  const d = s.c.getContext('2d')!.getImageData(0, 0, s.c.width, s.c.height).data, side = (i: number, dir: number) => { let n = 0, on = 0; for (let y = s.p[3][1]; y < s.p[5][1]; y += 3) for (let x = 0.11 * s.w; x < 0.24 * s.w; x += 3) { n++; if (d[(Math.round(y) * s.c.width + Math.round(s.p[i][0] + dir * x)) * 4 + 3] > 200) on++; } return on / n; };
  return (side(3, -1) + side(13, 1)) / 2;
}
export async function dress(s: Stage, w: Wear, up = 0, size = 1) {
  const p = s.p, F = s.w, half = Math.min(0.375, Math.max(0.33, (p[12][0] - p[4][0]) / 2 / F - 0.02)), [back, front] = await svgs(w, Math.round(((half + 0.035) * 400) / 1.02 / 4) * 4), { width: W, height: H } = s.c, cx = (p[8][0] * 2 + p[27][0]) / 3, chin = p[8][1], src = s.c.getContext('2d')!.getImageData(0, 0, W, H), d = src.data;
  const at = (x: number, y: number) => (Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))) * 4;
  // Skin colour from both cheeks, middle value of many samples
  const pick = (pts: P[], r: number) => { const v: number[][] = []; for (const [x, y] of pts) for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { const q = at(x + i, y + j); if (d[q + 3] > 250) v.push([d[q], d[q + 1], d[q + 2]]); } v.sort((a, b) => lum(a[0], a[1], a[2]) - lum(b[0], b[1], b[2])); return v; };
  const R = Math.round(F * 0.05), cheeks = pick([[(p[1][0] + p[31][0]) / 2, p[30][1]], [(p[15][0] + p[35][0]) / 2, p[30][1]]], R), skin = cheeks.length ? cheeks[cheeks.length >> 1] : [190, 145, 115], sl = lum(skin[0], skin[1], skin[2]);
  // Hair is dark and nearly grey; skin in shadow is dark too, but keeps its colour
  const sat = (r: number, b: number) => (r - b) / (r || 1), ss = sat(skin[0], skin[2]), hairy = (o: number) => { const l = lum(d[o], d[o + 1], d[o + 2]); return d[o + 3] > 200 && (l < sl * 0.34 || (l < sl * 0.62 && sat(d[o], d[o + 2]) < ss * 0.75)); };
  let dark = 0, seenPix = 0, br = 0, bg = 0, bb = 0; for (let y = chin - F * 0.06; y < chin + F * 0.12; y += 2) for (let x = cx - F * 0.18; x < cx + F * 0.18; x += 2) { const o = at(x, y); seenPix++; if (hairy(o)) { dark++; br += d[o]; bg += d[o + 1]; bb += d[o + 2]; } }
  const beard = dark > seenPix * 0.35 ? [br / dark, bg / dark, bb / dark] : null;
  // Beard: dark points joined to the jaw, not far below it. Its thin ends stay see-through
  const top = canvasOf(W, H), tm = top.x.createImageData(W, H);
  if (beard) {
    const seen = new Uint8Array(W * H), q: number[] = [], inside = (x: number, y: number) => { const dx = (x - cx) / (F * 0.6), dy = (y - chin) / (F * 0.62); return y > p[2][1] && dx * dx + (dy > 0 ? dy * dy : 0) < 1; };
    for (let i = 3; i < 13; i++) for (let k = 0; k < 1; k += 0.02) q.push(Math.round(p[i][1] + (p[i + 1][1] - p[i][1]) * k - F * 0.03) * W + Math.round(p[i][0] + (p[i + 1][0] - p[i][0]) * k));
    while (q.length) { const i = q.pop()!, x = i % W, y = (i / W) | 0; if (seen[i] || x < 1 || x > W - 2 || y > H - 2 || y < 1 || !inside(x, y) || !hairy(i * 4)) continue; seen[i] = 1; q.push(i + 1, i - 1, i + W, i - W); }
    // Thin dark stems, such as the slit of a collar, are not beard: shrink the shape, then grow it back
    const draw = (on: (i: number) => boolean) => { const n = canvasOf(W, H), m = n.x.createImageData(W, H); for (let i = 0; i < seen.length; i++) if (on(i)) m.data[i * 4 + 3] = 255; n.x.putImageData(m, 0, 0); return n; }, read = (c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, W, H).data;
    const core = read(soft(draw((i) => !!seen[i]).c, F * 0.05)), room = read(soft(draw((i) => core[i * 4 + 3] > 205).c, F * 0.045)), mk = draw((i) => !!seen[i] && room[i * 4 + 3] > 36);
    const wide = soft(mk.c, F * 0.02).getContext('2d')!.getImageData(0, 0, W, H).data, bl = lum(beard[0], beard[1], beard[2]), hi = sl * 0.8;
    for (let i = 0; i < seen.length; i++) { const o = i * 4, n = wide[o + 3] / 255; if (n < 0.12) continue; const l = lum(d[o], d[o + 1], d[o + 2]), v = Math.max(0, Math.min(1, (hi - l) / (hi - bl * 1.3))) * Math.min(1, n * 2.2) * (d[o + 3] / 255), t = 1 - v; tm.data[o] = d[o] * v + beard[0] * t; tm.data[o + 1] = d[o + 1] * v + beard[1] * t; tm.data[o + 2] = d[o + 2] * v + beard[2] * t; tm.data[o + 3] = v * 255; }
  }
  top.x.putImageData(tm, 0, 0);
  // Head: everything above the jaw line
  const jaw = canvasOf(W, H); jaw.x.beginPath(); jaw.x.moveTo(0, 0); jaw.x.lineTo(0, (p[3][1] + p[4][1]) / 2); jaw.x.lineTo(p[3][0], (p[3][1] + p[4][1]) / 2); for (let i = 3; i <= 13; i++) jaw.x.lineTo(p[i][0], p[i][1]); jaw.x.lineTo(p[13][0], (p[13][1] + p[12][1]) / 2); jaw.x.lineTo(W, (p[13][1] + p[12][1]) / 2); jaw.x.lineTo(W, 0); jaw.x.fill();
  for (const [i, dir] of [[4, -1], [12, 1]]) { const lowY = (p[i][1] + p[i + dir * -1][1]) / 2, y0 = (p[3][1] + p[4][1]) / 2 - F * 0.03; jaw.x.fillRect(dir < 0 ? p[i][0] - F * 0.13 : p[i][0] - F * 0.02, y0, F * 0.15, lowY - y0); }
  const edge = Math.max(1, F * 0.006); const head = cutBy(s.c, soft(jaw.c, edge)); const hx = head.getContext('2d')!; hx.globalCompositeOperation = 'source-over'; hx.drawImage(top.c, 0, 0);
  // Neck: the photo's own skin where there is skin, otherwise the cheek colour with the shadow of the chin
  const nk = canvasOf(W, H), keep = canvasOf(W, H), im = keep.x.createImageData(W, H), y1 = Math.round(p[5][1] - F * 0.1), y2 = Math.min(H, Math.round(chin + F * 0.75));
  for (let y = y1; y < y2; y++) for (let x = Math.round(cx - F * 0.45); x < cx + F * 0.45; x++) { const o = at(x, y), l = lum(d[o], d[o + 1], d[o + 2]) || 1, e = Math.abs(d[o] / l - skin[0] / sl) + Math.abs(d[o + 2] / l - skin[2] / sl); if (d[o + 3] > 200 && l > sl * 0.42 && l < sl * 1.25 && e < 0.2) im.data[o + 3] = 255; }
  keep.x.putImageData(im, 0, 0);
  const tone = (k: number) => `rgb(${skin.map((v, i) => Math.round(v * k * (i ? 0.97 : 1))).join(',')})`, g = nk.x.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, tone(0.6)); g.addColorStop(0.45, tone(0.7)); g.addColorStop(1, tone(0.86)); nk.x.fillStyle = g;
  const hw = half * F; nk.x.beginPath(); nk.x.moveTo(cx - hw, y1); nk.x.quadraticCurveTo(cx - hw * 0.93, chin + F * 0.1, cx - hw * 1.08, y2); nk.x.lineTo(cx + hw * 1.08, y2); nk.x.quadraticCurveTo(cx + hw * 0.93, chin + F * 0.1, cx + hw, y1); nk.x.fill();
  nk.x.globalCompositeOperation = 'source-atop'; const side = nk.x.createLinearGradient(cx - hw, 0, cx + hw, 0); side.addColorStop(0, 'rgba(40,18,10,.4)'); side.addColorStop(0.3, 'rgba(40,18,10,0)'); side.addColorStop(0.7, 'rgba(40,18,10,0)'); side.addColorStop(1, 'rgba(40,18,10,.4)'); nk.x.fillStyle = side; nk.x.fillRect(0, y1, W, y2 - y1);
  nk.x.drawImage(cutBy(s.c, soft(keep.c, F * 0.02)), 0, 0);
  const out = canvasOf(W, H), z = (F / 400) * 1.02 * size, gx = cx - 800 * z, gy = chin + F * (0.27 - up) - 404 * z, dw = 1600 * z, dh = 1500 * z; out.x.imageSmoothingQuality = 'high';
  out.x.drawImage(back, gx, gy, dw, dh); out.x.drawImage(soft(nk.c, edge * 0.8), 0, 0); out.x.drawImage(cutBy(s.c, soft(jaw.c, edge)), 0, 0);
  // Shadow of the chin and beard on the collar
  out.x.drawImage(front, gx, gy, dw, dh); const sh = canvasOf(W, H); sh.x.drawImage(head, 0, 0); sh.x.globalCompositeOperation = 'source-in'; sh.x.fillStyle = 'rgba(12,14,24,.5)'; sh.x.fillRect(0, 0, W, H);
  const cl = canvasOf(W, H); cl.x.drawImage(soft(sh.c, F * 0.035), 0, F * 0.035); cl.x.globalCompositeOperation = 'destination-in'; cl.x.drawImage(front, gx, gy, dw, dh); out.x.drawImage(cl.c, 0, 0); out.x.drawImage(head, 0, 0);
  return out.c;
}
