// Screens of the panel: products, banners, pages, orders and look.
import { box, button, fill, node, notice, plain } from '../demo-core';
import { cop, isIsoDay, isoDay } from '../sample-db';
import { orders, setUnits, sizeText, STATES, units, versions } from '../pompon-db';
import { bannerState, block, blockNames, categories, cornerSizes, finalPrice, HOME, MAX_PRICE, palettes, singleBlocks, type Banner, type Block, type BlockType, type Look, type Page, type Product } from '../../data/samples/pompon';
import { choice, itemsField, linkField, photoField, price, selectField, swatches, textField, thumb, tintField, toggle } from './fields';
import { edit, move, now, pageOf, pending, restore, uid } from './state';
export type Target = { page?: string; banner?: string; block?: string; product?: string };
export type Screen = { title: string; preview: Target; nodes: (Node | false | '')[] };
export type Nav = { go: (hash: string) => void; redraw: (focus?: string) => void };
const enc = encodeURIComponent;
const link = (text: string, href: string, cls = 'pn-btn') => { const a = node('a', text, cls); a.href = href; return a; };
const card = (title: string, ...kids: (Node | false | '')[]) => box('section', 'pn-card', title && node('h3', title), ...kids);
const pill = (text: string, kind = '') => node('span', text, `pn-pill ${kind}`);
const niceDate = (iso: string) => new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }).format(new Date(`${iso}T12:00`)).replace('.', '');
const heading = (v: string) => { document.querySelector('#pn-main h1')!.textContent = v; };
const required = (what: string) => (v: string) => (v ? '' : `Escribe ${what}.`);
/** Up and down buttons that keep the focus on the row that moved. */
function arrows(nav: Nav, id: string, name: string, index: number, total: number, go: (by: number) => void) {
  return ([[-1, '↑', 'Subir'], [1, '↓', 'Bajar']] as const).map(([by, sign, word]) => {
    const b = button(sign, () => { go(by); const last = index + by === (by < 0 ? 0 : total - 1); nav.redraw(`[data-move="${CSS.escape(id)}:${last ? -by : by}"]`); }, 'pn-icon');
    b.dataset.move = `${id}:${by}`; b.setAttribute('aria-label', `${word} ${name}`); b.disabled = by < 0 ? index === 0 : index === total - 1; return b;
  });
}

