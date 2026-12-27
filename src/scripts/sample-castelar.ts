import { $, $$, box, fill, formError, node, notice, plain } from './demo-core';
import { isIsoDay, isoDay, isText, onOtherTab, openTable } from './sample-db';
import { areas, slots } from '../data/samples/castelar';
import { initSampleDialogs } from './sample-ui';
type Ask = { id: string; area: string; name: string; text: string; day: string; slot: string; state: string };
const STATES = ['Nueva', 'Llamada hecha', 'En estudio', 'Cerrada'];
/** Next working day, counting from `days` ahead. */
const workday = (days: number) => { let d = days; while ([0, 6].includes(new Date(isoDay(d) + 'T12:00').getDay())) d++; return isoDay(d); };
const table = openTable<Ask>('castelar:consultas', 1, () => [
  { id: 'CA-218', area: 'Empresas', name: 'Panadería El Horno', text: 'Entra un socio nuevo y queremos dejar claros los aportes.', day: workday(1), slot: slots[0], state: 'Nueva' },
  { id: 'CA-217', area: 'Inmobiliario', name: 'Julián C.', text: 'Revisión de una promesa de compraventa.', day: workday(2), slot: slots[1], state: 'En estudio' },
], a => areas.some(x => x.id === a.area) && [a.name, a.text, a.slot].every(isText) && isIsoDay(a.day) && STATES.includes(a.state));
const longDay = (iso: string) => new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso + 'T12:00'));

// ---- Blog
let topic = 'Todos';
function filter() {
  const q = plain($<HTMLInputElement>('#ca-search').value); let shown = 0;
  $$('[data-post]').forEach(p => { p.hidden = !((topic === 'Todos' || p.dataset.topicOf === topic) && plain(p.textContent!).includes(q)); if (!p.hidden) shown++; });
  $('#ca-none').hidden = shown > 0;
}
$('#ca-search').addEventListener('input', filter);
$$('[data-topic]').forEach(b => b.addEventListener('click', () => { topic = b.dataset.topic!; $$('[data-topic]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); filter(); }));
$$('[data-read]').forEach(b => b.addEventListener('click', () => {
  const post = b.closest<HTMLElement>('[data-post]')!, dialog = $<HTMLDialogElement>('#ca-article');
  $('#ca-article-t').textContent = $('h3', post).textContent; fill($('#ca-article-body'), ...$$('[data-body] p', post).map(p => node('p', p.textContent!)));
  dialog.showModal(); dialog.scrollTop = 0;
}));

// ---- Guided request
const form = $<HTMLFormElement>('#ca-form'), steps = $$('[data-step]', form), next = $('#ca-next'), back = $('#ca-back');
const val = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value.trim();
let step = 0;
const dayField = form.elements.namedItem('day') as HTMLInputElement;
function go(to: number, focus = true) {
  step = to; formError(form);
  steps.forEach((s, i) => (s.hidden = i !== step));
  const done = step === steps.length;
  $('#ca-done').hidden = !done; back.hidden = step === 0 || done;
  next.textContent = done ? 'Hacer otra solicitud' : step === steps.length - 1 ? 'Enviar solicitud' : 'Continuar';
  $('#ca-step').textContent = done ? 'Solicitud recibida' : `Paso ${step + 1} de ${steps.length}`;
  dayField.min = isoDay(1); dayField.max = isoDay(60);
  if (focus) (done ? $('#ca-done-n') : (steps[step].querySelector<HTMLElement>('input:checked') ?? steps[step].querySelector<HTMLElement>('input,textarea'))!).focus();
}
const checks = [
  () => (val('area') ? '' : 'Elige un tema para continuar.'),
  () => (val('text').length >= 10 ? '' : 'Cuéntanos un poco más, al menos una frase.'),
  () => { const d = val('day'); return !val('name') ? 'Escribe un nombre.' : !isIsoDay(d) ? 'Elige un día para la llamada.' : d <= isoDay() || d > isoDay(60) ? 'Elige un día desde mañana y hasta dentro de 60 días.' : [0, 6].includes(new Date(d + 'T12:00').getDay()) ? 'Atendemos de lunes a viernes. Elige otro día.' : ''; },
];
back.addEventListener('click', () => go(step - 1));
form.addEventListener('submit', e => {
  e.preventDefault();
  if (step === steps.length) { form.reset(); return go(0); }
  const error = checks[step](); formError(form, error); if (error) return;
  if (step < steps.length - 1) return go(step + 1);
  const id = `CA-${Math.max(200, ...table.all().map(a => Number(a.id.slice(3)) || 0)) + 1}`;
  table.save({ id, area: val('area'), name: val('name'), text: val('text'), day: val('day'), slot: val('slot'), state: 'Nueva' });
  $('#ca-done-n').textContent = `Tu número es ${id}`; renderInbox(); go(steps.length);
});
$$('[data-area]').forEach(b => b.addEventListener('click', () => { go(0, false); $$<HTMLInputElement>('[name=area]', form).forEach(r => (r.checked = r.value === b.dataset.area)); $('#consulta').scrollIntoView(); $('[name=area]:checked', form).focus({ preventScroll: true }); }));

function renderInbox() {
  fill($('#ca-rows'), ...table.all().sort((a, b) => b.id.localeCompare(a.id, 'es', { numeric: true })).map(a => {
    const pick = node('select'); pick.setAttribute('aria-label', `Estado de ${a.id}`);
    pick.append(...STATES.map(s => { const o = node('option', s); o.selected = s === a.state; return o; }));
    pick.addEventListener('change', () => { table.save({ ...a, state: pick.value }); renderInbox(); notice(`${a.id}: ${pick.value.toLowerCase()}.`); $$('#ca-rows select').find(x => x.getAttribute('aria-label') === `Estado de ${a.id}`)?.focus(); });
    return box('li', '', box('div', '', node('b', `${a.id} · ${a.name}`), node('small', `${a.area} · llamar el ${longDay(a.day)}, ${a.slot.toLowerCase()}`), node('p', a.text)), pick);
  }));
}
$('[data-reset-data]').addEventListener('click', () => { table.reset(); renderInbox(); notice('Volvimos a los datos de ejemplo.'); });
onOtherTab(renderInbox); initSampleDialogs(); renderInbox(); go(0, false);
