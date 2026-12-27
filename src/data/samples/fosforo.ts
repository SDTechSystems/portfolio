// Menu of the sample pizzeria Fósforo. Prices are for the medium size; `factor` changes them.
export const sizes = [{ name: 'Personal', cm: 24, slices: 4, factor: 0.7 }, { name: 'Mediana', cm: 32, slices: 8, factor: 1 }, { name: 'Familiar', cm: 40, slices: 12, factor: 1.45 }];
export const pizzas = [
  { id: 'margarita', name: 'Margarita', price: 32000, text: 'Tomate, mozzarella fresca y albahaca.' },
  { id: 'pepperoni', name: 'Pepperoni', price: 38000, text: 'Pepperoni crocante y mozzarella.' },
  { id: 'hawaiana', name: 'Hawaiana', price: 37000, text: 'Jamón, piña asada y hojuelas de coco.' },
  { id: 'huerta', name: 'Huerta', price: 36000, text: 'Champiñón, calabacín, cherry y rúgula.' },
  { id: 'cuatro-quesos', name: 'Cuatro quesos', price: 40000, text: 'Mezcla de quesos con pera.' },
  { id: 'calzone-chocolate', name: 'Calzone de chocolate', price: 28000, text: 'Chocolate, fresas y azúcar en polvo.' },
];
export const sides = [
  { id: 'pan-ajo', name: 'Pan de ajo', price: 14000, text: 'Con mantequilla y perejil.' }, { id: 'ensalada', name: 'Ensalada de la casa', price: 18000, text: 'Hojas, tomate y vinagreta.' },
  { id: 'limonada', name: 'Limonada', price: 9000, text: 'Natural o de coco.' }, { id: 'cerveza', name: 'Cerveza artesanal', price: 15000, text: 'Rubia o roja.' },
];
export const bases = [{ name: 'Tomate', color: '#cf3a22' }, { name: 'Crema', color: '#f6e3bd' }, { name: 'Pesto', color: '#7d9a45' }];
export const BASE_PRICE = 24000;
export const extras = [
  { name: 'Champiñón', price: 4000, color: '#e9d9bd', shape: 'half' }, { name: 'Aceitunas', price: 4000, color: '#2d2a33', shape: 'ring' }, { name: 'Albahaca', price: 4000, color: '#3f7d34', shape: 'leaf' }, { name: 'Tomate cherry', price: 4000, color: '#e8402a', shape: 'dot' },
  { name: 'Piña asada', price: 5000, color: '#f8c93c', shape: 'square' }, { name: 'Maíz', price: 4000, color: '#ffd84d', shape: 'small' }, { name: 'Pepperoni', price: 6000, color: '#a62a1c', shape: 'big' }, { name: 'Jamón', price: 6000, color: '#ee9a94', shape: 'square' }, { name: 'Pollo', price: 7000, color: '#dba565', shape: 'half' },
];
export const round = (n: number) => Math.round(n / 500) * 500;
