# Configurar el portafolio

El contenido y la clasificación se editan sin modificar las plantillas de página.

## Datos y categorías

- `src/data/catalog.ts`: datos de contacto, categorías, orden, nombres ES/EN, visibilidad y asignaciones de productos.
- `src/data/projects.ts`: proyectos originales y textos en español.
- `src/data/projects-en.ts`: traducciones de cada proyecto al inglés, usando el mismo ID.
- `src/data/client-details.ts`: público objetivo, utilidad, arquitectura, instalación y consideraciones comerciales en los dos idiomas.
- `src/i18n.ts`: textos de navegación e interfaz.
- `src/data/brand-tokens.json`: referencia de la identidad oficial.

Para agregar una categoría, añade una entrada con ID único y nombres `es`/`en` a `categories`. Después añade ese ID al array del producto en `assignments`. Un producto puede pertenecer a varias categorías. Cambia `visible` a `false` para ocultar un filtro sin borrar productos. El número de productos se calcula automáticamente; una categoría vacía muestra un mensaje de contacto y no inventa ejemplos.

Para añadir un producto, usa un ID único en `projects.ts`, añade su traducción, sus detalles comerciales en los dos idiomas, su captura en `public/screenshots/` y sus categorías en `assignments`. `private: true` oculta el enlace al repositorio original: no cambia su visibilidad en GitHub. Presenta el producto como ejemplo adaptable: `fit` dice para quién es y `adapt` qué se puede ajustar. No lo presentes como un servicio en producción.

## Idiomas y enlaces

`/es/` y `/en/` contienen las portadas. Las fichas se generan bajo `/{idioma}/proyectos/{id}/`. El selector conserva el producto al cambiar de idioma. `/` y las rutas originales `/proyectos/{id}/` conservan la versión española por compatibilidad; sus enlaces canónicos apuntan a `/es/`.

Las capturas de las demos representan interfaces adaptadas o reconstruidas con datos ficticios. Las demos están disponibles en ambos idiomas; esto no implica que el producto original tenga la misma disponibilidad lingüística. Su alcance se describe en la ficha.

## Chatbots

- `src/data/chatbots/<negocio>.ts`: lo que sabe cada bot. Precios, horarios y existencias se leen de los datos de su página de muestra, para que nunca digan algo distinto.
- `src/data/chatbots/comun.ts` y `situaciones.ts`: saludos, precios sin contexto, presupuestos, persona, preguntas trampa y otras situaciones que comparten todos.
- `src/data/chatbots/looks.ts`: colores y letras del chat de cada negocio.
- `src/scripts/chatbot/engine.ts` y `text.ts`: entienden la pregunta y eligen la respuesta. `widget.ts` maneja la ventana.
- `src/data/chatbots-page.ts`: textos ES/EN de `/{idioma}/chatbots/`, preguntas sugeridas y tarifas de la calculadora.
- `src/data/chatbots/demo.ts`: conversaciones que se escriben solas. Sus respuestas salen de los bots al compilar.

Las tarifas de Meta y del proveedor de IA son de terceros y cambian. Antes de editarlas, revisa las páginas oficiales de `sources` y actualiza la fecha `checked`, que se muestra en la página. Los precios propios aparecen como «Según tu negocio» hasta que el propietario defina otros.

Los bots de muestra no usan IA, no hacen solicitudes a otros servicios y no guardan la conversación. Cuando un negocio atiende a personas con dolor, alergias o un problema legal, el bot orienta y pasa a una persona; no diagnostica ni asesora.

`npm run test:chatbots` comprueba las respuestas, los trece chats y la página. `node tests/chatbots/medir.cjs` mide aciertos con las frases de `tests/chatbots/frases/`. Al corregir un bot, suma la frase que falló.

## Accesibilidad y movimiento

`Accessibility.astro` contiene el panel traducido: tamaño de texto, contraste, espaciado, subrayado de enlaces, reducción de movimiento y restablecimiento. Las preferencias se guardan en localStorage y se aplican en ambas versiones. No se envían a un servicio externo.

`Motion.astro` añade apariciones discretas al entrar en pantalla. El CSS aplica la extracción y enderezado de la captura tanto al pasar el puntero como al enfocar con teclado. La preferencia de movimiento reducido del dispositivo y el panel desactivan los efectos. No se ofrece una certificación de accesibilidad.

El título principal escribe sus dos frases como una terminal al abrir o refrescar la portada y deja un cursor de guion bajo titilando al terminar. Los textos siguen en `src/i18n.ts`; `TerminalTitle.astro` conserva el encabezado completo para lectura asistida y reserva su espacio. `src/scripts/terminal-title.ts` permite ajustar el intervalo entre caracteres (55 ms), la pausa entre frases (260 ms) y el comienzo (180 ms). El cursor se configura con `terminal-wait` en `src/styles.css` (1,1 s). El efecto no guarda estado ni se repite al desplazarse. Al reducir movimiento se muestra todo el texto de inmediato y el cursor queda fijo; sin JavaScript o si falla el módulo, el título sigue visible.

