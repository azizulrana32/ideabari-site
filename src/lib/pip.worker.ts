// Puts the camera in a circle on top of the screen picture. It runs in a worker, because the page itself is slowed down as soon as another tab is in front.
type In = { screen: ReadableStream<VideoFrame>; cam: ReadableStream<VideoFrame>; out: WritableStream<VideoFrame>; corner: string };
onmessage = ({ data }: MessageEvent<In>) => {
  let s: VideoFrame | null = null, c: VideoFrame | null = null, over = false, sending = false;
  const pump = async (r: ReadableStreamDefaultReader<VideoFrame>, set: (f: VideoFrame) => void) => { for (;;) { const { done, value } = await r.read(); if (done) return; set(value); } };
  const w = data.out.getWriter(), cv = new OffscreenCanvas(2, 2), x = cv.getContext('2d', { alpha: false })!, t0 = performance.now();
  pump(data.cam.getReader(), (f) => { c?.close(); c = f; }).catch(() => {});
  pump(data.screen.getReader(), (f) => { s?.close(); s = f; }).catch(() => {}).finally(() => { over = true; });
  const timer = setInterval(async () => {
    if (over) { clearInterval(timer); s?.close(); c?.close(); w.close().catch(() => {}); return; }
    if (!s || sending) return; sending = true;
    try {
      const W = s.displayWidth & ~1, H = s.displayHeight & ~1; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      x.drawImage(s, 0, 0, W, H);
      if (c) {
        const d = Math.min(W, H) * 0.24, m = d * 0.14, X = data.corner === 'l' ? m : W - d - m, Y = H - d - m, q = Math.min(c.displayWidth, c.displayHeight);
        x.save(); x.beginPath(); x.arc(X + d / 2, Y + d / 2, d / 2, 0, 7); x.clip(); x.drawImage(c, (c.displayWidth - q) / 2, (c.displayHeight - q) / 2, q, q, X, Y, d, d); x.restore();
        x.beginPath(); x.arc(X + d / 2, Y + d / 2, d / 2, 0, 7); x.lineWidth = d * 0.025; x.strokeStyle = '#fff'; x.stroke();
      }
      await w.write(new VideoFrame(cv, { timestamp: Math.round((performance.now() - t0) * 1000) }));
    } catch { over = true; }
    sending = false;
  }, 1000 / 30);
};
