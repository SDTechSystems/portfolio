// Types a text that is already in the page, letter by letter. The text is never taken out or changed: what is still to
// be typed is only painted transparent (CSS Custom Highlight API), so nothing moves, it can be searched and copied, and
// screen readers get it whole. Browsers without that API, and people who ask for less motion, see it complete.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const canType = () => 'highlights' in CSS && !reduced.matches && !document.documentElement.hasAttribute('data-motion');
let pending: Highlight | undefined;

/** `speed` is in letters per second; it takes between `least` and `most` ms, so that it is seen and nobody waits. */
export function typeIn(el: HTMLElement, { speed = 420, least = 450, most = 1100, wait = 0 } = {}): Promise<void> {
  if (!canType()) return Promise.resolve();
  const nodes: Text[] = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode as Text; if (n.data.trim() && !n.parentElement!.closest('.cb-sr,.cb-actions')) nodes.push(n); }
  if (!nodes.length) return Promise.resolve();
  if (!pending) { pending = new Highlight(); CSS.highlights.set('untyped', pending); }
  const total = nodes.reduce((sum, n) => sum + n.data.length, 0), time = Math.min(most, Math.max(least, total / speed * 1000)), last = nodes.at(-1)!;
  const rest = new Range(), letter = new Range(), caret = document.createElement('span');
  // The mark of a list item waits for its text.
  const items = [...el.querySelectorAll('li')]; items.forEach(li => li.classList.add('is-untyped'));
  rest.setStart(nodes[0], 0); rest.setEnd(last, last.data.length); pending.add(rest);
  caret.className = 'type-caret'; caret.setAttribute('aria-hidden', 'true'); el.classList.add('is-typing'); el.append(caret);
  return new Promise(done => {
    const start = performance.now() + wait; let at = 0, before = 0;
    const end = () => { pending!.delete(rest); caret.remove(); items.forEach(li => li.classList.remove('is-untyped')); el.classList.remove('is-typing'); done(); };
    const step = (now: number) => {
      const typed = Math.floor(total * Math.max(0, now - start) / time);
      if (typed >= total || !el.isConnected) { end(); return; }
      while (typed - before >= nodes[at].data.length) before += nodes[at++].data.length;
      const node = nodes[at], n = typed - before;
      rest.setStart(node, n); node.parentElement!.closest('li')?.classList.remove('is-untyped');
      letter.setStart(node, n); letter.setEnd(node, n + 1);
      const spot = letter.getClientRects()[0], box = el.getBoundingClientRect();
      if (spot) caret.style.cssText = `transform:translate(${spot.left - box.left - el.clientLeft}px,${spot.top - box.top - el.clientTop}px);height:${spot.height}px`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
