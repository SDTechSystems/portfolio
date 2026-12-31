const { chromium } = require("playwright");
const { default: AxeBuilder } = require("@axe-core/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { spawn } = require("node:child_process");
const path = require("node:path");
const flows = require("./example-flows.cjs");
const base = process.env.DEMO_TEST_BASE || "http://127.0.0.1:4455/";
const ids = (
  process.env.DEMO_TEST_IDS ||
  "akashic-vault,openmultipos,easy-drink,akashic-tv,tasktone,agenda,restaurante,cotizaciones,ordenes,finanzas"
).split(",");
const shotDir = process.env.DEMO_SCREENSHOT_DIR;
const stored = (page) =>
  page.evaluate(() => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
  }));
let preview, browser;
async function ready() {
  if (process.env.DEMO_TEST_BASE) return;
  preview = spawn(
    process.execPath,
    [
      "node_modules/astro/astro.js",
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      "4455",
    ],
    {
      stdio: "ignore",
      env: {
        ...process.env,
        PAGES_BASE: new URL(base).pathname,
        ASTRO_TELEMETRY_DISABLED: "1",
      },
    },
  );
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(base)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Preview server did not start");
}
async function screenshot(page, id, suffix = "") {
  if (!shotDir) return;
  await page.evaluate(() => {
    document.activeElement?.blur();
    window.scrollTo(0, 0);
  });
  fs.mkdirSync(shotDir, { recursive: true });
  await page.screenshot({
    path: path.join(shotDir, id + suffix + ".png"),
    fullPage: true,
  });
}
async function checkLayout(page, id, lang) {
  const screens = await page
    .locator("[data-screen]")
    .evaluateAll((nodes) => nodes.map((n) => n.dataset.screen));
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of screens) {
      await page.evaluate((name) => {
        location.hash = name;
      }, name);
      await page.waitForFunction(
        (name) => !document.querySelector(`[data-screen="${name}"]`).hidden,
        name,
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      if (overflow) {
        const bad = await page.locator("body *:visible").evaluateAll((els) =>
          els
            .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
            .slice(0, 6)
            .map((e) => ({
              tag: e.tagName,
              cls: e.className,
              right: e.getBoundingClientRect().right,
            })),
        );
        throw Error(
          `${lang}/${id}/${name} overflow at ${width}: ${JSON.stringify(bad)}`,
        );
      }
    }
  }
}
async function business(page, id) {
  await page.locator("[data-nav=sales]:visible").first().click();
  await page.locator("#product-search").fill("no-match-zz");
  assert.equal(await page.locator(".product-tile").count(), 0);
  assert.ok(await page.locator("#product-empty").isVisible());
  await page.locator("#product-search").fill("DEMO-101");
  assert.equal(await page.locator(".product-tile").count(), 1);
  await page.locator(".product-tile").click();
  await page.locator(".quantity-button").last().click();
  assert.equal(await page.locator("#cart-count").innerText(), "2");
  assert.ok(
    await page
      .locator(".quantity-button")
      .last()
      .evaluate((e) => e === document.activeElement),
  );
  await page.locator(".quantity-button").first().click();
  assert.equal(await page.locator("#cart-count").innerText(), "1");
  await page.locator("#sale-discount").fill("10");
  if (id === "openmultipos") {
    await page.locator("#business-picker").selectOption("b");
    await page.locator("#product-search").fill("DEMO-201");
    await page.locator(".product-tile").click();
    assert.equal(await page.locator("#cart-count").innerText(), "2");
  }
  await page.locator("#start-checkout").click();
  assert.ok(await page.locator("#checkout-dialog").evaluate((d) => d.open));
  await page.locator("[name=payment][value=card]").check();
  await page.locator("#checkout-form button[type=submit]").click();
  assert.ok(await page.locator("#receipt-dialog").evaluate((d) => d.open));
  const receipt = await page.locator("#receipt-total").innerText();
  assert.ok(receipt.includes(id === "openmultipos" ? "66" : "7"));
  assert.equal(await page.locator("#cart-count").innerText(), "0");
  await page.keyboard.press("Escape");
  await page.locator("[data-nav=inventory]:visible").first().click();
  await page.locator("#inventory-search").fill("DEMO-10");
  if (id === "openmultipos") {
    assert.equal(await page.locator("#inventory-rows tr").count(), 0);
    await page.locator("#business-picker").selectOption("a");
  }
  await page.locator("#inventory-search").fill("DEMO-101");
  assert.equal(await page.locator("#inventory-rows tr").count(), 1);
  assert.equal(
    await page.locator("#inventory-rows tr td").nth(3).innerText(),
    "31",
  );
  await page.locator("#inventory-rows button").click();
  assert.ok(await page.locator("#product-dialog").evaluate((d) => d.open));
  await page.keyboard.press("Escape");
  await page.locator("[data-nav=reports]:visible").first().click();
  const before = await page.locator("#report-revenue").innerText();
  await page.locator("#report-period").selectOption("week");
  assert.notEqual(await page.locator("#report-revenue").innerText(), before);
  await page.locator("[data-nav=settings]:visible").first().click();
  await page.locator("[data-accent]").nth(1).click();
  assert.equal(
    await page.locator("[data-accent]").nth(1).getAttribute("aria-pressed"),
    "true",
  );
  await page
    .locator("[data-nav=customers]:visible")
    .first()
    .count()
    .then(async (count) => {
      if (count) {
        await page.locator("[data-nav=customers]:visible").first().click();
        await page.locator("[data-customer]").nth(1).click();
        assert.equal(await page.locator("#sale-customer").inputValue(), "c2");
      }
    });
  if (id === "easy-drink") await receivables(page);
  await page.locator("[data-nav=sales]:visible").first().click();
  await page.locator("#product-search").fill("");
  await screenshot(page, id, "-checkout");
}
async function receivables(page) {
  await page.locator("[data-nav=debts]:visible").first().click();
  const before = await page.locator("#debts-total").innerText();
  await page.locator(".debt-card").first().locator(".debt-actions .primary").click();
  assert.ok(await page.locator("#payment-dialog").evaluate((d) => d.open));
  await page.locator("#payment-amount").fill("30000");
  await page.locator("#payment-form button[type=submit]").click();
  assert.notEqual(await page.locator("#debts-total").innerText(), before);
  assert.ok((await page.locator(".debt-card").first().innerText()).match(/5[.,]500/));
  await page.locator(".debt-card").nth(2).locator(".debt-actions .secondary").click();
  assert.ok(await page.locator("#statement-dialog").evaluate((d) => d.open));
  assert.ok((await page.locator("#statement-total").innerText()).includes("9"));
  await page.keyboard.press("Escape");
  await page.locator("[data-nav=sales]:visible").first().click();
  await page.locator("#product-search").fill("DEMO-101");
  await page.locator(".product-tile").click();
  await page.locator("#sale-customer").selectOption("walk-in");
  await page.locator("#start-checkout").click();
  await page.locator("[name=payment][value=credit]").check();
  await page.locator("#checkout-form button[type=submit]").click();
  assert.ok((await page.locator("#credit-note").innerText()).length > 0);
  await page.keyboard.press("Escape");
  await page.locator("#sale-customer").selectOption("c3");
  await page.locator("#start-checkout").click();
  await page.locator("[name=payment][value=credit]").check();
  await page.locator("#checkout-form button[type=submit]").click();
  assert.ok(await page.locator("#receipt-dialog").evaluate((d) => d.open));
  await page.keyboard.press("Escape");
  await page.locator("[data-nav=debts]:visible").first().click();
  assert.equal(await page.locator(".debt-card").nth(2).locator(".debt-list li").count(), 2);
  await page.locator("[data-nav=settings]:visible").first().click();
  await page.locator("#backup-now").click();
  assert.ok((await page.locator("#backup-status").innerText()).length > 0);
}
async function vault(page) {
  await page.locator("[data-prompt=ideas]").click();
  assert.equal(await page.locator(".message").count(), 2);
  const unsafe = "<img src=x onerror=alert(1)>";
  await page.locator("#chat-input").fill(unsafe);
  await page.locator("#chat-form button[type=submit]").click();
  assert.equal(await page.locator(".message").count(), 4);
  assert.equal(await page.locator(".message img").count(), 0);
  assert.ok(
    (await page.locator(".message.user").last().innerText()).includes(unsafe),
  );
  await page.locator("#save-chat").click();
  await page.locator("[data-nav=vault]").click();
  assert.equal(await page.locator(".vault-record").count(), 3);
  await page.locator("#toggle-vault").click();
  assert.ok(await page.locator("#vault-locked").isVisible());
  await page.locator("#toggle-vault").click();
  await page.locator(".vault-record button").last().click();
  assert.equal(await page.locator(".message").count(), 4);
  await page.locator("[data-nav=models]").click();
  await page.locator("[data-model=coder]").click();
  assert.equal(
    await page.locator("[data-mode=code]").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("[data-nav=studio]").click();
  await page.locator("#studio-prompt").fill("A fictional mountain landscape");
  await page.locator("#studio-style").selectOption("mono");
  await page.locator("#studio-type").selectOption("video");
  await page.locator("#studio-form button[type=submit]").click();
  assert.ok(await page.locator("#studio-result").isVisible());
  assert.equal(
    await page.locator(".generated-landscape").getAttribute("data-style"),
    "mono",
  );
  await screenshot(page, "akashic-vault", "-studio");
  await page.locator("#vault-theme").click();
  assert.ok(
    await page
      .locator("body")
      .evaluate((e) => e.classList.contains("vault-light")),
  );
  await page.locator("[data-nav=settings]").click();
  await page.locator("#vault-appearance").selectOption("dark");
  await page.locator("#new-chat").click();
  assert.equal(await page.locator(".message").count(), 0);
}
async function tv(page) {
  await page.locator("#tv-search").fill("no-match-zz");
  assert.equal(await page.locator(".poster-card:visible").count(), 0);
  await page.locator("#tv-clear").click();
  assert.equal(await page.locator(".poster-card:visible").count(), 5);
  await page.locator(".poster-card:visible").first().focus();
  await page.keyboard.press("ArrowRight");
  assert.ok(
    await page
      .locator(".poster-card:visible")
      .nth(1)
      .evaluate((e) => e === document.activeElement),
  );
  await page.keyboard.press("Enter");
  assert.ok(await page.locator("#tv-details").evaluate((d) => d.open));
  await page.keyboard.press("Escape");
  assert.ok(
    await page
      .locator(".poster-card:visible")
      .nth(1)
      .evaluate((e) => e === document.activeElement),
  );
  await page.locator(".tv-header [data-kind=series]").click();
  assert.equal(await page.locator(".poster-card:visible").count(), 3);
  await page.locator(".poster-card:visible").first().click();
  await page.locator("#tv-season").selectOption("2");
  await page.locator(".episode-button").nth(1).click();
  await page.waitForFunction(
    () => !document.querySelector("[data-screen=player]").hidden,
  );
  assert.ok(
    (await page.locator("#player-title").innerText()).includes("T2 E2"),
  );
  await page.locator("#player-toggle").click();
  await page.waitForFunction(
    () => document.querySelector("#player-progress").value !== "0",
  );
  await page.locator("#player-toggle").click();
  await page.locator("#player-progress").fill("60");
  assert.ok((await page.locator("#player-time").innerText()).includes("1:00"));
  await page.locator("#player-subtitles").selectOption("es");
  assert.ok(await page.locator("#player-subtitle-preview").isVisible());
  await page.locator("#player-provider").selectOption("b");
  await screenshot(page, "akashic-tv", "-player");
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () => !document.querySelector("[data-screen=catalog]").hidden,
  );
  assert.ok(await page.locator("[data-screen=catalog]").isVisible());
  await page.locator("#tv-genre").selectOption("scifi");
  assert.equal(await page.locator(".poster-card:visible").count(), 1);
}
async function tasktone(page) {
  await page.locator("[data-enter-role=creator]").click();
  assert.equal(await page.locator(".tt-order-card").count(), 3);
  await page.locator("#tt-search").fill("no-match-zz");
  assert.ok(await page.locator("#tt-empty").isVisible());
  await page.locator("#tt-search").fill("");
  await page.locator("#view-professional").click();
  assert.ok(await page.locator("#tt-profile-dialog").evaluate((d) => d.open));
  await page.keyboard.press("Escape");
  await page.locator("#new-order").click();
  await page.locator("#tt-new-name").fill("Demo order <script>sample</script>");
  await page.locator("#tt-new-service").selectOption("mix");
  await page.locator("#tt-new-notes").fill("Fictional brief");
  await page.locator("#tt-new-form button[type=submit]").click();
  await page.waitForFunction(
    () => !document.querySelector("[data-screen=order]").hidden,
  );
  assert.ok(
    (await page.locator("#tt-order-title").innerText()).includes("<script>"),
  );
  assert.equal(await page.locator("#tt-order-title script").count(), 0);
  for (const stage of ["progress", "review", "done"]) {
    await page.locator("#tt-order-actions .primary").click();
    assert.ok(
      (await page.locator("#tt-order-status").getAttribute("class")).includes(
        "stage-" + stage,
      ),
    );
  }
  await page.locator("#tt-message").fill("Sample feedback <img src=x>");
  await page.locator("#tt-message-form button[type=submit]").click();
  assert.ok(
    (await page.locator(".tt-comment").last().innerText()).includes(
      "<img src=x>",
    ),
  );
  assert.equal(await page.locator(".tt-comment img").count(), 0);
  await page.locator("#sample-audio").evaluate((a) => a.play());
  await page.waitForFunction(
    () => document.querySelector("#sample-audio").currentTime > 0,
  );
  await page.locator("#sample-audio").evaluate((a) => a.pause());
  await screenshot(page, "tasktone", "-order");
  await page.locator('a[href="#workspace"]:visible').last().click();
  assert.equal(await page.locator(".tt-order-card").count(), 4);
  await page.locator("[data-role=professional]").click();
  assert.equal(
    await page.locator("[data-role=professional]").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("#tt-filter").selectOption("review");
  await page.locator(".tt-order-card button").first().click();
  await page.locator("#tt-order-actions .secondary").click();
  assert.ok(
    (await page.locator("#tt-order-status").getAttribute("class")).includes(
      "stage-progress",
    ),
  );
}
async function run() {
  await ready();
  const executable =
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
  browser = await chromium.launch({
    executablePath: executable,
    args: ["--no-sandbox"],
    headless: true,
  });
  // DEMO_TEST_ONLY runs one part: demos, home, forms, brands, sites, roadmap or tutoriales. Without it, all of them.
  const parts = { demos: testDemos, home: testHome, forms: testIntakeForms, brands: testBrandShowcase, sites: testSampleSites, roadmap: testRoadmap, tutoriales: testTutorials };
  const only = process.env.DEMO_TEST_ONLY;
  if (only && !parts[only]) throw new Error(`Unknown DEMO_TEST_ONLY: ${only}`);
  for (const [name, part] of Object.entries(parts)) if (!only || only === name) await part();
}
async function testDemos() {
  for (const lang of (process.env.DEMO_TEST_LANGS || "es,en").split(","))
    for (const id of ids) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 1000 },
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const requests = [],
        errors = [],
        failed = [];
      page.on("request", (r) =>
        requests.push({
          url: r.url(),
          method: r.method(),
          type: r.resourceType(),
        }),
      );
      page.on("requestfailed", (r) => failed.push(r.url()));
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (
          m.type() === "error" &&
          /Content Security Policy|Refused to/.test(m.text())
        )
          errors.push(m.text());
      });
      await context.addInitScript(() => {
        localStorage.setItem("portfolio-test-sentinel", "unchanged");
        sessionStorage.setItem("portfolio-test-sentinel", "unchanged");
      });
      const response = await page.goto(`${base}${lang}/demos/${id}/`, {
        waitUntil: "networkidle",
      });
      assert.equal(response.status(), 200);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      await page.evaluate(() => document.fonts.ready);
      const initial = await stored(page);
      assert.equal(
        await page
          .locator("iframe,form[action],input[type=password],input[type=file]")
          .count(),
        0,
      );
      assert.ok(
        (
          await page
            .locator('meta[http-equiv="Content-Security-Policy"]')
            .getAttribute("content")
        ).includes("connect-src 'self';"),
      );
      if (lang === "es") await screenshot(page, id);
      if (id === "openmultipos" || id === "easy-drink")
        await business(page, id);
      else if (id === "akashic-vault") await vault(page);
      else if (id === "akashic-tv") await tv(page);
      else if (flows.demos[id]) await flows.demos[id](page);
      else await tasktone(page);
      assert.deepEqual(
        await stored(page),
        initial,
        `${id}: interaction persisted visitor input`,
      );
      await page.locator("#reset-demo").click();
      await page.waitForLoadState("networkidle");
      if (id === "akashic-vault")
        assert.equal(await page.locator(".vault-record").count(), 2);
      if (id === "tasktone")
        assert.equal(await page.locator(".tt-order-card").count(), 3);
      if (id === "openmultipos" || id === "easy-drink") {
        assert.equal(await page.locator("#cart-count").innerText(), "0");
        assert.equal(
          await page.locator("[data-metric=transactions]").innerText(),
          lang === "es" ? "2 ventas de ejemplo" : "2 sample sales",
        );
      }
      const auditScreens =
        lang === "es"
          ? await page
              .locator("[data-screen]")
              .evaluateAll((els) => els.map((e) => e.dataset.screen))
          : [
              await page
                .locator("[data-screen]:visible")
                .getAttribute("data-screen"),
            ];
      for (const screen of auditScreens) {
        await page.evaluate((screen) => (location.hash = screen), screen);
        await page.waitForFunction(
          (screen) =>
            !document.querySelector(`[data-screen="${screen}"]`).hidden,
          screen,
        );
        const axe = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        assert.deepEqual(
          axe.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
          [],
          `${lang}/${id}/${screen}: accessibility violations`,
        );
      }
      await page.locator("#accessibility-open").click();
      await page.locator("#accessibility-size").selectOption("1.5");
      for (const key of ["motion", "spacing", "links", "contrast"])
        await page.locator("#accessibility-" + key).check();
      await page.keyboard.press("Escape");
      assert.ok(
        await page
          .locator("#accessibility-open")
          .evaluate((e) => e === document.activeElement),
      );
      await checkLayout(page, id, lang);
      await page.locator("#accessibility-open").click();
      await page.locator("#accessibility-reset").click();
      await page.keyboard.press("Escape");
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(
        () =>
          (location.hash =
            document.querySelector("[data-screen]").dataset.screen),
      );
      await page.waitForFunction(
        () => !document.querySelector("[data-screen]").hidden,
      );
      if (lang === "es") await screenshot(page, id, "-mobile");
      const other = lang === "es" ? "en" : "es";
      await page.locator(`.demo-toolbar a[hreflang=${other}]`).click();
      assert.ok(page.url().includes(`/${other}/demos/${id}/`));
      await page.locator(".demo-back").click();
      assert.ok(page.url().includes(`/${other}/proyectos/${id}/`));
      assert.equal(await page.locator("form:not(.cb-form)").count(), 0); // the assistant has its own
      assert.equal(await page.locator(".open-demo").count(), 1);
      await page.locator(".demo-image-link").click();
      assert.ok(page.url().includes(`/${other}/demos/${id}/`));
      assert.deepEqual(errors, [], `${lang}/${id}: browser errors`);
      assert.deepEqual(failed, [], `${lang}/${id}: failed requests`);
      assert.ok(
        requests.every(
          (r) =>
            r.url.startsWith(new URL(base).origin) || r.url.startsWith("data:"),
        ),
        `${id}: external request`,
      );
      assert.ok(
        requests.every(
          (r) =>
            r.method === "GET" &&
            !["fetch", "xhr", "websocket", "eventsource"].includes(r.type),
        ),
        `${id}: backend-like request attempted`,
      );
      assert.equal(context.serviceWorkers().length, 0);
      console.log(
        `PASS ${lang}/${id}: workflow, isolation, reset, accessibility, 150% reflow, language and image/button navigation`,
      );
      await context.close();
    }
  const nojs = await browser.newContext({ javaScriptEnabled: false });
  const page = await nojs.newPage();
  for (const id of ids) {
    await page.goto(`${base}es/demos/${id}/`);
    assert.equal(
      await page.locator("form button[type=submit]:not([disabled])").count(),
      0,
    );
  }
  await nojs.close();
  console.log(`PASS: ${ids.length} bilingual demos and no-JavaScript form safety`);
}

