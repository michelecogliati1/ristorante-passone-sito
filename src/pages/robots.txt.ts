// robots.txt, scritto alla build con l'indirizzo del sito (astro.config `site`), così al cambio
// di dominio punta da solo alla sitemap giusta. Non blocca nulla: l'indicizzazione chiusa
// la fanno i noindex (Layout e vercel.json), che i motori devono poter leggere.
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://ristorante-passone-sito.vercel.app');
  return new Response(`User-agent: *\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', base).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
