// Sitemap XML, generata a ogni richiesta (cache della CDN come le cene a tema).
// Dentro: homepage, le pagine costruite davvero (COSTRUITE in src/data/navigazione.ts), la mappa
// del sito e tutte le serate passate con il menù. Le serate passate non hanno link dalla
// navigazione (solo dalla mappa del sito HTML): qui ci sono perché i motori le trovino e le
// indicizzino. Le pagine «in costruzione» e quelle di servizio restano fuori (sono in noindex).
export const prerender = false;

import type { APIRoute } from 'astro';
import { COSTRUITE } from '../data/navigazione';
import { leggiSito } from '../lib/cene';

const xml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://ristorante-passone-sito.vercel.app');
  const d = await leggiSito();
  const righe: { href: string; lastmod?: string }[] = [
    { href: '/' },
    ...COSTRUITE.map((href) => ({ href })),
    { href: '/sitemap/' },
    ...d.passate
      .filter((p) => p.slug && p.menu.length > 0)
      .map((p) => ({ href: `/cene-a-tema/${p.slug}/`, lastmod: /^\d{4}-\d{2}-\d{2}$/.test(p.data) ? p.data : undefined })),
  ];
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
