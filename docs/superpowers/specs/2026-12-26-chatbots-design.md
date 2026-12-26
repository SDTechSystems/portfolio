# Chatbots en el portafolio: diseño

Estado: **aprobado por el dueño** el 26 de diciembre de 2026. Fase 1 construida (Pompón, Brasa Brava y Arco), pendiente de su revisión; resultados en el [plan](../plans/2026-12-26-chatbots-fase-1.md). Lo marcado con «(propuesta)» lo decidió quien escribe el diseño y se puede cambiar.

## Para qué

Que un cliente que pregunta «¿vendes chatbots?» pueda probar uno al instante, entender qué tipo le conviene y cuánto cuesta mantenerlo, y escribir para pedir el suyo.

**Lo que pidió el dueño**

- Una página propia, bien explicada, con animaciones y al nivel de la de AuditorTech.
- Un chatbot de muestra en cada página de negocio de ejemplo, bien informado sobre ese negocio.
- **Ningún gasto por la demo:** no se usa IA en tiempo real.
- Transparencia: los bots con IA tienen un costo de uso y un mantenimiento.
- Ofrecer dos caminos con IA: uno a la medida, que responde de forma natural, y el de Meta, configurado con la información del negocio.
- Sección de preguntas frecuentes.

**Sería un fracaso si** la demo genera un cobro, un bot inventa un precio, un visitante cree que habla con una persona o con una IA, o la página se siente como un folleto quieto.

## Enfoques

1. **A. Respuestas preparadas en el navegador: elegido.** Reconoce la pregunta, aunque tenga errores de escritura, y responde con textos y datos escritos por nosotros. No cuesta, no envía nada y responde al instante. Desventaja: ante una frase muy inesperada dice que no entendió.
2. **B. A más un modelo pequeño que solo entiende la pregunta.** Mejora con frases inesperadas, pero agrega un servicio público, una cuota, un posible cobro y el envío de los mensajes fuera del navegador. **Se decide al terminar las pruebas** (ver «Pruebas y decisión sobre B»).
3. **C. Un modelo pequeño que redacta cada respuesta.** Descartado: puede inventar precios o condiciones.

## Qué se ve

### 1. Un chatbot en las 13 páginas de negocios

Botón redondo abajo a la derecha, con los colores del negocio. Al tocarlo abre el chat: un panel en computador y pantalla completa en celular. No se abre solo.

```
┌──────────────────────────────────┐
│ ◉ Asistente automático · Pompón ✕│
│ Muestra con respuestas preparadas│
│ Nada de lo que escribes se envía │
├──────────────────────────────────┤
│ ¡Hola! ¿Buscas talla, regalo     │
│ o quieres saber de envíos?       │
│              tienen algo pa una  │
│                      niña de 4?  │
│ Para 4 años va la talla 4. Hay   │
│ Vestido Limón ($74.900) y 3 más. │
│ [Ver el vestido] [¿Hacen envíos?]│
├──────────────────────────────────┤
│ Escribe tu pregunta…          ➤  │
│ Quiero un chatbot así ↗          │
└──────────────────────────────────┘
```

| Negocio | De qué sabe | Límite propio |
|---|---|---|
| Pompón | Productos, precios, ofertas, tallas por edad, unidades, cupón, envíos, cambios | |
| Brasa Brava | Carta, combos, picante, opción sin carne, sedes, horarios, domicilio | No garantiza ausencia de alérgenos |
| Arco Odontología | Tratamientos, precios desde, equipo, horario, pagos, cómo pedir cita | No diagnostica; ante dolor fuerte o sangrado sugiere atención urgente |
| Villa Serena | Inmuebles por ciudad y precio, visitas | No promete disponibilidad ni crédito |
| Hacienda Magnolia | Habitaciones, tarifas, eventos, entrada y salida | Las fechas se confirman en el calendario |
| Fósforo | Pizzas, tamaños, ingredientes, mesa y domicilio | No garantiza ausencia de alérgenos |
| Castelar Abogados | Áreas, primera consulta, horario | No da asesoría legal |
| Sereno | Sérum, ingredientes, rutina, lanzamiento | No da consejo médico |
| Aurelia Hotel & Spa | Suites, tarifas, spa, restaurante, ubicación | La disponibilidad la confirma una persona |
| Órbita Software | Servicios, planes, proceso, tiempos | No cotiza proyectos |
| La Navaja | Servicios, precios, barberos, horario, promoción | |
| Michi & Firulais | Productos por mascota, precios, envíos, puntos | No diagnostica mascotas |
| Ébano Joyería | Piezas, metales, tallas, grabado, entrega | |

