// ═══════════════════════════════════════════════════════════════════════
// Richieste di preventivo (matrimoni ed eventi) e messaggi dei contatti. Piano di produzione §4.
// Matrimoni (18/12/2026, voce f57): preventivo per tutti, con la visita a sale e giardini facoltativa.
//
// Un solo endpoint, POST /api/preventivo/, per tutti i moduli «richiesta».
// Brevo fa solo da mittente (API transazionale): l'HTML delle email si
// compone qui, nessun template da tenere allineato a mano.
//
//   1. notifica allo staff (PREVENTIVO_RECIPIENTS, se manca
//      info@ristorantepassone.it) con replyTo = cliente: si risponde a lui
//   2. conferma al cliente con il riepilogo: best effort, se fallisce la
//      richiesta è comunque arrivata
//
// Il tipo arriva dal modulo ed è confrontato con un elenco chiuso: un
// valore sconosciuto viene rifiutato, mai usato.
// ═══════════════════════════════════════════════════════════════════════
import { CONTATTI } from '../data/contatti';
import { chiamaBrevo, variabile } from './iscrizione';
import { percorsoEn } from '../i18n/rotte';

interface DatiTipo {
  etichetta: string; oggetto: string; occhiello: string; titolo: string; intro: string; grazie: string;
  occhielloStaff: string; richiestaStaff: string; daFare: string;
  /** etichetta della data nel riepilogo */
  data: string;
  /** voce del riepilogo col nome del tipo: «Evento» (default) o «Motivo» per i contatti */
  voce?: string;
}

/** Preventivo di un evento: stesso schema per tutti, cambiano solo nome e pagina di ringraziamento. */
function evento(etichetta: string, nome: string, slug: string): DatiTipo {
  return {
    etichetta,
    oggetto: `Preventivo ${etichetta}`,
    occhiello: 'Eventi al Passone',
    titolo: 'Abbiamo ricevuto la tua richiesta',
    intro: `grazie: la richiesta di preventivo per ${nome} è arrivata. Ti mandiamo al più presto una proposta con il menù e la sala più adatti.`,
    grazie: `/grazie/preventivo-${slug}/`,
    occhielloStaff: `Richiesta di preventivo · ${etichetta}`,
    richiestaStaff: `Richiesta di preventivo per ${nome}.`,
    daFare: 'manda la proposta (menù e sala) al più presto, oppure chiama il cliente.',
    data: 'Data indicativa',
  };
}

/** Messaggio dalla pagina Contatti: un motivo generico, risposta dallo staff. Pagina di ringraziamento unica. */
function contatto(etichetta: string, richiestaStaff: string, daFare: string, intro: string): DatiTipo {
  return {
    etichetta,
    oggetto: `Contatto dal sito · ${etichetta}`,
    occhiello: 'Ristorante Passone',
    titolo: 'Abbiamo ricevuto il tuo messaggio',
    intro,
    grazie: '/grazie/contatto/',
    occhielloStaff: `Messaggio dal sito · ${etichetta}`,
    richiestaStaff, daFare,
    data: 'Data indicativa',
    voce: 'Motivo',
  };
}

/** Prenotazione dalla pagina di una festa (/natale/, /capodanno/…): come il tavolo dei contatti. */
function festa(nome: string): DatiTipo {
  return {
    ...contatto(`Prenotazione ${nome}`, `Richiesta di prenotazione per ${nome} dalla pagina della festa.`,
      'conferma il tavolo al cliente, meglio con una telefonata. Finché non rispondi la prenotazione non è confermata.',
      `grazie: la richiesta per ${nome} è arrivata. Ti confermiamo noi il tavolo, per telefono o per email: finché non ti rispondiamo la prenotazione non è ancora confermata.`),
    voce: 'Festa', data: 'Data',
  };
}

