// The assistant of SD Tech Systems in a browser, with a false service. Build first: npm run build
// CHAT_TEST_BASE reuses a running preview.
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const { service, ours } = require("./servicio.cjs");
const root = path.join(__dirname, "../.."), base = process.env.CHAT_TEST_BASE || "http://127.0.0.1:4461/";
let server, browser;
test.before(async () => {
  if (!process.env.CHAT_TEST_BASE) {
    server = spawn(process.execPath, [path.join(root, "node_modules/astro/bin/astro.mjs"), "preview", "--host", "127.0.0.1", "--port", "4461"], { cwd: root, stdio: "ignore" });
    for (let i = 0; i < 60; i++) { try { if ((await fetch(base)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  }
  browser = await chromium.launch();
});
test.after(async () => { await browser?.close(); server?.kill(); });

async function visit(where, { ai, ...options }, run) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: "reduce", ...options }), page = await context.newPage(), wrong = [], asked = await service(page, ai);
  page.on("pageerror", (e) => wrong.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !ours(m.location().url)) wrong.push(m.text()); });
  page.on("request", (r) => { if (!r.url().startsWith(base) && !r.url().startsWith("data:") && !ours(r.url())) wrong.push(`external request ${r.url()}`); });
  await page.goto(base + where); await run(page, asked, context); assert.deepEqual(wrong, []); await context.close();
}
const reply = (text, more = {}) => ({ text, options: [], link: "", close: "no", ...more });
const summary = { summary: { business: "Panadería en Cali", need: "Recibir pedidos en una página", details: ["Hoy usa WhatsApp"], open: ["Valor"] } };
/** The site can have the AI of the assistant off (src/data/chatbots/service.ts); most tests are about it being on. */
const open = async (page, ai = 'on') => { await page.locator('#sa-chat').evaluate((d, v) => { d.dataset.writer = v; }, ai); await page.locator(".sa-fab").click(); await page.waitForFunction(() => document.activeElement?.id === "sa-input" && document.querySelector("[data-sa] .cb-bot")); };
/** Every script asked for from now on takes a while, as in a slow connection. */
const slowScripts = (page) => page.route(/_astro\/.*\.js/, async (route) => { await new Promise((r) => setTimeout(r, 700)); await route.continue(); });
const bots = (page) => page.locator("[data-sa] .cb-bot:not(.cb-dots)");
const ask = async (page, text) => { const n = await bots(page).count(); await page.fill("#sa-input", text); await page.keyboard.press("Enter"); await bots(page).nth(n).waitFor(); return bots(page).nth(n).locator(".cb-text").innerText(); };
const message = async (page) => { await page.waitForFunction(() => document.querySelector(".sa-sum:not([aria-busy]) a")); return new URL(await page.locator(".sa-sum a").getAttribute("href")).searchParams.get("text"); };
const axe = async (page, name) => {
  const { violations } = await new AxeBuilder({ page }).include("[data-sa]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target + " " + (n.any[0]?.message ?? "")).join(" | ")}`), [], name);
};

for (const lang of ["es", "en"]) test(`${lang}: talks, offers a page, and prepares the summary for WhatsApp when they want to start`, () => {
  const ai = (_, b) => b.summary ? summary : b.messages.length < 3 ? reply("Un catálogo puede bastar.", { options: ["Por chat"], link: "paginas" }) : reply("Te dejo el resumen.", { close: "listo" });
  return visit(`${lang}/`, { ai }, async (page, asked) => {
    await open(page); await axe(page, "just opened");
    assert.equal(await ask(page, "Tengo una panadería"), "Un catálogo puede bastar.");
    assert.ok((await page.locator("[data-sa] .cb-actions a").getAttribute("href")).endsWith(`/${lang}/paginas/`)); await axe(page, "with an answer");
    assert.deepEqual(asked[0], { path: "/asistente", body: { lang, messages: [{ role: "user", text: "Tengo una panadería" }] } });
    await page.locator("[data-sa] .cb-options button").click();
    const text = await message(page); await axe(page, "with the summary");
    for (const part of [/Panadería en Cali/, /Recibir pedidos en una página/, /Hoy usa WhatsApp/, /Valor/, /• Tengo una panadería\n• Por chat/]) assert.match(text, part);
    assert.match(text, lang === "es" ? /^Hola Juan/ : /^Hi Juan/); assert.doesNotMatch(text, /catálogo puede bastar/, "what the assistant said is not presented as theirs");
    assert.match(await page.locator(".sa-sum a").getAttribute("href"), /^https:\/\/wa\.me\/573058147293\?text=/);
    await page.locator(".sa-sum textarea").fill("Otra cosa & más"); assert.equal(await message(page), "Otra cosa & más");
  });
});

test("goes on in another page, starts over, and gives the focus back", () => visit("es/", { ai: () => reply("Claro.") }, async (page, asked) => {
  await open(page); await ask(page, "quiero una tienda"); await page.goto(`${base}es/marcas/`); await open(page);
  assert.equal(await page.locator("[data-sa] .cb-me").count(), 1); await ask(page, "y un logo"); assert.equal(asked.at(-1).body.messages.length, 3);
  await page.goto(`${base}en/marcas/`); await open(page); assert.equal(await page.locator("[data-sa] .cb-me").count(), 0, "each language has its own");
  await page.goto(`${base}es/marcas/`); await open(page); await page.locator("[data-sa-restart]").click(); assert.equal(await page.locator("[data-sa] .cb-me").count(), 0);
  assert.equal(await page.evaluate(() => sessionStorage.getItem("sd-asistente")), null);
  await page.keyboard.press("Escape"); await page.waitForFunction(() => !document.querySelector("#sa-chat").open && document.activeElement.className === "sa-fab", null, { timeout: 3000 });
}));

test("without AI it says so, answers what it has ready and hands over the rest", () => visit("es/", {}, async (page, asked) => {
  await open(page); assert.match(await ask(page, "¿Cuánto cuesta un chatbot?"), /\$150\.000.*\$250\.000/s); assert.equal(await page.locator(".sa-off").count(), 1);
  assert.match(await ask(page, "llevo todo en un cuaderno"), /AuditorTech/); assert.match(await ask(page, "hacen páginas web?"), /no tienen un precio fijo/i);
  assert.match(await ask(page, "qué opinas de los volcanes"), /Juan/); const text = await message(page);
  assert.match(text, /volcanes/); assert.match(text, /cuaderno/); assert.equal(await page.locator(".sa-off").count(), 1); assert.equal(asked.length, 1, "it does not insist");
}));

test("the WhatsApp button works at any time, and the message fits in a link", () => visit("es/", { ai: (_, b) => b.summary ? summary : reply("Entiendo.") }, async (page) => {
  await open(page); await page.locator("[data-sa-person]").click(); assert.match(await bots(page).last().innerText(), /primero/); assert.equal(await page.locator(".sa-sum").count(), 0);
  for (let i = 0; i < 9; i++) await ask(page, `mensaje ${i} ${"largo ".repeat(60)}`);
  await page.locator("[data-sa-person]").click(); const text = await message(page);
  assert.ok(text.length <= 1500, String(text.length)); assert.match(text, /mensaje 8/); assert.match(text, /Panadería/);
}));

test("what people and the AI write is shown as text, never as code", () => visit("es/", { ai: (_, b) => b.summary ? summary : reply("<img src=x onerror=alert(1)>", { options: ["<b>x</b>"], link: "https://malo.com" }) }, async (page) => {
  await open(page); assert.equal(await ask(page, "<script>alert(1)</script>"), "<img src=x onerror=alert(1)>");
  assert.equal(await page.locator("[data-sa] .cb-log :is(img,script,b)").count(), 0); assert.equal(await page.locator("[data-sa] .cb-actions a").count(), 0);
}));

test("fits on phones, with big text, and does not cover the other buttons", () => visit("es/", { viewport: { width: 360, height: 740 }, ai: () => reply("Claro.", { options: ["Una opción más larga de lo normal", "Otra"] }) }, async (page) => {
  const box = (s) => page.locator(s).boundingBox(), apart = (a, b) => a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
  assert.ok(apart(await box(".sa-fab"), await box(".wa-float")));
  await open(page); assert.ok(await page.locator("#sa-chat").evaluate((d) => d.matches(":modal"))); await ask(page, "hola");
  for (const size of ["100%", "200%"]) { await page.evaluate((s) => { document.documentElement.style.fontSize = s; }, size); assert.ok(await page.evaluate(() => { const d = document.querySelector("#sa-chat"); return d.scrollWidth <= d.clientWidth; }), size); }
}));

test("is in the pages of the portfolio, not in the forms or the sample sites", async () => {
  const has = async (where) => (await (await fetch(base + where)).text()).includes("data-sa ") || (await (await fetch(base + where)).text()).includes("data-sa>");
  for (const w of ["es/", "en/", "es/chatbots/", "en/marcas/", "es/auditortech/", "es/paginas/", "es/marcas/pompon/"]) assert.ok(await has(w), w);
  for (const w of ["es/formularios/pagina-web/", "muestras/pompon/"]) assert.ok(!(await has(w)), w);
});

test("with the AI off it sends nothing, answers what it has ready and still hands over", () => visit("es/", {}, async (page, asked) => {
  await open(page, "off"); assert.match(await ask(page, "¿Cuánto cuesta un chatbot?"), /\$150\.000/); await ask(page, "qué opinas de los volcanes");
  assert.match(await message(page), /volcanes/); assert.equal(await page.locator(".sa-off").count(), 0); assert.equal(asked.length, 0);
}));

test("a message sent before the chat finishes loading waits and is answered", () => visit("es/", {}, async (page) => {
  await slowScripts(page); await page.locator(".sa-fab").click(); await page.fill("#sa-input", "¿Cuánto cuesta un chatbot?"); await page.keyboard.press("Enter");
  assert.equal(await page.inputValue("#sa-input"), "¿Cuánto cuesta un chatbot?"); await bots(page).nth(1).waitFor();
  assert.match(await bots(page).nth(1).innerText(), /\$150\.000/); assert.equal(await page.locator("[data-sa] .cb-me").count(), 1); assert.equal(await page.inputValue("#sa-input"), "");
}));

/** A phone whose keyboard, as the real ones, covers the page without making it shorter. */
const withKeyboard = (page) => page.addInitScript(() => {
  const seen = new EventTarget(); let keys = 0;
  Object.defineProperties(seen, { scale: { value: 1 }, offsetTop: { value: 0 }, height: { get: () => innerHeight - keys } });
  Object.defineProperty(window, "visualViewport", { value: seen });
  window.keyboard = (height) => { keys = height; seen.dispatchEvent(new Event("resize")); };
});
const phone = { viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true };

for (const [where, fab, chat, input] of [["es/", ".sa-fab", "#sa-chat", "#sa-input"], ["muestras/pompon/", ".cb-fab", "#cb-chat", "#cb-input"]]) test(`${where}: on a phone the keyboard waits for a touch, and the field stays above it`, async () => {
  const context = await browser.newContext({ reducedMotion: "reduce", ...phone }), page = await context.newPage(); await service(page); await withKeyboard(page);
  await page.goto(base + where); await page.locator(fab).click(); await page.waitForFunction((c) => document.activeElement.matches(`${c} .cb-log`), chat);
  const inside = async (s) => { const b = await page.locator(s).boundingBox(); return { top: b.y, bottom: b.y + b.height }; };
  await page.locator(input).tap(); await page.evaluate(() => keyboard(420)); await page.waitForFunction((c) => document.querySelector(c).classList.contains("has-keys"), chat);
  assert.ok((await inside(input)).bottom <= 380, "the field is above the keyboard"); assert.ok((await inside(`${chat} .cb-head`)).top >= 0, "the header too");
  assert.ok(await page.locator(`${chat} .cb-log`).evaluate((l) => l.scrollHeight - l.clientHeight - l.scrollTop < 2), "the last message is in view");
  await page.evaluate(() => keyboard(0)); assert.ok((await inside(input)).bottom > 600, "it takes the whole screen again"); await context.close();
});

for (const [where, fab, chat] of [["es/", ".sa-fab", "#sa-chat"], ["muestras/pompon/", ".cb-fab", "#cb-chat"]]) test(`${where}: the icons are in the middle of their buttons`, () => visit(where, {}, async (page) => {
  await page.locator(fab).click(); await page.waitForFunction((c) => document.querySelector(c).open, chat);
  const off = await page.locator(`${chat} :is(.cb-head,.cb-form) button`).evaluateAll((all) => all.map((b) => { const r = b.getBoundingClientRect(), i = b.querySelector("svg").getBoundingClientRect(); return Math.max(Math.abs(i.x + i.width / 2 - r.x - r.width / 2), Math.abs(i.y + i.height / 2 - r.y - r.height / 2)); }));
  assert.ok(off.length >= 3 && off.every((d) => d < 0.6), String(off));
}));
