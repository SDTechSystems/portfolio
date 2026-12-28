// The chat in a real browser: node --test tests/chatbots/widget.test.cjs (needs `npm run build` first).
// CHAT_TEST_BASE uses a server that is already running.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { chromium } = require("playwright");
const { default: AxeBuilder } = require("@axe-core/playwright");
const { service, ours } = require("./servicio.cjs");

const base = process.env.CHAT_TEST_BASE || "http://127.0.0.1:4459/";
// CHAT_TEST_SITES limits the sample sites, to run them in parallel; "none" runs only the shared tests.
const ALL = ["pompon", "brasa-brava", "arco", "villa-serena", "hacienda-magnolia", "fosforo", "castelar", "sereno", "aurelia", "orbita", "la-navaja", "michi-firulais", "ebano"];
const SITES = process.env.CHAT_TEST_SITES?.split(",") ?? ALL;
let browser, server;

before(async () => {
  if (!process.env.CHAT_TEST_BASE) {
    server = spawn(process.execPath, ["node_modules/astro/astro.js", "preview", "--host", "127.0.0.1", "--port", "4459"], { stdio: "ignore", env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" } });
    let up = false;
    for (let i = 0; i < 80 && !up; i++) {
      up = await fetch(base).then((r) => r.ok, () => false);
      if (!up) await new Promise((r) => setTimeout(r, 250));
    }
    assert.ok(up, "the preview server did not start");
  }
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

/** Runs `use` in a page of its own and fails on page errors or requests to other sites. `ai` answers for the service;
    without it, the service is down and the bots use only their prepared answers. */
async function visit(path, { ai, ...options }, use) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", ...options });
  const page = await context.newPage(), wrong = [], asked = await service(page, ai);
  page.on("pageerror", (e) => wrong.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !ours(m.location().url)) wrong.push(m.text()); });
  page.on("request", (r) => { if (!/^(data|blob):/.test(r.url()) && !ours(r.url()) && new URL(r.url()).origin !== new URL(base).origin) wrong.push(`external request ${r.url()}`); });
  try {
    await page.goto(base + path, { waitUntil: "load" });
    await use(page, context, asked);
    assert.deepEqual(wrong, []);
  } finally { await context.close(); }
}
const open = async (page) => { await page.locator(".cb-fab").click(); await page.locator(".cb-bot").first().waitFor(); };
const bots = (page) => page.locator(".cb-bot:not(.cb-dots)");
async function ask(page, text) {
  const n = await bots(page).count();
  await page.fill("#cb-input", text); await page.keyboard.press("Enter");
  await bots(page).nth(n).waitFor();
  return bots(page).nth(n).innerText();
}
const axe = async (page, name) => {
  const { violations } = await new AxeBuilder({ page }).include(".cb").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  assert.deepEqual(violations.map((v) => [v.id, v.nodes.map((n) => n.html.slice(0, 90))]), [], name);
};

for (const site of SITES.filter((x) => x !== "none")) {
  test(`${site}: closed until asked, downloads its code on opening, and works with the keyboard`, () => visit(`muestras/${site}/`, {}, async (page) => {
    const scripts = () => page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.endsWith(".js")).length);
    assert.equal(await page.locator("#cb-chat").evaluate((d) => d.open), false);
    const before = await scripts();
    await page.locator(".cb-fab").focus(); await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.id === "cb-input");
    assert.ok((await scripts()) > before, "the chat should be downloaded on opening");
    assert.match(await page.locator(".cb-chat").innerText(), /Asistente automático[\s\S]*Una IA interpreta lo que escribes y no guardamos la conversación/i);
    await axe(page, `${site} just opened`);
    await ask(page, "¿hacen envíos o domicilios?");
    assert.equal(await page.evaluate(() => document.activeElement.id), "cb-input");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#cb-chat").evaluate((d) => d.open), false);
    await page.waitForFunction(() => document.activeElement?.className === "cb-fab", null, { timeout: 3000 }); // the focus returns to the button
    await open(page);
    assert.equal(await page.locator(".cb-me").count(), 1, "closing keeps the conversation");
    await page.locator("[data-cb-restart]").click();
    assert.equal(await page.locator(".cb-me").count(), 0);
  }));

  test(`${site}: fits phones and big text, and covers the screen without letting the focus out`, () => visit(`muestras/${site}/`, { viewport: { width: 360, height: 640 }, hasTouch: true }, async (page) => {
    await open(page);
    for (const q of ["cuánto cuesta", "quiero hablar con una persona", "a".repeat(300)]) await ask(page, q);
    for (const size of ["100%", "150%", "200%"]) {
      await page.evaluate((s) => { document.documentElement.style.fontSize = s; }, size);
      const r = await page.evaluate(() => {
        const box = document.querySelector("#cb-chat").getBoundingClientRect(), log = document.querySelector("[data-cb-log]");
        const small = [...document.querySelectorAll("#cb-chat button")].filter((b) => { const c = b.getBoundingClientRect(); return c.width < 43.5 || c.height < 43.5; }).length;
        const out = [...document.querySelectorAll("#cb-chat *")].filter((e) => { const c = e.getBoundingClientRect(); return c.width > 1 && (c.right > innerWidth + 1 || c.left < -1); }).map((e) => e.className || e.tagName);
        return { w: box.width, h: box.height, iw: innerWidth, ih: innerHeight, wide: log.scrollWidth - log.clientWidth, log: log.clientHeight, small, out };
      });
      assert.equal(Math.round(r.w), r.iw, size); assert.equal(Math.round(r.h), r.ih, size);
      assert.ok(r.wide <= 0, `${size}: the conversation scrolls sideways`); assert.ok(r.log > 120, `${size}: only ${r.log}px left for the conversation`);
      assert.deepEqual([r.small, r.out], [0, []], size);
      await axe(page, `${site} on a phone at ${size}`);
    }
    for (let i = 0; i < 25; i++) { await page.keyboard.press("Tab"); assert.ok(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest("#cb-chat"))); }
  }));
}

