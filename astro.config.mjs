import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';

const claferGrammar = JSON.parse(
  fs.readFileSync(new URL('./src/grammars/clafer.tmLanguage.json', import.meta.url), 'utf-8')
);

const site = process.env.SITE_URL || 'https://clafer.org';
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  compressHTML: false,
  build: {
    // preserve: /about/index.astro -> /about/index.html, while /p/about.astro -> /p/about.html and /[year]/[month]/[slug].astro -> /YYYY/MM/slug.html
    format: 'preserve',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-default',
      },
      langs: [
        {
          ...claferGrammar,
          name: 'clafer',
          aliases: ['cfr'],
        },
      ],
    },
  },
});
