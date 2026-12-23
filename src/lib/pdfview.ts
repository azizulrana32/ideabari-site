// pdf.js (Apache-2.0), loaded only when a page really has to be drawn. Its fonts, CMaps and image decoders are copied to /pdfjs/ by astro.config.mjs.
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { canvasOf } from './filetool';
export type Pdf = PDFDocumentProxy;

export async function openPdf(data: ArrayBuffer, password?: string) {
  const lib = await import('pdfjs-dist/legacy/build/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
  // pdf.js takes the buffer over, so it gets its own copy
  return lib.getDocument({ data: data.slice(0), password, cMapUrl: '/pdfjs/cmaps/', standardFontDataUrl: '/pdfjs/standard_fonts/', wasmUrl: '/pdfjs/wasm/', iccUrl: '/pdfjs/iccs/' }).promise as Promise<Pdf>;
}

// Draws page n (from 1). iPhones refuse canvases above about 16.7 million pixels, so very big pages are scaled down.
export async function drawPage(doc: Pdf, n: number, scale: number, rotate = 0) {
  const page = await doc.getPage(n), rotation = (page.rotate + rotate) % 360, one = page.getViewport({ scale: 1, rotation });
  const s = Math.min(scale, Math.sqrt(16_000_000 / (one.width * one.height))), viewport = page.getViewport({ scale: s, rotation });
  const { c } = canvasOf(viewport.width, viewport.height, '#fff');
  // 'print' does not wait for screen frames, so the work goes on when the visitor looks at another tab
  await page.render({ canvas: c, viewport, intent: 'print' }).promise; page.cleanup();
  return c;
}

// "1-3, 5, 8-" -> [1,2,3,5,8,9,...]; null when it is not a valid list. Bangla digits work too.
export function pageList(text: string, total: number) {
  const t = text.replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c))).replace(/[–—]/g, '-').trim(), out: number[] = [];
  if (!t) return Array.from({ length: total }, (_, i) => i + 1);
  for (const part of t.split(/[,،;]+/).map((p) => p.trim()).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*(-?)\s*(\d*)$/); if (!m || (!m[1] && !m[3])) return null;
    const a = m[1] ? +m[1] : 1, b = m[2] ? (m[3] ? +m[3] : total) : a;
    if (a < 1 || b > total || a > b) return null;
    for (let i = a; i <= b; i++) if (!out.includes(i)) out.push(i);
  }
  return out.length ? out : null;
}
