import { $, $$, amount, box, button, fill, formError, node, notice } from './demo-core';
import { cop, isCount, isText, onOtherTab, openTable } from './sample-db';
import { cities, homes, photos, types, type Home } from '../data/samples/villa-serena';
import { initSampleDialogs } from './sample-ui';
const base = import.meta.env.BASE_URL;
const table = openTable<Home>('villa-serena:inmuebles', 1, () => homes.map(h => ({ ...h })), h =>
  [h.title, h.area, h.text].every(isText) && ['Venta', 'Arriendo'].includes(h.deal) && types.includes(h.type) && cities.includes(h.city) && h.photo in photos && [h.price, h.rooms, h.baths, h.m2, h.parking].every(isCount) && typeof h.live === 'boolean');
const favs = openTable<{ id: string }>('villa-serena:favoritos', 1, () => [], () => true);
/** Pesos typed as 1.850.000.000, $1850000000 or 1850000000. NaN when it is not a whole positive number. */
const pesos = (v: string) => { const d = v.replace(/[\s.$]/g, ''); return /^\d{1,12}$/.test(d) ? Number(d) : NaN; };
const search = $<HTMLFormElement>('#vs-search'), form = $<HTMLFormElement>('#vs-form'), sheet = $<HTMLDialogElement>('#vs-sheet');
const val = (f: HTMLFormElement, n: string) => (f.elements.namedItem(n) as HTMLInputElement).value.trim();
const picture = (slot: string, alt: string, cls = '') => { const i = node('img', '', cls); i.src = `${base}muestras/villa-serena/${slot}-sm.webp`; i.alt = alt; i.loading = 'lazy'; i.width = 720; i.height = 540; return i; };
const price = (h: Home) => cop(h.price) + (h.deal === 'Arriendo' ? ' al mes' : '');
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const newest = (a: Home, b: Home) => b.id.localeCompare(a.id, 'es', { numeric: true });

