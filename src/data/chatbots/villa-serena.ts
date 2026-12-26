// What the Villa Serena chatbot knows: the homes published in its panel. It never promises that one is free or that a bank will lend.
import type { Read, Topic } from '../../scripts/chatbot/engine';
import { words } from '../../scripts/chatbot/text';
import { cop } from '../../scripts/sample-db';
import type { Home } from '../samples/villa-serena';
import { business, list, PERSON } from './comun';
import * as asks from './frases';
import { need } from './situaciones';

const ALL = '¿Qué inmuebles tienen?', VISIT = 'Quiero visitar un inmueble', DOCS = '¿Qué documentos piden?', CREDIT = '¿Ayudan con el crédito?', BUY = 'Quiero comprar', RENT = 'Quiero arrendar';
const toList = { label: 'Ver inmuebles', href: '#inmuebles' }, toHelp = { label: 'Pedir asesoría', href: '#asesoria' };
const follow = ['cuanto', 'precio', 'vale', 'cuesta', 'valor', 'canon', 'area', 'metros', 'habitacion*', 'cuarto*', 'bano*', 'parque*', 'garaje*', 'donde', 'queda', 'ubicad*', 'tiene', 'administracion', 'disponible*', 'barrio'];
const places: [RegExp, string][] = [[/^(bogota|rosales|chapinero)$/, 'Bogotá'], [/^(medellin|poblado)$/, 'Medellín'], [/^(cartagena|castillogrande)$/, 'Cartagena'], [/^(rionegro|llanogrande)$/, 'Rionegro']];
const other = /^(cali|barranquilla|pereira|manizales|bucaramanga|envigado|sabaneta|itagui|bello|marta|armenia|chia|cucuta|ibague|neiva|pasto|villavicencio|jamundi|palmira|soacha)$/;

type Wish = { deal?: Home['deal']; city?: string; elsewhere?: boolean; type?: string; rooms?: number; max?: number };
const wish = (w: string[]): Wish => {
  const t = w.join(' '), out: Wish = {};
  if (/\b(compr\w*|venta|vend\w*|adquirir|invert\w*|inversion|propi[oa])\b/.test(t)) out.deal = 'Venta';
  if (/\b(arr?i?end\w*|alquil\w*|rent\w*|canon|mensual\w*|al mes)\b/.test(t)) out.deal = 'Arriendo';
  out.city = places.find(([re]) => w.some(x => re.test(x)))?.[1];
  out.elsewhere = !out.city && w.some(x => other.test(x));
  out.type = /\b(aparta\w*|aptos?|penthouse)\b/.test(t) ? 'Apartamento' : /\blofts?\b/.test(t) ? 'Loft' : /\b(fincas?|parcela|campestre|casa de campo)\b/.test(t) ? 'Finca' : /\bcasas?\b/.test(t) && !/\b(en|para la|de la|mi) casa\b/.test(t) ? 'Casa' : undefined;
  out.rooms = Number(t.match(/\b(\d{1,2}) (?:habitacion\w*|cuartos?|alcobas?|piezas?|dormitorios?)\b/)?.[1]) || undefined;
  const n = w.map(Number).filter(x => x >= 500_000), few = Number(t.match(/\b(\d{1,4}) ?m\b/)?.[1]);
  out.max = n.length ? Math.max(...n) : few ? few * 1e6 : undefined;
  return out;
};
const defined = (o: Wish) => Object.fromEntries(Object.entries(o).filter(([, v]) => v)) as Wish;