// ---- Products
let search = '';
const totalUnits = (p: Product) => p.sizes.reduce((s, z) => s + units(p.id, z.id), 0);
export function productList(nav: Nav): Screen {
  const c = now(), list = box('ul', 'pn-rows');
  const draw = () => {
    const rows = c.products.filter(p => plain(`${p.name} ${p.cat}`).includes(plain(search)));
    fill(list, ...(rows.length ? rows.map(p => {
      const i = c.products.indexOf(p), left = totalUnits(p), open = link(p.name, `#productos/${enc(p.id)}`, 'pn-name');
      return box('li', '', thumb(p.photo), box('div', 'pn-main', open, node('small', `${p.cat} · ${left === 1 ? '1 unidad' : `${left} unidades`}`)), box('div', 'pn-price', p.sale !== null && node('s', cop(p.price)), node('b', p.price ? cop(finalPrice(p)) : 'Sin precio')), !p.visible ? pill('Oculto') : left ? pill('A la venta', 'is-ok') : pill('Agotado', 'is-bad'), box('span', 'pn-order', ...arrows(nav, p.id, p.name, i, c.products.length, by => edit('', d => move(d.products, p.id, by)))));
    }) : [node('li', search ? 'No hay productos con ese nombre.' : 'Todavía no hay productos. Crea el primero.', 'is-empty')]));
  };
  const find = node('input'); find.type = 'search'; find.placeholder = 'Buscar producto'; find.value = search; find.setAttribute('aria-label', 'Buscar producto'); find.addEventListener('input', () => { search = find.value; draw(); });
  draw();
  return { title: 'Productos', preview: { page: HOME }, nodes: [box('div', 'pn-tools', find, button('+ Nuevo producto', () => {
    const id = uid('producto'), size = uid('t'); search = '';
    edit('', d => { d.products.unshift({ id, name: 'Producto nuevo', cat: categories(d, true)[0] ?? 'General', price: 0, sale: null, text: '', photo: '', sizes: [{ id: size, name: 'Única' }], visible: true }); });
    setUnits(id, size, 1); nav.go(`#productos/${enc(id)}`);
  }, 'pn-btn is-main')), list] };
}
export function productEditor(nav: Nav, id: string): Screen | null {
  const p = now().products.find(x => x.id === id); if (!p) return null;
  const set = (key: keyof Product, v: unknown) => edit(`${id}.${key}`, c => { (c.products.find(x => x.id === id) as any)[key] = v; });
  const current = () => now().products.find(x => x.id === id)!;
  const saleField = textField({ label: 'Precio de oferta', value: p.sale === null ? '' : String(p.sale), max: 14, numeric: true, hint: 'Déjalo vacío si no está en oferta.', check: v => { if (!v) return ''; const n = price(v); return Number.isNaN(n) || !n ? 'Escribe solo pesos, sin centavos. Ejemplo: 59.900.' : n >= current().price ? 'La oferta debe ser menor que el precio.' : ''; }, set: v => set('sale', v ? price(v) : null) });
  const priceField = textField({ label: 'Precio', value: p.price ? String(p.price) : '', max: 14, numeric: true, check: v => { const n = price(v), sale = current().sale; return !v ? 'Escribe el precio.' : Number.isNaN(n) || !n || n > MAX_PRICE ? 'Escribe solo pesos, sin centavos. Ejemplo: 74.900.' : sale !== null && n <= sale ? 'El precio debe ser mayor que la oferta. Cambia o borra la oferta primero.' : ''; }, set: v => { set('price', price(v)); } });
  const sizes = box('div', 'pn-items');
  const drawSizes = (focus = -1) => {
    const rows = current().sizes;
    fill(sizes, ...rows.map((s, i) => {
      const name = textField({ label: 'Talla', value: s.name, max: 16, check: v => !v ? 'Escribe la talla.' : current().sizes.some(o => o.id !== s.id && plain(o.name) === plain(v)) ? 'Esa talla ya está.' : '', set: v => edit(`${id}.${s.id}`, c => { c.products.find(x => x.id === id)!.sizes.find(o => o.id === s.id)!.name = v; }) });
      const count = textField({ label: 'Unidades', value: String(units(id, s.id)), max: 5, numeric: true, check: v => (/^\d{1,4}$/.test(v) ? '' : 'De 0 a 9999.'), set: v => { setUnits(id, s.id, Number(v)); } });
      const x = button('✕', () => { edit('', c => { const q = c.products.find(o => o.id === id)!; q.sizes = q.sizes.filter(o => o.id !== s.id); }); drawSizes(Math.max(0, i - 1)); }, 'pn-icon'); x.setAttribute('aria-label', `Quitar talla ${s.name}`); x.disabled = rows.length === 1;
      return box('div', 'pn-item is-size', name, count, x);
    }));
    if (focus >= 0) sizes.children[focus]?.querySelector('input')?.focus();
  };
  drawSizes();
  return { title: p.name, preview: { page: HOME, product: id }, nodes: [
    card('Lo principal', textField({ label: 'Nombre', value: p.name, max: 60, check: required('el nombre'), set: v => { set('name', v); heading(v); } }), box('div', 'pn-two', priceField, saleField),
      textField({ label: 'Categoría', value: p.cat, max: 30, options: categories(now(), true), hint: 'Elige una o escribe una nueva: aparece sola en los filtros.', check: required('la categoría'), set: v => set('cat', v) }),
      textField({ label: 'Descripción', value: p.text, max: 240, rows: 3, set: v => set('text', v) }), toggle('Mostrar en la tienda', p.visible, v => set('visible', v))),
    card('Foto', photoField('Foto del producto', p.photo, v => set('photo', v))),
    card('Tallas y unidades', node('p', 'Las unidades cambian de inmediato, sin publicar: son tu inventario real.', 'pn-note'), sizes, button('+ Agregar talla', () => {
      if (current().sizes.length >= 20) return notice('Hasta 20 tallas por producto.');
      const s = uid('t'); let k = current().sizes.length + 1; while (current().sizes.some(o => o.name === `Talla ${k}`)) k++;
      edit('', c => { c.products.find(x => x.id === id)!.sizes.push({ id: s, name: `Talla ${k}` }); }); drawSizes(current().sizes.length - 1);
    }, 'pn-btn')),
    box('div', 'pn-end', link('Listo', '#productos', 'pn-btn is-main'), button('Duplicar', () => {
      const copy = uid('producto');
      edit('', c => { const i = c.products.findIndex(x => x.id === id); c.products.splice(i + 1, 0, { ...structuredClone(c.products[i]), id: copy, name: `${c.products[i].name} (copia)`.slice(0, 60) }); });
      nav.go(`#productos/${enc(copy)}`); notice('Copia creada, sin unidades.');
    }, 'pn-btn'), button('Eliminar', () => { edit('', c => { c.products = c.products.filter(x => x.id !== id); }); nav.go('#productos'); notice(`${p.name}: eliminado. Puedes deshacerlo.`); }, 'pn-btn is-danger')),
  ] };
}

