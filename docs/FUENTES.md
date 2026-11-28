# Fuentes y capturas

Revisión: 26 de octubre de 2026. Se seleccionaron los seis proyectos de software y experiencias web más recientes de la cuenta conectada SDTechSystems. Los repositorios de aprendizaje anteriores quedan fuera de esta selección.

| Proyecto | Revisión de origen | Evidencia principal | Captura |
| --- | --- | --- | --- |
| AkashicVault | `928d69a` | README y aplicación original `app/ui/` | Interfaz original con respuestas API ficticias siguiendo la estrategia de sus tests offline. No se ejecutó IA ni se abrió una bóveda. |
| OpenMultiPOS | `8929aee` | README, arquitectura, upstream.lock y manual | Imagen `home.png` del manual con datos ficticios, hash verificado contra el manifest original. |
| EasyDrink | `4b9ae30` | README, `src/pages`, base local y versión | App React original, sesión local limpia con tienda ficticia y tutorial completado. Sin ventas o usuarios reales. |
| akashic-tv | `36ccc89` | README, catálogo y pruebas de navegador | App original con seis títulos ficticios y sin proveedores. No se solicita reproducción ni metadata remota. |
| private-event-demo | — | README y sitio estático original | Demostración anónima reconstruida con nombres, fechas y lugares de ejemplo; ilustración genérica sin personas. No utiliza datos ni fotografías del evento original. |
| tasktone | `a9fcb02` | README, roadmap y portada Next.js | Portada original ejecutada localmente. Las funciones pendientes siguen identificadas como pendientes. |

Las afirmaciones de instalación, impresión e integración pertenecen a la documentación de cada proyecto y se identifican como tales. Las capturas prueban el aspecto de la interfaz, no el funcionamiento completo del producto.

No se copiaron fuentes operativas de proyectos privados, certificados, claves, registros de invitados o bases de datos al repositorio del portafolio. Las reconstrucciones de interfaz son independientes; las adaptaciones de proyectos públicos conservan las atribuciones y licencias.

## Recursos

Tipografías DejaVu Sans regular y bold y DejaVu Sans Mono del kit oficial, convertidas a WOFF (`tools/fonts/source/`) y reducidas a subconjuntos WOFF2 para la web en `src/assets/` con `python tools/fonts/subset.py`: un archivo con el texto latino y otro con flechas y símbolos que el navegador solo descarga cuando una página los muestra. Licencia conservada en `public/fonts/LICENSE.txt`. Las capturas corresponden a interfaces de los proyectos del propietario y preservan las atribuciones de sus bases; EasyDrink se identifica como adaptación de FreeKasir.

## Visibilidad

El propietario autorizó conservar público el repositorio del portafolio el 26 de octubre de 2026. Esa autorización incluye sus descripciones y capturas; no cambia la visibilidad de los repositorios originales. El propietario autorizó posteriormente la publicación de la web en GitHub Pages.

## Adaptación a SD Tech Systems

Kit oficial `SD_Tech_Systems_Branding.zip`, identidad v1.1 del 21 de octubre de 2026, proporcionado por el propietario en esta conversación. Se revisaron la guía PDF de siete páginas, los textos de identidad y continuidad, los tokens y la firma de software. Los logos y favicon maestros sustituyen la composición provisional. Se conservan proporciones, zona de protección y tamaños mínimos; los colores y las familias tipográficas proceden del kit. Las fuentes se convierten de TTF a WOFF sin alterar sus dibujos. No se incorpora la imagen de campaña generada con IA ni las plantillas internas.

Los proyectos conservan sus identidades y capturas originales. Akashic Vault mantiene su identidad de producto y la relación comercial existente con SD Tech Imports. OpenMultiPOS conserva su atribución a ERPNext, Frappe y X POS; EasyDrink se identifica como adaptación de FreeKasir.

## Protección de fotografías de la invitación

Por petición del propietario, la captura de boda publicada en el portafolio se regeneró sin ninguna fotografía de personas. Durante la captura todas las peticiones de imagen se sustituyen por una ilustración genérica de flores, anillos y papelería, creada para esta presentación. Las vistas previas y el ZIP se regeneran con la misma captura. Esta sustitución se aplica al portafolio; no modifica la invitación original ni su repositorio.

## Anonimización del evento

La demostración de boda se identifica genéricamente. La captura se construye con HTML independiente y datos ficticios, sin cargar el HTML del evento original, sus scripts, formularios, calendarios, ubicaciones, contactos o fotografías. No se publica una copia de la invitación operativa.

## Demos de software y nuevas capturas

Por solicitud del propietario se añaden cinco recorridos interactivos estáticos en español e inglés. OpenMultiPOS adapta la estructura/paleta del panel administrativo revisado; TaskTone adapta la portada y reconstruye un espacio conceptual de encargos. EasyDrink, Akashic Vault y Akashic TV se reconstruyen visualmente siguiendo las interfaces y capturas inspeccionadas. No son copias de las aplicaciones operativas ni convierten sus funciones pendientes en capacidades completadas.

Las nuevas capturas de las tarjetas proceden de esas demos ejecutadas en Chromium, con fixtures ficticios. Las capturas originales ya anonimizadas se conservan como evidencia y por compatibilidad de URLs. Consulta `docs/DEMOS_SOFTWARE.md` y `public/demos/ATTRIBUTIONS.txt` para conocer el alcance de cada muestra.

Los carteles de TV son ilustraciones geométricas originales hechas con CSS y títulos inventados. El estudio de Vault muestra un paisaje preparado con CSS; su video es una animación visual simulada. El breve WAV de TaskTone se sintetizó localmente para esta demo y no contiene voces ni material de terceros. Todos los recursos se alojan junto al sitio.
