// Bundles the chatbots for Node with the esbuild that comes with Astro.
const { buildSync } = require("esbuild");
const path = require("node:path");
const root = path.join(__dirname, "../..");
const entry = `
export { createBot } from "./src/scripts/chatbot/engine";
export { words } from "./src/scripts/chatbot/text";
export { pompon } from "./src/data/chatbots/pompon";
export { brasaBrava } from "./src/data/chatbots/brasa-brava";
export { arco } from "./src/data/chatbots/arco";
export { seedContent, seedUnits } from "./src/data/samples/pompon";
export * as burgers from "./src/data/samples/brasa-brava";
export * as clinic from "./src/data/samples/arco";
`;
const code = buildSync({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "cjs", platform: "node" }).outputFiles[0].text;
const m = { exports: {} };
new Function("module", "exports", "require", code)(m, m.exports, require);
const lib = m.exports;
/** Pompón as a new visitor sees it. `change` edits the content and the stock, like its panel. */
const store = (change = () => {}) => {
  const content = lib.seedContent(() => "2030-01-01"), stock = lib.seedUnits();
  change(content, stock);
  return { content, units: (id, size) => stock.find((r) => r.id === id)?.units[size] ?? 0, photo: (id) => `muestras/pompon/${id}.webp` };
};
const businesses = { pompon: () => lib.pompon(store()), "brasa-brava": lib.brasaBrava, arco: lib.arco };
module.exports = { ...lib, store, businesses };
