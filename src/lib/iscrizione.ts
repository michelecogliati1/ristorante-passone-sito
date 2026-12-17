// ═══════════════════════════════════════════════════════════════════════
// Iscrizione alle anteprime (cene a tema, feste, regali, piatti fuori lista)
// con doppia conferma. Piano di produzione §5.
//
// Il flusso, tutto nostro: niente modulo sibforms, niente template salvati
// in Brevo. Brevo fa solo da mittente (API transazionale) e da rubrica.
//
//   1. POST /api/iscrizione/          dati controllati → email «conferma la
//                                     tua iscrizione» con un link
//   2. clic nel link                  /grazie/iscrizione-confermata/#t=…
//   3. la pagina fa POST /api/conferma-iscrizione/ con il codice → contatto
//      creato o aggiornato in Brevo, nella lista delle anteprime
//
// IL CODICE NEL LINK è cifrato (AES-256-GCM) con ISCRIZIONE_SEGRETO: dentro
// ci sono nome, email e preferenze, ma da fuori è illeggibile e non si può
// falsificare. Sta dopo il «#», quindi non arriva mai al server nei log
// delle richieste, e un antivirus della posta che apre il link per
// controllarlo non conferma niente: la conferma parte solo dal JavaScript
// della pagina, con una POST.
//
// Finché nessuno clicca, in Brevo non entra niente: chi sbaglia indirizzo
// o non conferma non diventa un contatto.
// ═══════════════════════════════════════════════════════════════════════
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { CONTATTI } from '../data/contatti';

/** Le preferenze sono gli attributi booleani già presenti in Brevo. Elenco chiuso. */
export const PREFERENZE = [
  { attributo: 'CENE_TEMA', etichetta: 'Cene a tema', nota: 'il menù e la data della prossima serata', etichettaEn: 'Themed dinners', notaEn: 'the menu and date of the next evening' },
  { attributo: 'FESTE_NAZIONALI', etichetta: 'Feste', nota: 'Natale, Capodanno, San Valentino, Pasqua…', etichettaEn: 'Celebrations', notaEn: 'Christmas, New Year’s Eve, Valentine’s Day, Easter…' },
  { attributo: 'IDEE_REGALO', etichetta: 'Idee regalo', nota: 'cesti, buoni e regali dal Passone', etichettaEn: 'Gift ideas', notaEn: 'hampers, vouchers and gifts from the Passone' },
  { attributo: 'PIATTI_FUORI_LISTA', etichetta: 'Piatti fuori lista', nota: 'i piatti di stagione, finché ci sono', etichettaEn: 'Off-menu dishes', notaEn: 'seasonal dishes, while they last' },
] as const;
export type Attributo = (typeof PREFERENZE)[number]['attributo'];

/** Da dove arriva l'iscrizione: elenco chiuso, il resto diventa «sito». */
const FONTI = ['cene-a-tema', 'piede', 'popup', 'sito'] as const;
export function leggiFonte(v: unknown): string {
  return typeof v === 'string' && (FONTI as readonly string[]).includes(v) ? v : 'sito';
}

export interface Iscrizione {
  nome: string;
  cognome: string;
  email: string;
  whatsapp: string; // +39…
  preferenze: Attributo[];
  fonte: string;
  creata: number; // ms
  /** 'en' se l'iscrizione arriva dalle pagine inglesi: email in inglese (17/12/2026) */
  lingua?: 'en';
}

/** Il link resta valido 7 giorni. */
export const VALIDITA_MS = 7 * 24 * 60 * 60 * 1000;

// ─── Lettura delle variabili ───
// import.meta.env per il contesto Astro, process.env come rete (come alla Corte).
export function variabile(nome: string): string {
  const v = (import.meta.env as Record<string, string | undefined>)[nome] ?? process.env[nome];
  return typeof v === 'string' ? v.trim() : '';
}

