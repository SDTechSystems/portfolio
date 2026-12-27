// Everything the sample store Pompón shows, as one document: products, banners, pages and look.
// The panel (/muestras/pompon/panel/) edits a draft of it and the store draws the published copy.
export type Size = { id: string; name: string };
export type Product = { id: string; name: string; cat: string; price: number; sale: number | null; text: string; photo: string; sizes: Size[]; visible: boolean };
export type Tint = 'crema' | 'rosado' | 'azul' | 'amarillo' | 'uva';
export type Banner = { id: string; title: string; text: string; btn: string; link: string; photo: string; layout: 'full' | 'split'; tint: Tint; from: string; to: string; visible: boolean };
export type Item = { a: string; b: string; c: string };
export type BlockType = 'banners' | 'productos' | 'tabla' | 'texto' | 'foto' | 'preguntas';
export type Block = { id: string; type: BlockType; visible: boolean; title: string; text: string; btn: string; link: string; photo: string; side: 'left' | 'right'; tint: Tint; cat: string; items: Item[] };
export type Page = { id: string; title: string; menu: boolean; visible: boolean; blocks: Block[] };
export type Look = { palette: string; accent: string; corners: 'round' | 'soft' | 'square'; logo: string; strip: string; stripOn: boolean; footer: string };
export type Content = { id: string; products: Product[]; banners: Banner[]; pages: Page[]; look: Look };

export const COUPON = 'HOLA10', FREE_FROM = 150000, SHIPPING = 12000, MAX_PRICE = 99_999_999;
/** The home page always exists: it holds the shop. */
export const HOME = 'inicio';
export const tints: Record<Tint, { name: string; bg: string; ink: string }> = {
  crema: { name: 'Fondo de la tienda', bg: 'var(--bg)', ink: 'var(--ink)' }, rosado: { name: 'Rosado', bg: '#FFD3E0', ink: '#3f2d78' }, azul: { name: 'Azul', bg: '#CDEAFB', ink: '#33246b' },
  amarillo: { name: 'Amarillo', bg: '#FFE98F', ink: '#3f2d78' }, uva: { name: 'Uva', bg: '#4E3A8E', ink: '#ffffff' },
};
export const palettes: Record<string, { name: string; bg: string; ink: string; muted: string; accent: string; cart: string; strip: string }> = {
  pompon: { name: 'Pompón', bg: '#FFF8EC', ink: '#3f2d78', muted: '#66578f', accent: '#4E3A8E', cart: '#FF8FB1', strip: '#FFE066' },
  menta: { name: 'Menta', bg: '#F1FBF6', ink: '#123f35', muted: '#44685e', accent: '#0F6B57', cart: '#8FDCC0', strip: '#FFD98A' },
  mar: { name: 'Mar', bg: '#F2F8FF', ink: '#12305c', muted: '#4a628a', accent: '#1D5FC2', cart: '#8CC8FF', strip: '#C9E6FF' },
  durazno: { name: 'Durazno', bg: '#FFF5EE', ink: '#5a2417', muted: '#85584a', accent: '#B23A1D', cart: '#FFB59A', strip: '#FFE0CF' },
  tiza: { name: 'Tiza', bg: '#FAFAF8', ink: '#1f1f1f', muted: '#5f5f5f', accent: '#1f1f1f', cart: '#E4E2DC', strip: '#EFECE4' },
};
export const cornerSizes = { round: '26px', soft: '12px', square: '2px' };
export const builtInPhotos: Record<string, string> = {
  hero: 'Colección', 'vestido-limon': 'Vestido', 'overol-osito': 'Overol', 'body-nube': 'Body', 'pijama-estrellas': 'Pijama',
  'camiseta-rayas': 'Camiseta', 'tenis-mini': 'Tenis', 'gorro-pompon': 'Gorro', 'oso-peluche': 'Oso',
};
export const blockNames: Record<BlockType, string> = { banners: 'Banners', productos: 'Productos', tabla: 'Tabla', texto: 'Texto', foto: 'Foto con texto', preguntas: 'Preguntas frecuentes' };
/** Blocks that a page can hold only once. */
export const singleBlocks: BlockType[] = ['banners', 'productos'];

