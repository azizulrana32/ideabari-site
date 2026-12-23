// Finds the face and its 68 points (face-api, MIT). Library and models come from our own site; the photo stays on the device.
import { canvasOf, scaled } from './filetool';
export type P = [number, number];
export type Face = { p: P[]; w: number; angle: number; age: number };
let api: any = null;
async function load() {
  if (api) return api; const f: any = await import('@vladmandic/face-api');
  try { await f.tf.setBackend('webgl'); await f.tf.ready(); } catch { await f.tf.setBackend('cpu'); await f.tf.ready(); }
  await Promise.all([f.nets.tinyFaceDetector, f.nets.faceLandmark68Net, f.nets.ageGenderNet].map((n: any) => n.loadFromUri('/face'))); return (api = f);
}
const mid = (a: P[]): P => [a.reduce((s, q) => s + q[0], 0) / a.length, a.reduce((s, q) => s + q[1], 0) / a.length];
/** The biggest face, in the picture's own pixels. Null when there is none. */
export async function findFace(c: HTMLCanvasElement): Promise<Face | null> {
  const f = await load(), k = Math.min(1, 1280 / Math.max(c.width, c.height)), s = k < 1 ? scaled(c, c.width * k, c.height * k) : c;
  // Some graphics chips give nothing on the first try: the last round runs without them
  for (const [inputSize, own] of [[416, 0], [608, 0], [224, 0], [416, 1]]) {
    if (own) { await f.tf.setBackend('cpu'); await f.tf.ready(); }
    const all = await f.detectAllFaces(s, new f.TinyFaceDetectorOptions({ inputSize, scoreThreshold: 0.4 })).withFaceLandmarks().withAgeAndGender(); if (!all.length) continue;
    const b = all.reduce((x: any, y: any) => (y.detection.box.area > x.detection.box.area ? y : x)), p: P[] = b.landmarks.positions.map((q: any) => [q.x / k, q.y / k]), l = mid(p.slice(36, 42)), r = mid(p.slice(42, 48));
    return { p, w: Math.hypot(p[16][0] - p[0][0], p[16][1] - p[0][1]), angle: Math.atan2(r[1] - l[1], r[0] - l[0]), age: b.age };
  }
  try { await f.tf.setBackend('webgl'); await f.tf.ready(); } catch { /* stays without the graphics chip */ }
  return null;
}
/** Turns the picture so that the eyes are level; the points turn with it */
export function level(c: HTMLCanvasElement, f: Face) {
  const a = -f.angle, co = Math.cos(a), si = Math.sin(a), W = Math.abs(c.width * co) + Math.abs(c.height * si), H = Math.abs(c.width * si) + Math.abs(c.height * co), n = canvasOf(W, H);
  // The corners that turning leaves empty get the blurred edge of the photo
  if (Math.abs(a) > 0.002) { const t = canvasOf(12, 12); t.x.drawImage(c, 0, 0, 12, 12); n.x.imageSmoothingQuality = 'high'; n.x.drawImage(t.c, 0, 0, n.c.width, n.c.height); }
  n.x.translate(W / 2, H / 2); n.x.rotate(a); n.x.drawImage(c, -c.width / 2, -c.height / 2);
  return { c: n.c, f: { ...f, angle: 0, p: f.p.map(([x, y]): P => { const u = x - c.width / 2, v = y - c.height / 2; return [u * co - v * si + W / 2, u * si + v * co + H / 2]; }) } };
}
/** Head and shoulders only: the background finder works far better on this than on a wide photo */
export function bust(c: HTMLCanvasElement, f: Face) {
  const x0 = Math.max(0, Math.round(f.p[27][0] - 2.3 * f.w)), x1 = Math.min(c.width, Math.round(f.p[27][0] + 2.3 * f.w)), y0 = Math.max(0, Math.round(f.p[8][1] - 2.7 * f.w)), y1 = Math.min(c.height, Math.round(f.p[8][1] + 2.6 * f.w)), n = canvasOf(x1 - x0, y1 - y0);
  n.x.drawImage(c, -x0, -y0); return { c: n.c, f: { ...f, p: f.p.map(([x, y]): P => [x - x0, y - y0]) } };
}
/** Did the model see the person at all? Share of the face it took for background */
export function missed(cut: HTMLCanvasElement, f: Face) { const x = Math.max(0, Math.round(f.p[36][0])), y = Math.max(0, Math.round(f.p[27][1])), w = Math.max(1, Math.round(f.p[45][0] - x)), h = Math.max(1, Math.round(f.p[57][1] - y)), d = cut.getContext('2d')!.getImageData(x, y, w, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) n++; return n / (w * h); }
/** The face itself is never part of the background, whatever the model thinks */
export function keepFace(cut: HTMLCanvasElement, photo: HTMLCanvasElement, f: Face) {
  const x = cut.getContext('2d')!, m = f.p[30], q = (i: number, up = 0): P => [m[0] + (f.p[i][0] - m[0]) * 0.94, m[1] + (f.p[i][1] - m[1]) * 0.96 - up]; x.save(); x.beginPath();
  for (let i = 0; i <= 16; i++) x.lineTo(...q(i)); for (const i of [26, 24, 19, 17]) x.lineTo(...q(i, f.w * 0.16)); x.closePath(); x.clip(); x.drawImage(photo, 0, 0); x.restore();
  // The same for holes in the chest: below the shoulders everything between the two outer edges is the person
  const W = cut.width, H = cut.height, y0 = Math.round(f.p[8][1] + f.w * 0.3); if (y0 >= H) return cut; const a = x.getImageData(0, y0, W, H - y0), b = photo.getContext('2d')!.getImageData(0, y0, W, H - y0);
  for (let y = 0; y < H - y0; y++) { let l = 0, r = W - 1; const al = (i: number) => a.data[(y * W + i) * 4 + 3]; while (l < W && al(l) < 200) l++; while (r > l && al(r) < 200) r--; for (let i = l; i < r; i++) { const o = (y * W + i) * 4; for (let k = 0; k < 4; k++) a.data[o + k] = b.data[o + k]; } }
  x.putImageData(a, 0, y0); return cut;
}
/** What helps the background finder: how much light the face lacks, and a close box around the head */
export function hints(c: HTMLCanvasElement, f: Face) {
  const x = Math.max(0, Math.round(f.p[0][0])), y = Math.max(0, Math.round(f.p[27][1])), w = Math.max(1, Math.round(f.w)), h = Math.max(1, Math.round(f.p[57][1] - f.p[27][1])), d = c.getContext('2d')!.getImageData(x, y, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  const m = Math.max(4, s / (d.length / 4)), bx = Math.max(0, Math.round(f.p[27][0] - 1.25 * f.w)), by = Math.max(0, Math.round(f.p[27][1] - 1.4 * f.w)), look: [number, number, number, number] = [bx, by, Math.min(c.width - bx, Math.round(2.5 * f.w)), Math.min(c.height - by, Math.round(2.9 * f.w))];
  return { gain: m < 105 ? Math.min(4, 120 / m) : 1, look: [look] };
}
