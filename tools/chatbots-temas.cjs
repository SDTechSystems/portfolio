// Writes worker/src/temas.json: the topics of each sample chatbot, as the AI of worker/ reads them.
//   node tools/chatbots-temas.cjs          after changing topics or meanings (and deploy the Worker again)
const { writeFileSync } = require("node:fs"), path = require("node:path");
const { businesses, meaning, offers } = require("../tests/chatbots/load.cjs");
const topics = () => Object.fromEntries(Object.entries(businesses).map(([slug, load]) => {
  const business = load();
  return [slug, { name: business.name, offers: offers[slug], topics: Object.fromEntries(business.topics.map((t) => {
    const about = meaning(slug, t.id, t.key);
    return [`${t.id}:${t.key ?? ""}`, about ? `${t.ask} (${about})` : t.ask];
  })) }];
}));
module.exports = { topics };
if (require.main === module) writeFileSync(path.join(__dirname, "../worker/src/temas.json"), JSON.stringify(topics(), null, 1) + "\n");
