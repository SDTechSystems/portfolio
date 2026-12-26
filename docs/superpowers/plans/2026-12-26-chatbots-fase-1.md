# Chatbots, fase 1: motor y tres bots

**Goal:** Pompón, Brasa Brava y Arco tienen un chatbot informado, sin IA ni servidor, y se mide cuánto entiende.
**Architecture:** `engine.ts` recibe texto, contexto y el conocimiento de un negocio, y devuelve una respuesta; no toca la pantalla. El conocimiento lee los datos de `src/data/samples/`, los mismos de la página. `widget.ts` dibuja el chat y descarga lo demás al abrirlo.
**Tech Stack:** Astro 5, TypeScript, Node (pruebas), Playwright y axe. Sin dependencias nuevas.
**Spec:** `docs/superpowers/specs/2026-12-26-chatbots-design.md`

## Global Constraints
- Sin IA, servidor, servicios externos ni costos. Nada se guarda ni se envía.
- El texto del visitante entra a la página solo con `textContent`.
- Si no entiende, lo dice. Nunca responde por aproximación.
- Las muestras se ven igual que antes, salvo el botón del chat.

## Review Focus
- Producto agotado, oculto, con oferta nueva o renombrado desde el panel de Pompón: el bot dice lo mismo que la tienda.
- Mensaje vacío, larguísimo, solo emojis o con HTML: no rompe el chat ni se interpreta.
- «Cuánto vale» sin producto, y «¿y en talla 6?» sin contexto previo: pregunta en vez de adivinar.
- Medianoche y domingo: «¿están abiertos?» usa la hora de Colombia, no la del visitante.
- Enviar dos mensajes seguidos o cerrar mientras escribe: las respuestas no se pierden ni se cruzan.

## Tareas
- [ ] 1. Frases: `tests/chatbots/frases/<negocio>.json` (`construir`: 40, `reserva`: 25). Las reservadas se escriben antes del motor.
- [ ] 2. Datos de Brasa Brava y Arco en `src/data/samples/`; el HTML de las páginas no cambia.
- [ ] 3. Motor: `createBot(business).reply(text) → Reply` en `src/scripts/chatbot/engine.ts`, con pruebas en `tests/chatbots/engine.test.mjs`.
- [ ] 4. Conocimiento común y de los tres negocios en `src/data/chatbots/`. Se ajusta solo con `construir`.
- [ ] 5. Chat: `ChatWidget.astro`, `widget.ts`, `chatbot.css`, dentro de `SampleLayout.astro`. Pruebas en navegador.
- [ ] 6. Medición con `reserva`, una sola vez, y resultados al dueño.
