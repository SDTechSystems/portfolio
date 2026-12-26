// Reads what a person typed: accents, spelling, abbreviations, numbers and diminutives.
// Pure functions, shared by every sample chatbot.
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const short: Record<string, string> = {
  q: 'que', k: 'que', ke: 'que', xq: 'porque', pq: 'porque', porq: 'porque', pa: 'para', pal: 'para', x: 'por', d: 'de', tmb: 'tambien', tb: 'tambien',
  bn: 'bien', cto: 'cuanto', qto: 'cuanto', cuant: 'cuanto', cuanta: 'cuanto', cuantos: 'cuanto', cuantas: 'cuanto', info: 'informacion', domi: 'domicilio', domis: 'domicilio',
  porfa: 'favor', porfis: 'favor', pls: 'favor', wpp: 'whatsapp', wsp: 'whatsapp', ws: 'whatsapp', cel: 'celular', dir: 'direccion', sab: 'sabado', dom: 'domingo', msj: 'mensaje', grax: 'gracias', finde: 'fin de semana',
};
const numbers: Record<string, string> = Object.fromEntries('cero,uno,dos,tres,cuatro,cinco,seis,siete,ocho,nueve,diez,once,doce'.split(',').map((w, i) => [w, String(i)]).slice(2));

/** Lower case words without accents or signs. Amounts become plain digits: "50 mil", "50k" and "$50.000" are 50000. */
export function words(text: string): string[] {
  const s = fold(text.slice(0, 400)).replace(/×/g, 'x')
    .replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d+)\s*(?:k|mil|lucas|luquitas)\b/g, (_, n) => `${n}000`)
    .replace(/(\d)(anos?|anitos|meses|mes|cm|am|pm)\b/g, '$1 $2')
    .replace(/([a-z])\1{2,}/g, '$1').replace(/([aeiou])\1+\b/g, '$1');
  return (s.match(/\d+x\d+|[a-z]+|\d+/g) ?? []).flatMap(w => (Object.hasOwn(short, w) ? short[w] : Object.hasOwn(numbers, w) ? numbers[w] : w).split(' '));
}
/** Separate questions inside one message: "¿cuánto vale? y hacen envíos". */
export const clauses = (text: string): string[] => fold(text.slice(0, 400)).split(/[?¿!¡;\n]+|[.,](?!\d)|\by\b|\btambien\b|\bademas\b/).map(s => s.trim()).filter(Boolean);

/** How a word sounds in Latin American Spanish, so "embio" and "envío" agree. */
const sound = (w: string) => w.replace(/h/g, '').replace(/v/g, 'b').replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])|z/g, 's').replace(/ck|c|q/g, 'k').replace(/ll/g, 'y').replace(/m(?=[bp])/g, 'n').replace(/x/g, 's').replace(/ge/g, 'je').replace(/gi/g, 'ji').replace(/w/g, 'gu');
/** The word itself plus its singular and the word behind a diminutive ("gorrito", "baratico"). */
const forms = (w: string): string[] => {
  const out = [w];
  if (w.length > 3 && w.endsWith('s')) out.push(w.slice(0, -1));
  if (w.length > 4 && w.endsWith('es')) out.push(w.slice(0, -2));
  const small = w.match(/^(.{3,}?)(?:ec|c)?(?:it|ic)([oa])s?$/);
  if (small) for (const root of new Set([small[1], small[1].replace(/qu$/, 'c').replace(/gu$/, 'g')])) out.push(root + small[2], root + 'e', root);
  return out;
};
/** "envi*" is a prefix; anything else is a whole word (plural and diminutive included). */
export const matches = (word: string, pattern: string): boolean => {
  if (/^\d/.test(word)) return word === pattern;
  const prefix = pattern.endsWith('*'), p = sound(prefix ? pattern.slice(0, -1) : pattern);
  return forms(word).some(f => { const s = sound(f); return prefix ? f.startsWith(pattern.slice(0, -1)) || s.startsWith(p) : s === p; });
};
function distance(a: string, b: string): number {
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last; last = row;
  }
  return last[b.length];
}
/** Everyday words that look like a typo of another one but are not. */
const real = new Set('medias media medio casas casado carta cartas cara caro cuenta cuentas cuento parte partes partido horno hombre hombro pasta paste pastel tarea tareas tienda tiendas cambio camino ventana vestir rosa mesas messi corea tarta piso precioso colorado'.split(' '));
/** A typo of `pattern`: one slip in words of five letters or more, two from nine. The first sound must agree. */
export const nearly = (word: string, pattern: string): boolean => {
  const prefix = pattern.endsWith('*'), p = sound(prefix ? pattern.slice(0, -1) : pattern), w = sound(word);
  if (real.has(word) || w.length < 5 || p.length < (prefix ? 6 : 5) || w[0] !== p[0]) return false;
  const limit = Math.min(w.length, p.length) >= 9 ? 2 : 1;
  const tries = prefix ? [p.length - 1, p.length, p.length + 1].map(n => w.slice(0, n)) : [w, w.replace(/s$/, '')];
  return tries.some(t => distance(t, p) <= limit);
};
