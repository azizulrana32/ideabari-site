import { cpSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import i18n from './scripts/i18n-extract.mjs';
// Fonts, character maps and image decoders that pdf.js fetches when a PDF needs them (public/pdfjs is not in git)
for (const d of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) cpSync(new URL(`./node_modules/pdfjs-dist/${d}`, import.meta.url), new URL(`./public/pdfjs/${d}`, import.meta.url), { recursive: true });
// Text reading (Tesseract, Apache-2.0) and portrait cut-out (MODNet Apache-2.0, ONNX Runtime MIT): fetched only when a visitor uses the tool, not in git either
const put = (from, to) => cpSync(new URL(`./node_modules/${from}`, import.meta.url), new URL(`./public/${to}`, import.meta.url));
put('tesseract.js/dist/worker.min.js', 'ocr/worker.min.js');
for (const k of ['', '-simd', '-relaxedsimd']) put(`tesseract.js-core/tesseract-core${k}-lstm.wasm.js`, `ocr/tesseract-core${k}-lstm.wasm.js`);
put('@tesseract.js-data/ben/4.0.0/ben.traineddata.gz', 'ocr/ben.traineddata.gz'); put('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'ocr/eng.traineddata.gz');
put('sts-rmbg-modnet/models/Xenova/modnet/onnx/model_quantized.onnx', 'matte/modnet.onnx');
for (const m of ['tiny_face_detector', 'face_landmark_68', 'age_gender']) for (const e of ['-weights_manifest.json', '.bin']) put(`@vladmandic/face-api/model/${m}_model${e}`, `face/${m}_model${e}`);
export default defineConfig({ site: 'https://ideabari.com', trailingSlash: 'ignore', integrations: [sitemap(), i18n()] });
