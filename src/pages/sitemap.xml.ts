import type { APIRoute } from 'astro';
import { projects } from '../data/projects';
import { forms } from '../data/forms';
import { brands } from '../data/brands';
export const GET: APIRoute = ({ site }) => {
  const base=import.meta.env.BASE_URL;
  const urls=[...['es','en'].flatMap(lang=>[`${lang}/`,`${lang}/chatbots/`,`${lang}/auditortech/`,`${lang}/auditortech/roadmap/`,`${lang}/auditortech/tutoriales/`,...projects.map(p=>`${lang}/proyectos/${p.id}/`),`${lang}/paginas/`,`${lang}/marcas/`,...brands.map(b=>`${lang}/marcas/${b.slug}/`)]),...forms.map(f=>`es/formularios/${f.slug}/`),'auditortech/privacidad'];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(path=>`<url><loc>${new URL(base+path,site).href}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
