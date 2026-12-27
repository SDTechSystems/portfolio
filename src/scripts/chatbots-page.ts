// Movement of /es/chatbots/: the conversations of the top, the chats to try, the comparison and the calculator.
import { calm, clock, play, stopped, whole } from './chat-talk';
import { holdForm } from './chatbot/early';

const $ = <T extends HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const all = <T extends HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
const pressed = (list: HTMLElement[], on: (b: HTMLElement) => boolean) => list.forEach(b => b.setAttribute('aria-pressed', String(on(b))));
/** Runs a CSS animation from the start. */
const again = (el: HTMLElement, cls: string) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// Top of the page.
{
  const hero = $('[data-hero]'), slides = all('[data-slide]', hero), tabs = all('[data-go]', hero), button = $('[data-pause]', hero), pauseText = button.getAttribute('aria-label')!;
  let on = 0, chosen = calm(), seen = true;
  const state = { run: 0, paused: () => chosen || !seen || document.hidden || calm() };
  const paint = () => { hero.classList.toggle('is-paused', chosen); button.setAttribute('aria-label', chosen ? button.dataset.play! : pauseText); };
  const show = async (i: number) => {
    const next = slides[i], before = slides[on]; state.run++;
    if (i !== on) {
      slides.forEach(s => { s.classList.toggle('is-under', s === before); s.classList.toggle('is-on', s === next); s.classList.remove('is-opening'); });
      const box = hero.getBoundingClientRect(), phone = $('[data-talk]', next).getBoundingClientRect();
      next.style.setProperty('--x', `${phone.left + phone.width / 2 - box.left}px`); next.style.setProperty('--y', `${phone.top + phone.height / 2 - box.top}px`);
      again(next, 'is-opening'); on = i;
    }
    slides.forEach(s => { s.inert = s !== next; }); pressed(tabs, b => b.dataset.go === next.dataset.slide);
    if (calm()) { whole($('[data-talk]', next)); return; }
    try {
      const time = clock(state); await play($('[data-talk]', next), time); await time.wait(2600); show((i + 1) % slides.length);
    } catch (e) { if (e !== stopped) throw e; }
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => { chosen = false; paint(); show(i); }));
  button.addEventListener('click', () => { chosen = !chosen; paint(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .15 }).observe(hero);
  $('[data-tabs]', hero).hidden = false; button.hidden = calm(); paint(); show(0);
}

// Chats to try.
{
  type Shop = { name: string; vars: string; upper: boolean; ideas: [string, string][]; see: string };
  const shops: Record<string, Shop> = JSON.parse($('#cp-data').textContent!), box = $('[data-try]'), coat = $('[data-coat]', box), wait = $('[data-wait]', box), loading = wait.textContent!;
  const buttons = all('[data-shop]', box), ideas = $('[data-ideas]', box), see = $<HTMLAnchorElement>('[data-see]', box), order = $<HTMLDialogElement>('[data-order-box]');
  const blank = $('[data-chat]', box).cloneNode(true) as HTMLElement, english = document.documentElement.lang === 'en';
  let turn = 0, now = '';
  async function open(slug: string, from?: HTMLElement) {
    if (slug === now) return;
    const shop = shops[slug], mine = ++turn, base = blank.dataset.base!, page = `${base}muestras/${slug}/`; now = slug;
    if (from && !calm()) {
      // The old colour stays behind while the new one opens from the logo.
      const area = box.getBoundingClientRect(), at = from.getBoundingClientRect();
      box.style.backgroundColor = getComputedStyle(coat).backgroundColor;
      coat.style.setProperty('--x', `${at.left + 32 - area.left}px`); coat.style.setProperty('--y', `${at.top + at.height / 2 - area.top}px`);
      again(coat, 'is-opening');
    }
    const kept = from && !calm() ? box.style.backgroundColor : ''; box.setAttribute('style', shop.vars); box.style.backgroundColor = kept;
    pressed(buttons, b => b.dataset.shop === slug);
    // A new window for each business, so nothing of the last conversation stays.
    const chat = blank.cloneNode(true) as HTMLElement;
    const release = holdForm($<HTMLFormElement>('form', chat));
    chat.dataset.slug = slug; chat.classList.toggle('is-upper', shop.upper);
    $<HTMLImageElement>('.cb-logo img', chat).src = `${base}marcas/${slug}/logo-simbolo.svg`; $('h2', chat).textContent = shop.name;
    const ask = $<HTMLAnchorElement>('.cb-note a', chat), link = new URL(ask.href), text = link.searchParams.get('text')!;
    ask.href = `${link.origin}${link.pathname}?text=${encodeURIComponent(text.replace(shops[blank.dataset.slug!].name, shop.name))}`;
    $('[data-chat]', box).replaceWith(chat);
    see.href = page; see.textContent = shop.see; ideas.replaceChildren(); wait.textContent = loading;
    try {
      const { startChat } = await import('./chatbot/widget'); if (mine !== turn) return;
      const { send } = await startChat(chat, {
        order: said => { $('[data-order-text]', order).textContent = said; order.showModal(); },
        follow: ({ href }) => { location.href = new URL(href, new URL(page, location.href)).href; },
      });
      if (mine !== turn) return;
      wait.textContent = ''; release();
      ideas.replaceChildren(...shop.ideas.map(([es, en]) => {
        const b = document.createElement('button'); b.type = 'button'; b.lang = 'es'; b.textContent = es;
        if (english) { const s = document.createElement('small'); s.lang = 'en'; s.textContent = en; b.append(s); }
        b.addEventListener('click', () => { send(es); if (matchMedia('(max-width:960px)').matches) chat.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); });
        return b;
      }));
    } catch { if (mine === turn) { wait.textContent = wait.dataset.failed!; now = ''; } }
  }
  coat.addEventListener('animationend', () => { box.style.backgroundColor = ''; });
  buttons.forEach(b => b.addEventListener('click', () => open(b.dataset.shop!, b)));
  $('[data-order-close]', order).addEventListener('click', () => order.close());
  order.addEventListener('click', e => { if (e.target === order) order.close(); });
  // The bots are downloaded when the visitor gets near.
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); if (!now) open(blank.dataset.slug!); } }, { rootMargin: '500px' });
  near.observe(box);
}

