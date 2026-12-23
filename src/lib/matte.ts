// MODNet portrait matting (Apache-2.0) with ONNX Runtime Web (MIT). Model and engine come from our own site, the photo never leaves the device.
import { canvasOf, scaled } from './filetool';
let run: ((c: HTMLCanvasElement) => Promise<HTMLCanvasElement>) | null = null;
async function get(url: string, tell: (n: number) => void) { const r = await fetch(url); if (!r.ok || !r.body) throw new Error('net'); const p: Uint8Array[] = [], rd = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; p.push(value); n += value.length; tell(n); } const o = new Uint8Array(n); let i = 0; for (const a of p) { o.set(a, i); i += a.length; } return o; }
export async function loadMatte(tell: (share: number) => void) {
  if (run) return; const got = [0, 0], up = () => tell(Math.min(1, (got[0] + got[1]) / 21_480_000));
  const link = (await import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url')).default, [ort, wasm, model] = await Promise.all([import('onnxruntime-web/wasm'), get(link, (n) => { got[0] = n; up(); }), get('/matte/modnet.onnx', (n) => { got[1] = n; up(); })]);
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm.buffer as ArrayBuffer; ort.env.logLevel = 'error';
  const s = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
  run = async (c) => {
    // The short side becomes 512, both sides a multiple of 32, as the model was trained
    const k = Math.min(512 / Math.min(c.width, c.height), 1024 / Math.max(c.width, c.height)), W = Math.max(32, Math.round((c.width * k) / 32) * 32), H = Math.max(32, Math.round((c.height * k) / 32) * 32), d = scaled(c, W, H).getContext('2d')!.getImageData(0, 0, W, H).data, t = new Float32Array(3 * W * H);
    for (let i = 0, n = W * H; i < n; i++) for (let q = 0; q < 3; q++) t[q * n + i] = d[i * 4 + q] / 127.5 - 1;
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', t, [1, 3, H, W]) }), a = o[s.outputNames[0]].data as Float32Array, { c: m, x } = canvasOf(W, H), z = x.createImageData(W, H); for (let i = 0; i < a.length; i++) { z.data[i * 4 + 3] = Math.max(0, Math.min(255, (a[i] - 0.03) * 270)); } x.putImageData(z, 0, 0); return m;
  };
}
/** Lighter or darker, colours kept */
export function brighter(c: HTMLCanvasElement, k: number, plain = false) { const n = canvasOf(c.width, c.height); n.x.drawImage(c, 0, 0); if (Math.abs(k - 1) < 0.01) return n.c; const im = n.x.getImageData(0, 0, c.width, c.height), d = im.data, t = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) t[i] = plain ? i * k : 0.65 * Math.min(255, i * k) + 0.35 * 255 * (1 - Math.pow(1 - i / 255, k)); for (let i = 0; i < d.length; i += 4) { d[i] = t[d[i]]; d[i + 1] = t[d[i + 1]]; d[i + 2] = t[d[i + 2]]; } n.x.putImageData(im, 0, 0); return n.c; }
/** The person on a transparent background, with the old background taken out of soft edges such as hair */
export async function cutOut(src: HTMLCanvasElement, help: { gain?: number; look?: [number, number, number, number][] } = {}) {
  // For a dark photo the model gets a lighter copy; a second, closer look at the head is averaged with the first
  const W = src.width, H = src.height, lit = help.gain && help.gain > 1.05 ? brighter(src, help.gain, true) : src, big = canvasOf(W, H); big.x.imageSmoothingQuality = 'high'; big.x.drawImage(await run!(lit), 0, 0, W, H); const al = big.x.getImageData(0, 0, W, H).data;
  for (const [x0, y0, w, h] of help.look || []) {
    const p = canvasOf(w, h); p.x.drawImage(lit, -x0, -y0); const q = canvasOf(w, h); q.x.imageSmoothingQuality = 'high'; q.x.drawImage(await run!(p.c), 0, 0, w, h); const b = q.x.getImageData(0, 0, w, h).data, f = Math.min(w, h) * 0.12;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((y + y0) * W + x + x0) * 4 + 3, k = Math.min(1, Math.min(x, w - 1 - x, y0 ? y : h, h - 1 - y) / f) * 0.5, v = al[o] * (1 - k) + b[(y * w + x) * 4 + 3] * k; al[o] = k ? Math.max(0, Math.min(255, (v - 127) * 1.35 + 127)) : v; }
  }
  const { c, x } = canvasOf(W, H); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, W, H), d = im.data;
  // Half see-through spots far from any real edge are mistakes of the model: make them solid
  const G = Math.max(4, Math.round(Math.min(W, H) / 90)), gw = Math.ceil(W / G), gh = Math.ceil(H / G), open = new Uint8Array(gw * gh); for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) if (al[(y * W + q) * 4 + 3] < 12) open[Math.floor(y / G) * gw + Math.floor(q / G)] = 1;
  const edgy = new Uint8Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (open[j * gw + i]) for (let v = Math.max(0, j - 2); v <= Math.min(gh - 1, j + 2); v++) for (let u = Math.max(0, i - 2); u <= Math.min(gw - 1, i + 2); u++) edgy[v * gw + u] = 1;
  const sm = canvasOf(gw, gh), si = sm.x.createImageData(gw, gh); for (let i = 0; i < edgy.length; i++) if (!edgy[i]) si.data[i * 4 + 3] = 255; sm.x.putImageData(si, 0, 0); const up = canvasOf(W, H); up.x.drawImage(sm.c, 0, 0, gw * G, gh * G); const so = up.x.getImageData(0, 0, W, H).data;
  for (let i = 3; i < al.length; i += 4) al[i] = Math.max(al[i], so[i]);
  // Background colour near the edge: the picture without the person, strongly blurred
  const bw = Math.max(8, Math.round(W / 24)), bh = Math.max(8, Math.round(H / 24)), sum = new Float32Array(bw * bh * 4); for (let y = 0; y < H; y += 2) for (let q = 0; q < W; q += 2) { const i = (y * W + q) * 4, v = 1 - al[i + 3] / 255; if (v < 0.9) continue; const j = (Math.min(bh - 1, Math.floor((y / H) * bh)) * bw + Math.min(bw - 1, Math.floor((q / W) * bw))) * 4; sum[j] += d[i]; sum[j + 1] += d[i + 1]; sum[j + 2] += d[i + 2]; sum[j + 3]++; }
  const near = (q: number, y: number) => { const bx = Math.min(bw - 1, Math.floor((q / W) * bw)), by = Math.min(bh - 1, Math.floor((y / H) * bh)); for (let r = 1; r < 6; r++) { let a = 0, b = 0, e = 0, n = 0; for (let j = Math.max(0, by - r); j <= Math.min(bh - 1, by + r); j++) for (let i = Math.max(0, bx - r); i <= Math.min(bw - 1, bx + r); i++) { const o = (j * bw + i) * 4; a += sum[o]; b += sum[o + 1]; e += sum[o + 2]; n += sum[o + 3]; } if (n > 4) return [a / n, b / n, e / n]; } return null; };
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = (y * W + q) * 4, a = al[i + 3] / 255; if (a > 0.04 && a < 0.96 && !(help.gain && help.gain > 1.4)) { const b = near(q, y); if (b) for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, (d[i + k] - (1 - a) * b[k]) / a)); } d[i + 3] = al[i + 3]; }
  x.putImageData(im, 0, 0); let on = 0; for (let i = 3; i < al.length; i += 4) if (al[i] > 128) on++; return { c, share: on / (W * H) };
}
