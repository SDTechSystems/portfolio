// Sample store Pompón: draws the published content (or the draft, inside the panel) and sells it.
import { $, $$, box, button, fill, formError, node, notice, plain } from './demo-core';
import { cop, isoDay, onOtherTab } from './sample-db';
import { COUPON, FREE_FROM, HOME, SHIPPING, finalPrice, pageSlug, type Content, type Product } from '../data/samples/pompon';
import { draft, orders, photos, published, read, setUnits, sizeText, units } from './pompon-db';
import { activeBanners, logoHtml, lookStyle, mainHtml, navHtml, photoSrc, type View } from './pompon-view';
import { initSampleDialogs } from './sample-ui';
/** Scrolls this window only: scrollIntoView would also move the panel around the preview. */
const reveal = (el: Element, center = false, smooth = false) => { const b = el.getBoundingClientRect(); scrollTo({ top: scrollY + b.top - (center ? Math.max(0, (innerHeight - b.height) / 2) : 0), behavior: smooth ? 'smooth' : 'auto' }); };
type Line = { id: string; size: string; qty: number };
const root = $('#pp'), base = root.dataset.base!, params = () => new URLSearchParams(location.search);
const isDraft = params().has('borrador'), table = isDraft ? draft : published;
let content: Content = read(table), drawn = '', page = HOME, slide = 0, cat = '', query = '', coupon = false, banner: string | undefined;
const cart: Line[] = [], chosen: Record<string, string> = {};
const products = () => content.products.filter(p => p.visible);
const find = (id: string) => products().find(p => p.id === id);
const sizeOf = (p: Product | undefined, size: string) => p?.sizes.find(s => s.id === size);
const inCart = (id: string, size: string) => cart.find(l => l.id === id && l.size === size)?.qty ?? 0;
const view = (): View => ({ content, page, today: isoDay(), base, photos: id => id ? photos.all().find(p => p.id === id)?.src ?? '' : '', slide, cat, banner, live: isDraft });
const totals = () => {
  const sub = cart.reduce((n, l) => n + finalPrice(find(l.id)!) * l.qty, 0), off = coupon ? Math.round(sub * 0.1) : 0, ship = !sub || sub - off >= FREE_FROM ? 0 : SHIPPING;
  return { sub, off, ship, total: sub - off + ship };
};
const row = (k: string, v: string, total = false) => box('div', total ? 'is-total' : '', node('dt', k), node('dd', v));
const sums = () => { const t = totals(); return [row('Subtotal', cop(t.sub)), t.off > 0 && row(`Cupón ${COUPON}`, `− ${cop(t.off)}`), row('Envío', t.sub && t.ship ? cop(t.ship) : t.sub ? 'Gratis' : '$0'), row('Total', cop(t.total), true)]; };

