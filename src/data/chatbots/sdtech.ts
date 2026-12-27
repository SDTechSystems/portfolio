// The assistant of SD Tech Systems: texts of its window, addresses it can offer and the answers it has ready for when
// the AI is not available. What the AI knows is in worker/src/biblioteca.ts; prices here must match it and the site.
import type { Locale } from '../catalog';

/** Addresses of the names in `LINKS` (worker/src/asistente.ts). `{l}` is the language. */
export const places: Record<string, { href: string; label: Record<Locale, string> }> = {
  paginas: { href: '{l}/paginas/', label: { es: 'Ver páginas de ejemplo', en: 'See sample websites' } },
  marcas: { href: '{l}/marcas/', label: { es: 'Ver marcas', en: 'See brands' } },
  auditortech: { href: '{l}/auditortech/', label: { es: 'Conocer AuditorTech', en: 'See AuditorTech' } },
  roadmap: { href: '{l}/auditortech/roadmap/', label: { es: 'Novedades de AuditorTech', en: 'AuditorTech updates' } },
  chatbots: { href: '{l}/chatbots/', label: { es: 'Probar los chatbots', en: 'Try the chatbots' } },
  proyectos: { href: '{l}/#software', label: { es: 'Ver software de ejemplo', en: 'See sample software' } },
  'form-web': { href: 'es/formularios/pagina-web/', label: { es: 'Cotizar mi página', en: 'Quote my website (in Spanish)' } },
  'form-marca': { href: 'es/formularios/diseno-de-marca/', label: { es: 'Cotizar mi marca', en: 'Quote my brand (in Spanish)' } },
  'form-software': { href: 'es/formularios/software-a-medida/', label: { es: 'Cotizar mi software', en: 'Quote my software (in Spanish)' } },
  terminos: { href: 'terminos/', label: { es: 'Condiciones de trabajo', en: 'Terms (in Spanish)' } },
  privacidad: { href: 'privacidad/', label: { es: 'Política de privacidad', en: 'Privacy policy (in Spanish)' } },
};

const es = {
  name: 'Asistente de SD Tech', status: 'Usa IA y puede equivocarse', automatic: 'Respuestas automáticas', open: 'Pregúntame', openLong: 'Abrir el asistente de SD Tech Systems', close: 'Cerrar el asistente', restart: 'Empezar de nuevo',
  log: 'Conversación', input: 'Cuéntame qué necesitas', send: 'Enviar', you: 'Tú: ', me: 'Asistente: ', writing: 'El asistente está escribiendo',
  hello: 'Hola, soy el asistente de SD Tech Systems. Cuéntame de tu negocio o qué problema quieres resolver, y te digo qué te sirve y qué no.',
  start: ['Quiero vender por internet', 'Llevo todo en un cuaderno', '¿Cuánto cuesta un chatbot?'],
  note: 'No guardamos lo que escribes. Mejor no pongas claves ni documentos.', privacy: 'Privacidad', person: 'Pasarle el chat a Juan',
  offline: 'En este momento la IA no está disponible, así que respondo con información preparada.',
  unknown: 'Eso prefiero que te lo responda Juan. Te preparo un mensaje con lo que me contaste, para que no lo repitas.',
  empty: 'Cuéntame primero qué necesitas y con eso le armo el mensaje a Juan.',
  card: 'Resumen para Juan', wait: 'Preparando el resumen…', edit: 'Cámbiale lo que quieras. Juan lo recibe solo cuando lo envíes desde WhatsApp.', whatsapp: 'Enviar por WhatsApp', failed: 'No se pudo abrir el asistente. Revisa tu conexión y vuelve a intentarlo.',
  message: { hi: 'Hola Juan, hablé con el asistente de tu página. Este es el resumen:', business: 'Negocio', need: 'Necesito', details: 'Detalles', open: 'Por confirmar', said: 'Lo que escribí' },
};
type Copy = typeof es;
const en: Copy = {
  name: 'SD Tech assistant', status: 'Uses AI and can be wrong', automatic: 'Automated answers', open: 'Ask me', openLong: 'Open the SD Tech Systems assistant', close: 'Close the assistant', restart: 'Start over',
  log: 'Conversation', input: 'Tell me what you need', send: 'Send', you: 'You: ', me: 'Assistant: ', writing: 'The assistant is writing',
  hello: 'Hi, I’m the SD Tech Systems assistant. Tell me about your business or the problem you want to solve, and I’ll tell you what would help and what wouldn’t.',
  start: ['I want to sell online', 'I run everything on paper', 'How much is a chatbot?'],
  note: 'We don’t keep what you write. Please leave out passwords and ID numbers.', privacy: 'Privacy', person: 'Hand the chat to Juan',
  offline: 'The AI isn’t available right now, so I’m answering with prepared information.',
  unknown: 'I’d rather have Juan answer that. I’ll prepare a message with what you told me, so you don’t have to repeat it.',
  empty: 'Tell me what you need first and I’ll use it to write the message for Juan.',
  card: 'Summary for Juan', wait: 'Preparing the summary…', edit: 'Change anything you like. Juan only gets it when you send it from WhatsApp.', whatsapp: 'Send on WhatsApp', failed: 'The assistant could not open. Check your connection and try again.',
  message: { hi: 'Hi Juan, I talked to the assistant on your website. Here is the summary:', business: 'Business', need: 'I need', details: 'Details', open: 'To confirm', said: 'What I wrote' },
};
export const assistantCopy: Record<Locale, Copy> = { es, en };

