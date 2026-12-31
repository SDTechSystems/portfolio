// Gallery covers for /paginas/: screenshots the top of each sample site (without the SD Tech bar)
// into public/muestras/<site>/portada.webp. Needs a running preview: npm run build && npm run preview.
// Usage: node tools/sample-sites/covers.cjs [base-url] [site ...] (every site when none is named)
const { chromium } = require("playwright");
const sharp = require("sharp");
const path = require("node:path");
const base = process.argv[2] || "http://localhost:4321/";
const only = process.argv.slice(3);
const sites = ["el-tranvia", "brasa-brava", "sereno", "aurelia", "orbita", "arco", "la-navaja", "michi-firulais", "ebano", "pompon", "pompon-panel", "villa-serena", "hacienda-magnolia", "fosforo", "castelar"].filter((s) => !only.length || only.includes(s));
// Pages that are not at /muestras/<site>/.
const special = { "pompon-panel": { path: "pompon/panel", file: "pompon/portada-panel.webp" } };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  for (const slug of sites) {
    await page.goto(`${base}muestras/${special[slug]?.path ?? slug}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.querySelector(".sd-bar")?.remove());
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const png = await page.screenshot();
    await sharp(png).resize(1200, 750).webp({ quality: 74, effort: 5 }).toFile(path.join(__dirname, "../../public/muestras", special[slug]?.file ?? `${slug}/portada.webp`));
    console.log("cover", slug);
  }
  await browser.close();
})();
