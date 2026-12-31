// The 404 page: things without gravity. Build first: npm run build. LOST_TEST_BASE reuses a running preview.
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const root = path.join(__dirname, ".."), base = process.env.LOST_TEST_BASE || "http://127.0.0.1:4465/";
let server, browser;
test.before(async () => {
  if (!process.env.LOST_TEST_BASE) {
    server = spawn("npx", ["astro", "preview", "--host", "127.0.0.1", "--port", "4465"], { cwd: root, stdio: "ignore", detached: true });
    for (let i = 0; i < 60; i++) { try { await fetch(base); break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  }
  browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
});
test.after(async () => { await browser?.close(); if (server) process.kill(-server.pid); });

// Few pixels: the test machine draws without a graphics card.
const phone = { viewport: { width: 390, height: 800 }, deviceScaleFactor: 0.4, isMobile: true, hasTouch: true }, desk = { viewport: { width: 1100, height: 700 }, deviceScaleFactor: 0.4 };
async function visit(options, run, where = "no-existe/otra/") {
  const context = await browser.newContext(options), page = await context.newPage(), wrong = []; page.on("pageerror", (e) => wrong.push(e.message));
  page.on("request", (r) => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) wrong.push(`external request ${r.url()}`); });
  const answer = await page.goto(base + where); assert.equal(answer.status(), 404); await page.waitForFunction(() => window.lost, null, { timeout: 15000 }); await run(page); assert.deepEqual(wrong, []); await context.close();
}
const state = (page) => page.evaluate(() => window.lost.state());
/** Everything floating in its place, and the title written. */
const settled = (page) => page.waitForFunction(() => { const s = window.lost.state(); return s.started && !s.wake && !s.away && s.toys.every((t) => Math.hypot(t.x - t.home.x, t.y - t.home.y) < 45); }, null, { timeout: 40000 });
const inside = (s) => s.toys.every((t) => t.x > -5 && t.x < s.W + 5 && t.y > -5 && t.y < s.H + 5);

for (const [name, options] of [["phone", phone], ["computer", desk]]) test(`${name}: falls in, floats to its place without covering the text, and can be thrown`, () => visit(options, async (page) => {
  await settled(page); let s = await state(page); assert.ok(inside(s));
  const text = await page.locator("[data-lost=es] .lost-text").boundingBox(), digits = s.toys.slice(0, 3);
  assert.ok(digits.every((d) => d.y > text.y + text.height) && digits[0].x < digits[1].x && digits[1].x < digits[2].x, "it reads 404 under the text");
  const zero = s.toys[1], x = zero.x - s.toys[1].home.x + zero.home.x; await page.mouse.move(x - 30, zero.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(x - 30 - i * 12, zero.y - i * 14); await page.waitForTimeout(30); }
  s = await state(page); assert.ok(Math.hypot(s.toys[1].x - zero.x, s.toys[1].y - zero.y) > 25, "it follows the pointer"); await page.mouse.up(); await settled(page); assert.ok(inside(await state(page)));
}));

test("shaking the phone brings gravity back, also for the words, and then everything returns", () => visit(phone, async (page) => {
  await settled(page);
  const shake = (n) => page.evaluate(async (times) => { for (let i = 0; i < times; i++) { dispatchEvent(new DeviceMotionEvent("devicemotion", { acceleration: { x: i % 2 ? 22 : -22, y: 6, z: 0 }, accelerationIncludingGravity: { x: 0, y: 9.8, z: 0 }, interval: 16 })); await new Promise((r) => setTimeout(r, 60)); } }, n);
  await page.evaluate(() => dispatchEvent(new DeviceMotionEvent("devicemotion", { acceleration: { x: 1.5, y: 1, z: 0 } }))); assert.equal((await state(page)).wake, 0, "walking is not shaking");
  await shake(14); let s = await state(page); assert.equal(s.wake, 1); assert.equal(s.loose, 5, "the five words let go"); await page.waitForTimeout(700); s = await state(page); assert.ok(inside(s));
  await settled(page); assert.equal((await state(page)).loose, 0); assert.equal(await page.locator("[data-lost=es] h1").innerText().then((t) => t.replace(/\s+/g, " ")), "Esta página perdió la gravedad");
}));

test("things fall towards the side where the phone is turned", () => visit(phone, async (page) => {
  await settled(page); await page.evaluate(() => { const lean = () => dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha: 0, beta: 0, gamma: 80 })); lean(); dispatchEvent(new DeviceMotionEvent("devicemotion", { acceleration: { x: 0, y: 10, z: 0 } })); });
  await page.waitForTimeout(1300); const s = await state(page); assert.ok(s.toys.slice(0, 3).every((t) => t.x > t.home.x) && s.toys.reduce((n, t) => n + t.x, 0) / s.toys.length > 235, "to the right");
}));

test("the button shakes, links work, and it is in the language of the address", () => visit(desk, async (page) => {
  assert.equal(await page.locator("h1:visible").innerText().then((t) => t.replace(/\s+/g, " ")), "This page lost its gravity"); await page.getByRole("button", { name: "Shake" }).click(); assert.equal((await state(page)).wake, 1);
  await page.getByRole("link", { name: "Back to home" }).click(); await page.waitForURL(`${base}en/`);
}, "en/nothing/"));

test("with less motion nothing moves by itself, and things can still be dragged", () => visit({ ...phone, reducedMotion: "reduce" }, async (page) => {
  const a = await state(page); await page.waitForTimeout(500); const b = await state(page); assert.ok(a.toys.every((t, i) => Math.hypot(t.x - b.toys[i].x, t.y - b.toys[i].y) < 3)); assert.equal(await page.getByRole("button").count(), 0);
  await page.evaluate(() => dispatchEvent(new DeviceMotionEvent("devicemotion", { acceleration: { x: 30, y: 0, z: 0 } }))); assert.equal((await state(page)).wake, 0);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze(); assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`), []);
}));

test("without JavaScript or without 3D there is a message and a way home", async () => {
  for (const js of [false, true]) {
    const context = await browser.newContext({ ...phone, javaScriptEnabled: js }), page = await context.newPage(); if (js) await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(`${base}nada/`); if (js) await page.locator(".lost-room").waitFor({ state: "detached" });
    assert.ok(await page.getByRole("link", { name: "Volver al inicio" }).isVisible()); assert.equal(await page.getByRole("button").count(), 0); await context.close();
  }
});

for (const [width, height, scale] of [[320, 568, 1], [390, 664, 1], [844, 390, 1], [390, 480, 1.5]]) test(`fits in ${width}×${height}${scale > 1 ? " with big text" : ""}`, () => visit({ ...phone, viewport: { width, height } }, async (page) => {
  if (scale > 1) { await page.evaluate((s) => document.documentElement.style.setProperty("--text-scale", s), scale); await page.waitForFunction(() => /pan-y/.test(document.querySelector(".lost-room").style.touchAction), null, { timeout: 5000 }); }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); const home = await page.getByRole("link", { name: "Volver al inicio" }).boundingBox(); assert.ok(home.x >= 0 && home.x + home.width <= width && (scale > 1 || home.y + home.height <= height));
  await settled(page); assert.equal(await page.locator(".lost-room.is-behind").count(), scale > 1 ? 1 : 0, "dim only without room"); if (scale > 1) return;
  const text = await page.locator("[data-lost=es] .lost-text").boundingBox(), { toys } = await state(page); assert.ok(toys.slice(0, 3).every((t) => t.y > text.y + text.height || t.x > text.x + text.width), "the number is not over the text");
}));
