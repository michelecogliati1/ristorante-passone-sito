// ═══════════════════════════════════════════════════════════════════════
// Ponte con il portale prenotazioni (progetto «passone-tavoli»).
//   GET  /api/serate/            → cene a tema con posti, archivio, banner e popup
//   GET  /api/contenuti/?menu=…  → menù alla carta e menù degli eventi
//   POST /api/regali/            → richieste di regali di Natale (email comprese)
//   POST /api/serate/prenota/    → prenotazione: posti, email e disdetta li gestisce il portale
//   GET  /api/tavoli/giorno/     → orari liberi e menù fisso di un giorno (pagine delle feste, moduli)
//   POST /api/tavoli/prenota/    → prenotazione di un tavolo dalla pagina di una festa
//   POST /api/eventi/richiesta/  → copia dei preventivi nella scheda «Eventi»
// Variabili: PORTALE_URL e PORTALE_SEGRETO (lo stesso del portale). Senza, il sito usa solo il foglio.
// ═══════════════════════════════════════════════════════════════════════
import { createHash } from 'node:crypto';
import { variabile } from './iscrizione';
import { percorsoEn } from '../i18n/rotte';
import type { Avviso, DatiPrenotazione, RispostaPrenotazione, Serata, SerataPassata } from './cene';
import type { DatiRichiestaRegali, RispostaRichiestaRegali } from './regali';
import type { Richiesta } from './preventivo';

const base = () => variabile('PORTALE_URL').replace(/\/$/, '');
export const portaleAttivo = () => !!base();
/** Le serate del portale si riconoscono dal codice */
export const diPortale = (codice: string) => codice.startsWith('p-');

function manda(percorso: string, corpo: unknown, ms: number) {
  return fetch(base() + percorso, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${variabile('PORTALE_SEGRETO')}` }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(ms) });
}

/** soloPortale: il passaggio dai fogli è finito, i fogli non si leggono più */
type Serate = { serate: Serata[]; passate: SerataPassata[]; avvisi: Avviso[]; soloPortale: boolean };
let ultima: Serate | null = null;
/** ok = false: il portale non ha risposto. Si usa l'ultima copia buona, se c'è: mai le serate del foglio al suo posto. */
export async function leggiPortale(ms = 8000): Promise<{ ok: boolean } & Serate> {
  try {
    const r = await fetch(`${base()}/api/serate/`, { signal: AbortSignal.timeout(ms) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(`portale ${r.status}`);
    ultima = { serate: j.serate, passate: j.passate, avvisi: j.avvisi ?? [], soloPortale: j.soloPortale === true };
    return { ok: true, ...ultima };
  } catch (e) {
    console.error('Cene a tema: portale non raggiungibile', e instanceof Error ? e.message : e);
    return { ok: false, ...(ultima ?? { serate: [], passate: [], avvisi: [], soloPortale: false }) };
  }
}

const menuBuoni = new Map<string, unknown>();
/** Il menù dal portale. null = non è ancora lì. Se il portale non risponde, l'ultima copia buona o ok = false. */
export async function menuPortale(id: string, ms = 8000): Promise<{ ok: boolean; valore: unknown }> {
  try {
    const r = await fetch(`${base()}/api/contenuti/?menu=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(ms) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(`portale ${r.status}`);
    if (j.valore) menuBuoni.set(id, j.valore);
    return { ok: true, valore: j.valore ?? null };
  } catch (e) {
    console.error(`Menù «${id}»: portale non raggiungibile`, e instanceof Error ? e.message : e);
    return { ok: false, valore: menuBuoni.get(id) ?? null };
  }
}

export async function regaliPortale(d: DatiRichiestaRegali): Promise<RispostaRichiestaRegali> {
  return (await manda('/api/regali/', d, 30000)).json();
}

export async function prenotaPortale(d: DatiPrenotazione): Promise<RispostaPrenotazione> {
  if (!portaleAttivo()) return { ok: false, errore: 'serata-inesistente' };
  return (await manda('/api/serate/prenota/', d, 30000)).json();
}

/** Copia di un preventivo. Non blocca mai il cliente: l'email allo staff è già partita. */
export async function copiaPreventivo(r: Richiesta, conferma: { messaggioId?: string; messaggioOggetto?: string } = {}): Promise<void> {
  if (!portaleAttivo()) return;
  // Stessa richiesta mandata due volte nello stesso giorno: una pratica sola
  const rif = createHash('sha256').update([new Date().toISOString().slice(0, 10), r.email, r.tipo, r.data, r.periodo ?? '', r.persone, r.messaggio].join('|')).digest('hex').slice(0, 32);
  try {
    const x = await manda('/api/eventi/richiesta/', { ...r, ...conferma, rif }, 6000);
    if (!x.ok && x.status !== 400) throw new Error(`portale ${x.status}`);
  } catch (e) { console.error('[preventivo] copia nel portale non riuscita', e instanceof Error ? e.message : e); }
}

/** Un giorno in sala: servizi, orari liberi, menù fisso. Le pagine delle feste diventano indirizzi di questo sito. */
export async function giornoPortale(data: string, persone: number, ms = 8000) {
  const r = await fetch(`${base()}/api/tavoli/giorno/?data=${data}&persone=${persone}`, { signal: AbortSignal.timeout(ms) });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(`portale ${r.status}`);
  return { ...j, servizi: j.servizi.map(({ pagina, ...s }: any) => ({ ...s, percorso: pagina ? new URL(pagina).pathname : '', percorsoEn: pagina ? percorsoEn(new URL(pagina).pathname) : '' })) };
}
export async function prenotaTavoloPortale(d: Record<string, unknown>): Promise<Record<string, any>> {
  return (await manda('/api/tavoli/prenota/', d, 30000)).json();
}
