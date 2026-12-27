// Bundles the chatbots for Node with the esbuild that comes with Astro.
const { buildSync } = require("esbuild");
const path = require("node:path");
const root = path.join(__dirname, "../..");
const entry = `
export { createBot } from "./src/scripts/chatbot/engine";
export { words } from "./src/scripts/chatbot/text";
export { meaning, offers } from "./src/data/chatbots/significados";
export { pompon } from "./src/data/chatbots/pompon";
export { brasaBrava } from "./src/data/chatbots/brasa-brava";
export { arco } from "./src/data/chatbots/arco";
export { villaSerena } from "./src/data/chatbots/villa-serena";
export { haciendaMagnolia } from "./src/data/chatbots/hacienda-magnolia";
export { fosforo } from "./src/data/chatbots/fosforo";
export { castelar } from "./src/data/chatbots/castelar";
export { sereno } from "./src/data/chatbots/sereno";
export { aurelia } from "./src/data/chatbots/aurelia";
export { orbita } from "./src/data/chatbots/orbita";
export { laNavaja } from "./src/data/chatbots/la-navaja";
export { michiFirulais } from "./src/data/chatbots/michi-firulais";
export { ebano } from "./src/data/chatbots/ebano";
export { homes } from "./src/data/samples/villa-serena";
export { seedContent, seedUnits } from "./src/data/samples/pompon";
export * as burgers from "./src/data/samples/brasa-brava";
export * as clinic from "./src/data/samples/arco";
export * as hotelMagnolia from "./src/data/samples/magnolia";
export * as hotelAurelia from "./src/data/samples/aurelia";
export * as pizzas from "./src/data/samples/fosforo";
export * as lawyers from "./src/data/samples/castelar";
export * as serum from "./src/data/samples/sereno";
export * as software from "./src/data/samples/orbita";
export * as barber from "./src/data/samples/la-navaja";
export * as pets from "./src/data/samples/michi-firulais";
export * as jewels from "./src/data/samples/ebano";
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
const businesses = { pompon: () => lib.pompon(store()), "brasa-brava": lib.brasaBrava, arco: lib.arco,
  "villa-serena": () => lib.villaSerena(lib.homes), "hacienda-magnolia": lib.haciendaMagnolia, fosforo: lib.fosforo, castelar: lib.castelar, sereno: lib.sereno,
  aurelia: lib.aurelia, orbita: lib.orbita, "la-navaja": lib.laNavaja, "michi-firulais": lib.michiFirulais, ebano: lib.ebano };
/** What each business publishes, to check that its bot does not say anything else. */
const published = { pompon: () => store().content, "brasa-brava": () => lib.burgers, arco: () => lib.clinic, "villa-serena": () => lib.homes, "hacienda-magnolia": () => lib.hotelMagnolia, fosforo: () => lib.pizzas,
  castelar: () => lib.lawyers, sereno: () => lib.serum, aurelia: () => lib.hotelAurelia, orbita: () => lib.software, "la-navaja": () => lib.barber, "michi-firulais": () => lib.pets, ebano: () => lib.jewels };
module.exports = { ...lib, store, businesses, published };
