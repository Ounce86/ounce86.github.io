import { defineConfig } from 'astro/config';

// SITE_BASE is for hosting under a subfolder.
export default defineConfig({
  site: 'https://ounce86.github.io',
  base: process.env.SITE_BASE ?? '/',
  trailingSlash: 'always',
});
