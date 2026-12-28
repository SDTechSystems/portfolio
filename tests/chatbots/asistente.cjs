// Talks to the assistant of SD Tech Systems without the Worker, to read its answers and measure them. Spends free quota.
//   CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… node tests/chatbots/asistente.cjs [model] [file of conversations]
const { buildSync } = require("esbuild"), path = require("node:path");
const code = buildSync({ stdin: { contents: 'export * from "./worker/src/asistente"; export * from "./worker/src/biblioteca";', resolveDir: path.join(__dirname, "../.."), loader: "ts" }, bundle: true, write: false, format: "cjs" }).outputFiles[0].text;
const m = { exports: {} }; new Function("module", "exports", code)(m, m.exports);
const a = m.exports, { data, size } = require("../../worker/src/vectores.json");
const bytes = Buffer.from(data, "base64"), vectors = [...Array(bytes.length / size)].map((_, i) => new Int8Array(bytes.buffer, bytes.byteOffset + i * size, size));
const ask = async (model, body) => {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${model}`, { method: "POST", headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j.errors ?? j).slice(0, 200)}`); return j.result ?? j;
};
const embed = async (text) => { const v = (await ask("@cf/baai/bge-m3", { text: [text] })).data[0], n = Math.hypot(...v); return v.map((x) => x / n); };
async function talk(model, turns, lang = "es") {
  const found = a.nearest(await embed(a.search(turns)), vectors), t = Date.now(), raw = await ask(model, a.prompt(turns, found.map((f) => f.card), lang)), ms = Date.now() - t;
  const reply = a.parse(raw), wrong = reply ? a.invented(reply, turns, found.map((f) => f.card)) : [];
  return { found, reply, wrong, ms, neurons: raw.usage?.neurons ?? raw.usage?.prompt_tokens, raw };
}
module.exports = { ...a, ask, talk };
if (require.main === module) (async () => {
  const [model = "@cf/google/gemma-4-26b-a4b-it", file = "./frases/asistente.json"] = process.argv.slice(2), list = require(path.resolve(__dirname, file));
  const out = Array(list.length); let next = 0, neurons = 0, ms = 0;
  await Promise.all([...Array(6)].map(async () => { for (let i; (i = next++) < list.length;) {
    const { lang = "es", dice } = list[i], turns = dice.map((text, n) => ({ role: n % 2 ? "assistant" : "user", text }));
    try { const r = await talk(model, turns, lang); neurons += r.neurons; ms += r.ms; out[i] = `▸ ${dice.at(-1)}\n  ${r.reply ? `${r.reply.text}\n  [${r.reply.options.join(" / ")}] · ${r.reply.link || "sin enlace"} · cierre ${r.reply.close}` : "SIN RESPUESTA " + JSON.stringify(r.raw).slice(0, 300)}${r.wrong.length ? `\n  ⚠ cifras inventadas: ${r.wrong.join(", ")}` : ""}\n  (${r.found.map((f) => `${f.card.id} ${f.near.toFixed(2)}`).join(", ")}) ${r.ms} ms`; }
    catch (e) { out[i] = `▸ ${dice.at(-1)}\n  ERROR ${e.message}`; }
  } }));
  console.log(out.join("\n") + `\n${model}: ${(neurons / list.length).toFixed(1)} Neurons y ${Math.round(ms / list.length)} ms por respuesta`);
})();