/** Elenco chiuso dei tipi: matrimonio (preventivo, visita facoltativa) e i tipi di evento della sezione 04 del Figma. */
export const TIPI = {
  matrimonio: {
    etichetta: 'Matrimonio',
    oggetto: 'Preventivo matrimonio',
    occhiello: 'Matrimoni al Passone',
    titolo: 'Abbiamo ricevuto la tua richiesta',
    intro: 'grazie: la richiesta di preventivo per il matrimonio è arrivata. Ti mandiamo al più presto alcuni esempi di menù e i prezzi indicativi dei servizi.',
    grazie: '/grazie/preventivo-matrimonio/',
    // Email allo staff: si capisce subito che è un preventivo; se la coppia vuole la visita, lo aggiunge testiMatrimonio()
    occhielloStaff: 'Richiesta di preventivo · Matrimonio',
    richiestaStaff: 'Richiesta di preventivo per un matrimonio.',
    daFare: 'manda alla coppia esempi di menù e i prezzi indicativi dei servizi, al più presto.',
    data: 'Data del matrimonio',
  },
  comunione: evento('Comunione', 'la Prima Comunione', 'comunione'),
  cresima: evento('Cresima', 'la Cresima', 'cresima'),
  battesimo: evento('Battesimo', 'il Battesimo', 'battesimo'),
  anniversario: evento('Anniversario', 'l’anniversario', 'anniversario'),
  laurea: evento('Laurea', 'la festa di laurea', 'laurea'),
  compleanno: evento('Compleanno', 'il compleanno', 'compleanno'),
  aziendale: evento('Meeting o cena aziendale', 'il meeting o la cena aziendale', 'aziendale'),
  evento: evento('Altro evento', 'il tuo evento', 'evento'),
  // Motivi propri della pagina Contatti (17/12/2026): tavolo e informazioni. Matrimonio ed eventi
  // usano i tipi qui sopra, così arrivano allo staff come le richieste delle pagine dedicate.
  tavolo: contatto('Prenotare un tavolo', 'Richiesta di un tavolo dal modulo dei contatti.',
    'conferma il tavolo o proponi un altro orario, meglio con una telefonata. Finché non rispondi la prenotazione non è confermata.',
    'grazie: la richiesta per il tavolo è arrivata. Ti confermiamo noi la prenotazione, per telefono o per email: finché non ti rispondiamo il tavolo non è ancora confermato. Per stasera o domani è meglio chiamarci.'),
  informazioni: contatto('Informazioni', 'Richiesta di informazioni dal modulo dei contatti.',
    'rispondi al più presto.',
    'grazie: il tuo messaggio è arrivato. Ti rispondiamo al più presto.'),
  // Feste dell'anno (src/data/feste.ts): una voce per indirizzo
  natale: festa('il pranzo di Natale'),
  capodanno: festa('il cenone dell’Ultimo dell’anno'),
  'san-valentino': festa('San Valentino'),
  pasqua: festa('il pranzo di Pasqua'),
  ferragosto: festa('Ferragosto'),
} satisfies Record<string, DatiTipo>;
export type Tipo = keyof typeof TIPI;

