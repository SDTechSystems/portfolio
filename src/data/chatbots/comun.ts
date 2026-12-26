// What every sample chatbot knows how to handle: greetings, thanks, what it is and how to reach a person.
import type { Business, Topic } from '../../scripts/chatbot/engine';
import { situations, type Guide } from './situaciones';

/** Day (0 Sunday) and hour in Colombia, which has no daylight saving: always UTC-5. */
export const colombia = (now: Date) => {
  const d = new Date(now.getTime() - 5 * 3600_000);
  return { day: d.getUTCDay(), hour: d.getUTCHours() + d.getUTCMinutes() / 60 };
};
export const PERSON = 'Hablar con una persona';
/** Joins names in Spanish: "a, b y c". */
export const list = (items: string[]) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${/^h?i/i.test(items.at(-1)!) ? 'e' : 'y'} ${items.at(-1)}`;

export const common = (name: string, start: string[], person: string, voice: { hi: string; thanks: string; bye: string }): Topic[] => [
  { id: 'saludo', ask: 'Hola', weight: .4, when: ['hola', 'ola', 'buenas|buenos|buen tarde|dia|noche', 'buenas', 'hey', 'saludos', 'quiubo|hubo', 'que mas'], say: () => ({ text: voice.hi, options: start }) },
  { id: 'gracias', ask: 'Gracias', weight: .4, when: ['gracias', 'agradec*', 'perfecto', 'listo', 'genial', 'vale gracias', 'ok', 'dale'], say: () => ({ text: voice.thanks, options: start.slice(0, 2) }) },
  { id: 'despedida', ask: 'Adiós', weight: .4, when: ['adios', 'chao', 'hasta luego', 'nos vemos', 'bye'], say: () => ({ text: voice.bye }) },
  { id: 'robot', ask: '¿Eres un robot?', when: ['eres persona|humano real|verdad', 'eres robot|bot|maquina|humano|persona|real|ia|inteligencia', 'robot', 'chatbot', 'hablo con maquina|humano', 'inteligencia artificial', 'quien eres', 'como te llamas'],
    say: () => ({ text: `Sí, soy el asistente automático de ${name}. Respondo con la información del negocio; si algo no lo sé, te lo digo.`, options: [PERSON] }) },
  { id: 'ayuda', ask: '¿En qué me puedes ayudar?', weight: .7, bare: true, when: ['que puedes|sabes hacer', 'puedes ayudar', 'que puedes ayudar', 'menu principal'], say: () => ({ text: 'Pregúntame lo que quieras del negocio. Por ejemplo:', options: start }) },
  { id: 'persona', ask: PERSON, when: ['hablar|hablo|comunic*|pas*|atienda|atender persona|alguien|=asesor|humano|agente|encargad*|vendedor*|representante|anfitrion*', '=asesor|asesores', 'humano|operador|operadora|agente', 'persona', 'quiero|necesito persona|humano|alguien', 'ser humano', 'atienda|atender* persona|humano|alguien', 'gerente|dueno|jefe|administrador*', 'escribir*|llamar* ustedes|alguien', 'whatsapp', 'numero|su telefono|celular|contacto', 'numero telefonico', 'llamar|llamo|llamarlos', 'servicio cliente', 'queja|reclamo'],
    say: () => ({ text: 'Claro. Te dejo el mensaje listo para que te atienda una persona del equipo.', person }) },
];
/** Adds the shared topics to what a business knows. */
export const business = (b: { name: string; start: string[]; person: string; hello: string; voice: { hi: string; thanks: string; bye: string }; topics: Topic[]; guide: Guide }): Business => ({
  name: b.name, start: b.start, person: b.person, probe: { text: `Quiero entenderte bien antes de responder. ${b.guide.ask}`, options: b.guide.options }, hello: { text: b.hello, options: b.start }, topics: [...b.topics, ...situations(b.guide, b.name, b.person), ...common(b.name, b.start, b.person, b.voice)],
});
