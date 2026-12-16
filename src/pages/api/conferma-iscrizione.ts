import type { APIRoute } from 'astro';
import { PREFERENZE, VALIDITA_MS, chiamaBrevo, decifra, emailBenvenuto, json, listaAnteprime, testo, variabile, type Iscrizione } from '../../lib/iscrizione';

// POST /api/conferma-iscrizione/ — secondo passo: arriva dalla pagina
// /grazie/iscrizione-confermata/ con il codice del link. Se il codice è
// nostro e non è scaduto, il contatto entra in Brevo nella lista delle
// anteprime (o si aggiorna, se c'era già) e riceve l'email «Iscrizione confermata».
// Confermare due volte non fa danni (al più arriva una seconda email di benvenuto).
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

  // DOUBLE_OPT-IN è l'attributo a categoria che usava il modulo sibforms (1 = Yes): si tiene allineato.
  // In Brevo WHATSAPP è un identificativo unico: se quel numero è già su un altro contatto (stessa
  // famiglia, o chi si riscrive con un'altra email) Brevo rifiuta tutto. In quei casi si toglie il campo
  // che dà fastidio e si salva lo stesso: l'iscrizione via email non va persa.
  const tolti = new Set<string>();
  const contatto = () => {
    const a: Record<string, string | boolean | number> = { ...attributi, 'DOUBLE_OPT-IN': 1 };
    for (const t of tolti) delete a[t];
    return { email: i.email, attributes: a, listIds: [listaAnteprime()], updateEnabled: true,
      // Ha appena confermato con il doppio opt-in: se in passato si era disiscritto, torna iscritto.
      emailBlacklisted: false };
  };
  try {
    let r = await chiamaBrevo('/contacts', contatto());
    for (let tentativo = 0; r.status === 400 && tentativo < 2; tentativo++) {
      const errore = await r.text();
      const daTogliere = /WHATSAPP/.test(errore) ? 'WHATSAPP' : /DOUBLE_OPT/.test(errore) ? 'DOUBLE_OPT-IN' : '';
      if (!daTogliere || tolti.has(daTogliere)) {
        console.error('[conferma-iscrizione] Brevo 400', errore.slice(0, 300));
        return json({ ok: false, errore: 'brevo' }, 502);
      }
      console.warn(`[conferma-iscrizione] Brevo rifiuta ${daTogliere}, salvo senza:`, errore.slice(0, 200));
      tolti.add(daTogliere);
      r = await chiamaBrevo('/contacts', contatto());
    }
    // 201 creato, 204 aggiornato
    if (!r.ok) {
      console.error('[conferma-iscrizione] Brevo', r.status, (await r.text()).slice(0, 300));
      return json({ ok: false, errore: 'brevo' }, 502);
    }
    await inviaBenvenuto(i, new URL(request.url).origin);
    return json({ ok: true, fonte: i.fonte });
  } catch (err) {
    console.error('[conferma-iscrizione] rete', err);
    return json({ ok: false, errore: 'brevo' }, 502);
  }
};

/** Email «Iscrizione confermata». Se non parte si scrive nel log: l'iscrizione resta valida. */
async function inviaBenvenuto(i: Iscrizione, sito: string): Promise<void> {
  const m = emailBenvenuto(i, sito);
  try {
    const r = await chiamaBrevo('/smtp/email', {
      sender: { name: 'Ristorante Passone', email: variabile('BREVO_MITTENTE') || 'info@ristorantepassone.it' },
      to: [{ email: i.email, name: `${i.nome} ${i.cognome}` }],
      replyTo: { email: 'info@ristorantepassone.it' },
      subject: m.oggetto,
      htmlContent: m.html,
      textContent: m.testo,
      tags: ['iscrizione-anteprime-benvenuto', `fonte-${i.fonte}`],
    });
    if (!r.ok) console.error('[conferma-iscrizione] email di benvenuto', r.status, (await r.text()).slice(0, 300));
  } catch (err) {
    console.error('[conferma-iscrizione] email di benvenuto, rete', err);
  }
}