// ─── Inglese (17/12/2026): la conferma al cliente nella lingua della pagina. L'email allo staff resta
// in italiano, con la riga «Lingua: inglese» per rispondere in inglese.
interface TestiEn { etichetta: string; occhiello: string; titolo: string; intro: string; data: string; voce?: string }
const evEn = (etichetta: string, nome: string): TestiEn => ({
  etichetta, occhiello: 'Events at the Passone', titolo: 'We have received your request',
  intro: `thank you: your quote request for ${nome} has arrived. We will send you a proposal with the most suitable menu and room as soon as possible.`,
  data: 'Approximate date',
});
const contEn = (etichetta: string, intro: string): TestiEn => ({
  etichetta, occhiello: 'Ristorante Passone', titolo: 'We have received your message', intro, data: 'Approximate date', voce: 'Reason',
});
const festaEn = (nome: string): TestiEn => ({
  ...contEn(`Booking · ${nome}`, `thank you: your request for ${nome} has arrived. We will confirm your table by phone or email: until we reply, the booking is not yet confirmed.`),
  voce: 'Occasion', data: 'Date',
});
const TIPI_EN: Record<Tipo, TestiEn> = {
  matrimonio: { etichetta: 'Wedding', occhiello: 'Weddings at the Passone', titolo: 'We have received your request',
    intro: 'thank you: your wedding quote request has arrived. We will send you some sample menus and indicative prices for our services as soon as possible.', data: 'Wedding date' },
  comunione: evEn('First Communion', 'the First Communion'),
  cresima: evEn('Confirmation', 'the Confirmation'),
  battesimo: evEn('Christening', 'the christening'),
  anniversario: evEn('Anniversary', 'the anniversary'),
  laurea: evEn('Graduation', 'the graduation party'),
  compleanno: evEn('Birthday', 'the birthday'),
  aziendale: evEn('Meeting or corporate dinner', 'the meeting or corporate dinner'),
  evento: evEn('Other event', 'your event'),
  tavolo: contEn('Booking a table', 'thank you: your table request has arrived. We will confirm your booking by phone or email: until we reply, the table is not yet confirmed. For tonight or tomorrow, it is best to call us.'),
  informazioni: contEn('Information', 'thank you: your message has arrived. We will reply as soon as possible.'),
  natale: festaEn('Christmas lunch'),
  capodanno: festaEn('the New Year’s Eve dinner'),
  'san-valentino': festaEn('Valentine’s Day'),
  pasqua: festaEn('Easter lunch'),
  ferragosto: festaEn('Ferragosto'),
};
/** Pagina di ringraziamento nella lingua del modulo */
export const paginaGrazie = (tipo: Tipo, lingua: 'it' | 'en') => lingua === 'en' ? percorsoEn(TIPI[tipo].grazie) : TIPI[tipo].grazie;
/** Testi del tipo, con le aggiunte per la visita a sale e giardini (solo matrimoni). */
function testi(r: Richiesta): DatiTipo {
  const t: DatiTipo = TIPI[r.tipo];
  if (r.tipo !== 'matrimonio' || !r.visita) return t;
  return {
    ...t,
    oggetto: 'Preventivo matrimonio + visita',
    occhielloStaff: 'Preventivo e visita · Matrimonio',
    richiestaStaff: 'Richiesta di preventivo per un matrimonio: la coppia vuole anche visitare sale e giardini.',
    daFare: 'chiama la coppia per fissare giorno e ora della visita, e manda esempi di menù e prezzi indicativi dei servizi.',
    intro: `${t.intro} Ti chiamiamo anche per fissare insieme il giorno della visita a sale e giardini.`,
  };
}
const INTRO_VISITA_EN = ' We will also call you to arrange a day to visit the rooms and gardens together.';

export function leggiTipo(v: unknown): Tipo | null {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(TIPI, v) ? (v as Tipo) : null;
}

export interface Richiesta {
  tipo: Tipo;
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  data: string;      // gg/mm/aaaa oppure ''
  periodo?: string;  // mese indicativo, «maggio 2027», solo senza data
  persone: number;   // 0 = non indicato
  momento: string;   // «Pranzo», «Cena», «Da decidere» (preventivi) o '' (feste e contatti)
  messaggio: string;
  pagina: string;    // percorso da cui arriva, per lo staff
  lingua?: 'it' | 'en';
  /** Matrimoni: la coppia vuole anche visitare sale e giardini */
  visita?: boolean;
}

/** Messaggio libero: tiene gli a capo, toglie i caratteri di controllo. */
export function testoLungo(v: unknown, max: number): string {
  return String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}
