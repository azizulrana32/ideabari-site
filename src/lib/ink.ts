import { canvasOf } from './filetool';
/** Takes the paper out of a photographed signature or stamp and cuts the empty edges off. The ink keeps its colour. */
export function inkOnly(src: HTMLCanvasElement, clean: boolean): HTMLCanvasElement | null {
  const { c, x } = canvasOf(src.width, src.height); x.drawImage(src, 0, 0); const m = x.getImageData(0, 0, c.width, c.height), d = m.data, W = c.width, H = c.height;
  if (clean) {
    // Paper is seldom evenly lit, so its brightness is measured in blocks: the bright end of each block is paper
    const B = Math.max(24, Math.round(Math.max(W, H) / 24)), nx = Math.ceil(W / B), ny = Math.ceil(H / B), bg = new Float32Array(nx * ny * 3);
    for (let by = 0; by < ny; by++) for (let bx = 0; bx < nx; bx++) for (let k = 0; k < 3; k++) { const h = new Uint32Array(256); let n = 0; for (let y = by * B; y < Math.min(H, (by + 1) * B); y += 2) for (let q = bx * B; q < Math.min(W, (bx + 1) * B); q += 2) { h[d[(y * W + q) * 4 + k]]++; n++; } let s = 0, v = 255; for (; v > 0 && s < n * 0.2; v--) s += h[v]; bg[(by * nx + bx) * 3 + k] = Math.max(60, v); }
    const at = (px: number, py: number, k: number) => { const fx = Math.min(nx - 1, Math.max(0, px / B - 0.5)), fy = Math.min(ny - 1, Math.max(0, py / B - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(nx - 1, x0 + 1), y1 = Math.min(ny - 1, y0 + 1), a = fx - x0, b = fy - y0, g = (i: number, j: number) => bg[(j * nx + i) * 3 + k]; return (g(x0, y0) * (1 - a) + g(x1, y0) * a) * (1 - b) + (g(x0, y1) * (1 - a) + g(x1, y1) * a) * b; };
    for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = (y * W + q) * 4, p = [at(q, y, 0), at(q, y, 1), at(q, y, 2)], dark = Math.max(1 - d[i] / p[0], 1 - d[i + 1] / p[1], 1 - d[i + 2] / p[2]), a = Math.min(1, Math.max(0, (dark - 0.14) / 0.3)); for (let k = 0; k < 3; k++) d[i + k] = a ? Math.min(255, Math.max(0, (d[i + k] - (1 - a) * p[k]) / a)) : 0; d[i + 3] *= a; }
    x.putImageData(m, 0, 0);
  }
  let x0 = W, y0 = H, x1 = -1, y1 = -1; const row = new Uint32Array(H), col = new Uint32Array(W); for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) if (d[(y * W + q) * 4 + 3] > 40) { row[y]++; col[q]++; }
  const need = clean ? 2 : 1; for (let y = 0; y < H; y++) if (row[y] >= need) { y0 = Math.min(y0, y); y1 = y; } for (let q = 0; q < W; q++) if (col[q] >= need) { x0 = Math.min(x0, q); x1 = q; }
  if (x1 < 0 || y1 < 0) return null; const p = 4; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); x1 = Math.min(W - 1, x1 + p); y1 = Math.min(H - 1, y1 + p);
  const o = canvasOf(x1 - x0 + 1, y1 - y0 + 1); o.x.drawImage(c, -x0, -y0); return o.c;
}
export const FONT = '"Hind Siliguri","Noto Sans Bengali","Nirmala UI",system-ui,sans-serif';
/** Text as a picture, so Bangla conjuncts look right in every PDF reader */
export function textPic(t: string, px: number, color: string, bold = true) { const font = `${bold ? 700 : 500} ${px}px ${FONT}`, a = canvasOf(1, 1); a.x.font = font; const w = a.x.measureText(t).width, { c, x } = canvasOf(Math.ceil(w + px * 0.3), Math.ceil(px * 1.6)); x.font = font; x.fillStyle = color; x.textBaseline = 'middle'; x.fillText(t, px * 0.15, c.height * 0.52); return c; }
