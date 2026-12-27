# Panel de tienda a medida: plan

**Goal:** un panel que edita productos, banners, páginas y apariencia de Pompón, con vista previa real, borrador y publicación.
**Architecture:** `Content` (en `src/data/samples/pompon.ts`) describe toda la tienda. `pompon-view.ts` lo convierte en HTML y lo usan tanto la página estática como el navegador. `pompon-db.ts` guarda borrador, publicado, versiones, fotos, inventario y pedidos con `sample-db.ts`. El panel edita el borrador; la vista previa es `/muestras/pompon/?borrador=1` en un iframe del mismo sitio.
**Tech Stack:** Astro 5, Playwright y axe. Sin dependencias nuevas.
**Spec:** `docs/superpowers/specs/2026-12-23-panel-tienda-design.md`

## Review Focus
- Producto eliminado, oculto o con talla quitada mientras está en un carrito o en un pedido: el carrito se ajusta y el pedido conserva el nombre.
- Precio que cambia mientras alguien paga: se avisa el total nuevo antes de aceptar.
- Foto que no es imagen, muy pesada o sin espacio en el navegador: aviso claro, sin perder lo anterior.
- Valores inválidos (precio negativo, oferta mayor que el precio, fechas cruzadas, tallas repetidas): se explica y no se guarda.
- Contenido guardado dañado o de otra versión: vuelve al ejemplo.
- Un banner o botón que apunta a una página o categoría eliminada: lleva a la tienda.

## Tareas
- [x] 1. Modelo, validación y HTML compartido (`pompon.ts`, `pompon-view.ts`, `pompon-db.ts`).
- [x] 2. Tienda Pompón dibujada desde el contenido, con páginas, banners y modo borrador.
- [x] 3. Panel: estructura, vista previa, deshacer y publicar.
- [x] 4. Panel: productos, banners, páginas, pedidos y apariencia.
- [x] 5. Galería, portada, pruebas (`pompon` y `pompon-panel` en `example-flows.cjs`), documentación y PR.
