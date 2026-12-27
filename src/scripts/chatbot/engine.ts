// Finds which prepared topic a message is about and lets that topic answer with the business data. It never
// guesses: with doubts it asks, and without a match it says so. It works alone; an AI may add its opinion of
// what the message is about (`Hint`), but the answers are always the prepared ones.
import { clauses, everyday, matches, nearly, words } from './text';

export type Answer = { text: string; /** Questions offered as buttons. */ options?: string[]; /** `page` is a page of the sample that changes without reloading. */ link?: { label: string; href: string; page?: string }; /** Message ready for a person of the business. */ person?: string; /** Path inside the site, or a data: image. */ photo?: { src: string; alt: string } };
export type Read = { words: string[]; /** The message as written. */ raw: string; now: Date; /** Key of the product in this message or, without one, of the last one talked about. */ about?: string; /** They asked for a discount a moment ago. */ deal?: boolean; /** Words of their last messages, the newest first: an age or a city already said is not asked again. */ heard: string[][]; has: (...patterns: string[]) => boolean };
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
  /** Asking this means looking for a good price: the next products mention their offers. */
  deal?: boolean;
  /** Extra score for what words cannot say, such as an age or a budget. */
  also?: (read: Read) => number;
  /** Words that continue this topic: "¿y en talla 6?". Numbers always do when this list exists. */
  follow?: string[];
  say: (read: Read) => Answer;
};
export type Business = { name: string; hello: Answer; topics: Topic[]; /** Shown when the bot does not understand. */ start: string[]; /** Message for a person of the business. */ person: string; /** Good question to ask when someone tells something the bot does not recognise. */ probe?: Answer };
export type Reply = Answer & { /** Recognised topics; "no-se", "duda" and "preguntar" are not answers. */ topics: string[] };
/** What the AI thinks the message is about. `top`: the likeliest topics ("id:key", or "" for none of them) with their
 *  probability. `other`: how likely it is that they ask for something the business does not have. */
export type Hint = { top: [id: string, p: number][]; other: number };
export type Bot = { hello: () => Answer; reply: (text: string, hint?: Hint) => Reply; restart: () => void; /** The message needs no interpretation: it is a button or continues the topic. */ plain: (text: string) => boolean };

const filler = new Set(('el la los las lo le les un una unos unas uno de del al a en con sin por para y o u e que se me te nos mi mis tu tus su sus es son esta estan este ese esa eso esto estos esas esos hay ser era si no ya muy mas menos algo algun alguna algunos algunas cosa cosas favor saber ver tener poder pues parce amigo amiga senor senora buenas bueno buena hoy ahi aqui aca alla otro otra tambien tipo clase oye oiga oigan mira mire usted ustedes yo ella ellos').split(' '));
const request = ['vend*', 'tiene*', 'tienes', 'hay', 'manej*', 'busco', 'necesit*', 'arregl*', 'arriend*', 'hacen', 'hace', 'haces', 'ofrec*', 'quiero', 'atiend*', 'sab*', 'consig*', 'vale', 'valen', 'cuesta', 'cuestan', 'precio', 'valor', 'queda', 'quedan'];
/** Words that only introduce the thing asked for: "servicio de…", "cada…". */
const before = ['servicio*', 'venta*', 'cada', 'todo', 'ese', 'nuevo', 'buen', 'numero'];
const cue = [...request, 'cuanto', 'que', 'cual*', 'donde', 'como', 'cuando', 'quien*', 'puedo', 'puede*', 'acept*', 'recib*', 'dan', 'llev*', 'abren', 'quisiera'];
/** Words that shape a question but say little about its subject weigh less. */
const light = new Set('precio precios valor que cual cuales cuanto como donde cuando quien quienes quiero quisiera puedo puede puedes hay tiene tienen tienes hacen hace venden vende ofrecen manejan una un su mi los no a en hoy ahora es esta estan son'.split(' '));
const any = (word: string, list: string[]) => list.some(p => matches(word, p));
/** Someone telling their situation instead of asking for a fact: "mi hija entra al colegio y no tiene nada". */
const story = (list: string[], raw: string) => list.length > 3
  && !/^(hola|buen[oa]s?|que|cual|cuales|quien|donde|cuando|como|cuanto|a que|en que|es|son|dan|me [a-z]+(as|an|es|en)|se puede|hay)\b/.test(list.join(' ')) && !/[¿?]\s*$/.test(raw)
  && !list.some(w => /^(vende|venden|hacen|tienen|tienes|arreglan|alquilan|compran|manejan|ofrecen|puedes|pueden|cuanto|cual)$/.test(w));
