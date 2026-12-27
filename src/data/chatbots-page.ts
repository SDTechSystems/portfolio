// Texts of /es/chatbots/ and /en/chatbots/. Prices of Meta, WhatsApp and AI come from the official pages in
// `sources`; check them again before changing a figure, and update `checked`.
import { assistantAi } from './chatbots/service';
import type { Locale } from './catalog';

export const checked = '2026-12-26';
export const sources = {
  whatsapp: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing',
  ai: 'https://platform.claude.com/docs/en/about-claude/pricing',
  free: 'https://developers.cloudflare.com/workers-ai/platform/pricing/',
};
/** What the cost calculator assumes. Dollars. */
export const rates = {
  repliesPerChat: 8,
  /** WhatsApp service messages a month without charge, for each number. */
  freeMessages: 1000,
  /** What Meta estimates for each message of its assistant. */
  metaMessage: [0.04, 0.05],
  /** Text read and written in each answer, in tokens. */
  read: 2500, written: 150,
  /** Questions a day that the free AI of Cloudflare interprets: 10,000 Neurons, at 6.1 measured for each one. */
  freeAi: 1600,
  /** Dollars per million tokens, read and written: an economical model and an advanced one. */
  models: [[0.1, 0.5], [2, 10]],
};
/** Prices of SD Tech Systems, in Colombian pesos. They must match worker/src/biblioteca.ts and chatbots/sdtech.ts. */
export const prices = { prepared: 150000, basic: 250000 };
export type Way = 'prepared' | 'basic' | 'meta' | 'custom';

/** Three things to ask each sample bot, in Spanish, with their translation for the English page. */
export const suggestions: Record<string, [string, string][]> = {
  pompon: [['Tengo una bebé de 8 meses, ¿qué le queda?', 'I have an 8-month-old baby, what fits her?'], ['Solo tengo 60 mil', 'I only have 60 thousand pesos'], ['¿Cuánto cuesta el envío?', 'How much is shipping?']],
  'brasa-brava': [['Somos 4 y tenemos hambre', 'There are 4 of us and we’re hungry'], ['¿Tienen algo sin carne?', 'Do you have anything without meat?'], ['¿Hacen domicilios?', 'Do you deliver?']],
  arco: [['Me duele una muela, ¿qué hago?', 'My tooth hurts, what do I do?'], ['Me da pena sonreír', 'I’m embarrassed to smile'], ['¿Cuánto vale la limpieza?', 'How much is a cleaning?']],
  'villa-serena': [['Viene un bebé y no cabemos', 'A baby is coming and we don’t fit'], ['Busco apartamento en Medellín', 'I’m looking for a flat in Medellín'], ['¿Qué documentos necesito?', 'What documents do I need?']],
  'hacienda-magnolia': [['Quiero sorprender a mi esposa', 'I want to surprise my wife'], ['¿Cuánto vale la noche?', 'How much is a night?'], ['¿Cómo llego si no tengo carro?', 'How do I get there without a car?']],
  fosforo: [['Somos 6, ¿cuánto pido?', 'There are 6 of us, how much do I order?'], ['¿Qué pizza no tiene carne?', 'Which pizza has no meat?'], ['¿Hacen domicilios?', 'Do you deliver?']],
  castelar: [['Me despidieron sin explicación', 'I was fired without an explanation'], ['Mi socio no me quiere pagar', 'My partner won’t pay me'], ['¿Cuánto cuesta la consulta?', 'How much is a consultation?']],
  sereno: [['Mi piel se irrita con todo', 'Everything irritates my skin'], ['¿Cómo se usa?', 'How is it used?'], ['¿Cuánto vale?', 'How much is it?']],
  aurelia: [['Llevo meses sin descansar', 'I haven’t rested in months'], ['¿Cómo es el spa?', 'What is the spa like?'], ['¿Qué suites tienen?', 'What suites do you have?']],
  orbita: [['Todo lo llevamos en Excel y se pierde', 'We keep everything in Excel and it gets lost'], ['¿Cuánto valen los planes?', 'How much are the plans?'], ['¿Cuánto se demoran?', 'How long do you take?']],
  'la-navaja': [['Tengo un matrimonio el sábado', 'I have a wedding on Saturday'], ['¿Quién hace mejores degradados?', 'Who does the best fades?'], ['¿Cuánto vale el corte?', 'How much is a haircut?']],
  'michi-firulais': [['Mi gata no usa el arenero', 'My cat won’t use the litter box'], ['Adopté un perrito', 'I adopted a puppy'], ['¿Cuánto cuesta el envío?', 'How much is shipping?']],
  ebano: [['Le voy a proponer matrimonio', 'I’m going to propose'], ['Tengo un millón para un regalo', 'I have a million pesos for a gift'], ['¿Cómo sé su talla?', 'How do I know the ring size?']],
};

