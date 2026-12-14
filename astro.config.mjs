import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = 'https://sdtechsystems.dev';
const base = process.env.PAGES_BASE || '/';

// The site is built for the root of sdtechsystems.dev, so its images use paths such as
// /brand/logo-horizontal.png. GitHub Pages also serves the same files at
// sdtechsystems.github.io/portfolio/, where those paths miss the /portfolio/ folder and every
// image breaks. This sends anyone who opens the github.io address to the same page on the
// real domain, before anything else loads.
const githubIoRedirect = `<script>if(/\\.github\\.io$/.test(location.hostname))location.replace(${JSON.stringify(site)}+location.pathname.replace(/^\\/portfolio(?=\\/|$)/,'')+location.search+location.hash)</script>`;

function redirectGithubIo() {
  return {
    name: 'redirect-github-io',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (base !== '/') return; // a /portfolio/ preview build works on github.io as it is
        const walk = async (folder) => {
          for (const entry of await readdir(folder, { withFileTypes: true })) {
            const path = join(folder, entry.name);
            if (entry.isDirectory()) await walk(path);
            else if (entry.name.endsWith('.html')) {
              const html = await readFile(path, 'utf8');
              const withRedirect = html.replace(/<head(\s[^>]*)?>/i, (head) => head + githubIoRedirect);
              if (withRedirect !== html) await writeFile(path, withRedirect);
            }
          }
        };
        await walk(fileURLToPath(dir));
      },
    },
  };
}

export default defineConfig({
  site,
  base,
  output: 'static',
  devToolbar: { enabled: false },
  // The page CSS (~10 KB compressed) goes inside each HTML file, so a phone can paint the page
  // without waiting for a second request (PageSpeed "render-blocking requests").
  build: { inlineStylesheets: 'always' },
  integrations: [redirectGithubIo()],
});
