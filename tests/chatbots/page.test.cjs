// /es/chatbots/ and /en/chatbots/ in a browser. Build first: npm run build && node --test tests/chatbots/page.test.cjs
// CHAT_TEST_BASE reuses a running preview.
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const chats = require("./load.cjs");
const { service, ours } = require("./servicio.cjs");
const root = path.join(__dirname, "../..");
const base = process.env.CHAT_TEST_BASE || "http://127.0.0.1:4460/";
const slugs = Object.keys(chats.businesses);
let server, browser;

test.before(async () => {
  if (!process.env.CHAT_TEST_BASE) {
    server = spawn(process.execPath, [path.join(root, "node_modules/astro/bin/astro.mjs"), "preview", "--host", "127.0.0.1", "--port", "4460"], { cwd: root, stdio: "ignore" });
    for (let i = 0; i < 60; i++) { try { if ((await fetch(base)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  }
  browser = await chromium.launch();
});
test.after(async () => { await browser?.close(); server?.kill(); });

async function visit(lang, options, run) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", ...options }), page = await context.newPage(), errors = [], outside = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await service(page);
  page.on("console", (m) => { if (m.type() === "error" && !ours(m.location().url)) errors.push(m.text()); });
  page.on("request", (r) => { if (!r.url().startsWith(base) && !ours(r.url()) && !r.url().startsWith("data:")) outside.push(r.url()); });
  await page.goto(`${base}${lang}/chatbots/`);
  await run(page);
  assert.deepEqual(errors, []); assert.deepEqual(outside, [], "it only talks to its own service");
  await context.close();
}
const noOverflow = async (page, name) => assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${name}: no horizontal scroll`);
const accessible = async (page, name) => {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target + " " + (n.any[0]?.message ?? "")).join(" | ")}`), [], `${name}: accessibility`);
};
const chosen = (page, slug) => page.waitForFunction((s) => document.querySelector(`[data-chat][data-slug="${s}"] .cb-bot`) && !document.querySelector("[data-wait]").textContent, slug);

for (const lang of ["es", "en"]) test(`${lang}: accessible in every colour of the top, and it fits`, async () => {
  await visit(lang, {}, async (page) => {
    await page.locator("[data-try]").scrollIntoViewIfNeeded(); await chosen(page, "pompon");
    for (const slug of ["brasa-brava", "arco", "pompon"]) { await page.locator(`[data-go="${slug}"]`).click(); await accessible(page, `top ${slug}`); }
    for (const width of [320, 390, 768, 961, 1280, 1920]) { await page.setViewportSize({ width, height: 900 }); await noOverflow(page, `${width}px`); }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; }); await noOverflow(page, "text at 200%");
  });
});

for (const group of [slugs.slice(0, 7), slugs.slice(7)]) test(`the chats of ${group.join(", ")} open with their colours, understand the suggestions and hand over`, async () => {
  await visit("en", {}, async (page) => {
    await page.locator("[data-try]").scrollIntoViewIfNeeded();
    for (const slug of group) {
      await page.locator(`[data-shop="${slug}"]`).click(); await chosen(page, slug);
      assert.equal(await page.locator("[data-chat]").count(), 1);
      assert.equal(await page.locator('[data-shop][aria-pressed="true"]').getAttribute("data-shop"), slug);
      assert.ok((await page.locator("[data-see]").getAttribute("href")).endsWith(`/muestras/${slug}/`));
      const name = await page.locator("[data-chat] h2").innerText();
      assert.ok(decodeURIComponent(await page.locator("[data-chat] .cb-note a").getAttribute("href")).toLowerCase().includes(name.toLowerCase()), `${slug}: the quote names it`);
      const ideas = page.locator("[data-ideas] button"); assert.equal(await ideas.count(), 3);
      for (let i = 0; i < 3; i++) {
        const ask = await ideas.nth(i).evaluate((b) => b.firstChild.textContent), bot = chats.createBot(chats.businesses[slug]);
        assert.ok(!bot.reply(ask).topics.some((t) => ["no-se", "duda", "preguntar"].includes(t)), `${slug}: ${ask}`);
        assert.ok(await ideas.nth(i).locator("[lang=en]").innerText(), "translated");
      }
      await ideas.first().click(); await page.waitForFunction(() => document.querySelectorAll("[data-chat] .cb-bot:not(.cb-dots)").length === 2);
      await accessible(page, slug);
    }
  });
});

test("a person of the business: the message is shown and nothing is sent", async () => {
  await visit("es", {}, async (page) => {
    await page.locator("[data-try]").scrollIntoViewIfNeeded(); await chosen(page, "pompon");
    const input = page.locator("[data-chat] input"); await input.fill("quiero hablar con una persona"); await input.press("Enter");
    await page.locator("[data-chat] .cb-main").click();
    assert.match(await page.locator("[data-order-text]").innerText(), /Pompón/);
    await page.keyboard.press("Escape"); assert.ok(!(await page.locator("[data-order-box]").isVisible()));
    await page.locator('[data-shop="castelar"]').click(); await page.locator('[data-shop="ebano"]').click(); await chosen(page, "ebano");
    assert.equal(await page.locator("[data-chat] .cb-me").count(), 0, "each business starts its own conversation");
  });
});

