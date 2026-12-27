// Measures the chatbots together with the AI that interprets the messages. It spends free quota of Workers AI
// (about 6 Neurons per phrase), so the answers of the AI are kept in a file and only new phrases are asked.
//   CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… node tests/chatbots/medir-ia.cjs indirectas [1 of every N]
// Sets: "indirectas" helped to describe the topics; "ocultas" was written before measuring and never tuned with;
// "construir" are the phrases of the prepared bots, to check that the AI does not spoil what already worked.
const { buildSync } = require("esbuild"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { createBot, businesses } = require("./load.cjs");
const code = buildSync({ entryPoints: [path.join(__dirname, "../../worker/src/interpret.ts")], bundle: true, write: false, format: "cjs" }).outputFiles[0].text;
const m = { exports: {} }; new Function("module", "exports", code)(m, m.exports);
const { question, read, MODEL, NEURONS } = m.exports;
const [set = "indirectas", step = "1"] = process.argv.slice(2), file = process.env.CHAT_AI_CACHE || path.join(os.tmpdir(), "chat-ia.json");
const cache = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
const jobs = [];
for (const slug of Object.keys(businesses)) {
  const list = set === "construir" ? require(`./frases/${slug}.json`).construir.map(({ q, topic }) => [q, [topic].flat()]) : require(`./frases/${set}.json`)[slug].map(([q, w]) => [q, w.split("|")]);
  list.forEach(([q, wanted], i) => { if (i % +step === 0) jobs.push({ slug, q, wanted }); });
}
const silent = ["no-se", "duda", "preguntar", "anotado"], count = {};
let tokens = 0, asked = 0;
async function guess(slug, q) {
  const { ids, body } = question(slug, q, ""), key = JSON.stringify(body);
  if (!cache[key]) {
    const answer = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`, { method: "POST", headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" }, body: key }).then((r) => r.json());
    if (!answer.success && !answer.result) throw new Error(JSON.stringify(answer.errors));
    const result = answer.result ?? answer; tokens += result.usage.input_tokens; asked++;
    cache[key] = read(ids, result);
  }
  return cache[key];
}
(async () => {
  const rows = [];
  await Promise.all([...Array(8)].map(async () => {
    for (let j; (j = jobs.shift());) {
      const bot = () => createBot(businesses[j.slug], () => new Date("2026-12-26T18:00:00Z"));
      const hint = bot().plain(j.q) ? undefined : await guess(j.slug, j.q).catch(async () => { await new Promise((r) => setTimeout(r, 2000)); return guess(j.slug, j.q); });
      rows.push({ ...j, hint, with: bot().reply(j.q, hint), without: bot().reply(j.q) });
    }
  }));
  fs.writeFileSync(file, JSON.stringify(cache));
  // A topic may be written with its key ("producto:para") to ask for that one: the reply is compared by its text.
  const good = (r, { slug, wanted }) => {
    const b = businesses[slug]();
    return wanted.some((w) => {
      const [id, ...key] = w.split(":");
      if (id === "no-se") return r.topics.some((t) => ["no-se", "preguntar"].includes(t));
      if (!r.topics.includes(id)) return false;
      return !key.length || set === "construir" || r.key === undefined || r.key === key.join(":") || !b.topics.some((t) => t.id === id && t.key === key.join(":"));
    });
  };
  for (const kind of ["without", "with"]) {
    const n = { ok: 0, ask: 0, wrong: 0 };
    for (const row of rows) { const r = row[kind], state = good(r, row) ? "ok" : r.topics.some((t) => silent.includes(t)) ? "ask" : "wrong"; n[state]++; row[kind + "State"] = state; }
    count[kind] = n;
    const pct = (x) => `${Math.round((x / rows.length) * 1000) / 10} %`;
    console.log(`${set} · ${kind === "with" ? "con IA" : "sin IA"}: bien ${n.ok}/${rows.length} (${pct(n.ok)}) · pregunta o admite no saber ${n.ask} (${pct(n.ask)}) · se equivoca con seguridad ${n.wrong} (${pct(n.wrong)})`);
  }
  if (asked) console.log(`${asked} consultas, ${Math.round(tokens / asked)} tokens y ${(tokens / asked * NEURONS).toFixed(1)} Neurons cada una`);
  if (process.env.SHOW) for (const r of rows.filter((r) => r.withState !== "ok")) console.log(` ${r.withState === "wrong" ? "✗" : "?"} ${r.slug} · ${r.q} → ${r.with.topics.join("+")}${r.with.options && r.withState === "ask" ? " [" + r.with.options.join(" / ") + "]" : ""} | quería ${r.wanted.join("|")} | IA ${r.hint?.top.map(([i, p]) => i.slice(0, 40) + " " + p).join(", ")} · ajeno ${r.hint?.other} | sin IA ${r.withoutState}`);
})();
