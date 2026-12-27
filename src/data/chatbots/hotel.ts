// What any hotel is asked: rooms, how much a stay costs for some nights and people, and dates.
import type { Read, Topic } from '../../scripts/chatbot/engine';
import { cop } from '../../scripts/sample-db';
import { list } from './comun';

/** For questions about dates: "está libre el 14 de febrero". */
export const MONTHS = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|navidad|puente|semana|fin|hoy|manana';
export type Room = { key: string; name: string; price: number; max: number; text: string; /** Words people use for it. */ when: string[]; photo?: { src: string; alt: string } };
type Hotel = { rooms: Room[]; /** Per night, for each guest after the second. */ extra: number; greeting: string; link: { label: string; href: string }; ALL: string; BOOK: string };
const follow = ['cuanto', 'precio', 'vale', 'valen', 'cuesta', 'valor', 'noche*', 'persona*', 'tiene', 'trae', 'incluye', 'caben', 'huesped*', 'tarifa', 'disponible*'];

/** Nights and guests in this message or in the last ones: "somos 4", "tres noches", "con mi esposa". */
export function stay(read: Read) {
  let nights: number | undefined, guests: number | undefined;
  for (const w of [read.words, ...read.heard]) {
    const text = w.join(' '), couple = /\b(parej\w+|espos[oa]|novi[oa]|marido|los dos|luna de miel|aniversario)\b/.test(text);
    nights ??= Number(text.match(/\b(\d{1,2}) noches?\b/)?.[1]) || (Number(text.match(/\b(\d{1,2}) dias\b/)?.[1]) - 1) || (/\buna noche\b/.test(text) ? 1 : /\bfin de semana\b/.test(text) ? 2 : undefined);
    guests ??= Number(text.match(/\b(\d{1,2}) (?:personas?|adultos?|huespedes)\b/)?.[1] ?? text.match(/\b(?:somos|vamos|para) (\d{1,2})\b(?=$| (?:y|con|en|el|la|una|este|esta|por|que|cuanto|precio)\b)/)?.[1]) || (couple ? 2 : undefined);
  }
  return { nights, guests };
}
const people = (n: number) => `${n} persona${n === 1 ? '' : 's'}`, time = (n: number) => `${n} noche${n === 1 ? '' : 's'}`;

export function hotel({ rooms, extra, greeting, link, ALL, BOOK }: Hotel): Topic[] {
  const night = (r: Room, guests = 2) => r.price + Math.max(0, guests - 2) * extra;
  const most = Math.max(...rooms.map(r => r.max));
  /** What is still missing to give a total. */
  const missing = (nights?: number, guests?: number) => !guests && !nights ? '¿Cuántas personas son y cuántas noches?' : !guests ? '¿Cuántas personas son?' : !nights ? '¿Cuántas noches se quedan?' : '¿Qué fechas tienes en mente?';
  const message = (room: string, nights?: number, guests?: number) => `${greeting}\nHabitación: ${room}\nNoches: ${nights ?? ''}\nPersonas: ${guests ?? ''}\nFecha de llegada: `;
  return [
    ...rooms.map((r): Topic => ({ id: 'producto', key: r.key, weight: 1.2, ask: `¿Cuánto vale ${r.name}?`, when: r.when, follow, say: read => {
      const { nights, guests } = stay(read), price = `${r.name} vale ${cop(r.price)} por noche para dos personas, con desayuno.`;
      if (guests && guests > r.max) return { text: `En ${r.name} caben hasta ${people(r.max)}. ${rooms.some(x => x.max >= guests) ? `Para ${guests} te sirve ${list(rooms.filter(x => x.max >= guests).map(x => x.name))}.` : 'Para ese grupo necesitas más de una habitación; el equipo te la arma.'}`, options: rooms.filter(x => x.max >= guests).map(x => `¿Cuánto vale ${x.name}?`), person: message(r.name, nights, guests) };
      const total = nights || (guests && guests > 2) ? ` Para ${people(guests ?? 2)}${nights ? ` y ${time(nights)}, serían ${cop(night(r, guests) * nights)}` : `, serían ${cop(night(r, guests))} por noche`}.` : '';
      return { text: `${price} ${r.text} Caben hasta ${people(r.max)}.${total}\n${missing(nights, guests)}`, options: [BOOK, ALL], link, person: message(r.name, nights, guests), photo: r.photo };
    } })),
    { id: 'habitaciones', ask: ALL, when: ['habitacion*|cuarto*|suite*', 'que habitacion*|cuarto*|suite*', 'tarifa*', '=precios', 'lista =precios', 'cuanto noche', 'cuanto hospedaje|quedarse|hospedarse|dormir|estadia', 'hospedaje|alojamiento|estadia', 'hosped*|quedar*|aloj*', 'opciones habitacion*', 'noche*', 'pasar noche*|fin semana', 'familia*|ninos caben|habitacion*|cuarto*', 'huesped* adicional|extra', 'persona* extra|adicional'],
      also: read => { if (read.has('llen*|disponib*|cupo*|ocupad*')) return 0; const { nights, guests } = stay({ ...read, heard: [] }); return (nights ? 1.2 : 0) + (guests && !/\b(espos[oa]|novi[oa]|marido|parej\w+|aniversario|luna de miel)\b/.test(read.words.join(' ')) ? 1.2 : 0); }, say: read => {
        const { nights, guests } = stay(read), fit = rooms.filter(r => r.max >= (guests ?? 1));
        if (!fit.length) return { text: `Cada habitación recibe hasta ${people(most)}. Para ${guests} necesitas más de una, y el equipo te la arma. ${nights ? '¿Qué fechas tienes en mente?' : '¿Cuántas noches se quedan?'}`, options: rooms.map(r => `¿Cuánto vale ${r.name}?`), person: message('', nights, guests) };
        const known = guests || nights, row = (r: Room) => `• ${r.name}: ${cop(night(r, guests) * (nights ?? 1))}${known ? '' : ' por noche'}`;
        return { text: `${known ? `Para ${people(guests ?? 2)} y ${time(nights ?? 1)}:` : 'Estas son las tarifas para dos personas, con desayuno:'}\n${fit.map(row).join('\n')}${known ? '' : `\nCada huésped adicional paga ${cop(extra)} por noche.`}\n${missing(nights, guests)}`, options: fit.map(r => `¿Cuánto vale ${r.name}?`), link, person: message('', nights, guests) };
      } },
  ];
}