export const block = (type: BlockType, id: string, more: Partial<Block> = {}): Block => ({ id, type, visible: true, title: '', text: '', btn: '', link: 'tienda', photo: '', side: 'left', tint: 'crema', cat: '', items: [], ...more });
const seedProducts: [string, string, string, number, number | null, string, Record<string, number>][] = [
  ['vestido-limon', 'Vestido Limón', 'Ropa', 74900, null, 'Algodón con margaritas y mangas globo.', { '2': 4, '4': 6, '6': 2, '8': 0 }],
  ['overol-osito', 'Overol Osito', 'Ropa', 89900, null, 'Jean suave con bolsillo de oso.', { '2': 3, '4': 1, '6': 5, '8': 3 }],
  ['body-nube', 'Body Nube', 'Bebé', 39900, null, 'Broches fáciles y nube bordada.', { '0-3 m': 7, '3-6 m': 5, '6-12 m': 2 }],
  ['pijama-estrellas', 'Pijama Estrellas', 'Dormir', 69900, 59900, 'Dos piezas que no aprietan.', { '2': 5, '4': 4, '6': 4, '8': 2 }],
  ['camiseta-rayas', 'Camiseta Rayas', 'Ropa', 42900, null, 'Manga larga para días frescos.', { '2': 2, '4': 8, '6': 6, '8': 5 }],
  ['tenis-mini', 'Tenis Mini', 'Accesorios', 99900, null, 'Doble correa: se los ponen solos.', { '22': 2, '24': 3, '26': 0, '28': 4 }],
  ['gorro-pompon', 'Gorro Pompón', 'Accesorios', 34900, null, 'Tejido grueso con su pompón gigante.', { 'Única': 9 }],
  ['oso-peluche', 'Oso Benito', 'Accesorios', 59900, null, 'Peluche de 35 cm con bufanda.', { 'Única': 3 }],
];
export const seedUnits = () => seedProducts.map(p => ({ id: p[0], units: { ...p[6] } }));
/** `day` gives an ISO date some days from today, so the scheduled banner is always in the future. */
export const seedContent = (day: (n: number) => string): Content => ({
  id: 'sitio',
  products: seedProducts.map(([id, name, cat, price, sale, text, units]) => ({ id, name, cat, price, sale, text, photo: id, sizes: Object.keys(units).map(s => ({ id: s, name: s })), visible: true })),
  banners: [
    { id: 'coleccion', title: 'Suave como un abrazo', text: 'Ropa para trepar, dormir y volver a empezar. Tallas de 0 meses a 8 años.', btn: 'Ver la colección', link: 'tienda', photo: 'hero', layout: 'full', tint: 'crema', from: '', to: '', visible: true },
    { id: 'suenos', title: 'Dulces sueños', text: 'La Pijama Estrellas está en oferta. Dos piezas que no aprietan.', btn: 'Ver pijamas', link: 'cat:Dormir', photo: 'pijama-estrellas', layout: 'split', tint: 'azul', from: '', to: '', visible: true },
    { id: 'jardin', title: 'Listos para el jardín', text: 'Básicos que aguantan recreo, pintura y lavadora.', btn: 'Ver ropa', link: 'cat:Ropa', photo: 'camiseta-rayas', layout: 'split', tint: 'amarillo', from: day(20), to: day(45), visible: true },
  ],
  pages: [
    { id: HOME, title: 'Tienda', menu: true, visible: true, blocks: [
      block('banners', 'b-banners'),
      block('productos', 'b-productos', { title: 'Para jugar hoy' }),
      block('tabla', 'b-tallas', { title: '¿Qué talla es?', text: 'Mide la estatura sin zapatos. Si está entre dos tallas, elige la grande: les dura más.', tint: 'azul',
        items: [['Talla', 'Edad', 'Estatura'], ['0-3 m', '0 a 3 meses', 'Hasta 60 cm'], ['3-6 m', '3 a 6 meses', '60 a 67 cm'], ['6-12 m', '6 a 12 meses', '67 a 76 cm'], ['2', '2 años', '86 a 92 cm'], ['4', '4 años', '98 a 104 cm'], ['6', '6 años', '110 a 116 cm'], ['8', '8 años', '122 a 128 cm']].map(([a, b, c]) => ({ a, b, c })) }),
    ] },
    { id: 'nosotros', title: 'Nosotros', menu: true, visible: true, blocks: [
      block('foto', 'b-historia', { title: 'Hecha para ensuciarse', text: 'Pompón nació en una mesa de cocina, entre retazos y migas de galleta.\n\nHacemos ropa que resiste el parque, la pintura y la tercera lavada de la semana.', photo: 'oso-peluche', side: 'right', tint: 'rosado', btn: 'Conoce la ropa', link: 'tienda' }),
      block('texto', 'b-telas', { title: 'Telas que no pican', text: 'Algodón suave, costuras planas y broches que abren con una mano.', tint: 'crema' }),
    ] },
    { id: 'envios', title: 'Envíos y cambios', menu: true, visible: true, blocks: [
      block('preguntas', 'b-preguntas', { title: 'Envíos y cambios', text: 'Lo que más nos preguntan antes de comprar.', items: [
        { a: '¿Cuánto cuesta el envío?', b: 'Cuesta $12.000 a todo el país y es gratis desde $150.000.', c: '' },
        { a: '¿Y si no le queda?', b: 'Tienes 30 días para cambiar la talla sin costo.', c: '' },
        { a: '¿Cómo puedo pagar?', b: 'Con tarjeta, por transferencia o contra entrega.', c: '' }] }),
    ] },
  ],
  look: { palette: 'pompon', accent: '', corners: 'round', logo: '', strip: 'Envío gratis desde $150.000 · Usa HOLA10 y llévate 10 % de descuento', stripOn: true, footer: 'Cambios sin costo durante 30 días · Bogotá, Colombia' },
});

