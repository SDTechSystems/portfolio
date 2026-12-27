// Ways of asking the same thing that work for any business. Each chatbot adds its own words to these.
/** What time do you open? */
export const hours = [
  'abren|atienden|trabajan|cierran diciembre|navidad|enero|puente|feriado|temprano|tarde', 'fin semana', 'abren|atienden|trabajan viernes|lunes|martes|miercoles|jueves|manana|hoy|festivos',
  'hasta que hora', 'hasta hora', 'desde que hora', 'dias atienden|abren|trabajan', 'estan atendiendo|abiertos|cerrados|funcionando', 'almuerzo hora', 'madrugada', 'a hora', 'horario*',
  'hora abr*|cierr*|cerr*|atiend*|atend*', 'abiert*', 'abiert* ahora|hora', 'atendiendo', 'atend* ahora|hora|domingo|sabado|festivo|lunes', 'abre*|abri*', 'cierr*|cerrad*|cerrar',
  'trabaj* domingo|sabado|festivo|lunes|hoy', 'domingo|festivo', 'atiend*|abren|abiertos mediodia|almuerzo', 'trabajan|atienden|abren diciembre|navidad|enero|puente|feriado|temprano|tarde',
  'estan abiertos|atendiendo|cerrados', 'sabado hora|atiend*|abr*|trabaj*', 'trabaj* sabado|domingo|festivo|hoy|noche', 'lunes|viernes hora|abr*|atiend*', 'festivos', 'abiert* ahora|hoy',
  'cierr*|cerr*', 'sabado|domingo|festivo', 'atiend*|atend* sabado|domingo|festivo|noche|hora|ahora', 'dias atiend*',
];
/** Where are you? */
export const place = [
  'cuantas sedes', 'sedes', 'cerca|mapa|waze|maps', 'punto|sucursal*', 'puedo ir', 'comer alla|ahi|local|sitio', 'donde quedan|queda|estan|ubicados|es|encuentro', 'ubicac*|ubicad*', 'direccion',
  'sede', 'como llego', 'local', 'queda|quedan cerca|lejos', 'direccion exacta|cual*', 'otra|otras sede*|ciudad*', 'mapa|waze|maps', 'barrio', 'son de donde', 'de donde son|es', 'visitar*',
  'punto venta|fisico', 'en que ciudad', 'donde quedan|queda|estan|ubicados|es', 'local|sede|showroom',
];
/** How can I pay? */
export const pay = [
  'cobran tarjeta', 'tarjeta|con|reciben visa|mastercard|debito|credito', 'qr|breb|llave', 'acept*|recib* bancolombia|transferencia|efectivo|dolares', 'cambio billete', 'propina', 'factura', 'pag*',
  'pag* como|con|puedo', 'efectivo', 'transferencia', 'nequi|daviplata|bancolombia', 'tarjeta', 'recib*|acept* tarjeta|nequi|efectivo|datafono', 'datafono', 'medios pago', 'formas pago', 'mensual*',
  'a plazos', 'inicial', 'facil* pag*', 'pagar mensual*|partes|poquitos|quincenal', 'addi|sistecredito', 'tarjeta|con|reciben visa|mastercard|debito', 'cuotas', 'pag* cuotas', 'financ*', 'credito',
  'pag* como|facilidades|formas|medios|puedo', 'facilidades', 'tarjeta|nequi|efectivo|transferencia',
];
/** Parking and access */
export const parking = [
  'ascensor', 'rampa', 'estacion*', 'donde|puedo parquear|dejar|estacionar', 'abuela|abuelo|mama|papa ruedas|caminar', 'parque*', 'silla ruedas', 'carro|moto dejar|parquear|guardar',
  'acceso', 'discapacidad|rampa|ascensor', 'accesib*',
];
/** I want an appointment */
export const book = [
  'no puedo ir|llegar|asistir cita', 'cancel*|reprogram*|aplaz* cita', 'para hoy|manana cita|atender*', 'quiero|necesito ir', 'agenda',
  'separar|apartar|pedir|sacar|programar|agendar cita|turno|consulta', 'atender* hoy|manana|lunes|martes|miercoles|jueves|viernes', 'cuando atender*|atienden|pueden|hay cita',
  'ir hoy|manana|lunes|martes|miercoles|jueves|viernes', 'campo|cupos', 'puedo ir', 'sin cita', 'cita', 'cita quiero|pedir|sacar|separar|para|agendar|tienen|hay|disponible', 'agend*', 'reserv*',
  'turno', 'cupo|espacio', 'cita disponib*', 'cupo|disponib*|espacio lunes|martes|miercoles|jueves|viernes|sabado|manana|hoy|tarde', 'cancelar|mover|cambiar|reprogramar cita',
];
/** How do I buy? */
export const buy = [
  'hacer|hago|realizar|tomar pedido|orden', 'encargar', 'para llevar', 'pido como', 'como pido', 'pidiendo|pidamos', 'quiero|quisiera|como|puedo|hago pedir|ordenar|pedido', 'hacer pedido', 'pedir',
  'ordenar', 'comprar', 'tienda virtual|online|linea', '=pasos', 'como funciona', 'hacer|hago|realizar pedido|compra|orden', 'llevarme|llevarmelo|llevarmela', 'anadir|agregar carrito',
  'proceso compra', 'como pido|adquiero|compro', 'como|quiero|puedo comprar|pedir|pedido', 'quiero comprarlo|comprarla', 'carrito', 'pasos compr*', 'quiero llev*',
];
/** Something went wrong with my order */
export const problem = [
  'pedi mandaron|llego|trajeron|vino|enviaron|trajo', 'llego sin|con', 'mandaron|trajeron|vino|llego con|sin', 'nada que llega', 'pedido tarde|demorado|retrasado', 'no era',
  'no trajeron|llego|mandaron|enviaron', 'falto|faltan|faltaba|faltaron', 'pedido llega*|llegado|demorando', 'hace pedi', 'pedi llega*|nada|hora*', 'cancelar pedido', 'cobraron|cobro mal|mas|doble',
  'mala experiencia|servicio', 'pedido frio|mal|incompleto|falta*|equivocado|problema|danado|demorado', 'pedido llego|llega|donde', 'llego mal|frio|incompleto|tarde', 'no llega|llego|llegado pedido',
  'problema pedido', 'reembolso', 'llego otra|otro|equivocad*|incomplet*', 'no pedi', 'cobraron', 'trajeron|enviaron|mandaron otra|otro|mal', 'estado|numero pedido|compra|envio',
  'ver mi pedido|compra', 'cuando llega pedido compre|pedi|pague', 'pedi llega*|nada', 'mi pedido|paquete|compra', 'pedido paso|perdio|atrasado', 'semana|dias pedi', 'nada llega',
  'compre llega*|llegado', 'numero pedido', 'estado compra', 'seguir|consultar pedido', 'me llego mal|otro|otra|equivocado|equivocada|incompleto|danado', 'donde pedido',
  'donde esta pedido|paquete|compra', 'pedido no llega|llego|llegado', 'no llega|llego|llegado', 'no ha llegado', 'ya pague', 'rastrear|guia|seguimiento',
  'pedido problema|mal|equivocado|incompleto|danado', 'estado pedido',
];
/** Any discounts? */
export const discount = [
  'descuent*', 'usar|uso|pongo|aplicar|aplico|meto cupon|codigo|descuento', 'rebaj*', 'mas barato', 'black friday', 'liquidacion|saldos', 'economic*', 'bono|beneficio', 'descuento', 'oferta',
  'promo*', 'cupon', 'cupon hay|tienen|codigo', 'descuento hay|tienen|algun', 'que hay|tienen oferta|promo*|descuento', 'rebaja*', 'codigo', 'primera compra', 'dia promo*|descuento|oferta',
  'hoy promo*|oferta|descuento|especial', 'especial*', 'estudiante*', 'mas barato|economic*', 'bono|cupones', 'barato',
];
