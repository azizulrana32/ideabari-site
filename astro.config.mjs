import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import i18n from './scripts/i18n-extract.mjs';
export default defineConfig({ site: 'https://ideabari.com', trailingSlash: 'ignore', integrations: [sitemap(), i18n()] });