No llevan chatbot el panel de tienda ni la invitación de boda. Tampoco la vista previa de Pompón dentro de su panel.

### 2. La página `/es/chatbots/` y `/en/chatbots/`

**Idea visual (propuesta): la página se viste del negocio que está hablando.** Parte del azul oscuro de SD Tech Systems. Cada vez que cambia el negocio de la conversación, el color de acento, los brillos y el teléfono hacen una transición a los colores de esa marca. Así se ve, sin explicarlo, que el chatbot se adapta a cada cliente.

1. **Portada.** Título, botón «Pruébalo» y botón de WhatsApp. Al lado, un teléfono con una conversación que se escribe sola y rota entre tres negocios. Tiene botón de pausa.
2. **Pruébalo.** Se elige uno de los 13 negocios, el chat cambia de marca y se puede escribir. Trae preguntas sugeridas y un enlace para verlo dentro de la página del negocio.
3. **Tres formas de tener el tuyo.** La misma pregunta respondida por cada una. Al cambiar de pregunta, las tres respuestas se escriben a la vez.

   | | Respuestas preparadas | Asistente de Meta configurado | IA a la medida |
   |---|---|---|---|
   | Para quién | Preguntas repetidas y claras | Quien vende por WhatsApp y quiere empezar pronto | Quien necesita conectar inventario, citas o pedidos |
   | Cómo conversa | Textos escritos por nosotros | Natural, con la información del negocio | Natural, con reglas y conexiones propias |
   | Uso de IA | No tiene | Lo cobra Meta por uso | Se paga al proveedor por uso |
   | Mantenimiento | Sí | Sí | Sí |

   Se aclara que las respuestas de la comparación son ejemplos escritos y no conexiones en vivo. La comparación debe ser justa: no se ridiculiza ninguna opción.
4. **Cómo funciona.** Al bajar, un mensaje viaja por cuatro estaciones: el cliente escribe, el asistente entiende, consulta la información del negocio y responde o pasa el chat a una persona.
5. **Cuánto cuesta, sin letra pequeña.** Se separan cuatro costos: instalación, mantenimiento, uso de la IA y WhatsApp. Cada uno dice quién lo cobra y cuándo. Una calculadora con control deslizante de conversaciones al mes muestra el consumo aproximado de IA y cuántos mensajes superan los gratuitos de WhatsApp, con los supuestos a la vista.
6. **Qué necesito de ti.** Horarios, precios, políticas, preguntas repetidas y quién atiende cuando el bot no sabe.
7. **Preguntas frecuentes.** Como mínimo: ¿responde solo?, ¿puede equivocarse?, ¿qué pasa si no sabe?, ¿pagan IA todos?, ¿qué incluye el mantenimiento?, ¿qué pasa si dejo de pagar?, ¿sirve en WhatsApp, Instagram y mi página?, ¿conservo mi número?, ¿quién ve las conversaciones?, ¿las muestras usan IA?
8. **Cierre** con WhatsApp.

Los precios del dueño aparecen como «según tu negocio» hasta que los defina. Las respuestas sobre mantenimiento y cancelación son compromisos comerciales: se muestran al dueño antes de publicar.

### 3. Inicio y menú

- Sección nueva «04 / CHATBOTS» después de Software, con una conversación corta animada y dos botones: «Probar los chatbots» y WhatsApp. Las secciones siguientes se renumeran.
- «Chatbots» en el menú, después de Software. Si no cabe, el menú plegable empieza en una pantalla más ancha.

## Cómo responde el bot

**Orden de trabajo:** limpia el texto (tildes, mayúsculas, letras repetidas, abreviaturas como «q», «pa» y «xq»), corrige errores de escritura cercanos, reconoce productos, tallas, edades y precios, y compara la frase con las preguntas conocidas.

- **Está seguro:** responde y ofrece hasta tres opciones para seguir.
- **Duda entre dos o tres temas:** pregunta «¿Te refieres a…?».
- **No entiende:** lo dice, muestra los temas que conoce y ofrece hablar con una persona. Nunca responde por aproximación.
- **Dos preguntas en un mensaje:** responde ambas si reconoce las dos.
- **Seguimiento:** recuerda el último producto o tema, para entender «¿y en talla 6?».
- **Hablar con una persona:** siempre disponible. En la muestra abre la ventana que ya existe con el mensaje que recibiría el negocio; no envía nada.
- **«¿Eres un robot?»:** responde que sí, que es un asistente automático.
- **«¿Están abiertos?»:** usa la hora de Colombia.

