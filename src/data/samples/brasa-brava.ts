// Menu and facts of the sample burger place Brasa Brava, shared by its page and its chatbot.
export const combos = [
  { slot: 'combo-clasica', name: 'La Clásica', desc: 'Carne smash de 150 g, cheddar, lechuga, tomate, pepinillos y salsa de la casa. Con papas rústicas y bebida.', price: 28900, tag: 'La más pedida' },
  { slot: 'combo-picante', name: 'La Brava', desc: 'Doble carne, jalapeños, cebolla asada, queso pepper jack y chipotle ahumado. Solo para valientes.', price: 34900, tag: 'Picante 🌶🌶' },
  { slot: 'combo-bbq', name: 'La Ahumada', desc: 'Carne de 200 g, tocineta crocante, aros de cebolla y salsa BBQ de panela. Con papas y bebida.', price: 36900, tag: 'Nueva' },
];
export const menu = {
  Hamburguesas: [['La Clásica', 'Smash de 150 g, cheddar y salsa de la casa', 21900], ['La Brava', 'Doble carne, jalapeños y chipotle', 27900], ['La Ahumada', 'Tocineta, aros de cebolla y BBQ', 29900], ['La Verde', 'Hamburguesa de garbanzo y aguacate', 23900], ['Brasita', 'Para niños, con papas y jugo', 17900]],
  Acompañantes: [['Papas rústicas', 'Con sal de ajo y perejil', 8900], ['Papas Brava', 'Con queso fundido, tocineta y jalapeño', 14900], ['Aros de cebolla', 'Apanados en cerveza', 10900], ['Maduritos', 'Con queso costeño', 8900]],
  Bebidas: [['Limonada de coco', '400 ml', 9900], ['Gaseosa', '400 ml', 5900], ['Malteada de arequipe', '350 ml', 13900], ['Cerveza artesanal', 'Rubia o roja, 330 ml', 12900]],
} as Record<string, [string, string, number][]>;
export const sites = [
  { name: 'Laureles', place: 'Circular 4 # 70-12 · Medellín', note: 'Lun a jue 12 m. – 11 p. m. · Vie y sáb hasta la 1 a. m.' },
  { name: 'El Poblado', place: 'Calle 10 # 38-25 · Medellín', note: 'Todos los días 12 m. – 11 p. m.' },
  { name: 'Domicilios', place: 'Toda Medellín, Envigado y Sabaneta.', note: 'Domicilio gratis desde $60.000.' },
];
export const FREE_FROM = 60000;
export const DELIVERY_MINUTES = 25;
/** Open from 12 to 23 every day; on Friday and Saturday Laureles stays until 1 a. m. */
export const openSites = (day: number, hour: number): string[] => {
  const late = ((day === 5 || day === 6) && hour >= 23) || ((day === 6 || day === 0) && hour < 1);
  return late ? ['Laureles'] : hour >= 12 && hour < 23 ? ['Laureles', 'El Poblado'] : [];
};
