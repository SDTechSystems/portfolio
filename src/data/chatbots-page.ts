// Texts of /es/chatbots/ and /en/chatbots/. Prices of Meta, WhatsApp and AI come from the official pages in
// `sources`; check them again before changing a figure, and update `checked`.
import type { Locale } from './catalog';

export const checked = '2026-12-26';
export const sources = {
  whatsapp: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing',
  ai: 'https://platform.claude.com/docs/en/about-claude/pricing',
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
  /** Dollars per million tokens, read and written: an economical model and an advanced one. */
  models: [[0.1, 0.5], [2, 10]],
};
export type Way = 'prepared' | 'meta' | 'custom';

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

const es = {
  title: 'Chatbots para negocios | SD Tech Systems',
  description: 'Chatbots para tu página o tu WhatsApp: con respuestas preparadas, con el asistente de Meta o con IA a la medida. Prueba 13 ejemplos y mira cuánto cuesta cada uno.',
  h1: 'Un chatbot que habla como tu negocio',
  lead: 'Responde precios, horarios y dudas a cualquier hora, y pasa el chat a una persona cuando hace falta.',
  try: 'Pruébalo', wa: 'Escríbenos por WhatsApp', waMessage: 'Hola Juan, vi los chatbots de tu portafolio y quiero uno para mi negocio.',
  heroTabs: 'Negocio de la conversación', pause: 'Pausar la conversación', play: 'Seguir la conversación', phone: (n: string) => `Conversación de ejemplo con ${n}`, spanish: '',
  tryH: 'Escríbele a cualquiera de estos 13 negocios',
  tryP: 'Cada bot conoce los precios, horarios y políticas de su página de ejemplo. Usan respuestas preparadas, sin IA, y nada de lo que escribes se envía.',
  pick: 'Elige un negocio', ideas: 'Puedes preguntarle', see: (n: string) => `Verlo en la página de ${n}`, loading: 'Abriendo el chat…', failed: 'No se pudo abrir el chat. Revisa tu conexión y elige el negocio otra vez.',
  noScript: 'Para probar los chats, activa JavaScript en tu navegador.',
  orderH: 'Así llegaría el mensaje al negocio', orderP: 'En un chatbot real, este botón abre el WhatsApp del negocio con el mensaje listo. Esta es una muestra: no se envía nada.', orderClose: 'Seguir en el chat',
  waysH: 'Tres formas de tener el tuyo',
  waysP: 'Haz la misma pregunta a las tres. Son respuestas de ejemplo que escribimos para comparar, con una tienda de ropa infantil.',
  questions: ['¿El vestido Limón hay en talla 4?', '¿Dónde va mi pedido?', 'Mi sobrina cumple el sábado y ama los unicornios'],
  ways: [
    { id: 'prepared' as Way, name: 'Respuestas preparadas', for: 'Preguntas claras que se repiten todos los días.', facts: [['Cómo conversa', 'Con textos que escribimos y revisas antes de publicar.'], ['Uso de IA', 'No tiene, así que no paga por uso.'], ['Su límite', 'Si le preguntan algo que no tiene preparado, lo dice y ofrece una persona.'], ['Mantenimiento', 'Sí: actualizar datos y sumar preguntas nuevas.']],
      answers: ['Vestido Limón vale $74.900. En talla 4 quedan 6 unidades.', 'Los pedidos no los puedo ver desde aquí. Te paso con una persona del equipo para que lo revise.', '¡Qué buen plan! Para regalo tenemos ropa y juguetes. ¿Cuántos años cumple?'] },
    { id: 'meta' as Way, name: 'Asistente de Meta configurado', for: 'Negocios que venden por WhatsApp y quieren empezar pronto.', facts: [['Cómo conversa', 'De forma natural, con la información de tu negocio que le cargamos.'], ['Uso de IA', 'Lo cobra Meta, según el uso.'], ['Su límite', 'Funciona con las opciones que Meta permite y donde esté disponible. Al usar IA, puede equivocarse.'], ['Mantenimiento', 'Sí: revisar conversaciones y corregir lo que responde.']],
      answers: ['¡Hola! Sí, manejamos el Vestido Limón en talla 4 y vale $74.900. ¿Te ayudo con el pedido?', 'Con gusto. Dame tu número de pedido y se lo paso al equipo para que te cuente cómo va.', '¡Felicitaciones a la cumpleañera! De unicornios no tenemos, pero el Oso Benito es muy buen regalo. ¿Cuántos años cumple?'] },
    { id: 'custom' as Way, name: 'IA a la medida', for: 'Quien necesita que consulte inventario, citas o pedidos.', facts: [['Cómo conversa', 'De forma natural, con tus reglas y conectada a tus sistemas.'], ['Uso de IA', 'Se paga al proveedor de IA, según el uso.'], ['Su límite', 'Toma más tiempo y depende de lo que tus sistemas permitan consultar. Al usar IA, puede equivocarse.'], ['Mantenimiento', 'Sí: además, vigilar el consumo y las conexiones.']],
      answers: ['Sí, quedan 6 en talla 4, a $74.900. ¿Te aparto uno mientras haces el pago?', 'El pedido 1042 salió ayer y llega mañana a Cali. ¿Te aviso cuando esté en reparto?', 'De unicornios no tenemos. Para regalo van bien el Oso Benito y la Pijama Estrellas, y si pides hoy llega antes del sábado. ¿Cuántos años cumple?'] },
  ],
  howH: 'Qué pasa cuando alguien escribe',
  steps: [
    { h: 'El cliente escribe como habla', p: 'Con abreviaturas, sin tildes y a veces sin decir qué busca.' },
    { h: 'El asistente entiende qué necesita', p: 'Reconoce edades, tallas, presupuestos y productos. Si le falta un dato, pregunta.' },
    { h: 'Busca en la información de tu negocio', p: 'Precios, existencias, horarios y políticas salen de lo que tú nos das. Lo que no está, no se inventa.' },
    { h: 'Responde, o te pasa el chat', p: 'Cuando el caso necesita una persona, te llega el resumen de lo que el cliente pidió.' },
  ],
  message: ['tienen algo pa una', 'niña', 'de', '4', '?'], girl: 'ropa de niña', size: 'talla 4', left: (n: number) => n === 1 ? '1 unidad' : `${n} unidades`,
  reply: 'Para 4 años va la talla 4. El Vestido Limón vale $74.900 y quedan 6. ¿Es para salir o para regalar?', big: 'necesito 200 uniformes para un colegio', bigReply: 'Para esa cantidad te cotiza el equipo. ¿Les paso tu pedido?', person: 'Pasar a una persona',
  costH: 'Cuánto cuesta, sin letra pequeña',
  costP: 'Son cuatro cobros distintos y no todos son nuestros. Mueve los controles y mira quién cobra qué.',
  wayLabel: 'Tipo de chatbot', chats: 'Conversaciones al mes', where: 'Dónde responde', site: 'En mi página web', app: 'En WhatsApp',
  bill: 'Tu cuenta', payTo: 'Lo cobra',
  setup: ['Instalación', 'SD Tech Systems, una vez', 'Según tu negocio'], care: ['Mantenimiento', 'SD Tech Systems, cada mes', 'Según tu negocio'],
  aiLine: 'Uso de la IA', aiTo: { prepared: 'Nadie: no usa IA', meta: 'Meta, por lo que uses', custom: 'El proveedor de IA, por lo que uses' }, waLine: 'WhatsApp', waTo: 'Meta, por mensaje',
  none: 'US$0', included: 'Incluido en el uso de la IA', notUsed: 'No aplica en tu página', free: (n: string) => `US$0: son ${n} mensajes y los primeros 1.000 del mes no se cobran`, over: (n: string) => `${n} mensajes con cobro, después de los 1.000 gratuitos del mes`,
  between: (a: string, b: string) => `Entre US$${a} y US$${b} al mes`, chatsOut: (n: string) => `${n} conversaciones`,
  metaOnly: 'El asistente de Meta responde en WhatsApp, no en tu página.',
  assumeH: 'Cómo hicimos la cuenta',
  assume: ['Calculamos 8 respuestas por conversación. Es un aproximado, no una cotización.', 'IA a la medida: 2.500 tokens leídos y 150 escritos por respuesta. El valor bajo es de un modelo económico (US$0,10 y US$0,50 por millón de tokens) y el alto, de uno avanzado (US$2 y US$10).', 'Asistente de Meta: entre 4 y 5 centavos de dólar por mensaje, según el estimado de Meta. Es la tarifa publicada para la plataforma de WhatsApp; Meta no publica un precio aparte para la aplicación WhatsApp Business.', 'WhatsApp cobra las respuestas del chatbot desde octubre de 2026, con 1.000 gratuitas al mes por número. La tarifa de Colombia sube el 1 de enero de 2027, así que la confirmamos contigo al cotizar.'],
  sourcesH: 'Tarifas revisadas el', srcWa: 'Tarifas de WhatsApp y Meta', srcAi: 'Tarifas de un proveedor de IA',
  needH: 'Qué necesitamos de ti',
  need: [['Horarios y sedes', 'También festivos y zonas de domicilio.'], ['Precios y productos', 'Una lista, un catálogo o tu página actual sirven.'], ['Políticas', 'Envíos, cambios, garantías, pagos y reservas.'], ['Preguntas repetidas', 'Las que más respondes en un día. Puedes enviar pantallazos sin datos personales.'], ['Quién atiende', 'La persona que recibe el chat cuando el bot no sabe.']],
  faqH: 'Preguntas frecuentes',
  faq: [
    ['¿Responde solo?', 'Sí, a cualquier hora, las preguntas para las que tiene información. Lo demás lo pasa a la persona que tú elijas.'],
    ['¿Puede equivocarse?', 'Sí. El de respuestas preparadas solo dice textos que tú aprobaste, pero puede entender mal una pregunta. El que usa IA entiende mejor, aunque a veces puede decir algo incorrecto. Por eso le ponemos límites, lo probamos antes de publicarlo y lo revisamos en el mantenimiento.'],
    ['¿Qué pasa si no sabe?', 'Lo dice, muestra en qué sí puede ayudar y ofrece hablar con una persona. No inventa un precio para salir del paso.'],
    ['¿Tengo que pagar IA?', 'No siempre. Las respuestas preparadas no usan IA. Las otras dos opciones sí, y ese consumo depende de cuántas personas te escriban.'],
    ['¿Qué incluye el mantenimiento?', 'Actualizar precios, horarios y políticas, revisar las preguntas que no entendió, sumar respuestas y comprobar que todo siga funcionando.'],
    ['¿Qué pasa si dejo de pagar el mantenimiento?', 'Los textos y las cuentas siguen siendo tuyos. El bot se queda con la última información que tenía y nadie la corrige. Si usa IA o WhatsApp, funciona mientras esas cuentas estén al día.'],
    ['¿Sirve en WhatsApp, Instagram y mi página?', 'En tu página y en WhatsApp, sí. En Instagram y Messenger depende de tu cuenta y de lo que Meta permita, así que lo revisamos antes de cotizar.'],
    ['¿Conservo mi número de WhatsApp?', 'En la mayoría de los casos sí: Meta permite conectar el número que ya usas en WhatsApp Business y seguir escribiendo desde el celular. Antes de empezar revisamos si tu número cumple los requisitos.'],
    ['¿Quién ve las conversaciones?', 'Tú y las personas que autorices. Si el bot usa IA o WhatsApp, el proveedor también procesa los mensajes. Te lo explicamos antes, para que lo incluyas en tu política de datos.'],
    ['¿Los ejemplos de esta página usan IA?', 'No. Usan respuestas preparadas que funcionan dentro de tu navegador. Puedes probarlos cuantas veces quieras y lo que escribes no sale de tu equipo.'],
  ],
  endH: '¿Qué te preguntan todos los días?', endP: 'Cuéntanos y te decimos cuál de las tres opciones te conviene, aunque sea la más sencilla.',
};
type Copy = typeof es;
const en: Copy = {
  title: 'Chatbots for businesses | SD Tech Systems',
  description: 'Chatbots for your website or WhatsApp: with prepared answers, with Meta’s assistant or with custom AI. Try 13 examples and see what each one costs.',
  h1: 'A chatbot that talks like your business',
  lead: 'It answers prices, opening hours and questions at any time, and hands the chat to a person when one is needed.',
  try: 'Try it', wa: 'Message us on WhatsApp', waMessage: 'Hi Juan, I saw the chatbots in your portfolio and I’d like one for my business.',
  heroTabs: 'Business in the conversation', pause: 'Pause the conversation', play: 'Resume the conversation', phone: n => `Sample conversation with ${n}`, spanish: 'The samples speak Spanish. Yours can speak English.',
  tryH: 'Write to any of these 13 businesses',
  tryP: 'Each bot knows the prices, hours and policies of its sample website. They use prepared answers, without AI, and nothing you write is sent. They speak Spanish, so the suggested questions include a translation.',
  pick: 'Choose a business', ideas: 'You can ask', see: n => `See it on the ${n} website`, loading: 'Opening the chat…', failed: 'The chat could not open. Check your connection and choose the business again.',
  noScript: 'To try the chats, turn on JavaScript in your browser.',
  orderH: 'This is the message the business would get', orderP: 'In a real chatbot, this button opens the WhatsApp of the business with the message ready. This is a sample: nothing is sent.', orderClose: 'Back to the chat',
  waysH: 'Three ways to have yours',
  waysP: 'Ask all three the same question. These are sample answers we wrote to compare them, for a children’s clothing store.',
  questions: ['Do you have the Limón dress in size 4?', 'Where is my order?', 'My niece’s birthday is on Saturday and she loves unicorns'],
  ways: [
    { id: 'prepared', name: 'Prepared answers', for: 'Clear questions that come up every day.', facts: [['How it talks', 'With texts we write and you review before publishing.'], ['AI use', 'None, so there is no usage charge.'], ['Its limit', 'If it has no answer for a question, it says so and offers a person.'], ['Maintenance', 'Yes: updating facts and adding new questions.']],
      answers: ['The Limón dress is $74,900 COP. There are 6 left in size 4.', 'I can’t see orders from here. I’ll hand you to someone on the team to check it.', 'Lovely! We have clothes and toys for gifts. How old is she turning?'] },
    { id: 'meta', name: 'Meta’s assistant, set up for you', for: 'Businesses that sell on WhatsApp and want to start soon.', facts: [['How it talks', 'Naturally, with the information about your business we load.'], ['AI use', 'Charged by Meta, by usage.'], ['Its limit', 'It works with the options Meta allows and where it is available. As it uses AI, it can make mistakes.'], ['Maintenance', 'Yes: reviewing conversations and correcting its answers.']],
      answers: ['Hi! Yes, we have the Limón dress in size 4 and it’s $74,900 COP. Shall I help you order it?', 'Of course. Give me your order number and I’ll ask the team to tell you how it’s going.', 'Happy birthday to her! We don’t have unicorns, but the Benito bear makes a great gift. How old is she turning?'] },
    { id: 'custom', name: 'Custom AI', for: 'Those who need it to check stock, appointments or orders.', facts: [['How it talks', 'Naturally, with your rules and connected to your systems.'], ['AI use', 'Paid to the AI provider, by usage.'], ['Its limit', 'It takes longer and depends on what your systems let it check. As it uses AI, it can make mistakes.'], ['Maintenance', 'Yes: also watching usage and connections.']],
      answers: ['Yes, there are 6 left in size 4, at $74,900 COP. Shall I hold one while you pay?', 'Order 1042 left yesterday and arrives in Cali tomorrow. Shall I tell you when it’s out for delivery?', 'We don’t have unicorns. The Benito bear and the Estrellas pyjamas work well as gifts, and if you order today it arrives before Saturday. How old is she turning?'] },
  ],
  howH: 'What happens when someone writes',
  steps: [
    { h: 'The customer writes the way they talk', p: 'With abbreviations, typos and sometimes without saying what they want.' },
    { h: 'The assistant works out what they need', p: 'It recognises ages, sizes, budgets and products. If something is missing, it asks.' },
    { h: 'It looks in your business information', p: 'Prices, stock, hours and policies come from what you give us. What isn’t there, it doesn’t make up.' },
    { h: 'It answers, or hands you the chat', p: 'When a person is needed, you get a summary of what the customer asked for.' },
  ],
  message: ['got anything 4 a', 'girl', 'who’s', '4', '?'], girl: 'girls’ clothes', size: 'size 4', left: n => `${n} left`,
  reply: 'At 4 years old she wears size 4. The Limón dress is $74,900 COP and there are 6 left. Is it to go out or for a gift?', big: 'i need 200 uniforms for a school', bigReply: 'The team quotes that quantity. Shall I pass them your request?', person: 'Hand over to a person',
  costH: 'What it costs, with no small print',
  costP: 'There are four different charges and not all of them are ours. Move the controls and see who charges what.',
  wayLabel: 'Type of chatbot', chats: 'Conversations a month', where: 'Where it answers', site: 'On my website', app: 'On WhatsApp',
  bill: 'Your bill', payTo: 'Charged by',
  setup: ['Setup', 'SD Tech Systems, once', 'Depends on your business'], care: ['Maintenance', 'SD Tech Systems, every month', 'Depends on your business'],
  aiLine: 'AI use', aiTo: { prepared: 'Nobody: it uses no AI', meta: 'Meta, for what you use', custom: 'The AI provider, for what you use' }, waLine: 'WhatsApp', waTo: 'Meta, per message',
  none: 'US$0', included: 'Included in the AI use', notUsed: 'Not needed on your website', free: n => `US$0: that is ${n} messages, and the first 1,000 of the month are free`, over: n => `${n} charged messages, after the 1,000 free ones of the month`,
  between: (a, b) => `Between US$${a} and US$${b} a month`, chatsOut: n => `${n} conversations`,
  metaOnly: 'Meta’s assistant answers on WhatsApp, not on your website.',
  assumeH: 'How we worked it out',
  assume: ['We count 8 answers per conversation. It is an estimate, not a quote.', 'Custom AI: 2,500 tokens read and 150 written per answer. The low value is an economical model (US$0.10 and US$0.50 per million tokens) and the high one an advanced model (US$2 and US$10).', 'Meta’s assistant: 4 to 5 US cents per message, by Meta’s own estimate. This is the published price for the WhatsApp platform; Meta gives no separate price for the WhatsApp Business app.', 'WhatsApp has charged for chatbot answers since October 2026, with 1,000 free a month for each number. The rate for Colombia goes up on 1 January 2027, so we confirm it with you when we quote.'],
  sourcesH: 'Prices checked on', srcWa: 'WhatsApp and Meta prices', srcAi: 'Prices of an AI provider',
  needH: 'What we need from you',
  need: [['Hours and locations', 'Public holidays and delivery areas too.'], ['Prices and products', 'A list, a catalogue or your current website will do.'], ['Policies', 'Shipping, returns, warranties, payments and bookings.'], ['Repeated questions', 'The ones you answer most in a day. Screenshots work, without personal details.'], ['Who takes over', 'The person who gets the chat when the bot doesn’t know.']],
  faqH: 'Frequently asked questions',
  faq: [
    ['Does it answer on its own?', 'Yes, at any time, the questions it has information for. The rest goes to the person you choose.'],
    ['Can it make mistakes?', 'Yes. The one with prepared answers only says texts you approved, but it can misread a question. The one with AI understands better, although it can sometimes say something incorrect. That is why we set limits, test it before publishing and review it during maintenance.'],
    ['What if it doesn’t know?', 'It says so, shows what it can help with and offers a person. It doesn’t make up a price to get by.'],
    ['Do I have to pay for AI?', 'Not always. Prepared answers use no AI. The other two options do, and that usage depends on how many people write to you.'],
    ['What does maintenance include?', 'Updating prices, hours and policies, reviewing the questions it didn’t understand, adding answers and checking that everything keeps working.'],
    ['What happens if I stop paying for maintenance?', 'The texts and the accounts are still yours. The bot stays with the last information it had and nobody corrects it. If it uses AI or WhatsApp, it works for as long as those accounts are paid.'],
    ['Does it work on WhatsApp, Instagram and my website?', 'On your website and WhatsApp, yes. On Instagram and Messenger it depends on your account and on what Meta allows, so we check before quoting.'],
    ['Do I keep my WhatsApp number?', 'In most cases, yes: Meta lets you connect the number you already use in WhatsApp Business and keep writing from your phone. Before starting we check that your number meets the requirements.'],
    ['Who sees the conversations?', 'You and the people you authorise. If the bot uses AI or WhatsApp, the provider also processes the messages. We explain it beforehand so you can add it to your privacy policy.'],
    ['Do the examples on this page use AI?', 'No. They use prepared answers that work inside your browser. You can try them as often as you like, and what you write doesn’t leave your device.'],
  ],
  endH: 'What do people ask you every day?', endP: 'Tell us and we’ll say which of the three options suits you, even if it’s the simplest one.',
};
export const chatbotsCopy: Record<Locale, Copy> = { es, en };
