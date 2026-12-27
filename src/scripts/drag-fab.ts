// Floating WhatsApp buttons ([data-drag-fab]) can be dragged out of the way with a finger or the mouse.
// A tap still opens the link; a drag of more than a few pixels moves the button instead, and on release
// it settles against the nearest side. The spot is remembered in this browser for the next pages.
// A short hint ("Arrástrame…") shows for about two seconds after the page loads, while the mouse is over
// the button and while it is held down.
const KEY = 'sd-wa-fab';
const MARGIN = 12;
const DRAG_THRESHOLD = 6;

type Saved = { side: 'left' | 'right'; y: number };

const read = (): Saved | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    return saved && (saved.side === 'left' || saved.side === 'right') && typeof saved.y === 'number' ? saved : null;
  } catch { return null; }
};
const write = (saved: Saved) => {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode: position lasts until reload */ }
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

const HINT_TEXT = document.documentElement.lang.startsWith('en') ? 'Drag me to move me' : 'Arrástrame para moverme';
const HINT_DELAY = 900; // the button itself fades in during the first ~0.7 s
const HINT_ON_LOAD = 2200;

// The hint is for pointer users only; screen readers already get the button's own label.
function createHint(fab: HTMLElement) {
  const hint = document.createElement('span');
  hint.className = 'drag-fab-hint';
  hint.textContent = HINT_TEXT;
  hint.setAttribute('aria-hidden', 'true');
  document.body.append(hint);

  const reasons = new Set<string>();
  let frame = 0;
  let timer = 0;

  // Sits above the button (below it near the top of the screen), aligned with the side it is on.
  const follow = () => {
    const b = fab.getBoundingClientRect();
    const h = hint.getBoundingClientRect();
    const onLeft = b.left + b.width / 2 < innerWidth / 2;
    const left = onLeft ? b.left : b.right - h.width;
    const above = b.top - h.height - 10;
    hint.style.left = `${clamp(left, MARGIN, innerWidth - h.width - MARGIN)}px`;
    hint.style.top = `${above >= MARGIN ? above : b.bottom + 10}px`;
    hint.classList.toggle('is-below', above < MARGIN);
    hint.classList.toggle('is-right', !onLeft);
    frame = requestAnimationFrame(follow);
  };

  const update = () => {
    const visible = reasons.size > 0;
    hint.classList.toggle('is-visible', visible);
    if (visible && !frame) follow();
    if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
  };

  return {
    on(reason: string) { reasons.add(reason); update(); },
    off(reason: string, after = 0) {
      if (after) { clearTimeout(timer); timer = window.setTimeout(() => { reasons.delete(reason); update(); }, after); }
      else { reasons.delete(reason); update(); }
    },
  };
}

function setup(fab: HTMLElement) {
  fab.draggable = false;
  // Once the entrance animation has played (or the button is first grabbed), it is switched off for good:
  // otherwise removing the drag styles would restart it and the button would vanish for a moment on release.
  const ready = () => fab.classList.add('is-ready');
  fab.addEventListener('animationend', event => { if (!event.pseudoElement) ready(); });
  setTimeout(ready, 1500);
  const place = (left: number, top: number) => {
    const { width, height } = fab.getBoundingClientRect();
    fab.style.left = `${clamp(left, MARGIN, innerWidth - width - MARGIN)}px`;
    fab.style.top = `${clamp(top, MARGIN, innerHeight - height - MARGIN)}px`;
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  };

  // Keeps the button off the accessibility launcher and the assistant when they end up on the same side.
  const avoidLauncher = (left: number, top: number) => {
    const { width, height } = fab.getBoundingClientRect();
    const others = [...document.querySelectorAll<HTMLElement>('.accessibility-launcher,.sa-fab')].map(b => b.getBoundingClientRect()).sort((a, b) => b.top - a.top);
    for (const a of others) if (a.width && left < a.right && left + width > a.left && top < a.bottom && top + height > a.top) top = a.top - height - 10;
    return top;
  };

  const settle = (saved: Saved) => {
    const { width, height } = fab.getBoundingClientRect();
    const left = saved.side === 'left' ? MARGIN : innerWidth - width - MARGIN;
    const top = clamp(saved.y * innerHeight, MARGIN, innerHeight - height - MARGIN);
    place(left, avoidLauncher(left, top));
  };

  const saved = read();
  if (saved) settle(saved);

  const hint = createHint(fab);
  setTimeout(() => {
    hint.on('load');
    setTimeout(() => hint.off('load'), HINT_ON_LOAD);
  }, HINT_DELAY);
  fab.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hint.on('hover'); });
  fab.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') hint.off('hover'); });
  addEventListener('resize', () => { const s = read(); if (s) settle(s); });

  let start: { x: number; y: number; left: number; top: number; id: number } | null = null;
  let dragging = false;
  let justDragged = false;

  fab.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    // Stops the browser's own link drag and text selection with a mouse; a plain click still fires.
    if (event.pointerType === 'mouse') event.preventDefault();
    const rect = fab.getBoundingClientRect();
    start = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, id: event.pointerId };
    dragging = false;
    ready();
    hint.on('press');
  });

  // Move and release are heard on the whole window: a quick mouse flick leaves the button before the drag starts.
  addEventListener('pointermove', event => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (!dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      dragging = true;
      fab.setPointerCapture(event.pointerId);
      fab.classList.remove('is-settling');
      fab.classList.add('is-dragging');
    }
    event.preventDefault();
    place(start.left + dx, start.top + dy);
  });

  const end = (event: PointerEvent) => {
    if (!start || event.pointerId !== start.id) return;
    start = null;
    // Stays a moment after release so a quick press can still be read.
    hint.off('press', 700);
    if (!dragging) return;
    // The button slides away from the pointer when it settles, so no "leave" event may follow.
    hint.off('hover');
    dragging = false;
    justDragged = true;
    fab.classList.remove('is-dragging');
    if (fab.hasPointerCapture(event.pointerId)) fab.releasePointerCapture(event.pointerId);
    const rect = fab.getBoundingClientRect();
    const next: Saved = { side: rect.left + rect.width / 2 < innerWidth / 2 ? 'left' : 'right', y: rect.top / innerHeight };
    fab.classList.add('is-settling');
    settle(next);
    write({ side: next.side, y: parseFloat(fab.style.top) / innerHeight });
    // The click that follows a drag must not open WhatsApp.
    setTimeout(() => { justDragged = false; }, 0);
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);

  fab.addEventListener('click', event => {
    if (justDragged) { event.preventDefault(); event.stopImmediatePropagation(); justDragged = false; }
  }, true);
  // Links are natively draggable on desktop; that would fight the custom drag.
  fab.addEventListener('dragstart', event => event.preventDefault());
}

document.querySelectorAll<HTMLElement>('[data-drag-fab]').forEach(setup);
