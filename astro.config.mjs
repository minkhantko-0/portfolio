// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import headers from './src/integrations/headers';

// https://astro.build/config
export default defineConfig({
  site: 'https://minkhantko.com',
  integrations: [sitemap(), headers()],
  vite: {
    plugins: [tailwindcss()],
    build: { sourcemap: true },
  },
});