test("links of an answer open the page of that business", async () => {
  await visit("es", {}, async (page) => {
    await page.locator("[data-try]").scrollIntoViewIfNeeded(); await page.locator('[data-shop="brasa-brava"]').click(); await chosen(page, "brasa-brava");
    const input = page.locator("[data-chat] input"); await input.fill("que combos hay"); await input.press("Enter");
    await page.locator("[data-chat] .cb-actions button:not(.cb-main)").click(); await page.waitForURL("**/muestras/brasa-brava/**");
  });
});

test("the top writes, pauses, changes business and hides what is not shown", async () => {
  await visit("es", { reducedMotion: "no-preference" }, async (page) => {
    const on = page.locator(".cp-slide.is-on"); assert.equal(await on.getAttribute("data-slide"), "pompon");
    await page.waitForFunction(() => document.querySelector(".is-on [data-typing]").textContent.length > 5);
    await page.locator("[data-pause]").click(); assert.equal(await page.locator("[data-pause]").getAttribute("aria-label"), "Seguir la conversación");
    await page.waitForTimeout(150); const still = await on.locator("[data-typing]").textContent(); await page.waitForTimeout(500);
    assert.equal(await on.locator("[data-typing]").textContent(), still, "paused");
    await page.locator('[data-go="arco"]').click(); assert.equal(await on.getAttribute("data-slide"), "arco");
    assert.equal(await page.locator(".cp-slide[inert]").count(), 2);
    await page.waitForFunction(() => document.querySelector(".is-on [data-typing]").textContent.length > 3);
  });
});

test("comparison and calculator say who charges what", async () => {
  await visit("es", {}, async (page) => {
    await page.locator("[data-ask-all]").nth(1).click();
    assert.match(await page.locator("[data-answers]").nth(2).innerText(), /1042/);
    const ai = page.locator("[data-ai]"), wa = page.locator("[data-wa]"), chats = page.locator("#cp-chats"), way = (v) => page.locator(`[name=way][value=${v}]`).check({ force: true });
    assert.equal(await ai.innerText(), "US$0"); assert.equal(await wa.innerText(), "No aplica en tu página"); assert.equal(await page.locator("[data-setup]").innerText(), "Desde $150.000");
    await page.locator("[name=place][value=app]").check({ force: true }); assert.match(await page.locator("[data-setup]").innerText(), /^Desde \$150\.000, más la conexión/); assert.match(await wa.innerText(), /^1\.400 mensajes con cobro/);
    await chats.fill("100"); assert.match(await wa.innerText(), /^US\$0: son 800 mensajes/);
    await way("basic"); assert.match(await page.locator("[data-setup]").innerText(), /^\$250\.000/); assert.equal(await ai.innerText(), "US$0: unas 27 preguntas al día, dentro de lo gratuito");
    await chats.fill("1000"); await way("custom"); assert.match(await page.locator("[data-care]").innerText(), /^Necesario/); assert.equal(await ai.innerText(), "Entre US$2,6 y US$52 al mes");
    await page.locator("[name=place][value=site]").check({ force: true }); assert.equal(await wa.innerText(), "No aplica en tu página");
    await way("meta"); assert.equal(await ai.innerText(), "Entre US$320 y US$400 al mes"); assert.equal(await wa.innerText(), "Incluido en el uso de la IA");
    assert.ok(await page.locator("[name=place][value=site]").isDisabled()); assert.ok(await page.locator("[name=place][value=app]").isChecked());
  });
});

test("the limit of the free AI is shown with people", async () => {
  await visit("es", {}, async (page) => {
    const say = page.locator("[data-limit-say]"), on = () => page.locator("[data-crowd] .is-on").count();
    assert.equal(await on(), 60); assert.match(await say.innerText(), /todas/);
    await page.locator("#cp-people").fill("200"); assert.match(await say.innerText(), /todas/);
    await page.locator("#cp-people").fill("260"); assert.equal(await on(), 260); assert.match(await say.innerText(), /unas 200 personas.*otras 60/);
    assert.equal(await page.locator("[data-crowd] .is-on.is-over").count(), 60);
  });
});

test("reads without JavaScript", async () => {
  await visit("es", { javaScriptEnabled: false }, async (page) => {
    assert.ok(await page.locator(".is-on .cb-bot").first().isVisible()); assert.ok(await page.locator(".cp-noscript").isVisible());
    for (const s of ["[data-chat]", "[data-shop]", "[data-controls]", "[data-tabs]"]) assert.ok(!(await page.locator(s).first().isVisible()), s);
    assert.equal(await page.locator(".cp-view").evaluateAll((els) => els.filter((e) => getComputedStyle(e.firstElementChild).opacity !== "1").length), 0);
  });
});