// ---- Page
const pageFromUrl = () => { const s = params().get('pagina'); return content.pages.find(p => p.id !== HOME && (p.visible || isDraft) && pageSlug(content, p) === s)?.id ?? HOME; };
function urlOf(id: string) {
  const q = new URLSearchParams(), p = content.pages.find(x => x.id === id)!;
  if (isDraft) q.set('borrador', '1');
  if (id !== HOME) q.set('pagina', pageSlug(content, p));
  return `${location.pathname}${q.size ? `?${q}` : ''}`;
}
function renderPage() {
  if (!content.pages.some(p => p.id === page && (p.visible || isDraft))) page = HOME;
  if (cat && !products().some(p => p.cat === cat)) cat = '';
  const v = view(), look = content.look;
  root.style.cssText = lookStyle(content);
  $('#pp-strip').textContent = look.strip; $('#pp-strip').hidden = !look.stripOn || !look.strip.trim();
  $('#pp-logo').innerHTML = logoHtml(v, 58); $('#pp-foot-logo').innerHTML = logoHtml(v, 50); $('#pp-footer').textContent = look.footer;
  $('#pp-nav').innerHTML = navHtml(v); $('main').innerHTML = mainHtml(v);
  document.title = page === HOME ? 'Pompón — Ropa infantil suave como un abrazo' : `${content.pages.find(p => p.id === page)!.title} — Pompón`;
  const search = $<HTMLInputElement>('#pp-search'); if (search) search.value = query;
  document.documentElement.classList.remove('is-redrawing');
  renderShop();
}
function go(id: string, to: { cat?: string; shop?: boolean; push?: boolean } = {}) {
  page = id; cat = to.cat ?? ''; query = ''; slide = 0;
  if (to.push !== false && urlOf(page) !== location.pathname + location.search) history[isDraft ? 'replaceState' : 'pushState'](null, '', urlOf(page)); // the preview must not add steps to the panel's Back button
  renderPage();
  const target = (to.shop && $('#tienda')) || $('main'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (to.shop) reveal(target, false, !calm); else scrollTo({ top: 0 });
  const title = $('h1,h2', target); if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
}

// ---- Shop and cart
function renderShop() {
  const q = plain(query); let shown = 0;
  $$('[data-product]').forEach(card => {
    const p = find(card.dataset.product!)!, u = (s: string) => units(p.id, s);
    if (p.sizes.length === 1) chosen[p.id] = p.sizes[0].id;
    if (!sizeOf(p, chosen[p.id]) || !u(chosen[p.id])) delete chosen[p.id];
    fill($('[data-sizes]', card), ...p.sizes.map(s => {
      const b = button(s.name, () => { chosen[p.id] = s.id; renderShop(); $$<HTMLButtonElement>('[data-sizes] button', card).find(x => x.dataset.size === s.id)?.focus(); }, '');
      b.dataset.size = s.id; b.disabled = !u(s.id); b.setAttribute('aria-pressed', String(chosen[p.id] === s.id)); b.setAttribute('aria-label', u(s.id) ? sizeText(s.name) : `${sizeText(s.name)}, agotada`);
      return b;
    }));
    const size = chosen[p.id], any = p.sizes.some(s => u(s.id)), left = size ? u(size) - inCart(p.id, size) : 0, add = $<HTMLButtonElement>('[data-add]', card);
    add.disabled = !size || left < 1;
    add.textContent = !any ? 'Agotado' : !size ? 'Elige talla' : left < 1 ? 'Ya llevas las que quedan' : 'Agregar';
    $('[data-left]', card).textContent = size && left > 0 && left <= 2 ? (left === 1 ? 'Queda 1' : 'Quedan 2') : '';
    card.hidden = !((!cat || cat === p.cat) && plain(p.name + ' ' + p.text).includes(q));
    if (!card.hidden) shown++;
  });
  $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.cat === cat)));
  const none = $('#pp-none'); if (none) none.hidden = shown > 0;
}
function renderCart() {
  $('[data-cart-count]').textContent = String(cart.reduce((n, l) => n + l.qty, 0));
  fill($('#pp-lines'), ...(cart.length ? cart.map(l => {
    const p = find(l.id)!, img = node('img'), less = button('−', () => change(l, -1), ''), more = button('+', () => change(l, 1), '');
    img.src = photoSrc(view(), p.photo); img.alt = ''; img.width = img.height = 72;
    less.setAttribute('aria-label', `Quitar un ${p.name}`); more.setAttribute('aria-label', `Agregar otro ${p.name}`); more.disabled = l.qty >= units(l.id, l.size);
    return box('li', '', img, box('div', '', node('b', p.name), node('small', `${sizeText(sizeOf(p, l.size)!.name)} · ${cop(finalPrice(p))}`), box('div', 'sa-qty', less, node('output', String(l.qty)), more)));
  }) : [node('li', 'Tu carrito está vacío.', 'is-empty')]));
  fill($('#pp-sum'), ...sums());
  const pay = $<HTMLButtonElement>('#pp-go'); pay.disabled = !cart.length || isDraft; if (isDraft) pay.textContent = 'Se puede pagar al publicar';
}
/** The cart only holds what the store still sells and has in stock (the panel may have changed it). */
function trim() {
  let cut = false;
  for (const l of [...cart]) { const n = sizeOf(find(l.id), l.size) ? units(l.id, l.size) : 0; if (l.qty > n) { cut = true; l.qty = n; if (!n) cart.splice(cart.indexOf(l), 1); } }
  return cut;
}
function change(l: Line, by: number) {
  if (by > 0 && l.qty >= units(l.id, l.size)) return;
  l.qty += by; if (l.qty < 1) cart.splice(cart.indexOf(l), 1);
  renderCart(); renderShop();
}
/** Reads everything again; the page is redrawn only if its content changed. */
function refresh() {
  content = read(table);
  const now = JSON.stringify([content, photos.all().map(p => p.id)]);
  const cut = trim();
  if (now !== drawn) { drawn = now; renderPage(); } else renderShop();
  renderCart();
  return cut;
}