test("what the visitor writes is shown as text, never as HTML, and is not stored", () => visit("muestras/arco/", {}, async (page) => {
  await open(page);
  const evil = '<img src=x onerror="window.hacked=1"><b>hola</b>';
  await ask(page, evil);
  assert.equal(await page.locator(".cb-me p").innerText(), evil);
  assert.equal(await page.locator(".cb-me img, .cb-me b").count(), 0);
  assert.equal(await page.evaluate(() => window.hacked), undefined);
  assert.ok(!(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))).includes("onerror"));
  await page.fill("#cb-input", "   "); await page.keyboard.press("Enter");
  assert.equal(await page.locator(".cb-me").count(), 1, "an empty message sends nothing");
}));

test("two quick questions are answered in order, and starting again drops the pending answer", () => visit("muestras/arco/", { reducedMotion: "no-preference" }, async (page) => {
  await open(page);
  for (const q of ["¿dónde quedan?", "¿puedo pagar a cuotas?"]) { await page.fill("#cb-input", q); await page.keyboard.press("Enter"); }
  await bots(page).nth(2).waitFor();
  assert.match(await bots(page).nth(1).innerText(), /Carrera 100/); assert.match(await bots(page).nth(2).innerText(), /24 cuotas/);
  await page.fill("#cb-input", "¿dónde quedan?"); await page.keyboard.press("Enter");
  await page.locator(".cb-dots").waitFor(); await page.locator("[data-cb-restart]").click();
  await page.waitForTimeout(1500);
  assert.equal(await bots(page).count(), 1);
}));

test("writing to the team opens the sample message and sends nothing", () => visit("muestras/brasa-brava/", {}, async (page, context) => {
  await open(page); await ask(page, "que trae el combo la brava");
  const pages = context.pages().length;
  await page.getByRole("button", { name: "Escribirle al equipo" }).last().click();
  assert.ok(await page.locator("#sd-order").evaluate((d) => d.open));
  assert.match(await page.locator("#sd-order").innerText(), /La Brava/);
  assert.equal(context.pages().length, pages);
}));