// ---- Banners
const stateText = (b: Banner) => ({ activo: ['Activo', 'is-ok'], oculto: ['Oculto', ''], terminado: ['Terminó', ''], programado: [`Desde el ${b.from && niceDate(b.from)}`, 'is-wait'] } as const)[bannerState(b, isoDay())];
export function bannerList(nav: Nav): Screen {
  const c = now();
  return { title: 'Banners', preview: { page: HOME }, nodes: [box('div', 'pn-tools', node('p', 'Se muestran en este orden, al comienzo de la tienda.', 'pn-note'), button('+ Nuevo banner', () => {
    const id = uid('banner'); edit('', d => { d.banners.unshift({ id, title: 'Banner nuevo', text: '', btn: 'Ver la tienda', link: 'tienda', photo: 'hero', layout: 'split', tint: 'rosado', from: '', to: '', visible: true }); }); nav.go(`#banners/${enc(id)}`);
  }, 'pn-btn is-main')), box('ul', 'pn-rows', ...(c.banners.length ? c.banners.map((b, i) => {
    const [text, kind] = stateText(b);
    return box('li', '', thumb(b.photo), box('div', 'pn-main', link(b.title, `#banners/${enc(b.id)}`, 'pn-name'), node('small', b.text)), pill(text, kind), box('span', 'pn-order', ...arrows(nav, b.id, b.title, i, c.banners.length, by => edit('', d => move(d.banners, b.id, by)))));
  }) : [node('li', 'No hay banners. La tienda empieza directo en los productos.', 'is-empty')]))] };
}
export function bannerEditor(nav: Nav, id: string): Screen | null {
  const b = now().banners.find(x => x.id === id); if (!b) return null;
  const current = () => now().banners.find(x => x.id === id)!;
  const set = (key: keyof Banner, v: unknown) => edit(`${id}.${key}`, c => { (c.banners.find(x => x.id === id) as any)[key] = v; });
  const okDay = (v: string) => !v || isIsoDay(v);
  const from = textField({ label: 'Mostrar desde', value: b.from, max: 10, type: 'date', check: v => !okDay(v) ? 'Escribe una fecha válida.' : v && current().to && v > current().to ? 'Empieza después de terminar. Revisa las fechas.' : '', set: v => set('from', v) });
  const to = textField({ label: 'Hasta', value: b.to, max: 10, type: 'date', check: v => !okDay(v) ? 'Escribe una fecha válida.' : v && current().from && v < current().from ? 'Termina antes de empezar. Revisa las fechas.' : '', set: v => set('to', v) });
  return { title: b.title, preview: { page: HOME, banner: id }, nodes: [
    card('Texto', textField({ label: 'Título', value: b.title, max: 60, check: required('el título'), set: v => { set('title', v); heading(v); } }), textField({ label: 'Mensaje', value: b.text, max: 160, rows: 2, set: v => set('text', v) }),
      box('div', 'pn-two', textField({ label: 'Texto del botón', value: b.btn, max: 30, hint: 'Vacío: sin botón.', set: v => set('btn', v) }), linkField(b.link, v => set('link', v)))),
    card('Imagen', photoField('Foto del banner', b.photo, v => set('photo', v)), choice('Diseño', 'layout', [{ value: 'full', text: 'Foto a todo el ancho' }, { value: 'split', text: 'Texto y foto por mitades' }], b.layout, v => set('layout', v)), tintField(b.tint, v => set('tint', v))),
    card('Cuándo se ve', box('div', 'pn-two', from, to), node('p', 'Sin fechas se muestra siempre.', 'pn-note'), toggle('Banner encendido', b.visible, v => set('visible', v))),
    box('div', 'pn-end', link('Listo', '#banners', 'pn-btn is-main'), button('Eliminar', () => { edit('', c => { c.banners = c.banners.filter(x => x.id !== id); }); nav.go('#banners'); notice('Banner eliminado. Puedes deshacerlo.'); }, 'pn-btn is-danger')),
  ] };
}

