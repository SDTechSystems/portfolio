# Portafolio como catálogo de ejemplos: plan

**Goal:** reordenar el inicio, mostrar el software como ejemplos y sumar cinco demos de software y cinco páginas web.
**Architecture:** los datos siguen en `src/data/`; cada demo es un `.astro` más un script en memoria sobre `demo-core.ts`; cada página usa `SampleLayout` y, si guarda datos, `src/scripts/sample-db.ts`.
**Tech Stack:** Astro 5, Playwright y axe (los del repo). Sin dependencias nuevas.
**Spec:** `docs/superpowers/specs/2026-12-23-portafolio-ejemplos-design.md`

## Review Focus
- Datos guardados dañados o de otra versión en `localStorage`: la página arranca con los datos de ejemplo.
- Comprar más unidades de las que hay, o dos veces la última: no deja, y el inventario nunca queda negativo.
- Texto con HTML en cualquier campo: se muestra como texto.
- Fechas cruzadas u ocupadas en reservas y citas repetidas en agenda: aviso claro, no se guarda.
- Pantallas de 360 px y texto al 150 %: sin desplazamiento horizontal.

## Tareas
- [x] 1. Inicio, menú, tarjetas y fichas: orden nuevo y sin estados. Prueba `testHome`.
- [x] 2. Demos: `AgendaDemo`, `QuotesDemo`, `ServiceDemo`, `RestaurantDemo`, `FinanceDemo` y sus scripts, datos en `projects*.ts` y `client-details.ts`, capturas.
- [x] 3. `sample-db.ts`: `openTable(key, version, seed)` con `all`, `save`, `reset`.
- [x] 4. Páginas: `pompon`, `villa-serena`, `fosforo`, `hacienda-magnolia`, `castelar`; fotos en `tools/sample-sites/images.json`; portadas.
- [x] 5. Pruebas de cada recorrido, accesibilidad y anchos; README y docs; PR.
