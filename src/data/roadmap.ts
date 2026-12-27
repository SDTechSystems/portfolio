// AuditorTech roadmap shown at /es|en/auditortech/roadmap/.
// Edit this list only when the owner asks for it. Wording rules and steps: docs/ROADMAP.md
import type { Locale } from './catalog';

export type RoadmapStatus = 'proceso' | 'revision' | 'idea' | 'publicado';
type Text = Record<Locale, string>;
export type RoadmapItem = {
  id: string;
  status: RoadmapStatus;
  title: Text;
  text: Text;
  /** Release day, AAAA-MM-DD. Required when status is "publicado", not allowed otherwise. */
  date?: string;
  /** Expected time for pending items, only if the owner gives one ("Enero de 2027"). */
  eta?: Text;
  /** True when it will cost extra: shows the "Función opcional de pago" label. */
  paid?: boolean;
};

/** Day of the last change to this list, AAAA-MM-DD. */
export const roadmapUpdated = '2026-12-26';

export const roadmap: RoadmapItem[] = [
  // Próximamente
  { id: 'agregar-venta-pasada', status: 'proceso',
    title: { es: 'Agrega una venta olvidada', en: 'Add a sale you forgot' },
    text: { es: 'Si se te pasó anotar una venta, regístrala con la fecha en que la hiciste, sin usar Excel.', en: 'If you missed a sale, record it with the date you made it, no Excel needed.' } },
  { id: 'asistente', status: 'proceso',
    title: { es: 'Asistente dentro de la app', en: 'Assistant inside the app' },
    text: { es: 'Pregúntale cuánto vendiste, quién te debe o cómo hacer algo en la app, y te responde sin internet.', en: 'Ask how much you sold, who owes you or how to do something in the app, and it answers without internet.' } },
  { id: 'recordatorios-whatsapp', status: 'proceso',
    title: { es: 'Recordatorios de citas por WhatsApp', en: 'Appointment reminders by WhatsApp' },
    text: { es: 'Un botón en cada cita abre el chat de tu cliente con el mensaje ya escrito. Tú solo lo envías.', en: 'A button on each appointment opens your customer’s chat with the message ready. You just send it.' } },
  { id: 'reservas-en-linea', status: 'proceso', paid: true,
    title: { es: 'Reservas en línea', en: 'Online booking' },
    text: { es: 'Un enlace con tu nombre y tu logo para que tus clientes vean los horarios libres y pidan su cita.', en: 'A link with your name and logo where customers see free times and request their appointment.' } },

  // En revisión
  { id: 'google-play', status: 'revision',
    title: { es: 'AuditorTech en Google Play', en: 'AuditorTech on Google Play' },
    text: { es: 'Un grupo de personas ya la está probando y sus comentarios nos ayudan a mejorarla.', en: 'A group of people is already testing it, and their feedback helps us improve it.' } },

  // Nuevas ideas
  { id: 'auditoria-con-ia', status: 'idea', paid: true,
    title: { es: 'Auditoría de tu negocio con IA', en: 'AI review of your business' },
    text: { es: 'Un informe claro de tus ventas, gastos y ganancias, con tus puntos fuertes y recomendaciones para mejorar.', en: 'A clear report on your sales, expenses and profit, with your strong points and suggestions to improve.' } },
  { id: 'modo-simple', status: 'idea',
    title: { es: 'Modo Simple', en: 'Simple Mode' },
    text: { es: 'Letra y botones más grandes, con solo lo esencial, para quien apenas empieza con la tecnología.', en: 'Bigger text and buttons with just the essentials, for people new to technology.' } },
  { id: 'entrar-con-google', status: 'idea',
    title: { es: 'Entrar con tu cuenta de Google', en: 'Sign in with your Google account' },
    text: { es: 'Entra con Google y guarda una copia de tus datos en tu propia nube.', en: 'Sign in with Google and keep a copy of your data in your own cloud.' } },
  { id: 'multiusuario-en-linea', status: 'idea', paid: true,
    title: { es: 'Multiusuario en línea', en: 'Online multi-user' },
    text: { es: 'Tu equipo conectado al mismo tiempo, cada quien desde su dispositivo.', en: 'Your team connected at the same time, each on their own device.' } },

  // Ya disponible
  { id: 'lista-de-compras', status: 'publicado', date: '2026-12-18',
    title: { es: 'Lista de compras', en: 'Shopping list' },
    text: { es: 'Anota lo que se está acabando, compártelo por WhatsApp y pásalo al inventario cuando llegue.', en: 'Note what is running low, share it by WhatsApp and move it into stock when it arrives.' } },
  { id: 'registro-de-actividad', status: 'publicado', date: '2026-12-18',
    title: { es: 'Registro de actividad', en: 'Activity log' },
    text: { es: 'Mira quién hizo qué en tu negocio, en frases claras, y expórtalo a Excel.', en: 'See who did what in your business, in plain sentences, and export it to Excel.' } },
  { id: 'papelera', status: 'publicado', date: '2026-12-17',
    title: { es: 'Papelera y rebobinar', en: 'Trash and rewind' },
    text: { es: 'Recupera lo que borres durante 30 días o devuelve tu tienda a un momento anterior.', en: 'Recover what you delete for 30 days, or take your store back to an earlier moment.' } },
  { id: 'importar-ventas', status: 'publicado', date: '2026-12-17',
    title: { es: 'Importa tus ventas pasadas', en: 'Import your past sales' },
    text: { es: 'Trae tu historial desde Excel sin tocar el inventario.', en: 'Bring your history from Excel without changing your stock.' } },
  { id: 'copia-diaria', status: 'publicado', date: '2026-12-17',
    title: { es: 'Copia diaria en tu celular', en: 'Daily copy on your phone' },
    text: { es: 'En Android, guarda cada día una copia de tus datos en tu carpeta Documentos.', en: 'On Android, save a daily copy of your data in your Documents folder.' } },
  { id: 'perfiles-de-empleados', status: 'publicado', date: '2026-12-17',
    title: { es: 'Perfiles para tu equipo', en: 'Profiles for your team' },
    text: { es: 'Caja, Finanzas, Inventario o Administrador: cada persona con los permisos que necesita.', en: 'Till, Finance, Inventory or Administrator: each person with the permissions they need.' } },
  { id: 'ayuda-y-primeros-pasos', status: 'publicado', date: '2026-12-17',
    title: { es: 'Ayuda y primeros pasos', en: 'Help and first steps' },
    text: { es: 'Explicaciones cortas en las secciones principales y una guía para empezar.', en: 'Short explanations in the main sections and a guide to get started.' } },
  { id: 'agenda-de-citas', status: 'publicado', date: '2026-12-13',
    title: { es: 'Agenda de citas', en: 'Appointments' },
    text: { es: 'Programa tus servicios con recordatorio en el celular y cóbralos en la Caja.', en: 'Schedule your services with a reminder on your phone and charge them at the till.' } },
  { id: 'servicios', status: 'publicado', date: '2026-12-13',
    title: { es: 'Servicios con precio variable', en: 'Services with variable prices' },
    text: { es: 'Vende servicios además de productos y escribe el precio al momento de cobrar.', en: 'Sell services as well as products and set the price when you charge.' } },
  { id: 'tipo-de-negocio', status: 'publicado', date: '2026-12-13',
    title: { es: 'Una app según tu negocio', en: 'An app that fits your business' },
    text: { es: 'Elige a qué te dedicas y la app se organiza para ti.', en: 'Choose what you do and the app arranges itself for you.' } },
  { id: 'comparar-proveedores', status: 'publicado', date: '2026-12-13',
    title: { es: 'Compara proveedores', en: 'Compare suppliers' },
    text: { es: 'Mira tus compras en un solo panel y compara los precios de tus proveedores.', en: 'See your purchases on one panel and compare your suppliers’ prices.' } },
  { id: 'modo-claro-y-oscuro', status: 'publicado', date: '2026-12-08',
    title: { es: 'Modo claro y oscuro', en: 'Light and dark mode' },
    text: { es: 'Un diseño renovado y fácil de leer, a tu gusto o según tu teléfono.', en: 'A refreshed, easy-to-read design, your way or following your phone.' } },
  { id: 'puntos-de-venta', status: 'publicado', date: '2026-12-07',
    title: { es: 'Varios puntos de venta', en: 'Several points of sale' },
    text: { es: 'Cada punto con su inventario, y traslados entre ellos.', en: 'Each point with its own stock, and transfers between them.' } },
  { id: 'ofertas-y-combos', status: 'publicado', date: '2026-12-07',
    title: { es: 'Ofertas y combos', en: 'Deals and bundles' },
    text: { es: 'Combos, lleva y paga, porcentajes y precios por cantidad para vender más fácil.', en: 'Bundles, buy X pay Y, percentages and quantity prices to make selling easier.' } },
  { id: 'notas-y-colecciones', status: 'publicado', date: '2026-12-07',
    title: { es: 'Notas, colecciones y etiquetas', en: 'Notes, collections and tags' },
    text: { es: 'Apunta con texto y fotos, y agrupa tus productos para encontrarlos rápido.', en: 'Write notes with text and photos, and group your products to find them fast.' } },
  { id: 'kits-y-calculadora', status: 'publicado', date: '2026-12-04',
    title: { es: 'Kits y precio recomendado', en: 'Kits and suggested price' },
    text: { es: 'Arma productos con otros y calcula a cuánto vender.', en: 'Build products from others and work out what to charge.' } },
  { id: 'vencimientos', status: 'publicado', date: '2026-12-04',
    title: { es: 'Fechas de vencimiento', en: 'Expiry dates' },
    text: { es: 'Controla el vencimiento de cada lote de tus productos.', en: 'Keep track of the expiry date of each product batch.' } },
  { id: 'gastos-organizados', status: 'publicado', date: '2026-12-04',
    title: { es: 'Gastos y servicios públicos', en: 'Expenses and utility bills' },
    text: { es: 'Tus gastos organizados y un recordatorio para los servicios públicos.', en: 'Your expenses organized, with a reminder for utility bills.' } },
];

