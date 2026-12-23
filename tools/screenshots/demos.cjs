// Card screenshots of the software demos: public/screenshots/demo-<id>.png, 1440 × 900, without the
// SD Tech bar or floating buttons. Needs a running preview; then run convert.mjs for the WebP copies.
// Usage: node tools/screenshots/demos.cjs [base-url] [id ...]
const { chromium } = require("playwright");
const path = require("node:path");
const base = process.argv[2] || "http://localhost:4321/";
const ids = process.argv.length > 3 ? process.argv.slice(3) : ["agenda", "restaurante", "cotizaciones", "ordenes", "finanzas", "akashic-tv", "tasktone"];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  for (const id of ids) {
    await page.goto(`${base}es/demos/${id}/`, { waitUntil: "networkidle" });
    // The restaurant opens on an empty table: show one with an order.
    if (id === "restaurante") await page.locator(".rs-table").nth(4).click();
    await page.addStyleTag({ content: ".demo-toolbar{display:none!important}" });
    await page.evaluate(() => { for (const e of document.querySelectorAll("body *")) if (getComputedStyle(e).position === "fixed") e.style.display = "none"; document.activeElement?.blur(); });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(__dirname, "../../public/screenshots", `demo-${id}.png`) });
    console.log("screenshot", id);
  }
  await browser.close();
})();
