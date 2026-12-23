// Catalog of the sample store Pompón. `stock` is the starting inventory per size.
export type PomponProduct = { id: string; name: string; cat: string; price: number; text: string; stock: Record<string, number> };
export const pomponCats = [['all', 'Todo'], ['bebe', 'Bebé'], ['ropa', 'Ropa'], ['noche', 'Dormir'], ['extras', 'Accesorios']];
export const pomponProducts: PomponProduct[] = [
  { id: 'vestido-limon', name: 'Vestido Limón', cat: 'ropa', price: 74900, text: 'Algodón con margaritas y mangas globo.', stock: { '2': 4, '4': 6, '6': 2, '8': 0 } },
  { id: 'overol-osito', name: 'Overol Osito', cat: 'ropa', price: 89900, text: 'Jean suave con bolsillo de oso.', stock: { '2': 3, '4': 1, '6': 5, '8': 3 } },
  { id: 'body-nube', name: 'Body Nube', cat: 'bebe', price: 39900, text: 'Broches fáciles y nube bordada.', stock: { '0-3 m': 7, '3-6 m': 5, '6-12 m': 2 } },
  { id: 'pijama-estrellas', name: 'Pijama Estrellas', cat: 'noche', price: 69900, text: 'Dos piezas que no aprietan.', stock: { '2': 5, '4': 4, '6': 4, '8': 2 } },
  { id: 'camiseta-rayas', name: 'Camiseta Rayas', cat: 'ropa', price: 42900, text: 'Manga larga para días frescos.', stock: { '2': 2, '4': 8, '6': 6, '8': 5 } },
  { id: 'tenis-mini', name: 'Tenis Mini', cat: 'extras', price: 99900, text: 'Doble correa: se los ponen solos.', stock: { '22': 2, '24': 3, '26': 0, '28': 4 } },
  { id: 'gorro-pompon', name: 'Gorro Pompón', cat: 'extras', price: 34900, text: 'Tejido grueso con su pompón gigante.', stock: { 'Única': 9 } },
  { id: 'oso-peluche', name: 'Oso Benito', cat: 'extras', price: 59900, text: 'Peluche de 35 cm con bufanda.', stock: { 'Única': 3 } },
];
export const COUPON = 'HOLA10', FREE_FROM = 150000, SHIPPING = 12000;