**Datos.** Cada precio, horario o condición sale del mismo archivo que usa la página del negocio, para que no se contradigan. Ocho muestras tienen hoy esos datos dentro de la página: se mueven a `src/data/samples/` sin cambiar lo que se ve. Pompón consulta el inventario y los precios de ejemplo guardados en el navegador, incluidos los cambios publicados desde el panel.

**Tono.** Cada negocio habla distinto (Brasa Brava es directo; Castelar, sobrio), con respuestas de una a tres frases.

## Reglas

- Sin IA, servidor, servicios externos ni costos. Se conserva la política de seguridad actual del sitio.
- La conversación vive en memoria y se borra al recargar o con «Empezar de nuevo».
- Lo que escribe el visitante se muestra siempre como texto, nunca como HTML.
- En cada chat se lee que es un asistente automático y una muestra con respuestas preparadas.
- Tarifas de Meta, WhatsApp e IA: se verifican en la fuente oficial al construir y se publican con enlace y fecha. Si no se confirma una cifra, se explica el cobro sin dar número. La tarifa de WhatsApp en Colombia cambia el 1 de enero de 2027, así que se revisa después de esa fecha.
- Accesible: teclado, lector de pantalla, contraste, texto grande y pausa de animaciones. Con movimiento reducido, las conversaciones aparecen completas.
- El código del chat se descarga al abrirlo, para no hacer más lentas las muestras. Sin JavaScript, el botón no aparece.
- Las 13 muestras y sus bots están en español. La página en inglés lo aclara y trae preguntas sugeridas en español con su traducción; lo demás sí está en inglés.
- No se cambia el roadmap de AuditorTech.

## Piezas (propuesta)

| Pieza | Qué hace |
|---|---|
| `src/scripts/chatbot/engine.ts` | Entiende y decide. No toca la pantalla: recibe texto, contexto y conocimiento, y devuelve respuesta, opciones y tema reconocido |
| `src/data/chatbots/` | Preguntas comunes a todos y un archivo por negocio |
| `src/scripts/chatbot/widget.ts` y `src/components/ChatWidget.astro` | El chat, igual en las muestras y en «Pruébalo» |
| `src/components/ChatbotsPage.astro` y `src/pages/[lang]/chatbots/` | La página |
| `src/components/ChatbotsFeature.astro` | La sección del inicio |
| `tests/chatbots/` | Frases de prueba y medición |

El reconocimiento queda separado de las respuestas: si se aprueba B, se cambia solo esa parte. Se actualizan `README.md`, `docs/CONFIGURACION.md` y `docs/DEMOS_SOFTWARE.md`.

## Pruebas y decisión sobre B

- **Frases por negocio:** 40 para construir y 25 reservadas para la prueba final. De las reservadas, 20 son preguntas que debe saber y 5 son ajenas al negocio. Incluyen errores, modismos y mensajes dobles. El dueño puede aportar frases, y las suyas entran en la prueba final.
- **Prueba justa:** las reservadas se escriben antes de ajustar los bots y no se usan para mejorarlos. Si después se corrige algo por ellas, se repite la prueba con frases nuevas.
- **Cómo se cuenta:** acierta si responde el tema correcto. Una pregunta «¿Te refieres a…?» con la opción correcta se informa aparte y no cuenta como acierto.

| Medida | Mínimo |
|---|---|
| Preguntas que debe saber, en total | 90 % |
| Las mismas, en cada negocio | 80 % |
| Preguntas ajenas en las que admite que no sabe | 90 % |
| Respuestas equivocadas dichas con seguridad | Máximo 3 % |
| Precios, horarios o condiciones distintos a los de la página | 0 |

**Decisión:** el dueño recibe los resultados y las frases falladas **antes de publicar**. Si se cumplen los mínimos, se publica A. Si no llega al 90 %, se le propone B con un diseño corto: costo, tope, protección contra abusos y aviso de privacidad. B no se construye sin su aprobación.

También se prueban el chat y la página en los dos idiomas, en celular y computador: teclado, accesibilidad automática, texto al 150 %, movimiento reducido, ninguna conexión externa y que las muestras se vean igual que antes.

## Orden de construcción

1. Motor y tres bots: Pompón, Brasa Brava y Arco. Primera medición y capturas para el dueño.
2. Los otros diez bots.
3. La página de chatbots.
4. Inicio, menú y documentación.
5. Prueba final, resultados y decisión sobre B. Publicar solo con el visto bueno del dueño.

## Fuera de alcance

- Conectar un bot real a WhatsApp, Meta o un proveedor de IA. Se hace con cada cliente.
- Formulario de cotización para chatbots: requiere crear antes un formulario de Google. Por ahora se cotiza por WhatsApp.
- Precios definitivos del servicio.
- Voz, fotos y archivos dentro del chat.
