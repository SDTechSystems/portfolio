// Short conversations for the chatbots page and the home page. The answers come from the real bots
// when the site is built, so they always say the same as the sample sites.
import { createBot, type Business, type Reply } from '../../scripts/chatbot/engine';
import { finalPrice, seedContent, seedUnits } from '../samples/pompon';
import { pompon } from './pompon';
import { brasaBrava } from './brasa-brava';
import { arco } from './arco';

const store = () => {
  const units = seedUnits();
  return pompon({ content: seedContent(() => '2030-01-01'), units: (id, size) => units.find(r => r.id === id)?.units[size] ?? 0, photo: id => `muestras/pompon/${id}.webp` });
};
const talk = (business: () => Business, questions: string[]): { ask: string; reply: Reply }[] => {
  const bot = createBot(business);
  return questions.map(ask => ({ ask, reply: bot.reply(ask) }));
};
export const talks = [
  { slug: 'pompon', name: 'Pompón', turns: talk(store, ['hola, q tienen para una niña de 4 años?', 'el vestido limón hay en su talla?']) },
  { slug: 'brasa-brava', name: 'Brasa Brava', turns: talk(brasaBrava, ['somos 3 y tenemos muchísima hambre', 'uno no come carne']) },
  { slug: 'arco', name: 'Arco Odontología', turns: talk(arco, ['me da pena sonreír en las fotos', 'quiero enderezar mis dientes']) },
];
/** What the store finds for size 4, for the explanation of how it works. */
export const found = (() => {
  const units = seedUnits(), size = '4';
  return seedContent(() => '2030-01-01').products.map(p => ({ name: p.name, price: finalPrice(p), units: units.find(u => u.id === p.id)?.units[size] ?? 0 })).filter(p => p.units).slice(0, 3);
})();
