# El Tranvía Café (muestra con producto en 3D) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new sample website at `/muestras/el-tranvia/` where photoreal renders of iced coffee drinks in clear cups star: they tilt in 3D, swap with a spinning transition per drink and travel with the visitor down the page; plus a section of specialty coffee bags.

**Architecture:** A static Astro page on `SampleLayout`. Products are transparent WebP renders; a small page script sets CSS variables (pointer, scroll, chosen drink) and CSS does the 3D tilt, depth parallax, blur and transitions. Floating ingredients are plain `<img>` layers.

**Tech Stack:** Astro 5, TypeScript, CSS 3D transforms. No new npm dependencies.

**Spec:** `docs/superpowers/specs/2026-12-31-el-tranvia-cafe-3d-design.md`

## Global Constraints

- Fictional business, prices and orders; orders only open the layout's preview dialog (`data-order` / `window.sdOrder`). No network requests outside the site.
- Spanish content. Brand `el-tranvia`: Pacifico (titles), Josefin Sans (text), colours `#D7263D #8FD5C4 #FBEEDB #4A2C20`.
- `prefers-reduced-motion: reduce`: no animation loop, no floating, no auto-spin; changing origin still redraws.
- No horizontal scroll at 360, 390, 768 and 1440 px; axe WCAG 2 A/AA clean; `body` margin 0.
- Images: WebP, no text, logos or people.

## Review Focus

- Drink changed twice quickly (mid-transition) → ends on the last drink chosen, cup and page colours in agreement.
- Phone in portrait at 360 px with 150 % text → the cup never covers the text or the drink buttons.
- Slow connection → the first cup is preloaded; other cups load on demand and the swap waits for the image.
- Tab hidden or stage scrolled away → the loop stops; it resumes without a jump.
- Touch screens → the page still scrolls over the cup; no hover-only content.

---

### Task 1: Assets and registration

**Files:**
- Create: `public/muestras/el-tranvia/*.webp` (cups `vaso-<drink>` + `-sm`, bags `bolsa-<origin>`, sprites `grano-1..6`, `cereza-1..3`, `hoja-1..3`, `mandarina`, `frutos`, `chocolate`, `caramelo`, `nuez`, `durazno`, photo `finca` + `finca-sm`), `public/muestras/_fonts/pacifico-latin-400-normal.woff2`, `josefin-sans-latin-{400,600,700}-normal.woff2`
- Modify: `src/data/sites.ts` (entry `el-tranvia`, kind `landing`), `public/muestras/_fonts/README.txt`, `tools/sample-sites/covers.cjs` (slug list), `tests/software-demos.cjs` (sample list; gallery 15→16, landing 6→7)

- [ ] Convert renders and cutouts to transparent WebP; add the site entry and test counts; `npm run build` passes; commit.

### Task 2: Page, choreography and configurators

**Files:**
- Create: `src/pages/muestras/el-tranvia.astro`, `src/data/samples/el-tranvia.ts` (`drinks`, `origins`, option lists and prices)

- [ ] Markup: header, stage (hero + «A tu gusto») with a sticky product layer, drink buttons `[data-drink]`, bags section with `[data-origin]`, carta, finca band, giant-logo footer.
- [ ] Script: pointer tilt, scroll travel, drink swap, floats via CSS variables; prices in COP; order buttons fill `data-order`.
- [ ] Review Focus checks above, each verified in the browser.
- [ ] `npm run build && npm run test:demos` pass (at least `DEMO_TEST_SITES=el-tranvia` plus the gallery).
- [ ] Generate the cover with `tools/sample-sites/covers.cjs`; commit.
