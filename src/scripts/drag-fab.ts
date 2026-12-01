// Floating WhatsApp buttons ([data-drag-fab]) can be dragged out of the way with a finger or the mouse.
// A tap still opens the link; a drag of more than a few pixels moves the button instead, and on release
// it settles against the nearest side. The spot is remembered in this browser for the next pages.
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

function setup(fab: HTMLElement) {
  fab.draggable = false;
  const place = (left: number, top: number) => {
    const { width, height } = fab.getBoundingClientRect();
    fab.style.left = `${clamp(left, MARGIN, innerWidth - width - MARGIN)}px`;
    fab.style.top = `${clamp(top, MARGIN, innerHeight - height - MARGIN)}px`;
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  };

  // Keeps the button off the accessibility launcher when both end up on the same side.
  const avoidLauncher = (left: number, top: number) => {
    const launcher = document.querySelector<HTMLElement>('.accessibility-launcher');
    if (!launcher) return top;
    const a = launcher.getBoundingClientRect();
    const { width, height } = fab.getBoundingClientRect();
    const overlaps = left < a.right && left + width > a.left && top < a.bottom && top + height > a.top;
    return overlaps ? a.top - height - 10 : top;
  };

  const settle = (saved: Saved) => {
    const { width, height } = fab.getBoundingClientRect();
    const left = saved.side === 'left' ? MARGIN : innerWidth - width - MARGIN;
    const top = clamp(saved.y * innerHeight, MARGIN, innerHeight - height - MARGIN);
    place(left, avoidLauncher(left, top));
  };

  const saved = read();
  if (saved) settle(saved);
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
    if (!dragging) return;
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
