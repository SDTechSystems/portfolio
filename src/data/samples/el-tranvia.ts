// Drinks, coffee bags and options of the sample café El Tranvía (fictional prices in COP).
export type Drink = {
  id: string; line: number; name: string; word: string; kicker: string; lead: string; notes: string[]; price: number;
  /** Page colours while this drink is on stage. */
  bg: string; deep: string; ink: string; soft: string; pop: string; popInk: string;
};
export const drinks: Drink[] = [
  { id: 'coldbrew', line: 1, name: 'Cold brew de 18 horas', word: 'Cold brew', kicker: 'Café frío, sin afán', lead: 'Grano del Huila en agua fría durante dieciocho horas. Sale dulce por naturaleza, sin amargo y con mucho hielo.', notes: ['Cacao', 'Panela', 'Nuez'], price: 9500,
    bg: '#4A2C20', deep: '#1F0F09', ink: '#FBEEDB', soft: '#E9D2B4', pop: '#D7263D', popInk: '#FFFFFF' },
  { id: 'arequipe', line: 2, name: 'Latte helado de arequipe', word: 'Arequipe', kicker: 'El consentido de la casa', lead: 'Doble espresso, leche fría y arequipe de olla bajando por el vaso. Arriba, crema batida y más arequipe.', notes: ['Arequipe', 'Crema', 'Espresso doble'], price: 12500,
    bg: '#E9952A', deep: '#B9610D', ink: '#2B1408', soft: '#4A2C20', pop: '#4A2C20', popInk: '#FBEEDB' },
  { id: 'mora', line: 3, name: 'Latte de mora de Castilla', word: 'Mora', kicker: 'Morado y sin pena', lead: 'Mora de Castilla cocida en casa, leche fría y un espresso encima. Se revuelve con el pitillo y cambia de color.', notes: ['Mora de Castilla', 'Frambuesa', 'Crema'], price: 13000,
    bg: '#6A1F7A', deep: '#35093F', ink: '#FBEEDB', soft: '#EBC9F2', pop: '#FFB3D9', popInk: '#35093F' },
  { id: 'mandarina', line: 4, name: 'Tonic de mandarina', word: 'Mandarina', kicker: 'Burbujas y espresso', lead: 'Agua tónica, jugo de mandarina recién exprimido y un espresso que flota arriba. Refresca más de lo que parece.', notes: ['Mandarina', 'Tónica', 'Espresso'], price: 12000,
    bg: '#F47A1F', deep: '#C74A07', ink: '#2B1408', soft: '#4A2C20', pop: '#2B1408', popInk: '#FFE7C4' },
  { id: 'coco', line: 5, name: 'Latte frío de coco', word: 'Coco', kicker: 'Costa en un vaso', lead: 'Leche de coco, hielo y espresso que baja despacio. Coco tostado por encima y cero lactosa.', notes: ['Coco tostado', 'Sin lactosa', 'Espresso'], price: 12500,
    bg: '#8FD5C4', deep: '#4FAF99', ink: '#10332B', soft: '#1C4A40', pop: '#D7263D', popInk: '#FFFFFF' },
];
/** Photos that float around each drink (files in public/muestras/el-tranvia/). */
export const accents: Record<string, string[]> = {
  coldbrew: ['chocolate', 'nuez'], arequipe: ['caramelo', 'caramelo'], mora: ['frutos', 'frutos'], mandarina: ['mandarina', 'mandarina'], coco: ['nuez', 'cereza-1'],
};
export const cupSizes = [{ id: '10', label: '10 oz', factor: 0.85 }, { id: '12', label: '12 oz', factor: 1 }, { id: '16', label: '16 oz', factor: 1.25 }];
export const milks = [{ id: 'casa', label: 'Como viene', extra: 0 }, { id: 'deslactosada', label: 'Deslactosada', extra: 0 }, { id: 'avena', label: 'Avena', extra: 2000 }, { id: 'almendra', label: 'Almendra', extra: 2500 }];
export const sweets = ['Sin azúcar', 'Poco dulce', 'Normal'];

export type Origin = { id: string; name: string; farm: string; altitude: string; process: string; variety: string; lead: string; notes: { label: string; img: string }[]; price: number; color: string };
export const origins: Origin[] = [
  { id: 'huila', name: 'Huila', farm: 'Finca La Esperanza · Pitalito', altitude: '1.750 m', process: 'Lavado', variety: 'Caturra', lead: 'El de todos los días: dulce, redondo y con cuerpo. Es el mismo grano de nuestro cold brew.', notes: [{ label: 'Panela', img: 'caramelo' }, { label: 'Cacao', img: 'chocolate' }, { label: 'Mandarina', img: 'mandarina' }], price: 38000, color: '#7C1F2B' },
  { id: 'narino', name: 'Nariño', farm: 'Finca El Mirador · Buesaco', altitude: '2.050 m', process: 'Honey', variety: 'Castillo', lead: 'Cultivado bien arriba, cerca del volcán. Brillante y frutal, de los que se toman sin azúcar.', notes: [{ label: 'Frutos rojos', img: 'frutos' }, { label: 'Durazno', img: 'durazno' }, { label: 'Caramelo', img: 'caramelo' }], price: 42000, color: '#1F4A33' },
  { id: 'sierra', name: 'Sierra Nevada', farm: 'Finca Seywiaka · Minca', altitude: '1.400 m', process: 'Natural', variety: 'Típica', lead: 'Crece a la sombra, mirando al mar Caribe. Suave, achocolatado y muy bajo en acidez.', notes: [{ label: 'Chocolate', img: 'chocolate' }, { label: 'Nuez', img: 'nuez' }, { label: 'Panela', img: 'caramelo' }], price: 36000, color: '#17274A' },
];
export const grinds = ['Grano entero', 'Prensa francesa', 'Filtro', 'Moka', 'Espresso'];
export const bagSizes = [{ id: '250', label: '250 g', factor: 1 }, { id: '500', label: '500 g', factor: 1.9 }, { id: '1000', label: '1 kg', factor: 3.6 }];
export const shops = [
  { name: 'Laureles', address: 'Circular 73 # 39-20, Medellín', hours: 'Lunes a sábado · 7:00 a. m. a 8:00 p. m.' },
  { name: 'El Poblado', address: 'Calle 9 # 43B-15, Medellín', hours: 'Todos los días · 8:00 a. m. a 9:00 p. m.' },
];
export const cop = (n: number) => '$' + Math.round(n).toLocaleString('es-CO');
