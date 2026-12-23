// Example database of the sample store Pompón, shared by the store and its panel.
import { isContent, seedContent, seedUnits, type Content } from '../data/samples/pompon';
import { isCount, isoDay, isText, openTable } from './sample-db';
export type Stock = { id: string; units: Record<string, number> };
/** Lines keep the name and the size as sold, so an order stays readable if the product changes. */
export type OrderLine = { id: string; size: string; name: string; sizeName: string; qty: number };
export type Order = { id: string; name: string; city: string; method: string; lines: OrderLine[]; total: number; state: string };
export type Photo = { id: string; src: string };
export type Version = { id: string; at: string; content: Content };
export const STATES = ['Nuevo', 'Empacado', 'Enviado', 'Entregado'];
export const seed = () => seedContent(isoDay);
const line = (id: string, name: string, size: string, qty: number): OrderLine => ({ id, name, size, sizeName: size, qty });
export const draft = openTable<Content>('pompon:borrador', 1, () => [seed()], isContent);
export const published = openTable<Content>('pompon:publicado', 1, () => [seed()], isContent);
export const versions = openTable<Version>('pompon:versiones', 1, () => [], r => isText(r.at) && isContent(r.content));
export const photos = openTable<Photo>('pompon:fotos', 1, () => [], r => isText(r.src) && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(r.src));
export const stock = openTable<Stock>('pompon:inventario', 2, seedUnits, r => !!r.units && Object.values(r.units).every(isCount));
export const orders = openTable<Order>('pompon:pedidos', 2, () => [
  { id: 'P-1042', name: 'Camila R.', city: 'Medellín', method: 'Transferencia', lines: [line('pijama-estrellas', 'Pijama Estrellas', '4', 1), line('oso-peluche', 'Oso Benito', 'Única', 1)], total: 131800, state: 'Nuevo' },
  { id: 'P-1041', name: 'Mateo L.', city: 'Pereira', method: 'Contra entrega', lines: [line('overol-osito', 'Overol Osito', '6', 2)], total: 179800, state: 'Enviado' },
], r => isText(r.name) && isText(r.city) && isText(r.method) && isCount(r.total) && STATES.includes(r.state) && Array.isArray(r.lines) && r.lines.every((l: any) => l && isText(l.id) && isText(l.size) && isText(l.name) && isText(l.sizeName) && isCount(l.qty)));
/** The store content, or the sample if the stored list came back empty. */
export const read = (table: typeof draft): Content => table.all()[0] ?? seed();
export const units = (id: string, size: string) => stock.all().find(r => r.id === id)?.units[size] ?? 0;
export const setUnits = (id: string, size: string, n: number) => stock.save({ id, units: { ...stock.all().find(r => r.id === id)?.units, [size]: n } });
export const sizeText = (s: string) => (/^[úu]nica$/i.test(s.trim()) ? 'talla única' : `talla ${s}`);
export const resetAll = () => [draft, published, versions, photos, stock, orders].forEach(t => t.reset());