// ---- Checks for stored data: anything that fails sends the store back to the sample.
const text = (s: unknown) => typeof s === 'string' && s.length <= 4000;
const day = (s: unknown) => s === '' || (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s));
const price = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= MAX_PRICE;
const flag = (b: unknown) => typeof b === 'boolean';
const list = (rows: unknown, ok: (row: any) => unknown) => Array.isArray(rows) && rows.every(r => r && text(r.id) && ok(r)) && new Set(rows.map(r => r.id)).size === rows.length;
const own = (o: object, k: unknown) => typeof k === 'string' && Object.hasOwn(o, k);
export const isColor = (s: unknown) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
export const isContent = (c: any): boolean => !!c && !!c.look
  && list(c.products, p => text(p.name) && text(p.cat) && price(p.price) && (p.sale === null || price(p.sale)) && text(p.text) && text(p.photo) && flag(p.visible) && list(p.sizes, s => text(s.name)) && p.sizes.length > 0)
  && list(c.banners, b => [b.title, b.text, b.btn, b.link, b.photo].every(text) && ['full', 'split'].includes(b.layout) && own(tints, b.tint) && day(b.from) && day(b.to) && flag(b.visible))
  && list(c.pages, p => text(p.title) && flag(p.menu) && flag(p.visible) && list(p.blocks, b => own(blockNames, b.type) && flag(b.visible) && [b.title, b.text, b.btn, b.link, b.photo, b.cat].every(text) && ['left', 'right'].includes(b.side) && own(tints, b.tint)
    && Array.isArray(b.items) && b.items.every((i: any) => i && text(i.a) && text(i.b) && text(i.c))))
  && c.pages.some((p: any) => p.id === HOME)
  && own(palettes, c.look.palette) && (c.look.accent === '' || isColor(c.look.accent)) && own(cornerSizes, c.look.corners) && [c.look.logo, c.look.strip, c.look.footer].every(text) && flag(c.look.stripOn);

// ---- Questions both the store and the panel ask.
export const categories = (c: Content, all = false) => [...new Set(c.products.filter(p => all || p.visible).map(p => p.cat))];
export const finalPrice = (p: Product) => p.sale ?? p.price;
export const bannerState = (b: Banner, today: string): 'oculto' | 'programado' | 'terminado' | 'activo' => !b.visible ? 'oculto' : b.from && today < b.from ? 'programado' : b.to && today > b.to ? 'terminado' : 'activo';
export const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Address of a page (?pagina=…), taken from its title; repeated titles get a number. */
export function pageSlug(c: Content, page: Page): string {
  const same = c.pages.filter(p => p.id !== HOME && (slug(p.title) || p.id) === (slug(page.title) || page.id));
  const n = same.indexOf(page);
  return (slug(page.title) || page.id) + (n > 0 ? `-${n + 1}` : '');
}
/** Where a button leads. A page or category that no longer exists leads to the shop. */
export function linkTarget(c: Content, link: string): { page: string; cat: string } {
  if (link.startsWith('page:') && c.pages.some(p => p.id === link.slice(5) && p.visible)) return { page: link.slice(5), cat: '' };
  if (link.startsWith('cat:') && categories(c).includes(link.slice(4))) return { page: HOME, cat: link.slice(4) };
  return { page: HOME, cat: '' };
}
/** White or dark text, whichever reads better on `color`. */
export function textOn(color: string) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) >= 4.5 ? '#ffffff' : '#140a2e';
}