/** «2027-06-12» dal campo date → «12/06/2027». Solo date vere, da oggi a cinque anni. */
export function leggiData(v: unknown): string {
  const m = typeof v === 'string' ? v.match(/^(\d{4})-(\d{2})-(\d{2})$/) : null;
  if (!m) return '';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCDate() !== +m[3]) return '';
  const oggi = Date.now() - 86400000;
  if (d.getTime() < oggi || d.getTime() > oggi + 5 * 366 * 86400000) return '';
  return `${m[3]}/${m[2]}/${m[1]}`;
}
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
/** Mese indicativo scelto nel modulo: «maggio 2027». Elenco chiuso. */
export function leggiPeriodo(v: unknown): string {
  const m = typeof v === 'string' ? v.match(/^([a-z]+) (20\d{2})$/) : null;
  return m && MESI.includes(m[1]) ? m[0] : '';
}
/** «domenica 9 maggio 2027» oppure «maggio 2027 (periodo indicativo)» */
function dataEstesa(r: Richiesta, lg: 'it' | 'en' = 'it'): string {
  const f = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lg === 'en' ? 'en-GB' : 'it-IT', { ...o, timeZone: 'UTC' }).format(d);
  if (r.data) { const [g, m, a] = r.data.split('/').map(Number); return f(new Date(Date.UTC(a, m - 1, g)), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  if (!r.periodo) return '';
  const [m, a] = r.periodo.split(' ');
  return f(new Date(Date.UTC(+a, MESI.indexOf(m), 1)), { month: 'long', year: 'numeric' }) + (lg === 'en' ? ' (approximate)' : ' (periodo indicativo)');
}
export function leggiPersone(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 1 && n <= 1000 ? n : 0;
}
/** Pranzo o cena: elenco chiuso, qualsiasi altro valore diventa ''. */
export function leggiMomento(v: unknown): string {
  return v === 'pranzo' ? 'Pranzo' : v === 'cena' ? 'Cena' : v === 'da-decidere' ? 'Da decidere' : '';
}
export function telefonoValido(v: string): boolean {
  return /^[+\d][\d\s./-]{5,24}$/.test(v) && v.replace(/\D/g, '').length >= 6;
}

export function destinatariStaff(): { email: string }[] {
  const lista = variabile('PREVENTIVO_RECIPIENTS').split(/[,;\s]+/).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e));
  return (lista.length ? lista : ['info@ristorantepassone.it']).map((email) => ({ email }));
}

/** Invio con un solo nuovo tentativo su 429 e 5xx. Restituisce lo stato e un codice d'errore leggibile nei log. */
export async function inviaBrevo(corpo: unknown): Promise<{ ok: boolean; stato: number; errore?: string; messaggioId?: string }> {
  for (let tentativo = 0; tentativo < 2; tentativo++) {
    try {
      const r = await chiamaBrevo('/smtp/email', corpo);
      if (r.ok) return { ok: true, stato: r.status, messaggioId: (await r.json().catch(() => null))?.messageId };
      const dettaglio = (await r.text()).slice(0, 300);
      const errore = r.status === 401 && /ip/i.test(dettaglio) ? 'BREVO_IP_BLOCKED'
        : r.status === 401 ? 'BREVO_CHIAVE' : r.status === 402 ? 'BREVO_QUOTA'
        : r.status === 429 ? 'BREVO_LIMITE' : r.status >= 500 ? 'BREVO_SERVER' : 'BREVO_RICHIESTA';
      console.error('[preventivo]', errore, r.status, dettaglio);
      if (!(r.status === 429 || r.status >= 500) || tentativo) return { ok: false, stato: r.status, errore };
    } catch (err) {
      console.error('[preventivo] rete', err);
      if (tentativo) return { ok: false, stato: 0, errore: 'RETE' };
    }
    await new Promise((ok) => setTimeout(ok, 800));
  }
  return { ok: false, stato: 0, errore: 'RETE' };
}

// ─── Email ───
const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const a_capo = (v: string) => esc(v).replace(/\n/g, '<br>');

