// Flows of the example software demos (agenda, restaurante, cotizaciones, ordenes, finanzas) and of
// the sample websites with a small database. Used by software-demos.cjs.
const assert = require("node:assert/strict");
const HTML = "<img src=x onerror=alert(1)>";
const go = (page, screen) => page.locator(`[data-nav=${screen}]:visible`).first().click();
const text = (page, sel) => page.locator(sel).innerText();
const digits = (s) => Number(s.replace(/\D/g, ""));
/** Waits for something the preview or another tab is about to draw. */
async function until(check, why) {
  for (let i = 0; i < 50; i++) { if (await check()) return; await new Promise((r) => setTimeout(r, 100)); }
  assert.fail(why);
}
const isOpen = (page, sel) => page.locator(sel).evaluate((d) => d.open);
/** The form stays open with a visible reason. */
async function refused(page, form, why) {
  await page.locator(`${form} [type=submit]`).click();
  assert.ok(await page.locator(`${form} [data-error]`).isVisible(), why);
}
const noTags = async (page, root) => assert.equal(await page.locator(`${root} img[src=x]`).count(), 0, "typed HTML must stay text");

const demos = {
  async agenda(page) {
    const count = Number(await text(page, "#ag-count"));
    await page.locator("#ag-new").click();
    await refused(page, "#ag-form", "a name is required");
    await page.locator("#ag-form [name=name]").fill(HTML);
    await page.locator("#ag-form [name=who]").selectOption("1");
    await page.locator("#ag-form [name=start]").selectOption("540");
    await refused(page, "#ag-form", "overlapping appointment");
    await page.locator("#ag-form [name=service]").selectOption("4");
    await page.locator("#ag-form [name=start]").selectOption("990");
    await refused(page, "#ag-form", "ends after closing time");
    // Same patient, same time, another professional.
    await page.locator("#ag-form [name=name]").fill("lucia herrera");
    await page.locator("#ag-form [name=service]").selectOption("0");
    await page.locator("#ag-form [name=start]").selectOption("480");
    await refused(page, "#ag-form", "same patient twice at the same time");
    await page.locator("#ag-form [name=name]").fill(HTML);
    await page.locator("#ag-form [name=start]").selectOption("780");
    await page.locator("#ag-form [type=submit]").click();
    assert.equal(Number(await text(page, "#ag-count")), count + 1);
    await noTags(page, "#ag-grid");
    await page.locator(".ag-appt", { hasText: "<img" }).click();
    await page.locator("#ag-detail-body .text-button").click();
    assert.equal(Number(await text(page, "#ag-count")), count);
    await go(page, "clientes");
    await page.locator("#ag-search").fill("zzz");
    assert.equal(await page.locator("#ag-clients article").count(), 0);
    await go(page, "recordatorios");
    await page.locator("#ag-reminders .ex-actions button").first().click();
    assert.equal(await page.locator("#ag-reminders .ex-actions .pill").count(), 1);
  },
  async restaurante(page) {
    // A ready table goes back to "ready" when the extra dish is removed before sending it.
    await page.locator(".rs-table").nth(4).click();
    await page.locator(".rs-item").first().click();
    await page.locator(".rs-line-edit button").first().click();
    assert.ok((await page.locator(".rs-table").nth(4).getAttribute("class")).includes("is-ready"));
    await page.locator(".rs-table").nth(3).click();
    await page.locator(".rs-item").first().click();
    await page.locator(".rs-item").first().click();
    await page.locator(".rs-line input").fill(HTML);
    await page.locator("#rs-actions .primary").click();
    assert.ok(await page.locator("#rs-actions .secondary").isDisabled(), "no bill before the kitchen is done");
    await go(page, "cocina");
    await noTags(page, "#rs-tickets");
    const ticket = page.locator(".rs-ticket", { hasText: "<img" });
    assert.equal(await ticket.count(), 1);
    await ticket.locator("button").click();
    await go(page, "salon");
    await page.locator("#rs-actions .secondary").click();
    await page.locator("#rs-bill [name=split]").fill("0");
    await refused(page, "#rs-bill-form", "cannot split between nobody");
    await page.locator("#rs-bill [name=split]").fill("2");
    const bills = Number(await page.locator("#rs-bills").textContent());
    await page.locator("#rs-bill-form [type=submit]").click();
    assert.ok((await page.locator(".rs-table").nth(3).getAttribute("class")).includes("is-free"));
    await go(page, "caja");
    assert.equal(Number(await text(page, "#rs-bills")), bills + 1);
    assert.ok(digits(await text(page, "#rs-sales")) > 0);
  },
  async cotizaciones(page) {
    await go(page, "nueva");
    await refused(page, "#qt-form", "client required");
    await page.locator("#qt-form [name=client]").fill(HTML);
    await page.locator("#qt-form [name=title]").fill("Local");
    const item = page.locator("#qt-items input");
    await item.nth(0).fill("Planos");
    await item.nth(1).fill("2");
    await item.nth(2).fill("-5");
    await refused(page, "#qt-form", "negative price");
    await item.nth(2).fill("1000000");
    await page.locator("#qt-form [name=discount]").fill("150");
    await refused(page, "#qt-form", "discount above 100");
    await page.locator("#qt-form [name=discount]").fill("10");
    await page.locator("#qt-form [name=vat]").check();
    assert.equal(digits(await text(page, "#qt-preview .is-total dd")), 2142000); // 2.000.000 − 10 % + 19 %
    await page.locator("#qt-form [type=submit]").click();
    await noTags(page, "#qt-list");
    await page.locator("#qt-list button").first().click();
    for (let i = 0; i < 3; i++) await page.locator("#qt-actions .primary").click();
    await page.waitForFunction(() => location.hash === "#cobros");
    await page.locator(".qt-invoice .primary").first().click();
    await page.locator("#qt-pay-form input").fill("2142001");
    await refused(page, "#qt-pay-form", "more than the balance");
    await page.locator("#qt-pay-form input").fill("2142000");
    await page.locator("#qt-pay-form [type=submit]").click();
    assert.equal(digits(await page.locator(".qt-invoice").first().locator(".is-total dd").innerText()), 0);
  },
  async ordenes(page) {
    await page.locator("#sv-new").click();
    await refused(page, "#sv-form", "customer required");
    await page.locator("#sv-form [name=client]").fill("Ana");
    await page.locator("#sv-form [name=item]").fill(HTML);
    await page.locator("#sv-form [name=problem]").fill("Ruido");
    await page.locator("#sv-form [type=submit]").click();
    await noTags(page, "#sv-board");
    const card = () => page.locator(".sv-card", { hasText: "GS-206" });
    await card().click();
    await page.locator("#sv-body > .primary").click();
    await card().click();
    await page.locator("#sv-body > .primary").click();
    assert.ok(await page.locator("#sv-body .ex-error").isVisible(), "a diagnosis is needed first");
    // Part 3 has one unit: the second try must not go below zero.
    await page.locator("#sv-body textarea").fill("Cambio de guaya");
    await page.locator(".sv-pick select").selectOption("3");
    await page.locator(".sv-pick button").click();
    await page.locator(".sv-pick button").click();
    assert.equal(await page.locator(".sv-used li").count(), 1);
    assert.ok((await page.locator(".sv-used li").innerText()).startsWith("1 ×"));
    await page.locator("#sv-body > .primary").click();
    await go(page, "repuestos");
    assert.ok(/\b0\b/.test(await page.locator("#sv-parts article").nth(3).locator(".pill").innerText()));
    await go(page, "seguimiento");
    await page.locator("#sv-search input").fill("999");
    await page.locator("#sv-search button").click();
    assert.equal(await page.locator("#sv-track .empty-state").count(), 1);
    await page.locator("#sv-search input").fill("gs-206");
    await page.locator("#sv-search button").click();
    assert.equal(await page.locator(".sv-steps .is-done").count(), 2);
    await noTags(page, "#sv-track");
  },
  async finanzas(page) {
    const out = digits(await text(page, "#fn-out"));
    await page.locator("[data-fn-add]:visible").click();
    await page.locator("#fn-form [name=text]").fill(HTML);
    await page.locator("#fn-form [name=amount]").fill("0");
    await refused(page, "#fn-form", "amount above zero");
    await page.locator("#fn-form [name=amount]").fill("400000");
    await page.locator("#fn-form [name=cat]").selectOption("3");
    await page.locator("#fn-form [type=submit]").click();
    assert.equal(digits(await text(page, "#fn-out")), out + 400000);
    assert.equal(await page.locator(".ex-meter.is-over").count(), 1, "limit exceeded is marked");
    await go(page, "movimientos");
    await noTags(page, "#fn-list");
    await page.locator("#fn-filter").selectOption("3");
    assert.equal(await page.locator(".fn-move").count(), 3);
    await go(page, "metas");
    await page.locator("#fn-goals button").first().click();
    await page.locator("#fn-goal-form [name=amount]").fill("99000000");
    await refused(page, "#fn-goal-form", "more than what is missing");
    await page.locator("#fn-goal-form [name=amount]").fill("650000");
    await page.locator("#fn-goal-form [type=submit]").click();
    assert.equal(await page.locator("#fn-goals article").first().locator("button").count(), 0);
  },
};

