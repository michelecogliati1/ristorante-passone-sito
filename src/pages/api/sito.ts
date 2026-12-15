import type { APIRoute } from 'astro';
import { leggiSito } from '../../lib/cene';

// GET /api/sito/ — quello che il browser chiede dal vivo al foglio delle cene:
// - disponibilità della prossima serata (popup «Prenota online»);
// - banner e popup della testata (public/js/avvisi.js), su ogni pagina.
// Solo dati che sono già pubblici: niente clienti, niente archivio completo.
// La CDN tiene la risposta 30 secondi e intanto la rinnova; una copia vecchia si usa al
// massimo per 2 minuti (15/12/2026: con 1 giorno il primo visitatore dopo una modifica della
// soglia vedeva ancora «posti online esauriti»). L'Apps Script non regge il carico delle visite.
export const prerender = false;

export const GET: APIRoute = async () => {
  const d = await leggiSito(12000);
  const corpo = {
    ok: d.ok,
    serate: d.serate.map((s) => ({ codice: s.codice, data: s.data, disponibilita: s.disponibilita, postiOnline: s.postiOnline, maxPersone: s.maxPersone })),
    avvisi: d.avvisi,
  };
  return new Response(JSON.stringify(corpo), {
    status: d.ok ? 200 : 502,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': d.ok ? 'public, max-age=0, s-maxage=30, stale-while-revalidate=120' : 'no-store',
    },
  });
};
