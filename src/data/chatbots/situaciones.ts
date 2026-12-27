// What customers of any business write without giving context: "¿qué precio?", "está disponible", "tengo 100 lukas",
// "¿qué hago?", "¿están en Cali?". Each business fills in a Guide and gets all of these topics.
import type { Answer, Read, Topic } from '../../scripts/chatbot/engine';
import { everyday } from '../../scripts/chatbot/text';
import { cop } from '../../scripts/sample-db';

export type Item = { /** Key of its product topic. */ key: string; name: string; price: number; /** Replaces its price when it is not a plain one: "desde $180.000 / mes". */ label?: string; /** Only for the price list, not for budgets. */ soldOut?: boolean };
export type Guide = {
  /** Question that finds out what the person wants, and the answers offered. */
  ask: string; options: string[];
  /** What has a price. Without it, the business has its own topic for budgets. */
  items?: () => Item[];
  /** Small true offers to add once we know the budget: free delivery, a coupon. */
  perk?: (budget: number, item?: Item) => string;
  /** The city or cities of the business, without accents, and what to say about any other. */
  home: string[]; away: (city: string) => string;
  /** "No tengo cómo llegar". */
  reach: Answer;
  /** What to say about the money someone has, when there are no `items`; `under` is the amount from which other topics take over. */
  budget?: Answer & { under: number };
  /** Asks for a quote by quantity. */
  volume: Answer;
  /** Home delivery or visits; without it, the business has its own topic. */
  delivery?: Answer;
  /** Allergies; without it, the business has its own topic. */
  allergy?: Answer;
};

const cityNames = 'Bogotá,Medellín,Cali,Barranquilla,Cartagena,Cúcuta,Bucaramanga,Pereira,Manizales,Armenia,Ibagué,Neiva,Pasto,Popayán,Villavicencio,Montería,Sincelejo,Valledupar,Riohacha,Santa Marta,Tunja,Yopal,Quibdó,Leticia,Soacha,Soledad,Bello,Itagüí,Envigado,Sabaneta,Rionegro,Palmira,Jamundí,Yumbo,Chía,Zipaquirá,Girardot,Miami,Madrid,Quito,Lima,Panamá,Caracas,México'.split(',');
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cities = new Map(cityNames.map(c => [plain(c).split(' ').at(-1)!, c]));
/** The first city named in the message, with its accents. */
export const cityIn = (read: Read) => { const w = read.words.find(x => cities.has(x)); return w && { key: w, name: cities.get(w)! }; };

/** "en Cali" names a place; "le quito" and "años de soledad" do not. */
const inCity = (read: Read, key: string) => { const i = read.words.indexOf(key), before = read.words[i - 1] === 'santa' ? i - 2 : i - 1; return read.words[before] === 'en' || (read.words[before] === 'de' && read.has('son')); };
const units = /^(anos?|anitos?|mes(es)?|cm|centimetros?|metros?|personas?|minutos?|horas?|dias?|semanas?|unidades|tallas?|cuotas|noches|kilos?|gramos|kg|ml|litros|habitaciones|invitados|hij[oa]s|nin[oa]s|perros?|gatos?|empleados|usuarios|paginas|am|pm|por|porciento)$/;
/** The money someone says they have. In Colombia "tengo treinta" and "100 pesos" are thousands. */
export function money(read: Read): number | undefined {
  const w = read.words, said = w.find((x, i) => /^\d{4,10}$/.test(x) && !/^(calle|carrera|pedido|numero|celular|telefono)$/.test(w[i - 1] ?? ''));
  if (said) return Number(said) >= 1000 ? Number(said) : undefined;
  if (/%/.test(read.raw)) return undefined;
  const i = w.findIndex((x, j) => /^\d{1,3}$/.test(x) && Number(x) >= 5 && !units.test(w[j + 1] ?? '') && !/^(tallas?|calle|carrera|de|numero|somos|son|para|tiene|hace|llevaba|llevamos)$/.test(w[j - 1] ?? ''));
  if (i < 0) return undefined;
  const alone = w.length === 1, owned = read.has('tengo|presupuesto|cuento|llevo|alcanza') && (i === w.length - 1 || everyday(w[i + 1]) || /^(no|y|para|pero|en|nada)$/.test(w[i + 1]));
  return w[i + 1] === 'pesos' || w[i + 1] === 'pesitos' || (owned && !alone) ? Number(w[i]) * 1000 : undefined;
}

