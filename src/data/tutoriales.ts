// AuditorTech tutorials shown at /auditortech/tutoriales/. One entry per video.
// The id is part of the public address (#id) and the app links to it: never change or reuse one.
// youtube is the 11-character id of the video. Leave it empty while the video is not published: the page shows the steps only.
// Steps name the buttons as the app shows them in each language.
import type { Locale } from './catalog';
type Text = Record<Locale, string>;
export type TutorialGroup = 'inicio' | 'vender' | 'plata' | 'productos' | 'negocio';
export interface Tutorial { id: string; group: TutorialGroup; youtube: string; seconds: number; title: Text; text: Text; words: Text; steps: Record<Locale, string[]> }

export const playlistUrl = 'https://www.youtube.com/playlist?list=PLBkJN7wESSqE';
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

export const groups: { id: TutorialGroup; name: Text }[] = [
  { id: 'inicio', name: { es: 'Empieza por aquí', en: 'Start here' } },
  { id: 'vender', name: { es: 'Vender y cobrar', en: 'Sell and get paid' } },
  { id: 'plata', name: { es: 'Tu plata', en: 'Your money' } },
  { id: 'productos', name: { es: 'Productos e inventario', en: 'Products and stock' } },
  { id: 'negocio', name: { es: 'Tu equipo y tus datos', en: 'Your team and your data' } },
];