test("links of the chat lead to a place that exists", async () => {
  for (const [site, q, place] of [["brasa-brava", "que combos hay", "#"], ["arco", "quiero una cita", "#"], ["villa-serena", "que inmuebles hay", "#"], ["fosforo", "quiero armar mi pizza", "#"], ["castelar", "quiero una consulta", "#"], ["la-navaja", "quiero un turno", "#"], ["aurelia", "quiero reservar", "#"], ["pompon", "cuánto cuesta el envío", "?pagina="]])
    await visit(`muestras/${site}/`, {}, async (page) => {
      await open(page); await ask(page, q);
      const start = [page.url(), await page.evaluate(() => scrollY)];
      await bots(page).last().locator(".cb-actions button:not(.cb-main)").click();
      await page.waitForFunction(([url, y]) => location.href !== url || scrollY !== y, start, { timeout: 4000 });
      if (place === "?pagina=") assert.match(page.url(), /pagina=/);
    });
});

test("Pompón: a price changed in the panel is the price the bot gives", () => visit("muestras/pompon/", {}, async (page) => {
  await open(page);
  assert.match(await ask(page, "cuánto vale el gorro pompón"), /34\.900/);
  const changed = await page.evaluate(() => {
    for (const store of [localStorage, sessionStorage]) for (const k of Object.keys(store)) if (k.includes("pompon:publicado")) {
      const raw = store[k], next = raw.replaceAll("34900", "31500"); if (next !== raw) { store[k] = next; return true; }
    }
    return false;
  });
  assert.ok(changed, "the published content should be stored in the browser");
  assert.match(await ask(page, "cuánto vale el gorro pompón"), /31\.500/);
}));

test("no chat in the panel, in the draft preview, in the portfolio, or without JavaScript", async () => {
  for (const path of ["muestras/pompon/panel/", "muestras/pompon/?borrador=1", ""]) await visit(path, {}, async (page) => {
    await page.waitForTimeout(600);
    for (const frame of page.frames()) assert.equal(await frame.locator(".cb-fab:visible").count(), 0, `${path} in ${frame.url()}`);
  });
  await visit("muestras/arco/", { javaScriptEnabled: false }, async (page) => assert.equal(await page.locator(".cb-fab:visible").count(), 0));
});

if (!process.env.CHAT_TEST_SITES || SITES.includes("none")) {
  test("the AI tells the topic of an indirect question, and only gets what it needs", async () => {
    const said = "a mi hija todo se le quedó chiquito", talla = /talla/i;
    await visit("muestras/pompon/", { ai: () => ({ top: [["guia:", 0.97], ["", 0.01]], other: 0.02 }) }, async (page, _, asked) => {
      await open(page); await ask(page, "hola"); await ask(page, said);
      const last = asked.at(-1); assert.equal(last.path, "/interpretar"); assert.deepEqual(Object.keys(last.body).sort(), ["before", "slug", "text"]);
      assert.equal(last.body.text, said); assert.equal(last.body.before, "hola"); assert.equal(last.body.slug, "pompon");
      const n = asked.length; await page.locator(".cb-options button").first().click(); await page.waitForTimeout(200); assert.equal(asked.length, n, "a button needs no interpretation");
    });
  });
  test("without the service the chat answers by itself and stops asking for a while", () => visit("muestras/pompon/", {}, async (page, _, asked) => {
    await open(page); assert.match(await ask(page, "¿cuánto cuesta el envío?"), /envío/i); await ask(page, "tienen algo de unicornios"); assert.equal(asked.length, 1);
  }));
}

test("a message sent, or only written, before the chat finishes loading is not lost", async () => {
  for (const send of [true, false]) await visit("muestras/arco/", {}, async (page) => {
    await page.route(/_astro\/.*\.js/, async (route) => { await new Promise((r) => setTimeout(r, 700)); await route.continue(); });
    await page.locator(".cb-fab").click(); await page.fill("#cb-input", "¿Dónde quedan?"); if (send) await page.keyboard.press("Enter");
    await page.locator(".cb-bot:not(.cb-dots)").nth(send ? 1 : 0).waitFor();
    assert.equal(await page.locator(".cb-me").count(), send ? 1 : 0); assert.equal(await page.inputValue("#cb-input"), send ? "" : "¿Dónde quedan?");
  });
});