// The site does not build with an incomplete entry, so a mistake never reaches customers.
export function checkRoadmap(items: RoadmapItem[], updated: string, today: string) {
  const realDay = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
  const fail = (id: string, why: string): never => { throw new Error(`Roadmap "${id}": ${why}. Ver docs/ROADMAP.md`); };
  if (!realDay(updated) || updated > today) fail('roadmapUpdated', 'fecha inválida o futura');
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) fail(item.id, 'id repetido');
    seen.add(item.id);
    for (const text of [item.title, item.text, ...(item.eta ? [item.eta] : [])])
      if (!text.es?.trim() || !text.en?.trim()) fail(item.id, 'falta el texto en español o en inglés');
    if (item.status !== 'publicado') { if (item.date) fail(item.id, 'lo pendiente no lleva "date"; usa "eta"'); continue; }
    if (item.eta) fail(item.id, 'lo publicado no lleva "eta"');
    if (!item.date || !realDay(item.date) || item.date > today) fail(item.id, 'lo publicado necesita una fecha real AAAA-MM-DD que no sea futura');
    if (item.date! > updated) fail(item.id, 'actualiza "roadmapUpdated"');
  }
}
checkRoadmap(roadmap, roadmapUpdated, new Date().toISOString().slice(0, 10));

export const byStatus = (status: RoadmapStatus) => roadmap.filter(item => item.status === status);
/** Released items, newest first. Items from the same day keep the order of the list. */
export const published = byStatus('publicado').sort((a, b) => b.date!.localeCompare(a.date!));
export const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'es' ? 'es-CO' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
export const paidLabel: Text = { es: 'Función opcional de pago', en: 'Optional paid feature' };
