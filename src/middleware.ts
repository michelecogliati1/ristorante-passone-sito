// ═══════════════════════════════════════════════════════════════════════
// Rifinitura dell'HTML di ogni pagina, dall'audit SEO del 17/12/2026. Gira sulle pagine
// statiche durante la build e sulle pagine server (cene, menù, comunioni…) a ogni richiesta.
//
// 1. IMMAGINI RESPONSIVE: ogni <img src="/img/…"> senza srcset riceve le versioni ridotte
//    fatte da scripts/varianti-immagini.mjs (elenco in src/data/immagini-varianti.json) e un
//    sizes: 100vw su mobile, la larghezza dell'attributo width su desktop.
// 2. BRICIOLE: le <nav class="briciole"> diventano anche BreadcrumbList in JSON-LD.
// 3. CONDIVISIONE: se la pagina non ha scelto un'immagine (resta il logo), og:image diventa la
//    foto della hero (l'<img fetchpriority="high">).
// Le pagine di servizio (data-indice="no") ricevono solo il punto 1.
// ═══════════════════════════════════════════════════════════════════════
import { defineMiddleware } from 'astro:middleware';
import VARIANTI from './data/immagini-varianti.json';

type Varianti = Record<string, { w: number; v: [number, string][] }>;
const ELENCO = VARIANTI as Varianti;
const OG_PREDEFINITA = '/img/brand/condivisione.png';

const attributo = (tag: string, nome: string) => tag.match(new RegExp(`\\s${nome}="([^"]*)"`))?.[1];

const ENTITA: Record<string, string> = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>', '&#x27;': "'" };
const testo = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&(amp|quot|#39|lt|gt|#x27);/g, (e) => ENTITA[e] ?? e).replace(/\s+/g, ' ').trim();

function immaginiResponsive(html: string) {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    if (/\ssrcset=/.test(tag)) return tag;
    const src = attributo(tag, 'src');
    const voce = src && ELENCO[src];
    if (!voce) return tag;
    const srcset = [...voce.v.map(([w, u]) => `${u} ${w}w`), `${src} ${voce.w}w`].join(', ');
    const larghezza = Number(attributo(tag, 'width')) || voce.w;
    const sizes = `(max-width: 900px) 100vw, ${Math.min(larghezza, voce.w)}px`;
    return tag.replace(/\s*\/?>$/, ` srcset="${srcset}" sizes="${sizes}">`);
  });
}

function briciole(html: string, base: string) {
  const nav = html.match(/<nav class="briciole"[^>]*>([\s\S]*?)<\/nav>/);
  if (!nav) return null;
  const voci = [...nav[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => {
    const href = m[1].match(/href="([^"]+)"/)?.[1];
    return { nome: testo(m[1]), url: href ? new URL(href, base).href : base };
  }).filter((v) => v.nome);
  if (voci.length < 2) return null;
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: voci.map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: v.nome, item: v.url })),
  }).replace(/</g, '\\u003c');
}

function condivisione(html: string, base: string) {
  if (!html.includes(`${OG_PREDEFINITA}"`)) return html;
  const hero = html.match(/<img\b[^>]*fetchpriority="high"[^>]*>/)?.[0];
  const src = hero && attributo(hero, 'src');
  if (!src || !src.startsWith('/img/')) return html;
  const alt = attributo(hero!, 'alt');
  let out = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${new URL(src, base).href}$2`);
  if (alt) out = out.replace(/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${alt}$2`);
  return out;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const risposta = await next();
  if (!(risposta.headers.get('content-type') || '').includes('text/html')) return risposta;
  let html = await risposta.text();
  html = immaginiResponsive(html);
  if (/<html[^>]*data-indice="si"/.test(html)) {
    const base = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1] || context.url.href;
    html = condivisione(html, base);
    // Con Astro.rewrite (pagine inglesi) il middleware passa due volte: le briciole si aggiungono una volta sola
    const lista = html.includes('"BreadcrumbList"') ? null : briciole(html, base);
    if (lista) html = html.replace('</head>', `<script type="application/ld+json">${lista}</script></head>`);
  }
  return new Response(html, { status: risposta.status, statusText: risposta.statusText, headers: risposta.headers });
});
