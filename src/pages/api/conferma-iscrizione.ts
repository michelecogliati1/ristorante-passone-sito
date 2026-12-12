import type { APIRoute } from 'astro';
import { PREFERENZE, VALIDITA_MS, chiamaBrevo, decifra, json, listaAnteprime, testo, variabile } from '../../lib/iscrizione';

// POST /api/conferma-iscrizione/ — secondo passo: arriva dalla pagina
// /grazie/iscrizione-confermata/ con il codice del link. Se il codice è
// nostro e non è scaduto, il contatto entra in Brevo nella lista delle
// anteprime (o si aggiorna, se c'era già). Confermare due volte non fa danni.
export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let d: Record<string, unknown>;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, errore: 'corpo' }, 400);
  }
  if (!variabile('BREVO_API_KEY') || variabile('ISCRIZIONE_SEGRETO').length < 32) {
    console.error('[conferma-iscrizione] variabili non configurate su Vercel');
    return json({ ok: false, errore: 'non-configurato' }, 503);
  }

  const i = decifra(testo(d.codice, 4000));
  if (!i) return json({ ok: false, errore: 'non-valido' }, 400);
  if (Date.now() - i.creata > VALIDITA_MS) return json({ ok: false, errore: 'scaduto' }, 410);

  // Tutte e quattro le preferenze, vere o false: chi si riscrive cambia le sue scelte.
  const attributi: Record<string, string | boolean> = { NOME: i.nome, COGNOME: i.cognome, WHATSAPP: i.whatsapp, OPT_IN: true };
  for (const p of PREFERENZE) attributi[p.attributo] = i.preferenze.includes(p.attributo);

  // DOUBLE_OPT-IN è l'attributo a categoria che usava il modulo sibforms (1 = Yes): si tiene
  // allineato. Se Brevo lo rifiutasse, il contatto si salva lo stesso senza.
  const contatto = (conDoi: boolean) => ({
    email: i.email,
    attributes: conDoi ? { ...attributi, 'DOUBLE_OPT-IN': 1 } : attributi,
    listIds: [listaAnteprime()],
    updateEnabled: true,
    // Ha appena confermato con il doppio opt-in: se in passato si era disiscritto, torna iscritto.
    emailBlacklisted: false,
  });
  try {
    let r = await chiamaBrevo('/contacts', contatto(true));
    if (r.status === 400) {
      console.error('[conferma-iscrizione] Brevo 400, riprovo senza DOUBLE_OPT-IN:', (await r.text()).slice(0, 300));
      r = await chiamaBrevo('/contacts', contatto(false));
    }
    // 201 creato, 204 aggiornato
    if (!r.ok) {
      console.error('[conferma-iscrizione] Brevo', r.status, (await r.text()).slice(0, 300));
      return json({ ok: false, errore: 'brevo' }, 502);
    }
    return json({ ok: true, fonte: i.fonte });
  } catch (err) {
    console.error('[conferma-iscrizione] rete', err);
    return json({ ok: false, errore: 'brevo' }, 502);
  }
};