export function villaSerena(all: Home[]) {
  const homes = all.filter(h => h.live), price = (h: Home) => cop(h.price) + (h.deal === 'Arriendo' ? ' al mes' : '');
  const cities = [...new Set(homes.map(h => h.city))], row = (h: Home) => `• ${h.title}, ${h.area}, ${h.city}: ${price(h)} en ${h.deal.toLowerCase()}`;
  const called = (h: Home) => { const own = words(h.title).filter(w => w.length > 3 && !/^(casa|apartamento|loft|finca|penthouse)$/.test(w)); return [...own, h.id.toLowerCase().replace('-', ' '), ...own.map(o => `${words(h.title)[0]} ${o}`), ...(/penthouse/i.test(h.title) ? ['penthouse'] : []), ...(h.type === 'Loft' ? ['loft'] : [])]; };
  const visit = (h?: Home) => `Hola Villa Serena, quiero visitar ${h ? `${h.title} (${h.id})` : 'un inmueble'}.\nNombre: \nDía que me sirve: `;
  /** What they want, joining this message with the last ones. */
  const wanted = (read: Read) => [...read.heard].reverse().concat([read.words]).map(w => defined(wish(w))).reduce((a, b) => ({ ...a, ...b }), {} as Wish);
  const missing = (w: Wish) => !w.deal ? '¿Es para comprar o para arrendar?' : !w.city ? `¿En qué ciudad? Tenemos en ${list(cities)}.` : !w.max ? w.deal === 'Arriendo' ? '¿Hasta cuánto quieres pagar al mes?' : '¿Hasta cuánto quieres invertir?' : '¿Quieres que te preparemos una visita?';
  const next = (w: Wish) => !w.deal ? [BUY, RENT] : !w.city ? cities.slice(0, 3).map(c => `En ${c}`) : [VISIT, ALL];
  const find = (w: Wish) => {
    const fits = (keys: (keyof Wish)[]) => homes.filter(h => keys.every(k => !w[k] || (k === 'max' ? h.price <= w.max! : k === 'rooms' ? h.rooms >= w.rooms! : k === 'elsewhere' ? true : h[k] === w[k])));
    const exact = w.elsewhere ? [] : fits(['deal', 'city', 'type', 'rooms', 'max']);
    if (exact.length) return { rows: exact, exact: true };
    for (const keys of [['deal', 'city', 'max'], ['deal', 'max', 'rooms'], ['deal', 'max'], ['deal', 'city'], ['deal']] as (keyof Wish)[][]) { const rows = fits(keys); if (rows.length) return { rows, exact: false }; }
    return { rows: homes, exact: false };
  };
  const search = (read: Read, intro = '') => {
    let w = wanted(read);
    const { rows, exact } = find(w);
    // With only one kind of deal left there is nothing to ask about it.
    if (exact && rows.length && rows.every(h => h.deal === rows[0].deal)) w = { ...w, deal: rows[0].deal };
    if (!homes.length) return { text: 'En este momento no hay inmuebles publicados. Cuéntale al equipo qué buscas y te avisan.', options: [PERSON], person: visit() };
    const head = intro || (exact ? 'Esto es lo que hay publicado:' : `${w.elsewhere ? `Por ahora tenemos inmuebles en ${list(cities)}.` : 'No tengo uno que cumpla con todo.'} Lo más parecido:`);
    return { text: `${head}\n${rows.slice(0, 4).map(row).join('\n')}\n${missing(w)}`, options: exact || !w.city ? next(w) : [ALL, PERSON], link: toList, person: `Hola Villa Serena, quiero que me ayuden a buscar inmueble.\nPara: ${w.deal === 'Venta' ? 'comprar' : w.deal === 'Arriendo' ? 'arrendar' : ''}\nCiudad: ${w.city ?? ''}\nPresupuesto: ${w.max ? cop(w.max) : ''}\nHabitaciones: ${w.rooms ?? ''}` };
  };
  const topics: Topic[] = [
    ...homes.map((h): Topic => ({ id: 'producto', key: h.id, weight: 1.2, ask: `Cuéntame de ${h.title}`, when: called(h), follow, say: () => ({
      text: `${h.title}, ${h.type.toLowerCase()} en ${h.deal.toLowerCase()} en ${h.area}, ${h.city}: ${price(h)}. ${h.text} Tiene ${h.m2.toLocaleString('es-CO')} m², ${h.rooms} ${h.rooms === 1 ? 'habitación' : 'habitaciones'}, ${h.baths} ${h.baths === 1 ? 'baño' : 'baños'} y ${h.parking} ${h.parking === 1 ? 'parqueo' : 'parqueos'}.\nEstá publicado, pero la disponibilidad te la confirma el equipo. ¿Te gustaría visitarlo?`,
      options: [VISIT, ALL, DOCS], link: toList, person: visit(h), photo: { src: `muestras/villa-serena/${h.photo}.webp`, alt: h.title },
    }) })),
    { id: 'buscar', ask: ALL, when: ['que tienes|tienen millones', 'millones', 'inmueble*|propiedad*|vivienda*', 'que inmueble*|propiedad*|tienen|hay', 'compr*|arriend*|arrend*|alquil*', 'casa*|apartamento*|apto*|finca*', 'catalogo', 'lista', 'mudar*|mudanza', 'donde|para vivir', 'apartaestudio', 'habitaciones|cuartos|alcobas', 'venta', 'mar|playa vista|cerca', 'mas barato|economico|caro|grande|pequeno', '=precios', 'presupuesto'],
      also: read => { const w = defined(wish(read.words)); return Object.keys(w).length * 1.1; }, say: read => search(read) },
    { id: 'buscar', key: 'comprar', ask: BUY, when: ['quiero|quisiera compr*', 'invertir|inversion', 'compr*'], say: read => search(read) },
    { id: 'buscar', key: 'arrendar', ask: RENT, when: ['quiero|quisiera arriend*|arrend*|alquil*', 'arriend*|arrend*|alquil*'], say: read => search(read) },
    ...cities.map((c): Topic => ({ id: 'buscar', key: c, ask: `En ${c}`, when: [`en|hay|tienen ${words(c)[0]}`], also: read => wish(read.words).city === c ? 1.2 * Object.keys(defined(wish(read.words))).length + .1 : 0, say: read => search(read) })),
    { id: 'visita', weight: 2, ask: VISIT, when: ['pasar|ir mirar|ver|conocer', 'quisiera|quiero|puedo|podemos|queremos conocer*|ver* sabado|domingo|hoy|manana|lunes|martes|miercoles|jueves|viernes|loft|penthouse|casa|apartamento|finca', 'recorrido|recorrer', 'puede|puedo|podemos ver hoy|manana|sabado|domingo', 'cuando mostrar*|muestran', 'visit*', 'visit* inmueble|casa|apartamento', 'conocer*|ver* persona|inmueble|casa|apartamento|finca', 'cita', 'agend*', 'puedo ir ver*', 'cuando puedo ver*|conocer*', 'mostrar*|ensenar* inmueble|casa|apartamento'], say: read => { const h = homes.find(x => x.id === read.about); return { text: `Te acompañamos a conocer máximo tres inmuebles por jornada, con los documentos revisados antes de salir. ${h ? `¿Qué día te sirve para ver ${h.title}?` : '¿Cuál quieres ver y qué día te sirve?'}`, options: h ? [ALL, DOCS] : homes.slice(0, 2).map(x => `Cuéntame de ${x.title}`), link: toList, person: visit(h) }; } },
    { id: 'credito', weight: 2, ask: CREDIT, when: ['credito|hipoteca*|prestamo|leasing', 'banco', 'subsidio*', 'financ*', 'cuota inicial', 'pag* cuotas|plazos|como', 'cesantias', 'reportado|datacredito'], say: () => ({ text: 'El crédito lo aprueba el banco, así que no puedo prometerte que salga ni decirte la cuota. El equipo sí te orienta con lo que necesitas para comprar. ¿Ya tienes un crédito preaprobado o estás empezando?', options: [DOCS, BUY, PERSON], link: toHelp, person: 'Hola Villa Serena, tengo preguntas sobre cómo pagar un inmueble.\nPresupuesto: \nCrédito preaprobado (sí o no): ' }) },
    { id: 'documentos', weight: 2.6, ask: DOCS, when: ['documento*|papel*|papeles', 'requisito*', 'fiador*|codeudor*|poliza', 'que necesito|piden arriend*|arrend*|compr*', 'escritura*|notaria|tradicion|libertad', 'deposito', 'contrato*', 'estudio arriend*|arrend*'], say: () => ({ text: 'Los documentos de cada inmueble se revisan antes de la visita. La lista exacta de requisitos para ti no la tengo: depende del negocio y te la da el equipo. ¿Es para comprar o para arrendar?', options: [BUY, RENT, PERSON], person: 'Hola Villa Serena, quiero saber qué documentos necesito.\nPara (comprar o arrendar): ' }) },
    { id: 'administracion', weight: 1.2, ask: '¿La administración está incluida?', when: ['administracion', 'administracion cuanto|incluid*|vale', 'servicios publicos|incluid*', 'gastos|impuesto*|predial', 'estrato'], say: () => ({ text: 'En el Apartamento Claro, de Medellín, la administración va incluida en el canon. De los demás no tengo ese dato, ni el estrato ni los impuestos; te los confirma el equipo. ¿Cuál te interesa?', options: [ALL, PERSON], person: 'Hola Villa Serena, quiero saber cuánto se paga de administración en: ' }) },
    { id: 'mascotas', weight: 1.2, ask: '¿Aceptan mascotas?', when: ['mascota*|perro*|gato*|gata*', 'acept*|recib*|permit* mascota*|perro*|gato*|gata*', 'amoblad*', 'ascensor', 'piscina|gimnasio|zona social', 'jardin|patio', 'balcon|terraza'], say: read => {
      const rows = read.has('balcon|terraza') ? homes.filter(h => /balcón|terraza/i.test(h.text)) : read.has('jardin|patio') ? homes.filter(h => /jard|huerta|zona de/i.test(h.title + h.text)) : read.has('ascensor') ? homes.filter(h => /ascensor/i.test(h.text)) : [];
      return rows.length ? { text: `Estos lo tienen:\n${rows.map(row).join('\n')}\n¿Alguno te gusta para visitarlo?`, options: [VISIT, ALL], link: toList } : { text: 'Ese detalle no lo tengo registrado y no quiero suponerlo. ¿De cuál inmueble es? El equipo te lo confirma.', options: [ALL, PERSON], person: 'Hola Villa Serena, tengo una pregunta sobre un inmueble.\nInmueble: \nPregunta: ' };
    } },
    { id: 'publicar', weight: 2.2, ask: 'Quiero vender mi casa', when: ['queremos|quiero|necesito|debo vender*|venderla|venderlo', 'hered* casa|apartamento|finca|lote', 'vender*|vendo mi|nuestra|herencia|heredada', 'tengo casa|apartamento|finca|lote|local vender|venta|arrendar', 'poner venta', 'vender|venda|venden mi|nuestro|nuestra', 'quiero|necesito vender|vendo', 'arriend*|arrend* mi casa|apartamento|finca', 'publicar|consignar inmueble|casa|apartamento|finca|mi', 'avaluo casa|apartamento|finca|inmueble|mi', 'cuanto vale mi casa|apartamento|finca', 'comision', 'vender casa|apartamento|finca|lote quiero|mi|necesito'], say: () => ({ text: 'Con gusto. Cuéntale al equipo qué inmueble es y ellos te dicen las condiciones; la comisión y el avalúo no los tengo publicados. ¿En qué ciudad está?', options: [PERSON, ALL], person: 'Hola Villa Serena, quiero que me ayuden a vender o arrendar mi inmueble.\nCiudad y barrio: \nTipo: \nÁrea: ' }) },
    { id: 'ubicacion', ask: '¿Dónde quedan?', when: [...asks.place, ...asks.hours, 'oficina'], say: () => ({ text: `La dirección de la oficina y su horario no los tengo publicados; el equipo te los da. Tenemos inmuebles en ${list(cities)}. ¿En cuál ciudad buscas?`, options: cities.slice(0, 3).map(c => `En ${c}`), person: 'Hola Villa Serena, ¿dónde queda la oficina y en qué horario atienden?' }) },
    { id: 'negociar', weight: 2, deal: true, also: read => read.has('dejan|dejas|ofrezco') && wish(read.words).max ? 2 : 0, ask: '¿El precio es negociable?', when: [...asks.discount, 'negociable|negocian|rebajan', 'ofert* menos', 'ultimo precio', 'dejan'], say: () => ({ text: 'El precio publicado es el de partida. No puedo ofrecerte una rebaja, pero el equipo sí le lleva tu propuesta al propietario. ¿Qué inmueble te interesa y cuánto ofrecerías?', options: [ALL, VISIT], person: 'Hola Villa Serena, quiero hacer una propuesta.\nInmueble: \nMi oferta: ' }) },
    need('La familia está creciendo', ['embaraz*|bebe apartamento|casa|chiquito|pequen*', 'chiquito|pequen* apartamento|casa ya|queda|quedo|muy', 'perr*|gat* correr|espacio|patio|jardin', 'no cabemos', 'queda|quedo grande', 'hij* fueron|independiz*', 'nos casamos', 'nos casamos|caso junio|pronto|casa', 'cuarto|habitacion|espacio cada uno|nino*|nina*|hij*', 'compart* cuarto|habitacion|cama', 'viene|llega otro bebe|hijo|hija', 'mi mama|papa|suegra vive|viene|vivir', 'sin escaleras', 'mayor|mayores|abuel* casa|escaleras', 'trabaj* casa|remoto espacio|estudio', 'familia creciendo|crece|crecer|grande', 'va|vamos nacer|bebe|casar*', 'casa|apartamento quedo|queda pequen*|estrech*|chiquit*', 'ya no cabemos', 'hij* cuarto|espacio|jugar', 'necesit* mas espacio', 'me caso|casamos'], read => { const w = wanted(read), rows = find({ ...w, rooms: w.rooms ?? 3 }).rows; return { text: `¡Qué buena etapa! Con tres habitaciones o más tenemos:\n${rows.slice(0, 4).map(row).join('\n')}\n${missing(w)}`, options: next(w), link: toList }; }, 2.4),
    need('Me trasladan de ciudad por trabajo', ['consegui|encontre|nuevo trabajo|empleo', 'soy de|del', 'empresa manda|envia|traslad*|mando', 'trabajar|trabajo bogota|medellin|cartagena|rionegro', 'me mudo|mudo|mudar*|mudamos', 'meses|temporada bogota|medellin|cartagena trabaj*|estudi*|vivir', 'consegui|sali* trabajo', 'entra|empieza|va|voy universidad|estudiar', 'hij* universidad|estudiar', 'traslad*', 'nuevo trabajo|empleo', 'me voy|vamos vivir', 'trabajo desde casa', 'llego|llegamos ciudad', 'universidad|estudiar|estudia', 'vivo solo|sola', 'independizar*', 'separado|separada|divorci*', 'acabo|me separ*', 'vivir juntos|solo|sola|novi*|espos*|pareja'], read => { const w = wanted(read), rows = find({ deal: 'Arriendo', ...w }).rows; return { text: `Para llegar sin complicarte, arrendar suele ser lo más práctico:\n${rows.slice(0, 4).map(row).join('\n')}\n${w.city ? missing({ deal: 'Arriendo', ...w }) : `¿A qué ciudad llegas? Tenemos en ${list(cities)}.`}`, options: w.city ? next(w) : cities.slice(0, 3).map(c => `En ${c}`), link: toList }; }, 2.4),
    need('Estoy cansado del ruido', ['montana*|bosque|rio|pajaros|naturaleza', 'despertar*', 'vecino* bulla|ruido|musica|problema*|insoportable*|aguanto', 'no aguanto|soporto', 'aire puro|limpio', 'sembrar|huerta|animales', 'ruido|bulla|trancon|trafico|smog', 'descansar|tranquil*|paz|silencio', 'campo|naturaleza|verde|montana*', 'pensionad*|pension|jubil*', 'salir|fuera ciudad'], () => { const rows = homes.filter(h => h.city === 'Rionegro' || h.type === 'Finca'); return { text: rows.length ? `Para vivir con más calma, mira estas:\n${rows.map(row).join('\n')}\n¿Es para vivir todo el año o para los fines de semana?` : '¿En qué ciudad te gustaría y es para comprar o arrendar?', options: rows.length ? rows.slice(0, 2).map(h => `Cuéntame de ${h.title}`) : [BUY, RENT], link: toList }; }, 2.4),
    need('Pago mucho arriendo', ['tirar|botar|perder plata arriendo', 'dejar arriendo|arrendar', 'arriendo|arrendando plata|perdid*|boto|botando|cuota|caro', 'cansad*|aburrid* arriendo|arrendar', 'vivo arrendad*|arriendo', 'pag* mucho|caro|tanto arriend*|arrend*', 'mucho arriend*|arrend* pago|pagando', 'arriend*|arrend* mucho|caro|subi*|aumento', 'casa propia', 'dejar pagar arriend*|arrend*', 'me piden|pidieron|pidio casa|apartamento|desocupar|entregar', 'vence*|acaba* contrato'], () => ({ text: '¿Prefieres un arriendo más cómodo o ya quieres pensar en comprar? Dime también la ciudad y cuánto puedes pagar, y te muestro lo que hay.', options: [RENT, BUY, CREDIT], link: toList }), 2.4),
  ];
  return business({
    guide: {
      ask: '¿Buscas comprar o arrendar, y en qué ciudad?', options: [BUY, RENT, ALL],
      home: ['bogota', 'medellin', 'cartagena', 'rionegro'], away: city => `En ${city} no tenemos inmuebles publicados por ahora. Tenemos en ${list(cities)}. ¿Te sirve alguna?`,
      reach: { text: 'Te acompañamos a las visitas, hasta tres inmuebles por jornada. Si estás en otra ciudad, cuéntale al equipo y cuadran cómo mostrarte el inmueble. ¿Cuál quieres ver?', options: [ALL, VISIT], person: visit() },
      budget: { under: 2e6, text: 'Con ese valor no hay nada publicado en este momento. Dime si es para arrendar o para comprar y en qué ciudad, y te muestro lo más cercano.', options: ['Quiero arrendar', 'Quiero comprar'] },
    volume: { text: 'Para varios inmuebles o para una empresa, la propuesta la arma el equipo. ¿Cuántos buscas y en qué ciudad?', person: 'Hola Villa Serena, busco varios inmuebles.\nCuántos: \nCiudad: \nPresupuesto: ' },
      delivery: { text: 'Nosotros te acompañamos a ver los inmuebles: máximo tres por jornada. ¿Cuál quieres conocer?', options: [VISIT, ALL] },
    },
    name: 'Villa Serena', topics, start: [BUY, RENT, VISIT], person: 'Hola Villa Serena, quiero hablar con una persona del equipo.',
    hello: 'Hola, soy el asistente de Villa Serena. Dime qué buscas, en qué ciudad y hasta cuánto, y te muestro lo que hay.',
    voice: { hi: 'Hola, bienvenido a Villa Serena. ¿Buscas para comprar o para arrendar?', thanks: 'Con gusto. Aquí estoy si quieres ver otro inmueble.', bye: 'Hasta pronto. Que encuentres tu lugar.' },
  });
}