// ─── Pulizia dei campi ───
export function testo(v: unknown, max: number): string {
  return String(v ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
export function emailValida(v: string): boolean {
  return v.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}
/** Numero WhatsApp in forma internazionale. «351 738 7078» → «+393517387078». Vuoto se non sembra un cellulare. */
export function normalizzaWhatsapp(v: unknown): string {
  let s = String(v ?? '').trim().replace(/[\s().\/-]/g, '');
  if (s.startsWith('00')) s = '+' + s.slice(2);
  if (/^3\d{8,9}$/.test(s)) s = '+39' + s;
  return /^\+\d{8,15}$/.test(s) ? s : '';
}

// ─── Codice cifrato ───
function chiave(): Buffer {
  const segreto = variabile('ISCRIZIONE_SEGRETO');
  if (segreto.length < 32) throw new Error('ISCRIZIONE_SEGRETO assente o troppo corto');
  return createHash('sha256').update(segreto).digest();
}
const b64url = (b: Buffer) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const daB64url = (s: string) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

export function cifra(i: Iscrizione): string {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', chiave(), iv);
  const dati = Buffer.concat([c.update(JSON.stringify(i), 'utf8'), c.final()]);
  return b64url(Buffer.concat([iv, c.getAuthTag(), dati]));
}

/** Il contenuto del codice, oppure null se è stato alterato o non è nostro. */
export function decifra(codice: string): Iscrizione | null {
  try {
    const b = daB64url(codice);
    if (b.length < 29 || b.length > 4000) return null;
    const d = createDecipheriv('aes-256-gcm', chiave(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    const json = Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
    const i = JSON.parse(json) as Iscrizione;
    return typeof i?.email === 'string' && typeof i?.creata === 'number' ? i : null;
  } catch {
    return null;
  }
}

// ─── Brevo ───
const BREVO = 'https://api.brevo.com/v3';

export async function chiamaBrevo(percorso: string, corpo: unknown): Promise<Response> {
  const headers: Record<string, string> = {
    'api-key': variabile('BREVO_API_KEY'),
    'content-type': 'application/json',
    accept: 'application/json',
  };
  // Prova senza invio vero: Brevo controlla la richiesta e la scarta.
  if (variabile('BREVO_SANDBOX') === 'si') headers['X-Sib-Sandbox'] = 'drop';
  return fetch(BREVO + percorso, { method: 'POST', headers, body: JSON.stringify(corpo) });
}

export function listaAnteprime(): number {
  const n = Number(variabile('BREVO_LISTA_CENE') || '2');
  return Number.isInteger(n) && n > 0 ? n : 2;
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

// ─── Email «conferma la tua iscrizione» e «iscrizione confermata» ───
// Colori del Ristorante scritti in chiaro (nelle email non esistono variabili CSS);
// Georgia e Helvetica al posto di Marcellus e Karla; logo in PNG.
const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** La pagina intera delle email: testata amaranto con logo e titolo, il corpo (righe <tr> già in HTML), il piede. */
function paginaEmail(sito: string, titolo: string, righe: string, en = false): string {
  const fondo = (c: string) => `background-color:${c}`;
  return `<!doctype html><html lang="${en ? 'en' : 'it'}" style="color-scheme:light only"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<style>
:root{color-scheme:light only;supported-color-schemes:light only}
body,.sfondo{background-color:#F8F5EF!important}
@media (prefers-color-scheme:dark){body,.sfondo{background-color:#F8F5EF!important}.carta{background-color:#FDFBF7!important}.amaranto{background-color:#66303A!important}.inchiostro{color:#2E241E!important}.tenue{color:#5b524b!important}.oro-luce{color:#E2CF9E!important}.champagne{color:#EADCB8!important}.bottone{background-color:#8A6C36!important;color:#FFFFFF!important}}
[data-ogsb] .sfondo{background-color:#F8F5EF!important}[data-ogsb] .carta{background-color:#FDFBF7!important}[data-ogsb] .amaranto{background-color:#66303A!important}[data-ogsb] .bottone{background-color:#8A6C36!important}
[data-ogsc] .inchiostro{color:#2E241E!important}[data-ogsc] .tenue{color:#5b524b!important}[data-ogsc] .oro-luce{color:#E2CF9E!important}[data-ogsc] .champagne{color:#EADCB8!important}[data-ogsc] .bottone{color:#FFFFFF!important}
</style></head>
<body class="body sfondo" bgcolor="#F8F5EF" style="margin:0;padding:0;${fondo('#F8F5EF')}">
<table role="presentation" class="sfondo" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F8F5EF" style="${fondo('#F8F5EF')}"><tr><td style="padding:24px 12px">
<table role="presentation" class="carta" cellpadding="0" cellspacing="0" border="0" bgcolor="#FDFBF7" style="max-width:560px;width:100%;margin:0 auto;${fondo('#FDFBF7')};border:1px solid #D9CAAB">
<tr><td class="amaranto" bgcolor="#66303A" style="${fondo('#66303A')};padding:32px 28px">
  <img src="${esc(sito)}/img/brand/logo-email.png" width="200" height="78" alt="Ristorante Passone" style="display:block;border:0">
  <div class="champagne" style="margin-top:18px;font:600 11px Helvetica,Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#EADCB8">${en ? 'Passone previews' : 'Le anteprime del Passone'}</div>
  <div class="oro-luce" style="margin-top:6px;font:28px Georgia,serif;line-height:1.25;color:#E2CF9E">${esc(titolo)}</div>
</td></tr>
${righe}
<tr><td class="tenue" style="padding:16px 28px;border-top:1px solid #ECE5D5;font:12px/1.5 Helvetica,Arial,sans-serif;color:#5b524b">
  Ristorante Passone · ${esc(CONTATTI.via)}, ${esc(CONTATTI.citta)} · ${esc(CONTATTI.telefono)}
</td></tr>
</table>
</td></tr></table></body></html>`;
}

/** Le scelte nella lingua dell'iscrizione */
const scelteDi = (i: Iscrizione) => PREFERENZE.filter((p) => i.preferenze.includes(p.attributo))
  .map((p) => (i.lingua === 'en' ? { etichetta: p.etichettaEn, nota: p.notaEn } : { etichetta: p.etichetta, nota: p.nota }));
const elencoHtml = (i: Iscrizione) => scelteDi(i)
  .map((p) => `<li style="margin:0 0 6px">${esc(p.etichetta)} <span class="tenue" style="color:#5b524b">· ${esc(p.nota)}</span></li>`).join('');
const firma = `Ristorante Passone · ${CONTATTI.via}, ${CONTATTI.citta} · ${CONTATTI.telefono}`;

// Chiara anche con il tema scuro: «color-scheme: light only» (Apple Mail e chi lo rispetta),
// regole [data-ogsc]/[data-ogsb] per Outlook.com, colori ripetuti in bgcolor. Niente trucchi
// con mix-blend-mode o fondi a gradiente: in Gmail rendono il testo bianco sul bianco.
const RIGA = 'font:16px/1.6 Helvetica,Arial,sans-serif;color:#2E241E';
const RIGA_15 = 'font:15px/1.6 Helvetica,Arial,sans-serif;color:#2E241E';
const NOTA = 'font:14px/1.6 Helvetica,Arial,sans-serif;color:#5b524b';
const BOTTONE = 'display:inline-block;padding:15px 30px;border-radius:999px;background-color:#8A6C36;color:#FFFFFF;font:600 16px Helvetica,Arial,sans-serif;text-decoration:none';

export function emailConferma(i: Iscrizione, link: string, sito: string): { oggetto: string; html: string; testo: string } {
  const en = i.lingua === 'en';
  const T = en ? {
    titolo: 'Confirm your subscription',
    ciao: `Hello ${esc(i.nome)}, thank you for subscribing. Just one more step: tap the button below to confirm this address is yours.`,
    bottone: 'Confirm my subscription',
    riceverai: 'You will receive by email and WhatsApp:',
    nota: 'The link is valid for 7 days. If you did not ask to subscribe, please ignore this email: without confirmation we will not write to you.',
    oggetto: 'Confirm your subscription to the Passone previews',
    testo: [`Hello ${i.nome}, thank you for subscribing to the Ristorante Passone previews.`, '', 'To confirm, open this link (valid for 7 days):', link, '',
      'You will receive: ' + scelteDi(i).map((p) => p.etichetta).join(', ') + '.', 'If you did not ask to subscribe, please ignore this email.'],
  } : {
    titolo: 'Conferma la tua iscrizione',
    ciao: `Ciao ${esc(i.nome)}, grazie dell’iscrizione. Manca un passo: tocca il pulsante qui sotto per confermare che questo indirizzo è tuo.`,
    bottone: 'Confermo l’iscrizione',
    riceverai: 'Riceverai per email e su WhatsApp:',
    nota: 'Il link vale 7 giorni. Se non hai chiesto tu l’iscrizione, ignora questa email: senza conferma non ti scriveremo.',
    oggetto: 'Conferma la tua iscrizione alle anteprime del Passone',
    testo: [`Ciao ${i.nome}, grazie dell’iscrizione alle anteprime del Ristorante Passone.`, '', 'Per confermare apri questo link (vale 7 giorni):', link, '',
      'Riceverai: ' + scelteDi(i).map((p) => p.etichetta).join(', ') + '.', 'Se non hai chiesto tu l’iscrizione, ignora questa email.'],
  };
  const html = paginaEmail(sito, T.titolo, `<tr><td class="inchiostro" style="padding:28px 28px 8px;${RIGA}">
  ${T.ciao}
</td></tr>
<tr><td style="padding:16px 28px 8px">
  <a href="${esc(link)}" class="bottone" style="${BOTTONE}">${T.bottone}</a>
</td></tr>
<tr><td class="inchiostro" style="padding:16px 28px 0;${RIGA_15}">
  ${T.riceverai}<ul style="margin:10px 0 0;padding-left:20px">${elencoHtml(i)}</ul>
</td></tr>
<tr><td class="tenue" style="padding:20px 28px;${NOTA}">
  ${T.nota}
</td></tr>
`, en);
  return { oggetto: T.oggetto, html, testo: [...T.testo, '', firma].join('\n') };
}

/** Dopo il clic nel link: l'iscrizione è fatta. La manda /api/conferma-iscrizione/. */
export function emailBenvenuto(i: Iscrizione, sito: string): { oggetto: string; html: string; testo: string } {
  const en = i.lingua === 'en';
  const cene = `${sito}${en ? '/en-gb/themed-dinners/' : '/cene-a-tema/'}`;
  const tel = `<a href="${esc(CONTATTI.telefonoHref)}" style="color:#2E241E;font-weight:600">${esc(CONTATTI.telefono)}</a>`;
  const wa = `<a href="${esc(CONTATTI.whatsappHref)}" style="color:#2E241E;font-weight:600">WhatsApp</a>`;
  const T = en ? {
    titolo: 'Subscription confirmed',
    ciao: `Hello ${esc(i.nome)}, from today you are on the Passone previews list. We will write to you, by email and WhatsApp, as soon as there is something new:`,
    bottone: 'See the themed dinners',
    prenota: `To book, call us on ${tel} or message us on ${wa}.`,
    nota: 'You can unsubscribe whenever you like: reply to this email or use the link at the bottom of our messages.',
    oggetto: 'Subscription confirmed: the Passone previews',
    testo: [`Hello ${i.nome}, from today you are on the Ristorante Passone previews list.`, '',
      'You will receive by email and WhatsApp: ' + scelteDi(i).map((p) => p.etichetta).join(', ') + '.', `Themed dinners: ${cene}`,
      `To book: ${CONTATTI.telefono} or WhatsApp ${CONTATTI.whatsappHref}`, '', 'You can unsubscribe whenever you like: reply to this email or use the link at the bottom of our messages.'],
  } : {
    titolo: 'Iscrizione confermata',
    ciao: `Ciao ${esc(i.nome)}, da oggi sei nella lista delle anteprime del Passone. Ti scriviamo noi, per email e su WhatsApp, appena c’è qualcosa di nuovo:`,
    bottone: 'Guarda le cene a tema',
    prenota: `Per prenotare chiamaci al ${tel} o scrivici su ${wa}.`,
    nota: 'Puoi cancellarti quando vuoi: rispondi a questa email o usa il link in fondo alle nostre comunicazioni.',
    oggetto: 'Iscrizione confermata: le anteprime del Passone',
    testo: [`Ciao ${i.nome}, da oggi sei nella lista delle anteprime del Ristorante Passone.`, '',
      'Riceverai per email e su WhatsApp: ' + scelteDi(i).map((p) => p.etichetta).join(', ') + '.', `Le cene a tema: ${cene}`,
      `Per prenotare: ${CONTATTI.telefono} o WhatsApp ${CONTATTI.whatsappHref}`, '', 'Puoi cancellarti quando vuoi: rispondi a questa email o usa il link in fondo alle nostre comunicazioni.'],
  };
  const html = paginaEmail(sito, T.titolo, `<tr><td class="inchiostro" style="padding:28px 28px 8px;${RIGA}">
  ${T.ciao}
</td></tr>
<tr><td class="inchiostro" style="padding:8px 28px 0;${RIGA_15}">
  <ul style="margin:0;padding-left:20px">${elencoHtml(i)}</ul>
</td></tr>
<tr><td style="padding:20px 28px 8px">
  <a href="${esc(cene)}" class="bottone" style="${BOTTONE}">${T.bottone}</a>
</td></tr>
<tr><td class="inchiostro" style="padding:16px 28px 0;${RIGA_15}">
  ${T.prenota}
</td></tr>
<tr><td class="tenue" style="padding:20px 28px;${NOTA}">
  ${T.nota}
</td></tr>
`, en);
  return { oggetto: T.oggetto, html, testo: [...T.testo, '', firma].join('\n') };
}