// Home page: websites, brands and software in that order, and software shown as examples without a status.
async function testHome() {
  for (const lang of ["es", "en"]) {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(`${base}${lang}/`, { waitUntil: "networkidle" });
    const tops = await page.evaluate(() => ["#paginas", "#marcas", "#software"].map((s) => document.querySelector(s).getBoundingClientRect().top));
    assert.deepEqual(tops, [...tops].sort((a, b) => a - b), `${lang}: websites, brands, software`);
    const menu = await page.locator(".main-navigation > a").evaluateAll((els) => els.slice(0, 3).map((e) => e.getAttribute("href")));
    assert.ok(menu[0].endsWith("/paginas/") && menu[1].endsWith("/marcas/") && menu[2].endsWith("#software"), `${lang}: the menu follows the same order`);
    assert.equal(await page.locator("#software [data-project], #software .project-card").count(), 10, `${lang}: ten software examples`);
    const status = /\b(alfa|alpha|beta|prototipo|prototype|en desarrollo|in development|en pruebas|candidat[ao]|release candidate|v?\d+\.\d+\.\d+)\b/i;
    assert.ok(!status.test(await page.locator("#software").innerText()), `${lang}: no project status on the home page`);
    for (const id of ids) {
      await page.goto(`${base}${lang}/proyectos/${id}/`);
      const found = (await page.locator("main").innerText()).match(status);
      assert.ok(!found, `${lang}/${id}: shows a project status (${found?.[0]})`);
      assert.ok((await page.locator(".adapt-list li").count()) >= 3, `${lang}/${id}: what can be adapted`);
    }
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${base}${lang}/`);
      assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${lang}/home: no horizontal scroll at ${width}px`);
    }
    assert.deepEqual(errors, [], `${lang}/home: browser errors`);
    await context.close();
    console.log(`PASS ${lang}/home: order, menu, software as examples and reflow`);
  }
}

