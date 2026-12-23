import { $, $$, amount, box, button, fill, formError, node, notice, plain } from './demo-core';
import { cop, isCount, isText, onOtherTab, openTable } from './sample-db';
import { COUPON, FREE_FROM, SHIPPING, pomponProducts as products } from '../data/samples/pompon';
import { initSampleDialogs } from './sample-ui';
type Stock = { id: string; units: Record<string, number> };
type Line = { id: string; size: string; qty: number };
type Order = { id: string; name: string; city: string; method: string; lines: Line[]; total: number; state: string };
const STATES = ['Nuevo', 'Empacado', 'Enviado', 'Entregado'];
const find = (id: string) => products.find(p => p.id === id)!;
const isLine = (l: any) => l && !!find(l.id) && l.size in find(l.id).stock && isCount(l.qty) && l.qty > 0;
const stock = openTable<Stock>('pompon:inventario', 1, () => products.map(p => ({ id: p.id, units: { ...p.stock } })),
  r => !!find(r.id) && !!r.units && Object.keys(find(r.id).stock).every(s => isCount(r.units[s])));
const orders = openTable<Order>('pompon:pedidos', 1, () => [
  { id: 'P-1042', name: 'Camila R.', city: 'Medellín', method: 'Transferencia', lines: [{ id: 'pijama-estrellas', size: '4', qty: 1 }, { id: 'oso-peluche', size: 'Única', qty: 1 }], total: 141800, state: 'Empacado' },
  { id: 'P-1041', name: 'Mateo L.', city: 'Pereira', method: 'Contra entrega', lines: [{ id: 'overol-osito', size: '6', qty: 2 }], total: 179800, state: 'Enviado' },
], r => isText(r.name) && isText(r.city) && isText(r.method) && isCount(r.total) && STATES.includes(r.state) && Array.isArray(r.lines) && r.lines.every(isLine));
const cart: Line[] = [], chosen: Record<string, string> = {};
let coupon = false, cat = 'all';
const units = (id: string, size: string) => stock.all().find(r => r.id === id)?.units[size] ?? 0;
const inCart = (id: string, size: string) => cart.find(l => l.id === id && l.size === size)?.qty ?? 0;
const sizeName = (s: string) => (s === 'Única' ? 'talla única' : `talla ${s}`);
const totals = () => {
  const sub = cart.reduce((n, l) => n + find(l.id).price * l.qty, 0), off = coupon ? Math.round(sub * 0.1) : 0, ship = !sub || sub - off >= FREE_FROM ? 0 : SHIPPING;
  return { sub, off, ship, total: sub - off + ship };
};
const row = (k: string, v: string, total = false) => box('div', total ? 'is-total' : '', node('dt', k), node('dd', v));
const sums = () => { const t = totals(); return [row('Subtotal', cop(t.sub)), t.off > 0 && row(`Cupón ${COUPON}`, `− ${cop(t.off)}`), row('Envío', t.sub && t.ship ? cop(t.ship) : t.sub ? 'Gratis' : '$0'), row('Total', cop(t.total), true)]; };