function righe(r: Richiesta, cliente = false): [string, string][] {
  if (cliente && r.lingua === 'en') {
    const e = TIPI_EN[r.tipo];
    return [
      ['Name', `${r.nome} ${r.cognome}`],
      ['Email', r.email],
      ['Phone', r.telefono],
      ...(r.tipo === 'matrimonio' ? [] : [[e.voce ?? 'Event', e.etichetta] as [string, string]]),
      ...(r.tipo === 'informazioni' ? [] : [[e.data, dataEstesa(r, 'en') || 'not decided yet'] as [string, string]]),
      ...(r.momento ? [['Lunch or dinner', r.momento === 'Pranzo' ? 'Lunch' : r.momento === 'Cena' ? 'Dinner' : 'not decided yet'] as [string, string]] : []),
      ...(r.tipo === 'informazioni' ? [] : [['Number of guests', r.persone ? String(r.persone) : 'not decided yet'] as [string, string]]),
      ...(r.tipo === 'matrimonio' ? [['Visit to rooms and gardens', r.visita ? 'yes' : 'no'] as [string, string]] : []),
    ];
  }
  return [
    ['Nome', `${r.nome} ${r.cognome}`],
    ['Email', r.email],
    ['Telefono', r.telefono],
    ...(r.tipo === 'matrimonio' ? [] : [[(TIPI[r.tipo] as DatiTipo).voce ?? 'Evento', TIPI[r.tipo].etichetta] as [string, string]]),
    ...(r.tipo === 'informazioni' ? [] : [[TIPI[r.tipo].data, dataEstesa(r) || 'ancora da definire'] as [string, string]]),
    ...(r.momento ? [['Pranzo o cena', r.momento] as [string, string]] : []),
    ...(r.tipo === 'informazioni' ? [] : [['Numero ospiti', r.persone ? String(r.persone) : 'ancora da definire'] as [string, string]]),
    ...(r.tipo === 'matrimonio' ? [['Visita a sale e giardini', r.visita ? 'sì' : 'no'] as [string, string]] : []),
    ...(r.lingua === 'en' ? [['Lingua', 'inglese (rispondi in inglese)'] as [string, string]] : []),
  ];
}
function tabella(r: Richiesta, cliente = false): string {
  return righe(r, cliente).map(([k, v]) =>
    `<tr><td class="tenue" style="padding:6px 14px 6px 0;font:14px Helvetica,Arial,sans-serif;color:#5b524b;white-space:nowrap;vertical-align:top">${k}</td>` +
    `<td class="inchiostro" style="padding:6px 0;font:600 15px Helvetica,Arial,sans-serif;color:#2E241E">${esc(v)}</td></tr>`).join('');
}

/** Guscio comune: chiaro anche col tema scuro, colori del Ristorante, Georgia e Helvetica. */
function guscio(sito: string, occhiello: string, titolo: string, corpo: string, lingua = 'it'): string {
  const f = (c: string) => `background-color:${c}`;
  return `<!doctype html><html lang="${lingua}" style="color-scheme:light only"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<style>
:root{color-scheme:light only;supported-color-schemes:light only}
body,.sfondo{background-color:#F8F5EF!important}
@media (prefers-color-scheme:dark){body,.sfondo{background-color:#F8F5EF!important}.carta{background-color:#FDFBF7!important}.amaranto{background-color:#66303A!important}.inchiostro{color:#2E241E!important}.tenue{color:#5b524b!important}.oro-luce{color:#E2CF9E!important}.champagne{color:#EADCB8!important}.lino{background-color:#F1E8D6!important}.oro{color:#6E5329!important}.bottone{background-color:#8A6C36!important;color:#FFFFFF!important}}
[data-ogsb] .sfondo{background-color:#F8F5EF!important}[data-ogsb] .carta{background-color:#FDFBF7!important}[data-ogsb] .amaranto{background-color:#66303A!important}[data-ogsb] .bottone{background-color:#8A6C36!important}
[data-ogsc] .inchiostro{color:#2E241E!important}[data-ogsc] .tenue{color:#5b524b!important}[data-ogsc] .oro-luce{color:#E2CF9E!important}[data-ogsc] .champagne{color:#EADCB8!important}[data-ogsc] .bottone{color:#FFFFFF!important}
</style></head>
<body class="body sfondo" bgcolor="#F8F5EF" style="margin:0;padding:0;${f('#F8F5EF')}">
<table role="presentation" class="sfondo" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F8F5EF" style="${f('#F8F5EF')}"><tr><td style="padding:24px 12px">
<table role="presentation" class="carta" cellpadding="0" cellspacing="0" border="0" bgcolor="#FDFBF7" style="max-width:560px;width:100%;margin:0 auto;${f('#FDFBF7')};border:1px solid #D9CAAB">
<tr><td class="amaranto" bgcolor="#66303A" style="${f('#66303A')};padding:32px 28px">
  <img src="${esc(sito)}/img/brand/logo-email.png" width="200" height="78" alt="Ristorante Passone" style="display:block;border:0">
  <div class="champagne" style="margin-top:18px;font:600 11px Helvetica,Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#EADCB8">${esc(occhiello)}</div>
  <div class="oro-luce" style="margin-top:6px;font:28px Georgia,serif;line-height:1.25;color:#E2CF9E">${esc(titolo)}</div>
</td></tr>
${corpo}
<tr><td class="tenue" style="padding:16px 28px;border-top:1px solid #ECE5D5;font:12px/1.5 Helvetica,Arial,sans-serif;color:#5b524b">
  Ristorante Passone · ${esc(CONTATTI.via)}, ${esc(CONTATTI.citta)} · ${esc(CONTATTI.telefono)}
</td></tr>
</table>
</td></tr></table></body></html>`;
}

