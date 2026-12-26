// Reads what a person typed: accents, spelling, abbreviations, numbers and diminutives.
// Pure functions, shared by every sample chatbot.
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const short: Record<string, string> = {
  q: 'que', k: 'que', ke: 'que', xq: 'porque', pq: 'porque', porq: 'porque', pa: 'para', pal: 'para', x: 'por', d: 'de', tmb: 'tambien', tb: 'tambien',
  bn: 'bien', cto: 'cuanto', qto: 'cuanto', cuant: 'cuanto', cuanta: 'cuanto', cuantos: 'cuanto', cuantas: 'cuanto', info: 'informacion', domi: 'domicilio', domis: 'domicilio',
  porfa: 'favor', porfis: 'favor', pls: 'favor', wpp: 'whatsapp', wsp: 'whatsapp', ws: 'whatsapp', cel: 'celular', dir: 'direccion', sab: 'sabado', dom: 'domingo', msj: 'mensaje', grax: 'gracias', finde: 'fin de semana',
};
const numerals = new Map<string, number>([
  ...'cero,uno,dos,tres,cuatro,cinco,seis,siete,ocho,nueve,diez,once,doce,trece,catorce,quince,dieciseis,diecisiete,dieciocho,diecinueve,veinte,veintiuno,veintidos,veintitres,veinticuatro,veinticinco,veintiseis,veintisiete,veintiocho,veintinueve'.split(',').map((w, i): [string, number] => [w, i]).slice(2),
  ...'treinta,cuarenta,cincuenta,sesenta,setenta,ochenta,noventa,cien'.split(',').map((w, i): [string, number] => [w, 30 + i * 10]),
  ['ciento', 100], ...'doscientos,trescientos,cuatrocientos,quinientos,seiscientos,setecientos,ochocientos,novecientos'.split(',').map((w, i): [string, number] => [w, (i + 2) * 100]),
]);
const thousand = /^(mil|lucas?|lukas?|luquitas?|lukitas?)$/, million = /^(millon(es|cito)?|palos?|melones|melon)$/;
/** Amounts written with letters or slang: "veinte mil", "una luca", "medio millón", "dos palos". */
function amounts(list: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < list.length;) {
    const w = list[i], next = list[i + 1] ?? '', scale = (x: string) => (thousand.test(x) ? 1e3 : million.test(x) ? 1e6 : 0);
    if (/^(medio|media)$/.test(w) && million.test(next)) { out.push('500000'); i += 2; continue; }
    const one = /^una?$/.test(w) && scale(next) > 0;
    let n = one ? 1 : numerals.get(w) ?? (/^\d{1,4}$/.test(w) && scale(next) ? Number(w) : undefined), j = i + 1;
    if (n === undefined) { out.push(w); i++; continue; }
    if (!one && !/^\d/.test(w)) for (;;) {
      const x = numerals.get(list[j] === 'y' ? list[j + 1] : list[j]) ?? (list[j] === 'y' && list[j + 1] === 'uno' ? 1 : undefined);
      if (x === undefined || !(n % 100 === 0 ? x < 100 && list[j] !== 'y' : n % 10 === 0 && n % 100 >= 30 && x < 10 && list[j] === 'y')) break;
      n += x; j += list[j] === 'y' ? 2 : 1;
    }
    if (scale(list[j] ?? '')) { n *= scale(list[j]); j++; }
    out.push(String(n)); i = j;
  }
  return out;
}

/** Lower case words without accents or signs. Amounts become plain digits: "50 mil", "50k" and "$50.000" are 50000. */
export function words(text: string): string[] {
  const s = fold(text.slice(0, 400)).replace(/×/g, 'x')
    .replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d)[.,](\d) ?(millones|palos|melones)\b/g, '$1$200000').replace(/(\d) ?k\b/g, '$1 mil').replace(/(\d)(mil|lucas?|lukas?)\b/g, '$1 $2')
    .replace(/\bun (anito|ano|mes)\b/g, '1 $1')
    .replace(/(\d)(anos?|anitos|meses|mes|cm|am|pm)\b/g, '$1 $2')
    .replace(/([a-z])\1{2,}/g, '$1').replace(/([aeiou])\1+\b/g, '$1');
  return amounts((s.match(/\d+x\d+|[a-z]+|\d+/g) ?? []).flatMap(w => (Object.hasOwn(short, w) ? short[w] : w).split(' ')));
}
/** Separate questions inside one message: "¿cuánto vale? y hacen envíos". */
export const clauses = (text: string): string[] => fold(text.slice(0, 400)).split(/[?¿!¡;\n]+|[.,](?!\d)|\by\b|\btambien\b|\bademas\b/).map(s => s.trim()).filter(Boolean);

