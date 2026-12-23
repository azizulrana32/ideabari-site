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
/** The person on a transparent background, with the old background taken out of soft edges such as hair */
export async function cutOut(src: HTMLCanvasElement) {
  const m = await run!(src), W = src.width, H = src.height, big = canvasOf(W, H); big.x.imageSmoothingQuality = 'high'; big.x.drawImage(m, 0, 0, W, H); const al = big.x.getImageData(0, 0, W, H).data;
  const { c, x } = canvasOf(W, H); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, W, H), d = im.data;
  // Background colour near the edge: the picture without the person, strongly blurred
  const bw = Math.max(8, Math.round(W / 24)), bh = Math.max(8, Math.round(H / 24)), sum = new Float32Array(bw * bh * 4); for (let y = 0; y < H; y += 2) for (let q = 0; q < W; q += 2) { const i = (y * W + q) * 4, v = 1 - al[i + 3] / 255; if (v < 0.9) continue; const j = (Math.min(bh - 1, Math.floor((y / H) * bh)) * bw + Math.min(bw - 1, Math.floor((q / W) * bw))) * 4; sum[j] += d[i]; sum[j + 1] += d[i + 1]; sum[j + 2] += d[i + 2]; sum[j + 3]++; }
  const near = (q: number, y: number) => { const bx = Math.min(bw - 1, Math.floor((q / W) * bw)), by = Math.min(bh - 1, Math.floor((y / H) * bh)); for (let r = 1; r < 6; r++) { let a = 0, b = 0, e = 0, n = 0; for (let j = Math.max(0, by - r); j <= Math.min(bh - 1, by + r); j++) for (let i = Math.max(0, bx - r); i <= Math.min(bw - 1, bx + r); i++) { const o = (j * bw + i) * 4; a += sum[o]; b += sum[o + 1]; e += sum[o + 2]; n += sum[o + 3]; } if (n > 4) return [a / n, b / n, e / n]; } return null; };
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = (y * W + q) * 4, a = al[i + 3] / 255; if (a > 0.04 && a < 0.96) { const b = near(q, y); if (b) for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, (d[i + k] - (1 - a) * b[k]) / a)); } d[i + 3] = al[i + 3]; }
  x.putImageData(im, 0, 0); let on = 0; for (let i = 3; i < al.length; i += 4) if (al[i] > 128) on++; return { c, share: on / (W * H) };
}