## GitHub Pages

El destino publicado es `https://sdtechsystems.dev/`, con `www.sdtechsystems.dev` redirigido al dominio principal. La compilación usa la raíz `/` sin definir `PAGES_BASE`; para revisar en localhost se usa la misma configuración. El dominio personalizado se configura en Settings → Pages de GitHub y los registros DNS de Cloudflare apuntan a GitHub Pages con proxy desactivado (DNS only). El origen canónico se configura en `astro.config.mjs`. No añadas claves o servicios privados al código estático.

## Privacidad de las demostraciones

Los productos tienen una ruta independiente configurable mediante `interactiveDemos` en `src/data/catalog.ts`. `demoLabel` define las etiquetas ES/EN; `demoKinds` distingue adaptación, reconstrucción, concepto y ejemplo. La imagen y el botón abren la demo; el nombre del producto abre la ficha comercial. Consulta `docs/DEMOS_SOFTWARE.md` para los recorridos de software y `docs/DEMO_INTERACTIVA.md` para la invitación.

Las muestras de software mantienen sus cambios solo en memoria y ofrecen «Reiniciar demo». No añadas endpoints, bases de datos, IndexedDB, service workers, analítica, formularios operativos ni credenciales a estos recorridos. Las preferencias de accesibilidad y la posición del botón flotante de WhatsApp (que el visitante puede arrastrar; `src/scripts/drag-fab.ts`, clave `sd-wa-fab` en `localStorage`) son el único estado persistente permitido en las demos de software. Las páginas de `/muestras/` sí pueden guardar su base de datos de ejemplo en `localStorage` mediante `src/scripts/sample-db.ts`, siempre con el aviso visible y un botón para volver a los datos de ejemplo.

La ficha de boda debe usar únicamente nombres, fechas, horarios, lugares, contactos y datos de pago ficticios. La captura pública se construye con una demostración independiente; no cargues el HTML, las fotos, los formularios ni los calendarios de un evento real para regenerarla. No incluyas el nombre del repositorio privado del evento ni enlaces a sus servicios. Regenera también las capturas de presentación y el ZIP cuando cambies esta ficha. El contacto profesional del portafolio se conserva por indicación expresa del propietario.

## Formulario de boda: demostración sin envío

La ficha de boda no contiene un formulario. Su imagen y el botón «Ver sitio interactivo» abren una página independiente en `/{idioma}/demos/invitacion/`. Esta página permite recorrer la invitación completa, incluida una confirmación simulada que no envía ni guarda respuestas. Los datos se borran al reiniciar; sin JavaScript el envío permanece deshabilitado. Consulta `docs/DEMO_INTERACTIVA.md` para su mantenimiento.

`SiteLayout.astro` bloquea formularios e iframes mediante Content Security Policy (`form-action 'none'`, `frame-src 'none'`). En producción solo permite conexiones iniciadas por scripts hacia el propio dominio (`connect-src 'self'`), que es donde las estadísticas de visitas de Cloudflare envían sus mediciones (`/cdn-cgi/rum`); ningún script puede enviar datos a otros servicios. Los formularios de cotización añaden únicamente `https://docs.google.com`. Las demos aplican las mismas restricciones. No conviertas esta demostración en un formulario operativo ni añadas servicios de invitados reales al portafolio.

## Redacción pública

Los textos renderizados deben dirigirse a clientes, posibles aliados e inversionistas: problema, utilidad, público objetivo, arquitectura, entrega y alcance. Las notas de revisión, procedimientos de prueba, manifest de capturas y seguimiento interno permanecen en la documentación técnica, no en las fichas ni en el pie del sitio. Por decisión del propietario, el software se muestra como ejemplo de lo que se puede hacer, sin versión ni estado de desarrollo; no lo presentes como un producto entregado y mantén visibles las limitaciones que afectan la contratación (por ejemplo, que no hay facturación electrónica DIAN propia). No añadas métricas de negocio, clientes, certificaciones, rentabilidades o funciones sin evidencia. La demo de asistencia debe conservar el aviso de que no registra respuestas.

La invitación de boda se presenta como un proyecto finalizado y aprobado por el cliente, conforme a la confirmación del propietario. La muestra pública usa contenidos ficticios y un formulario local sin envío. Estos dos estados se describen por separado: producto entregado y muestra interactiva del portafolio. El campo opcional `inquiryLabel` de `client-details.ts` permite personalizar la llamada comercial de una ficha en cada idioma.
