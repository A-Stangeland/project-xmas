// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import { unified } from '@astrojs/markdown-remark';
import remarkDirective from 'remark-directive';
import remarkAdmonitions from './src/plugins/remark-admonitions.mjs';
import remarkBaseLinks from './src/plugins/remark-base-links.mjs';
import remarkTbd from './src/plugins/remark-tbd.mjs';

const base = '/project-xmas';

export default defineConfig({
  site: 'https://a-stangeland.github.io',
  base,
  trailingSlash: 'always',
  output: 'static',
  integrations: [preact()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkDirective, remarkAdmonitions, remarkTbd, [remarkBaseLinks, { base }]],
    }),
  },
});
