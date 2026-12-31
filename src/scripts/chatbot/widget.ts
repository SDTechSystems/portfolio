// The chat window. When the words of a message are not enough to know what it is about, an AI service tells the topic
// (service.ts); the answers are always the prepared ones. Nothing is stored.
import { createBot, type Answer, type Bot } from './engine';
import { businesses } from './businesses';
import { focusChat } from './early';
import { interpret } from './service';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms: number) => new Promise(done => setTimeout(done, calm.matches ? 0 : ms));
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node;
};

type Hooks = {
  /** Shows the message a person of the business would receive. */
  order?: (text: string) => void;
  /** Opens a link of an answer, when the page is not the one of the business. */
  follow?: (link: NonNullable<Answer['link']>) => void;
};
/** Starts the chat inside `dialog`, which has data-slug and data-base. Returns how to ask something from outside. */
export async function startChat(dialog: HTMLElement, hooks: Hooks = {}) {
  const $ = <T extends HTMLElement>(s: string) => dialog.querySelector<T>(s)!;
  const log = $('[data-cb-log]'), form = $<HTMLFormElement>('form'), input = $<HTMLInputElement>('input'), { slug, base } = dialog.dataset as { slug: string; base: string };
  const bot: Bot = createBot(await businesses[slug]());
  let turn = Promise.resolve(), round = 0, before = '';
  const down = () => { log.scrollTop = log.scrollHeight; };

  function follow(link: NonNullable<Answer['link']>) {
    if (hooks.follow) { hooks.follow(link); return; }
    if (dialog instanceof HTMLDialogElement && dialog.matches(':modal')) dialog.close();
    const own = link.page && document.querySelector<HTMLAnchorElement>(`a[data-page="${CSS.escape(link.page)}"]`);
    if (own) { own.click(); if (link.href === '?') document.querySelector('#tienda')?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); return; }
    if (!link.href.startsWith('#')) { location.href = link.href; return; }
    document.querySelector(link.href)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  }
  /** Plain text, with "• name: price" lines drawn as a list. */
  function write(text: string) {
    const box = el('div', 'cb-text');
    let list: HTMLUListElement | null = null;
    for (const line of text.split('\n')) {
      if (!line.startsWith('• ')) { list = null; if (line) box.append(el('p', '', line)); continue; }
      if (!list) { list = el('ul'); box.append(list); }
      const [, name, rest] = line.slice(2).match(/^(.*?): (.*)$/) ?? ['', line.slice(2), ''], item = el('li');
      item.append(el('span', '', name + (rest ? ':' : '')), ...(rest ? [' ', el('b', '', rest)] : [])); list.append(item);
    }
    return box;
  }
  function options(list: string[] = []) {
    if (!list.length) return;
    const row = el('div', 'cb-options');
    list.forEach((o, i) => { const b = el('button', '', o); b.type = 'button'; b.style.setProperty('--i', String(i)); b.addEventListener('click', () => { focusChat(dialog); send(o, true); }); row.append(b); });
    log.append(row);
  }
  function show(answer: Answer) {
    const bubble = el('div', 'cb-msg cb-bot');
    bubble.append(el('span', 'cb-sr', 'Asistente: '));
    if (answer.photo) {
      const img = el('img'); img.alt = answer.photo.alt; img.width = 640; img.height = 400; img.decoding = 'async';
      img.src = answer.photo.src.startsWith('data:') ? answer.photo.src : base + answer.photo.src; img.addEventListener('error', () => img.remove()); bubble.append(img);
    }
    bubble.append(write(answer.text));
    if (answer.link || answer.person) {
      const row = el('div', 'cb-actions');
      if (answer.person) { const b = el('button', 'cb-main', 'Escribirle al equipo'); b.type = 'button'; b.addEventListener('click', () => (hooks.order ?? (window as any).sdOrder)(answer.person)); row.append(b); }
      if (answer.link) { const b = el('button', '', answer.link.label); b.type = 'button'; const link = answer.link; b.addEventListener('click', () => follow(link)); row.append(b); }
      bubble.append(row);
    }
    log.append(bubble); options(answer.options); down();
  }
  /** `offered`: it is one of the buttons, so there is nothing to interpret. */
  function send(text: string, offered = false) {
    const said = text.trim().slice(0, 300); if (!said) return;
    log.querySelectorAll('.cb-options').forEach(o => o.remove());
    const mine = el('div', 'cb-msg cb-me'); mine.append(el('span', 'cb-sr', 'Tú: '), el('p', '', said)); log.append(mine); down();
    // One answer at a time, in the order of the questions, even if they come quickly.
    const now = round;
    turn = turn.then(async () => {
      if (now !== round) return;
      const dots = el('div', 'cb-msg cb-bot cb-dots'), start = Date.now(); dots.setAttribute('aria-hidden', 'true'); dots.append(el('i'), el('i'), el('i'));
      log.append(dots); down();
      const hint = offered || bot.plain(said) ? undefined : await interpret(slug, said, before);
      if (now !== round) return;
      const answer = bot.reply(said, hint); before = said;
      await wait(420 + Math.min(answer.text.length * 3, 620) - (Date.now() - start));
      dots.remove(); if (now !== round) return;
      log.querySelectorAll('.cb-options').forEach(o => o.remove());
      show(answer);
    });
  }
  function restart() { round++; before = ''; bot.restart(); log.replaceChildren(); show(bot.hello()); }

  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); input.value = ''; });
  $('[data-cb-restart]').addEventListener('click', () => { restart(); input.value = ''; focusChat(dialog); });
  restart();
  return { send };
}
