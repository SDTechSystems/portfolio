// HTML of the sample store, from its content. The static page and the browser use this same file, so
// what the panel shows is what the store shows. Every value goes through `html`, which escapes it.
import { bannerState, builtInPhotos, categories, cornerSizes, finalPrice, linkTarget, HOME, pageSlug, palettes, textOn, tints, type Banner, type Block, type Content, type Page, type Product } from '../data/samples/pompon';
import { cop } from './sample-db';
class Safe { constructor(readonly s: string) {} toString() { return this.s; } }
const escape = (v: unknown): string => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(escape).join('') : v === false || v == null ? '' : String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const html = (parts: TemplateStringsArray, ...values: unknown[]) => new Safe(parts.reduce((out, part, i) => out + escape(values[i - 1]) + part));
export type View = { content: Content; page: string; today: string; base: string; photos: (id: string) => string; slide: number; cat: string; /** Banner being edited: shown even if it is hidden or scheduled. */ banner?: string; /** Redrawn while typing: photos must not blink. */ live?: boolean };

export function photoSrc(v: Pick<View, 'base' | 'photos'>, id: string) {
  return Object.hasOwn(builtInPhotos, id) ? `${v.base}muestras/pompon/${id}.webp` : v.photos(id);
}
const photo = (v: View, id: string, alt: string, cls: string, eager = false) => {
  const src = photoSrc(v, id);
  if (!src) return html`<span class="pp-nophoto ${cls}"${alt ? html` role="img" aria-label="${alt}, sin foto"` : ''}></span>`;
  return html`<img class="${cls}" src="${src}"${id === 'hero' ? html` srcset="${v.base}muestras/pompon/hero-sm.webp 720w, ${src} 1600w" sizes="100vw"` : ''} alt="${alt}" width="900" height="900" loading="${eager || v.live ? 'eager' : 'lazy'}" decoding="${v.live ? 'sync' : 'async'}" />`;
};
const lines = (s: string) => s.split(/\n+/).filter(t => t.trim()).map(t => html`<p>${t}</p>`);
export const pageHref = (v: Pick<View, 'content'>, page: Page) => page.id === HOME ? '?' : `?pagina=${encodeURIComponent(pageSlug(v.content, page))}`;
const action = (v: View, btn: string, link: string) => {
  if (!btn.trim()) return '';
  const t = linkTarget(v.content, link), page = v.content.pages.find(p => p.id === t.page)!;
  return html`<a class="sa-btn" href="${pageHref(v, page)}${t.page === HOME ? '#tienda' : ''}" data-page="${t.page}" data-link-cat="${t.cat}">${btn}</a>`;
};
const paint = (t: keyof typeof tints) => html`--tint:${tints[t].bg};--tint-ink:${tints[t].ink}${t === 'uva' ? ';--accent:#ffffff;--on-accent:#33246b' : ''}`;

export const activeBanners = (v: View) => v.content.banners.filter(b => b.id === v.banner || bannerState(b, v.today) === 'activo');
function banners(v: View, h: string) {
  const on = activeBanners(v);
  if (!on.length) return '';
  const i = Math.min(v.slide, on.length - 1), b: Banner = on[i], H = new Safe(h);
  return html`<section class="pp-hero is-${b.layout}" style="${paint(b.tint)}" aria-label="Banner ${i + 1} de ${on.length}" data-banner="${b.id}">${photo(v, b.photo, '', 'pp-hero-img', true)}
    <div class="sa-wrap pp-hero-copy"><${H}>${b.title}</${H}>${b.text && html`<p>${b.text}</p>`}${action(v, b.btn, b.link)}</div>
    ${on.length > 1 && html`<div class="pp-dots" role="group" aria-label="Elegir banner">${on.map((x, n) => html`<button type="button" data-slide="${n}" aria-pressed="${n === i}" aria-label="Banner ${n + 1}: ${x.title}"><span></span></button>`)}</div>`}</section>`;
}
const card = (v: View, p: Product) => html`<article class="pp-card" data-product="${p.id}">${photo(v, p.photo, p.name, 'pp-photo')}${p.sale !== null && html`<span class="pp-off">Oferta</span>`}
  <h3>${p.name}</h3>${p.text && html`<p class="sa-muted">${p.text}</p>`}<p class="pp-price">${p.sale !== null && html`<s><span class="pp-sr">Antes </span>${cop(p.price)}</s> `}${cop(finalPrice(p))}</p>
  <div class="pp-sizes" role="group" aria-label="Talla de ${p.name}" data-sizes></div><p class="pp-left" data-left></p><button class="sa-btn" type="button" data-add disabled>Agregar</button></article>`;
