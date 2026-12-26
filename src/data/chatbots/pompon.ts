// What the Pompón chatbot knows. It reads the published store and its stock on every message, so
// a price, a product or a size changed in the panel is what the bot answers.
import type { Read, Topic } from '../../scripts/chatbot/engine';
import { words } from '../../scripts/chatbot/text';
import { cop } from '../../scripts/sample-db';
import { COUPON, finalPrice, FREE_FROM, HOME, pageSlug, SHIPPING, type Content, type Product } from '../samples/pompon';
import { business, list, PERSON } from './comun';

export type Store = { content: Content; units: (product: string, size: string) => number; /** Address of a photo by its id, empty if it has none. */ photo: (id: string) => string };
const SENT = '¿Cuánto cuesta el envío?', SIZE = '¿Qué talla le sirve?', CHANGE = '¿Y si no le queda?', SEE = '¿Qué venden?', PAY = '¿Cómo puedo pagar?', OFFERS = '¿Qué hay en oferta?', GIFT = 'Busco un regalo';
/** Words people use for the sample products; new ones are found by their name. */
const names: Record<string, string[]> = {
  'vestido-limon': ['vestid*', 'falda', 'vestido', 'vestido limon|margarita|amarillo', 'margarita'], 'overol-osito': ['overol*', 'pantalon', 'overol', 'overol osito|jean', 'jean', 'braga|enterizo', 'jardinera'],
  'body-nube': ['bodi|bodis|bodys', 'body', 'body nube', 'mameluco|bodie', 'ropa recien nacido', 'recien nacido'], 'pijama-estrellas': ['pijam*', 'estrella', 'pijama', 'pijama estrella', 'piyama', 'dormir'],
  'camiseta-rayas': ['para frio|fresco', 'camiset*', 'camiseta', 'camiseta rayas|manga', 'rayas', 'camisa|buzo|blusa', 'manga larga'], 'tenis-mini': ['correa|velcro|cordon*|amarrar', 'zapatos|zapatillas|sandalias', 'tenis', 'tenis', 'tenis mini', 'zapato*', 'zapatilla', 'calzado'],
  'gorro-pompon': ['gorr*', 'gorro', 'gorro pompon|tejido|lana', 'gorra'], 'oso-peluche': ['osito peluche|bufanda', 'bufanda', 'juguet*', 'oso', 'peluche', 'oso peluche|benito', 'peluche oso', 'juguete|muneco', 'benito'],
};
const follow = ['cuanto', 'precio', 'vale', 'valen', 'cuesta', 'valor', 'talla', 'quedan', 'disponible', 'agotado', 'unidades', 'tiene', 'tienen', 'oferta', 'numero', 'tamano', 'color*', 'material'];

/** Age in months, height in cm and budget found in the message. "una niña de 4" counts as years. */
export function child(read: Read) {
  const w = read.words, num = (i: number) => (/^\d{1,3}$/.test(w[i] ?? '') ? Number(w[i]) : NaN);
  let months: number | undefined, height: number | undefined, budget: number | undefined;
  w.forEach((x, i) => {
    const n = num(i);
    if (/^\d{4,6}$/.test(x) && Number(x) >= 5000) budget = Number(x);
    if (Number.isNaN(n)) return;
    if (/^mes(es)?$/.test(w[i + 1] ?? '')) months ??= n;
    else if (/^an(os?|itos)$/.test(w[i + 1] ?? '')) months ??= n * 12;
    else if (n >= 45 && n <= 140 && (w[i + 1] === 'cm' || /^centimetros?$/.test(w[i + 1] ?? '') || read.has('mide*|estatura|altura'))) height ??= n;
    else if (n >= 1 && n <= 12 && w[i - 1] === 'de' && /^(nin[oa]|bebe|hij[oa]|sobrin[oa]|niet[oa]|chiquit[oa]|princesa)s?$/.test(w[i - 2] ?? '')) months ??= n * 12;
  });
  if (months === undefined && read.has('recien nacido', 'recien nacida', 'neonato')) months = 0;
  return { months, height, budget };
}

