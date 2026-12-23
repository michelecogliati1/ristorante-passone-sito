import type { APIRoute } from 'astro';
import { emailValida, json, testo, variabile } from '../../lib/iscrizione';
import { copiaPreventivo } from '../../lib/portale';
import {
  paginaGrazie, destinatariStaff, emailCliente, emailStaff, inviaBrevo, leggiData, leggiMomento, leggiPeriodo, leggiPersone, leggiTipo,
  telefonoValido, testoLungo, type Richiesta,
} from '../../lib/preventivo';

// POST /api/preventivo/ — richieste dai moduli «richiesta» (piano §4).
// Prima la notifica allo staff: se fallisce il modulo lo dice e non si perde nulla.
// Poi la conferma al cliente, best effort.
// Risposte: { ok: true, grazie } oppure { ok: false, errore, campi? }.
export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let d: Record<string, unknown>;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, errore: 'corpo' }, 400);
  }

  // Honeypot: solo i programmi lo compilano. Si risponde «ok» senza fare niente.
  if (testo(d['sito-web'], 200)) return json({ ok: true, grazie: '/' });

  const tipo = leggiTipo(d.tipo);
  if (!tipo) return json({ ok: false, errore: 'tipo' }, 400);

  const r: Richiesta = {
    tipo,
    nome: testo(d.nome, 60),
    cognome: testo(d.cognome, 60),
    email: testo(d.email, 120).toLowerCase(),
    telefono: testo(d.telefono, 30),
    data: leggiData(d.data),
    periodo: leggiData(d.data) ? '' : leggiPeriodo(d.periodo),
    persone: leggiPersone(d.persone),
    momento: leggiMomento(d.momento),
    messaggio: testoLungo(d.messaggio, 2000),
    pagina: testo(d.pagina, 120).replace(/[^\w/#.-]/g, '').slice(0, 120) || '/',
    lingua: d.lingua === 'en' ? 'en' : 'it',
    visita: tipo === 'matrimonio' && d.visita === true,
  };

  const campi: string[] = [];
  if (!r.nome) campi.push('nome');
  if (!r.cognome) campi.push('cognome');
  if (!emailValida(r.email)) campi.push('email');
  if (!telefonoValido(r.telefono)) campi.push('telefono');
  // Data (o mese indicativo) e ospiti: un valore valido oppure «ancora da definire» spuntato
  if (!r.data && d['data-da-definire'] !== true) campi.push('data');
  // Preventivi: pranzo, cena o «da decidere». Le pagine delle feste e i contatti non lo chiedono
  if (d.momento !== undefined && !r.momento) campi.push('momento');
  if (!r.persone && d['persone-da-definire'] !== true) campi.push('persone');
  if (d.privacy !== true) campi.push('privacy');
  if (campi.length) return json({ ok: false, errore: 'campi', campi }, 422);

  if (!variabile('BREVO_API_KEY')) {
    console.error('[preventivo] BREVO_API_KEY non configurata su Vercel');
    return json({ ok: false, errore: 'non-configurato' }, 503);
  }

  const sito = new URL(request.url).origin;
  const mittente = { name: 'Ristorante Passone', email: variabile('BREVO_MITTENTE') || 'info@ristorantepassone.it' };

  const s = emailStaff(r, sito);
  const staff = await inviaBrevo({
    sender: { name: 'Sito Ristorante Passone', email: mittente.email },
    to: destinatariStaff(),
    replyTo: { email: r.email, name: `${r.nome} ${r.cognome}` },
    subject: s.oggetto, htmlContent: s.html, textContent: s.testo,
    tags: ['preventivo-staff', `evento-${tipo}`],
  });
  if (!staff.ok) return json({ ok: false, errore: 'invio' }, 502);

  const c = emailCliente(r, sito);
  const cliente = await inviaBrevo({
    sender: mittente,
    to: [{ email: r.email, name: `${r.nome} ${r.cognome}` }],
    replyTo: { email: 'info@ristorantepassone.it' },
    subject: c.oggetto, htmlContent: c.html, textContent: c.testo,
    tags: ['preventivo-conferma', `evento-${tipo}`],
  });
  if (tipo !== 'informazioni') await copiaPreventivo(r, cliente.ok ? { messaggioId: cliente.messaggioId, messaggioOggetto: c.oggetto } : {});
  if (!cliente.ok) console.error('[preventivo] conferma al cliente non partita', cliente.errore);

  return json({ ok: true, grazie: paginaGrazie(tipo, r.lingua ?? 'it'), conferma: cliente.ok });
};