type Kind = { name: string; price: string; pay: string; for: string; facts: string[][]; answers: string[] };
const pesos = (n: number, language: string) => '$' + n.toLocaleString(language);
const es = {
  title: 'Chatbots para negocios | SD Tech Systems',
  description: 'Chatbots para tu negocio desde $150.000: con respuestas preparadas, con IA básica o con una IA más capaz. Prueba 13 ejemplos y mira qué cuesta y qué límites tiene cada uno.',
  h1: 'Un chatbot que habla como tu negocio',
  lead: 'Responde precios, horarios y dudas a cualquier hora, y pasa el chat a una persona cuando hace falta.',
  try: 'Pruébalo', wa: 'Escríbenos por WhatsApp', waMessage: 'Hola Juan, vi los chatbots de tu portafolio y quiero uno para mi negocio.',
  heroTabs: 'Negocio de la conversación', pause: 'Pausar la conversación', play: 'Seguir la conversación', phone: (n: string) => `Conversación de ejemplo con ${n}`, spanish: '',
  tryH: 'Escríbele a cualquiera de estos 13 negocios',
  tryP: 'Cada bot conoce los precios, horarios y políticas de su página de ejemplo. Usan la IA básica: interpreta lo que quisiste decir y elige una respuesta preparada. Escríbeles como hablas.',
  pick: 'Elige un negocio', ideas: 'Puedes preguntarle', see: (n: string) => `Verlo en la página de ${n}`, loading: 'Abriendo el chat…', failed: 'No se pudo abrir el chat. Revisa tu conexión y elige el negocio otra vez.',
  noScript: 'Para probar los chats, activa JavaScript en tu navegador.',
  orderH: 'Así llegaría el mensaje al negocio', orderP: 'En un chatbot real, este botón abre el WhatsApp del negocio con el mensaje listo. Esta es una muestra: no se envía nada.', orderClose: 'Seguir en el chat',
  waysH: 'Tres formas de tener el tuyo',
  waysP: 'Haz la misma pregunta a las tres. Son respuestas de ejemplo que escribimos para comparar, con una tienda de ropa infantil.',
  questions: ['¿El vestido Limón hay en talla 4?', '¿Dónde va mi pedido?', 'Mi sobrina cumple el sábado y ama los unicornios'],
  ways: [
    { name: 'Respuestas preparadas', price: `Desde ${pesos(prices.prepared, 'es-CO')}`, pay: 'por la configuración', for: 'Preguntas claras que se repiten todos los días.', facts: [['Cómo entiende', 'Por las palabras. Las preguntas directas le salen bien; las indirectas, no siempre.'], ['Qué responde', 'Textos que escribimos y revisas antes de publicar.'], ['Uso de IA', 'No tiene, así que no hay consumo ni límite diario.'], ['Mantenimiento', 'Opcional. Lo cotizamos si quieres que actualicemos precios y respuestas.']],
      answers: ['Vestido Limón vale $74.900. En talla 4 quedan 6 unidades.', 'Los pedidos no los puedo ver desde aquí. Te paso con una persona del equipo para que lo revise.', 'No estoy seguro de entenderte. ¿Buscas un regalo, ropa por talla o información de envíos?'] },
    { name: 'IA básica', price: pesos(prices.basic, 'es-CO'), pay: 'pago único', for: 'Clientes que preguntan con rodeos o cuentan un problema.', facts: [['Cómo entiende', 'Una IA pequeña interpreta lo que la persona quiso decir.'], ['Qué responde', 'Los mismos textos aprobados. La IA solo elige cuál, por eso no inventa precios.'], ['Uso de IA', `Sin costo hasta unas ${rates.freeAi.toLocaleString('es-CO')} preguntas al día.`], ['Mantenimiento', 'Opcional. Lo cotizamos si quieres que actualicemos precios y respuestas.']],
      answers: ['Vestido Limón vale $74.900. En talla 4 quedan 6 unidades.', 'Los pedidos no los puedo ver desde aquí. Te paso con una persona del equipo para que lo revise.', '¡Qué buen plan! Para regalo tenemos ropa y juguetes. ¿Cuántos años cumple?'] },
    { name: 'IA más capaz', price: 'Varía', pay: 'según lo que deba hacer', for: 'Muchos mensajes al día o un asistente que consulte tus sistemas.', facts: [['Cómo entiende', 'Conversa de forma natural y recuerda lo que ya hablaron.'], ['Qué responde', 'Redacta con tus reglas y puede consultar inventario, citas o pedidos. Puede equivocarse, por eso se vigila.'], ['Uso de IA', 'Se paga al proveedor, según el uso. Puede ser el asistente de Meta configurado o uno a la medida.'], ['Mantenimiento', 'Necesario: revisar conversaciones, corregir respuestas y vigilar el consumo.']],
      answers: ['Sí, quedan 6 en talla 4, a $74.900. ¿Te aparto uno mientras haces el pago?', 'El pedido 1042 salió ayer y llega mañana a Cali. ¿Te aviso cuando esté en reparto?', 'De unicornios no tenemos. Para regalo van bien el Oso Benito y la Pijama Estrellas, y si pides hoy llega antes del sábado. ¿Cuántos años cumple?'] },
  ] as Kind[],
  waysNote: 'Los precios de las dos primeras opciones son para el chat de tu página web. Conectarlo a WhatsApp se cotiza aparte.',
  limitH: 'Hasta dónde llega la IA básica sin costo',
  limitP: 'La IA necesita procesamiento, y el nuestro está en la capa gratuita de Cloudflare. Mueve el control y mira cuántas personas alcanza a atender en un día.',
  limitRange: 'Personas que escriben al día', people: (n: string) => `${n} personas`,
  limitIn: 'La IA interpreta los mensajes de todas. No hay costo de IA.', limitOver: (a: string, b: string) => `La IA interpreta los mensajes de unas ${a} personas. A las otras ${b} les responde con los textos preparados, sin IA y sin cobro.`,
  limitKey: ['Con IA', 'Con respuestas preparadas'],
  limitFacts: [['Cuánto trae', `10.000 unidades de proceso al día, que Cloudflare llama Neurons. En nuestras pruebas cada pregunta gastó unas 6, así que alcanza para unas ${rates.freeAi.toLocaleString('es-CO')}.`], ['Cuándo se renueva', 'Cada día. La hora la define Cloudflare.'], ['Si se acaba', 'El chat sigue funcionando. Entiende menos las preguntas indirectas hasta que se renueve, y no se cobra nada.'], ['Si tu negocio crece', 'Se puede pasar a un plan pago de Cloudflare o a la IA más capaz. Tú decides, nunca pasa solo.']],
  limitNote: 'Calculamos 8 mensajes por persona y una cuenta usada solo para el chatbot. Cloudflare define estos límites y puede cambiarlos.',
  howH: 'Qué pasa cuando alguien escribe',
  steps: [
    { h: 'El cliente escribe como habla', p: 'Con abreviaturas, sin tildes y a veces sin decir qué busca.' },
    { h: 'El asistente entiende qué necesita', p: 'Reconoce edades, tallas, presupuestos y productos. Si le falta un dato, pregunta.' },
    { h: 'Busca en la información de tu negocio', p: 'Precios, existencias, horarios y políticas salen de lo que tú nos das. Si algo no está, lo dice.' },
    { h: 'Responde, o te pasa el chat', p: 'Cuando el caso necesita una persona, te llega el resumen de lo que el cliente pidió.' },
  ],
  message: ['tienen algo pa una', 'niña', 'de', '4', '?'], girl: 'ropa de niña', size: 'talla 4', left: (n: number) => n === 1 ? '1 unidad' : `${n} unidades`,
  reply: 'Para 4 años va la talla 4. El Vestido Limón vale $74.900 y quedan 6. ¿Es para salir o para regalar?', big: 'necesito 200 uniformes para un colegio', bigReply: 'Para esa cantidad te cotiza el equipo. ¿Les paso tu pedido?', person: 'Pasar a una persona',
  costH: 'Cuánto cuesta, sin letra pequeña',
  costP: 'Son cuatro cobros distintos y no todos son nuestros. Mueve los controles y mira quién cobra qué.',
  wayLabel: 'Tipo de chatbot', chats: 'Conversaciones al mes', where: 'Dónde responde', site: 'En mi página web', app: 'En WhatsApp',
  bill: 'Tu cuenta', payTo: 'Lo cobra',
  calc: { prepared: 'Respuestas preparadas', basic: 'IA básica', meta: 'IA más capaz: asistente de Meta', custom: 'IA más capaz: a la medida' } as Record<Way, string>,
  setup: ['Configuración', 'SD Tech Systems, una vez'], setupIs: { prepared: `Desde ${pesos(prices.prepared, 'es-CO')}`, basic: pesos(prices.basic, 'es-CO'), meta: 'Según tu negocio', custom: 'Según tu negocio' } as Record<Way, string>, plusWa: 'más la conexión a WhatsApp, que se cotiza',
  care: ['Mantenimiento', 'SD Tech Systems'], careIs: { prepared: 'Opcional', basic: 'Opcional', meta: 'Necesario, se cotiza', custom: 'Necesario, se cotiza' } as Record<Way, string>,
  aiLine: 'Uso de la IA', aiTo: { prepared: 'Nadie: no usa IA', basic: 'Nadie, en la capa gratuita', meta: 'Meta, por lo que uses', custom: 'El proveedor de IA, por lo que uses' } as Record<Way, string>, quota: (n: string) => `US$0: unas ${n} preguntas al día, dentro de lo gratuito`, waLine: 'WhatsApp', waTo: 'Meta, por mensaje',
  none: 'US$0', included: 'Incluido en el uso de la IA', notUsed: 'No aplica en tu página', free: (n: string) => `US$0: son ${n} mensajes y los primeros 1.000 del mes no se cobran`, over: (n: string) => `${n} mensajes con cobro, después de los 1.000 gratuitos del mes`,
  between: (a: string, b: string) => `Entre US$${a} y US$${b} al mes`, chatsOut: (n: string) => `${n} conversaciones`,
  metaOnly: 'El asistente de Meta responde en WhatsApp, no en tu página.',
  assumeH: 'Cómo hicimos la cuenta',
  assume: ['Calculamos 8 respuestas por conversación. Es un aproximado, no una cotización.', `IA básica: cerca de 6 Neurons por pregunta, medidos con nuestros ejemplos, de las 10.000 diarias sin costo de Cloudflare. Los mensajes se reparten por igual entre los días del mes.`, 'IA a la medida: 2.500 tokens leídos y 150 escritos por respuesta. El valor bajo es de un modelo económico (US$0,10 y US$0,50 por millón de tokens) y el alto, de uno avanzado (US$2 y US$10).', 'Asistente de Meta: entre 4 y 5 centavos de dólar por mensaje, según el estimado de Meta. Es la tarifa publicada para la plataforma de WhatsApp; Meta no publica un precio aparte para la aplicación WhatsApp Business.', 'WhatsApp cobra las respuestas del chatbot desde octubre de 2026, con 1.000 gratuitas al mes por número. La tarifa de Colombia sube el 1 de enero de 2027, así que la confirmamos contigo al cotizar.'],
  sourcesH: 'Tarifas revisadas el', srcWa: 'Tarifas de WhatsApp y Meta', srcAi: 'Tarifas de un proveedor de IA', srcFree: 'Capa gratuita de Cloudflare',
  needH: 'Qué necesitamos de ti',
  need: [['Horarios y sedes', 'También festivos y zonas de domicilio.'], ['Precios y productos', 'Una lista, un catálogo o tu página actual sirven.'], ['Políticas', 'Envíos, cambios, garantías, pagos y reservas.'], ['Preguntas repetidas', 'Las que más respondes en un día. Puedes enviar pantallazos sin datos personales.'], ['Quién atiende', 'La persona que recibe el chat cuando el bot no sabe.']],
  faqH: 'Preguntas frecuentes',
  faq: [
    ['¿Responde solo?', 'Sí, a cualquier hora, las preguntas para las que tiene información. Lo demás lo pasa a la persona que tú elijas.'],
    ['¿Puede equivocarse?', 'Sí. En las dos primeras opciones los textos son los que tú aprobaste, pero el bot puede entender mal una pregunta y elegir el que no era. La IA más capaz entiende mejor, aunque a veces puede decir algo incorrecto. Por eso le ponemos límites, la probamos antes de publicarla y la revisamos en el mantenimiento.'],
    ['¿Qué pasa si no sabe?', 'Lo dice, muestra en qué sí puede ayudar y ofrece hablar con una persona. No inventa un precio para salir del paso.'],
    ['¿Tengo que pagar IA cada mes?', 'No en las dos primeras opciones. La de respuestas preparadas no usa IA, y la básica funciona dentro de la capa gratuita de Cloudflare. La IA más capaz sí tiene un consumo mensual, que depende de cuántas personas te escriban.'],
    ['¿Qué pasa si se acaba la IA gratuita del día?', 'El chat sigue respondiendo con sus textos preparados hasta que se renueva, cada día. Mientras tanto entiende menos las preguntas indirectas. No te llega ningún cobro.'],
    ['¿Qué incluye el mantenimiento?', 'Actualizar precios, horarios y políticas, revisar las preguntas que no entendió, sumar respuestas y comprobar que todo siga funcionando.'],
    ['¿Qué pasa si no tomo el mantenimiento?', 'En las dos primeras opciones el bot sigue funcionando con la última información que le dimos, y los textos son tuyos. Si cambias un precio, puedes pedirnos solo ese cambio. En la IA más capaz el mantenimiento es necesario, porque redacta sus respuestas y hay que revisarlas.'],
    ['¿Sirve en WhatsApp, Instagram y mi página?', 'En tu página y en WhatsApp, sí. En Instagram y Messenger depende de tu cuenta y de lo que Meta permita, así que lo revisamos antes de cotizar.'],
    ['¿Conservo mi número de WhatsApp?', 'En la mayoría de los casos sí: Meta permite conectar el número que ya usas en WhatsApp Business y seguir escribiendo desde el celular. Antes de empezar revisamos si tu número cumple los requisitos.'],
    ['¿Quién ve las conversaciones?', 'Tú y las personas que autorices. Si el bot usa IA o WhatsApp, el proveedor también procesa los mensajes. Te lo explicamos antes, para que lo incluyas en tu política de datos.'],
    ['¿Los ejemplos de esta página usan IA?', 'Sí, la básica. Lo que escribes se envía a un servicio nuestro en Cloudflare para interpretarlo, y no lo guardamos.' + (assistantAi ? ' El asistente de SD Tech Systems, el del botón de la esquina, usa una IA que redacta sus respuestas.' : ' El asistente de SD Tech Systems, el del botón de la esquina, responde por ahora con textos preparados.')],
  ],
  endH: '¿Qué te preguntan todos los días?', endP: 'Cuéntanos y te decimos cuál de las tres opciones te conviene, aunque sea la más sencilla.',
};
type Copy = typeof es;
const en: Copy = {
  title: 'Chatbots for businesses | SD Tech Systems',
  description: 'Chatbots for your business from $150,000 COP: with prepared answers, basic AI or a more capable AI. Try 13 examples and see what each one costs and where its limits are.',
  h1: 'A chatbot that talks like your business',
  lead: 'It answers prices, opening hours and questions at any time, and hands the chat to a person when one is needed.',
  try: 'Try it', wa: 'Message us on WhatsApp', waMessage: 'Hi Juan, I saw the chatbots in your portfolio and I’d like one for my business.',
  heroTabs: 'Business in the conversation', pause: 'Pause the conversation', play: 'Resume the conversation', phone: n => `Sample conversation with ${n}`, spanish: 'The samples speak Spanish. Yours can speak English.',
  tryH: 'Write to any of these 13 businesses',
  tryP: 'Each bot knows the prices, hours and policies of its sample website. They use the basic AI: it works out what you meant and picks a prepared answer. They speak Spanish, so the suggested questions include a translation.',
  pick: 'Choose a business', ideas: 'You can ask', see: n => `See it on the ${n} website`, loading: 'Opening the chat…', failed: 'The chat could not open. Check your connection and choose the business again.',
  noScript: 'To try the chats, turn on JavaScript in your browser.',
  orderH: 'This is the message the business would get', orderP: 'In a real chatbot, this button opens the WhatsApp of the business with the message ready. This is a sample: nothing is sent.', orderClose: 'Back to the chat',
  waysH: 'Three ways to have yours',
  waysP: 'Ask all three the same question. These are sample answers we wrote to compare them, for a children’s clothing store.',
  questions: ['Do you have the Limón dress in size 4?', 'Where is my order?', 'My niece’s birthday is on Saturday and she loves unicorns'],
  ways: [
    { name: 'Prepared answers', price: `From ${pesos(prices.prepared, 'en-US')} COP`, pay: 'for the setup', for: 'Clear questions that come up every day.', facts: [['How it understands', 'By the words. It does well with direct questions, and not always with indirect ones.'], ['What it answers', 'Texts we write and you review before publishing.'], ['AI use', 'None, so there is no usage and no daily limit.'], ['Maintenance', 'Optional. We quote it if you want us to update prices and answers.']],
      answers: ['The Limón dress is $74,900 COP. There are 6 left in size 4.', 'I can’t see orders from here. I’ll hand you to someone on the team to check it.', 'I’m not sure I follow. Are you looking for a gift, clothes by size or shipping information?'] },
    { name: 'Basic AI', price: `${pesos(prices.basic, 'en-US')} COP`, pay: 'one-time payment', for: 'Customers who ask in a roundabout way or describe a problem.', facts: [['How it understands', 'A small AI works out what the person meant.'], ['What it answers', 'The same approved texts. The AI only picks one, so it can’t make up prices.'], ['AI use', `Free up to around ${rates.freeAi.toLocaleString('en-US')} questions a day.`], ['Maintenance', 'Optional. We quote it if you want us to update prices and answers.']],
      answers: ['The Limón dress is $74,900 COP. There are 6 left in size 4.', 'I can’t see orders from here. I’ll hand you to someone on the team to check it.', 'Lovely! We have clothes and toys for gifts. How old is she turning?'] },
    { name: 'A more capable AI', price: 'Varies', pay: 'by what it has to do', for: 'Many messages a day, or an assistant that checks your systems.', facts: [['How it understands', 'It talks naturally and remembers what was said.'], ['What it answers', 'It writes with your rules and can check stock, appointments or orders. It can make mistakes, so it is watched.'], ['AI use', 'Paid to the provider, by usage. It can be Meta’s assistant, set up for you, or a custom one.'], ['Maintenance', 'Needed: reviewing conversations, correcting answers and watching usage.']],
      answers: ['Yes, there are 6 left in size 4, at $74,900 COP. Shall I hold one while you pay?', 'Order 1042 left yesterday and arrives in Cali tomorrow. Shall I tell you when it’s out for delivery?', 'We don’t have unicorns. The Benito bear and the Estrellas pyjamas work well as gifts, and if you order today it arrives before Saturday. How old is she turning?'] },
  ],
  waysNote: 'The prices of the first two options are for the chat on your website. Connecting it to WhatsApp is quoted separately.',
  limitH: 'How far the basic AI goes for free',
  limitP: 'AI needs processing, and ours runs on Cloudflare’s free tier. Move the control and see how many people it can serve in a day.',
  limitRange: 'People who write each day', people: n => `${n} people`,
  limitIn: 'The AI interprets everybody’s messages. There is no AI cost.', limitOver: (a, b) => `The AI interprets the messages of around ${a} people. The other ${b} get the prepared texts, without AI and without a charge.`,
  limitKey: ['With AI', 'With prepared answers'],
  limitFacts: [['How much there is', `10,000 processing units a day, which Cloudflare calls Neurons. In our tests each question used about 6, so that covers around ${rates.freeAi.toLocaleString('en-US')}.`], ['When it renews', 'Every day. Cloudflare sets the time.'], ['If it runs out', 'The chat keeps working. It understands indirect questions less well until it renews, and nothing is charged.'], ['If your business grows', 'You can move to a paid Cloudflare plan or to the more capable AI. You decide; it never happens on its own.']],
  limitNote: 'We count 8 messages per person and an account used only for the chatbot. Cloudflare sets these limits and can change them.',
  howH: 'What happens when someone writes',
  steps: [
    { h: 'The customer writes the way they talk', p: 'With abbreviations, typos and sometimes without saying what they want.' },
    { h: 'The assistant works out what they need', p: 'It recognises ages, sizes, budgets and products. If something is missing, it asks.' },
    { h: 'It looks in your business information', p: 'Prices, stock, hours and policies come from what you give us. If something isn’t there, it says so.' },
    { h: 'It answers, or hands you the chat', p: 'When a person is needed, you get a summary of what the customer asked for.' },
  ],
  message: ['got anything 4 a', 'girl', 'who’s', '4', '?'], girl: 'girls’ clothes', size: 'size 4', left: n => `${n} left`,
  reply: 'At 4 years old she wears size 4. The Limón dress is $74,900 COP and there are 6 left. Is it to go out or for a gift?', big: 'i need 200 uniforms for a school', bigReply: 'The team quotes that quantity. Shall I pass them your request?', person: 'Hand over to a person',
  costH: 'What it costs, with no small print',
  costP: 'There are four different charges and not all of them are ours. Move the controls and see who charges what.',
  wayLabel: 'Type of chatbot', chats: 'Conversations a month', where: 'Where it answers', site: 'On my website', app: 'On WhatsApp',
  bill: 'Your bill', payTo: 'Charged by',
  calc: { prepared: 'Prepared answers', basic: 'Basic AI', meta: 'More capable AI: Meta’s assistant', custom: 'More capable AI: custom' },
  setup: ['Setup', 'SD Tech Systems, once'], setupIs: { prepared: `From ${pesos(prices.prepared, 'en-US')} COP`, basic: `${pesos(prices.basic, 'en-US')} COP`, meta: 'Depends on your business', custom: 'Depends on your business' }, plusWa: 'plus the WhatsApp connection, which is quoted',
  care: ['Maintenance', 'SD Tech Systems'], careIs: { prepared: 'Optional', basic: 'Optional', meta: 'Needed, quoted', custom: 'Needed, quoted' },
  aiLine: 'AI use', aiTo: { prepared: 'Nobody: it uses no AI', basic: 'Nobody, on the free tier', meta: 'Meta, for what you use', custom: 'The AI provider, for what you use' }, quota: n => `US$0: around ${n} questions a day, within the free tier`, waLine: 'WhatsApp', waTo: 'Meta, per message',
  none: 'US$0', included: 'Included in the AI use', notUsed: 'Not needed on your website', free: n => `US$0: that is ${n} messages, and the first 1,000 of the month are free`, over: n => `${n} charged messages, after the 1,000 free ones of the month`,
  between: (a, b) => `Between US$${a} and US$${b} a month`, chatsOut: n => `${n} conversations`,
  metaOnly: 'Meta’s assistant answers on WhatsApp, not on your website.',
  assumeH: 'How we worked it out',
  assume: ['We count 8 answers per conversation. It is an estimate, not a quote.', 'Basic AI: about 6 Neurons per question, measured with our samples, out of Cloudflare’s 10,000 free ones a day. Messages are spread evenly over the month.', 'Custom AI: 2,500 tokens read and 150 written per answer. The low value is an economical model (US$0.10 and US$0.50 per million tokens) and the high one an advanced model (US$2 and US$10).', 'Meta’s assistant: 4 to 5 US cents per message, by Meta’s own estimate. This is the published price for the WhatsApp platform; Meta gives no separate price for the WhatsApp Business app.', 'WhatsApp has charged for chatbot answers since October 2026, with 1,000 free a month for each number. The rate for Colombia goes up on 1 January 2027, so we confirm it with you when we quote.'],
  sourcesH: 'Prices checked on', srcWa: 'WhatsApp and Meta prices', srcAi: 'Prices of an AI provider', srcFree: 'Cloudflare’s free tier',
  needH: 'What we need from you',
  need: [['Hours and locations', 'Public holidays and delivery areas too.'], ['Prices and products', 'A list, a catalogue or your current website will do.'], ['Policies', 'Shipping, returns, warranties, payments and bookings.'], ['Repeated questions', 'The ones you answer most in a day. Screenshots work, without personal details.'], ['Who takes over', 'The person who gets the chat when the bot doesn’t know.']],
  faqH: 'Frequently asked questions',
  faq: [
    ['Does it answer on its own?', 'Yes, at any time, the questions it has information for. The rest goes to the person you choose.'],
    ['Can it make mistakes?', 'Yes. In the first two options the texts are the ones you approved, but the bot can misread a question and pick the wrong one. The more capable AI understands better, although it can sometimes say something incorrect. That is why we set limits, test it before publishing and review it during maintenance.'],
    ['What if it doesn’t know?', 'It says so, shows what it can help with and offers a person. It doesn’t make up a price to get by.'],
    ['Do I have to pay for AI every month?', 'Not with the first two options. Prepared answers use no AI, and the basic AI runs within Cloudflare’s free tier. The more capable AI does have a monthly usage charge, which depends on how many people write to you.'],
    ['What if the free AI of the day runs out?', 'The chat keeps answering with its prepared texts until it renews, once a day. Until then it understands indirect questions less well. You are not charged.'],
    ['What does maintenance include?', 'Updating prices, hours and policies, reviewing the questions it didn’t understand, adding answers and checking that everything keeps working.'],
    ['What if I don’t take the maintenance?', 'In the first two options the bot keeps working with the last information we gave it, and the texts are yours. If a price changes, you can ask us for just that change. The more capable AI needs maintenance, because it writes its own answers and they have to be reviewed.'],
    ['Does it work on WhatsApp, Instagram and my website?', 'On your website and WhatsApp, yes. On Instagram and Messenger it depends on your account and on what Meta allows, so we check before quoting.'],
    ['Do I keep my WhatsApp number?', 'In most cases, yes: Meta lets you connect the number you already use in WhatsApp Business and keep writing from your phone. Before starting we check that your number meets the requirements.'],
    ['Who sees the conversations?', 'You and the people you authorise. If the bot uses AI or WhatsApp, the provider also processes the messages. We explain it beforehand so you can add it to your privacy policy.'],
    ['Do the examples on this page use AI?', 'Yes, the basic one. What you write is sent to a service of ours on Cloudflare to interpret it, and we don’t keep it.' + (assistantAi ? ' The SD Tech Systems assistant, the button in the corner, uses an AI that writes its own answers.' : ' The SD Tech Systems assistant, the button in the corner, answers with prepared texts for now.')],
  ],
  endH: 'What do people ask you every day?', endP: 'Tell us and we’ll say which of the three options suits you, even if it’s the simplest one.',
};
export const chatbotsCopy: Record<Locale, Copy> = { es, en };
