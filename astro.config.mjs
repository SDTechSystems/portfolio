import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sdtechsystems.dev',
  base: process.env.PAGES_BASE || '/',
  output: 'static',
  devToolbar: { enabled: false },
  // The page CSS (~10 KB compressed) goes inside each HTML file, so a phone can paint the page
  // without waiting for a second request (PageSpeed "render-blocking requests").
  build: { inlineStylesheets: 'always' },
});
