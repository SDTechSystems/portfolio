// Form pieces of the panel. A valid value goes to the draft while typing; an invalid one explains
// itself and leaves the last good value in place.
import { box, button, fill, node, notice } from '../demo-core';
import { photos } from '../pompon-db';
import { photoSrc } from '../pompon-view';
import { builtInPhotos, categories, HOME, linkTarget, tints, type Item, type Tint } from '../../data/samples/pompon';
import { addPhoto, now, photoIds } from './state';
export const base = document.getElementById('pn')!.dataset.base!;
export const srcOf = (id: string) => photoSrc({ base, photos: x => photos.all().find(p => p.id === x)?.src ?? '' }, id);
export const thumb = (id: string) => { const src = srcOf(id); if (!src) return box('span', 'pn-thumb is-empty'); const i = node('img', '', 'pn-thumb'); i.src = src; i.alt = ''; i.width = i.height = 64; return i; };
let n = 0;
/** Label, control, hint and error, tied together for assistive technology. */
function wrap(label: string, control: HTMLElement, hint = '') {
  const id = `f${++n}`, tip = node('small', hint, 'pn-hint'), err = node('small', '', 'pn-err');
  control.id = id; tip.id = `${id}h`; err.id = `${id}e`; err.setAttribute('role', 'alert'); err.hidden = true; tip.hidden = !hint;
  const lab = node('label', label); lab.htmlFor = id;
  control.setAttribute('aria-describedby', `${tip.id} ${err.id}`);
  const say = (message = '') => { err.textContent = message; err.hidden = !message; if (message) control.setAttribute('aria-invalid', 'true'); else control.removeAttribute('aria-invalid'); };
  return { el: box('div', 'pn-field', lab, control, tip, err), say };
}
type Text = { label: string; value: string; max: number; set: (v: string) => void; hint?: string; rows?: number; check?: (v: string) => string; numeric?: boolean; type?: 'date'; options?: string[] };
/** `check` returns the reason a value is not accepted, or an empty string. */
export function textField(o: Text) {
  const input = o.rows ? node('textarea') : node('input');
  if (input instanceof HTMLTextAreaElement) input.rows = o.rows!; else { input.type = o.type ?? 'text'; if (o.numeric) input.inputMode = 'numeric'; }
  if (!o.type) input.maxLength = o.max; input.value = o.value; input.autocomplete = 'off';
  const w = wrap(o.label, input, o.hint);
  if (o.options) { const list = node('datalist'); list.id = `${input.id}l`; list.append(...o.options.map(v => { const x = node('option'); x.value = v; return x; })); input.setAttribute('list', list.id); w.el.append(list); }
  const apply = () => { const v = o.rows ? input.value : input.value.trim(), bad = o.check?.(v) ?? ''; w.say(bad); if (!bad) o.set(v); };
  input.addEventListener('input', apply);
  return Object.assign(w.el, { recheck: apply, input });
}
/** "$ 74.900", "74900" or "74,900" → 74900. NaN when it is not a whole amount. */
export const price = (s: string) => { const v = s.replace(/[\s$]/g, ''); return /^\d{1,8}$/.test(v) || /^\d{1,3}([.,]\d{3}){1,2}$/.test(v) ? Number(v.replace(/[.,]/g, '')) : NaN; };
export function selectField(label: string, options: [string, string][], value: string, set: (v: string) => void, hint = '') {
  const s = node('select'); s.append(...options.map(([v, t]) => { const x = node('option', t); x.value = v; x.selected = v === value; return x; }));
  s.addEventListener('change', () => set(s.value));
  return wrap(label, s, hint).el;
}
export function toggle(label: string, on: boolean, set: (v: boolean) => void, hint = '') {
  const i = node('input'); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = on; i.addEventListener('change', () => set(i.checked));
  const text = box('span', '', node('b', label), hint && node('small', hint));
  return box('label', 'pn-toggle', i, text);
}
/** Choice shown as cards or swatches. */
export function choice(label: string, name: string, options: { value: string; text: string; look?: HTMLElement }[], value: string, set: (v: string) => void) {
  return box('fieldset', 'pn-choice', node('legend', label), ...options.map(o => {
    const i = node('input'); i.type = 'radio'; i.name = name; i.value = o.value; i.checked = o.value === value; i.addEventListener('change', () => set(o.value));
    return box('label', '', i, o.look, node('span', o.text));
  }));
}
const swatch = (color: string) => { const s = box('i', 'pn-swatch'); s.style.background = color; return s; };
export const swatches = (...colors: string[]) => box('span', 'pn-swatches', ...colors.map(swatch));
export const tintField = (value: Tint, set: (v: Tint) => void) => choice('Color de fondo', `tint${++n}`, Object.entries(tints).map(([v, t]) => ({ value: v, text: t.name, look: swatches(v === 'crema' ? '#FFF8EC' : t.bg) })), value, v => set(v as Tint));
export function linkField(value: string, set: (v: string) => void) {
  const c = now(), options: [string, string][] = [['tienda', 'Toda la tienda'], ...categories(c).map(x => [`cat:${x}`, `Categoría: ${x}`] as [string, string]), ...c.pages.filter(p => p.visible && p.id !== HOME).map(p => [`page:${p.id}`, `Página: ${p.title}`] as [string, string])];
  const t = linkTarget(c, value), lost = value !== 'tienda' && t.page === HOME && !t.cat;
  if (lost) options.unshift([value, 'Ya no existe (lleva a la tienda)']);
  return selectField('El botón lleva a', options, value, set);
}
/** Library of photos plus upload. */
export function photoField(label: string, value: string, set: (id: string) => void, none = '') {
  // With `none` (the logo) only the visitor's own photos are offered.
  const ids = () => none ? photoIds().filter(id => !builtInPhotos[id]) : photoIds();
  let current = value;
  const file = node('input'), err = node('p', '', 'pn-err'), grid = box('div', 'pn-photos'), up = box('label', 'pn-upload', file, node('span', 'Subir foto'));
  file.type = 'file'; file.accept = 'image/jpeg,image/png,image/webp'; err.setAttribute('role', 'alert'); err.hidden = true;
  const pick = (id: string) => { current = id; set(id); draw(); grid.querySelector<HTMLElement>('[aria-pressed=true]')?.focus(); };
  const draw = () => fill(grid, none && (() => { const b = button(none, () => pick(''), 'pn-photo is-none'); b.setAttribute('aria-pressed', String(!current)); return b; })(), ...ids().map((id, i) => {
    const b = button('', () => pick(id), 'pn-photo'); b.append(thumb(id)); b.setAttribute('aria-pressed', String(id === current)); b.setAttribute('aria-label', builtInPhotos[id] ? `Foto: ${builtInPhotos[id]}` : `Foto subida ${i + 1 - (none ? 0 : Object.keys(builtInPhotos).length)}`); return b;
  }));
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    err.hidden = true; up.classList.add('is-busy');
    try { pick(await addPhoto(f)); notice('Foto lista.'); } catch (e) { err.textContent = (e as Error).message; err.hidden = false; }
    up.classList.remove('is-busy'); file.value = '';
  });
  draw();
  const g = box('div', 'pn-field pn-photofield', node('b', label), up, grid, err); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
  return g;
}
/** Rows of short texts (questions, table rows). */
export function itemsField(label: string, columns: { key: keyof Item; label: string; long?: boolean }[], value: Item[], add: string, set: (rows: Item[]) => void) {
  let rows = structuredClone(value);
  const list = box('div', 'pn-items');
  const send = () => set(structuredClone(rows));
  const draw = (focus = -1) => {
    fill(list, ...rows.map((r, i) => {
      const x = button('✕', () => { rows = rows.filter((_, j) => j !== i); send(); draw(Math.min(i, rows.length - 1)); }, 'pn-icon'); x.setAttribute('aria-label', `Quitar fila ${i + 1}`);
      return box('div', `pn-item is-${columns.length}`, ...columns.map(c => {
        const f = c.long ? node('textarea') : node('input'); f.maxLength = c.long ? 600 : 120; f.value = r[c.key]; f.autocomplete = 'off'; f.setAttribute('aria-label', `${c.label}, fila ${i + 1}`); f.placeholder = c.label;
        f.addEventListener('input', () => { rows[i] = { ...rows[i], [c.key]: f.value }; send(); }); return f;
      }), x);
    }));
    if (focus >= 0) list.children[focus]?.querySelector<HTMLElement>('input,textarea')?.focus();
  };
  draw();
  return box('div', 'pn-field', node('b', label), list, button(add, () => { if (rows.length >= 30) return notice('Hasta 30 filas.'); rows.push({ a: '', b: '', c: '' }); send(); draw(rows.length - 1); }, 'pn-btn'));
}
