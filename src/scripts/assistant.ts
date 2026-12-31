// Conversation of the SD Tech Systems assistant. The AI answers through the service in worker/; without it, the answers
// of src/data/chatbots/sdtech.ts are used. The conversation lives in this tab, so that it goes on when the visitor opens
// another page, and it is erased when the tab is closed or with "start over".
import { assistantCopy, places, ready } from '../data/chatbots/sdtech';
import { focusChat } from './chatbot/early';
import { typeIn } from './type-in';
import { answer, summarize, type Reply, type Said, type Summary } from './chatbot/service';

type Lang = 'es' | 'en';
type Turn = Said & { options?: string[]; link?: string };
const KEY = 'sd-asistente', MOST = 1500;
const flat = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** The answer without AI. */
export function prepared(text: string, lang: Lang): Reply {
  const found = ready.find(r => r.when.test(flat(text).replace(/^[^a-z0-9]+/, '')));
  return found ? { text: found[lang], options: found.options?.[lang] ?? [], link: found.link ?? '', close: found.close ?? 'no' } : { text: assistantCopy[lang].unknown, options: [], link: '', close: 'duda' };
}
/** The message for WhatsApp: the summary and what the visitor wrote, in their words. */
export function handover(turns: Said[], lang: Lang, summary?: Summary) {
  const m = assistantCopy[lang].message, list = (title: string, items: string[]) => items.length ? `\n\n*${title}*\n${items.map(i => `• ${i}`).join('\n')}` : '';
  const top = m.hi + (summary?.business ? `\n\n*${m.business}:* ${summary.business}` : '') + (summary?.need ? `\n\n*${m.need}:* ${summary.need}` : '') + (summary ? list(m.details, summary.details) + list(m.open, summary.open) : '');
  // WhatsApp links have a limit: if everything does not fit, the oldest messages are left out.
  const said = turns.filter(t => t.role === 'user').map(t => t.text.length > 260 ? `${t.text.slice(0, 258)}…` : t.text), fits = (n: number) => (top + list(m.said, said.slice(n))).length <= MOST;
  let from = 0; while (from < said.length - 1 && !fits(from)) from++;
  return top + list(m.said, said.slice(from));
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms: number) => new Promise(done => setTimeout(done, calm.matches ? 0 : Math.max(0, ms)));
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

