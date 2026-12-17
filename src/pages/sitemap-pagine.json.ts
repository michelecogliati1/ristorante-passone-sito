// Elenco delle pagine fisse della sitemap, scritto nella build per scripts/check-sitemap.mjs,
// che lo confronta con le pagine costruite e poi lo cancella (non va online).
import type { APIRoute } from 'astro';
import { pagineFisse } from '../lib/sitemap';
export const GET: APIRoute = () => new Response(JSON.stringify(pagineFisse()), { headers: { 'Content-Type': 'application/json' } });