/** Written as a question, even without its marks. */
const asks = (text: string) => /^(y )?(que|cual|cuales|cuando|donde|como|cuanto|quien|quienes)\b/.test(words(text).join(' ')) || /\?\s*$/.test(text);
const uid = (t: Topic) => `${t.id}:${t.key ?? ''}`;
/** Topics that list what there is, without saying anything of one thing. */
/** Prepared answers to what the business does not do or have. */
const declines = /^(no-hacemos|fuera|carta|fuera-de-talla)$/;
const overview = /^(servicios|menu|catalogo|coleccion|temas|carta|ayuda|buscar|habitaciones)$/;
/** Products and topics with words of their own; the rest need more than one loose word. */
const sure = (t: Topic) => !!t.first || !!t.follow || (t.weight ?? 1) > 1 || !strong(t);
const strong = (t: Topic) => (t.weight ?? 1) >= 1;

export function createBot(load: () => Business, now: () => Date = () => new Date()): Bot {
  let last = '', said = '', misses = 0, deal = false, offered: string[] = [], heard: string[][] = [], asked = '';

  function look(business: Business, list: string[], raw = '') {
    const patterns = [...new Set(business.topics.flatMap(t => [...t.when.flatMap(p => p.split(/[ |]/)), ...(t.follow ?? [])]))];
    const exact = new Map(list.map(w => [w, filler.has(w) || any(w, patterns)]));
    const known = (w: string) => exact.get(w) || patterns.some(p => nearly(w, p));
    /** 1 for the word, 0.7 for a likely typo of it. */
    const hit = (p: string) => list.some(w => matches(w, p)) ? 1 : list.some(w => !exact.get(w) && nearly(w, p)) ? .7 : 0;
    const read: Read = { words: list, raw, now: now(), deal, heard, has: (...ps) => ps.some(p => p.split(' ').every(part => part.split('|').some(hit))) };
    const phrase = (p: string) => {
      const parts = p.split(' ').map(part => Math.max(...part.split('|').map(x => hit(x) * (light.has(x) ? .4 : 1))));
      return parts.every(Boolean) ? parts.reduce((a, b) => a + b, 0) : 0;
    };
    const score = (t: Topic) => Math.max(0, ...t.when.map(phrase));
    const named = business.topics.filter(t => t.follow && t.key).map(t => ({ t, n: score(t) * (t.weight ?? 1) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n)[0]?.t;
    read.about = named?.key ?? business.topics.find(t => t.follow && uid(t) === last)?.key;
    const found = business.topics.map(topic => {
      const said = score(topic), weight = topic.weight ?? 1;
      return { topic, said: said * weight, score: (said + (topic.also?.(read) ?? 0)) * weight };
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
  function decide(business: Business, list: string[], raw = '') {
    const { read, found, known } = look(business, list, raw);
    if (strange(list, known) && (found[0]?.said ?? 0) < 2 && !found[0]?.topic.first) return { read, loose: false, score: 0, topics: [] as Topic[] };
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
    // One word in the middle of a story is a guess: better to ask.
    if (clear.length && story(list, raw) && unread > 0 && clear[0].said <= (clear[0].topic.weight ?? 1) && !clear[0].topic.first && (clear[0].topic.weight ?? 1) < 1.5 && clear[0].topic.id !== 'necesidad' && !clear[0].topic.also?.(read)) return { read, loose: true, score: top, topics: [] as Topic[] };
    return { read, loose, score: top, topics: loose && unread > 1 ? [] : clear.filter(f => top - f.score < .05).map(f => f.topic) };
  }
  /** One answer out of several, without offering again what was just answered. */
  const merge = (topics: Topic[], answers: Answer[]): Answer => ({
    text: answers.map(a => a.text).join('\n\n'), options: [...new Set(answers.flatMap(a => a.options ?? []))].filter(o => !topics.some(t => t.ask === o)).slice(0, 3),
    link: answers.find(a => a.link)?.link, person: answers.find(a => a.person)?.person, photo: answers.find(a => a.photo)?.photo,
  });

  return {
    hello: () => load().hello,
    restart: () => { last = ''; said = ''; misses = 0; deal = false; offered = []; heard = []; asked = ''; },
    plain(text) {
      const business = load(), list = words(text);
      return !list.length || !!button(business, list) || !!following(business, list);
    },
    reply(text, hint) {
      const before = { last, misses }, silent = (r: Reply) => ['no-se', 'duda', 'preguntar'].some(id => r.topics.includes(id));
      let r = respond(text, hint);
      // "8 meses", "para dos" or "en Medellín" answer the question the bot has just made: they are read together with what led to it.
      if (asked && silent(r) && short(text)) {
        const after = { last, misses }; ({ last, misses } = before);
        const both = respond(`${asked} ${text}`);
        if (!silent(both)) r = both; else ({ last, misses } = after);
        // It may not change the answer, but it is a reply to the bot: "eso no lo sé" would be rude.
        if (silent(both) || both.text === said) { misses = 0; r = noted('Gracias, eso ayuda. Con ese dato el equipo ya te puede orientar mejor. ¿Quieres hablar con una persona o seguimos por aquí?', r); }
      } else if (said && r.text === said && !asks(text) && words(text).join(' ') !== heard[0]?.join(' ') && !silent(r) && !['saludo', 'gracias', 'elegir'].includes(r.topics[0])) {
        r = noted('Sobre eso, lo que te acabo de contar es todo lo que tengo publicado. Si necesitas algo más preciso, te atiende una persona del equipo.', r);
      }
      said = r.text;
      offered = r.options ?? [];
      asked = (r.text.slice(-200).includes('?') || r.topics[0] === 'urgencia') && !silent(r) ? (r.topics[0] === 'elegir' ? asked : text) : '';
      heard = [words(text), ...heard].slice(0, 4);
      return r;
    },
  };
  /** A new sentence in place of an answer already given, keeping its way forward. */
  function noted(text: string, r: Reply): Reply {
    const { start, person } = load();
    return { text, options: r.options?.length ? r.options : start, person, link: r.link, topics: ['anotado'] };
  }
  /** A few words, all of them known, that do not ask anything. */
  function short(text: string) {
    if (asks(text)) return false;
    const list = words(text), { known } = look(load(), list);
    return list.length > 0 && list.length <= 5 && list.every(w => /^\d/.test(w) || everyday(w) || known(w));
  }
  function button(business: Business, list: string[]) { return list.length ? business.topics.find(t => words(t.ask).join(' ') === list.join(' ')) : undefined; }
  function following(business: Business, list: string[]) {
    const current = business.topics.find(t => t.follow && uid(t) === last), content = list.filter(w => !filler.has(w));
    return current && content.length && content.every(w => /^\d/.test(w) || any(w, current.follow!)) ? current : undefined;
  }
  /** Weighs what the words say against what the AI understood. Undefined leaves the decision to the words. */
  function agree(business: Business, whole: ReturnType<typeof decide>, hint: Hint, asking: boolean): { sure: Topic } | { maybe: Topic[] } | undefined {
    const guess = hint.top.map(([id, p]) => ({ id, p, topic: business.topics.find(t => uid(t) === id) })), [best, second] = guess;
    const own = whole.topics.length === 1 && !whole.loose ? whole.topics[0] : undefined;
    if (!best || (best.id && !best.topic)) return;
    // Safety topics win, unless the AI is quite sure it is something else and sees no danger at all.
    if (own?.first && !(best.topic && best.p >= .85 && !guess.some(g => g.topic?.first && g.p >= .03))) return;
    // "¿Hacen manicure?" has its own prepared answer, and "¿cuánto vale la luna?" names a piece of the shop.
    if (own && (declines.test(own.id) && hint.other >= .5 || own.follow && own.key && asking && whole.read.words.every(w => filler.has(w) || any(w, request) || /^\d/.test(w) || everyday(w) || look(business, whole.read.words).known(w)) && whole.read.words.filter(w => !filler.has(w)).length <= 3)) return { sure: own };
    // "¿Venden relojes?" is not a request for the list of what they do have.
    if (hint.other >= (overview.test(best.topic?.id ?? '') ? .5 : .8) && (!best.id || best.p < (overview.test(best.topic?.id ?? '') ? 1 : .5)) && !(own && whole.score >= 2 && hint.other < .9)) return { maybe: [] };
    // The words name the product better: "La Brava" is not "La Clásica".
    if (own && own.id === best.topic?.id && (own.id !== 'necesidad' || best.p < .5)) return { sure: own };
    if (best.topic && (best.p >= .5 || best.topic.first && best.p >= .35)) return { sure: best.topic };
    if (!best.id && best.p >= (own ? .7 : .45)) return { maybe: [] };
    // It hesitates between a few topics and none is the one the words point to: better ask.
    const close = guess.filter(g => g.topic && g.p >= .1);
    if (own && close.length && !guess.some(g => g.topic === own) && close.reduce((n, g) => n + g.p, 0) >= .5) return { maybe: whole.score >= 2 ? [own, ...close.map(g => g.topic!)].slice(0, 3) : close.map(g => g.topic!) };
    if (own && (whole.score >= 2 || best.p < .3 || guess.some(g => g.topic === own && g.p >= .1))) return { sure: own };
    if (own && close.length) return { maybe: [...close.map(g => g.topic!).slice(0, 2), own] };
    if (best.topic && best.p >= .3 && best.p >= 2 * (second?.p ?? 0)) return { sure: best.topic };
    return { maybe: close.map(g => g.topic!) };
  }
  function respond(text: string, hint?: Hint): Reply {
    const business = load(), list = words(text);
    const answer = (topics: Topic[], read: Read): Reply => {
      misses = 0; if (topics.some(t => t.deal)) deal = true;
      // "¿Quién hace la ortodoncia?" leaves orthodontics as the subject of "¿y cuánto cuesta?".
      const kept = topics.find(t => t.follow) ?? look(business, read.words).found.find(f => f.topic.follow)?.topic; if (kept) last = uid(kept);
      return { ...merge(topics, topics.map(t => t.say(read))), topics: topics.map(t => t.id) };
    };
    // "Sí" after a question with options does not say which one.
    if (offered.length && list.length <= 2 && list.every(w => /^(si|claro|bueno|sip|sisas|ese|esa|eso)$/.test(w))) return { text: '¿Cuál de estas te sirve?', options: offered, topics: ['elegir'] };
    // A button always reaches its topic.
    const pressed = button(business, list);
    if (pressed) return answer([pressed], look(business, list, text).read);
    // "¿y en talla 6?" continues what was being talked about.
    const current = following(business, list);
    if (current) return answer([current], look(business, list, text).read);

    const whole = decide(business, list, text);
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
      if (different.length === 2 && (!hint || different.some(d => hint.top.some(([id]) => id === uid(d.topics[0]))))) {
        misses = 0;
        const kept = different.find(d => d.topics[0].follow); if (kept) last = uid(kept.topics[0]);
        return { ...merge(different.map(d => d.topics[0]), different.map(d => d.topics[0].say(d.read))), topics: different.map(d => d.topics[0].id) };
      }
      if (!hint && whole.topics.length !== 1 && different.length === 1) return answer(different[0].topics, different[0].read);
    }
    const agreed = hint && agree(business, whole, hint, asks(text) || list.some(w => any(w, request)));
    if (agreed && 'sure' in agreed) return answer([agreed.sure], whole.read);
    if (agreed) { whole.topics = agreed.maybe; whole.loose = true; }
    if (whole.topics.length === 1 && !whole.loose) return answer(whole.topics, whole.read);
    if (whole.topics.length) {
      misses = 0;
      return { text: whole.topics.length > 1 ? '¿Te refieres a alguna de estas?' : 'No estoy seguro de haberte entendido. ¿Te refieres a esto?', options: whole.topics.slice(0, 3).map(t => t.ask), topics: ['duda'] };
    }
    if (business.probe && !misses && story(list, text) && !strange(list, look(business, list, text).known)) { misses++; return { ...business.probe, person: business.person, topics: ['preguntar'] }; }
    misses++;
    return {
      text: misses > 1 ? 'Tampoco tengo esa respuesta. Lo mejor es que te atienda una persona, o elige uno de estos temas:' : 'Eso no lo sé, y prefiero decírtelo antes que inventar. Puedo ayudarte con esto:',
      options: business.start, person: business.person, topics: ['no-se'],
    };
  }
}
