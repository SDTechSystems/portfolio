# Roadmap de AuditorTech: plan

**Goal:** página pública de roadmap, enlazada desde el menú y la página de AuditorTech.
**Architecture:** `src/data/roadmap.ts` guarda y valida los datos; `RoadmapPage.astro` los muestra; la página de AuditorTech usa los tres últimos.
**Tech Stack:** Astro 5, Playwright y axe (los del repo). Sin dependencias nuevas.
**Spec:** `docs/superpowers/specs/2026-12-18-roadmap-auditortech-design.md`

## Review Focus
- Publicar algo sin fecha, con fecha imposible o futura: la compilación falla con un mensaje claro.
- Falta un idioma: la compilación falla.
- Un grupo queda vacío: muestra un texto corto, no un hueco.
- Sin JavaScript: todo visible, sin filtros.
- Menú más largo: sin desplazamiento horizontal entre 320 y 1440 px.

## Tareas
- [x] 1. Prueba `testRoadmap` en `tests/software-demos.cjs`: enlaces, orden de fechas, filtros, accesibilidad, anchos y sin JavaScript. Debe fallar.
- [x] 2. `src/data/roadmap.ts`: `roadmap`, `roadmapUpdated`, `published`, `byStatus(status)`, `formatDate(iso, locale)` y validación.
- [x] 3. `src/components/RoadmapPage.astro` y su ruta; menú, sitemap y bloque en `AuditorTechPage.astro`.
- [x] 4. Guía `docs/ROADMAP.md`, `AGENTS.md`, `CLAUDE.md` y README.
- [x] 5. Compilar, correr todas las pruebas y revisar en escritorio y celular. No subir nada hasta que el dueño apruebe la lista.
