// Sitemap XML, generata a ogni richiesta (cache della CDN come le cene a tema).
// Le coppie hreflang IT·EN stanno nell'<head> di ogni pagina (Layout.astro), non qui: con il namespace
// xhtml dentro la sitemap Chrome la mostra come testo tutto di seguito invece dell'albero XML (17/12/2026).
// Niente foglio XSL: Chrome 156 non legge più l'XSLT.
// Dentro: l'elenco unico di src/lib/sitemap.ts (homepage, pagine costruite, feste con il menù,
// pagine inglesi, mappa del sito) e tutte le serate passate con il menù. Le serate passate non hanno link dalla
// navigazione (solo dalla mappa del sito HTML): qui ci sono perché i motori le trovino e le
// indicizzino. Le pagine «in costruzione» e quelle di servizio restano fuori (sono in noindex).
export const prerender = false;

import type { APIRoute } from 'astro';
import { pagineFisse, vociSitemap } from '../lib/sitemap';
import { festeConMenu } from '../lib/feste';
import { leggiSito, coppiaSerata } from '../lib/cene';

const xml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://ristorante-passone-sito.vercel.app');
  const [d, feste] = await Promise.all([leggiSito(), festeConMenu()]);
  const fisse = new Set(pagineFisse()); // le feste il cui menù è arrivato solo dal portale
  const righe = vociSitemap(base, [...feste.filter((href) => !fisse.has(href)).map((href) => ({ href })), ...d.passate
    .filter((p) => p.slug && p.menu.length > 0)
    .map((p) => ({ href: coppiaSerata(p).it, hrefEn: coppiaSerata(p).en, lastmod: /^\d{4}-\d{2}-\d{2}$/.test(p.data) ? p.data : undefined }))]);
  const corpo = righe
    .map((r) => `  <url><loc>${xml(new URL(r.href, base).href)}</loc>${r.lastmod ? `<lastmod>${r.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${corpo}\n</urlset>\n`, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': d.ok ? 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' : 'public, max-age=0, s-maxage=60',
    },
  });
};
