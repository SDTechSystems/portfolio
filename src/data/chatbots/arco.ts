// What the Arco chatbot knows. Prices, team and hours come from the page's own data. It never diagnoses.
import type { Topic } from '../../scripts/chatbot/engine';
import { address, features, hours, payments, team, treatments, urgencyPhone } from '../samples/arco';
import { business, colombia, PERSON } from './comun';

const at = Object.fromEntries(treatments.map(t => [t.id, t])), [salazar, ortiz, mejia] = team;
const toList = { label: 'Ver tratamientos', href: '#tratamientos' }, toBook = { label: 'Elegir día y hora', href: '#cita' }, toTeam = { label: 'Conocer al equipo', href: '#equipo' };
const BOOK = 'Quiero una cita', PAY = '¿Puedo pagar a cuotas?', SERVICES = '¿Qué tratamientos hacen?', HOURS = '¿Cuál es el horario?', FIRST = '¿La valoración es gratis?';
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const follow = ['cuanto', 'precio', 'vale', 'valen', 'cuesta', 'valor', 'incluye', 'mes', 'sesion', 'sesiones'];
const note: Record<string, string> = {
  valoracion: '', ninos: '',
  ortodoncia: ' El valor exacto depende del caso y sale en la valoración, que es gratis la primera vez.',
  estetica: ' El número de dientes y el material se definen en la valoración, que es gratis la primera vez.',
  implantes: ' El valor exacto depende del caso y sale en la valoración, que es gratis la primera vez.',
  blanqueamiento: ' En la valoración, gratis la primera vez, revisan si es adecuado para ti.',
};
const calls: Record<string, [string, string[]]> = {
  valoracion: [FIRST, ['revis*', 'examen dental|boca|diente*', 'evaluacion', 'limpiar diente*', 'chequeo dental', 'higiene dental|oral', 'valoracion', 'valoracion incluye|que', 'valoracion gratis|costo|cuanto|precio|vale', 'limpieza', 'limpieza cuanto|precio', 'primera cita|vez|consulta|visita', 'profilaxis', 'sarro', 'chequeo|revision|diagnostico', 'consulta cuanto|precio|gratis|cobran|general']],
  ortodoncia: ['¿Cuánto cuesta la ortodoncia?', ['frenos|frenillos', 'aparato* diente*|boca|ortodoncia', 'arregl*|alinear|organizar|corregir diente*', 'diente* desordenados|montados|separados|torcidos', 'retenedor*', 'mordida', 'ortodoncia', 'ortodoncia cuanto|precio|cuesta', 'bracket*|braket*', 'bracket* cuanto|precio', 'alineador*', 'alineador* invisible', 'invisible*', 'invisalign', 'dientes torcidos|chuecos|enderezar', 'enderezar']],
  estetica: ['¿Cuánto cuesta el diseño de sonrisa?', ['carilla cuanto|vale|precio', 'cambiar|arreglar|mejorar|transformar sonrisa', 'sonrisa', 'diente* bonitos|perfectos|parejos|pequenos', 'lamina*|carilla*', 'diseno sonrisa', 'carilla*', 'resina*', 'porcelana', 'sonrisa bonita|perfecta|mejorar', 'estetica']],
  implantes: ['¿Cuánto cuesta un implante?', ['poner diente|muela', 'diente|muela nuevo|falta|postizo', 'puente', 'protesis|caja dientes', 'sin diente|dientes|muela', 'implante*', 'implante* cuanto|precio', 'falta|faltan|perdi diente|muela|dientes', 'reemplaz* diente|muela', 'reponer', 'corona', 'protesis', 'titanio']],
  blanqueamiento: ['¿Cuánto cuesta el blanqueamiento?', ['dientes blancos|blanco|amarillo*|mancha*', 'mancha*', 'aclar*', 'cafe|cigarrillo diente*', 'blanque*', 'blanque* cuanto|precio', 'dientes blancos|amarillos|manchados|claros', 'aclarar diente*']],
  ninos: ['¿Atienden niños?', ['edad llevar|nino|bebe|hijo|hija|primera', 'nina', 'sobrino|sobrina|nieto|nieta', 'ven|reciben|revisan nino|nina|bebe', 'dientes leche', 'primer diente', 'nino', 'atiend* nino|nina|bebe|hijo|hija', 'odontopediatr*', 'hijo|hija', 'bebe', 'infantil', 'dentista|odontologo nino', 'cuanto nino']],
};
const services: Topic[] = treatments.map(t => ({
  id: 'producto', key: t.id, ask: calls[t.id][0], when: calls[t.id][1], follow,
  say: () => ({
    text: t.id === 'valoracion' ? `${t.t}: ${low(t.p)}. ${t.d}` : t.id === 'ninos' ? `Sí, atendemos niños. ${t.d} ${t.p}, con la ${mejia.n}.` : `${t.t}: ${low(t.p)}. ${t.d}${note[t.id]}`,
    options: t.id === 'valoracion' ? [BOOK, SERVICES] : [BOOK, PAY], link: toBook, person: `Hola, Arco Odontología. Quiero información sobre: ${t.t}.`,
  }),
}));
const URGENT = 'Tengo una urgencia dental';