type Ready = { when: RegExp; es: string; en: string; options?: Record<Locale, string[]>; link?: keyof typeof places; close?: 'listo' };
/** Answers without AI. `when` is compared with the message in lower case and without accents. The first that fits wins. */
export const ready: Ready[] = [
  { when: /\b(quiero (contratar|empezar|cotizar|comprar)|cotizacion|contratar|agendar|reunion|hablar con (juan|una persona|alguien)|humano|asesor|hire|quote|get started|talk to (juan|a person|someone)|meeting)\b/, close: 'listo',
    es: 'Claro. Te preparo un resumen de lo que me contaste para que sigas con Juan por WhatsApp y él te confirme valor y tiempos.', en: 'Sure. I’ll prepare a summary of what you told me so you can go on with Juan on WhatsApp, and he’ll confirm the price and timing.' },
  { when: /\b(chat ?bots?|bots?|asistente virtual|virtual assistant|responder mensajes|contestar (mensajes|el whatsapp)|answer messages)\b/, link: 'chatbots',
    es: 'Hay tres opciones para tu página web. Con respuestas preparadas, desde $150.000. Con IA básica que interpreta las preguntas, $250.000 en un pago único. Con una IA más capaz, el precio varía y necesita mantenimiento. ¿Qué te preguntan más tus clientes?',
    en: 'There are three options for your website. With prepared answers, from $150,000 COP. With basic AI that interprets questions, $250,000 COP as a one-time payment. With a more capable AI, the price varies and it needs maintenance. What do your customers ask most?' },
  { when: /\b(auditor ?tech|inventario|cuaderno|fiados?|caja|punto de venta|pos|ganancias?|excel|inventory|notebook|on paper|point of sale|spreadsheets?|stock)\b/, link: 'auditortech',
    es: 'Para eso está AuditorTech: ventas, inventario, fiados y ganancias en una app que funciona sin internet. Vale $100.000 en un pago único, con 3 meses de nube incluidos. Si tu proceso es muy particular, también hacemos software a medida. ¿Qué vendes y qué es lo que más se te pierde?',
    en: 'That’s what AuditorTech is for: sales, inventory, credit and profit in an app that works offline. It’s $100,000 COP as a one-time payment, with 3 months of cloud included. If your process is unusual, we also build custom software. What do you sell, and what do you lose track of most?' },
  { when: /\b(logos?|marcas?|imagen corporativa|identidad|empaques?|brand(ing)?|packaging)\b/, link: 'marcas',
    es: 'Diseñamos tu marca completa: logo, colores, tipografías y piezas para redes. El valor se cotiza según lo que necesites. ¿Empiezas de cero o ya tienes un logo?', en: 'We design your whole brand: logo, colours, typefaces and social media pieces. The price is quoted for what you need. Are you starting from scratch or do you already have a logo?' },
  { when: /\b(software|sistema|aplicacion|app|automatizar|citas|agenda|pedidos|system|automate|appointments|orders|bookings?)\b/, link: 'proyectos',
    es: 'Hacemos software a medida para citas, ventas, inventario, pedidos o cotizaciones. El diagnóstico no tiene costo y se cotiza por fases. ¿Cómo manejas hoy ese proceso?', en: 'We build custom software for appointments, sales, inventory, orders or quotes. The assessment is free and it’s quoted in phases. How do you handle that process today?' },
  { when: /\b(paginas?|webs?|sitio|tienda|vender (por|en) (internet|linea)|online|landing|dominio|google|websites?|shop|store|domain)\b/, link: 'paginas',
    es: 'Hacemos páginas web, catálogos con WhatsApp, tiendas en línea y reservas. No tienen un precio fijo: depende de lo que lleve, y la asesoría no tiene costo. ¿Qué vendes y dónde vendes hoy?', en: 'We build websites, WhatsApp catalogues, online stores and booking sites. There’s no fixed price: it depends on what it includes, and advice is free. What do you sell, and where do you sell today?' },
  { when: /\b(precios?|cuanto|vale|cuesta|valor|costo|tarifas?|price|cost|how much)\b/, options: { es: ['Una página web', 'Un chatbot', 'AuditorTech', 'Una marca'], en: ['A website', 'A chatbot', 'AuditorTech', 'A brand'] },
    es: 'Depende de lo que necesites. AuditorTech vale $100.000 y los chatbots empiezan en $150.000. Las páginas, marcas y software se cotizan según el caso. ¿Cuál te interesa?', en: 'It depends on what you need. AuditorTech is $100,000 COP and chatbots start at $150,000 COP. Websites, brands and software are quoted case by case. Which one interests you?' },
  { when: /\b(donde|ciudad|ubicados?|oficina|colombia|where|city|office|located)\b/,
    es: 'Estamos en Colombia y trabajamos por internet, así que atendemos negocios de cualquier ciudad. ¿Qué necesitas para el tuyo?', en: 'We’re in Colombia and work online, so we can help businesses anywhere. What do you need for yours?' },
  { when: /\b(guardan|privacidad|datos|robot|eres (humano|real)|privacy|my data|are you (human|real|a bot))\b/, link: 'privacidad',
    es: 'Soy un asistente automático. No guardamos esta conversación, y Juan solo la ve si tú le envías el resumen por WhatsApp.', en: 'I’m an automatic assistant. We don’t keep this conversation, and Juan only sees it if you send him the summary on WhatsApp.' },
  { when: /^(hola|buen[oa]s?|hey|hi|hello|good)\b/, options: { es: es.start, en: en.start }, es: 'Hola. ¿Qué tienes: un negocio andando o una idea por empezar?', en: 'Hi. What do you have: a running business or an idea to start?' },
];