export function emailStaff(r: Richiesta, sito: string): { oggetto: string; html: string; testo: string } {
  const t = testi(r);
  const oggetto = [t.oggetto, `${r.nome} ${r.cognome}`, r.tipo === 'informazioni' ? '' : r.data || r.periodo || 'data da definire', r.persone ? `${r.persone} persone` : ''].filter(Boolean).join(' - ');
  const corpo = `
<tr><td class="inchiostro" style="padding:24px 28px 4px;font:15px/1.6 Helvetica,Arial,sans-serif;color:#2E241E">
  <b>${esc(t.richiestaStaff)}</b>
</td></tr>
<tr><td style="padding:12px 28px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  <td class="lino" bgcolor="#F1E8D6" style="background-color:#F1E8D6;border-left:3px solid #8A6C36;padding:14px 16px;font:15px/1.55 Helvetica,Arial,sans-serif;color:#2E241E">
    <div class="oro" style="font:600 11px Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6E5329;margin-bottom:4px">Da fare</div>
    <span class="inchiostro">${esc(t.daFare)}</span> Rispondi a questa email per scrivere direttamente al cliente, oppure chiamalo.
  </td></tr></table></td></tr>
<tr><td style="padding:12px 28px"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${tabella(r)}</table></td></tr>
${r.messaggio ? `<tr><td class="inchiostro" style="padding:8px 28px 20px;font:15px/1.6 Helvetica,Arial,sans-serif;color:#2E241E"><div class="tenue" style="font:600 11px Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5b524b;margin-bottom:6px">Messaggio</div>${a_capo(r.messaggio)}</td></tr>` : ''}
<tr><td class="tenue" style="padding:0 28px 20px;font:12px/1.5 Helvetica,Arial,sans-serif;color:#5b524b">Inviata da ${esc(sito + r.pagina)}</td></tr>`;
  const testo = [t.richiestaStaff, '', `Da fare: ${t.daFare}`, '', ...righe(r).map(([k, v]) => `${k}: ${v}`),
    ...(r.messaggio ? ['', 'Messaggio:', r.messaggio] : []), '', `Inviata da ${sito}${r.pagina}`].join('\n');
  return { oggetto, html: guscio(sito, t.occhielloStaff, `${r.nome} ${r.cognome}`, corpo), testo };
}