// AuditorTech tutorials: links, search, filters, player, accessibility, reflow and no-JavaScript.
async function testTutorials() {
  const ids = {};
  for (const lang of ["es", "en"]) {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/youtube-nocookie\.com/, (route) => route.fulfill({ contentType: "text/html", body: "<title>video</title>" }));
    await page.goto(`${base}${lang}/auditortech/`);
    await page.locator(`main a[href$="/${lang}/auditortech/tutoriales/"]`).click();
    await page.waitForURL(`**/${lang}/auditortech/tutoriales/`);
    const cards = page.locator("[data-tutorial]");
    ids[lang] = await cards.evaluateAll((els) => els.map((e) => e.id));
    assert.ok(ids[lang].length > 0 && new Set(ids[lang]).size === ids[lang].length, `${lang}: every tutorial has its own id`);
    const videos = await page.locator("[data-youtube]").evaluateAll((els) => els.map((e) => e.dataset.youtube));
    assert.ok(videos.every((v) => /^[\w-]{11}$/.test(v)) && new Set(videos).size === videos.length, `${lang}: every video is used once`);
    assert.ok(await page.locator("[data-tutorial]").evaluateAll((els) => els.every((e) => e.querySelectorAll("details li").length >= 3)), `${lang}: every tutorial has written steps`);
    assert.equal(await page.locator("iframe").count(), 0, `${lang}: YouTube does not load before opening a video`);
    const broken = await page.locator("[data-tutorial] img").evaluateAll(async (els) => (await Promise.all(els.map(async (e) => ((await fetch(e.src)).ok ? "" : e.src)))).filter(Boolean));
    assert.deepEqual(broken, [], `${lang}: thumbnails exist`);
    await page.locator("[data-tutorial-search]").fill(lang === "es" ? "FIAR" : "credit");
    assert.ok(await page.locator("#fiados").isVisible(), `${lang}: search finds credit sales`);
    assert.ok((await page.locator("[data-tutorial]:visible").count()) < ids[lang].length, `${lang}: search hides the rest`);
    await page.locator("[data-tutorial-search]").fill("xyzxyz");
    assert.notEqual(await page.locator("[data-tutorial-none]").textContent(), "", `${lang}: message when nothing matches`);
    await page.locator("[data-tutorial-search]").fill("");
    await page.locator('[data-tutorial-filter="plata"]').click();
    assert.deepEqual(await page.locator("[data-group]:visible").evaluateAll((els) => els.map((e) => e.dataset.group)), ["plata"], `${lang}: filter`);
    await page.locator('[data-tutorial-filter="all"]').click();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    assert.deepEqual(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), [], `${lang}/tutoriales: accessibility`);
    await page.locator("#fiados [data-youtube]").click();
    assert.ok(await page.locator("[data-tutorial-dialog]").isVisible(), `${lang}: the video opens on the page`);
    assert.match(await page.locator("[data-dialog-frame] iframe").getAttribute("src"), /^https:\/\/www\.youtube-nocookie\.com\/embed\//, `${lang}: private YouTube address`);
    assert.ok(page.url().endsWith("#fiados"), `${lang}: address to share`);
    await page.keyboard.press("Escape");
    await page.locator("iframe").waitFor({ state: "detached", timeout: 2000 }); // closing stops the video (the close event arrives a moment later)
    for (const width of [320, 375, 768, 1024, 1041, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${lang}/tutoriales: no horizontal scroll at ${width}px`);
    }
    await page.goto(`${base}${lang}/auditortech/tutoriales/?app#fiados`);
    assert.ok(await page.locator("[data-tutorial-dialog]").isVisible(), `${lang}: a link with #id opens that tutorial`);
    // Opened from the AuditorTech app: without the site's menu, footer, sales assistant or links to the product page.
    const site = [".topbar", "body > footer", ".sa-fab"];
    await page.keyboard.press("Escape");
    await page.locator("iframe").waitFor({ state: "detached", timeout: 2000 });
    for (const part of site) assert.ok(!(await page.locator(part).isVisible()), `${lang}: ${part} is hidden inside the app`);
    assert.equal(await page.locator('main a[href$="/auditortech/"]:visible').count(), 0, `${lang}: no links to the product page inside the app`);
    assert.ok(await page.locator(".wa-fab").isVisible(), `${lang}: help by WhatsApp inside the app`);
    assert.ok(new URL(page.url()).searchParams.has("app"), `${lang}: closing a video stays in the app version`);
    await page.setViewportSize({ width: 360, height: 780 });
    assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${lang}: no horizontal scroll inside the app`);
    await page.goto("about:blank");
    await page.goto(`${base}${lang}/auditortech/tutoriales/?app#otro`);
    assert.equal(await page.locator("[data-tutorial]:visible").count(), ids[lang].length, `${lang}: an unknown #id shows the whole list`);
    assert.ok(!(await page.locator("[data-tutorial-dialog]").isVisible()), `${lang}: an unknown #id opens nothing`);
    await page.goto(`${base}${lang}/auditortech/tutoriales/`);
    for (const part of site) assert.ok(await page.locator(part).isVisible(), `${lang}: ${part} stays on the website`);
    assert.deepEqual(errors, [], `${lang}/tutoriales: browser errors`);
    await context.close();
    const plain = await browser.newContext({ javaScriptEnabled: false });
    const still = await plain.newPage();
    await still.goto(`${base}${lang}/auditortech/tutoriales/`);
    assert.equal(await still.locator("[data-tutorial]:visible").count(), ids[lang].length, `${lang}: everything visible without JavaScript`);
    assert.ok(!(await still.locator("[data-tutorial-tools]").isVisible()), `${lang}: no dead search without JavaScript`);
    await plain.close();
    console.log(`PASS ${lang}/auditortech/tutoriales: search, filters, player, accessibility, reflow and no-JavaScript`);
  }
  assert.deepEqual(ids.en, ids.es, "both languages list the same tutorials");
  // The AuditorTech app already installed on phones opens these ids. New ones can be added; never rename or remove one.
  const usedByApp = ["que-es-auditortech", "como-empezar", "vender", "recibo-whatsapp", "fiados", "apartar", "ofertas", "devoluciones", "citas", "cierre-de-caja", "gastos", "calculadora-y-kits", "inventario", "lista-de-compras", "colecciones-y-notas", "excel", "puntos-de-venta", "empleados", "copias-y-papelera", "asistente"];
  assert.deepEqual(usedByApp.filter((id) => !ids.es.includes(id)), [], "the ids used by the app still exist");
}

// AuditorTech roadmap: links, dates, filters, accessibility, reflow and no-JavaScript. Content is free to change.
async function testRoadmap() {
  const ids = {};
  for (const lang of ["es", "en"]) {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${base}${lang}/auditortech/`);
    assert.equal(await page.locator("[data-news] li").count(), 3, `${lang}: AuditorTech page shows the latest three updates`);
    assert.equal(await page.locator(`[data-news] a[href$="/${lang}/auditortech/roadmap/"]`).count(), 1, `${lang}: AuditorTech page links to the roadmap`);
    await page.locator('.main-navigation a[href$="/auditortech/roadmap/"]').click();
    await page.waitForURL(`**/${lang}/auditortech/roadmap/`);
    assert.equal(await page.locator('.main-navigation a[aria-current="page"]').count(), 1, `${lang}: one current menu link`);
    ids[lang] = await page.locator("[data-item]").evaluateAll((els) => els.map((e) => e.dataset.item));
    const dates = await page.locator("[data-group=publicado] time").evaluateAll((els) => els.map((e) => e.dateTime));
    assert.ok(dates.length > 0 && dates.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)), `${lang}: released updates have dates`);
    assert.deepEqual(dates, [...dates].sort().reverse(), `${lang}: newest first`);
    for (const status of ["proceso", "revision", "idea", "publicado"]) {
      await page.locator(`[data-roadmap-filter="${status}"]`).click();
      assert.deepEqual(await page.locator("[data-group]:visible").evaluateAll((els) => els.map((e) => e.dataset.group)), [status], `${lang}: filter ${status}`);
    }
    await page.locator('[data-roadmap-filter="all"]').click();
    assert.equal(await page.locator("[data-group]:visible").count(), 4, `${lang}: all groups`);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    assert.deepEqual(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), [], `${lang}/roadmap: accessibility`);
    for (const width of [320, 375, 768, 1024, 1200, 1201, 1290, 1291, 1360, 1440, 1500, 1501, 1560, 1561]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${lang}/roadmap: no horizontal scroll at ${width}px`);
      if (width > 1200) {
        const fits = await page.evaluate(() => {
          const boxes = [...document.querySelectorAll(".site-header > *, .main-navigation > *")].filter((e) => e.getClientRects().length && !e.matches(".main-navigation")).map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left);
          return boxes.every((b, i) => b.right <= innerWidth && (!i || b.left >= boxes[i - 1].right - 1));
        });
        assert.ok(fits, `${lang}: menu items do not overlap at ${width}px`);
      }
    }
    assert.deepEqual(errors, [], `${lang}/roadmap: browser errors`);
    await context.close();
    const plain = await browser.newContext({ javaScriptEnabled: false });
    const still = await plain.newPage();
    await still.goto(`${base}${lang}/auditortech/roadmap/`);
    assert.equal(await still.locator("[data-item]:visible").count(), ids[lang].length, `${lang}: everything visible without JavaScript`);
    assert.ok(!(await still.locator("[data-roadmap-filters]").isVisible()), `${lang}: no dead filters without JavaScript`);
    await plain.close();
    console.log(`PASS ${lang}/auditortech/roadmap: links, dates, filters, accessibility, reflow and no-JavaScript`);
  }
  assert.deepEqual(ids.en, ids.es, "both languages list the same updates");
}

