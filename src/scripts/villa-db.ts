// Homes of the sample real estate agency, saved in this browser. Shared by its catalog and its chatbot.
import { isCount, isText, openTable } from './sample-db';
import { cities, homes, photos, types, type Home } from '../data/samples/villa-serena';
export const table = openTable<Home>('villa-serena:inmuebles', 1, () => homes.map(h => ({ ...h })), h =>
  [h.title, h.area, h.text].every(isText) && ['Venta', 'Arriendo'].includes(h.deal) && types.includes(h.type) && cities.includes(h.city) && h.photo in photos && [h.price, h.rooms, h.baths, h.m2, h.parking].every(isCount) && typeof h.live === 'boolean');
