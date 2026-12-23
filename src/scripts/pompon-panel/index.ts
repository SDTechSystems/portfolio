// Panel of the sample store: menu, undo, publish and the live preview (the store itself, drawing the draft).
import { $, $$, box, fill, node, notice } from '../demo-core';
import { onOtherTab } from '../sample-db';
import { resetAll } from '../pompon-db';
import { initSampleDialogs } from '../sample-ui';
import { canUndo, cleanPhotos, discard, onChange, pending, problems, publish, reload, undo } from './state';
import { bannerEditor, bannerList, blockEditor, lookEditor, orderList, pageEditor, pageList, productEditor, productList, summary, type Nav, type Screen, type Target } from './views';
const main = $('#pn-main'), frame = $<HTMLIFrameElement>('#pn-frame'), stage = $('#pn-stage'), side = $('#pn-preview');
let target: Target = {};
const nav: Nav = { go: hash => { if (location.hash === hash) draw(); else location.hash = hash; }, redraw: focus => { draw(false); if (focus) $(focus, main)?.focus(); } };
function route(): { screen: Screen; section: string; back: [string, string] | null } {
  const [section, a, b] = location.hash.slice(1).split('/').map(s => { try { return decodeURIComponent(s); } catch { return ''; } });
  const lists: Record<string, () => Screen> = { productos: () => productList(nav), banners: () => bannerList(nav), paginas: () => pageList(nav), pedidos: () => orderList(nav), apariencia: () => lookEditor(nav), resumen: () => summary(nav) };
  const item = !a ? null : section === 'productos' ? productEditor(nav, a) : section === 'banners' ? bannerEditor(nav, a) : section !== 'paginas' ? null : b ? blockEditor(nav, a, b) : pageEditor(nav, a);
  if (item) return { screen: item, section, back: b ? [`#paginas/${encodeURIComponent(a)}`, 'Volver a la página'] : [`#${section}`, { productos: 'Productos', banners: 'Banners', paginas: 'Páginas' }[section]!] };
  const name = Object.hasOwn(lists, section) ? section : 'resumen';
  return { screen: lists[name](), section: name, back: null };
}
function draw(focus = true) {
  const { screen, section, back } = route(), title = node('h1', screen.title); title.tabIndex = -1;
  const a = node('a', back ? `← ${back[1]}` : '', 'pn-back'); if (back) a.href = back[0];
  fill(main, back && a, title, ...screen.nodes);
  $$('#pn-nav a').forEach(x => { if (x.getAttribute('href') === `#${section}`) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  if (focus) { scrollTo(0, 0); title.focus({ preventScroll: true }); }
  if (JSON.stringify(target) !== JSON.stringify(screen.preview)) { target = screen.preview; show(); }
  status();
}
function status() {
  const n = pending().length;
  $('#pn-status').textContent = n ? (n === 1 ? '1 cambio sin publicar' : `${n} cambios sin publicar`) : 'Todo está publicado';
  $('#pn-status').classList.toggle('is-pending', n > 0);
  $<HTMLButtonElement>('#pn-undo').disabled = !canUndo(); $<HTMLButtonElement>('#pn-publish').disabled = !n;
}

// ---- Preview
let width = 390;
const show = () => (frame.contentWindow as any)?.ppPreview?.(target);
function fit() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  const scale = Math.min(1, w / width);
  frame.style.width = `${width}px`; frame.style.height = `${Math.round(h / scale)}px`; frame.style.transform = `scale(${scale})`; frame.style.left = `${Math.max(0, (w - width * scale) / 2)}px`;
}
new ResizeObserver(fit).observe(stage);
frame.addEventListener('load', show);
$$('[data-width]').forEach(b => b.addEventListener('click', () => { width = Number(b.dataset.width); $$('[data-width]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); fit(); show(); }));
/** On phones the preview opens over the panel. */
function peek(open: boolean) {
  side.classList.toggle('is-open', open); $$('.pn-top,.pn-side,#pn-main').forEach(e => { e.inert = open; });
  $('#pn-peek').setAttribute('aria-expanded', String(open)); fit(); show(); (open ? $('#pn-peek-close') : $('#pn-peek')).focus();
}
$('#pn-peek').addEventListener('click', () => peek(true)); $('#pn-peek-close').addEventListener('click', () => peek(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('is-open')) peek(false); });
matchMedia('(min-width:1100px)').addEventListener('change', e => { if (e.matches && side.classList.contains('is-open')) peek(false); });

// ---- Publish, undo and reset
const dialog = $<HTMLDialogElement>('#pn-dialog');
$('#pn-publish').addEventListener('click', () => {
  const stop = problems(), list = pending();
  $('#pn-dialog-t').textContent = stop.length ? 'Falta algo antes de publicar' : 'Publicar los cambios';
  fill($('#pn-dialog-list'), ...(stop.length ? stop.map(p => { const a = node('a', p.text, 'pn-name'); a.href = p.href; a.addEventListener('click', () => dialog.close()); return box('li', '', a); }) : list.map(t => node('li', t))));
  $('#pn-confirm').hidden = stop.length > 0; dialog.showModal();
});
$('#pn-confirm').addEventListener('click', () => { const ok = publish(); dialog.close(); if (ok) { draw(false); notice('Publicado. Tu tienda ya muestra los cambios.'); $('#pn-store').focus(); } });
$('#pn-discard').addEventListener('click', () => { discard(); dialog.close(); draw(false); notice('Volvimos a lo publicado. Puedes deshacerlo.'); });
$('#pn-undo').addEventListener('click', () => { undo(); draw(false); const b = $<HTMLButtonElement>('#pn-undo'); if (b.disabled) $('h1', main).focus(); notice('Deshecho.'); });
const reset = $<HTMLDialogElement>('#pn-reset');
$('#pn-reset-open').addEventListener('click', () => reset.showModal());
$('#pn-reset-yes').addEventListener('click', () => { resetAll(); reload(); reset.close(); location.hash = '#resumen'; draw(false); show(); notice('La tienda volvió a los datos de ejemplo.'); });
onChange(status);
addEventListener('hashchange', () => draw());
/** Another tab sold something or edited the draft: redraw, unless someone is typing here. */
onOtherTab(() => { reload(); if (!main.contains(document.activeElement) || !document.activeElement!.matches('input,textarea,select')) draw(false); else status(); });
initSampleDialogs(); cleanPhotos(); draw(false); fit();
