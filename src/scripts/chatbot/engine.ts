// Chat engine without AI: finds which prepared topic a message is about and lets that topic answer
// with the business data. It never guesses: with doubts it asks, and without a match it says so.
import { clauses, everyday, matches, nearly, words } from './text';

export type Answer = { text: string; /** Questions offered as buttons. */ options?: string[]; /** `page` is a page of the sample that changes without reloading. */ link?: { label: string; href: string; page?: string }; /** Message ready for a person of the business. */ person?: string; /** Path inside the site, or a data: image. */ photo?: { src: string; alt: string } };
export type Read = { words: string[]; now: Date; has: (...patterns: string[]) => boolean };
export type Topic = {
  id: string;
  /** Tells apart topics with the same id, such as each product. */
  key?: string;
  /** The question this topic answers. It is shown as a button, so the bot must understand it. */
  ask: string;
  /** Phrases that call the topic. All the words of a phrase must appear, in any order. "envi*" is a prefix and "a|b" an alternative. */
  when: string[];
  /** Below 1 it only answers when nothing clearer matches. Above 1, its words say more than others: "vegano" over "comer". */
  weight?: number;
  /** Only answers when the message has no unknown words: "cuánto vale" yes, "cuánto vale un iphone" no. */
  bare?: boolean;
  /** Safety topics win over the rest. */
  first?: boolean;
  /** Extra score for what words cannot say, such as an age or a budget. */
  also?: (read: Read) => number;
  /** Words that continue this topic: "¿y en talla 6?". Numbers always do when this list exists. */
  follow?: string[];
  say: (read: Read) => Answer;
};
export type Business = { name: string; hello: Answer; topics: Topic[]; /** Shown when the bot does not understand. */ start: string[]; /** Message for a person of the business. */ person: string };
export type Reply = Answer & { /** Recognised topics; "no-se" and "duda" are not answers. */ topics: string[] };
export type Bot = { hello: () => Answer; reply: (text: string) => Reply; restart: () => void };

const filler = new Set(('el la los las lo le les un una unos unas uno de del al a en con sin por para y o u e que se me te nos mi mis tu tus su sus es son esta estan este ese esa eso esto estos esas esos hay ser era si no ya muy mas menos algo algun alguna algunos algunas cosa cosas favor saber ver tener poder pues parce amigo amiga senor senora buenas bueno buena hoy ahi aqui aca alla otro otra tambien tipo clase usted ustedes yo ella ellos').split(' '));
const request = ['vend*', 'tiene*', 'tienes', 'hay', 'manej*', 'busco', 'necesit*', 'arregl*', 'arriend*', 'hacen', 'hace', 'haces', 'ofrec*', 'quiero', 'atiend*', 'sab*', 'consig*', 'vale', 'valen', 'cuesta', 'cuestan', 'precio', 'valor', 'queda', 'quedan'];
/** Words that only introduce the thing asked for: "servicio de…", "cada…". */
const before = ['servicio*', 'venta*', 'cada', 'todo', 'ese', 'nuevo', 'buen', 'numero'];
const cue = [...request, 'cuanto', 'que', 'cual*', 'donde', 'como', 'cuando', 'quien*', 'puedo', 'puede*', 'acept*', 'recib*', 'dan', 'llev*', 'abren', 'quisiera'];
/** Words that shape a question but say little about its subject weigh less. */
const light = new Set('precio precios valor que cual cuales cuanto como donde cuando quien quienes quiero quisiera puedo puede puedes hay tiene tienen tienes hacen hace venden vende ofrecen manejan una un su mi los no a en hoy ahora es esta estan son'.split(' '));
const any = (word: string, list: string[]) => list.some(p => matches(word, p));
const uid = (t: Topic) => `${t.id}:${t.key ?? ''}`;
/** Products and topics with words of their own; the rest need more than one loose word. */
const sure = (t: Topic) => !!t.first || !!t.follow || (t.weight ?? 1) > 1 || !strong(t);
const strong = (t: Topic) => (t.weight ?? 1) >= 1;