// Sample websites: /paginas/ gallery, the sample sites, the phone menu, the store carts and the sample databases.
async function testSampleSites() {
  const samples = ["el-tranvia", "brasa-brava", "sereno", "aurelia", "orbita", "arco", "la-navaja", "michi-firulais", "ebano", ...Object.keys(flows.sites)];
  for (const lang of ["es", "en"]) {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${base}${lang}/paginas/`);
    assert.equal(await page.locator(".site-card").count(), 16, `${lang}: gallery lists 16 websites`);
    for (const [kind, n] of [["landing", 7], ["store", 4], ["system", 3], ["custom", 2]]) {
      await page.locator(`[data-site-filter="${kind}"]`).click();
      assert.equal(await page.locator(".site-card:not([hidden])").count(), n, `${lang}: filter ${kind}`);
    }
    await page.locator('[data-site-filter="all"]').click();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    assert.deepEqual(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), [], `${lang}/paginas: accessibility`);
    // Phone: the menu folds into a button that opens and closes.
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(!(await page.locator(".main-navigation").isVisible()), `${lang}: menu folded on phones`);
    await page.locator(".menu-toggle").click();
    assert.ok(await page.locator('.main-navigation a[href$="/marcas/"]').isVisible(), `${lang}: hamburger opens the menu`);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"), "false");
    assert.deepEqual(errors, [], `${lang}/paginas: browser errors`);
    await context.close();
    console.log(`PASS ${lang}/paginas: gallery, filters, accessibility and phone menu`);
  }
  // DEMO_TEST_SITES limits the sample sites, to run them in parallel.
  const wanted = process.env.DEMO_TEST_SITES?.split(",");
  for (const slug of samples.filter((s) => !wanted || wanted.includes(s))) {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [], requests = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => requests.push(r.url()));
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    const response = await page.goto(`${base}muestras/${slug === "pompon-panel" ? "pompon/panel" : slug}/`, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200);
    assert.equal(await page.locator("html").getAttribute("lang"), "es");
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).margin), "0px", `${slug}: page reaches the screen edges`);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    assert.deepEqual(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), [], `${slug}: accessibility`);
    for (const width of [360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${slug}: no horizontal scroll at ${width}px`);
    }
    if (flows.sites[slug]) {
      await flows.sites[slug](page);
      await damagedDataThenBigText(page, slug);
    } else if (slug === "michi-firulais") {
      await page.locator('[data-add="pelota"]').click();
      await page.locator('[data-add="pelota"]').click();
      assert.equal(await page.locator("[data-cart-count]").first().innerText(), "2");
      await page.locator('[data-filter-group="pet"][data-value="gato"]').click();
      assert.equal(await page.locator("[data-product]:not([hidden])").count(), 4);
      await page.locator("[data-search]").fill("zzz");
      assert.ok(await page.locator("[data-empty-state]").isVisible());
      await page.locator("[data-cart-open]").click();
      await page.locator("[data-checkout]").click();
    } else if (slug === "ebano") {
      await page.locator('[data-view="anillo-solitario"]').click();
      await page.locator("[data-p-metal]").selectOption("Plata 950");
      await page.locator("[data-p-add]").click();
      assert.equal(await page.locator("[data-cart-count]").first().innerText(), "1");
      await page.locator("[data-checkout]").click();
    } else {
      const trigger = page.locator("[data-order]:visible, form button[type=submit]").first();
      await trigger.click();
    }
    if (["el-tranvia", "michi-firulais", "ebano", "brasa-brava", "aurelia", "la-navaja"].includes(slug)) {
      assert.ok(await page.locator("#sd-order").evaluate((d) => d.open), `${slug}: order preview opens`);
      assert.ok((await page.locator("#sd-order-text").innerText()).length > 20, `${slug}: order message`);
    }
    if (slug === "el-tranvia") await calmWhileScrolling();
    assert.ok(requests.every((u) => u.startsWith(new URL(base).origin) || u.startsWith("data:")), `${slug}: external request`);
    assert.deepEqual(errors, [], `${slug}: browser errors`);
    await context.close();
    console.log(`PASS muestras/${slug}: loads, accessibility, reflow, order flow and no external requests`);
  }
}

