import { $, $$, amount, formError } from './demo-core';
import { cop } from './sample-db';
import { createStore } from './sample-store';
import { BASE_PRICE, bases, extras, round, sizes } from '../data/samples/fosforo';
const where = $<HTMLFormElement>('#fo-where'), field = (n: string) => where.elements.namedItem(n) as HTMLInputElement;
const place = () => (where.elements.namedItem('where') as RadioNodeList).value;
const options = { greeting: 'Hola Fósforo, quiero pedir:', closing: () => [place() === 'mesa' ? `Mesa: ${amount(field('mesa').value)}` : `Domicilio: ${field('casa').value.trim()}`] };
// Runs before the store's own checkout listener: without a table or address the order is not sent.
$('[data-checkout]').addEventListener('click', e => {
  const table = amount(field('mesa').value);
  const error = place() === 'mesa' ? (table >= 1 && table <= 30 ? '' : 'Escribe tu número de mesa, del 1 al 30.') : field('casa').value.trim() ? '' : 'Escribe la dirección de entrega.';
  formError(where, error);
  if (error) { e.stopImmediatePropagation(); field(place()).focus(); }
});
const store = createStore(options);
const swap = () => { $('#fo-mesa').hidden = place() !== 'mesa'; $('#fo-casa').hidden = place() === 'mesa'; formError(where); };
where.addEventListener('change', e => { if ((e.target as HTMLInputElement).name === 'where') swap(); });
where.addEventListener('submit', e => e.preventDefault());
const mesa = amount(new URLSearchParams(location.search).get('mesa') ?? '');
if (mesa >= 1 && mesa <= 30) { field('mesa').value = String(mesa); const p = $('#fo-table'); p.hidden = false; p.textContent = `Estás en la mesa ${mesa}. Pide desde aquí y te lo llevamos.`; }

let size = 1;
$$('[data-size]').forEach(b => b.addEventListener('click', () => {
  size = Number(b.dataset.size);
  $$('[data-size]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  $$('[data-price-of]').forEach(p => (p.textContent = cop(round(Number(p.dataset.priceOf) * sizes[size].factor))));
}));
$$('[data-pizza]').forEach(b => b.addEventListener('click', () => {
  const price = Number($('[data-price-of]', b).dataset.priceOf);
  store.add(b.dataset.pizza!, sizes[size].name, round(price * sizes[size].factor));
}));

// ---- Build your pizza
const form = $<HTMLFormElement>('#fo-form'), pie = document.querySelector<SVGSVGElement>('#fo-pie')!;
const picked = () => ({ size: Number((form.elements.namedItem('size') as RadioNodeList).value), base: Number((form.elements.namedItem('base') as RadioNodeList).value), extras: $$<HTMLInputElement>('[name=extra]:checked', form).map(x => Number(x.value)) });
const svg = (tag: string, attrs: Record<string, string | number>) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, String(v))); return e; };
const shape = (kind: string, x: number, y: number, a: number, color: string) => {
  const t = `translate(${x} ${y}) rotate(${a})`, c = { fill: color, transform: t, stroke: '#0003', 'stroke-width': 1.5 };
  return kind === 'big' ? svg('circle', { r: 21, ...c }) : kind === 'dot' ? svg('circle', { r: 13, ...c }) : kind === 'small' ? svg('circle', { r: 6, ...c }) : kind === 'square' ? svg('rect', { x: -13, y: -10, width: 26, height: 20, rx: 4, ...c })
    : kind === 'ring' ? svg('circle', { ...c, r: 9, fill: 'none', stroke: color, 'stroke-width': 7 }) : kind === 'leaf' ? svg('path', { d: 'M-18 0Q0-15 18 0Q0 15-18 0Z', ...c }) : svg('path', { d: 'M-15 6A15 15 0 0 1 15 6L6 6 6 15-6 15-6 6Z', ...c });
};
const priceNow = () => { const p = picked(); return round((BASE_PRICE + p.extras.reduce((n, i) => n + extras[i].price, 0)) * sizes[p.size].factor); };
function draw() {
  const p = picked(), scale = [0.76, 0.88, 1][p.size], g = svg('g', { transform: `translate(200 200) scale(${scale})` });
  g.append(svg('circle', { r: 192, fill: '#c98443' }), svg('circle', { r: 184, fill: '#e9b46c' }), svg('circle', { r: 160, fill: bases[p.base].color }), svg('circle', { r: 150, fill: '#fff0bd', opacity: 0.88 }));
  // Golden-angle spiral: toppings spread evenly and stay put when another one is added.
  p.extras.forEach((i, k) => { for (let n = 0; n < 9; n++) { const s = n * 5 + k, a = s * 2.39996 + 0.5, r = 142 * Math.sqrt((s + 0.6) / 45); g.append(shape(extras[i].shape, Math.cos(a) * r, Math.sin(a) * r, (s * 47) % 360, extras[i].color)); } });
  for (let n = 0; n < sizes[p.size].slices / 2; n++) { const a = (n * Math.PI * 2) / sizes[p.size].slices; g.append(svg('line', { x1: -Math.cos(a) * 184, y1: -Math.sin(a) * 184, x2: Math.cos(a) * 184, y2: Math.sin(a) * 184, stroke: '#7a451c', 'stroke-width': 2, opacity: 0.45 })); }
  pie.replaceChildren(g);
  pie.setAttribute('aria-label', `Tu pizza: ${sizes[p.size].name.toLowerCase()}, base de ${bases[p.base].name.toLowerCase()}${p.extras.length ? ', con ' + p.extras.map(i => extras[i].name.toLowerCase()).join(', ') : ''}`);
  $('#fo-price').textContent = cop(priceNow());
}
form.addEventListener('change', e => {
  const box = e.target as HTMLInputElement, over = picked().extras.length > 5;
  if (over) box.checked = false;
  $('#fo-limit').hidden = !over; $('#fo-limit').textContent = over ? 'Van máximo 5 ingredientes. Quita uno para cambiarlo.' : '';
  draw();
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const p = picked();
  store.add('tu-pizza', [sizes[p.size].name, `base de ${bases[p.base].name.toLowerCase()}`, ...p.extras.map(i => extras[i].name.toLowerCase())].join(', '), priceNow());
});
draw();