function renderShop() {
  const q = plain($<HTMLInputElement>('#pp-search').value), rows = stock.all(); let shown = 0;
  $$('[data-product]').forEach(card => {
    const p = find(card.dataset.product!), u = rows.find(r => r.id === p.id)!.units, sizes = Object.keys(p.stock);
    if (sizes.length === 1) chosen[p.id] = sizes[0];
    if (!u[chosen[p.id]]) delete chosen[p.id];
    fill($('[data-sizes]', card), ...sizes.map(s => {
      const b = button(s, () => { chosen[p.id] = s; renderShop(); $$<HTMLButtonElement>('[data-sizes] button', card).find(x => x.textContent === s)?.focus(); }, '');
      b.disabled = !u[s]; b.setAttribute('aria-pressed', String(chosen[p.id] === s)); b.setAttribute('aria-label', u[s] ? sizeName(s) : `${sizeName(s)}, agotada`);
      return b;
    }));
    const size = chosen[p.id], any = sizes.some(s => u[s]), left = size ? u[size] - inCart(p.id, size) : 0, add = $<HTMLButtonElement>('[data-add]', card);
    add.disabled = !size || left < 1;
    add.textContent = !any ? 'Agotado' : !size ? 'Elige talla' : left < 1 ? 'Ya llevas las que quedan' : 'Agregar';
    $('[data-left]', card).textContent = size && left > 0 && left <= 2 ? (left === 1 ? 'Queda 1' : 'Quedan 2') : '';
    card.hidden = !((cat === 'all' || cat === p.cat) && plain(p.name + ' ' + p.text).includes(q));
    if (!card.hidden) shown++;
  });
  $('#pp-none').hidden = shown > 0;
}
function renderCart() {
  $('[data-cart-count]').textContent = String(cart.reduce((n, l) => n + l.qty, 0));
  fill($('#pp-lines'), ...(cart.length ? cart.map(l => {
    const p = find(l.id), img = node('img'), less = button('−', () => change(l, -1), ''), more = button('+', () => change(l, 1), '');
    img.src = $<HTMLImageElement>(`[data-product="${l.id}"] img`).src; img.alt = ''; img.width = img.height = 72;
    less.setAttribute('aria-label', `Quitar un ${p.name}`); more.setAttribute('aria-label', `Agregar otro ${p.name}`); more.disabled = l.qty >= units(l.id, l.size);
    return box('li', '', img, box('div', '', node('b', p.name), node('small', `${sizeName(l.size)} · ${cop(p.price)}`), box('div', 'sa-qty', less, node('output', String(l.qty)), more)));
  }) : [node('li', 'Tu carrito está vacío.', 'is-empty')]));
  fill($('#pp-sum'), ...sums()); $<HTMLButtonElement>('#pp-go').disabled = !cart.length;
}
function renderPanel() {
  fill($('#pp-orders'), ...[...orders.all()].sort((a, b) => b.id.localeCompare(a.id, 'es', { numeric: true })).map(o => {
    const pick = node('select'); pick.setAttribute('aria-label', `Estado del pedido ${o.id}`);
    pick.append(...STATES.map(s => { const x = node('option', s); x.selected = s === o.state; return x; }));
    pick.addEventListener('change', () => { orders.save({ ...o, state: pick.value }); notice(`${o.id}: ${pick.value.toLowerCase()}.`); });
    return box('li', '', box('div', '', node('b', `${o.id} · ${o.name}`), node('small', `${o.city} · ${o.method}`), node('small', o.lines.map(l => `${l.qty} × ${find(l.id).name} (${sizeName(l.size)})`).join(', '))), node('b', cop(o.total)), pick);
  }));
  fill($('#pp-stock'), ...stock.all().map(r => {
    const p = find(r.id);
    return box('li', '', box('div', '', node('b', p.name), node('small', Object.values(r.units).some(n => n === 0) ? 'Con tallas agotadas' : 'Disponible en todas las tallas')), box('div', 'pp-units', ...Object.keys(p.stock).map(s => {
      const f = node('input'); f.type = 'number'; f.min = '0'; f.max = '999'; f.inputMode = 'numeric'; f.value = String(r.units[s]); f.setAttribute('aria-label', `${p.name}, ${sizeName(s)}`);
      f.addEventListener('change', () => {
        const n = amount(f.value);
        if (Number.isNaN(n) || n > 999) { f.value = String(units(p.id, s)); notice('Escribe una cantidad entre 0 y 999.'); return; }
        const now = stock.all().find(x => x.id === p.id)!; stock.save({ ...now, units: { ...now.units, [s]: n } }); trim(); renderShop(); renderCart(); notice(`${p.name}, ${sizeName(s)}: ${n} en inventario.`);
      });
      return box('label', '', s, f);
    })));
  }));
}
/** The cart never holds more than what is in stock (another tab or the panel may have changed it). */
function trim() {
  let cut = false;
  for (const l of [...cart]) { const n = units(l.id, l.size); if (l.qty > n) { cut = true; l.qty = n; if (!n) cart.splice(cart.indexOf(l), 1); } }
  return cut;
}
const refresh = () => { renderShop(); renderCart(); renderPanel(); };
function change(l: Line, by: number) {
  if (by > 0 && l.qty >= units(l.id, l.size)) return;
  l.qty += by; if (l.qty < 1) cart.splice(cart.indexOf(l), 1);
  renderCart(); renderShop();
}
const drawer = $<HTMLDialogElement>('#pp-cart'), pay = $<HTMLDialogElement>('#pp-pay'), form = $<HTMLFormElement>('#pp-form');
$$('[data-add]').forEach(b => b.addEventListener('click', () => {
  const id = b.closest<HTMLElement>('[data-product]')!.dataset.product!, size = chosen[id];
  if (!size || inCart(id, size) >= units(id, size)) return refresh();
  const l = cart.find(x => x.id === id && x.size === size);
  if (l) l.qty++; else cart.push({ id, size, qty: 1 });
  renderCart(); renderShop(); notice(`${find(id).name}, ${sizeName(size)}: en el carrito.`);
}));
$$('[data-cat]').forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat!; $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderShop(); }));
$('#pp-search').addEventListener('input', renderShop);
$('[data-cart-open]').addEventListener('click', () => { trim(); renderCart(); drawer.showModal(); });
$<HTMLFormElement>('#pp-coupon').addEventListener('submit', e => {
  e.preventDefault();
  const v = $<HTMLInputElement>('#pp-coupon input').value.trim().toUpperCase(); coupon = v === COUPON;
  $('#pp-coupon-msg').textContent = coupon ? 'Cupón aplicado: 10 % menos.' : v ? 'Ese cupón no existe. Prueba con HOLA10.' : ''; renderCart();
});
$('#pp-go').addEventListener('click', () => { drawer.close(); form.hidden = false; $('#pp-done').hidden = true; $('#pp-pay-t').textContent = 'Datos de entrega'; formError(form); fill($('#pp-pay-sum'), ...sums()); pay.showModal(); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value.trim();
  const missing = !v('name') ? 'Escribe un nombre.' : !v('city') ? 'Escribe la ciudad.' : !v('address') ? 'Escribe la dirección.' : '';
  if (missing) return formError(form, missing);
  if (trim()) { refresh(); fill($('#pp-pay-sum'), ...sums()); return formError(form, cart.length ? 'Cambió el inventario y ajustamos tu carrito. Revisa el total y vuelve a pagar.' : 'Los productos de tu carrito se agotaron.'); }
  if (!cart.length) return formError(form, 'Tu carrito está vacío.');
  const id = `P-${Math.max(1040, ...orders.all().map(o => Number(o.id.slice(2)) || 0)) + 1}`;
  for (const l of cart) { const r = stock.all().find(x => x.id === l.id)!; stock.save({ ...r, units: { ...r.units, [l.size]: r.units[l.size] - l.qty } }); }
  orders.save({ id, name: v('name'), city: v('city'), method: v('method'), lines: cart.map(l => ({ ...l })), total: totals().total, state: 'Nuevo' });
  cart.length = 0; coupon = false; form.reset(); $<HTMLFormElement>('#pp-coupon').reset(); $('#pp-coupon-msg').textContent = ''; refresh();
  form.hidden = true; $('#pp-done').hidden = false; $('#pp-pay-t').textContent = '¡Gracias por tu compra!'; $('#pp-done-n').textContent = `Pedido ${id}`; $('#pp-done a').focus();
});
$('[data-reset-data]').addEventListener('click', () => { stock.reset(); orders.reset(); trim(); refresh(); notice('Volvimos a los datos de ejemplo.'); });
onOtherTab(() => { trim(); refresh(); });
initSampleDialogs(); refresh();
