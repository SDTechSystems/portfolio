// Starting catalog of the sample real estate agency Villa Serena.
export type Home = { id: string; title: string; deal: 'Venta' | 'Arriendo'; type: string; city: string; area: string; price: number; rooms: number; baths: number; m2: number; parking: number; photo: string; text: string; live: boolean };
export const cities = ['Bogotá', 'Medellín', 'Cartagena', 'Rionegro'];
export const types = ['Casa', 'Apartamento', 'Loft', 'Finca'];
export const photos: Record<string, string> = { casa: 'Casa de dos pisos con jardín', apartamento: 'Sala de apartamento con ventanal', penthouse: 'Terraza de penthouse al atardecer', finca: 'Finca campestre entre montañas', loft: 'Loft de doble altura', playa: 'Balcón frente al mar', cocina: 'Cocina integral', habitacion: 'Habitación principal' };
export const homes: Home[] = [
  { id: 'VS-108', title: 'Casa del Jardín', deal: 'Venta', type: 'Casa', city: 'Rionegro', area: 'Llanogrande', price: 1850000000, rooms: 4, baths: 5, m2: 340, parking: 3, photo: 'casa', text: 'Dos pisos, balcón, estudio independiente y zona de fuegos.', live: true },
  { id: 'VS-107', title: 'Penthouse Horizonte', deal: 'Venta', type: 'Apartamento', city: 'Bogotá', area: 'Rosales', price: 2400000000, rooms: 3, baths: 4, m2: 260, parking: 3, photo: 'penthouse', text: 'Terraza privada con vista a los cerros y ascensor directo.', live: true },
  { id: 'VS-106', title: 'Apartamento Claro', deal: 'Arriendo', type: 'Apartamento', city: 'Medellín', area: 'El Poblado', price: 5200000, rooms: 2, baths: 2, m2: 96, parking: 1, photo: 'apartamento', text: 'Luz de mañana, balcón y administración incluida en el canon.', live: true },
  { id: 'VS-105', title: 'Loft Estación', deal: 'Arriendo', type: 'Loft', city: 'Bogotá', area: 'Chapinero Alto', price: 3900000, rooms: 1, baths: 1, m2: 68, parking: 1, photo: 'loft', text: 'Doble altura, ladrillo a la vista y espacio para trabajar en casa.', live: true },
  { id: 'VS-104', title: 'Apartamento Marea', deal: 'Venta', type: 'Apartamento', city: 'Cartagena', area: 'Castillogrande', price: 1620000000, rooms: 3, baths: 4, m2: 210, parking: 2, photo: 'playa', text: 'Balcón sobre el mar, tres habitaciones con baño y dos ascensores.', live: true },
  { id: 'VS-103', title: 'Finca Las Nubes', deal: 'Venta', type: 'Finca', city: 'Rionegro', area: 'Vía El Carmen', price: 980000000, rooms: 5, baths: 3, m2: 6400, parking: 6, photo: 'finca', text: 'Casa principal restaurada, huerta y nacimiento de agua en el lote.', live: true },
];