export function createBot(load: () => Business, now: () => Date = () => new Date()): Bot {
  let last = '', misses = 0;

  function look(business: Business, list: string[]) {
    const patterns = [...new Set(business.topics.flatMap(t => [...t.when.flatMap(p => p.split(/[ |]/)), ...(t.follow ?? [])]))];
    const exact = new Map(list.map(w => [w, filler.has(w) || any(w, patterns)]));
    const known = (w: string) => exact.get(w) || patterns.some(p => nearly(w, p));
    /** 1 for the word, 0.7 for a likely typo of it. */
    const hit = (p: string) => list.some(w => matches(w, p)) ? 1 : list.some(w => !exact.get(w) && nearly(w, p)) ? .7 : 0;
    const read: Read = { words: list, now: now(), has: (...ps) => ps.some(p => p.split(' ').every(part => part.split('|').some(hit))) };
    const phrase = (p: string) => {
      const parts = p.split(' ').map(part => Math.max(...part.split('|').map(x => hit(x) * (light.has(x) ? .4 : 1))));
      return parts.every(Boolean) ? parts.reduce((a, b) => a + b, 0) : 0;
    };
    const found = business.topics.map(topic => {
      const score = Math.max(0, ...topic.when.map(phrase)) + (topic.also?.(read) ?? 0);
      return { topic, score: score * (topic.weight ?? 1) };
    }).filter(f => f.score > 0).sort((a, b) => b.score - a.score);
    return { read, found, known };
  }
  /** True when the message asks for a thing the business never mentions: "venden carros", "cuánto vale un iphone". */
  function strange(list: string[], known: (w: string) => boolean) {
    return list.some((w, i) => {
      if (!any(w, request)) return false;
      const thing = list.slice(i + 1).find(x => !(filler.has(x) || any(x, before) || (everyday(x) && !known(x))) || ['para', 'a', 'en', 'con', 'sin', 'que', 'y'].includes(x));
      return !!thing && /^[a-z]{3,}$/.test(thing) && !['para', 'con', 'sin', 'que'].includes(thing) && !known(thing);
    });
  }
  /** The topic of one question, several if they tie, or none. */
  function decide(business: Business, list: string[]) {
    const { read, found, known } = look(business, list);
    if (strange(list, known) && (found[0]?.score ?? 0) < 2 && !found[0]?.topic.first) return { read, loose: false, score: 0, topics: [] as Topic[] };
    // Greetings and generic questions only count when nothing clearer matches and little is left unread.
    const unread = list.filter(w => !filler.has(w) && !any(w, request) && w.length > 3 && !/^\d/.test(w) && !everyday(w) && !known(w)).length;
    // A generic question may only hold generic words: "cuánto vale" yes, "cuánto vale una moto" no.
    const plain = list.every(w => filler.has(w) || light.has(w) || any(w, request) || (everyday(w) && !/^\d/.test(w)) || found.some(f => f.topic.bare && f.topic.when.some(p => p.split(/[ |]/).some(x => matches(w, x)))));
    const clear = found.some(f => strong(f.topic)) ? found.filter(f => strong(f.topic)) : found.filter(f => f.topic.bare ? plain : unread <= 1);
    const top = clear[0]?.score ?? 0;
    // One loose word next to unknown ones is not enough to be sure: "¿qué película recomiendas?".
    const loose = clear.length > 0 && !sure(clear[0].topic) && !clear[0].topic.also?.(read) && unread > 0 && top < 1.5;
    const safe = clear.find(f => f.topic.first && f.score >= top - 2);
    if (safe) return { read, loose: false, score: safe.score, topics: [safe.topic] };
    return { read, loose, score: top, topics: loose && unread > 1 ? [] : clear.filter(f => top - f.score < .05).map(f => f.topic) };
  }
  /** One answer out of several, without offering again what was just answered. */
  const merge = (topics: Topic[], answers: Answer[]): Answer => ({
    text: answers.map(a => a.text).join('\n\n'), options: [...new Set(answers.flatMap(a => a.options ?? []))].filter(o => !topics.some(t => t.ask === o)).slice(0, 3),
    link: answers.find(a => a.link)?.link, person: answers.find(a => a.person)?.person, photo: answers.find(a => a.photo)?.photo,
  });

  return {
    hello: () => load().hello,
    restart: () => { last = ''; misses = 0; },
    reply(text) {
      const business = load(), list = words(text);
      const answer = (topics: Topic[], read: Read): Reply => {
        misses = 0;
        // "¿Quién hace la ortodoncia?" leaves orthodontics as the subject of "¿y cuánto cuesta?".
        const kept = topics.find(t => t.follow) ?? look(business, read.words).found.find(f => f.topic.follow)?.topic; if (kept) last = uid(kept);
        return { ...merge(topics, topics.map(t => t.say(read))), topics: topics.map(t => t.id) };
      };
      // "¿y en talla 6?" continues what was being talked about.
      const current = business.topics.find(t => t.follow && uid(t) === last), content = list.filter(w => !filler.has(w));
      if (current && content.length && content.every(w => /^\d/.test(w) || any(w, current.follow!))) return answer([current], look(business, list).read);

      const whole = decide(business, list);
      const parts = clauses(text).map(c => words(c)).filter(c => c.length);
      if (parts.length > 1 && !whole.topics[0]?.first) {
        const clear = parts.map((p, i) => ({ ...decide(business, p), asks: i === 0 || p.some(w => any(w, cue)) })).filter(d => d.topics.length === 1 && !d.loose && (d.asks || uid(d.topics[0]) === uid(whole.topics[0] ?? d.topics[0])) && d.score >= .7 && strong(d.topics[0]));
        // "Tiene 2 meses, ¿qué talla usa?" is one question: its parts only make sense together.
        const [one] = whole.topics, data = (t: Topic | undefined, read: Read) => t?.also?.(read) ?? 0;
        const own = clear.find(d => uid(d.topics[0]) === uid(one ?? d.topics[0]));
        if (whole.topics.length === 1 && own && data(one, whole.read) > data(one, own.read)) return answer(whole.topics, whole.read);
        // Ages and measures answer one thing: "tiene 2 años, mide 95" asks for one size, not for two.
        const rest = clear.filter(d => !(data(one, whole.read) && data(d.topics[0], d.read)) || uid(d.topics[0]) === uid(one));
        const different = rest.filter((d, i) => rest.findIndex(x => uid(x.topics[0]) === uid(d.topics[0])) === i).slice(0, 2);
        if (different.length === 2) {
          misses = 0;
          const kept = different.find(d => d.topics[0].follow); if (kept) last = uid(kept.topics[0]);
          return { ...merge(different.map(d => d.topics[0]), different.map(d => d.topics[0].say(d.read))), topics: different.map(d => d.topics[0].id) };
        }
        if (whole.topics.length !== 1 && different.length === 1) return answer(different[0].topics, different[0].read);
      }
      if (whole.topics.length === 1 && !whole.loose) return answer(whole.topics, whole.read);
      if (whole.topics.length) {
        misses = 0;
        return { text: whole.topics.length > 1 ? '¿Te refieres a alguna de estas?' : 'No estoy seguro de haberte entendido. ¿Te refieres a esto?', options: whole.topics.slice(0, 3).map(t => t.ask), topics: ['duda'] };
      }
      misses++;
      return {
        text: misses > 1 ? 'Tampoco tengo esa respuesta. Lo mejor es que te atienda una persona, o elige uno de estos temas:' : 'Eso no lo sé, y prefiero decírtelo antes que inventar. Puedo ayudarte con esto:',
        options: business.start, person: business.person, topics: ['no-se'],
      };
    },
  };
}
