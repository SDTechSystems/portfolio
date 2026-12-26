// What the Brasa Brava chatbot knows. Prices, addresses and hours come from the page's own data.
import type { Answer, Topic } from '../../scripts/chatbot/engine';
import { cop } from '../../scripts/sample-db';
import { combos, DELIVERY_MINUTES, FREE_FROM, menu, openSites, sites } from '../samples/brasa-brava';
import { business, colombia, PERSON } from './comun';
import * as asks from './frases';
import { need } from './situaciones';

const [laureles, poblado, delivery] = sites;
const price = Object.fromEntries(Object.values(menu).flat().map(([name, , value]) => [name, value]));
const lines = (group: string) => menu[group].map(([name, , value]) => `• ${name}: ${cop(value)}`).join('\n');
const toMenu = { label: 'Ver el menú', href: '#menu' }, toCombos = { label: 'Ver los combos', href: '#combos' }, toSites = { label: 'Ver las sedes', href: '#sedes' };
const order = (item: string) => `¡Hola Brasa Brava! Quiero pedir:\n1 × ${item} (${cop(price[item])})\nDirección: \nPago: efectivo o transferencia`;
const photo = (c: (typeof combos)[number]) => ({ src: `muestras/brasa-brava/${c.slot}.webp`, alt: `Combo ${c.name}` });
const COMBOS = '¿Qué combos hay?', SENT = '¿Hacen domicilios?', HOURS = '¿A qué hora abren?', MENU = 'Ver el menú', PAY = '¿Cómo puedo pagar?';

/** Words people use for each dish. */
const names: Record<string, string[]> = {
  'La Clásica': ['clasica', 'hamburguesa clasica|sencilla|normal|basica|tradicional', 'smash'],
  'La Brava': ['brava', 'hamburguesa brava|picante', 'doble carne', 'jalapeno', 'chipotle'],
  'La Ahumada': ['ahumada', 'hamburguesa ahumada', 'bbq|barbacoa', 'tocineta|tocino'],
  'La Verde': ['verde', 'hamburguesa verde', 'garbanzo', 'aguacate'],
  Brasita: ['brasita', 'hamburguesa brasita'],
  'Papas rústicas': ['papas', 'papas rusticas|fritas|francesa|ajo|sencillas'],
  'Papas Brava': ['papas brava', 'papas queso|tocineta|jalapeno|fundido|cargadas'],
  'Aros de cebolla': ['aros', 'aros cebolla'],
  Maduritos: ['madurito', 'maduro', 'platano', 'queso costeno'],
  'Limonada de coco': ['limonada', 'limonada coco', 'limonada natural'],
  Gaseosa: ['gaseosa', 'coca cola', 'cocacola', 'coca', 'refresco', 'soda'],
  'Malteada de arequipe': ['malteada', 'malteada arequipe', 'batido', 'arequipe'],
  'Cerveza artesanal': ['cerveza', 'cerveza artesanal|rubia|roja', 'pola', 'birra'],
};
const follow = ['cuanto', 'precio', 'vale', 'valen', 'cuesta', 'valor', 'trae', 'tiene', 'viene', 'lleva', 'combo', 'sola', 'ingrediente*', 'incluye'];
const dishes: Topic[] = Object.entries(menu).flatMap(([group, rows]) => rows.map(([name, about, value]): Topic => {
  const combo = group === 'Hamburguesas' ? combos.find(c => c.name === name) : undefined;
  return {
    id: 'producto', key: name, weight: 1.1, ask: `¿Cuánto vale ${name.startsWith('La ') ? name.replace('La ', 'la ') : name}?`, when: names[name], follow,
    say: read => combo && read.deal && !read.has('combo')
      ? { text: `${name} sola vale ${cop(value)}, pero el combo con papas y bebida queda en ${cop(combo.price)}. Los martes hay 2×1, y desde ${cop(FREE_FROM)} el domicilio es gratis: si pides para varios, rinde más.`, options: [`¿Qué trae el combo ${name}?`, 'Quiero pedir'], link: toCombos, person: order(name), photo: photo(combo) }
      : combo && read.has('combo')
      ? { text: `El combo ${name} vale ${cop(combo.price)}. ${combo.desc}`, options: [COMBOS, SENT], link: toCombos, person: `¡Hola Brasa Brava! Quiero pedir:\n1 × Combo ${name} (${cop(combo.price)})\nDirección: \nPago: efectivo o transferencia`, photo: photo(combo) }
      : { text: `${name} vale ${cop(value)}: ${about.charAt(0).toLowerCase()}${about.slice(1)}.${combo ? ` En combo queda en ${cop(combo.price)}.` : ''}`, options: combo ? [`¿Qué trae el combo ${name}?`, SENT] : [MENU, SENT], link: toMenu, person: order(name) },
  };
}));
const comboTopics: Topic[] = combos.map(c => ({
  id: 'producto', key: `combo ${c.name}`, weight: 1.2, ask: `¿Qué trae el combo ${c.name}?`, follow, when: [...names[c.name], ...(c.name === 'La Brava' ? ['picante'] : [])].map(p => `combo ${p}`),
  say: () => ({ text: `El combo ${c.name} vale ${cop(c.price)}. ${c.desc}`, options: [SENT, PAY], link: toCombos, person: `¡Hola Brasa Brava! Quiero pedir:\n1 × Combo ${c.name} (${cop(c.price)})\nDirección: \nPago: efectivo o transferencia`, photo: photo(c) }),
}));
const group = (id: string, name: string, ask: string, when: string[]): Topic => ({ id, ask, when, weight: 1.1, say: () => ({ text: `${name}:\n${lines(name)}`, options: [COMBOS, SENT], link: toMenu }) });
const covered = delivery.place.replace(/^Toda /, 'toda ').replace(/\.$/, '');

