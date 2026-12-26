// Pieces of the sample jewelry shop Ébano. `metals` adds pesos to the price, or takes a part of it when it is below zero.
export const products = [
  { id: 'anillo-solitario', n: 'Solitario Noche', c: 'anillos', p: 2890000, d: 'Ónix negro de talla esmeralda sobre aro fino. Una pieza para decir lo importante sin levantar la voz.', ring: true },
  { id: 'collar-gema', n: 'Collar Selva', c: 'collares', p: 3450000, d: 'Esmeralda colombiana de 0,8 quilates en un engaste de cuatro garras y cadena veneciana.' },
  { id: 'aretes-gota', n: 'Aretes Gota de Perla', c: 'aretes', p: 1290000, d: 'Perlas de agua dulce que cuelgan de una línea de oro pulido. Ligeros para todo el día.' },
  { id: 'pulsera', n: 'Brazalete Línea', c: 'pulseras', p: 4190000, d: 'Brazalete rígido con una hilera de diamantes de laboratorio de 1,2 quilates en total.' },
  { id: 'argollas', n: 'Argollas Promesa', c: 'anillos', p: 2380000, d: 'Par de argollas de matrimonio de 3 mm con interior confort. Grabado incluido.', ring: true },
  { id: 'argolla-sello', n: 'Sello Heredado', c: 'anillos', p: 1950000, d: 'Anillo de sello oval listo para grabar iniciales o un escudo familiar.', ring: true },
  { id: 'aretes-aro', n: 'Aros Escultura', c: 'aretes', p: 980000, d: 'Aros de volumen orgánico, huecos por dentro para que no pesen.' },
  { id: 'dije-luna', n: 'Dije Media Luna', c: 'collares', p: 760000, d: 'Una luna creciente en oro martillado, con cadena de 45 cm ajustable.' },
];
export const metals = [['Oro amarillo 18 k', 0], ['Oro rosa 18 k', 0], ['Oro blanco 18 k', 120000], ['Plata 950', -0.55]] as [string, number][];
export const address = 'Calle 11 # 3-45, La Candelaria · Bogotá';
export const GIFT_WRAP = 25000;
/** Price of a piece in another metal, rounded to thousands. */
export const priceIn = (base: number, delta: number) => Math.round((delta < 0 ? base * (1 + delta) : base + delta) / 1000) * 1000;