// ---- Actions
root.addEventListener('click', e => {
  const t = (e.target as Element).closest<HTMLElement>('[data-add],[data-cat],[data-slide],a[data-page]');
  if (!t) return;
  if (t.dataset.page !== undefined) {
    const m = e as MouseEvent; if (m.metaKey || m.ctrlKey || m.shiftKey) return;
    e.preventDefault(); return go(t.dataset.page, { cat: t.dataset.linkCat, shop: t.dataset.linkCat !== undefined && t.dataset.page === HOME });
  }
  if (t.dataset.cat !== undefined) { cat = t.dataset.cat; return renderShop(); }
  if (t.dataset.slide !== undefined) { slide = Number(t.dataset.slide); renderPage(); return $(`[data-slide="${slide}"]`)?.focus(); }
  const id = t.closest<HTMLElement>('[data-product]')!.dataset.product!, size = chosen[id], p = find(id);
  if (!p || !size || inCart(id, size) >= units(id, size)) { refresh(); return; }
  const l = cart.find(x => x.id === id && x.size === size);
  if (l) l.qty++; else cart.push({ id, size, qty: 1 });
  renderCart(); renderShop(); notice(`${p.name}, ${sizeText(sizeOf(p, size)!.name)}: en el carrito.`);
});
root.addEventListener('input', e => { if ((e.target as Element).id === 'pp-search') { query = (e.target as HTMLInputElement).value; renderShop(); } });
addEventListener('popstate', () => go(pageFromUrl(), { push: false }));
const drawer = $<HTMLDialogElement>('#pp-cart'), pay = $<HTMLDialogElement>('#pp-pay'), form = $<HTMLFormElement>('#pp-form');
let quoted = 0;
const quote = () => { quoted = totals().total; fill($('#pp-pay-sum'), ...sums()); };
$('[data-cart-open]').addEventListener('click', () => { refresh(); drawer.showModal(); });
$<HTMLFormElement>('#pp-coupon').addEventListener('submit', e => {
  e.preventDefault();
  const v = $<HTMLInputElement>('#pp-coupon input').value.trim().toUpperCase(); coupon = v === COUPON;
  $('#pp-coupon-msg').textContent = coupon ? 'Cupón aplicado: 10 % menos.' : v ? 'Ese cupón no existe. Prueba con HOLA10.' : ''; renderCart();
});
$('#pp-go').addEventListener('click', () => { drawer.close(); form.hidden = false; $('#pp-done').hidden = true; $('#pp-pay-t').textContent = 'Datos de entrega'; formError(form); quote(); pay.showModal(); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value.trim();
  const missing = !v('name') ? 'Escribe un nombre.' : !v('city') ? 'Escribe la ciudad.' : !v('address') ? 'Escribe la dirección.' : '';
  if (missing) return formError(form, missing);
  const before = quoted, cut = refresh();
  if (cut || totals().total !== before) { quote(); return formError(form, !cart.length ? 'Los productos de tu carrito se agotaron.' : cut ? 'Cambió el inventario y ajustamos tu carrito. Revisa el total y vuelve a pagar.' : 'Cambió un precio. Revisa el total y vuelve a pagar.'); }
  if (!cart.length) return formError(form, 'Tu carrito está vacío.');
  const id = `P-${Math.max(1040, ...orders.all().map(o => Number(o.id.slice(2)) || 0)) + 1}`;
  const lines = cart.map(l => { const p = find(l.id)!; return { ...l, name: p.name, sizeName: sizeOf(p, l.size)!.name }; });
  for (const l of cart) setUnits(l.id, l.size, units(l.id, l.size) - l.qty);
  orders.save({ id, name: v('name'), city: v('city'), method: v('method'), lines, total: totals().total, state: 'Nuevo' });
  cart.length = 0; coupon = false; form.reset(); $<HTMLFormElement>('#pp-coupon').reset(); $('#pp-coupon-msg').textContent = ''; refresh();
  form.hidden = true; $('#pp-done').hidden = false; $('#pp-pay-t').textContent = '¡Gracias por tu compra!'; $('#pp-done-n').textContent = `Pedido ${id}`; $('#pp-done a').focus();
});

// ---- Preview inside the panel: shows the page, banner, block or product being edited.
type Target = { page?: string; banner?: string; block?: string; product?: string };
if (isDraft) (window as any).ppPreview = (t: Target) => {
  refresh();
  const next = content.pages.some(p => p.id === t.page) ? t.page! : HOME;
  page = next; banner = t.banner; cat = ''; query = '';
  slide = Math.max(0, activeBanners(view()).findIndex(b => b.id === banner));
  renderPage();
  const el = t.product ? $(`[data-product="${CSS.escape(t.product)}"]`) : t.block ? $(`[data-block="${CSS.escape(t.block)}"]`) : null;
  if (el) reveal(el, !!t.product); else if (!t.product) scrollTo(0, 0);
};
page = pageFromUrl(); initSampleDialogs(); refresh();
onOtherTab(() => { refresh(); });
addEventListener('pageshow', e => { if (e.persisted) refresh(); });