const topics: Topic[] = [
  ...dishes, ...comboTopics,
  { id: 'menu', ask: MENU, when: ['que puedo comer', 'que como|comer ahi|alla', 'que tienen|hay|venden rico|bueno', 'carta digital|fisica', 'qr|pdf', 'muestra*|ver|manda* =precios|menu|carta|productos', 'que hay|tienen|dan|venden|sirven comer|cenar|almorzar|almuerzo|cena', 'ver carta|menu|productos', 'lista', 'variedad', 'que tipos|clases hamburguesa', 'menu', 'carta', 'hamburguesa', 'hamburguesa que|cual*|cuanto', 'que hay|tienen comer', 'que venden', 'que ofrecen', 'comida', '=precios', 'lista =precios', 'platos'],
    say: () => ({ text: `Estas son las hamburguesas:\n${lines('Hamburguesas')}\nTambién hay acompañantes y bebidas.`, options: [COMBOS, '¿Qué acompañantes tienen?', '¿Qué bebidas tienen?'], link: toMenu }) },
  group('acompanantes', 'Acompañantes', '¿Qué acompañantes tienen?', ['acompan* hamburguesa', 'acompanar con', 'acompanar', 'picar|picada', 'papas|aros|maduritos otra|mas', 'algo adicional|extra', 'acompana*', 'que acompana*', 'entrada', 'adicion*', 'para picar']),
  group('bebidas', 'Bebidas', '¿Qué bebidas tienen?', ['beber', 'dulce|frio|fria tomar|beber', 'liquido', 'agua|te|cafe|jugos|vino|coctel*', 'trago|licor|alcohol', 'sed', 'bebida', 'que bebida', 'tomar', 'que tomar', 'jugo', 'algo de beber', 'postre']),
  { id: 'combos', weight: 1.1, ask: COMBOS, when: ['combo barato|economico|grande', 'cual* combo', 'combo mas barato|economico', 'paquete|promocion hamburguesa papas', 'con papas bebida', 'combo trae*|incluye*|viene*', 'para dos|compartir|familia', 'combo', 'combo que|cual*|cuanto|hay', 'promedio combo'], say: () => ({ text: `Hay ${combos.length} combos:\n${combos.map(c => `• ${c.name}: ${cop(c.price)}`).join('\n')}`, options: combos.map(c => `¿Qué trae el combo ${c.name}?`), link: toCombos }) },
  { id: 'vegetariano', weight: 2, ask: '¿Tienen opción sin carne?', when: ['no como|come|comemos carne', 'vegetal*|veggie|lenteja', 'sin animal*', 'solo verduras|vegetales', 'hamburguesa vegetal*', 'vegetarian*', 'vegan*', 'sin carne', 'sin carne algo', 'no come carne', 'no como carne', 'plant based'],
    say: () => ({ text: `Sí: La Verde, hamburguesa de garbanzo y aguacate, por ${cop(price['La Verde'])}. No tengo confirmado si es vegana; si lo necesitas, pregúntale al equipo antes de pedir.`, options: [PERSON, '¿Qué acompañantes tienen?'], link: toMenu, person: `¡Hola Brasa Brava! ¿La Verde es apta para veganos?` }) },
  { id: 'picante', weight: 1.5, ask: '¿Cuál es la más picante?', when: ['mas pica|pique|picosa', 'que pica|pique', 'pique mucho', 'mas brava|fuerte', 'sin picante|pique|aji', 'no pique|pica', 'que tan picante', 'salsa*', 'picante', 'mas picante', 'cual* picante', 'pica', 'pica mucho', 'aji', 'que pique'],
    say: read => read.has('sin|no|poco') ? { text: `Sin picante tienes La Clásica (${cop(price['La Clásica'])}), La Ahumada (${cop(price['La Ahumada'])}) y Brasita para niños (${cop(price.Brasita)}). La única con jalapeños es La Brava. ¿Cuál te llama la atención?`, options: ['¿Cuánto vale la Clásica?', '¿Qué combos hay?'], link: toCombos } : ({ text: `La Brava: doble carne, jalapeños y chipotle, por ${cop(price['La Brava'])}. En combo queda en ${cop(combos[1].price)}. Si prefieres sin picante, ve por La Clásica.`, options: ['¿Qué trae el combo La Brava?', '¿Cuánto vale la Clásica?'], link: toCombos }) },
  { id: 'ninos', weight: 1.8, also: read => read.has('payaso*|animador*|recreacion*|pinata*') ? -9 : 0, ask: '¿Tienen menú para niños?', when: ['porcion infantil|nino|nina|pequena', 'mi hijo|hija|nino|nina come|quiere', 'nina', 'para|come|coma nina|ninos|chiquito|chiquita', 'sin picante|pique nina|nino|hijo|hija', 'no pique|pica nina|nino|hijo|hija', 'caja feliz|cajita', 'bebe', 'juegos infantil*|nino', 'nino', 'infantil', 'menu nino|infantil', 'hijo', 'para hijo|nino|hija|nina', 'peque*', 'nieto'],
    say: () => ({ text: `Brasita es la hamburguesa para niños: viene con papas y jugo, y vale ${cop(price.Brasita)}.`, options: [MENU, SENT], link: toMenu, person: order('Brasita') }) },
  { id: 'carne', weight: 1.1, ask: '¿De qué es la carne?', when: ['angus|madurada', 'termino', 'de que carne|hecha|estan hechas', 'cuanto gramos|peso|pesa', 'cuanto pesa', 'fresca|congelada', 'carne', 'carne res|cerdo|pollo|que|tipo', 'es res', 'pollo', 'cerdo', 'gramos carne'],
    say: () => ({ text: 'La carne es 100 % de res madurada. No tenemos hamburguesa de pollo ni de cerdo en la carta. La Ahumada y las Papas Brava llevan tocineta.', options: ['¿Tienen opción sin carne?', MENU], link: toMenu }) },
  need('No quiero cocinar hoy', ['salimos|saliendo filo|hambre', 'nada nevera|comer|casa', 'nevera vacia|nada', 'tarde trabajo|oficina|universidad llegue|salgo|sali', 'antoj*', 'tripa*|muerto|muerta hambre', 'no quiero|tengo|hay|alcance cocinar|cocine|almuerzo|comida|mercado', 'cansad*|pereza|mamera cocinar', 'cansad*|pereza|mamera', 'nevera vacia', 'no almorce|comi|almorzado|comido', 'hambre', 'filo', 'llueve|lloviendo'], () => ({ text: `Tranqui, eso lo resolvemos: te llevamos la comida en unos ${DELIVERY_MINUTES} minutos. ¿Para cuántas personas es y les gusta el picante?`, options: ['Es solo para mí', 'Somos dos', '¿Cuál es la más picante?'] })),
  need('Somos dos', ['solo|sola casa', 'viernes|sabado|domingo|hoy plan|salir|novi*', 'solo para mi', 'para 2|dos|ambos', 'somos 2|dos', 'novi*|espos*|pareja', 'cita', 'para mi', 'solo yo'], read => ({ text: read.has('solo') ? `Para ti, el combo La Clásica: ${combos[0].desc} Vale ${cop(combos[0].price)}. ¿Lo quieres con picante o sin picante?` : `Para dos, dos combos: desde ${cop(combos[0].price * 2)} con La Clásica${combos[1].price * 2 >= FREE_FROM ? `, y con dos combos La Brava (${cop(combos[1].price * 2)}) el domicilio te sale gratis` : ''}. ¿Con picante o sin picante?`, options: ['¿Cuál es la más picante?', 'Sin picante', SENT], link: toCombos })),
  need('Vienen unos amigos a la casa', ['salimos|vamos estadio|partido|concierto|cine', 'sobrin*|hij*|nino* comida|darles|quieren', 'vienen|viene|llegan suegr*|papas|primos|visitas|companeros|tios', 'no se que darles|hacerles|ofrecer*', 'celebr*|cumple* somos|casa|hijo|hija', 'amig*|visita|invitad*|parche|familia vien*|lleg*|casa|partido|peliculas', 'ver partido|final', 'noche peliculas', 'reunion', 'somos 3|4|5|6|7|8|10|12|15|20', 'oficina|empresa almuerzo|comida|pedir', 'hacer fiesta'], read => {
    const n = Number(read.words.find(w => /^\d{1,2}$/.test(w)) ?? 0);
    return n > 1 ? { text: `Para ${n}, con un combo La Clásica cada uno serían ${cop(combos[0].price * n)}${combos[0].price * n >= FREE_FROM ? ' y el domicilio es gratis' : ''}. ¿Alguien come picante o no come carne?`, options: [COMBOS, '¿Tienen opción sin carne?', '¿Qué acompañantes tienen?'], link: toCombos }
      : { text: `¡Buen plan! Cada combo trae papas y bebida, y desde ${cop(FREE_FROM)} el domicilio es gratis. ¿Cuántos son?`, options: ['Somos 4', 'Somos 6', COMBOS], link: toCombos };
  }),
  need('Estoy a dieta', ['dieta', 'cuidando*|cuido', 'liviano|ligero|saludable|light', 'gimnasio|gym', 'proteina', 'engord*'], () => ({ text: `Lo más ligero de la carta es La Verde, de garbanzo y aguacate, por ${cop(price['La Verde'])}, o La Clásica sola, sin combo. No tengo las calorías de cada plato. ¿Comes carne o la prefieres sin carne?`, options: ['¿Tienen opción sin carne?', '¿Cuánto vale la Clásica?'], link: toMenu })),
  need('Estoy enguayabado', ['guayabo|enguayabado|resaca', 'rumba|tomando anoche'], () => ({ text: `Para eso, algo con sustancia: La Ahumada, con tocineta, por ${cop(price['La Ahumada'])}, y una limonada de coco por ${cop(price['Limonada de coco'])}. ¿Te la llevamos o vienes?`, options: [SENT, '¿Dónde quedan?', '¿Qué trae el combo La Ahumada?'] })),
  { id: 'horario', weight: 1.3, ask: HOURS, when: [...asks.hours, 'hora abr*|cierr*|cerr*|atiend*|atend*|sirven viernes|sabado|domingo|lunes|jueves'],
    say: read => {
      const { day, hour } = colombia(read.now), open = openSites(day, hour);
      const state = open.length > 1 ? 'Ahora mismo estamos abiertos.' : open.length ? 'A esta hora solo está abierta la sede de Laureles.' : 'En este momento estamos cerrados.';
      return { text: `${state}\n• ${laureles.name}: ${laureles.note}\n• ${poblado.name}: ${poblado.note}`, options: ['¿Dónde quedan?', SENT], link: toSites };
    } },
  { id: 'ubicacion', weight: 1.1, ask: '¿Dónde quedan?', when: [...asks.place, 'parte|zona|lugar|barrio medellin|ciudad|quedan|estan|poblado|laureles', 'restaurante queda|donde|ubicad*', 'ir local|restaurante', 'donde sede*|local*|restaurante', 'direccion laureles|poblado', 'sede laureles|poblado|cual*', 'laureles', 'poblado'],
    say: () => ({ text: `Estamos en Medellín:\n• ${laureles.name}: ${laureles.place.split(' · ')[0]}\n• ${poblado.name}: ${poblado.place.split(' · ')[0]}`, options: [HOURS, SENT], link: toSites }) },
  { id: 'parqueadero', ask: '¿Tienen parqueadero?', when: [...asks.parking, 'llevar|entrar|recib* perro|mascota*', 'mascota*', 'wifi', 'terraza'], say: () => ({ text: 'Ese detalle de las sedes no lo tengo. Te dejo el mensaje listo para que el equipo te confirme.', options: ['¿Dónde quedan?', HOURS], person: '¡Hola Brasa Brava! Tengo una pregunta sobre una sede: ' }) },
  { id: 'domicilio', weight: 1.1, ask: SENT, follow: ['cuanto', 'precio', 'vale', 'cuesta', 'valor', 'gratis'], when: ['cubren barrio|hasta|zona', 'cuanto pago domicilio|envio', 'pagar domicilio', 'cuanto entrega', 'cuanto pago entrega', 'llega*|traen|llevan|mandan casa|apartamento|oficina|barrio', 'minimo domicilio|pedido|gratis', 'a domicilio', 'traer*|mandar*|llevar* casa|apartamento|oficina|barrio', 'mandan|envian|llevan|traen|despachan a|hasta', 'cobran domicilio|envio', 'costo|precio|valor domicilio|envio', 'domicilio tiene costo', 'domiciliari*', 'pedir casa', 'sabaneta|envigado llevan|traen|mandan|llega*|domicilio*', 'domicilio*', 'domicilio cuanto|gratis|vale|costo', 'envi*', 'envio gratis', 'llevan a|hasta', 'traen a|hasta', 'reparten', 'cobertura', 'envigado|sabaneta|itagui|bello|medellin|belen|estrella|rionegro', 'llegan a|hasta', 'rappi|didi'],
    say: read => {
      const out = read.has('itagui|bello|estrella|rionegro|caldas|copacabana');
      return { text: `${out ? 'Por ahora no llegamos hasta allá. ' : ''}Llevamos domicilios a ${covered}. Es gratis desde ${cop(FREE_FROM)}; por debajo de ese valor, el equipo te confirma el costo según tu dirección.${out || read.has('envigado|sabaneta|medellin|belen|laureles|poblado') ? '' : ' ¿En qué barrio o municipio estás?'}`, options: ['¿Cuánto se demora?', PAY], link: toSites };
    } },
  { id: 'demora', weight: 1.2, ask: '¿Cuánto se demora?', when: ['cuanto rato', 'cuanto tiempo demor*|llega*|tard*|entrega*|espera*', 'cuando llega', 'minuto* demor*|llega*|tard*', 'cuanto tard*', 'cuanto falta|espero|esperar', 'rapido llega*', 'hora llega', 'tiempo espera|domicilio', 'demor*', 'cuanto demor*|tard*|llega', 'tiempo entrega|llega', 'minutos', 'rapido'],
    say: () => ({ text: `En promedio, ${DELIVERY_MINUTES} minutos desde que confirmas el pedido.`, options: [SENT, 'Quiero pedir'] }) },
  { id: 'pagos', weight: 1.5, ask: PAY, when: [...asks.pay, 'pago llega*|entrega'],
    say: read => ({ text: `${read.has('tarjeta|datafono') ? 'No tengo confirmado el pago con tarjeta. ' : ''}Puedes pagar en efectivo o por transferencia.${read.has('nequi|daviplata') ? ' Las cuentas disponibles te las da el equipo al confirmar el pedido.' : ''}`, options: ['Quiero pedir', SENT] }) },
  { id: 'promo', deal: true, weight: 1.2, ask: '¿Qué promociones tienen?', when: [...asks.discount, 'dos por 1', '2 por 1|uno|2', 'gratis hamburguesa', '2x1', '2x1 hoy|martes|hay', 'martes', 'martes promo*|que'],
    say: read => {
      const today = colombia(read.now).day === 2;
      return { text: `¡Sí hay! ${today ? 'Hoy es martes de 2×1' : 'Los martes hay 2×1'}; las condiciones te las confirma el equipo al pedir. Todos los días, el combo sale mejor que pedir todo por aparte, y desde ${cop(FREE_FROM)} el domicilio es gratis.\n¿Qué se te antoja? Así te digo qué te conviene.`, options: ['¿Cuánto vale la Clásica?', '¿Cuánto vale la Brava?', '¿Cuánto vale la Ahumada?'], person: '¡Hola Brasa Brava! Quiero saber qué incluye el 2×1 de los martes.' };
    } },
  { id: 'comprar', ask: 'Quiero pedir', when: [...asks.buy, 'me das|da|vende|regala hamburguesa|combo', 'quiero una|2|3|4 hamburguesa|combo'],
    say: () => ({ text: 'Dime qué se te antoja, o toca «Pedir» en el plato que quieras. Se arma un mensaje de WhatsApp con tu pedido y tú solo agregas la dirección.', options: [COMBOS, MENU, '¿Qué me recomiendas?'], link: toMenu }) },
  { id: 'alergenos', ask: 'Tengo una alergia', first: true, when: ['huevo|soya|nueces|mariscos|pescado|leche|trigo|harina', 'ingrediente* alerg*', 'diabet*|azucar|embaraz*', 'calorias|nutricional*', 'alerg*', 'gluten', 'celiac*', 'mani', 'lactosa', 'intoleran*', 'contiene|tiene mani|gluten|lactosa|nueces|huevo|soya', 'trazas'],
    say: () => ({ text: 'Con las alergias no me arriesgo: no puedo garantizar que un plato esté libre de alérgenos. Cuéntale tu caso al equipo antes de pedir.', options: [PERSON], person: '¡Hola Brasa Brava! Tengo una alergia y quiero confirmar qué puedo pedir. Soy alérgico a: ' }) },
  { id: 'reserva', weight: 1.3, ask: '¿Puedo reservar una mesa?', when: ['mesa personas|esta|hoy|manana', 'cumpleanos|aniversario|grado celebra*', 'apartar mesa', 'somos personas', 'mesa hay|disponible|grande', 'celebrar|celebracion', 'sitio|espacio personas|grupo', 'reserv*', 'reserv* mesa', 'mesa', 'mesa para', 'separar mesa', 'cumpleanos', 'grupo', 'evento'],
    say: () => ({ text: 'No tengo la disponibilidad de mesas. Te dejo el mensaje listo para que el equipo te confirme.', options: ['¿Dónde quedan?', HOURS], person: '¡Hola Brasa Brava! Quiero reservar una mesa.\nSede: \nDía y hora: \nPersonas: ' }) },
  { id: 'pedido', weight: 1.5, ask: 'Tengo un problema con mi pedido', when: [...asks.problem, 'esper* pedido|hora|minutos|domicilio', 'hora pedido llega*|esper*', 'trajeron|llego|mandaron|enviaron|dieron otra|otro|mal|equivocad*|equivoc*|fria|frio|incompleto|cruda|crudo|quemada'],
    say: () => ({ text: 'Siento que haya pasado eso. Yo no puedo ver los pedidos, pero el equipo sí: te dejo el mensaje listo para que lo resuelvan.', options: [PERSON], person: '¡Hola Brasa Brava! Tuve un problema con mi pedido.\nA nombre de: \nQué pasó: ' }) },
  { id: 'recomendar', also: read => read.has('pelicula*|serie*|cancion*|libro*|juego*') ? -9 : 0, ask: '¿Qué me recomiendas?', when: ['cual* mejor|mejores|rica|top|estrella', 'cual pido|escojo|elijo', 'no se cual|que pedir|pido', 'primera vez', 'especialidad', 'mas grande|rica|completa', 'buena|rica cual', 'recomiend*', 'recomendacion', 'cual* mejor|rica|vendida|popular|pedida|piden', 'mas vendida|pedida|popular|piden', 'favorita', 'que me sugier*', 'antoj*'],
    say: (): Answer => ({ text: `${combos[0].name} es la más pedida: en combo vale ${cop(combos[0].price)}. Si te gusta el picante, La Brava; si quieres algo más grande, La Ahumada, con carne de 200 g.`, options: combos.map(c => `¿Qué trae el combo ${c.name}?`), link: toCombos }) },
];
export const brasaBrava = () => business({
  guide: {
    ask: '¿Se te antoja una hamburguesa, un combo o algo para acompañar?', options: [MENU, COMBOS, '¿Qué me recomiendas?'],
    items: () => [...combos.map(c => ({ key: `combo ${c.name}`, name: `Combo ${c.name}`, price: c.price })), ...Object.values(menu).flat().map(([n, , p]) => ({ key: n, name: n, price: p }))],
    perk: b => b >= FREE_FROM ? `Con pedidos desde ${cop(FREE_FROM)} el domicilio es gratis.` : '',
    home: ['medellin', 'envigado', 'sabaneta', 'itagui', 'bello', 'rionegro'], away: city => `En ${city} no estamos. Nuestras sedes quedan en Medellín, en ${laureles.name} y ${poblado.name}, y llevamos domicilios a ${covered}.`,
    reach: { text: `No tienes que venir: te lo llevamos. Hacemos domicilios a ${covered}, y es gratis desde ${cop(FREE_FROM)}. ¿En qué barrio estás?`, options: [COMBOS, PAY, '¿Dónde quedan?'] },
    volume: { text: `Para pedidos grandes, el equipo te cotiza según la cantidad. Lo que ya es fijo: desde ${cop(FREE_FROM)} el domicilio es gratis y los martes hay 2×1. ¿Para cuántas personas es?`, person: '¡Hola Brasa Brava! Quiero cotizar un pedido grande.\nPersonas: \nFecha: \nQué me gustaría pedir: ' },
  },
  name: 'Brasa Brava', topics, start: [COMBOS, SENT, HOURS], person: '¡Hola Brasa Brava! Quiero hablar con una persona del equipo.',
  hello: '¡Quiubo! Soy el asistente de Brasa Brava. Pregúntame por la carta, los domicilios o los horarios.',
  voice: { hi: '¡Quiubo! ¿Con hambre? Pregúntame por la carta, los domicilios o los horarios.', thanks: '¡Con todo el gusto! Aquí sigue la brasa prendida.', bye: '¡Nos vemos! Que no se enfríe la brasa.' },
});