/** How a word sounds in Latin American Spanish, so "embio" and "envío" agree. */
const soundOf = (w: string) => w.replace(/ch/g, '%').replace(/h/g, '').replace(/v/g, 'b').replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])|z/g, 's').replace(/ck|c|q/g, 'k').replace(/ll/g, 'y').replace(/m(?=[bp])/g, 'n').replace(/x/g, 's').replace(/ge/g, 'je').replace(/gi/g, 'ji').replace(/w/g, 'gu');
/** Remembers what a function gives for each word: the same few hundred words are read on every message. */
function remember<T>(work: (w: string) => T) {
  const kept = new Map<string, T>();
  return (w: string): T => {
    let value = kept.get(w);
    if (value === undefined) { if (kept.size > 9000) kept.clear(); kept.set(w, value = work(w)); }
    return value;
  };
}
const sound = remember(soundOf);
/** The word itself plus its infinitive, its other gender, its singular and the word behind a diminutive ("gorrito", "baratico"). */
const forms = remember((w: string): string[] => {
  const out = [w];
  if (w.length > 3 && w.endsWith('s')) out.push(w.slice(0, -1));
  if (w.length > 4 && w.endsWith('es')) out.push(w.slice(0, -2));
  // "lavarlo", "cambiarla" and "comprarme" are their infinitives; "pequeña" is "pequeño".
  const verb = w.match(/^(.{2,}[aei]r)(?:me|te|se)?(?:l[aoe]s?|me|te|se|nos)$/);
  if (verb) out.push(verb[1]);
  if (w.length > 4) for (const x of [...out]) if (/[oa]$/.test(x)) out.push(x.slice(0, -1) + (x.endsWith('a') ? 'o' : 'a'));
  const small = !/^bonit/.test(w) && w.match(/^(.{2,}?)(?:ec|c)?(?:it|ic)([oa])s?$/);
  if (small) for (const root of new Set([small[1], small[1].replace(/qu$/, 'c').replace(/gu$/, 'g')])) out.push(root + small[2], root + 'e', root);
  return out;
});
/** "envi*" is a prefix, "=precio" only that word, and anything else a whole word (plural and diminutive included). */
export const matches = (word: string, pattern: string): boolean => {
  if (/^\d/.test(word)) return word === pattern;
  if (pattern.startsWith('=')) return word === pattern.slice(1);
  const prefix = pattern.endsWith('*'), p = sound(prefix ? pattern.slice(0, -1) : pattern), one = !prefix && p.length > 3 ? p.replace(/s$/, '') : p;
  return forms(word).some(f => { const s = sound(f); return prefix ? f.startsWith(pattern.slice(0, -1)) || s.startsWith(p) : s === p || s === one; });
};
function distance(a: string, b: string): number {
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last; last = row;
  }
  return last[b.length];
}
/** Everyday words. They are never read as a typo, and they do not count as something the bot failed to understand. */
const common = new Set(`
quiero quiere quieres quieren queremos quisiera quisieramos queria necesito necesita necesitamos necesitaba busco busca buscamos buscando puedo puede puedes pueden podemos podria podrian podrias tengo tiene tienes tienen tenemos tendran tendra tenia tuve hago hace hacen haces hacemos haria hacer hecho voy vas van vamos iba fui fue fueron estoy estas estamos estaba estaria seria serian soy eres somos sera seran sido
digo dice dicen dime digame decir diga diganme cuentame cuenteme cuentan explica explicame explicar muestra muestrame muestreme mostrar mandame mandar mande enviame regala regalame regaleme pasame paseme pase pasas dame deme den dan dar doy dejo deja dejar dejan ponen pone poner pongo ponerse ponerme ponga pongan saco saca sacar traen trae traer trajo trajeron llevan lleva llevar llevo llevaria llego llega llegan llegar llegue llegaron viene vienen venir vino
sale salen salir salio queda quedan quedar quedo quede sirve sirven servir gusta gustan gustaria gusto encanta parece creo pienso conviene alcanza alcance usa usan usar uso cobran cobra cobrar cobrarian vale valen valdria cuesta cuestan costaria manejan maneja reciben recibe aceptan acepta atienden atiende atender abren abre cierran cierra ofrecen ofrece venden vende consigo consigue conseguir encuentro encontrar compre comprado compro compramos pedi pido pague pagado pago mire mirar veo vi viendo ver miro sabe saben sabes entiendo entender funciona funcionan escribir escribo llame espero esperar esperando ayudar
hoy manana ayer tarde noche dia dias semana semanas mes meses ano anos hora horas minuto minutos lunes martes miercoles jueves viernes sabado domingo ahora ahorita ahorita luego pronto despues antes siempre nunca todavia aun apenas ultimo ultima primera primero vez veces rato
hijo hija hijos hijas nino nina ninos ninas bebe mama papa mami papi esposo esposa novio novia hermano hermana sobrino sobrina nieto nieta abuela abuelo primo prima familia amigos amigas gente persona personas senora senor
bien mal mejor peor bueno bonito bonita lindo linda rico rica grande pequeno pequena chiquito nuevo nueva mismo misma cada todo toda todos todas nada nadie poco mucho mucha muchos muchas tanto tan solo sola solamente casi igual diferente tambien ademas entonces pero porque cuando donde como cual cuales quien quienes cuanto que sobre entre hasta desde segun tal vez quizas claro cierto verdad exacto real aqui adentro afuera cerca lejos plata dinero pesos barato barata caros cara economico mil total maximo minimo tope antoje antoja antojan antojo provoca celebramos toca tocaria ando andamos vengo iria
enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre navidad puente temporada vacaciones fecha edad anito mesecito
debo debe deben deberia deberiamos hacerme hacerse hacerle hagan hagas hiciera quisieran quieran pudiera pudieran darme darle dejarme decidir decidi elegir escoger escojo elijo revisar reviso conocer conozco contarme probar pruebo empezar empiezo terminar termino necesitar acabo acabar acabe sigue seguir sigo volver vuelvo vuelva regresar entrar entro salgo subir bajar tocar poner ponen quitar cambie cambiaron equivoque equivocado olvide perdi recibir recibo recibi mandaron enviaron enviar entregar entregan confirmar confirmame confirmar avisar avisan solicitar soliciten cotizar interes
trabajo oficina casa apartamento finca edificio calle barrio esquina centro norte sur oriente occidente
frio calor clima lluvia fresco comodo comoda elegante especial normal sencillo simple completo completa exacta exactamente aproximado mas menos minima incluido incluida incluye incluyen incluir tamano grandes diferencia comparar notan nota adelante atras digital fisica virtual cancelo mediodia rato aparte disponible disponibles facil dificil posible seguro urgente rapido gratis
bogota medellin cali barranquilla cartagena cucuta bucaramanga pereira manizales armenia ibague neiva pasto popayan villavicencio monteria sincelejo valledupar riohacha tunja yopal quibdo florencia mocoa leticia arauca santa marta soledad soacha bello itagui envigado sabaneta rionegro palmira jamundi yumbo buga tulua chia zipaquira cajica duitama sogamoso girardot antioquia valle cundinamarca santander boyaca caldas risaralda quindio tolima huila narino cauca cordoba bolivar atlantico magdalena
hola epa listo gracias favor disculpe disculpa perdon pena duda dudas pregunta preguntas preguntar informacion interesa interesado interesada quedaria vivo vivimos ciudad pais colombia zona lado nombre numero`.split(/\s+/).filter(Boolean));
/** Words that look like another one the bots know: "medias" is not "medidas". */
const lookalike = new Set('medias media medio casas casado carta cartas cara caro cuenta cuentas cuento parte partes partido horno hombre hombro pasta paste pastel tarea tareas tienda tiendas cambio camino ventana vestir rosa mesas messi corea tarta piso precioso colorado gramo elefante pinto pinta'.split(' '));
export const everyday = (word: string): boolean => common.has(word) || forms(word).some(f => common.has(f));
/** A typo of `pattern`: one slip in words of five letters or more, two from nine. The first sound must agree. */
export const nearly = (word: string, pattern: string): boolean => {
  const prefix = pattern.endsWith('*'), p = sound(prefix ? pattern.slice(0, -1) : pattern), w = sound(word);
  if (pattern.startsWith('=') || common.has(word) || lookalike.has(word) || w.length < 5 || p.length < (prefix ? 6 : 5) || w[0] !== p[0]) return false;
  const limit = !prefix && Math.min(w.length, p.length) >= 9 ? 2 : 1;
  const tries = prefix ? [p.length - 1, p.length, p.length + 1].map(n => w.slice(0, n)) : [w, w.replace(/s$/, '')];
  return tries.some(t => distance(t, p) <= limit);
};
