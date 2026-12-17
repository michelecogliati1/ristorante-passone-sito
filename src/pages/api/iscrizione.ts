import type { APIRoute } from 'astro';
import {
  PREFERENZE, VALIDITA_MS, chiamaBrevo, cifra, emailConferma, emailValida, json,
  leggiFonte, normalizzaWhatsapp, testo, variabile, type Attributo, type Iscrizione,
} from '../../lib/iscrizione';

// POST /api/iscrizione/ — primo passo dell'iscrizione alle anteprime:
// controlla i dati e manda l'email con il link di conferma. In Brevo non
// scrive ancora niente (vedi src/lib/iscrizione.ts).
//
// Risposte: { ok: true } oppure { ok: false, errore, campi? }. Il modulo
// mostra un messaggio per ogni errore; i dettagli tecnici restano nei log.
export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let d: Record<string, unknown>;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, errore: 'corpo' }, 400);
  }

  // Honeypot: un campo nascosto che solo i programmi compilano. Si risponde «ok» senza fare niente.
  if (testo(d['sito-web'], 200)) return json({ ok: true });

  const nome = testo(d.nome, 60);
  const cognome = testo(d.cognome, 60);
  const email = testo(d.email, 120).toLowerCase();
  const whatsapp = normalizzaWhatsapp(d.whatsapp);
  const scelte = (d.preferenze && typeof d.preferenze === 'object' ? d.preferenze : {}) as Record<string, unknown>;
  // Solo gli attributi dell'elenco chiuso: un nome arrivato da fuori non diventa mai un attributo.
  const preferenze = PREFERENZE.filter((p) => scelte[p.attributo] === true).map((p) => p.attributo) as Attributo[];

  const campi: string[] = [];
  if (!nome) campi.push('nome');
  if (!cognome) campi.push('cognome');
  if (!emailValida(email)) campi.push('email');
  if (!whatsapp) campi.push('whatsapp');
  if (!preferenze.length) campi.push('preferenze');
  if (d.privacy !== true) campi.push('privacy');
  if (campi.length) return json({ ok: false, errore: 'campi', campi }, 422);

  if (!variabile('BREVO_API_KEY') || variabile('ISCRIZIONE_SEGRETO').length < 32) {
    console.error('[iscrizione] BREVO_API_KEY o ISCRIZIONE_SEGRETO non configurati su Vercel');
    return json({ ok: false, errore: 'non-configurato' }, 503);
  }

  const iscrizione: Iscrizione = { nome, cognome, email, whatsapp, preferenze, fonte: leggiFonte(d.fonte), creata: Date.now(), ...(d.lingua === 'en' ? { lingua: 'en' as const } : {}) };
  // L'indirizzo del sito è quello da cui arriva la richiesta: staging oggi, dominio vero dopo i DNS.
  const sito = new URL(request.url).origin;
  const link = `${sito}${iscrizione.lingua === 'en' ? '/en-gb/thank-you/previews-confirmed/' : '/grazie/iscrizione-confermata/'}#t=${cifra(iscrizione)}`;
  const m = emailConferma(iscrizione, link, sito);

  try {
    const r = await chiamaBrevo('/smtp/email', {
      sender: { name: 'Ristorante Passone', email: variabile('BREVO_MITTENTE') || 'info@ristorantepassone.it' },
      to: [{ email, name: `${nome} ${cognome}` }],
      replyTo: { email: 'info@ristorantepassone.it' },
      subject: m.oggetto,
      htmlContent: m.html,
      textContent: m.testo,
      tags: ['iscrizione-anteprime-conferma', `fonte-${iscrizione.fonte}`],
    });
    if (!r.ok) {
      console.error('[iscrizione] Brevo', r.status, (await r.text()).slice(0, 300));
      return json({ ok: false, errore: 'invio' }, 502);
    }
  } catch (err) {
    console.error('[iscrizione] rete', err);
    return json({ ok: false, errore: 'invio' }, 502);
  }

  return json({ ok: true, scade: new Date(iscrizione.creata + VALIDITA_MS).toISOString() });
};