export function startAssistant(box: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => box.querySelector<T>(s)!;
  const { lang, base, phone } = box.dataset as { lang: Lang; base: string; phone: string }, c = assistantCopy[lang], withAi = box.dataset.writer === 'on';
  const log = $('[data-sa-log]'), form = $<HTMLFormElement>('form'), input = $<HTMLInputElement>('input');
  let turns: Turn[] = [], round = 0, queue = Promise.resolve(), told = false;
  const down = () => { log.scrollTop = log.scrollHeight; };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ lang, turns: turns.slice(-40) })); } catch { /* Private windows: it only lives in this page. */ } };

  function options(list: string[] = []) {
    if (!list.length) return;
    const row = el('div', 'cb-options');
    list.forEach((o, i) => { const b = el('button', '', o); b.type = 'button'; b.style.setProperty('--i', String(i)); b.addEventListener('click', () => { focusChat(box); send(o); }); row.append(b); });
    log.append(row);
  }
  function bubble(t: Turn) {
    const mine = t.role === 'user', b = el('div', `cb-msg ${mine ? 'cb-me' : 'cb-bot'}`);
    b.append(el('span', 'cb-sr', mine ? c.you : c.me));
    if (mine) b.append(el('p', '', t.text)); else { const p = el('div', 'cb-text'); p.append(...t.text.split('\n').filter(Boolean).map(l => el('p', '', l))); b.append(p); }
    const place = t.link && Object.hasOwn(places, t.link) ? places[t.link] : undefined;
    if (place) { const row = el('div', 'cb-actions'), a = el('a', '', place.label[lang]); a.href = base + place.href.replace('{l}', lang); row.append(a); b.append(row); }
    log.append(b);
    return b;
  }
  const clean = () => log.querySelectorAll('.cb-options').forEach(o => o.remove());

  /** Shows the message for Juan. The visitor reads it, changes it and sends it from WhatsApp. */
  async function hand() {
    const now = round, seen = turns.length;
    log.querySelector('.sa-sum')?.remove();
    const card = el('section', 'sa-sum'), label = el('label', '', c.card), text = el('textarea'), go = el('a');
    text.id = 'sa-text'; label.htmlFor = text.id; text.value = c.wait; text.readOnly = true; text.maxLength = 3000; card.setAttribute('aria-busy', 'true');
    go.target = '_blank'; go.rel = 'noopener noreferrer'; go.setAttribute('aria-disabled', 'true');
    go.append($<HTMLTemplateElement & HTMLElement>('template').content.cloneNode(true), c.whatsapp); card.append(label, el('p', '', c.edit), text, go); log.append(card); down();
    const paint = () => { go.href = `https://wa.me/${phone}?text=${encodeURIComponent(text.value)}`; };
    text.addEventListener('input', paint);
    const summary = withAi ? await summarize(lang, turns.map(({ role, text }) => ({ role, text }))) : undefined;
    if (now !== round || !card.isConnected) return;
    text.value = handover(turns.slice(0, seen), lang, summary); text.readOnly = false; paint();
    card.removeAttribute('aria-busy'); go.removeAttribute('aria-disabled'); down();
  }

  function send(raw: string) {
    const text = raw.trim().slice(0, 500); if (!text) return;
    const now = round;
    clean(); bubble({ role: 'user', text }); down();
    // One answer at a time, in the order of the questions.
    queue = queue.then(async () => {
      if (now !== round) return;
      turns.push({ role: 'user', text }); save();
      const dots = el('div', 'cb-msg cb-bot cb-dots'), start = Date.now(); dots.append(el('span', 'cb-sr', c.writing), ...[0, 0, 0].map(() => el('i'))); log.append(dots); down();
      const ai = withAi ? await answer(lang, turns.map(({ role, text }) => ({ role, text }))) : undefined; if (now !== round) return;
      const reply = ai ?? prepared(text, lang);
      await wait(600 - (Date.now() - start)); dots.remove(); if (now !== round) return;
      if (withAi && !ai && !told) { told = true; log.append(el('p', 'sa-off', c.offline)); }
      const turn: Turn = { role: 'assistant', text: reply.text, options: reply.options, link: reply.link }; turns.push(turn); save();
      clean(); const said = bubble(turn); down(); await typeIn(said); if (now !== round) return;
      if (reply.close !== 'no') void hand(); else options(reply.options);
      down();
    });
  }
  function begin() { log.replaceChildren(); const hello = bubble({ role: 'assistant', text: c.hello }); if (!turns.length) { void typeIn(hello, { wait: 250 }); options(c.start); } }
  function restart() { round++; turns = []; told = false; queue = Promise.resolve(); try { sessionStorage.removeItem(KEY); } catch { /* Nothing was kept. */ } begin(); input.value = ''; }

  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); input.value = ''; });
  $('[data-sa-restart]').addEventListener('click', () => { restart(); focusChat(box); });
  $('[data-sa-person]').addEventListener('click', () => {
    if (turns.some(t => t.role === 'user')) { clean(); void hand(); return; }
    bubble({ role: 'assistant', text: c.empty }); down(); input.focus();
  });
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    if (kept?.lang === lang && Array.isArray(kept.turns)) turns = kept.turns.filter((t: Turn) => typeof t?.text === 'string' && (t.role === 'user' || t.role === 'assistant'));
  } catch { /* It starts empty. */ }
  // A question left without an answer when the page changed is not sent again.
  if (turns.at(-1)?.role === 'user') turns.pop();
  begin(); turns.forEach(bubble); if (turns.length) options(turns.at(-1)!.options); down();
  return { ask: send };
}