function shop(v: View, b: Block, h: string) {
  const cats = categories(v.content), one = b.cat && cats.includes(b.cat) ? b.cat : '', H = new Safe(h);
  const rows = v.content.products.filter(p => p.visible && (!one || p.cat === one));
  return html`<section class="sa-wrap pp-shop" id="tienda" data-block="${b.id}"><div class="pp-shop-head">${b.title && html`<${H}>${b.title}</${H}>`}<label class="pp-search"><span class="pp-sr">Buscar</span><input type="search" id="pp-search" placeholder="Buscar" autocomplete="off" /></label></div>
    ${!one && cats.length > 1 && html`<div class="sa-chips" role="group" aria-label="Categorías">${['', ...cats].map(c => html`<button class="sa-chip" type="button" data-cat="${c}" aria-pressed="${c === v.cat}">${c || 'Todo'}</button>`)}</div>`}
    <div class="pp-grid">${rows.map(p => card(v, p))}</div><p class="sa-empty" id="pp-none" hidden>No encontramos nada con esa búsqueda.</p></section>`;
}
function blockHtml(v: View, b: Block, first: boolean) {
  const h = first ? 'h1' : 'h2', H = new Safe(h), title = b.title && html`<${H}>${b.title}</${H}>`;
  if (b.type === 'banners') return banners(v, h);
  if (b.type === 'productos') return shop(v, b, h);
  if (b.type === 'tabla') {
    const [head, ...rows] = b.items, cols = (['a', 'b', 'c'] as const).filter(k => b.items.some(i => i[k].trim()));
    return html`<section class="pp-tint" style="${paint(b.tint)}" data-block="${b.id}"><div class="sa-wrap pp-guide"><div class="pp-copy">${title}${lines(b.text)}</div>
      ${head && html`<table><thead><tr>${cols.map(k => html`<th scope="col">${head[k]}</th>`)}</tr></thead><tbody>${rows.map(r => html`<tr>${cols.map((k, i) => i ? html`<td>${r[k]}</td>` : html`<th scope="row">${r[k]}</th>`)}</tr>`)}</tbody></table>`}</div></section>`;
  }
  if (b.type === 'foto') return html`<section class="pp-tint" style="${paint(b.tint)}" data-block="${b.id}"><div class="sa-wrap pp-duo is-${b.side}">${photo(v, b.photo, '', 'pp-photo')}<div class="pp-copy">${title}${lines(b.text)}${action(v, b.btn, b.link)}</div></div></section>`;
  if (b.type === 'preguntas') return html`<section class="pp-tint" style="${paint(b.tint)}" data-block="${b.id}"><div class="sa-wrap pp-faq"><div class="pp-copy">${title}${lines(b.text)}</div><div>${b.items.filter(i => i.a.trim()).map(i => html`<details><summary>${i.a}</summary>${lines(i.b)}</details>`)}</div></div></section>`;
  return html`<section class="pp-tint" style="${paint(b.tint)}" data-block="${b.id}"><div class="sa-wrap pp-copy pp-text">${title}${lines(b.text)}${action(v, b.btn, b.link)}</div></section>`;
}
export function mainHtml(v: View): string {
  const page = v.content.pages.find(p => p.id === v.page)!, blocks = page.blocks.filter(b => b.visible && (b.type !== 'banners' || activeBanners(v).length));
  const top = blocks.findIndex(b => b.type === 'banners' || b.title.trim());
  // Every page needs one main heading, even when its first blocks have no title.
  return html`${top < 0 && html`<h1 class="pp-sr">${page.title}</h1>`}${blocks.length ? blocks.map((b, i) => blockHtml(v, b, i === top)) : html`<div class="sa-wrap pp-blank"><p class="sa-empty">Esta página todavía no tiene contenido.</p></div>`}`.s;
}
export const navHtml = (v: View): string => html`${v.content.pages.filter(p => p.visible && p.menu).map(p => html`<a href="${pageHref(v, p)}" data-page="${p.id}"${p.id === v.page ? html` aria-current="page"` : ''}>${p.title}</a>`)}`.s;
export const logoHtml = (v: View, height: number): string => html`<img src="${(v.content.look.logo && photoSrc(v, v.content.look.logo)) || `${v.base}marcas/pompon/logo-horizontal.svg`}" alt="" height="${height}" decoding="async" />`.s;
/** CSS variables of the chosen look. */
export function lookStyle(c: Content): string {
  const p = palettes[c.look.palette], accent = c.look.accent || p.accent, r = cornerSizes[c.look.corners];
  return `--bg:${p.bg};--ink:${p.ink};--muted:${p.muted};--accent:${accent};--on-accent:${textOn(accent)};--cart:${p.cart};--strip:${p.strip};--radius:${r}`;
}
