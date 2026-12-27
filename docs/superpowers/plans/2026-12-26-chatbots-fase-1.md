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
- [x] 1. Frases: `tests/chatbots/frases/<negocio>.json` (`construir`: 40, `reserva`: 25). Las reservadas se escriben antes del motor.
- [x] 2. Datos de Brasa Brava y Arco en `src/data/samples/`; el HTML de las páginas no cambia.
- [x] 3. Motor: `createBot(business).reply(text) → Reply` en `src/scripts/chatbot/engine.ts`, con pruebas en `tests/chatbots/engine.test.cjs`.
- [x] 4. Conocimiento común y de los tres negocios en `src/data/chatbots/`. Se ajusta solo con `construir`.
- [x] 5. Chat: `ChatWidget.astro`, `widget.ts`, dentro de `SampleLayout.astro`. Pruebas en navegador.
- [x] 6. Medición con `reserva` y resultados al dueño.

## Resultados de la medición

Cada ronda usa 75 frases que el bot no había visto (60 del negocio y 15 fuera de tema). Después de cada una se corrigieron las causas y se escribieron frases nuevas. **La ronda 6 es el resultado de la versión entregada: después de ella no se cambió el bot.**

| Ronda | Responde bien | Fuera de tema admitido | Se equivoca con seguridad |
|---|---|---|---|
| 1 | 57/60 (95 %) | 13/15 (86,7 %) | 3/75 (4 %) |
| 2 | 47/60 (78,3 %) | 12/15 (80 %) | 9/75 (12 %) |
| 3 | 43/60 (71,7 %) | 11/15 (73,3 %) | 5/75 (6,7 %) |
| 4 | 37/61 (60,7 %) | 13/14 (92,9 %) | 6/75 (8 %) |
| 5 | 51/60 (85 %) | 14/15 (93,3 %) | 4/75 (5,3 %) |
| **6** | **54/60 (90 %)** | **14/15 (93,3 %)** | **6/75 (8 %)** |
| Mínimo aprobado | 90 % | 90 % | máximo 3 % |

- Por negocio en la ronda 6 (mínimo 80 %): Pompón 90 %, Brasa Brava 85 %, Arco 95 %.
- **No cumple** el máximo de respuestas equivocadas con seguridad.
- En la ronda 4 una frase fuera de tema estaba mal marcada y se contó como del negocio; por eso dice 61 y 14.
- Son pocas frases y todas las escribió quien hizo el bot: con clientes reales el resultado puede ser distinto. La prueba final debe incluir frases del dueño.
- Pendiente: «tengo una muela que no me deja dormir» recibe la respuesta sobre el miedo al odontólogo y debería ser la de urgencias.

Repetir: `node tests/chatbots/medir.cjs reserva`.
