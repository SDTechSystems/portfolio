// Turns the cards of worker/src/biblioteca.ts into vectors, so that the assistant finds the ones that fit a question.
// It asks Workers AI (bge-m3) once per change and keeps the result in worker/src/vectores.json.
//   CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… node tools/asistente-vectores.cjs
const { buildSync } = require("esbuild"), fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const file = path.join(__dirname, "../worker/src/vectores.json");
const load = () => { const m = { exports: {} }; new Function("module", "exports", buildSync({ entryPoints: [path.join(__dirname, "../worker/src/biblioteca.ts")], bundle: true, write: false, format: "cjs" }).outputFiles[0].text)(m, m.exports); return m.exports; };
const texts = () => load().cards.flatMap((c) => [`${c.title}. ${c.ask}`, c.text]);
/** Changes with the cards: the tests use it to tell when the vectors are old. */
const mark = () => crypto.createHash("sha256").update(JSON.stringify(texts())).digest("hex").slice(0, 16);
module.exports = { mark, file };
if (require.main === module) (async () => {
  const all = texts(), out = [];
  for (let i = 0; i < all.length; i += 40) {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/baai/bge-m3`, { method: "POST", headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ text: all.slice(i, i + 40) }) }).then((x) => x.json());
    if (!r.success) throw new Error(JSON.stringify(r.errors));
    for (const v of r.result.data) { const n = Math.hypot(...v); out.push(v.map((x) => x / n)); }
  }
  // One byte per number is enough to compare them.
  const bytes = Buffer.concat(out.map((v) => Buffer.from(Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round(x * 127 * 4)))).buffer)));
  fs.writeFileSync(file, JSON.stringify({ mark: mark(), size: out[0].length, data: bytes.toString("base64") }) + "\n");
  console.log(`${out.length} vectores de ${out[0].length}`);
})();