export function emailCliente(r: Richiesta, sito: string): { oggetto: string; html: string; testo: string } {
  if (r.lingua === 'en') return emailClienteEn(r, sito);
  const t = testi(r);
  const corpo = `
<tr><td class="inchiostro" style="padding:28px 28px 8px;font:16px/1.6 Helvetica,Arial,sans-serif;color:#2E241E">
  Ciao ${esc(r.nome)}, ${esc(t.intro)}
</td></tr>
<tr><td style="padding:12px 28px"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${tabella(r)}</table></td></tr>
${r.messaggio ? `<tr><td class="inchiostro" style="padding:4px 28px 12px;font:15px/1.6 Helvetica,Arial,sans-serif;color:#2E241E"><div class="tenue" style="font:600 11px Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5b524b;margin-bottom:6px">Il tuo messaggio</div>${a_capo(r.messaggio)}</td></tr>` : ''}
<tr><td class="inchiostro" style="padding:16px 28px 8px;font:15px/1.6 Helvetica,Arial,sans-serif;color:#2E241E">Preferisci parlarci subito?</td></tr>
<tr><td style="padding:8px 28px 24px">
  <a href="${esc(CONTATTI.telefonoHref)}" class="bottone" style="display:inline-block;margin:0 8px 8px 0;padding:13px 24px;border-radius:999px;background-color:#8A6C36;color:#FFFFFF;font:600 15px Helvetica,Arial,sans-serif;text-decoration:none">Chiama ${esc(CONTATTI.telefono)}</a>
  <a href="${esc(CONTATTI.whatsappHref)}" style="display:inline-block;margin:0 0 8px;padding:12px 23px;border-radius:999px;border:1px solid #8A6C36;color:#6E5329;font:600 15px Helvetica,Arial,sans-serif;text-decoration:none">Scrivici su WhatsApp</a>
</td></tr>`;
  const testo = [`Ciao ${r.nome}, ${t.intro}`, '', ...righe(r).map(([k, v]) => `${k}: ${v}`),
    ...(r.messaggio ? ['', 'Il tuo messaggio:', r.messaggio] : []), '',
    `Telefono ${CONTATTI.telefono} · WhatsApp ${CONTATTI.whatsappHref}`].join('\n');
  // Il tipo solo per gli eventi (quelli senza `voce`): chi ne chiede due li distingue in posta
  return { oggetto: `${t.titolo}${t.voce ? ' · Ristorante Passone' : `: ${t.etichetta}`}`, html: guscio(sito, t.occhiello, t.titolo, corpo), testo };
}

function emailClienteEn(r: Richiesta, sito: string): { oggetto: string; html: string; testo: string } {
  const base = TIPI_EN[r.tipo];
  const t = r.tipo === 'matrimonio' && r.visita ? { ...base, intro: base.intro + INTRO_VISITA_EN } : base;
  const corpo = `
<tr><td class="inchiostro" style="padding:28px 28px 8px;font:16px/1.6 Helvetica,Arial,sans-serif;color:#2E241E">
  Dear ${esc(r.nome)}, ${esc(t.intro)}
</td></tr>
<tr><td style="padding:12px 28px"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${tabella(r, true)}</table></td></tr>
${r.messaggio ? `<tr><td class="inchiostro" style="padding:4px 28px 12px;font:15px/1.6 Helvetica,Arial,sans-serif;color:#2E241E"><div class="tenue" style="font:600 11px Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5b524b;margin-bottom:6px">Your message</div>${a_capo(r.messaggio)}</td></tr>` : ''}
<tr><td class="inchiostro" style="padding:16px 28px 8px;font:15px/1.6 Helvetica,Arial,sans-serif;color:#2E241E">Would you rather talk to us now?</td></tr>
<tr><td style="padding:8px 28px 24px">
  <a href="${esc(CONTATTI.telefonoHref)}" class="bottone" style="display:inline-block;margin:0 8px 8px 0;padding:13px 24px;border-radius:999px;background-color:#8A6C36;color:#FFFFFF;font:600 15px Helvetica,Arial,sans-serif;text-decoration:none">Call +39 ${esc(CONTATTI.telefono)}</a>
  <a href="${esc(CONTATTI.whatsappHref)}" style="display:inline-block;margin:0 0 8px;padding:12px 23px;border-radius:999px;border:1px solid #8A6C36;color:#6E5329;font:600 15px Helvetica,Arial,sans-serif;text-decoration:none">Message us on WhatsApp</a>
</td></tr>`;
  const testo = [`Dear ${r.nome}, ${t.intro}`, '', ...righe(r, true).map(([k, v]) => `${k}: ${v}`),
    ...(r.messaggio ? ['', 'Your message:', r.messaggio] : []), '',
    `Phone +39 ${CONTATTI.telefono} · WhatsApp ${CONTATTI.whatsappHref}`].join('\n');
  return { oggetto: `${t.titolo}${t.voce ? ' · Ristorante Passone' : `: ${t.etichetta}`}`, html: guscio(sito, t.occhiello, t.titolo, corpo, 'en'), testo };
}