// ---- Pages
export function pageList(nav: Nav): Screen {
  const c = now();
  return { title: 'Páginas', preview: { page: HOME }, nodes: [box('div', 'pn-tools', node('p', 'El menú de la tienda sigue este orden.', 'pn-note'), button('+ Nueva página', () => {
    if (c.pages.length >= 12) return notice('Hasta 12 páginas en esta demo.');
    const id = uid('pagina'); edit('', d => { d.pages.push({ id, title: 'Página nueva', menu: true, visible: true, blocks: [block('texto', uid('b'), { title: 'Página nueva', text: 'Escribe aquí lo que quieras contar.' })] }); }); nav.go(`#paginas/${enc(id)}`);
  }, 'pn-btn is-main')), box('ul', 'pn-rows', ...c.pages.map((p, i) => box('li', '', box('div', 'pn-main', link(p.title, `#paginas/${enc(p.id)}`, 'pn-name'), node('small', `${p.blocks.length === 1 ? '1 bloque' : `${p.blocks.length} bloques`}${p.id === HOME ? ' · Página principal' : ''}`)), pill(!p.visible ? 'Oculta' : p.menu ? 'En el menú' : 'Fuera del menú', p.visible && p.menu ? 'is-ok' : ''), box('span', 'pn-order', ...arrows(nav, p.id, p.title, i, c.pages.length, by => edit('', d => move(d.pages, p.id, by)))))))] };
}
const blockTitle = (b: Block) => b.title || (b.type === 'banners' ? 'Los banners encendidos' : 'Sin título');
export function pageEditor(nav: Nav, id: string): Screen | null {
  const p = now().pages.find(x => x.id === id); if (!p) return null;
  const set = (key: keyof Page, v: unknown) => edit(`${id}.${key}`, c => { (c.pages.find(x => x.id === id) as any)[key] = v; });
  const blocks = (fn: (rows: Block[], page: Page) => void) => edit('', c => { const q = c.pages.find(x => x.id === id)!; fn(q.blocks, q); });
  const add = node('select'); add.setAttribute('aria-label', 'Tipo de bloque');
  add.append(...(Object.keys(blockNames) as BlockType[]).filter(t => !singleBlocks.includes(t) || !p.blocks.some(b => b.type === t)).map(t => { const o = node('option', blockNames[t]); o.value = t; return o; })); add.value = 'texto';
  return { title: p.title, preview: { page: id }, nodes: [
    card('Datos de la página', textField({ label: 'Nombre', value: p.title, max: 40, hint: 'Es el texto del menú.', check: required('el nombre'), set: v => { set('title', v); heading(v); } }), toggle('Mostrar en el menú', p.menu, v => set('menu', v)), p.id !== HOME && toggle('Página publicada', p.visible, v => set('visible', v), 'Apágala para trabajarla sin mostrarla.')),
    card('Bloques', box('ul', 'pn-rows', ...(p.blocks.length ? p.blocks.map((b, i) => {
      const eye = button(b.visible ? 'Ocultar' : 'Mostrar', () => { blocks(r => { const x = r.find(y => y.id === b.id)!; x.visible = !x.visible; }); nav.redraw(`[data-eye="${CSS.escape(b.id)}"]`); }, 'pn-btn is-small'); eye.dataset.eye = b.id; eye.setAttribute('aria-label', `${b.visible ? 'Ocultar' : 'Mostrar'} ${blockNames[b.type]}: ${blockTitle(b)}`);
      return box('li', b.visible ? '' : 'is-off', box('div', 'pn-main', link(blockTitle(b), `#paginas/${enc(id)}/${enc(b.id)}`, 'pn-name'), node('small', blockNames[b.type])), eye, box('span', 'pn-order', ...arrows(nav, b.id, `${blockNames[b.type]}: ${blockTitle(b)}`, i, p.blocks.length, by => blocks(r => move(r, b.id, by)))));
    }) : [node('li', 'Esta página está vacía. Agrega un bloque.', 'is-empty')])), box('div', 'pn-tools', add, button('+ Agregar bloque', () => {
      if (p.blocks.length >= 20) return notice('Hasta 20 bloques por página.');
      const b = uid('b'), type = add.value as BlockType;
      blocks(r => { r.push(block(type, b, type === 'banners' ? {} : { title: type === 'productos' ? 'Productos' : `${blockNames[type]}`, text: ['texto', 'foto'].includes(type) ? 'Escribe aquí tu mensaje.' : '', items: type === 'tabla' ? [{ a: 'Columna 1', b: 'Columna 2', c: '' }, { a: 'Dato', b: 'Dato', c: '' }] : type === 'preguntas' ? [{ a: '¿Tu pregunta?', b: 'Tu respuesta.', c: '' }] : [] })); });
      nav.go(`#paginas/${enc(id)}/${enc(b)}`);
    }, 'pn-btn'))),
    box('div', 'pn-end', link('Listo', '#paginas', 'pn-btn is-main'), p.id !== HOME && button('Eliminar página', () => { edit('', c => { c.pages = c.pages.filter(x => x.id !== id); }); nav.go('#paginas'); notice(`${p.title}: eliminada. Puedes deshacerlo.`); }, 'pn-btn is-danger')),
  ] };
}
export function blockEditor(nav: Nav, page: string, id: string): Screen | null {
  const b = now().pages.find(p => p.id === page)?.blocks.find(x => x.id === id); if (!b) return null;
  const set = (key: keyof Block, v: unknown) => edit(`${id}.${key}`, c => { (c.pages.find(p => p.id === page)!.blocks.find(x => x.id === id) as any)[key] = v; });
  const back = `#paginas/${enc(page)}`, t = b.type, title = textField({ label: 'Título', value: b.title, max: 80, set: v => set('title', v) });
  const body = () => textField({ label: 'Texto', value: b.text, max: 1500, rows: 5, hint: 'Deja una línea en blanco para separar párrafos.', set: v => set('text', v) });
  const cta = () => box('div', 'pn-two', textField({ label: 'Texto del botón', value: b.btn, max: 30, hint: 'Vacío: sin botón.', set: v => set('btn', v) }), linkField(b.link, v => set('link', v)));
  const cats = categories(now()), nodes: (Node | false)[] =
    t === 'banners' ? [card('', node('p', 'Este bloque muestra los banners encendidos, en su orden.'), link('Editar los banners', '#banners'))]
    : t === 'productos' ? [card('', title, selectField('Qué productos muestra', [['', 'Todos, con filtros'], ...[...new Set([...cats, ...(b.cat ? [b.cat] : [])])].map(c => [c, `Solo ${c}`] as [string, string])], b.cat, v => set('cat', v)), link('Editar los productos', '#productos'))]
    : t === 'tabla' ? [card('', title, body(), itemsField('Filas (la primera es el encabezado)', [{ key: 'a', label: 'Columna 1' }, { key: 'b', label: 'Columna 2' }, { key: 'c', label: 'Columna 3' }], b.items, '+ Agregar fila', v => set('items', v)), tintField(b.tint, v => set('tint', v)))]
    : t === 'preguntas' ? [card('', title, body(), itemsField('Preguntas', [{ key: 'a', label: 'Pregunta' }, { key: 'b', label: 'Respuesta', long: true }], b.items, '+ Agregar pregunta', v => set('items', v)), tintField(b.tint, v => set('tint', v)))]
    : [card('', title, body(), cta()), t === 'foto' && card('Foto', photoField('Foto del bloque', b.photo, v => set('photo', v)), choice('Lado de la foto', 'side', [{ value: 'left', text: 'Izquierda' }, { value: 'right', text: 'Derecha' }], b.side, v => set('side', v))), card('Fondo', tintField(b.tint, v => set('tint', v)))];
  return { title: `${blockNames[t]} en ${pageOf(page).title}`, preview: { page, block: id }, nodes: [...nodes, box('div', 'pn-end', link('Listo', back, 'pn-btn is-main'), button('Quitar bloque', () => { edit('', c => { const q = c.pages.find(p => p.id === page)!; q.blocks = q.blocks.filter(x => x.id !== id); }); nav.go(back); notice('Bloque quitado. Puedes deshacerlo.'); }, 'pn-btn is-danger'))] };
}

