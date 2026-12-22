import { defineConfig } from 'astro/config';

// SITE_BASE is for hosting under a subfolder, such as /ounce86/ on GitHub Pages.
export default defineConfig({
  base: process.env.SITE_BASE ?? '/',
  trailingSlash: 'always',
});
