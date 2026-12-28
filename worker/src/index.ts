// Service of the chatbots of sdtechsystems.dev, on Cloudflare Workers.
//   POST /interpretar  the sample bots: tells which prepared topic a message is about
//   POST /asistente    the assistant of SD Tech Systems: answers, or sums up the conversation for WhatsApp
// It does not keep or log messages. Any refusal leaves the page answering by itself with its prepared answers.
import { MODEL as DECIDER, NEURONS, question, read, sheets } from './interpret';
import { cut, invented, nearest, parse, parseSummary, prompt, search, summaryPrompt, type Lang, type Turn } from './asistente';
import vectorData from './vectores.json';
import { Quota, type Use } from './quota';
export { Quota };

type Env = { AI: { run: (model: string, body: unknown) => Promise<any> }; QUOTA: DurableObjectNamespace<Quota>; PER_MINUTE: { limit: (o: { key: string }) => Promise<{ success: boolean }> } };

const ORIGINS = new Set(['https://sdtechsystems.dev', 'https://www.sdtechsystems.dev']);
const WRITER = '@cf/google/gemma-4-26b-a4b-it', EMBEDDER = '@cf/baai/bge-m3';
/** Set aside for each question before asking; it is corrected with the real cost afterwards. */
const HOLD = { interpret: 9, answer: 60, summary: 30 };
const raw = Uint8Array.from(atob(vectorData.data), c => c.charCodeAt(0));
const vectors = Array.from({ length: raw.length / vectorData.size }, (_, i) => new Int8Array(raw.buffer, i * vectorData.size, vectorData.size));

const json = (body: unknown, status: number, origin: string) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(origin && { 'Access-Control-Allow-Origin': origin }) } });
const clean = (s: unknown, max: number) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '';

/** A conversation as the page sends it: the last 12 messages, each one short, ending with the visitor. */
function conversation(list: unknown): Turn[] | undefined {
  if (!Array.isArray(list) || !list.length) return;
  const turns = list.slice(-12).map((t): Turn => ({ role: t?.role === 'assistant' ? 'assistant' : 'user', text: clean(t?.text, t?.role === 'assistant' ? 900 : 500) })).filter(t => t.text);
  while (turns[0]?.role === 'assistant') turns.shift();
  return turns.length ? turns : undefined;
}

const spentAll = (e: unknown) => /4006|daily free allocation/.test(String(e));
/** The model now and then hangs or answers something that cannot be read. Then it is asked once more, and the first good answer wins. */
function soonest<T>(work: () => Promise<T | undefined>, patience = 7000) {
  return new Promise<T | undefined>((resolve, reject) => {
    let running = 0, again = false, error: unknown;
    const run = () => { running++; work().then(r => r ? done(r) : end(), e => { error = e; if (spentAll(e)) { clearTimeout(late); reject(e); } else end(); }); };
    const more = () => { if (!again) { again = true; run(); } };
    const done = (r: T) => { clearTimeout(late); resolve(r); };
    const end = () => { running--; more(); if (!running) error ? reject(error) : resolve(undefined); };
    const late = setTimeout(more, patience); run();
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '', allowed = ORIGINS.has(origin) ? origin : '', { pathname } = new URL(request.url);
    if (!allowed) return json({ error: 'origin' }, 403, '');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': allowed, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } });
    const use: Use | undefined = pathname === '/interpretar' ? 'bots' : pathname === '/asistente' ? 'asistente' : undefined;
    if (request.method !== 'POST' || !use) return json({ error: 'not-found' }, 404, allowed);
    const text = await request.text();
    if (text.length > 16000) return json({ error: 'size' }, 413, allowed);
    let body: any; try { body = JSON.parse(text); } catch { return json({ error: 'json' }, 400, allowed); }

    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    if (!(await env.PER_MINUTE.limit({ key: `${use}:${ip}` })).success) return json({ error: 'busy' }, 429, allowed);
    const quota = env.QUOTA.get(env.QUOTA.idFromName('quota'));

    /** Runs `work` inside the budget. `work` adds up what it really costs. */
    async function within(hold: number, work: (cost: (answer: any, otherwise: number) => any) => Promise<Response>) {
      const ticket = await quota.take(use!, ip, hold);
      if (!ticket) return json({ error: 'quota' }, 429, allowed);
      let real = 0;
      try { return await work((answer, otherwise) => { real += Number(answer?.usage?.neurons) || otherwise; return answer; }); }
      // Without details: the error could repeat part of the message.
      // 4006: the free AI of the whole account is used up, so the pages should wait longer before asking again.
      catch (e) { return spentAll(e) ? json({ error: 'quota' }, 429, allowed) : json({ error: 'ai' }, 503, allowed); }
      finally { await quota.settle(use!, ticket, real - hold); }
    }

    if (use === 'bots') {
      const said = clean(body?.text, 300), slug = clean(body?.slug, 40);
      if (!said || !Object.hasOwn(sheets, slug)) return json({ error: 'text' }, 400, allowed);
      const { ids, body: ask } = question(slug, said, clean(body?.before, 200));
      return within(HOLD.interpret, async cost => {
        const answer = await env.AI.run(DECIDER, ask);
        cost(answer, (answer?.usage?.input_tokens ?? 1800) * NEURONS);
        return json(read(ids, answer), 200, allowed);
      });
    }

    const turns = conversation(body?.messages), lang: Lang = body?.lang === 'en' ? 'en' : 'es';
    if (!turns) return json({ error: 'text' }, 400, allowed);
    if (body?.summary === true) return within(HOLD.summary, async cost => {
      const summary = await soonest(async () => parseSummary(cost(await env.AI.run(WRITER, summaryPrompt(turns, lang)), HOLD.summary), turns));
      return summary ? json({ summary }, 200, allowed) : json({ error: 'ai' }, 503, allowed);
    });
    if (turns.at(-1)!.role !== 'user') return json({ error: 'text' }, 400, allowed);
    return within(HOLD.answer, async cost => {
      const [query] = cost(await env.AI.run(EMBEDDER, { text: [search(turns)] }), .1).data as number[][], size = Math.hypot(...query);
      const found = nearest(query.map(n => n / size), vectors).map(f => f.card);
      const ask = (extra = '') => soonest(async () => parse(cost(await env.AI.run(WRITER, prompt(turns, found, lang, extra)), HOLD.answer / 2)));
      let reply = await ask();
      if (!reply) return json({ error: 'ai' }, 503, allowed);
      let wrong = invented(reply, turns, found);
      if (wrong.length) {
        // One more try, and then the sentence with the figure is left out.
        const again = await ask('Tu respuesta anterior tenía precios, plazos o datos que no están en la INFORMACIÓN. Responde de nuevo sin ellos.');
        if (again) { reply = again; wrong = invented(again, turns, found); }
        if (wrong.length) reply = cut(reply, wrong, lang);
      }
      return json(reply, 200, allowed);
    });
  },
} satisfies ExportedHandler<Env>;
