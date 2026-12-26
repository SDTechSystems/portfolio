// node --test tests/chatbots/engine.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const { createBot, businesses, pompon, store, words, published } = require("./load.cjs");
const noon = () => new Date("2026-12-26T18:00:00Z"); // Saturday, 1 p. m. in Colombia
const bot = (slug, now = noon) => createBot(businesses[slug], now);
const ask = (slug, q, now) => bot(slug, now).reply(q);

test("reads abbreviations, accents, amounts and long vowels", () => {
  assert.deepEqual(words("Holaaa, ¿q precio tiene xq?"), ["hola", "que", "precio", "tiene", "porque"]);
  assert.deepEqual(words("50 mil o $50.000 o 50k"), ["50000", "o", "50000", "o", "50000"]);
});

/** Amounts the bots work out from the published ones, written here apart from their code. */
const near = (n, m) => Math.abs(n - m) < 1;
const nights = (rooms, extra) => (n) => rooms.some((r) => [1, 2, 3, 4, 5, 6, 7].some((k) => [0, 1, 2, 3].some((g) => n === k * (r + g * extra))));
const computed = {
  "brasa-brava": (n) => [28900, 34900].some((combo) => n % combo === 0 && n / combo <= 12),
  "hacienda-magnolia": nights([420000, 640000, 780000], 90000),
  aurelia: nights([690000, 890000, 1450000], 180000),
  fosforo: (n) => [32000, 38000, 37000, 36000, 40000, 28000, 24000].some((p) => [.7, 1, 1.45].some((f) => n === Math.round((p * f) / 500) * 500)),
  ebano: (n) => published.ebano().products.some(({ p }) => n === p + 120000 || Math.abs(n - p * .45) <= 500),
  sereno: (n) => near(n, 98000 * .85),
  orbita: (n) => published.orbita().plans.some((p) => n === p.m * 1e6),
  "la-navaja": (n) => [65000, 5000].includes(n), // cut plus beard apart, and what the combo saves
};
for (const [slug, load] of Object.entries(businesses)) {
  test(`${slug}: every question it offers has its own answer`, () => {
    const topics = load().topics;
    for (const t of topics) {
      const r = ask(slug, t.ask);
      assert.deepEqual(r.topics, [t.id], `«${t.ask}» → ${r.topics}: ${r.text}`);
      if (t.key && t.key !== "para") assert.equal(r.text, t.say({ words: words(t.ask), raw: t.ask, heard: [], now: noon(), has: (...ps) => ps.some((p) => p === "combo" && /combo/.test(t.ask)) }).text, t.ask);
    }
    const seen = new Set(), queue = [...load().start];
    while (queue.length) {
      const q = queue.pop();
      if (seen.has(q)) continue;
      seen.add(q);
      const r = ask(slug, q);
      assert.ok(!r.topics.includes("no-se") && !r.topics.includes("duda"), `option «${q}» → ${r.topics}`);
      queue.push(...(r.options ?? []));
    }
    assert.ok(seen.size > 5, "its buttons lead to few topics");
  });
  test(`${slug}: strange messages never break it or get an invented answer`, () => {
    for (const q of ["", "   ", "😀😀", "???", "asdfgh qwerty", "a".repeat(5000)]) {
      const r = ask(slug, q);
      assert.deepEqual(r.topics, ["no-se"], q.slice(0, 40));
      assert.ok(!r.text.includes("<"));
    }
  });
  test(`${slug}: says it is automatic and hands over to a person`, () => {
    assert.match(ask(slug, "¿eres una persona real?").text, /automático/);
    assert.ok(ask(slug, "quiero hablar con una persona").person);
    const b = bot(slug);
    b.reply("quien gano el partido");
    const second = b.reply("y las elecciones");
    assert.ok(second.person && /persona/.test(second.text));
  });
  test(`${slug}: every amount it says exists in the business`, () => {
    const said = JSON.stringify(published[slug]()).replace(/(\d)\.(?=\d{3})/g, "$1");
    const facts = new Set([...said.matchAll(/\d+/g)].map(([n]) => Number(n))), extra = computed[slug] ?? (() => false), b = bot(slug);
    for (const { q } of [...require(`./frases/${slug}.json`).construir, ...load().topics.map((t) => ({ q: t.ask }))]) {
      b.restart();
      for (const [amount] of b.reply(q).text.matchAll(/\$[\d.]+\d/g)) {
        const n = Number(amount.replace(/\D/g, ""));
        assert.ok(facts.has(n) || words(q).includes(String(n)) || extra(n), `${q}: ${amount}`);
      }
    }
  });
}