// The same question for the three ways: the answers are written at the same time.
{
  const box = $('[data-ways]'), buttons = all('[data-ask-all]', box), answers = all('[data-answers]', box);
  let run = 0;
  const ask = (i: number) => {
    const mine = ++run; pressed(buttons, b => Number(b.dataset.askAll) === i);
    answers.forEach(p => {
      const text = (JSON.parse(p.dataset.answers!) as string[])[i];
      if (calm()) { p.textContent = text; return; }
      const start = performance.now();
      const write = (t: number) => { if (mine !== run) return; const n = Math.max(1, Math.floor((t - start) / 14)); p.textContent = text.slice(0, n); if (n < text.length) requestAnimationFrame(write); };
      requestAnimationFrame(write);
    });
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => ask(i)));
}

// How it works: each step appears when it arrives and the thread follows the scroll.
{
  const list = $('[data-steps]'), steps = [...list.children] as HTMLElement[];
  if (calm()) steps.forEach(s => s.classList.add('is-in'));
  else {
    list.classList.add('is-live');
    const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); } }), { threshold: .35, rootMargin: '0px 0px -12% 0px' });
    steps.forEach(s => seen.observe(s));
    let asked = false;
    const move = () => { asked = false; const r = list.getBoundingClientRect(); list.style.setProperty('--p', String(Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / r.height)))); };
    addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(move); } }, { passive: true }); addEventListener('resize', move); move();
  }
}

// The free AI of a day: one mark for each person.
{
  const box = $('[data-limit]'), range = $<HTMLInputElement>('input', box), marks = [...$('[data-crowd]', box).children], reach = Number(box.dataset.reach), t = JSON.parse(box.dataset.text!);
  const paint = () => {
    const n = Number(range.value), said = t.people.replace('{n}', String(n)); marks.forEach((m, i) => m.classList.toggle('is-on', i < n));
    $('[data-people]', box).textContent = said; range.setAttribute('aria-valuetext', said);
    $('[data-limit-say]', box).textContent = n <= reach ? t.in : t.over.replace('{a}', String(reach)).replace('{b}', String(n - reach));
  };
  range.addEventListener('input', paint); paint();
}

// Calculator.
{
  const box = $('[data-cost]'), form = $<HTMLFormElement>('[data-controls]', box), r = JSON.parse(box.dataset.rates!), t = JSON.parse(box.dataset.text!);
  const range = $<HTMLInputElement>('#cp-chats', box), site = $<HTMLInputElement>('[value=site]', form), app = $<HTMLInputElement>('[value=app]', form), language = document.documentElement.lang === 'en' ? 'en-US' : 'es-CO';
  const whole = (n: number) => n.toLocaleString(language), dollars = (n: number) => n < 1 ? n.toLocaleString(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n < 10 ? n.toLocaleString(language, { maximumFractionDigits: 1 }) : whole(Math.round(n));
  const between = ([a, b]: number[]) => t.between.replace('{a}', dollars(a)).replace('{b}', dollars(b));
  const paint = () => {
    const way = new FormData(form).get('way') as string, chats = Number(range.value), messages = chats * r.repliesPerChat;
    // Meta's assistant only answers in WhatsApp.
    site.disabled = way === 'meta'; if (way === 'meta') app.checked = true; $('[data-meta-only]', box).hidden = way !== 'meta';
    $('[data-chats]', box).textContent = t.chats.replace('{n}', whole(chats)); range.setAttribute('aria-valuetext', t.chats.replace('{n}', whole(chats)));
    $('[data-setup]', box).textContent = t.setup[way] + (app.checked && (way === 'prepared' || way === 'basic') ? `, ${t.plusWa}` : ''); $('[data-care]', box).textContent = t.care[way];
    $('[data-ai-to]', box).textContent = t.aiTo[way];
    $('[data-ai]', box).textContent = way === 'prepared' ? t.none : way === 'basic' ? t.quota.replace('{n}', whole(Math.ceil(messages / 30))) : between(way === 'meta' ? r.metaMessage.map((m: number) => m * messages) : r.models.map(([i, o]: number[]) => messages * (r.read * i + r.written * o) / 1e6));
    $('[data-wa]', box).textContent = way === 'meta' ? t.included : site.checked ? t.notUsed : messages <= r.freeMessages ? t.free.replace('{n}', whole(messages)) : t.over.replace('{n}', whole(messages - r.freeMessages));
  };
  form.addEventListener('input', paint); form.addEventListener('submit', e => e.preventDefault()); paint();
}
