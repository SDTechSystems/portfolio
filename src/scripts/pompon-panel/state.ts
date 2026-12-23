// The draft being edited: every change is saved at once, can be undone, and reaches the store only
// when it is published.
import { notice } from '../demo-core';
import { builtInPhotos, HOME, type Content } from '../../data/samples/pompon';
import { draft, photos, published, read, versions } from '../pompon-db';
export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const copy = (c: Content): Content => structuredClone(c);
let content = copy(read(draft)), undoStack: Content[] = [], lastKey = '', lastAt = 0;
let listener = () => {};
export const now = () => content;
export const onChange = (fn: () => void) => { listener = fn; };
const save = () => { if (!draft.save(content)) notice('Tu navegador no dejó guardar el cambio. Se perderá al cerrar la página.'); listener(); };
/** Changes the draft. Typing in the same field (`key`) counts as one step to undo. */
export function edit(key: string, change: (c: Content) => void) {
  const at = Date.now();
  if (!key || key !== lastKey || at - lastAt > 2500) undoStack = [...undoStack, copy(content)].slice(-40);
  lastKey = key; lastAt = at;
  content = copy(content); change(content); save();
}
export const canUndo = () => undoStack.length > 0;
export function undo() { const last = undoStack.pop(); if (last) { content = last; lastKey = ''; save(); } }
/** Another tab changed the draft. */
export function reload() { const fresh = read(draft); if (JSON.stringify(fresh) === JSON.stringify(content)) return false; content = copy(fresh); undoStack = []; listener(); return true; }
export const move = <T extends { id: string }>(rows: T[], id: string, by: number) => { const i = rows.findIndex(r => r.id === id), j = i + by; if (i >= 0 && rows[j]) [rows[i], rows[j]] = [rows[j], rows[i]]; };

/** What publishing would change, in plain words. */
export function pending(): string[] {
  const old = read(published), out: string[] = [];
  const compare = (kind: string, before: { id: string }[], after: { id: string }[], name: (x: any) => string) => {
    for (const x of after) { const was = before.find(y => y.id === x.id); if (!was) out.push(`${kind} nuevo: ${name(x)}`); else if (JSON.stringify(was) !== JSON.stringify(x)) out.push(`${kind} editado: ${name(x)}`); }
    for (const x of before) if (!after.some(y => y.id === x.id)) out.push(`${kind} eliminado: ${name(x)}`);
    const ids = (a: { id: string }[], b: { id: string }[]) => a.filter(x => b.some(y => y.id === x.id)).map(x => x.id).join();
    if (ids(before, after) !== ids(after, before)) out.push(`Orden de ${kind.toLowerCase()}s`);
  };
  compare('Producto', old.products, content.products, p => p.name);
  compare('Banner', old.banners, content.banners, b => b.title);
  compare('Página', old.pages, content.pages, p => p.title);
  if (JSON.stringify(old.look) !== JSON.stringify(content.look)) out.push('Apariencia de la tienda');
  return out.map(s => s.replace(/^Página (nuevo|editado|eliminado)/, (_, w) => `Página ${w.slice(0, -1)}a`));
}
/** Reasons not to publish yet. */
export const problems = () => content.products.filter(p => p.visible && !p.price).map(p => ({ text: `${p.name} no tiene precio.`, href: `#productos/${encodeURIComponent(p.id)}` }));
export function publish() {
  const old = read(published);
  const kept = versions.save({ id: uid('v'), at: new Date().toISOString(), content: old });
  for (const v of versions.all().slice(0, -5)) versions.remove(v.id);
  if (kept && published.save(copy(content))) { listener(); return true; }
  notice('No se pudo publicar: el navegador no tiene espacio o no deja guardar.'); return false;
}
export const discard = () => edit('', c => Object.assign(c, copy(read(published))));
export const restore = (id: string) => { const v = versions.all().find(x => x.id === id); if (v) edit('', c => Object.assign(c, copy(v.content))); };

// ---- Photos the visitor uploads: reduced here, stored in this browser.
/** Removes uploaded photos that nothing uses, to free space. */
export function cleanPhotos() {
  const used = JSON.stringify([content, undoStack, read(published), versions.all()]);
  for (const p of photos.all()) if (!used.includes(p.id)) photos.remove(p.id);
}
export async function addPhoto(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Usa una foto JPG, PNG o WebP.');
  if (file.size > 20_000_000) throw new Error('Esa foto pesa más de 20 MB. Usa una más liviana.');
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error('No pudimos abrir ese archivo como foto. Prueba con otra.'); }
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let src = canvas.toDataURL('image/webp', 0.8);
  if (!src.startsWith('data:image/webp')) { ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); src = canvas.toDataURL('image/jpeg', 0.82); }
  const id = uid('foto');
  if (!photos.save({ id, src })) { photos.remove(id); cleanPhotos(); if (!photos.save({ id, src })) { photos.remove(id); throw new Error('No queda espacio en este navegador para otra foto. Quita alguna que no uses.'); } }
  return id;
}
export const photoIds = () => [...Object.keys(builtInPhotos), ...photos.all().map(p => p.id)];
export const pageOf = (id: string) => content.pages.find(p => p.id === id) ?? content.pages.find(p => p.id === HOME)!;