test("prices need a product, and follow-ups remember it", () => {
  assert.deepEqual(ask("pompon", "¿cuánto vale?").topics, ["orientar"]);
  const b = bot("pompon");
  b.reply("precio del vestido limón");
  assert.match(b.reply("¿y en talla 6?").text, /Vestido Limón.*talla 6 quedan 2/s);
  assert.match(b.reply("¿y en la 8?").text, /talla 8 está agotada/);
  assert.deepEqual(b.reply("¿y si no le queda?").topics, ["cambios"]);
  assert.match(b.reply("¿y cuánto vale?").text, /Vestido Limón/);
  b.reply("¿hacen envíos?");
  assert.match(b.reply("¿y cuánto vale?").text, /12\.000/);
  b.restart();
  assert.ok(!b.reply("¿y en talla 6?").text.startsWith("Vestido"));
});

test("a question about a treatment leaves it as the subject", () => {
  const b = bot("arco");
  assert.match(b.reply("quien hace la ortodoncia").text, /Ortiz/);
  assert.match(b.reply("y cuanto cuesta").text, /180\.000/);
});

test("Pompón answers what the panel published", () => {
  const changed = store((content, stock) => {
    Object.assign(content.products[0], { name: "Vestido Mandarina", price: 81000 });
    content.products[1].visible = false;
    Object.assign(content.products[4], { sale: 30000 });
    stock.find((r) => r.id === "gorro-pompon").units["Única"] = 0;
    content.pages.find((p) => p.id === "envios").blocks[0].items[1].b = "Tienes 15 días para cambiarla.";
  });
  const say = (q) => createBot(() => pompon(changed), noon).reply(q);
  assert.match(say("cuanto vale el vestido mandarina").text, /81\.000/);
  assert.deepEqual(say("cuanto vale el overol").topics, ["no-se"]);
  assert.match(say("que hay en oferta").text, /Camiseta Rayas: \$30\.000 \(antes \$42\.900\)/);
  assert.match(say("tienen el gorro").text, /agotado/);
  assert.match(say("la puedo cambiar").text, /15 días/);
  const empty = store((c) => { c.products.forEach((p) => { p.visible = false; }); c.pages.forEach((p) => { p.blocks = []; }); });
  for (const t of pompon(empty).topics) assert.ok(createBot(() => pompon(empty), noon).reply(t.ask).text);
});

test("Pompón sizes: age, height and out of range", () => {
  for (const [q, size] of [["mi bebe tiene 2 meses, que talla usa", "0-3 m"], ["tiene 5 meses que talla usa", "3-6 m"], ["que talla usa de 11 meses", "6-12 m"], ["tiene 3 años que talla", "4"], ["mide 100 cm", "4"], ["mide 95 cm", "4"], ["mide 128 cm", "8"]])
    assert.match(ask("pompon", q).text, new RegExp(`talla ${size} \\(`), q);
  assert.match(ask("pompon", "tiene 12 años que talla usa").text, /se sale/);
  assert.match(ask("pompon", "ropa para niño de 11 años").text, /0 meses a 8 años/);
});

test("hours use the time in Colombia", () => {
  const at = (slug, iso) => ask(slug, "¿están abiertos ahora?", () => new Date(iso)).text;
  assert.match(at("brasa-brava", "2026-12-26T18:00:00Z"), /estamos abiertos/);
  assert.match(at("brasa-brava", "2026-12-26T16:59:00Z"), /cerrados/);
  assert.match(at("brasa-brava", "2026-12-27T04:30:00Z"), /solo está abierta la sede de Laureles/); // Sat 11:30 p. m.
  assert.match(at("brasa-brava", "2026-12-27T05:59:00Z"), /Laureles\./); // Sun 12:59 a. m.
  assert.match(at("brasa-brava", "2026-12-27T06:00:00Z"), /cerrados/);
  assert.match(at("brasa-brava", "2026-12-28T04:30:00Z"), /cerrados/); // Sun 11:30 p. m.
  assert.match(at("arco", "2026-12-26T17:59:00Z"), /abiertos/); // Sat 12:59
  assert.match(at("arco", "2026-12-26T18:00:00Z"), /cerrados/);
  assert.match(at("arco", "2026-12-27T15:00:00Z"), /cerrados/); // Sunday
  assert.match(ask("brasa-brava", "¿hay 2x1 hoy?", () => new Date("2026-12-30T04:00:00Z")).text, /Hoy es martes/);
});

test("safety: allergies, pain and medicines", () => {
  assert.match(ask("brasa-brava", "la clasica tiene gluten? soy celiaco").text, /no puedo garantizar/);
  assert.match(ask("arco", "cuanto cuesta un implante, me sangra mucho la encia").text, /urgencias médicas/);
  assert.match(ask("arco", "puedo tomar acetaminofen").text, /No puedo recomendar medicamentos/);
});
