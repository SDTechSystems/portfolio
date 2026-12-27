// Asks a small decision model which prepared topic a message is about. The model only chooses from the list:
// it cannot write text, so it cannot invent prices or promises.
import data from './temas.json';

type Sheet = { name: string; offers: string; topics: Record<string, string> };
export const sheets = data as unknown as Record<string, Sheet>;
export const MODEL = '@cf/cloudflare/clef-flash';
/** Neurons per input token, from Cloudflare's price list. This model does not charge for output. */
export const NEURONS = 3455 / 1e6;
const NONE = 'none';

export function question(slug: string, text: string, before: string) {
  const sheet = sheets[slug], ids = Object.keys(sheet.topics);
  const criteria = Object.fromEntries(ids.map((id, i) => [`t${i}`, sheet.topics[id]]));
  criteria[NONE] = 'Pide un producto o servicio que este negocio no ofrece, o habla de algo ajeno a todos los temas anteriores';
  return {
    ids,
    body: {
      model: 'clef-flash',
      state: { negocio: sheet.name, ofrece: sheet.offers, ...(before && { mensaje_anterior: before }), mensaje_del_cliente: text },
      questions: { tema: { type: 'choice', instructions: 'Un cliente en Colombia le escribe al asistente de este negocio, muchas veces de forma indirecta. ¿Cuál tema responde mejor lo que necesita?', criteria },
        ajeno: { type: 'noul', instructions: '¿El cliente pide un producto o servicio que este negocio no ofrece?' } },
    },
  };
}
export type Guess = [id: string, p: number];
/** The three likeliest topics. An empty id means none of them. */
/** `other`: how likely it is that they ask for something the business does not have. */
export function read(ids: string[], answer: any): { top: Guess[]; other: number } {
  const p: Record<string, number> = answer?.answers?.tema?.probabilities ?? {};
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { top: Object.entries(p).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]): Guess => [k === NONE ? '' : ids[Number(k.slice(1))] ?? '', round(v)]), other: round(Number(answer?.answers?.ajeno?.noul) || 0) };
}