const topics: Topic[] = [
  ...services,
  { id: 'urgencia', ask: URGENT, first: true, when: ['me|le dolia|dolio|molesta|molestia', 'dolor cabeza|terrible|insoportable|horrible', 'no aguanto|soporto', 'cayo|caida diente|muela|boca', 'flojo|suelto|movido|mueve diente|muela', 'accidente', 'encia* inflam*|hinch*|roja|sangr*', 'urgen*|emergencia', 'me|le duele', 'duele muela|diente|encia|boca|cara', 'dolor', 'dolor muela|diente|fuerte|encia', 'sangra*|sangro|sangrando', 'sale|echando sangre', 'hinch*|inflam*', 'part* diente|muela', 'romp*|rompi*|quebr* diente|muela', 'cayo|calzo* diente|muela|calza|corona', 'absceso|infeccion|pus|fiebre', 'golpe diente|boca|cara'],
    say: read => ({
      text: `${read.has('sangra*|sangro|sangre|hinch*|inflam*|fiebre|golpe|pus') ? 'Eso necesita atención pronto. Si el sangrado no para, la hinchazón crece, hay fiebre o te cuesta respirar o tragar, ve ya a urgencias médicas.' : 'Siento que estés así. Lo mejor es que te vean hoy mismo.'}\nLínea de urgencias dentales: ${urgencyPhone}. Yo no puedo diagnosticar ni recetar.`,
      options: [HOURS, '¿Dónde quedan?'], person: 'Hola, Arco Odontología. Tengo una urgencia dental y necesito atención hoy.',
    }) },
  { id: 'medico', ask: '¿Qué medicamento puedo tomar?', first: true, when: ['tomo|tomar|tome dolor|pastilla|medicamento|antibiotico|ibuprofeno|acetaminofen', 'ibuprofeno|acetaminofen|amoxicilina|antibiotico', 'medicamento|remedio|pastilla', 'recet*', 'embaraz*'],
    say: () => ({ text: `No puedo recomendar medicamentos ni decirte si algo es adecuado para ti: eso lo define el odontólogo. Si tienes dolor, llama a la línea de urgencias: ${urgencyPhone}.`, options: [URGENT, BOOK], person: 'Hola, Arco Odontología. Tengo una pregunta para el odontólogo: ' }) },
  { id: 'servicios', ask: SERVICES, when: ['precios', 'tienen|hay|ver precios|tarifas', 'tarifa*', 'que cosas hacen', 'lista tratamiento*', 'otros|demas tratamiento*|servicio*', 'odontologia general', 'ofrecen', 'tratamiento*', 'servicio*', 'que hacen|ofrecen|tratamiento*|servicio*', 'precios', 'lista precios', 'especialidades', 'que ofrecen'],
    say: () => ({ text: `Esto es lo que hacemos:\n${treatments.map(t => `• ${t.t}: ${low(t.p)}`).join('\n')}`, options: [FIRST, '¿Cuánto cuesta la ortodoncia?', BOOK], link: toList }) },
  { id: 'cita', weight: 1.2, ask: BOOK, when: ['cancel*|reprogram*|aplaz* cita', 'para hoy|manana cita|atender*', 'quiero|necesito ir', 'agenda', 'separar|apartar|pedir|sacar|programar|agendar cita|turno|consulta', 'atender* hoy|manana|lunes|martes|miercoles|jueves|viernes', 'cuando atender*|atienden|pueden|hay cita', 'ir hoy|manana|lunes|martes|miercoles|jueves|viernes', 'campo|cupos', 'cita proxima|urgente|virtual', 'puedo ir', 'sin cita', 'cita', 'cita quiero|pedir|sacar|separar|para|agendar|tienen|hay|disponible', 'agend*', 'reserv*', 'turno', 'cupo|disponib*|espacio', 'cupo|disponib*|espacio lunes|martes|miercoles|jueves|viernes|sabado|manana|hoy|tarde', 'cancelar|mover|cambiar|reprogramar cita'],
    say: read => read.has('cancelar|mover|cambiar|reprogramar')
      ? { text: 'Yo no puedo ver las citas agendadas. Te dejo el mensaje listo para que el equipo la cambie.', options: [HOURS], person: 'Hola, Arco Odontología. Quiero cambiar mi cita.\nNombre: \nDía y hora actual: ' }
      : { text: 'Pídela aquí mismo: elige el tratamiento, el día y la hora, y el equipo te confirma por WhatsApp. La disponibilidad exacta te la dan al confirmar.', options: [FIRST, HOURS], link: toBook } },
  { id: 'horario', weight: 1.1, ask: HOURS, when: ['trabajan|atienden|abren diciembre|navidad|enero|puente|feriado|temprano|tarde', 'fin semana', 'hasta que hora', 'hasta hora', 'desde que hora', 'a hora', 'estan abiertos|atendiendo|cerrados', 'sabado hora|atiend*|abr*|trabaj*', 'trabaj* sabado|domingo|festivo|hoy|noche', 'lunes|viernes hora|abr*|atiend*', 'festivos', 'horario*', 'hora abr*|cierr*|cerr*|atiend*|atend*', 'abiert*', 'abiert* ahora|hoy', 'abre*|abri*', 'cierr*|cerr*', 'sabado|domingo|festivo', 'atiend*|atend* sabado|domingo|festivo|noche|hora|ahora', 'dias atiend*'],
    say: read => {
      const { day, hour } = colombia(read.now), open = day >= 1 && day <= 5 ? hour >= 7 && hour < 19 : day === 6 && hour >= 8 && hour < 13;
      return { text: `${hours}\n${read.has('domingo|festivo') ? 'Los domingos no atendemos.' : open ? 'Ahora mismo estamos abiertos.' : 'En este momento estamos cerrados.'}`, options: [BOOK, '¿Dónde quedan?'] };
    } },
  { id: 'ubicacion', weight: 1.1, ask: '¿Dónde quedan?', when: ['sur|norte cali', 'direccion exacta|cual*', 'donde queda consultorio|clinica', 'parte|zona|lugar|barrio cali|ciudad|quedan|estan|clinica', 'llego|llegar consultorio|clinica|alla', 'clinica|consultorio queda|donde|ubicad*|direccion', 'ir consultorio|clinica', 'otra|otras sede*|ciudad*', 'bogota|medellin|jamundi|palmira', 'mapa|waze|maps', 'donde quedan|queda|estan|ubicados|es|encuentro', 'ubicac*|ubicad*', 'direccion', 'como llego', 'parte cali', 'barrio', 'sede', 'sur cali', 'consultorio donde'],
    say: () => ({ text: `Estamos en el sur de Cali: ${address}. Hay parqueadero y acceso para sillas de ruedas.`, options: [HOURS, BOOK] }) },
  { id: 'parqueadero', ask: '¿Tienen parqueadero?', when: ['ascensor', 'rampa', 'estacion*', 'donde|puedo parquear|dejar|estacionar', 'carro|moto', 'abuela|abuelo|mama|papa ruedas|caminar', 'parque*', 'silla ruedas', 'carro|moto dejar|parquear|guardar', 'acceso', 'discapacidad|rampa|ascensor', 'accesib*'], say: () => ({ text: `Sí. ${features[3]}.`, options: ['¿Dónde quedan?', HOURS] }) },
  { id: 'pagos', weight: 1.1, ask: PAY, when: ['cuotas bracket*|ortodoncia|implante*', 'mensual*', 'a plazos', 'inicial', 'facil* pag*', 'pagar mensual*|partes|poquitos|quincenal', 'presupuesto|cotizacion|cotizar', 'addi|sistecredito', 'tarjeta|con|reciben visa|mastercard|debito', 'muy caro|costoso', 'rebaja|cupon', 'cobran', 'cuotas', 'pag* cuotas', 'financ*', 'credito', 'pag*', 'pag* como|facilidades|formas|medios|puedo', 'facilidades', 'tarjeta|nequi|efectivo|transferencia', 'descuento|promo*|oferta'],
    say: read => ({ text: `${read.has('descuento|promo*|oferta') ? 'No tengo promociones registradas, pero la primera valoración es gratis. ' : ''}Tenemos financiación hasta en 24 cuotas, y te damos el presupuesto por escrito antes de empezar.${read.has('tarjeta|nequi|efectivo|transferencia') ? ' Los medios de pago te los confirma el equipo.' : ''}`, options: ['¿Atienden con prepagada?', BOOK] }) },
  { id: 'seguros', weight: 1.1, ask: '¿Atienden con prepagada?', when: ['seguro* salud|dental|medico|colsanitas|sura', 'cubre*|cobertura', 'eps cubre*|sirve|recib*', 'plan dental|complementario|empresarial*', 'empresa', 'nueva eps', 'axa|bolivar|mapfre|medplus|salud total|famisanar', 'eps', 'recib*|acept*|atiend*|trabaj* eps|prepagada|poliza|seguro', 'prepagada', 'medicina prepagada', 'poliza*', 'seguro', 'sura|sanitas|colsanitas|coomeva|compensar|allianz|colmedica|nueva', 'tengo sura|sanitas|colsanitas|coomeva|compensar|allianz|colmedica', 'convenio*'],
    say: read => ({ text: `${payments.split('. ')[0]}. ${read.has('eps') ? 'La atención por EPS no la tengo confirmada: ' : 'Si tu plan aplica, '}te lo confirma el equipo con el nombre de tu entidad.`, options: [PAY, PERSON], person: 'Hola, Arco Odontología. Quiero saber si atienden con mi entidad de salud: ' }) },
  { id: 'equipo', weight: 1.1, ask: '¿Quiénes son los odontólogos?', when: ['ortiz|salazar|mejia anos|experiencia|lleva', 'doctor*|especialista*|odontolog*|dentista bracket*|ortodoncia|nino|implante*|pone|hace', 'quien pone|hace|revisa|atiende', 'cual doctor*|especialista*|odontolog*', 'titulad*|certificad*|graduad*|profesional*', 'anos doctor*|experiencia|trabajando', 'ortodoncista|odontopediatra|rehabilitador*', 'director*', 'quien* doctor*|odontolog*|atiend*|hace|atenderia', 'doctor*|dra|dr', 'odontolog*', 'especialista*', 'experiencia', 'experiencia doctor*|anos|cuanto', 'quien* ortodoncia|nino|implante*|bracket*', 'quien* hace ortodoncia|implante*|diseno', 'equipo', 'salazar|ortiz|mejia|camila|andres|valentina'],
    say: read => {
      const who = read.has('ortodoncia|bracket*|ortiz|andres') ? [ortiz] : read.has('nino|hijo|hija|mejia|valentina') ? [mejia] : read.has('implante*|diseno|salazar|camila|director*') ? [salazar] : team;
      return { text: who.map(m => `${who.length > 1 ? '• ' : ''}${m.n}: ${low(m.r)}, ${m.y}.`).join('\n'), options: [BOOK, SERVICES], link: toTeam };
    } },
  { id: 'miedo', weight: 1.3, ask: 'Me da miedo el odontólogo', when: ['doler|dolera', 'va doler|dolera', 'doler|dolera limpieza|implante*|bracket*|blanque*|tratamiento', 'implante*|bracket*|limpieza|blanque*|tratamiento duelen|duele|doloroso', 'duelen', 'asust*', 'fobia', 'me da|dan miedo|panico|nervios|susto', 'sedacion|dormid*', 'doloroso', 'tranquil*', 'duele', 'miedo', 'miedo odontolog*|dentista', 'panico|pavor|terror|nervios*|ansiedad|susto', 'duele ponerse|hacerse|poner|implante*|bracket*|limpieza|blanque*|tratamiento', 'duele ponerse|hacerse|poner implante*|bracket*|limpieza|blanque*', 'aguja|anestesia'],
    say: () => ({ text: 'Le pasa a mucha gente, y no tienes que aguantártelo. Aquí te explican cada paso antes de hacerlo y vas a tu ritmo. Cuéntalo al pedir la cita; en la valoración te dicen qué sentirás en tu caso.', options: [FIRST, BOOK], link: toBook }) },
  { id: 'tecnologia', weight: 1.1, ask: '¿Toman radiografías?', when: ['instrumentos|instrumental', 'toman radiografia*|placas|fotos', 'incluye|costo radiografia*', 'esteriliz* instrumental|equipos', 'limpio|bioseguridad', 'molde*', 'radiografia*', 'panoramica', 'escaner|molde*', 'rayos', 'esteriliz*', 'higiene', 'tecnologia|equipos'], say: () => ({ text: `${features.slice(0, 3).map(f => `• ${f}`).join('\n')}\nLa valoración incluye radiografía panorámica.`, options: [FIRST, BOOK] }) },
  { id: 'extraer', weight: 1.1, ask: '¿Sacan muelas del juicio?', when: ['quitar|sacar|extraer diente|muela|cordal*', 'tratamiento conducto*', 'muela picada', 'tapar muela|hueco', 'bruxismo|placa|ronquido|bichectomia|botox', 'muela* juicio|cordal*', 'cordal*', 'sac* muela|diente', 'extraccion|exodoncia', 'endodoncia|conducto|caries|calza|calzas'], say: () => ({ text: 'Ese procedimiento no está en la lista que tengo. En la valoración, gratis la primera vez, revisan tu caso y te dicen si lo hacen aquí.', options: [FIRST, SERVICES], person: 'Hola, Arco Odontología. Quiero saber si hacen este procedimiento: ' }) },
  { id: 'precio', ask: '¿Cuánto cuesta?', weight: .5, bare: true, when: ['cuanto vale|cuesta|es|valen|cuestan|cobran', 'precio', 'valor', 'cuanto'], say: () => ({ text: '¿El precio de cuál tratamiento?', options: ['¿Cuánto cuesta la ortodoncia?', '¿Cuánto cuesta un implante?', SERVICES] }) },
];
export const arco = () => business({
  name: 'Arco Odontología', topics, start: [SERVICES, BOOK, HOURS], person: 'Hola, Arco Odontología. Quiero hablar con una persona del equipo.',
  hello: 'Hola, soy el asistente de Arco Odontología. Puedo contarte de tratamientos, precios, citas y horarios.',
  voice: { hi: 'Hola, qué gusto saludarte. ¿En qué te ayudo?', thanks: 'Con mucho gusto. Aquí estoy si te queda otra duda.', bye: 'Que tengas un buen día. ¡A sonreír!' },
});
