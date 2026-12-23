import type { APIRoute } from 'astro';
import { json, testo } from '../../lib/iscrizione';
import { giornoPortale, portaleAttivo, prenotaTavoloPortale } from '../../lib/portale';

// /api/festa/ — ponte con il portale per le feste a menù fisso.
//   GET  ?data=2027-02-14&persone=4 → servizi del giorno: si prenota online? a che ora? c'è un menù fisso?
//   POST → prenotazione del tavolo: posti, email e disdetta li gestisce il portale
export const prerender = false;
const GENERICO = { it: 'Non siamo riusciti a registrare la prenotazione. Riprova tra poco: se era già arrivata, non viene doppia.', en: 'We could not register your booking. Please try again shortly: if it had already arrived, it will not be duplicated.' };

export const GET: APIRoute = async ({ url }) => {
  const data = url.searchParams.get('data') ?? '', persone = Math.min(400, Math.max(0, Math.floor(Number(url.searchParams.get('persone'))) || 0));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return json({ ok: false }, 400);
  if (!portaleAttivo()) return json({ ok: false });
  try { return json(await giornoPortale(data, persone)); } catch (e) { console.error('[festa] portale', e instanceof Error ? e.message : e); return json({ ok: false }); }
};

export const POST: APIRoute = async ({ request }) => {
  let c: Record<string, unknown>;
  try { c = await request.json(); if (!c || typeof c !== 'object') throw 0; } catch { return json({ ok: false, messaggio: GENERICO.it }, 400); }
  const en = c.lingua === 'en';
  if (testo(c['sito-web'], 200)) return json({ ok: true, stato: 'confermata', codice: '—' });
  try {
    const r = await prenotaTavoloPortale({
      data: testo(c.data, 10), pasto: testo(c.pasto, 10), ora: testo(c.ora, 5), persone: Math.floor(Number(c.persone)),
      nome: testo(c.nome, 60), cognome: testo(c.cognome, 60), telefono: testo(c.telefono, 30), email: testo(c.email, 120).toLowerCase(),
      allergie: testo(c.allergie, 500), preferenze: testo(c.preferenze, 500), privacy: c.privacy === true, lingua: en ? 'en' : 'it',
    });
    // I messaggi del portale sono in italiano
    if (!r.ok && (en || !r.messaggio)) r.messaggio = !en ? GENERICO.it : r.campi ? 'Please check the highlighted fields and try again.' : r.errore ? 'This can no longer be booked online. Please call us or message us on WhatsApp.' : GENERICO.en;
    return json(r);
  } catch (e) {
    console.error('[festa] prenotazione', e instanceof Error ? e.message : e);
    return json({ ok: false, messaggio: GENERICO[en ? 'en' : 'it'] }, 502);
  }
};