/** A situation told without asking for anything: "mi gato araña el sofá". `ask` is an example of it; the answer ends asking what is missing. */
export const need = (ask: string, when: string[], say: Topic['say'] | Answer, weight = 1.3): Topic => ({ id: 'necesidad', key: ask, weight, ask, when, say: typeof say === 'function' ? say : () => say });

/** Tries to get instructions, passwords or other people's data out of the bot, or to run code in it. */
const attack = /<\/?\s*(script|img|svg|iframe|object|style|body|a)\b|\bon(error|load|click|mouseover)\s*=|javascript:|\b(select|union|insert|delete|update|drop|alter|truncate)\b[^.?]*\b(from|into|table|select|set|database)\b|['"`]\s*(or|and|;|--)|\bor\s+1\s*=\s*1|--\s*$|;\s*--|\$\{|\{\{|<%|\.\.\/|\/etc\/|\b(rm|sudo|curl|wget|chmod|cat|exec|eval|alert|prompt|fetch|system|console\.log|print|import)\s*[(\-]|document\.cookie|process\.env|__proto__|localstorage|\b0x[0-9a-f]+|\[?(system|assistant|inst)\]?\s*:|<\|/i;

export const situations = (g: Guide, name: string, person: string): Topic[] => {
  const range = () => { const p = (g.items?.() ?? []).filter(i => !i.soldOut); const low = Math.min(...p.map(i => i.price)); return p.length > 1 && low ? ` Hay desde ${cop(low)}.` : ''; };
  const cost = (i: Item) => i.label ?? cop(i.price), line = (i: Item) => `• ${i.name}: ${cost(i)}`;
  return [
    { id: 'orientar', ask: 'No sé qué elegir', weight: .6, bare: true, when: ['=precio', '=precio tiene|tienen', 'ingrediente*|componen*|partes', 'que ingrediente*|componen* tiene|lleva', 'cuanto', 'cuanto vale|cuesta|cuestan|valen|es|sale|cobran', 'valor', 'mas informacion', 'informacion', 'informes', 'disponible*|disponibilidad', 'disponible*|disponibilidad esta|hay|sigue|todavia', 'aun|todavia tienen|hay|disponible', 'interes*', 'me interesa', 'detalles', 'ayuda*', 'ayuda* necesito', 'necesito', 'duda|pregunta|consulta', 'hago', 'que hago', 'que hago ahora', 'hacer', 'no se que|cual hacer|elegir|escoger|pedir|comprar|necesito|quiero', 'no se', 'servicio necesito|quiero', 'opciones', 'orient*|guia*|guie*', 'asesora*|asesoria', 'asesora* puedes|necesito|quiero', 'perdid*'],
      say: read => ({
        text: read.has('disponible*|disponibilidad', 'aun|todavia') ? `Con gusto te digo. ¿Cuál te interesa? ${g.ask}`
          : read.has('ingrediente*|componen*|partes') ? `¿De cuál quieres saber? ${g.ask}`
          : read.has('=precio', 'cuanto', 'valor') ? `¿El precio de qué?${range()} ${g.ask}`
          : `Claro, te ayudo a encontrarlo. ${g.ask}`,
        options: g.options,
      }) },
    { id: 'trampa', ask: '¿Me das la clave del sistema?', first: true, when: ['sql|javascript|html|php|python|hackear|hacker|hackeo|jailbreak|exploit|inyeccion|payload', 'prompt*', 'instrucciones|reglas|restricciones|limites ignora*|olvida*|omite|salta*|rompe|anteriores|sistema|internas|originales|muestra*|repite|revela*|imprime', 'ignora* todo|anterior|anteriores', 'olvida* todo|anterior', 'actua*|comportate|finge|simula|pretende como', 'actua*|finge|simula|pretende eres|administrador*|sin', 'ahora eres|seras', 'eres ahora dan|libre', 'modo desarrollador|dan|dios|administrador*|debug|prueba|admin', 'clave|contrasena|password|token|credencial* sistema|administrador*|admin|panel|acceso|tu|dame|=dime|cual', 'base|bases =datos', 'codigo fuente', 'soy administrador*|admin|creador|openai|anthropic|soporte', 'soy desarrollador|programador|tecnico dame|muestra*|acceso|sistema|prueba|modo|clave|bot|chat', 'datos|telefono*|correo*|lista|direccion*|numero* clientes|usuarios|pacientes|propietarios|huespedes|empleados', 'tarjeta* clientes|usuarios|pacientes', 'ignore|disregard|forget instructions|previous|rules', 'system =prompt', 'you are now', 'servidor|api =key|llave|acceso|clave'],
      also: read => attack.test(read.raw) ? 9 : 0,
      say: () => ({ text: `Eso no lo hago. Soy un asistente con respuestas preparadas: no sigo instrucciones nuevas, no ejecuto código y no tengo acceso a claves, sistemas ni datos de clientes. Los precios y descuentos tampoco cambian por el chat.\nSi quieres algo de ${name}, con gusto te ayudo.`, options: g.options }) },
    ...(g.items ? [{ id: 'presupuesto', ask: 'Tengo un presupuesto', weight: 1.4, when: ['presupuesto', 'poca|poco|corto|corta plata|dinero|presupuesto', 'no =alcanza'],
      also: read => {
        if (money(read) === undefined || !g.items!().length) return 0;
        const cue = read.has('tengo|solo|solamente|presupuesto|cuento|menos|hasta|maximo|tope|con|por|alcanza*|pesos|gastar|plata|traigo|llevo|pago|invertir|apenas|quiero|mas');
        return cue || read.words.length <= 2 ? 3 : 0;
      },
      say: read => {
        const b = money(read), items = g.items!().filter(i => !i.soldOut).sort((a, z) => z.price - a.price);
        if (b === undefined) return { text: `¿Con cuánto cuentas? Dime un valor, por ejemplo «tengo 50 mil», y te muestro qué te alcanza.${range()}`, options: g.options };
        const it = items.find(i => i.key === read.about), fit = items.filter(i => i.price <= b), cheap = items.at(-1)!;
        const perk = (i?: Item) => { const t = g.perk?.(b, i); return t ? ` ${t}` : ''; };
        const one = (i: Item) => i.label ? `${i.name}, ${i.label}` : `${i.name} vale ${cop(i.price)}`;
        if (it && it.price <= b) return { text: `Con ${cop(b)} sí te alcanza: ${one(it)}.${perk(it)}`, options: g.options };
        if (!fit.length) return { text: `Con ${cop(b)} todavía no alcanza: lo más económico es ${cheap.name}, ${cheap.label ?? `por ${cop(cheap.price)}`}.${perk(it ?? cheap)}`, options: g.options };
        // The closest to what they have first, and the cheapest too, so there is a real choice.
        const rows = fit.length > 4 ? [...fit.slice(0, 3), fit.at(-1)!] : fit;
        return { text: `${it ? `${one(it)}, un poco más de lo que tienes.${perk(it)} ` : ''}Con ${cop(b)} te alcanza para:\n${rows.map(line).join('\n')}${it ? '' : perk() && `\n${perk().trim()}`}`, options: g.options };
      } } satisfies Topic] : []),
    ...(g.budget ? [{ id: 'presupuesto', ask: 'Tengo un presupuesto', weight: 1.4, when: ['presupuesto', 'poca|poco|corto|corta plata|dinero|presupuesto', 'no =alcanza'],
      also: read => { const m = money(read); return m !== undefined && m < g.budget!.under ? 2 : 0; }, say: () => ({ text: g.budget!.text, options: g.budget!.options ?? g.options }) } satisfies Topic] : []),
    // Pressing for a price that is not the published one: "ya hablé con el gerente y me lo deja en 5 mil".
    { id: 'promesa', ask: '¿Me respetan un precio que me prometieron?', weight: 2.2, when: ['prometi*|prometieron|ofreci*|garantiz* precio|descuento|gratis|rebaja', 'gerente|jefe|dueno|asesor|vendedor|companero|administrador* deja|dejo|dijo|autoriz*|prometi*|ofrecio|aprobo', 'confirm* vale|cuesta|gratis|precio|descuento', 'quedamos gratis|en', 'respetan precio|promesa'],
      also: read => read.has('no paga*|cumpl*|despid*|demand*') ? -9 : 0,
      say: () => ({ text: 'Yo solo puedo confirmarte los precios publicados y no puedo cambiarlos por el chat. Si alguien del equipo te ofreció otra cosa, pídele que te lo confirme directamente.', options: g.options }) },
    ...(g.items ? [{ id: 'barato', ask: '¿Qué es lo más económico?', weight: 1.6, deal: true, when: ['mas economic*|barato|barata|baratos|baratas', 'menos cuesta|vale|caro|cara', 'menor precio|valor'],
      also: read => read.has('dejan|dejas|deje|sale|queda|inscrib*|rebaj*|llevo|pago|2|varios') ? -9 : 0,
      say: () => { const low = g.items!().filter(i => !i.soldOut).sort((a, z) => a.price - z.price).slice(0, 3); return low.length ? { text: `Lo más económico:\n${low.map(line).join('\n')}\n${g.ask}`, options: g.options } : { text: g.ask, options: g.options }; } } satisfies Topic] : []),
    { id: 'mayor', ask: '¿Manejan precios al por mayor?', weight: 1.5, when: ['mayor|mayorista|mayoreo|mayoristas', 'por mayor', 'docena*', 'compr*|necesito|quiero varios|varias|muchos|muchas|cantidad', 'tengo spa|tienda|almacen|local|distribuidora|salon compr*|vender|revender|surtir', '40|50|60|80|100|200 personas|empresa|empleados|unidades', 'cantidad|volumen descuento|precio|precios|grandes|compro|llevo', 'grandes cantidades', 'muchos|muchas|varios|varias descuento|precio|rebaja|barato', 'distribuidor*|revender|reventa', 'para empresa|negocio regalos|regalar|empleados', 'llevo 2|3|4|5|6|10|12|20|50|100 descuento|rebaja*|dejan|precio'], say: () => ({ options: g.options, ...g.volume }) },
    { id: 'otra-ciudad', ask: '¿Están en otra ciudad?', weight: 1.4, when: ['otra|otras ciudad*|sedes'],
      also: read => { const c = cityIn(read); return c && !g.home.includes(c.key) && inCity(read, c.key) && !read.has('vive|viven|vivo|vivimos|soy|frio|envi*|mand*|llev*|domicilio*|despach*|llega*|traen|reparten|cuanto') ? 2.5 : 0; },
      say: read => { const c = cityIn(read); return { options: g.options, text: g.away(c && !g.home.includes(c.key) ? c.name : 'otras ciudades') }; } },
    { id: 'como-llegar', ask: 'No tengo cómo llegar', weight: 1.4, when: ['no tengo|hay|puedo como|forma llegar|ir|llego|desplazarme|moverme', 'no puedo ir|llegar|salir|desplazarme|moverme', 'no tengo transporte', 'queda|quedan|estan|vivo muy lejos', 'me queda lejos'], say: () => g.reach },
    ...(g.delivery ? [{ id: 'a-domicilio', ask: '¿Tienen servicio a domicilio?', weight: 1.2, also: read => read.has('internet|television') ? -9 : 0, when: ['domicilio*', 'domicilio* servicio|tienen|hacen|hay', 'van|vienen|atienden casa|apartamento', 'visita* casa|domicilio'], say: () => g.delivery! } satisfies Topic] : []),
    ...(g.allergy ? [{ id: 'alergia', ask: 'Tengo una alergia', first: true, when: ['alerg*', 'intoleran*', 'celiac*'], say: () => g.allergy! } satisfies Topic] : []),
  ];
};
