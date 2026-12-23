import { cpSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import i18n from './scripts/i18n-extract.mjs';
// Fonts, character maps and image decoders that pdf.js fetches when a PDF needs them (public/pdfjs is not in git)
for (const d of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) cpSync(new URL(`./node_modules/pdfjs-dist/${d}`, import.meta.url), new URL(`./public/pdfjs/${d}`, import.meta.url), { recursive: true });
export default defineConfig({ site: 'https://ideabari.com', trailingSlash: 'ignore', integrations: [sitemap(), i18n()] });