const day = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const rows = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem("sd-muestra:" + k)).rows, key);
const sites = {
  async pompon(page) {
    const card = page.locator('[data-product="overol-osito"]'), stock = async () => (await rows(page, "pompon:inventario")).find((r) => r.id === "overol-osito").units["4"];
    assert.equal(await stock(), 1);
    await card.locator("[data-sizes] button").nth(1).click();
    await card.locator("[data-add]").click();
    assert.ok(await card.locator("[data-add]").isDisabled(), "the last unit cannot be added twice");
    await page.locator("[data-cart-open]").click();
    assert.ok(await page.locator("#pp-lines button").last().isDisabled());
    await page.locator("#pp-coupon input").fill("nada");
    await page.locator("#pp-coupon button").click();
    assert.equal(digits(await text(page, "#pp-sum .is-total dd")), 101900);
    await page.locator("#pp-coupon input").fill("hola10");
    await page.locator("#pp-coupon button").click();
    assert.equal(digits(await text(page, "#pp-sum .is-total dd")), 92910); // 89.900 − 10 % + 12.000
    await page.locator("#pp-go").click();
    await refused(page, "#pp-form", "name required");
    await page.locator("#pp-form [name=name]").fill(HTML);
    await page.locator("#pp-form [name=city]").fill("Cali");
    await page.locator("#pp-form [name=address]").fill("Calle 1");
    // Someone else buys the last one meanwhile.
    await page.evaluate(() => { const k = "sd-muestra:pompon:inventario", d = JSON.parse(localStorage.getItem(k)); d.rows.find((r) => r.id === "overol-osito").units["4"] = 0; localStorage.setItem(k, JSON.stringify(d)); });
    await refused(page, "#pp-form", "sold out while paying");
    assert.equal(await stock(), 0);
    await page.locator("#pp-pay [data-close]").first().click();
    await page.locator('[data-product="gorro-pompon"] [data-add]').click();
    await page.locator("[data-cart-open]").click();
    await page.locator("#pp-go").click();
    await page.locator("#pp-form [type=submit]").click();
    assert.ok(await page.locator("#pp-done").isVisible());
    await page.locator("#pp-done a").click();
    await page.waitForURL("**/pompon/panel/#pedidos");
    assert.equal(await page.locator("#pn-main .pn-rows li").count(), 3, "the purchase reaches the panel");
    await noTags(page, "#pn-main");
    assert.equal((await rows(page, "pompon:inventario")).find((r) => r.id === "gorro-pompon").units["Única"], 8);
    await page.reload();
    assert.equal(await page.locator("#pn-main .pn-rows li").count(), 3, "orders survive a reload");
    // Pages, banners and the Back button of the store.
    await page.goto(page.url().split("panel/")[0]);
    await page.locator('[data-slide="1"]').click();
    assert.equal(await text(page, "main h1"), "Dulces sueños");
    await page.locator(".pp-hero .sa-btn").click();
    assert.equal(await page.locator(".pp-card:visible").count(), 1, "the banner opens its category");
    await page.locator('#pp-nav [data-page="envios"]').click();
    assert.ok(page.url().endsWith("?pagina=envios-y-cambios"));
    await page.locator("summary").first().click();
    await page.goBack();
    assert.equal(await page.locator(".pp-card").count(), 8);
    await page.goto(page.url().split("?")[0] + "?pagina=no-existe");
    assert.equal(await page.locator(".pp-card").count(), 8, "an unknown page shows the shop");
  },
  async "pompon-panel"(page) {
    const panel = page.url(), store = await page.context().newPage(), errors = [], main = page.locator("#pn-main"), shop = page.frameLocator("#pn-frame");
    store.on("pageerror", (e) => errors.push(e.message));
    await store.goto(panel.replace("panel/", ""));
    // Resolves once the panel has drawn the screen.
    const open = (hash) => page.evaluate((h) => new Promise((done) => { if (location.hash === "#" + h) return done(); addEventListener("hashchange", () => done(), { once: true }); location.hash = h; }), hash);
    const field = (name) => main.getByLabel(name, { exact: true });
    const cardIn = (where, id) => where.locator(`[data-product="${id}"]`);
    const publish = async () => { await page.locator("#pn-publish").click(); await page.locator("#pn-confirm").click(); };
    const wrong = async (name, value, why) => { await field(name).fill(value); assert.equal(await field(name).getAttribute("aria-invalid"), "true", why); };
    const content = () => page.evaluate(() => JSON.parse(localStorage.getItem("sd-muestra:pompon:borrador")).rows[0]);

    // Edit a product: the preview changes, the store waits until it is published.
    await open("productos/vestido-limon");
    await wrong("Precio", "-5", "negative price");
    await wrong("Precio", "74.9", "ambiguous price");
    await wrong("Precio", "", "empty price");
    await field("Precio").fill("80.000");
    await wrong("Precio de oferta", "90000", "a sale above the price");
    await field("Precio de oferta").fill("$ 65.000");
    await wrong("Nombre", "", "empty name");
    await field("Nombre").fill(HTML);
    let p = (await content()).products[0];
    assert.deepEqual([p.name, p.price, p.sale], [HTML, 80000, 65000]);
    await cardIn(shop, "vestido-limon").getByText("$65.000").waitFor();
    assert.equal(await shop.locator("img[src=x]").count(), 0, "typed HTML must stay text");
    await noTags(page, "#pn-main");
    assert.ok((await cardIn(store, "vestido-limon").innerText()).includes("$74.900"), "the store does not change before publishing");
    // Someone is paying for it while the price changes.
    await cardIn(store, "vestido-limon").locator('[data-size="2"]').click();
    await cardIn(store, "vestido-limon").locator("[data-add]").click();
    await store.locator("[data-cart-open]").click();
    await store.locator("#pp-go").click();
    for (const [k, v] of [["name", "Ana"], ["city", "Cali"], ["address", "Calle 1"]]) await store.locator(`#pp-form [name=${k}]`).fill(v);
    await publish();
    await cardIn(store, "vestido-limon").getByText("$65.000").waitFor();
    await refused(store, "#pp-form", "the price changed while paying");
    assert.equal(digits(await text(store, "#pp-pay-sum .is-total dd")), 77000);
    await store.locator("#pp-form [type=submit]").click();
    assert.ok(await store.locator("#pp-done").isVisible());
    await store.locator("#pp-done button[data-close]").click();
    // Units are live, and the order keeps its text after the product is gone.
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("sd-muestra:pompon:inventario")).rows[0].units["2"]), 3);
    await cardIn(store, "overol-osito").locator('[data-size="6"]').click();
    await cardIn(store, "overol-osito").locator("[data-add]").click();
    await open("productos/overol-osito");
    await main.getByRole("button", { name: "Quitar talla 6" }).click();
    await publish();
    await store.waitForFunction(() => document.querySelector("[data-cart-count]").textContent === "0", null, { timeout: 5000 });
    await open("productos/vestido-limon");
    await main.getByRole("button", { name: "Eliminar" }).click();
    await main.locator(".pn-rows").first().waitFor();
    assert.equal(await main.locator(".pn-rows li").count(), 7);
    await page.locator("#pn-undo").click();
    assert.equal(await main.locator(".pn-rows li").count(), 8, "undo brings the product back");
    await open("productos/vestido-limon");
    await main.getByRole("button", { name: "Eliminar" }).click();
    await main.locator(".pn-rows").first().waitFor();
    await publish();
    await store.waitForFunction(() => document.querySelectorAll(".pp-card").length === 7, null, { timeout: 5000 });
    await open("pedidos");
    assert.ok((await main.innerText()).includes(HTML), "the order still names the deleted product");
    await noTags(page, "#pn-main");

    // New product with a photo: it cannot be published without a price.
    await open("productos");
    await main.getByRole("button", { name: "+ Nuevo producto" }).click();
    await page.locator("#pn-publish").click();
    assert.ok(!(await page.locator("#pn-confirm").isVisible()), "a product without a price is not published");
    await page.locator("#pn-dialog [data-close]").click();
    await main.locator("input[type=file]").setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
    await main.locator(".pn-photofield .pn-err:visible").waitFor();
    await main.locator("input[type=file]").setInputFiles({ name: "x.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg/>") });
    await main.getByText("Usa una foto JPG, PNG o WebP.").waitFor();
    const png = Buffer.from(await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 3000; c.height = 1500; const x = c.getContext("2d"); x.fillStyle = "#08f"; x.fillRect(0, 0, 3000, 1500); return c.toDataURL("image/png").split(",")[1]; }), "base64");
    await main.locator("input[type=file]").setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: png });
    await main.locator('[aria-label="Foto subida 1"][aria-pressed=true]').waitFor();
    await field("Nombre").fill("Saco Nube");
    await field("Categoría").fill("Abrigos");
    await field("Precio").fill("120000");
    await main.getByRole("button", { name: "+ Agregar talla" }).click();
    await main.getByLabel("Talla", { exact: true }).nth(1).fill("única");
    assert.equal(await main.getByLabel("Talla", { exact: true }).nth(1).getAttribute("aria-invalid"), "true", "repeated size");
    await main.getByLabel("Talla", { exact: true }).nth(1).fill("4");
    await main.getByLabel("Unidades", { exact: true }).nth(1).fill("2");
    p = (await content()).products[0];
    await cardIn(shop, p.id).locator("img").waitFor();
    assert.deepEqual(await cardIn(shop, p.id).locator("img").evaluate(async (i) => { await i.decode(); return [i.naturalWidth, i.src.slice(0, 11)]; }), [1200, "data:image/"]);

    // Banner: crossed dates are refused, a finished banner leaves the store.
    await open("banners/coleccion");
    await field("Mostrar desde").fill(day(5));
    await wrong("Hasta", day(2), "crossed dates");
    await field("Hasta").fill(day(9));
    await open("banners");
    assert.ok((await main.locator(".pn-rows li").first().innerText()).includes("Desde el"));
    await main.getByRole("button", { name: "+ Nuevo banner" }).click();
    await field("Título").fill("Abrigos nuevos");
    await main.getByLabel("El botón lleva a", { exact: true }).selectOption("cat:Abrigos");
    await shop.getByRole("heading", { name: "Abrigos nuevos" }).waitFor();

    // Pages: new page with blocks, and a link to a page that is deleted later.
    await open("paginas");
    await main.getByRole("button", { name: "+ Nueva página" }).click();
    await field("Nombre").fill("Tiendas físicas");
    await main.getByLabel("Tipo de bloque").selectOption("preguntas");
    await main.getByRole("button", { name: "+ Agregar bloque" }).click();
    await main.getByLabel("Pregunta, fila 1").fill("¿Dónde están?");
    await shop.getByText("¿Dónde están?").waitFor();
    await publish();
    await store.reload();
    assert.equal(await store.locator("main h1").innerText(), "Abrigos nuevos");
    await store.locator(".pp-hero .sa-btn").click();
    assert.deepEqual(await store.locator(".pp-card:visible h3").allInnerTexts(), ["Saco Nube"]);
    await store.locator("#pp-nav a", { hasText: "Tiendas físicas" }).click();
    assert.ok(store.url().endsWith("?pagina=tiendas-fisicas"));
    await store.reload();
    assert.equal(await store.locator("summary").innerText(), "¿Dónde están?");
    await open("paginas/nosotros");
    await main.getByRole("button", { name: "Eliminar página" }).click();
    await main.getByRole("button", { name: "+ Nueva página" }).waitFor();
    await until(async () => !(await shop.locator("#pp-nav").innerText()).includes("Nosotros"), "a deleted page leaves the menu");

    // Look, discard, earlier versions and a full browser.
    await open("apariencia");
    await main.getByLabel("Menta").check();
    await main.getByLabel("Color de los botones").fill("#ffee00");
    await until(() => shop.locator(".pp-hero .sa-btn").evaluate((b) => getComputedStyle(b).color === "rgb(20, 10, 46)"), "dark text on a light button");
    await page.locator("#pn-publish").click();
    await page.locator("#pn-discard").click();
    assert.equal(await text(page, "#pn-status"), "Todo está publicado");
    await open("resumen");
    assert.equal(await main.getByRole("button", { name: /Recuperar/ }).count(), 4);
    await main.getByRole("button", { name: /Recuperar/ }).last().click();
    assert.deepEqual((await content()).products.map((x) => x.name)[0], "Vestido Limón", "the first version comes back to the draft");
    await page.evaluate(() => { let s = "x".repeat(1 << 20); for (let i = 0; s.length > 100; ) { try { localStorage.setItem(`lleno${i++}`, s); } catch { s = s.slice(0, s.length / 2); } } });
    await open("banners/suenos");
    await main.locator("input[type=file]").setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: png });
    await main.locator(".pn-photofield .pn-err:visible").waitFor();
    assert.equal((await content()).banners.find((b) => b.id === "suenos").photo, "pijama-estrellas", "the photo stays when there is no space");
    await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("lleno")).forEach((k) => localStorage.removeItem(k)));
    // Phone: the preview opens over the panel and gives the focus back.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#pn-peek").click();
    assert.ok(await page.locator("#pn-frame").isVisible());
    await page.keyboard.press("Escape");
    assert.ok(!(await page.locator("#pn-frame").isVisible()));
    await page.locator("#pn-reset-open").click();
    await page.locator("#pn-reset-yes").click();
    assert.equal(await text(page, "#pn-status"), "Todo está publicado");
    assert.equal((await content()).products.length, 8);
    assert.deepEqual(errors, [], "store errors");
    await store.close();
    // Every screen: accessibility and no horizontal scroll.
    const { default: AxeBuilder } = require("@axe-core/playwright");
    for (const hash of ["productos", "productos/pijama-estrellas", "banners", "banners/jardin", "paginas", "paginas/nosotros", "paginas/inicio/b-tallas", "paginas/envios/b-preguntas", "pedidos", "apariencia"]) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(hash);
      await page.waitForFunction((h) => document.querySelector("#pn-nav [aria-current]")?.hash === "#" + h.split("/")[0], hash);
      await page.waitForTimeout(150);
      assert.equal(await page.evaluate(() => scrollY), 0, `${hash}: the preview does not scroll the panel`);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      assert.deepEqual(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), [], `${hash}: accessibility`);
      for (const width of [360, 768, 1100]) {
        await page.setViewportSize({ width, height: 800 });
        assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${hash}: no horizontal scroll at ${width}px`);
      }
    }
    await open("productos");
  },
  async "villa-serena"(page) {
    const cards = page.locator(".vs-card");
    assert.equal(await cards.count(), 6);
    await page.locator("#vs-search [name=city]").selectOption("Bogotá");
    await page.locator("#vs-search [name=max]").fill("4.000.000");
    assert.equal(await cards.count(), 1);
    await page.locator("#vs-search [name=rooms]").selectOption("4");
    assert.ok(await page.locator("#vs-none").isVisible());
    await page.locator("#vs-clear").click();
    await cards.first().locator(".vs-fav").click();
    await page.locator("#vs-favs").check();
    assert.equal(await cards.count(), 1);
    await page.locator("#vs-favs").uncheck();
    await refused(page, "#vs-form", "title required");
    await page.locator("#vs-form [name=title]").fill(HTML);
    await page.locator("#vs-form [name=area]").fill("Centro");
    await page.locator("#vs-form [name=price]").fill("-3");
    await refused(page, "#vs-form", "negative price");
    await page.locator("#vs-form [name=price]").fill("$ 1.200.000.000");
    await page.locator("#vs-form [type=submit]").click();
    assert.equal(await cards.count(), 7);
    await noTags(page, "#vs-grid");
    await page.locator("#vs-rows button").first().click();
    assert.equal(await cards.count(), 6, "paused listings leave the catalog");
    await cards.first().locator(".vs-open").click();
    await page.locator("#vs-sheet .sa-btn").click();
    assert.ok(await isOpen(page, "#sd-order"));
  },
  async fosforo(page) {
    await page.goto(page.url().split("?")[0] + "?mesa=4");
    assert.ok(await page.locator("#fo-table").isVisible());
    await page.locator('[data-size="2"]').click();
    await page.locator('[data-pizza="margarita"]').click();
    for (let i = 0; i < 6; i++) await page.locator("#fo-form [name=extra]").nth(i).click();
    assert.equal(await page.locator("#fo-form [name=extra]:checked").count(), 5, "five toppings at most");
    await page.locator("#fo-form [type=submit]").click();
    await page.locator("[data-cart-open]").click();
    assert.equal(digits(await text(page, "[data-cart-total]")), 46500 + 45000);
    await page.locator("#fo-where [value=casa]").check();
    await page.locator("[data-checkout]").click();
    assert.ok(await page.locator("#fo-where [data-error]").isVisible(), "address required");
    await page.locator("#fo-where [value=mesa]").check();
    await page.locator("[data-checkout]").click();
    assert.ok((await text(page, "#sd-order-text")).includes("Mesa: 4"));
  },
  async "hacienda-magnolia"(page) {
    const click = async (iso) => { for (let i = 0; i < 3 && !(await page.locator(`[data-day="${iso}"]`).count()); i++) await page.locator("#hm-next").click(); while (!(await page.locator(`[data-day="${iso}"]`).count())) await page.locator("#hm-prev").click(); await page.locator(`[data-day="${iso}"]`).click({ force: true }); }; // force: taken days are aria-disabled but explain why
    // The patio room is taken for the nights 3 and 4 days from now.
    await refused(page, "#hm-form", "dates required");
    await click(day(3));
    assert.ok(await page.locator("#hm-form [data-error]").isVisible(), "taken night");
    await click(day(2));
    await click(day(6));
    assert.ok(await page.locator("#hm-form [data-error]").isVisible(), "cannot cross a booking");
    await click(day(3)); // leaving the day the next guest arrives is fine
    assert.equal(digits(await text(page, "#hm-sum .is-total dd")), 420000);
    await page.locator("#hm-form [name=name]").fill(HTML);
    // The same night is booked in another tab before submitting.
    await page.evaluate(([from, to]) => { const k = "sd-muestra:hacienda-magnolia:reservas", d = JSON.parse(localStorage.getItem(k)); d.rows.push({ id: "R-399", room: "patio", from, to, guests: 1, name: "Otra", total: 420000 }); localStorage.setItem(k, JSON.stringify(d)); }, [day(2), day(3)]);
    await refused(page, "#hm-form", "booked meanwhile");
    await click(day(6));
    await click(day(8));
    await page.locator("#hm-form [name=name]").fill(HTML);
    await page.locator("#hm-form [type=submit]").click();
    assert.ok(await isOpen(page, "#hm-done"));
    await page.locator("#hm-done a").click();
    await noTags(page, "#hm-rows");
    const mine = page.locator("#hm-rows li", { hasText: "R-400" });
    await mine.locator("button").click();
    assert.equal(await mine.count(), 0);
  },
  async castelar(page) {
    await page.locator("#ca-search").fill("zzz");
    assert.ok(await page.locator("#ca-none").isVisible());
    await page.locator("#ca-search").fill("socio");
    await page.locator("[data-post]:visible [data-read]").first().click();
    assert.equal(await page.locator("#ca-article-body p").count(), 3);
    await page.keyboard.press("Escape");
    await refused(page, "#ca-form", "topic required");
    await page.locator('[data-area="Laboral"]').click();
    await page.locator("#ca-next").click();
    await page.locator("#ca-form [name=text]").fill(HTML);
    await page.locator("#ca-next").click();
    await page.locator("#ca-form [name=name]").fill(HTML);
    await page.locator("#ca-form [name=day]").fill(day(-1));
    await refused(page, "#ca-form", "past date");
    let n = 1; while ([0, 6].includes(new Date(day(n) + "T12:00").getDay())) n++;
    await page.locator("#ca-form [name=day]").fill(day(n));
    await page.locator("#ca-next").click();
    assert.ok((await text(page, "#ca-done-n")).includes("CA-219"));
    assert.equal(await page.locator("#ca-rows li").count(), 3);
    await noTags(page, "#ca-rows");
  },
};
// Tables saved by each site, to check that damaged or old data never breaks the page.
const pomponTables = ["pompon:inventario", "pompon:pedidos", "pompon:borrador", "pompon:publicado", "pompon:versiones", "pompon:fotos"];
const tables = { pompon: pomponTables, "pompon-panel": pomponTables, "villa-serena": ["villa-serena:inmuebles", "villa-serena:favoritos"], "hacienda-magnolia": ["hacienda-magnolia:reservas"], castelar: ["castelar:consultas"] };
async function damagedData(page, slug) {
  if (!tables[slug]) return;
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const count = () => page.locator(".sa-rows li, .pp-card, #pn-main .pn-rows li").count();
  const expected = await count();
  assert.ok(expected > 0);
  for (const bad of ["{oops", "null", '{"version":0,"rows":[]}', '{"version":1,"rows":[null]}', '{"version":1,"rows":[{"id":"x","units":{"2":-4}}]}', '{"version":2,"rows":[{"id":"x","units":{"2":-4}}]}', '{"version":1,"rows":[{"id":"sitio","products":[],"banners":[],"pages":[],"look":{"palette":"toString"}}]}']) {
    await page.evaluate(([keys, bad]) => keys.forEach((k) => localStorage.setItem("sd-muestra:" + k, bad)), [tables[slug], bad]);
    await page.reload();
    assert.equal(await count(), expected, `${slug}: starts from the sample data after ${bad}`);
  }
}
module.exports = { demos, sites, damagedData };
