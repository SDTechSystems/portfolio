// The legal pages, whose text types itself. Build first: npm run build. CHAT_TEST_BASE reuses a running preview.
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const root = path.join(__dirname, "../.."), base = process.env.CHAT_TEST_BASE || "http://127.0.0.1:4463/";
let server, browser;
test.before(async () => {
  if (!process.env.CHAT_TEST_BASE) {
    server = spawn(process.execPath, [path.join(root, "node_modules/astro/bin/astro.mjs"), "preview", "--host", "127.0.0.1", "--port", "4463"], { cwd: root, stdio: "ignore" });
    for (let i = 0; i < 60; i++) { try { if ((await fetch(base)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  }
  browser = await chromium.launch();
});
test.after(async () => { await browser?.close(); server?.kill(); });
const text = (page) => page.locator("main").evaluate((m) => m.textContent.replace(/\s+/g, " "));
const hidden = (page) => page.evaluate(() => document.querySelectorAll(".is-waiting,.is-typing,.is-untyped,.type-caret").length + (CSS.highlights.get("untyped")?.size ?? 0));

for (const where of ["privacidad/", "terminos/", "auditortech/privacidad/"]) test(`${where}: types itself quickly, with the whole text in the page all the time`, async () => {
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } }), still = await plain.newPage(); await still.goto(base + where); const whole = await text(still);
  assert.equal(await still.locator(".lg-part").evaluateAll((p) => p.filter((x) => getComputedStyle(x).opacity !== "1").length), 0, "without JavaScript everything is shown"); await plain.close();
  const context = await browser.newContext({ viewport: { width: 360, height: 740 } }), page = await context.newPage(), wrong = []; page.on("pageerror", (e) => wrong.push(e.message));
  await page.goto(base + where); await page.waitForFunction(() => document.querySelector(".is-typing")); const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  assert.equal(await text(page), whole, "typing does not take the text out"); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  for (let y = 0; y < tall; y += 600) { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(60); }
  await page.waitForFunction(() => !document.querySelector(".is-waiting,.is-typing"), null, { timeout: 5000 });
  assert.equal(await hidden(page), 0); assert.equal(await text(page), whole); assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), tall, "nothing moves"); assert.deepEqual(wrong, []); await context.close();
});

test("with less motion the text is there from the start, and it is accessible", async () => {
  for (const where of ["privacidad/", "terminos/", "auditortech/privacidad/"]) {
    const context = await browser.newContext({ reducedMotion: "reduce" }), page = await context.newPage(); await page.goto(base + where); assert.equal(await hidden(page), 0);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze(); assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`), [], where); await context.close();
  }
});