export const tutorials: Tutorial[] = [
  {
    id: 'que-es-auditortech', group: 'inicio', youtube: 'w5RFRVY501Q', seconds: 94,
    title: { es: 'Conoce AuditorTech', en: 'Get to know AuditorTech' },
    text: { es: 'Un recorrido por la app: qué hace cada parte y dónde encontrarla.', en: 'A tour of the app: what each part does and where to find it.' },
    words: { es: 'recorrido resumen qué es para qué sirve menú inicio', en: 'tour overview what is it menu home' },
    steps: {
      es: ['En Inicio ves lo que vendiste, lo que te deben y lo que se está acabando.', 'En Productos está todo lo que vendes, con su precio y sus unidades.', 'En Caja cobras.', 'En Deudas están las cuentas de tus clientes.', 'En Menú está todo lo demás: gastos, inventario, citas, ofertas y Ajustes.', 'Si no encuentras algo, pregúntale al Asistente, en el Menú.'],
      en: ['Home shows what you sold, what people owe you and what is running low.', 'Products has everything you sell, with its price and units.', 'Cashier is where you get paid.', 'Debts has your customers’ accounts.', 'Menu has everything else: expenses, stock, appointments, offers and Settings.', 'If you cannot find something, ask the Assistant, in the Menu.'],
    },
  },
  {
    id: 'como-empezar', group: 'inicio', youtube: '22MVQM-KlQo', seconds: 244,
    title: { es: 'Cómo empezar', en: 'Getting started' },
    text: { es: 'De la app vacía a tu primera venta: tu tienda, tu primer producto, una venta y un gasto.', en: 'From an empty app to your first sale: your store, your first product, a sale and an expense.' },
    words: { es: 'primeros pasos configurar tienda logo primer producto primera venta', en: 'first steps set up store logo first product first sale' },
    steps: {
      es: ['En Menú, abre Ajustes y toca el nombre de tu tienda para poner tus datos y tu logo.', 'En Tipo de negocio, elige el tuyo.', 'En Productos, toca Agregar. Pon la foto, el nombre, el costo, el precio y cuántos tienes.', 'En Caja, toca el producto, abre el carrito y toca Cobrar.', 'Elige cómo te pagan y toca Confirmar transacción.', 'En Menú, abre Gastos para anotar lo que pagas.'],
      en: ['In Menu, open Settings and tap your store’s name to add your details and logo.', 'In Business type, choose yours.', 'In Products, tap Add. Enter the photo, name, cost, price and how many you have.', 'In Cashier, tap the product, open the cart and tap Pay.', 'Choose how they pay you and tap Confirm Transaction.', 'In Menu, open Expenses to write down what you pay.'],
    },
  },
  {
    id: 'vender', group: 'vender', youtube: 'JuNGbydgjsA', seconds: 59,
    title: { es: 'Vende y divide un pago', en: 'Sell and split a payment' },
    text: { es: 'Arma la venta, da el cambio exacto y recibe una parte en efectivo y otra por transferencia.', en: 'Build the sale, give the right change and take part in cash and part by transfer.' },
    words: { es: 'caja cobrar cambio vueltas efectivo transferencia qr dividir', en: 'cashier charge change cash transfer qr split' },
    steps: {
      es: ['En Caja, toca los productos y abre el carrito.', 'Con + agregas otra unidad. Con × quitas el producto.', 'Toca Cobrar y elige cómo te pagan.', 'Si es en efectivo, toca los billetes que te entregan: se suman y la app te dice el cambio.', 'Si pagan de dos formas, enciende Dividir el pago y escribe cuánto va con cada una. Resto pone lo que falta.', 'Toca Confirmar transacción.'],
      en: ['In Cashier, tap the products and open the cart.', 'Use + to add another unit and × to remove the product.', 'Tap Pay and choose how they pay you.', 'For cash, tap the bills they hand you: they add up and the app tells you the change.', 'If they pay in two ways, turn on Split the payment and enter how much goes with each. Rest fills in what is missing.', 'Tap Confirm Transaction.'],
    },
  },
  {
    id: 'recibo-whatsapp', group: 'vender', youtube: 'Cj_6BU-A4L4', seconds: 53,
    title: { es: 'Envía el recibo por WhatsApp', en: 'Send the receipt on WhatsApp' },
    text: { es: 'Compártelo al terminar la venta, búscalo otro día y ponle tu logo.', en: 'Share it when the sale ends, find it another day and add your logo.' },
    words: { es: 'factura comprobante compartir imagen logo nit redes', en: 'invoice share image logo tax id social' },
    steps: {
      es: ['Al confirmar la venta sale el recibo. Toca Compartir y elige WhatsApp.', 'Si te lo piden otro día, abre Historial de transacciones en el Menú.', 'Busca la venta, tócala y entra a Ver e imprimir recibo.', 'Para ponerle tu logo, tu NIT o tus redes, abre Ajustes del recibo en Ajustes.'],
      en: ['The receipt appears when you confirm the sale. Tap Share and choose WhatsApp.', 'If they ask for it another day, open Transaction History in the Menu.', 'Find the sale, tap it and open View & Print Receipt.', 'To add your logo, tax ID or social media, open Receipt Settings in Settings.'],
    },
  },
  {
    id: 'fiados', group: 'vender', youtube: 'oxoe-pJlkCw', seconds: 61,
    title: { es: 'Vende fiado y registra abonos', en: 'Sell on credit and record payments' },
    text: { es: 'Lleva la cuenta de cada cliente y mándale cuánto debe.', en: 'Keep each customer’s account and send them what they owe.' },
    words: { es: 'fiar deuda deudas crédito abono debe cuaderno estado de cuenta', en: 'credit debt debts owe payment statement' },
    steps: {
      es: ['Si no ves la opción Fiar, enciende Permitir deudas en Ajustes.', 'Al cobrar, elige el cliente y enciende Fiar (todo o una parte).', 'Escribe lo que paga ahora, o déjalo vacío si no paga nada.', 'Cuando te pague, abre Deudas, toca su nombre y luego Registrar abono.', 'Para mandarle su cuenta, toca Estado de cuenta y compártela.'],
      en: ['If you do not see the credit option, turn on Allow Debt in Settings.', 'When charging, choose the customer and turn on On credit (all or part).', 'Enter what they pay now, or leave it empty if they pay nothing.', 'When they pay you, open Debts, tap their name and then Record Payment.', 'To send them their account, tap Account statement and share it.'],
    },
  },
  {
    id: 'apartar', group: 'vender', youtube: 'HnPWLclFAAc', seconds: 50,
    title: { es: 'Aparta una venta y cóbrala después', en: 'Put a sale on hold and charge it later' },
    text: { es: 'Guarda la mercancía para un cliente sin que se la vendas a otro.', en: 'Keep the goods for a customer without selling them to someone else.' },
    words: { es: 'apartado separar reservar orden cuenta abierta mesa', en: 'hold reserve order open tab table' },
    steps: {
      es: ['Arma la venta en la Caja y abre el carrito.', 'Escribe el nombre del cliente y toca Apartar.', 'Esas unidades quedan apartadas: la Caja las descuenta de lo disponible.', 'Cuando vuelva, toca Órdenes en la Caja y luego Continuar.', 'Cobra como siempre, o agrega más productos.', 'Si ya no lo quiere, cancela la orden y todo vuelve a estar disponible.'],
      en: ['Build the sale in Cashier and open the cart.', 'Enter the customer’s name and tap Put on hold.', 'Those units are set aside: Cashier takes them off what is available.', 'When they come back, tap Orders in Cashier and then Continue.', 'Charge as usual, or add more products.', 'If they no longer want it, cancel the order and everything is available again.'],
    },
  },
  {
    id: 'ofertas', group: 'vender', youtube: 'Xh04PTLF3Eg', seconds: 58,
    title: { es: 'Ofertas y descuentos', en: 'Offers and discounts' },
    text: { es: 'Haz un descuento rápido o deja una oferta que la Caja aplica sola.', en: 'Give a quick discount or set an offer that Cashier applies by itself.' },
    words: { es: 'promoción rebaja combo 2x1 porcentaje precio especial', en: 'promotion sale bundle 2 for 1 percent special price' },
    steps: {
      es: ['Para un solo cliente: en el carrito, toca Agregar descuento y escribe el valor.', 'Para algo que repites: en Menú, abre Ofertas y descuentos y toca Nueva oferta.', 'Elige el tipo: % de descuento, combo, lleva y paga o precio especial.', 'Ponle nombre y elige los productos o las categorías.', 'Déjala Automática para que la Caja la aplique sola.', 'Si quieres, agrega fechas, días o una compra mínima en Condiciones, y toca Guardar.'],
      en: ['For one customer: in the cart, tap Add discount and enter the amount.', 'For something you repeat: in Menu, open Offers and discounts and tap New offer.', 'Choose the type: % off, bundle, buy and get, or special price.', 'Give it a name and choose the products or categories.', 'Leave it on Automatic so Cashier applies it by itself.', 'If you want, add dates, days or a minimum purchase in Conditions, and tap Save.'],
    },
  },
  {
    id: 'devoluciones', group: 'vender', youtube: 'CJi2lPibcLs', seconds: 63,
    title: { es: 'Devoluciones y ventas olvidadas', en: 'Returns and forgotten sales' },
    text: { es: 'Registra lo que te devuelven y anota una venta de otro día.', en: 'Record what customers return and add a sale from another day.' },
    words: { es: 'devolver reembolso cambio dañado venta pasada fecha anterior', en: 'refund return damaged past sale earlier date' },
    steps: {
      es: ['En Menú, abre Historial de transacciones y toca la venta.', 'Toca Devolver productos y marca cuántos devuelve.', 'Deja encendido Vuelve al inventario si se puede vender otra vez. Si llegó dañado, apágalo.', 'Elige cómo le devuelves la plata y registra la devolución.', 'Para una venta que no anotaste, toca Agregar venta en el mismo Historial, elige el día y cóbrala.'],
      en: ['In Menu, open Transaction History and tap the sale.', 'Tap Return products and mark how many they return.', 'Keep Goes back to stock on if you can sell it again. If it came back damaged, turn it off.', 'Choose how you give the money back and record the return.', 'For a sale you did not write down, tap Add sale in the same History, choose the day and charge it.'],
    },
  },
  {
    id: 'citas', group: 'vender', youtube: '5sNzqxbQZhM', seconds: 48,
    title: { es: 'Agenda de citas', en: 'Appointments' },
    text: { es: 'Agenda a tus clientes, evita cruces y cobra la cita en la Caja.', en: 'Book your customers, avoid clashes and charge the appointment in Cashier.' },
    words: { es: 'agenda servicio turno hora recordatorio peluquería', en: 'booking service slot time reminder salon' },
    steps: {
      es: ['Crea tus servicios en Productos: toca Agregar y elige Servicio.', 'En Menú, abre Citas y toca Cita.', 'Elige el cliente, el servicio, la fecha y la hora, y toca Agendar.', 'En Próximas ves lo que tienes cada día. La app te avisa si dos citas se cruzan.', 'Cuando la atiendas, toca Cobrar: pasa a la Caja con su precio.'],
      en: ['Create your services in Products: tap Add and choose Service.', 'In Menu, open Appointments and tap Appointment.', 'Choose the customer, service, date and time, and tap Book.', 'Upcoming shows what you have each day. The app warns you if two appointments clash.', 'When you are done, tap Charge: it goes to Cashier with its price.'],
    },
  },
  {
    id: 'cierre-de-caja', group: 'plata', youtube: 'NnWLPKsn_9w', seconds: 64,
    title: { es: 'Cierra la caja y mira si cuadra', en: 'Close the register and see if it matches' },
    text: { es: 'Cuenta el efectivo y compáralo con lo que vendiste.', en: 'Count the cash and compare it with what you sold.' },
    words: { es: 'arqueo cuadre cuadrar efectivo billetes base sobra falta', en: 'cash count balance bills float over short' },
    steps: {
      es: ['Antes de vender, abre Cierre de caja en el Menú, escribe con cuánto efectivo empiezas y toca Abrir la caja.', 'Vende como siempre: la app suma las ventas y los abonos en efectivo, y resta los gastos.', 'Si sacas plata o traes cambio, anótalo en Entró o salió otro dinero.', 'Al final del día, toca Cerrar la caja y escribe cuántos billetes hay de cada uno.', 'Pon cuánto dejas para mañana.', 'La app te dice si cuadra, si sobra o si falta. Toca Cerrar para guardarlo.'],
      en: ['Before selling, open Cash close in the Menu, enter the cash you start with and tap Open the register.', 'Sell as usual: the app adds cash sales and payments, and takes off expenses.', 'If you take money out or bring change, write it in Other money in or out.', 'At the end of the day, tap Close the register and enter how many of each bill you have.', 'Enter how much you leave for tomorrow.', 'The app tells you if it matches or if there is money over or missing. Tap Close to save it.'],
    },
  },
  {
    id: 'gastos', group: 'plata', youtube: 'KbbFZGXVcEY', seconds: 58,
    title: { es: 'Gastos y ganancia real', en: 'Expenses and real profit' },
    text: { es: 'Anota lo que pagas y mira cuánto ganaste de verdad.', en: 'Write down what you pay and see what you really earned.' },
    words: { es: 'utilidad neta reportes luz agua internet arriendo contador excel', en: 'net profit reports power water internet rent accountant excel' },
    steps: {
      es: ['En Menú, abre Gastos y toca Agregar.', 'Escribe qué pagaste, la categoría y el monto, y toca Registrar gasto.', 'Para la luz, el agua o el internet, enciende Es un recibo de servicio público y pon la fecha límite.', 'Abre Reportes desde Inicio y elige el período.', 'Mira la Utilidad neta: tus ventas, menos lo que costaron los productos, menos los gastos.', 'Con Exportar bajas el reporte en Excel.'],
      en: ['In Menu, open Expenses and tap Add.', 'Enter what you paid, the category and the amount, and tap Record Expense.', 'For power, water or internet, turn on This is a utility bill and enter the due date.', 'Open Reports from Home and choose the period.', 'Look at Net profit: your sales, minus what the products cost, minus expenses.', 'Use Export to download the report in Excel.'],
    },
  },
  {
    id: 'calculadora-y-kits', group: 'plata', youtube: 'GRUE_EIB2oU', seconds: 59,
    title: { es: 'Calculadora de costos y kits', en: 'Cost calculator and kits' },
    text: { es: 'Averigua en cuánto vender lo que tú armas y véndelo como un solo producto.', en: 'Find out what to charge for what you put together and sell it as one product.' },
    words: { es: 'precio recomendado costo margen ancheta regalo combo armar', en: 'suggested price cost margin gift basket bundle build' },
    steps: {
      es: ['En Menú, abre Calculadora de costos y escribe cada cosa que lleva y cuánto te costó.', 'Con Agregar del inventario traes algo que ya vendes.', 'Pon cuánto quieres ganar y mira el Precio recomendado.', 'Si ya tienes un precio, escríbelo en Si lo vendes a… y mira cuánto ganas.', 'Para vender varios productos juntos, abre Armar un producto, ponle nombre y precio, y agrega las piezas.', 'Al vender el kit, la app descuenta cada pieza del inventario.'],
      en: ['In Menu, open Cost calculator and enter each thing it takes and what it cost you.', 'Use Add from inventory to bring in something you already sell.', 'Enter how much you want to earn and look at the Suggested price.', 'If you already have a price, enter it in If you sell it at… and see what you earn.', 'To sell several products together, open Build a product, give it a name and price, and add the pieces.', 'When you sell the kit, the app takes each piece off your stock.'],
    },
  },
  {
    id: 'inventario', group: 'productos', youtube: 'Gjob5IP6d_g', seconds: 62,
    title: { es: 'Inventario, proveedores y vencimientos', en: 'Stock, suppliers and expiry dates' },
    text: { es: 'Registra lo que llega y lo que se daña, y cuenta lo que tienes de verdad.', en: 'Record what arrives and what gets damaged, and count what you really have.' },
    words: { es: 'mercancía entrada salida conteo existencias stock vence fecha dañado', en: 'goods stock in out count expires date damaged' },
    steps: {
      es: ['En Menú, abre Entrada de inventario y toca Agregar.', 'Elige el producto y el proveedor, y escribe cuántas unidades llegaron y cuánto costó cada una.', 'Si vence, pon la fecha: la app te avisa en Inicio. Toca Guardar entrada.', 'Lo que se dañó, se perdió o usaste tú va en Salida de inventario, con el motivo.', 'De vez en cuando, haz un Conteo de inventario: escribe lo que hay de verdad y la app corrige las diferencias.'],
      en: ['In Menu, open Stock In and tap Add.', 'Choose the product and the supplier, and enter how many units arrived and what each one cost.', 'If it expires, enter the date: the app warns you on Home. Tap Save Stock In.', 'What got damaged, was lost or you used goes in Stock Out, with the reason.', 'Every so often, do a Stock count: enter what is really there and the app fixes the differences.'],
    },
  },
  {
    id: 'lista-de-compras', group: 'productos', youtube: 'zpRm46pn_i8', seconds: 50,
    title: { es: 'Haz tu lista de compras', en: 'Make your shopping list' },
    text: { es: 'La app te dice qué se está acabando y cuánta plata necesitas.', en: 'The app tells you what is running low and how much money you need.' },
    words: { es: 'pedido surtir comprar proveedor agotado', en: 'order restock buy supplier out of stock' },
    steps: {
      es: ['En Menú, abre Lista de compras y toca Agregar lo que se está acabando.', 'Escribe cuántos vas a comprar de cada uno y mira cuánta plata necesitas.', 'Con Agregar anotas también lo que no vendes, como bolsas.', 'Con Compartir le mandas la lista a quien va a comprar.', 'Marca lo que ya compraste y toca Pasar lo comprado al inventario.'],
      en: ['In Menu, open Shopping list and tap Add what is running low.', 'Enter how many of each you will buy and see how much money you need.', 'Use Add to write down things you do not sell, such as bags.', 'Use Share to send the list to whoever is buying.', 'Mark what you already bought and tap Move purchase to inventory.'],
    },
  },
  {
    id: 'colecciones-y-notas', group: 'productos', youtube: 'eOmmf11Rixs', seconds: 56,
    title: { es: 'Colecciones, etiquetas y notas', en: 'Collections, tags and notes' },
    text: { es: 'Agrupa tus productos para encontrarlos rápido y guarda lo que no quieres olvidar.', en: 'Group your products to find them fast and keep what you do not want to forget.' },
    words: { es: 'organizar filtro grupo regalos navidad apuntes foto', en: 'organize filter group gifts christmas memo photo' },
    steps: {
      es: ['En Menú, abre Colecciones y etiquetas y toca Nueva colección.', 'Ponle nombre y agrega los productos.', 'Deja encendido Mostrar como filtro en Productos y Caja, y toca Guardar.', 'Con las etiquetas, la colección puede incluir productos sola.', 'En Notas, toca Nueva nota para guardar un teléfono, una medida o una foto.'],
      en: ['In Menu, open Collections and tags and tap New collection.', 'Give it a name and add the products.', 'Keep Show as a filter in Products and Cashier on, and tap Save.', 'With tags, the collection can include products by itself.', 'In Notes, tap New note to keep a phone number, a measurement or a photo.'],
    },
  },
  {
    id: 'excel', group: 'productos', youtube: 'HtKLxkzGrc4', seconds: 46,
    title: { es: 'Sube productos y ventas desde Excel', en: 'Import products and sales from Excel' },
    text: { es: 'Pasa tu lista a la app sin copiarla a mano.', en: 'Move your list into the app without copying it by hand.' },
    words: { es: 'importar plantilla archivo csv cargar lista masivo', en: 'import template file csv upload list bulk' },
    steps: {
      es: ['En Productos, toca Importar, junto a Agregar.', 'Descarga la Plantilla Excel y ábrela en tu computador.', 'Escribe un producto por fila: nombre, precio, costo y cuántos tienes.', 'Vuelve a la app, toca Seleccionar archivo y elige tu lista.', 'Revisa las columnas, mira los productos y confirma.', 'Para tus ventas de antes, toca Importar en Historial de transacciones.'],
      en: ['In Products, tap Import, next to Add.', 'Download the Excel template and open it on your computer.', 'Write one product per row: name, price, cost and how many you have.', 'Go back to the app, tap Select File and choose your list.', 'Check the columns, look at the products and confirm.', 'For your past sales, tap Import in Transaction History.'],
    },
  },
  {
    id: 'puntos-de-venta', group: 'productos', youtube: '2K8ZUOBblM4', seconds: 65,
    title: { es: 'Varios puntos de venta', en: 'Several points of sale' },
    text: { es: 'Lleva mercancía a una feria o a otro local y mira cuánto vendió cada uno.', en: 'Take goods to a fair or another shop and see what each one sold.' },
    words: { es: 'feria bodega sucursal local traslado mover', en: 'fair warehouse branch shop transfer move' },
    steps: {
      es: ['En Menú, abre Puntos de venta, toca Nuevo punto y ponle nombre.', 'En Traslados, toca Nuevo traslado y elige de dónde sale, a dónde llega y qué llevas.', 'Si la mercancía ya está allá, enciende Ya está en el punto de destino. Si apenas va, toca Enviar y, cuando llegue, Marcar recibido.', 'En Este equipo vende en, elige el punto donde estás: la Caja muestra solo lo que hay ahí.', 'En Ventas comparas cuánto vendió y cuánto ganó cada punto.', 'Los puntos se llevan en un mismo equipo: dos teléfonos no juntan sus datos.'],
      en: ['In Menu, open Points of sale, tap New point and give it a name.', 'In Transfers, tap New transfer and choose where it leaves from, where it goes and what you take.', 'If the goods are already there, turn on It’s already at the destination. If they are on the way, tap Send and, when they arrive, Mark received.', 'In This device sells at, choose the point where you are: Cashier shows only what is there.', 'In Sales you compare what each point sold and earned.', 'All points live on one device: two phones do not combine their data.'],
    },
  },
  {
    id: 'empleados', group: 'negocio', youtube: 'exNf-YWEUbA', seconds: 56,
    title: { es: 'Empleados, PIN y permisos', en: 'Employees, PINs and permissions' },
    text: { es: 'Cada persona entra con su PIN y hace solo lo que tú permites.', en: 'Each person signs in with a PIN and does only what you allow.' },
    words: { es: 'usuario vendedor cajero multiusuario código de recuperación acceso', en: 'user seller cashier multi-user recovery code access' },
    steps: {
      es: ['En Ajustes, busca Empleados y accesos y toca Activar.', 'Escribe tu nombre, tu usuario y un PIN: ese es el dueño.', 'Anota en papel el código de recuperación. Si olvidas tu PIN, con ese código vuelves a entrar.', 'Abre Gestionar empleados y toca Agregar empleado.', 'Ponle nombre, usuario y su propio PIN, y elige qué puede hacer.', 'En Logs ves quién hizo cada cosa.'],
      en: ['In Settings, find Employees & Access and tap Activate.', 'Enter your name, your username and a PIN: that is the owner.', 'Write the recovery code on paper. If you forget your PIN, that code lets you back in.', 'Open Manage Employees and tap Add Employee.', 'Give them a name, a username and their own PIN, and choose what they can do.', 'In Logs you see who did each thing.'],
    },
  },
  {
    id: 'copias-y-papelera', group: 'negocio', youtube: 'qsP5dU4YamI', seconds: 56,
    title: { es: 'Copias de seguridad, Papelera y Logs', en: 'Backups, Trash and Logs' },
    text: { es: 'Guarda tus datos, pásalos a otro teléfono y recupera lo que borraste.', en: 'Save your data, move it to another phone and get back what you deleted.' },
    words: { es: 'respaldo backup restaurar cambiar teléfono borrar recuperar rebobinar', en: 'restore change phone delete recover rewind' },
    steps: {
      es: ['En Ajustes, abre Copia de seguridad y restauración y toca Exportar copia de seguridad.', 'Guárdala fuera del teléfono: en tu correo o en tu Drive.', 'En un teléfono nuevo, instala la app y usa Importar / restaurar datos.', 'Para recuperar algo borrado, abre Papelera en el Menú y toca Recuperar. Se guarda treinta días.', 'Si el error fue más grande, usa Rebobinar y elige el momento al que quieres volver.', 'En Logs queda lo que se ha hecho, con fecha y hora.'],
      en: ['In Settings, open Backup & Restore and tap Export Backup.', 'Keep it outside the phone: in your email or your Drive.', 'On a new phone, install the app and use Import / Restore Data.', 'To get back something you deleted, open Trash in the Menu and tap Recover. It is kept for thirty days.', 'For a bigger mistake, use Rewind and choose the moment to go back to.', 'Logs keeps what was done, with date and time.'],
    },
  },
  {
    id: 'asistente', group: 'negocio', youtube: 'c4_TSyZbP4w', seconds: 44,
    title: { es: 'Pregúntale al Asistente', en: 'Ask the Assistant' },
    text: { es: 'Pregunta por tus ventas o por cómo se hace algo, y te lleva a la pantalla.', en: 'Ask about your sales or how to do something, and it takes you to the screen.' },
    words: { es: 'ayuda pregunta cuánto vendí quién debe cómo hago', en: 'help question how much did I sell who owes how do I' },
    steps: {
      es: ['En Menú, abre Asistente.', 'Toca una pregunta de ejemplo o escribe la tuya.', 'Pregunta por tus datos: cuánto vendiste, quién te debe o qué se está acabando.', 'O pregunta cómo se hace algo: te da los pasos y un botón que abre la pantalla.', 'Responde en tu teléfono, sin internet, y no cambia ni borra nada.'],
      en: ['In Menu, open Assistant.', 'Tap a sample question or type your own.', 'Ask about your data: how much you sold, who owes you or what is running low.', 'Or ask how to do something: it gives you the steps and a button that opens the screen.', 'It answers on your phone, without internet, and does not change or delete anything.'],
    },
  },
];
