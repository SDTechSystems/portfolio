import { $, $$, box, button, fill, formError, node, notice } from './demo-core';
import { cop, isCount, isIsoDay, isoDay, isText, onOtherTab, openTable } from './sample-db';
import { EXTRA_GUEST, rooms } from '../data/samples/magnolia';
import { initSampleDialogs } from './sample-ui';
/** `from` is the first night and `to` the departure day, so `to` itself is free for the next guest. */
type Booking = { id: string; room: string; from: string; to: string; guests: number; name: string; total: number };
const find = (id: string) => rooms.find(r => r.id === id)!;
const parse = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (iso: string, days: number) => isoDay(days, parse(iso));
const nightsBetween = (from: string, to: string) => { const out: string[] = []; for (let d = from; d < to && out.length < 400; d = add(d, 1)) out.push(d); return out; };
const cost = (room: string, nights: number, guests: number) => nights * (find(room).price + Math.max(0, guests - 2) * EXTRA_GUEST);
const seedRow = (id: string, room: string, start: number, nights: number, guests: number, name: string): Booking => ({ id, room, from: isoDay(start), to: isoDay(start + nights), guests, name, total: cost(room, nights, guests) });
const table = openTable<Booking>('hacienda-magnolia:reservas', 1, () => [seedRow('R-301', 'patio', 3, 2, 2, 'Laura G.'), seedRow('R-302', 'suite', 1, 3, 2, 'Andrés P.'), seedRow('R-303', 'cabana', 5, 4, 4, 'Familia Ortiz'), seedRow('R-304', 'patio', 11, 3, 1, 'Sofía M.'), seedRow('R-305', 'suite', 9, 2, 3, 'Daniel V.')],
  b => !!find(b.room) && isIsoDay(b.from) && isIsoDay(b.to) && b.from < b.to && isCount(b.guests) && isCount(b.total) && isText(b.name));
const today = () => isoDay(), last = () => isoDay(365);
const busy = (room: string) => new Set(table.all().filter(b => b.room === room).flatMap(b => nightsBetween(b.from, b.to)));
const long = (iso: string) => new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(parse(iso));
const short = (iso: string) => new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).format(parse(iso));
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
let room = rooms[0].id, from = '', to = '', month = 0;
const form = $<HTMLFormElement>('#hm-form'), guests = form.elements.namedItem('guests') as HTMLSelectElement, name = form.elements.namedItem('name') as HTMLInputElement;
const TAKEN = 'En esas fechas hay noches ocupadas. Elige una salida anterior u otra llegada.';

function pick(day: string) {
  const taken = busy(room); let error = '';
  if (day < today() || day > last()) error = 'Elige un día de hoy en adelante, máximo a un año.';
  else if (from && !to && day > from) { if (nightsBetween(from, day).some(n => taken.has(n))) error = TAKEN; else to = day; }
  else if (taken.has(day)) error = 'Esa noche ya está reservada. Elige otra.';
  else { from = day; to = ''; }
  formError(form, error); render();
  $(`[data-day="${day}"]`)?.focus();
}
function render() {
  const taken = busy(room), now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + month, 1), count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  $('#hm-month').textContent = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(first);
  $<HTMLButtonElement>('#hm-prev').disabled = month === 0; $<HTMLButtonElement>('#hm-next').disabled = month === 12;
  fill($('#hm-days'), ...Array.from({ length: count }, (_, i) => {
    const day = isoDay(i, first), past = day < today() || day > last(), full = taken.has(day), mine = day === from || (!!to && day >= from && day <= to);
    const b = button(String(i + 1), () => pick(day), mine ? 'is-mine' : past ? 'is-past' : full ? 'is-busy' : '');
    b.dataset.day = day; if (!i) b.style.gridColumnStart = String(((first.getDay() + 6) % 7) + 1);
    // The first taken night can still be a departure day, so taken days stay clickable while choosing it.
    if (past || (full && !(from && !to && day > from))) b.setAttribute('aria-disabled', 'true');
    b.setAttribute('aria-label', `${long(day)}, ${day === from ? 'llegada' : day === to ? 'salida' : mine ? 'en tu estadía' : past ? 'no disponible' : full ? 'ocupada' : 'libre'}`);
    return b;
  }));
  $$('[data-pick]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pick === room)));
  const keep = Math.min(Number(guests.value) || 2, find(room).max);
  fill(guests, ...Array.from({ length: find(room).max }, (_, i) => { const o = node('option', plural(i + 1, 'persona')); o.value = String(i + 1); return o; })); guests.value = String(keep);
  $('#hm-hint').textContent = !from ? 'Toca el día de llegada en el calendario.' : !to ? `Llegada: ${long(from)}. Ahora toca el día de salida.` : `Del ${long(from)} al ${long(to)}.`;
  const n = to ? nightsBetween(from, to).length : 0, row = (k: string, v: string, total = false) => box('div', total ? 'is-total' : '', node('dt', k), node('dd', v));
  fill($('#hm-sum'), row(find(room).name, n ? plural(n, 'noche') : '—'), row('Total', n ? cop(cost(room, n, keep)) : '$0', true));
  const rows = table.all().filter(b => b.to >= today()).sort((a, b) => a.from.localeCompare(b.from));
  fill($('#hm-rows'), ...(rows.length ? rows.map(b => {
    const cancel = button('Cancelar', () => { table.remove(b.id); render(); notice(`${b.id} cancelada. Sus noches quedaron libres.`); }, 'sa-line-btn'); cancel.setAttribute('aria-label', `Cancelar reserva ${b.id}`);
    return box('li', '', box('div', '', node('b', `${b.id} · ${b.name}`), node('small', `${find(b.room).name} · ${plural(b.guests, 'persona')}`), node('small', `${short(b.from)} a ${short(b.to)}`)), node('b', cop(b.total)), cancel);
  }) : [node('li', 'No hay reservas próximas.')]));
}
const choose = (id: string) => { room = id; from = to = ''; formError(form); render(); };
$$('[data-pick]').forEach(b => b.addEventListener('click', () => choose(b.dataset.pick!)));
$$('[data-room]').forEach(b => b.addEventListener('click', () => { choose(b.dataset.room!); $('#reservar').scrollIntoView(); $(`[data-pick="${room}"]`).focus({ preventScroll: true }); }));
$('#hm-prev').addEventListener('click', () => { month--; render(); }); $('#hm-next').addEventListener('click', () => { month++; render(); });
guests.addEventListener('change', render);
form.addEventListener('submit', e => {
  e.preventDefault();
  const nights = to ? nightsBetween(from, to) : [], taken = busy(room);
  const error = !nights.length ? 'Elige la llegada y la salida en el calendario.' : nights.some(n => taken.has(n)) ? TAKEN : !name.value.trim() ? 'Escribe un nombre para la reserva.' : '';
  if (error === TAKEN) { from = to = ''; render(); }
  formError(form, error); if (error) return;
  const id = `R-${Math.max(300, ...table.all().map(b => Number(b.id.slice(2)) || 0)) + 1}`, g = Number(guests.value);
  table.save({ id, room, from, to, guests: g, name: name.value.trim(), total: cost(room, nights.length, g) });
  $('#hm-done-text').textContent = `Reserva ${id}: ${find(room).name}, ${plural(nights.length, 'noche')}, del ${long(from)} al ${long(to)}.`;
  from = to = ''; form.reset(); render(); $<HTMLDialogElement>('#hm-done').showModal();
});
$('[data-reset-data]').addEventListener('click', () => { table.reset(); from = to = ''; render(); notice('Volvimos a los datos de ejemplo.'); });
onOtherTab(render); initSampleDialogs(); render();