function heart(h: Home, liked: boolean) {
  const b = button(liked ? '♥' : '♡', () => { if (liked) favs.remove(h.id); else favs.save({ id: h.id }); render(); ($(`[data-fav="${CSS.escape(h.id)}"]`) ?? $('#vs-favs')).focus(); }, 'vs-fav');
  b.dataset.fav = h.id; b.setAttribute('aria-pressed', String(liked)); b.setAttribute('aria-label', `Guardar ${h.title} en favoritos`);
  return b;
}
function render() {
  const max = val(search, 'max') ? pesos(val(search, 'max')) : Infinity, liked = new Set(favs.all().map(f => f.id)), onlyFavs = $<HTMLInputElement>('#vs-favs').checked, sort = $<HTMLSelectElement>('#vs-sort').value;
  const deal = val(search, 'deal'), city = val(search, 'city'), type = val(search, 'type'), rooms = Number(val(search, 'rooms'));
  const list = table.all().filter(h => h.live && (!deal || h.deal === deal) && (!city || h.city === city) && (!type || h.type === type) && h.rooms >= rooms && (Number.isNaN(max) || h.price <= max) && (!onlyFavs || liked.has(h.id)))
    .sort(sort === 'asc' ? (a, b) => a.price - b.price : sort === 'desc' ? (a, b) => b.price - a.price : sort === 'm2' ? (a, b) => b.m2 - a.m2 : newest);
  $('#vs-count').textContent = Number.isNaN(max) ? 'Escribe el precio solo con números, por ejemplo 900.000.000.' : plural(list.length, 'inmueble', 'inmuebles');
  $('#vs-none').hidden = list.length > 0;
  fill($('#vs-grid'), ...list.map(h => {
    const open = button('', () => show(h.id), 'vs-open'); open.append(picture(h.photo, '')); open.setAttribute('aria-label', `Ver ficha de ${h.title}`);
    return box('article', 'vs-card', open, heart(h, liked.has(h.id)), node('h3', h.title), node('p', `${h.deal} · ${h.area}, ${h.city}`), node('p', price(h), 'vs-price'), box('p', 'vs-facts', node('span', plural(h.rooms, 'habitación', 'habitaciones')), node('span', plural(h.baths, 'baño', 'baños')), node('span', `${h.m2.toLocaleString('es-CO')} m²`)));
  }));
  fill($('#vs-rows'), ...table.all().sort(newest).map(h => {
    const toggle = button(h.live ? 'Pausar' : 'Publicar', () => { table.save({ ...h, live: !h.live }); render(); notice(`${h.title}: ${h.live ? 'pausado, ya no aparece en el catálogo' : 'publicado de nuevo'}.`); }, 'sa-line-btn');
    toggle.setAttribute('aria-label', `${toggle.textContent} ${h.title}`);
    return box('li', '', box('div', '', node('b', h.title), node('small', `${h.id} · ${h.city} · ${price(h)}`)), node('span', h.live ? 'Publicado' : 'Pausado', 'sa-pill'), toggle);
  }));
}
function show(id: string) {
  const h = table.all().find(x => x.id === id);
  if (!h) return render();
  const fact = (k: string, v: string) => box('div', '', node('dt', k), node('dd', v));
  const others = ['habitacion', 'cocina', 'apartamento'].filter(p => p !== h.photo).slice(0, 2);
  $('#vs-sheet-t').textContent = h.title;
  fill($('#vs-sheet-body'), box('div', 'vs-shots', picture(h.photo, photos[h.photo]), ...others.map(o => picture(o, photos[o]))),
    node('p', `${h.type} en ${h.deal.toLowerCase()} · ${h.area}, ${h.city} · Código ${h.id}`), node('p', price(h), 'vs-price'),
    box('dl', '', fact('Habitaciones', String(h.rooms)), fact('Baños', String(h.baths)), fact('Área', `${h.m2.toLocaleString('es-CO')} m²`), fact('Parqueos', String(h.parking))),
    node('p', h.text), button('Pedir una visita', () => { sheet.close(); (window as any).sdOrder(`Hola Villa Serena, quiero visitar ${h.title} (${h.id}).\n${h.area}, ${h.city} · ${price(h)}\n\nNombre:\nDía que me sirve:`); }, 'sa-btn'));
  sheet.showModal(); sheet.scrollTop = 0;
}
search.addEventListener('input', render); search.addEventListener('submit', e => e.preventDefault());
$('#vs-favs').addEventListener('change', render); $('#vs-sort').addEventListener('change', render);
$('#vs-clear').addEventListener('click', () => { search.reset(); $<HTMLInputElement>('#vs-favs').checked = false; render(); (search.elements[0] as HTMLElement).focus(); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const p = pesos(val(form, 'price')), n = Object.fromEntries(['rooms', 'baths', 'm2', 'parking'].map(k => [k, amount(val(form, k))]));
  const error = !val(form, 'title') ? 'Escribe un título.' : !val(form, 'area') ? 'Escribe el barrio o sector.' : !(p > 0) ? 'Escribe el precio en pesos, solo números.' : !(n.m2 > 0 && n.m2 <= 999999) ? 'Escribe el área en metros cuadrados.' : [n.rooms, n.baths, n.parking].some(x => !(x <= 20)) ? 'Habitaciones, baños y parqueos van de 0 a 20.' : '';
  formError(form, error); if (error) return;
  const id = `VS-${Math.max(100, ...table.all().map(h => Number(h.id.slice(3)) || 0)) + 1}`;
  table.save({ id, title: val(form, 'title'), deal: val(form, 'deal') as Home['deal'], type: val(form, 'type'), city: val(form, 'city'), area: val(form, 'area'), price: p, rooms: n.rooms, baths: n.baths, m2: n.m2, parking: n.parking, photo: val(form, 'photo'), text: val(form, 'text') || 'Sin descripción por ahora.', live: true });
  form.reset(); render(); notice(`${id} publicado. Ya aparece en el catálogo.`);
});
$('[data-reset-data]').addEventListener('click', () => { table.reset(); favs.reset(); render(); notice('Volvimos a los datos de ejemplo.'); });
onOtherTab(render); initSampleDialogs(); render();