// ---- Orders, look and summary
let orderState = '';
export function orderList(nav: Nav): Screen {
  const all = [...orders.all()].sort((a, b) => b.id.localeCompare(a.id, 'es', { numeric: true })), rows = all.filter(o => !orderState || o.state === orderState);
  return { title: 'Pedidos', preview: { page: HOME }, nodes: [box('div', 'pn-chips', ...['', ...STATES].map(s => { const b = button(`${s || 'Todos'} ${all.filter(o => !s || o.state === s).length}`, () => { orderState = s; nav.redraw(`[data-state="${s}"]`); }, 'pn-chip'); b.dataset.state = s; b.setAttribute('aria-pressed', String(s === orderState)); return b; })),
    box('ul', 'pn-rows', ...(rows.length ? rows.map(o => {
      const pick = node('select'); pick.setAttribute('aria-label', `Estado del pedido ${o.id}`); pick.append(...STATES.map(s => { const x = node('option', s); x.selected = s === o.state; return x; }));
      pick.addEventListener('change', () => { orders.save({ ...orders.all().find(x => x.id === o.id)!, state: pick.value }); notice(`${o.id}: ${pick.value.toLowerCase()}.`); nav.redraw(`[aria-label="Estado del pedido ${o.id}"]`); });
      return box('li', '', box('div', 'pn-main', node('b', `${o.id} · ${o.name}`), node('small', `${o.city} · ${o.method}`), node('small', o.lines.map(l => `${l.qty} × ${l.name} (${sizeText(l.sizeName)})`).join(', '))), node('b', cop(o.total)), pick);
    }) : [node('li', 'No hay pedidos en este estado.', 'is-empty')]))] };
}
export function lookEditor(nav: Nav): Screen {
  const k = now().look, set = (key: keyof Look, v: unknown) => edit(`look.${key}`, c => { (c.look as any)[key] = v; });
  const color = node('input'); color.type = 'color'; color.id = 'pn-accent'; color.value = k.accent || palettes[k.palette].accent; color.addEventListener('input', () => set('accent', color.value));
  const label = node('label', 'Color de los botones'); label.htmlFor = color.id;
  return { title: 'Apariencia', preview: { page: HOME }, nodes: [
    card('Colores', choice('Paleta', 'palette', Object.entries(palettes).map(([value, p]) => ({ value, text: p.name, look: swatches(p.bg, p.accent, p.cart, p.strip) })), k.palette, v => { edit('look.palette', c => { c.look.palette = v; c.look.accent = ''; }); nav.redraw(`[name=palette][value="${v}"]`); }),
      box('div', 'pn-color', color, box('div', '', label, node('small', 'El texto del botón cambia a claro u oscuro para que siempre se lea.')))),
    card('Forma y logo', choice('Esquinas', 'corners', Object.keys(cornerSizes).map((value, i) => ({ value, text: ['Redondas', 'Suaves', 'Rectas'][i] })), k.corners, v => set('corners', v)), photoField('Logo', k.logo, v => set('logo', v), 'Logo de Pompón')),
    card('Mensajes', toggle('Mostrar la franja superior', k.stripOn, v => set('stripOn', v)), textField({ label: 'Texto de la franja', value: k.strip, max: 120, set: v => set('strip', v) }), textField({ label: 'Pie de página', value: k.footer, max: 160, set: v => set('footer', v) })),
  ] };
}
const metric = (label: string, value: string, href: string) => { const a = box('a', 'pn-metric', node('span', label), node('b', value)); a.href = href; return a; };
export function summary(nav: Nav): Screen {
  const c = now(), all = orders.all(), low = c.products.filter(p => p.visible).flatMap(p => p.sizes.map(s => ({ p, s, n: units(p.id, s.id) }))).filter(x => x.n <= 2).sort((a, b) => a.n - b.n), changes = pending();
  const old = [...versions.all()].reverse();
  return { title: 'Hola, así va tu tienda', preview: { page: HOME }, nodes: [
    box('div', 'pn-metrics', metric('Ventas de los pedidos', cop(all.reduce((s, o) => s + o.total, 0)), '#pedidos'), metric('Pedidos por empacar', String(all.filter(o => o.state === 'Nuevo').length), '#pedidos'), metric('Productos a la venta', String(c.products.filter(p => p.visible).length), '#productos'), metric('Banners activos', String(c.banners.filter(b => bannerState(b, isoDay()) === 'activo').length), '#banners')),
    card('Prueba esto', box('ol', 'pn-steps', ...([['Cambia el precio del Vestido Limón', '#productos/vestido-limon'], ['Crea un banner con tu propia foto', '#banners'], ['Agrega un bloque a la página Nosotros', '#paginas/nosotros'], ['Publica y abre la tienda', '']] as const).filter(([, h]) => !h || h.split('/').length < 2 || [...c.products, ...c.pages].some(x => h.endsWith(`/${x.id}`))).map(([t, h]) => box('li', '', h ? link(t, h, 'pn-name') : node('span', t))))),
    card('Unidades por acabarse', box('ul', 'pn-mini', ...(low.length ? low.slice(0, 6).map(x => box('li', '', link(`${x.p.name}, ${sizeText(x.s.name)}`, `#productos/${enc(x.p.id)}`, 'pn-name'), pill(x.n ? (x.n === 1 ? 'Queda 1' : `Quedan ${x.n}`) : 'Agotada', x.n ? 'is-wait' : 'is-bad'))) : [node('li', 'Todo tiene unidades suficientes.')]))),
    changes.length > 0 && card('Sin publicar', box('ul', 'pn-mini', ...changes.slice(0, 8).map(t => node('li', t)), changes.length > 8 && node('li', `Y ${changes.length - 8} más.`))),
    old.length > 0 && card('Versiones anteriores', node('p', 'Vuelve a una versión y revísala antes de publicarla de nuevo.', 'pn-note'), box('ul', 'pn-mini', ...old.map(v => {
      const when = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(v.at));
      const b = button('Recuperar', () => { restore(v.id); nav.redraw(); notice('Versión recuperada en el borrador. Publica para mostrarla.'); }, 'pn-btn is-small'); b.setAttribute('aria-label', `Recuperar la versión reemplazada el ${when}`);
      return box('li', '', node('span', `Reemplazada el ${when}`), b);
    }))),
  ] };
}