// El Tranvía on a phone: a thumb scrolls with its small wobble, in a hand that moves. The products must face the
// front and not shake; a finger that moves sideways over the bag does turn it.
async function calmWhileScrolling() {
  const context = await browser.newContext({ viewport: { width: 393, height: 727 }, isMobile: true, hasTouch: true }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  await page.goto(`${base}muestras/el-tranvia/`); await page.waitForTimeout(2500);
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  // Angle of the product on every frame of the gesture.
  const watch = async (selector, gesture) => {
    await page.evaluate((s) => { const el = document.querySelector(s), log = (window.angles = []); window.watching = true; (function look() { log.push(Number(/rotateY\(([-.\d]+)deg/.exec(el.style.transform)?.[1] ?? 0)); if (window.watching) requestAnimationFrame(look); })(); }, selector);
    await gesture(); return page.evaluate(() => { window.watching = false; return window.angles; });
  };
  let n = 0;
  const scroll = async (from, to, steps) => {
    n = 0; await touch("touchStart", 200, from);
    for (let i = 1; i <= steps; i++) {
      n++; await touch("touchMove", 200 + Math.sin(n * 1.1) * 6 * Math.min(1, n / 6) + Math.sin(n * 0.23) * 12, from + ((to - from) * i) / steps);
      await page.evaluate((k) => dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha: 0, beta: 50 + Math.sin(k * 0.7) * 4, gamma: 9 + Math.sin(k * 0.9) * 5 })), n); await page.waitForTimeout(12);
    }
    await touch("touchEnd");
  };
  const calm = (angles, what) => {
    const steps = angles.slice(1).map((a, i) => a - angles[i]).filter((d) => Math.abs(d) > 0.02), turns = steps.filter((d, i) => i && d * steps[i - 1] < 0).length;
    assert.ok(turns <= 2, `el-tranvia: ${what} does not shake while scrolling (${turns} changes of direction)`);
    assert.ok(Math.max(0, ...steps.map(Math.abs)) < 1, `el-tranvia: ${what} does not jump while scrolling`);
    assert.ok(Math.abs(angles.at(-1)) < 1, `el-tranvia: ${what} ends facing the front (${angles.at(-1)}°)`);
  };
  calm(await watch(".et-tilt", async () => { await scroll(600, 330, 24); await scroll(330, 600, 24); await scroll(650, 200, 6); await scroll(200, 650, 6); }), "the cup");
  await page.locator("[data-bag-stage]").evaluate((el) => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(1800);
  calm(await watch(".et-bag-tilt", async () => { await scroll(500, 350, 24); await scroll(350, 500, 24); }), "the bag");
  await page.locator("[data-bag-stage]").evaluate((el) => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(600);
  const turned = await watch(".et-bag-tilt", async () => { await touch("touchStart", 100, 380); for (let x = 107; x < 280; x += 7) { await touch("touchMove", x, 380); await page.waitForTimeout(12); } await touch("touchEnd"); });
  assert.ok(Math.max(...turned) > 8, `el-tranvia: a finger turns the bag (${Math.max(...turned)}°)`);
  await context.close(); console.log("PASS muestras/el-tranvia: the products stay still and centred while the page scrolls");
}

async function damagedDataThenBigText(page, slug) {
  await flows.damagedData(page, slug);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "150%"; });
  assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${slug}: no horizontal scroll with 150% text`);
}

// Quote forms: answer on a phone, reload mid-way, resume, send and see the WhatsApp hand-off.
// Google Forms is intercepted, so the tests never write to the real spreadsheets.
async function testIntakeForms() {
  for (const slug of ["diseno-de-marca", "pagina-web", "software-a-medida"]) {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    let posted = null;
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("https://docs.google.com/**", (route) => {
      posted = new URLSearchParams(route.request().postData() || "");
      route.fulfill({ status: 200, body: "ok" });
    });
    const url = `${base}es/formularios/${slug}/`;
    await page.goto(url);
    const active = () =>
      page.locator(".intake-form > .intake-step.is-active").getAttribute("data-step");
    // Answer the current question (text, or the first option) and continue.
    const answerAndNext = async () => {
      const step = page.locator(".intake-form > .intake-step.is-active");
      const input = step.locator(".intake-input:not([data-other-text])");
      if (await input.count()) {
        const tel = (await step.getAttribute("data-input")) === "tel";
        await input.fill(tel ? "57 300 000 0000" : `Prueba ${await active()}`);
      } else {
        const radio = (await step.getAttribute("data-kind")) === "radio";
        await step.locator(".intake-choice").first().click();
        if (radio) { await page.waitForFunction((s) => document.querySelector(".intake-form > .intake-step.is-active")?.getAttribute("data-step") !== s, await step.getAttribute("data-step")); return; }
      }
      await step.locator(".intake-btn-primary[data-next]").click();
    };
    await page.locator(".intake-intro [data-start]").last().click();
    for (let i = 0; i < 6; i++) await answerAndNext();
    const before = await active();
    assert.equal(before, "6", `${slug}: should be on question 7`);
    // Accidental reload: back on the same question with the answers kept.
    await page.reload();
    assert.equal(await active(), before, `${slug}: reload must resume on the same question`);
    assert.equal(await page.locator(".intake-toast").count(), 1, `${slug}: resume banner`);
    assert.equal(await page.locator(".intake-step[data-entry]").first().locator(".intake-input").inputValue(), "Prueba 0");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    assert.deepEqual(results.violations.map((v) => v.id), [], `${slug}: accessibility violations`);
    // Finish: answer the rest, review and send.
    while ((await active()) !== "review") await answerAndNext();
    await page.locator("[data-send]").click();
    await page.waitForSelector(".intake-done.is-active");
    assert.ok(posted && [...posted.keys()].some((k) => k.startsWith("entry.")), `${slug}: answers posted to Google Forms`);
    assert.equal(posted.getAll([...posted.keys()].find((k) => k.startsWith("entry.")))[0], "Prueba 0");
    const wa = await page.locator("[data-done-wa]").getAttribute("href");
    assert.ok(wa.startsWith("https://wa.me/573058147293?text=") && decodeURIComponent(wa).includes("acabo de llenar el formulario de"), `${slug}: WhatsApp hand-off`);
    // After sending, a reload starts fresh instead of resuming.
    await page.reload();
    assert.equal(await active(), "intro", `${slug}: draft cleared after sending`);
    assert.deepEqual(errors, [], `${slug}: browser errors`);
    console.log(`PASS formularios/${slug}: mobile flow, resume after reload, accessibility, send and WhatsApp hand-off`);
    await context.close();
  }
}
// Brand design showcase: gallery filters, brand pages, WhatsApp hand-off, zoom, assets and accessibility.
async function testBrandShowcase() {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/brand-showcase.json"), "utf8"));
  const opening = ["Tinta Marea", "Nimbo", "Senda Mineral", "Canto Cacao", "Giro Sur", "Fósforo"];
  assert.equal(data.brands.length, 42, "42 sample brands");
  assert.ok(data.brands.every(b => b.editorial?.file && b.editorial?.small), "every brand has two photo sizes");
  for (const lang of ["es", "en"]) {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [], failed = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => failed.push(r.url()));
    page.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
    await page.goto(`${base}${lang}/`);
    const nav = page.locator(`.main-navigation a[href$="/${lang}/marcas/"]`);
    assert.equal(await nav.count(), 1, `${lang}: brands link in the main menu`);
    assert.deepEqual(await page.locator("#marcas .brand-card h3").allTextContents(), opening, `${lang}: home teaser features the new brands`);
    await nav.click();
    await page.waitForURL(`**/${lang}/marcas/`);
    assert.equal(await page.locator(".brand-card").count(), data.brands.length, `${lang}: gallery lists every brand`);
    assert.deepEqual((await page.locator(".brand-card h2").allTextContents()).slice(0, 6), opening, `${lang}: the new designs open the gallery`);
    for (const style of data.styles) {
      await page.locator(`[data-brand-filter="${style.id}"]`).click();
      const visible = await page.locator(".brand-card:not([hidden])").count();
      assert.equal(visible, data.brands.filter((b) => b.style === style.id).length, `${lang}: filter ${style.id}`);
    }
    await page.locator('[data-brand-filter="all"]').click();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    assert.deepEqual(axe.violations.map((v) => v.id), [], `${lang}: gallery accessibility`);
    for (const slug of ["sereno", "voltio", "la-navaja", "maison-velour", "villa-serena", "nimbo"]) {
      const brand = data.brands.find((b) => b.slug === slug);
      await page.goto(`${base}${lang}/marcas/${slug}/`);
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } });
      const broken = await page.evaluate(() => [...document.images].filter((i) => i.getAttribute("src") && i.complete && i.naturalWidth === 0).map((i) => i.src));
      assert.deepEqual(broken, [], `${lang}/${slug}: images load`);
      assert.match(await page.locator(".bp-cover img").getAttribute("srcset"), /foto-editorial-640\.webp 640w/);
      const mascot = page.locator("#mascota");
      assert.equal(await mascot.count(), Number(Boolean(brand.mascot)), `${lang}/${slug}: optional mascot`);
      if (brand.mascot) {
        assert.equal(await mascot.locator("h2").textContent(), brand.mascot.name);
        assert.ok((await mascot.locator("img").getAttribute("src")).endsWith(`/${brand.mascot.file}`));
      }
      const wa = await page.locator(".bp-hero a.brand-btn.wa").getAttribute("href");
      assert.ok(wa.startsWith("https://wa.me/573058147293?text="), `${lang}/${slug}: WhatsApp number`);
      const text = decodeURIComponent(wa.split("text=")[1]);
      assert.ok(text.includes(`«${brand.name}»`) && text.includes(`/${lang}/marcas/${slug}/`), `${lang}/${slug}: message names the design and its link`);
      assert.equal(await page.locator(".mockup-grid .mock").count(), brand.mockups.length + brand.corporate.length, `${lang}/${slug}: product and corporate mockups`);
      await page.locator(".mockup-grid .mock button").first().click();
      assert.ok(await page.locator("#brand-zoom").evaluate((d) => d.open), `${lang}/${slug}: zoom opens`);
      await page.keyboard.press("Escape");
      assert.ok(!(await page.locator("#brand-zoom").evaluate((d) => d.open)), `${lang}/${slug}: zoom closes`);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      assert.deepEqual(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), [], `${lang}/${slug}: accessibility`);
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${lang}/${slug}: no horizontal scroll at ${width}px`);
      }
      await page.setViewportSize({ width: 1280, height: 720 });
      const other = lang === "es" ? "en" : "es";
      assert.ok((await page.locator(`.language-switch a[lang=${other}]`).getAttribute("href")).endsWith(`/${other}/marcas/${slug}/`), `${lang}/${slug}: language switch keeps the brand`);
    }
    assert.deepEqual(errors, [], `${lang}: browser errors`);
    assert.deepEqual(failed, [], `${lang}: failed requests`);
    console.log(`PASS ${lang}/marcas: menu, filters, brand pages, mascots, WhatsApp hand-off, zoom, images, accessibility and reflow`);
    await context.close();
  }
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    preview?.kill();
  });
