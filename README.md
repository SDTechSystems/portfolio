# SD Tech Systems

Portafolio de software y desarrollo web de SD Tech Systems. Presenta soluciones para ventas, administración de negocios, asistentes de IA locales y sitios a medida, con información en español e inglés.

[Visitar el portafolio](https://sdtechsystems.dev/)

![Vista del portafolio en escritorio](docs/preview-desktop.png)

## Proyectos y demostraciones

La portada muestra primero las páginas web, luego las marcas, después el software a medida y los chatbots. Los proyectos de software se presentan como ejemplos de lo que se puede hacer: para qué sirven, para quién y qué se puede adaptar. No muestran versión ni estado de desarrollo.

La sección [Páginas web](https://sdtechsystems.dev/es/paginas/) reúne 15 sitios de ejemplo: seis landing pages, cuatro tiendas online, tres páginas con sistema (inmobiliaria con buscador, hotel con reservas y panel de tienda) y dos sitios a medida. Cada muestra usa una marca de la sección Marcas y vive en `/muestras/<marca>/` (código en `src/pages/muestras/`, datos en `src/data/sites.ts` y `src/data/samples/`). Las fotos se generan aparte y se convierten con `node tools/sample-sites/convert.mjs` (ver `tools/sample-sites/images.json`); mientras falte una foto, la página muestra un espacio en blanco con la misma proporción. Las portadas de la galería salen de `node tools/sample-sites/covers.cjs <url-del-preview>`.

Pompón, Villa Serena, Hacienda Magnolia y Castelar incluyen una base de datos de ejemplo: los pedidos, inmuebles, reservas y solicitudes se guardan solo en el navegador del visitante (`localStorage`, claves `sd-muestra:*`, en `src/scripts/sample-db.ts`). Nada se envía ni se cobra.

El [panel de tienda](https://sdtechsystems.dev/muestras/pompon/panel/) maneja la tienda Pompón: productos con foto propia, banners con fechas, páginas por bloques, pedidos y apariencia. Los cambios quedan en un borrador que se ve al lado, en la misma tienda, y llegan a la tienda al publicar. El contenido inicial está en `src/data/samples/pompon.ts`; la tienda y la vista previa se dibujan con `src/scripts/pompon-view.ts`, y el panel está en `src/scripts/pompon-panel/`.

La sección [Chatbots](https://sdtechsystems.dev/es/chatbots/) explica el servicio, cuánto cuesta y permite escribirle a trece negocios de ejemplo. Cada uno tiene también su chat en su página de muestra. Los chats responden con textos preparados y una IA pequeña interpreta las preguntas indirectas. El asistente de SD Tech Systems, en las páginas del portafolio, redacta sus respuestas con una biblioteca propia y prepara un resumen para WhatsApp. Los dos usan un servicio en Cloudflare (`worker/`) dentro de su capa gratuita; si no está disponible, siguen con respuestas preparadas. Cómo se editan está en la [guía de configuración](docs/CONFIGURACION.md#chatbots).

Las demostraciones permiten agendar citas, tomar pedidos en un restaurante, armar cotizaciones, llevar órdenes de servicio, controlar gastos, recorrer una caja, administrar inventario de ejemplo, explorar asistentes locales, navegar un catálogo de televisión y conocer el concepto de TaskTone. La muestra de invitación incluye una web completa con historia, eventos y confirmación de asistencia simulada.

La sección [Marcas](https://sdtechsystems.dev/es/marcas/) reúne 42 identidades ficticias en nueve estilos. Cada una muestra el logotipo y sus versiones, la paleta, las tipografías, las piezas para redes y una portada fotográfica. Las identidades que incluyen un personaje tienen una sección de mascota. El generador está en [tools/brand-showcase](tools/brand-showcase/README.md).

Las demos de software usan datos ficticios y conservan los cambios en memoria. No procesan pagos, ejecutan modelos de IA ni envían confirmaciones reales. Sus funciones ilustran el producto; cada ficha indica el alcance de la aplicación correspondiente.

El sitio se adapta a móviles y permite ajustar tamaño de texto, contraste, espaciado, enlaces y movimiento. Está disponible en [español](https://sdtechsystems.dev/es/) e [inglés](https://sdtechsystems.dev/en/).

## Ejecutar el sitio

Requiere Node.js 22.12 o posterior y npm.

```sh
npm ci
npm run dev
```

Astro muestra la dirección local, normalmente `http://localhost:4321`.

```sh
npm run build
npm run preview
```

La compilación genera el sitio estático en `dist/`. Para alojarlo bajo `/portfolio/`:

```sh
PAGES_BASE=/portfolio/ npm run build
```

En PowerShell, usar `$env:PAGES_BASE='/portfolio/'` antes de `npm run build`.

## Contenido y mantenimiento

Los proyectos se editan en `src/data/projects.ts` y `src/data/projects-en.ts`. Las categorías, el WhatsApp y los mensajes prescritos están en `src/data/catalog.ts`.

Los formularios de cotización (`/es/formularios/diseno-de-marca/`, `/pagina-web/` y `/software-a-medida/`) envían las respuestas al Google Form correspondiente y de ahí a su hoja. Sus preguntas están en `src/data/forms.ts`: si cambias una pregunta u opción en Google Forms, copia el mismo texto allí, porque Google descarta opciones que no coinciden exactamente.

Las capturas de AuditorTech (`public/auditortech/capturas/`) son pantallas reales de la app en modo oscuro, con los datos de ejemplo de "Tienda La Esquina". Las del celular van a 540 × 1080 en WebP; para cambiar una, guarda la nueva con el mismo nombre y tamaño. El carrusel del inicio está en `src/components/AuditorTechFeature.astro` y la galería de la página en `src/components/AuditorTechPage.astro`.

Los [tutoriales de AuditorTech](https://sdtechsystems.dev/es/auditortech/tutoriales/) se editan en `src/data/tutoriales.ts`: un video por función, con los pasos escritos. La miniatura va en `public/auditortech/tutoriales/<id>.jpg` (640 × 360). El `id` es parte de la dirección (`#id`) y la app de los teléfonos lo usa: no se cambia. Con `?app` (`…/tutoriales/?app#fiados`) la página sale sin el menú, el pie, el asistente ni los enlaces al producto; así la abre la app. Un tutorial sin `youtube` muestra solo los pasos.

El [roadmap de AuditorTech](https://sdtechsystems.dev/es/auditortech/roadmap/) se edita en `src/data/roadmap.ts`. Antes de cambiarlo, lee la [guía del roadmap](docs/ROADMAP.md).

El catálogo Nintendo Switch se retiró en noviembre de 2026; su código completo quedó en la etiqueta `archivo/catalogo-nintendo-2026-11`.

- [Guía de configuración](docs/CONFIGURACION.md).
- [Funcionamiento de las demos](docs/DEMOS_SOFTWARE.md).
- [Vista móvil](docs/preview-mobile.png) y [copia navegable sin instalación](docs/vista-previa.zip): se descomprime y se abre `index.html` con doble clic. Para regenerarla, compilar con `npm run build` y ejecutar `node tools/vista-previa/build.mjs` (requiere el comando `zip`).

Para comprobar las demos, instalar Chromium con `npx playwright install chromium`, compilar con `npm run build` y ejecutar `npm run test:demos`. Los chatbots se comprueban con `npm run test:chatbots`. La página 404 (gravedad, sacudida, arrastre) se comprueba con `npm run test:lost`.

## Licencia

El código del portafolio se distribuye bajo [AGPL-3.0](LICENSE). Los productos presentados, recursos y componentes de terceros conservan sus propias licencias.
