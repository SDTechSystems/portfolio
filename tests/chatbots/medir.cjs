// Measures how much each chatbot understands.
//   node tests/chatbots/medir.cjs construir   phrases used to build the bots
//   node tests/chatbots/medir.cjs reserva     phrases kept apart: never tune the bots with them
const { createBot, businesses } = require("./load.cjs");
const set = process.argv[2] || "construir";
let failed = false;
const total = { in: 0, ok: 0, doubt: 0, out: 0, admitted: 0, wrong: 0, all: 0 };
for (const [slug, load] of Object.entries(businesses)) {
  const n = { in: 0, ok: 0, doubt: 0, out: 0, admitted: 0, wrong: 0, all: 0 };
  for (const { q, topic, has, any } of require(`./frases/${slug}.json`)[set]) {
    const reply = createBot(load, () => new Date("2026-12-26T18:00:00Z")).reply(q), wanted = [topic].flat(), out = topic === "no-se";
    const unsure = ["no-se", "duda", "preguntar"].some((t) => reply.topics.includes(t)), asks = reply.topics.includes("duda") || reply.topics.includes("preguntar");
    // With two questions in one message, both must be answered. `any` marks messages with more than one good answer.
    const both = !any && Array.isArray(topic) && / y /.test(q) && topic.length === 2 && set === "construir";
    const right = out ? reply.topics.includes("no-se") || reply.topics.includes("preguntar") : (both ? wanted.every((t) => reply.topics.includes(t)) : wanted.some((t) => reply.topics.includes(t))) && (!has || reply.text.includes(has));
    n.all++;
    if (out) { n.out++; if (right) n.admitted++; else if (!unsure) n.wrong++; }
    else { n.in++; if (right) n.ok++; else if (asks) n.doubt++; else if (!unsure) n.wrong++; }
    if (!right) console.log(`  ${slug} · ${q}\n     esperaba ${wanted.join("/")}${has ? ` «${has}»` : ""} → ${reply.topics.join("+")}: ${reply.text.replace(/\n/g, " ").slice(0, 130)}`);
  }
  report(slug, n, 80);
  for (const k in total) total[k] += n[k];
}
report("TOTAL", total, 90);
function report(name, n, min) {
  const pct = (a, b) => Math.round((a / b) * 1000) / 10;
  const ok = pct(n.ok, n.in), admitted = pct(n.admitted, n.out), wrong = pct(n.wrong, n.all);
  console.log(`${name}: responde bien ${n.ok}/${n.in} (${ok} %) · pide aclarar ${n.doubt} · admite no saber ${n.admitted}/${n.out} (${admitted} %) · se equivoca con seguridad ${n.wrong}/${n.all} (${wrong} %)`);
  if (ok < min || (name === "TOTAL" && (admitted < 90 || wrong > 3))) failed = true;
}
process.exitCode = failed ? 1 : 0;
