// Types a sample conversation (ChatTalk.astro) as if somebody were writing it.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => reduced.matches || document.documentElement.hasAttribute('data-motion');

/** Resolves after `ms`, not counting the time paused. Rejects when the conversation is stopped. */
export type Clock = { wait: (ms: number) => Promise<void> };
export const stopped = Symbol('stopped');
export function clock(state: { run: number; paused: () => boolean }): Clock {
  const run = state.run;
  return { wait: ms => new Promise((done, fail) => {
    let left = ms, last = performance.now();
    const tick = () => {
      if (state.run !== run) { fail(stopped); return; }
      const now = performance.now(); if (!state.paused()) left -= now - last; last = now;
      if (left <= 0) done(); else setTimeout(tick, Math.min(60, Math.max(left, 16)));
    };
    tick();
  }) };
}
/** Shows the whole conversation, without moving. */
export function whole(talk: HTMLElement) {
  talk.querySelectorAll<HTMLElement>('[data-ask],[data-reply]').forEach(m => { m.hidden = false; });
  talk.querySelector('[data-typing]')!.textContent = ''; talk.querySelector('.cb-dots')?.remove();
}
export async function play(talk: HTMLElement, { wait }: Clock) {
  const log = talk.querySelector<HTMLElement>('[data-log]')!, box = talk.querySelector<HTMLElement>('[data-typing]')!, send = talk.querySelector<HTMLElement>('.ct-send')!;
  const asks = [...talk.querySelectorAll<HTMLElement>('[data-ask]')], replies = [...talk.querySelectorAll<HTMLElement>('[data-reply]')];
  log.querySelector('.cb-dots')?.remove(); box.textContent = '';
  [...asks, ...replies].forEach(m => { m.hidden = true; });
  await wait(700);
  for (const [i, ask] of asks.entries()) {
    for (const letter of ask.textContent!.trim()) { box.textContent += letter; await wait(letter === ' ' ? 55 : 34); }
    await wait(260); send.classList.add('is-sending'); await wait(140); send.classList.remove('is-sending');
    box.textContent = ''; ask.hidden = false;
    await wait(380);
    const dots = document.createElement('div'); dots.className = 'cb-msg cb-bot cb-dots'; dots.append(...[0, 1, 2].map(() => document.createElement('i'))); log.append(dots);
    await wait(950); dots.remove(); replies[i].hidden = false;
    await wait(Math.min(5200, 1400 + replies[i].textContent!.length * 16));
  }
}