export function pompon({ content, units, photo }: Store) {
  const products = content.products.filter(p => p.visible), left = (p: Product) => p.sizes.filter(s => units(p.id, s.id) > 0);
  const single = (p: Product) => p.sizes.length === 1 && /^[úu]nica$/i.test(p.sizes[0].name);
  const cost = (p: Product) => p.sale !== null && p.sale < p.price ? `${cop(p.sale)} (antes ${cop(p.price)})` : cop(finalPrice(p));
  const row = (p: Product) => `• ${p.name}: ${cost(p)}${left(p).length ? '' : ' · agotado'}`;
  const ask = (p: Product) => `¿Cuánto vale ${p.name}?`;
  const shop = { label: 'Ver la tienda', href: '?', page: HOME }, order = (p: Product, size = '') => `Hola, Pompón. Me interesa: ${p.name}${size && !single(p) ? `, talla ${size}` : ''}.`;
  const blocks = content.pages.filter(p => p.visible).flatMap(p => p.blocks.filter(b => b.visible).map(b => ({ ...b, page: p })));
  const pageLink = (id: string, label: string) => { const p = blocks.find(b => b.id === id)?.page; return p && { label, href: p.id === HOME ? '?' : `?pagina=${encodeURIComponent(pageSlug(content, p))}`, page: p.id }; };
  /** Answer written in the store's own questions, or none if the owner took it out. */
  const faq = (re: RegExp) => blocks.filter(b => b.type === 'preguntas').flatMap(b => b.items).find(i => re.test(i.a))?.b;
  /** Rows of the size table: name, months and height covered. */
  const table = blocks.filter(b => b.type === 'tabla').flatMap(b => b.items.slice(1)).map(i => {
    const age = i.b.match(/\d+/g)?.map(Number) ?? [], tall = i.c.match(/\d+/g)?.map(Number) ?? [], unit = /mes/i.test(i.b) ? 1 : 12;
    return { size: i.a, age: i.b, tall: i.c, from: (age[0] ?? NaN) * unit, to: (age.at(-1) ?? NaN) * unit, max: tall.at(-1) ?? NaN };
  });
  /** Size for an age or a height. Between two sizes, the larger one, as the store advises. */
  const sizeFor = ({ months, height }: { months?: number; height?: number }) =>
    height !== undefined ? table.find(t => height <= t.max) : months === undefined ? undefined : table.find(t => t.to > 0 && (t.to < 12 || t.from < 12 ? months < t.to || (months === t.to && t.to === 12) : months <= t.to));
  const wearing = (size: string) => products.filter(p => p.sizes.some(s => s.name === size && units(p.id, s.id) > 0));
  const sizeAsked = (read: Read, p: Product) => {
    const i = read.words.findIndex(w => /^(tallas?|numero)$/.test(w)), said = i >= 0 ? read.words.slice(i + 1).find(w => /^\d+$/.test(w)) : undefined;
    const bare = said ?? read.words.find(w => /^\d{1,2}$/.test(w) && p.sizes.some(s => s.name === w));
    return p.sizes.find(s => s.name === bare) ?? (said ? { id: '', name: said } : undefined);
  };

  const called = (p: Product) => { const own = words(p.name).filter(w => w.length > 2); return [...new Set([own.join(' '), own[0] ?? p.name.toLowerCase(), ...(names[p.id] ?? [])])].filter(Boolean); };
  const named = (read: Read) => read.has(...products.flatMap(called));

  const tellProduct = (p: Product) => (read: Read) => {
    const want = sizeFor(child(read)), size = sizeAsked(read, p) ?? (want && p.sizes.some(s => s.name === want.size) ? p.sizes.find(s => s.name === want.size) : undefined), on = left(p);
    const intro = `${p.name} vale ${cost(p)}.${p.text ? ` ${p.text}` : ''}`;
    const all = single(p) ? (on.length ? 'Hay unidades disponibles.' : 'En este momento está agotado.') : on.length ? `Hay en ${on.length > 1 ? 'tallas' : 'talla'} ${list(on.map(s => s.name))}.` : 'En este momento está agotado en todas las tallas.';
    let stock = all;
    if (size && !single(p)) {
      const n = size.id ? units(p.id, size.id) : 0;
      stock = !size.id ? `No viene en talla ${size.name}. ${all}` : n > 0 ? `En talla ${size.name} ${n === 1 ? 'queda 1 unidad' : `quedan ${n} unidades`}.` : `La talla ${size.name} está agotada. ${on.length ? all : ''}`.trim();
    }
    return { text: `${intro} ${stock}`, options: single(p) ? [SENT, PAY] : [SIZE, SENT, CHANGE], link: shop, person: order(p, size?.name), photo: photo(p.photo) ? { src: photo(p.photo), alt: p.name } : undefined };
  };
  const show = (rows: Product[], intro: string, more: string[]) => ({ text: `${intro}\n${rows.slice(0, 6).map(row).join('\n')}`, options: more, link: shop });

  const topics: Topic[] = [
    ...products.map((p): Topic => ({ id: 'producto', key: p.id, ask: ask(p), follow, when: called(p), say: tellProduct(p) })),
    { id: 'producto', key: 'para', ask: '¿Qué hay para 4 años?', when: [], also: read => {
      const c = child(read), kid = read.has('nino', 'nina', 'bebe', 'hijo', 'hija', 'sobrino', 'sobrina', 'nieto', 'nieta', 'recien nacido');
      return read.has('mide*', 'que talla', 'cual talla') ? 0 : c.budget !== undefined && !read.has('regal*') ? 1.6 : c.months !== undefined && !named(read) && (kid || read.has('para', 'algo', 'ropa', 'hay')) ? 2.2 : 0;
    }, say: read => {
      const c = child(read), size = sizeFor(c);
      let rows = size ? [...wearing(size.size), ...products.filter(p => single(p) && left(p).length)] : products.filter(p => left(p).length);
      if (c.budget !== undefined) rows = rows.filter(p => finalPrice(p) <= c.budget!).sort((a, b) => finalPrice(b) - finalPrice(a));
      if (c.months !== undefined && !size) return { text: 'Nuestras tallas van de 0 meses a 8 años, así que para esa edad no tengo ropa.', options: [SEE, GIFT] };
      if (!rows.length) return { text: `No veo nada disponible${c.budget !== undefined ? ` por ${cop(c.budget)} o menos` : ' en esa talla'}.`, options: [OFFERS, SEE] };
      return show(rows, `${size ? `Para esa edad va la talla ${size.size}. ` : ''}Esto es lo que hay disponible${c.budget !== undefined ? ` por ${cop(c.budget)} o menos` : ''}:`, [SIZE, SENT]);
    } },
    { id: 'regalo', weight: 1.2, ask: GIFT, when: ['regalo|regalar recien nacido', 'regalo|regalar para', 'cumple*', 'baby', 'obsequi*', 'nacimiento', 'padrino|madrina|ahijad*', 'navidad|aguinaldo', 'que le doy|dar|llevo', 'regalo|regalar|regalito', 'regalo|regalar baby|shower|cumpleanos|bebe|nino', 'baby shower', 'detalle'], say: read => {
      const c = child(read), rows = products.filter(p => left(p).length && (single(p) || p.cat === 'Bebé') && finalPrice(p) <= (c.budget ?? Infinity));
      return rows.length ? show(rows, 'Para regalar sin complicarte con la talla:', [SENT, CHANGE]) : { text: 'No veo un regalo disponible con ese presupuesto.', options: [OFFERS, SEE] };
    } },
    { id: 'catalogo', ask: SEE, when: ['que mas venden|tienen|hay|ofrecen', 'aparte ropa', 'que cosas', 'mostrar|muestra*|ver productos|ropa|modelos|disenos', 'modelos', 'disenos', 'referencias', 'que tipo ropa', 'novedades', 'inventario', 'que venden|tienen|hay|ofrecen|manejan', 'catalogo', 'productos', 'ropa', 'prendas', 'accesorio*', 'coleccion', 'ver tienda', 'lista precios', 'precios'], say: () => products.length ? show(products, 'Esto es lo que hay en la tienda:', [OFFERS, SIZE, SENT]) : { text: 'En este momento la tienda no tiene productos publicados.', options: [PERSON] } },
    { id: 'fuera-de-talla', weight: 1.3, ask: '¿Tienen ropa para adultos?', when: ['para mi esposo|esposa|novio|novia', 'adolescente|juvenil', 'ropa grandes', 'adulto*', 'ropa adulto|mujer|hombre|dama|caballero', 'para adulto|mujer|hombre|mama|papa', 'talla adulto|xl'], say: () => ({ text: 'Solo tenemos ropa infantil, de 0 meses a 8 años.', options: [SEE, GIFT] }) },
    { id: 'envio', weight: 1.1, ask: SENT, follow: ['cuanto', 'precio', 'vale', 'cuesta', 'valor', 'gratis'], when: ['transportadora', 'empresa envi*|mand*', 'envi*|mand*|despach*|llega*|llev* barranquilla|cartagena|cucuta|bucaramanga|pereira|manizales|armenia|ibague|neiva|pasto|popayan|villavicencio|monteria|sincelejo|valledupar|marta|tunja|medellin|cali|antioquia|valle|costa|bogota|soacha|chia', 'cuanto mandar*|enviar*|despachar*', 'hacen|tienen domicilio*|envio*|entrega*', 'manda* a|ciudad', 'hacen llegar', 'llega a|hasta', 'gratis envi*', 'servientrega|coordinadora|interrapidisimo', 'pueblo|municipio|departamento', 'fuera bogota', 'otra ciudad', 'gastos envi*', 'envi* pais|exterior', 'recoger', 'envi*', 'envi* cuanto|gratis|cuesta|vale|precio|hacen|cobran', 'domicilio', 'domicilio cuanto|cobran|vale|hacen', 'mandan a|hasta', 'mand* bogota|cali|medellin|barranquilla', 'despach*', 'flete', 'llegan a|hasta', 'todo pais', 'contra pais'],
      say: () => ({ text: `El envío cuesta ${cop(SHIPPING)} a todo el país y es gratis en compras desde ${cop(FREE_FROM)}.`, options: ['¿Cuánto se demora?', PAY], link: pageLink('b-preguntas', 'Ver envíos y cambios') }) },
    { id: 'demora', weight: 1.1, ask: '¿Cuánto se demora?', when: ['alcanz* llegar|llega*', 'llegar para|antes|sabado|lunes|viernes|domingo|navidad', 'urgente', 'llega*|recib*|entreg* antes|hoy|manana|navidad|diciembre|semana|dia|fecha', 'cuanto espera*', 'para cuando', 'cuanto llega|llegar|llegando|entregan', 'cuando entregan|entrega|llegaria|recibo', 'dias tarda*|demor*|llegar|habiles', 'tard* llegar|llega|entrega*', 'tiempo llega*', 'rapido llega*', 'llega manana|hoy', 'demor*', 'demor* cuanto|envi*|despach*', 'cuanto demor* envi*|despach*|pedido', 'cuanto tiempo llega|entrega|envi*', 'cuando llega', 'cuanto tarda', 'dias llega|entrega', 'tiempo entrega'],
      say: () => ({ text: 'El tiempo de entrega depende de tu ciudad y no lo tengo confirmado, así que prefiero no prometerte una fecha. El equipo te lo dice antes de pagar.', options: [SENT, PERSON], person: 'Hola, Pompón. ¿Cuánto se demora un envío a mi ciudad?\nCiudad: ' }) },
    { id: 'cambios', weight: 1.2, ask: CHANGE, when: ['equivoc* talla|color|prenda', 'tiempo|plazo|dias cambi*|devol*', 'cambi* color|prenda|producto', 'no era|es talla', 'salio|salieron|vino malo|danado|roto|defecto*', 'pequeno|grande quedo|queda|salio', 'devolver', 'devolucion', 'quiero|puedo|como|puede cambiar|devolver|devolverlo', 'queda|quedo|quede|quedara mal|grande|pequeno|corto|largo|ancho|apretado|ajustado|flojo|chico', 'talla equivocada|errada|incorrecta', 'no gusta|gusto', 'plazo', 'salio malo|danado|roto', 'otra talla', 'cambi*', 'cambi* talla|puedo|no', 'devol*|devuelv*', 'politica cambio*|devol*', 'no queda|quedo|sirve|sirvio', 'quedo|queda grande|pequeno|chiquito|apretado', 'garantia', 'reembolso'], say: () => {
      const text = faq(/queda|cambi|devol/i);
      return { text: text ?? 'Las condiciones de cambio no están publicadas en este momento. El equipo te las confirma.', options: [SIZE, SENT], link: pageLink('b-preguntas', 'Ver envíos y cambios'), person: 'Hola, Pompón. Quiero cambiar una prenda.\nPedido: \nTalla que necesito: ' };
    } },
    { id: 'pagos', weight: 1.2, ask: PAY, when: ['datafono', 'cuanto pago envio', 'tarjeta|con|reciben visa|mastercard|debito|credito', 'consign*', 'cuenta bancaria', 'plata llega|llegue', 'pagarlo|pagarla|pagarles', 'cobran llega|entrega', 'paypal|efecty|sistecredito', 'separar|apartar|plan separe', 'pag*', 'pag* como|puedo|puede|con|medios|formas', 'nequi|daviplata|bancolombia|pse', 'acept*|recib* nequi|daviplata|tarjeta|efectivo', 'tarjeta', 'transferencia', 'contraentrega', 'contra entrega', 'pag* contraentrega|entrega|llegue|casa|recib*', 'efectivo', 'cuotas|addi|credito'],
      say: read => ({ text: `${faq(/pagar|pago/i) ?? 'Con tarjeta, por transferencia o contra entrega.'}${read.has('nequi|daviplata|bancolombia|pse') ? ' La cuenta para transferir te la confirma el equipo.' : ''}`, options: [SENT, '¿Cómo compro?'], link: pageLink('b-preguntas', 'Ver envíos y cambios') }) },
    { id: 'descuento', weight: 1.2, ask: OFFERS, when: ['descuent*', 'usar|uso|pongo|aplicar|aplico|meto cupon|codigo|descuento', 'hola10', 'rebaj*', 'mas barato', 'mayor|mayorista|docena', 'black friday', 'liquidacion|saldos', 'economic*', 'bono|beneficio', 'descuento', 'oferta', 'promo*', 'cupon', 'cupon hay|tienen|codigo', 'descuento hay|tienen|algun', 'que hay|tienen oferta|promo*|descuento', 'rebaja*', 'codigo', 'primera compra'], say: () => {
      const rows = products.filter(p => p.sale !== null && p.sale < p.price);
      return { text: `${rows.length ? `En oferta:\n${rows.map(row).join('\n')}\n` : 'Ahora no hay productos en oferta. '}Con el cupón ${COUPON} tienes 10 % de descuento en tu compra.`, options: [SEE, SENT], link: shop };
    } },
    { id: 'tallas', ask: SIZE, when: ['diferencia talla', 'entre talla', 'no se talla', 'entre 2 tallas', 'metro', 'talla usaria|quedaria|seria|necesito', 'que numero|talla', 'guia talla*', 'cual talla', 'talla recomiend*|escojo|elijo|pido|corresponde|toca', 'centimetros', 'tallaje|tallan', 'horma', 'medir*', 'talla pequen*|grande', 'talla que|cual*|como|usa|sirve|es', 'que talla usa|sirve|es|compro', 'mide*', 'mide* talla', 'tabla talla*', 'medidas', 'como medir', 'estatura'], also: read => {
      const c = child(read); return (c.height !== undefined ? 1.5 : c.months !== undefined && read.has('talla|mide*') ? .5 : 0) + (read.has('talla') && !named(read) ? .8 : 0);
    }, say: read => {
      const c = child(read), size = sizeFor(c);
      if (!table.length) return { text: 'La tabla de tallas no está publicada en este momento. Una persona del equipo te ayuda.', options: [PERSON] };
      if (size) return { text: `Le sirve la talla ${size.size} (${size.age}, ${low(size.tall)}).${c.height === undefined ? ' Si me dices cuánto mide, te confirmo mejor.' : ''} Si está entre dos tallas, elige la grande.`, options: [`¿Qué hay en talla ${size.size}?`, CHANGE], link: shop };
      if (c.height !== undefined || c.months !== undefined) return { text: 'Esa medida se sale de nuestras tallas, que van de 0 meses a 8 años.', options: [SEE, PERSON] };
      return { text: `Dime la edad o la estatura, por ejemplo «mide 100 cm». Estas son las tallas:\n${table.map(t => `• ${t.size}: ${t.age}, ${low(t.tall)}`).join('\n')}`, options: ['Tiene 4 años, ¿qué talla usa?', 'Mide 100 cm, ¿qué talla le sirve?'] };
    } },
    { id: 'por-talla', ask: '¿Qué hay en talla 4?', when: [], also: read => (read.has('talla') && !named(read) && !read.has('usa|sirve|mide*|cual*|medir|diferencia|entre') && (/\btallas? \d+/.test(read.words.join(' ')) || read.has('que hay|tienen')) ? 3 : 0), say: read => {
      const n = read.words.join(' ').match(/\btallas? (\d+(?: \d+)?)/)?.[1], size = n && [...new Set(products.flatMap(p => p.sizes.map(s => s.name)))].find(s => words(s).filter(w => w !== 'm').join(' ') === n), rows = size ? wearing(size) : [];
      if (!n) return { text: '¿En qué talla?', options: ['¿Qué hay en talla 4?', '¿Qué hay en talla 6?', SIZE] };
      return rows.length ? show(rows, `En talla ${size} hay:`, [SIZE, SENT]) : { text: `En talla ${n} no veo nada disponible.`, options: [SIZE, SEE] };
    } },
    { id: 'ubicacion', weight: 1.1, ask: '¿Dónde quedan?', when: ['son de donde', 'de donde son|es', 'almacen|local|sede|sucursal|tienda barranquilla|cartagena|cucuta|bucaramanga|pereira|manizales|armenia|ibague|neiva|pasto|medellin|cali|bogota', 'otras|cuantas tienda|sede|local', 'parte|zona|lugar ubicad*|quedan|estan|tienda', 'ir tienda', 'visitar*', 'punto venta|fisico', 'en que ciudad', 'almacen', 'medir ropa', 'probar*', 'direccion tienda', 'son bogota', 'abren|atienden domingo|sabado|hora', 'donde quedan|queda|estan|ubicados|es', 'ubicac*|ubicad*', 'direccion', 'tienda fisica', 'local|sede|showroom', 'barrio', 'en persona ver*', 'bogota', 'horario*|abiertos|abren'], say: () => ({
      text: `${/bogot/i.test(content.look.footer) ? 'Estamos en Bogotá, Colombia.' : 'La ubicación no está publicada en este momento.'} Las compras se hacen aquí, en la tienda en línea. Si quieres ver las prendas en persona, pregúntale al equipo.`, options: [SENT, SEE], person: 'Hola, Pompón. ¿Puedo ver la ropa en persona?' }) },
    { id: 'telas', weight: 1.3, ask: '¿De qué tela es la ropa?', when: ['lavar*|lavadora|secadora|planch*', 'que material|tela hecho|son|es', 'composicion', 'abriga*|calient*', 'pica|piel|sarpullido|picazon', 'tejido hecho|hecha|tipo', 'encoge*', 'destin*', 'lana', 'poliester', 'piel sensible|delicada', 'hecha|hecho|hechas|hechos de|que', 'organico', 'transpira*', 'resisten*', 'plancha*', 'se dana|despinta|estira', 'tela*', 'algodon', 'tela* algodon|que|es', 'material*', 'alergi*', 'sintetic*', 'pica', 'suave', 'lavar|lavadora|lavado', 'calidad'], say: () => {
      const b = blocks.find(x => x.id === 'b-telas');
      return { text: `${b?.text ?? 'El detalle de las telas no está publicado en este momento.'} Si tu peque tiene alergias, confirma la composición exacta con el equipo antes de comprar.`, options: [SIZE, PERSON], person: 'Hola, Pompón. Quiero confirmar la composición exacta de una prenda: ', link: pageLink('b-telas', 'Conocer la tienda') };
    } },
    { id: 'comprar', ask: '¿Cómo compro?', when: ['tienda virtual|online|linea', 'pasos', 'como funciona', 'hacer|hago|realizar pedido|compra|orden', 'llevarme|llevarmelo|llevarmela', 'encargar', 'anadir|agregar carrito', 'proceso compra', 'como pido|adquiero|compro', 'como|quiero|puedo comprar|pedir|pedido', 'comprar', 'quiero comprarlo|comprarla', 'hacer pedido', 'carrito', 'pasos compr*', 'quiero llev*'], say: () => ({ text: 'Elige la talla en el producto, toca «Agregar» y abre el carrito. Ahí pones el cupón y los datos de entrega. En esta muestra el pago es simulado.', options: [SEE, PAY, SENT], link: shop }) },
    { id: 'pedido', weight: 1.3, ask: '¿Dónde está mi pedido?', when: ['llego otra|otro|equivocad*|incomplet*', 'no pedi', 'cobraron', 'trajeron|enviaron|mandaron otra|otro|mal', 'estado|numero pedido|compra|envio', 'ver mi pedido|compra', 'cuando llega pedido compre|pedi|pague', 'pedi llega*|nada', 'mi pedido|paquete|compra', 'pedido paso|perdio|atrasado', 'semana|dias pedi', 'nada llega', 'compre llega*|llegado', 'numero pedido', 'estado compra', 'seguir|consultar pedido', 'me llego mal|otro|otra|equivocado|equivocada|incompleto|danado', 'donde pedido', 'donde esta pedido|paquete|compra', 'pedido no llega|llego|llegado', 'no llega|llego|llegado', 'no ha llegado', 'ya pague', 'rastrear|guia|seguimiento', 'pedido problema|mal|equivocado|incompleto|danado', 'estado pedido', 'cancelar pedido'],
      say: () => ({ text: 'Yo no puedo ver los pedidos, pero el equipo sí. Te dejo el mensaje listo: solo agrega tu número de pedido.', options: [CHANGE], person: 'Hola, Pompón. Quiero saber de mi pedido.\nNúmero de pedido: ' }) },
    { id: 'precio', ask: '¿Cuánto vale?', weight: .5, bare: true, when: ['cuanto vale|cuesta|es|valen|cuestan|sale', 'precio', 'valor', 'cuanto'], say: () => ({ text: '¿El precio de qué prenda? Escríbeme el nombre o mira la lista.', options: [SEE, OFFERS] }) },
  ];
  return business({
    name: 'Pompón', topics, start: [SEE, SIZE, SENT], person: 'Hola, Pompón. Quiero hablar con una persona del equipo.',
    hello: '¡Hola! Soy el asistente de Pompón. Te ayudo con tallas, precios, envíos y cambios.',
    voice: { hi: '¡Hola! Qué alegría tenerte por aquí. ¿Qué buscas para tu peque?', thanks: '¡Con mucho cariño! Aquí estoy si necesitas algo más.', bye: '¡Chao! Un abrazo suave.' },
  });
}
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
