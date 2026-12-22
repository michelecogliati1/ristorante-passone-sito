// ═══════════════════════════════════════════════════════════════════════
// Cene a tema · ponte con il foglio Google «Cene a tema · Prenotazioni»
//
// Lo stesso Apps Script del sito prenotazioni (v1.10). Il browser non gli
// parla mai: passa sempre dalle function in src/pages/api/ e dalle pagine
// server di /cene-a-tema/.
//
//   GET  ?azione=sito    → prossime serate, archivio, banner e popup
//   GET  ?azione=serate  → solo le prossime serate (v1.9: si usa se lo
//                          script non è ancora aggiornato)
//   POST {…, segreto}    → registra la prenotazione (controllo posti sotto
//                          LockService, email di conferma con l'invito .ics)
//
// Variabili su Vercel e in .env: CENE_SCRIPT_URL, CENE_SCRIPT_SEGRETO
// (gli stessi valori di APPS_SCRIPT_URL / APPS_SCRIPT_SEGRETO delle
// prenotazioni). In sviluppo senza URL si usano i dati di prova in fondo.
// ═══════════════════════════════════════════════════════════════════════
import { SERATE_PASSATE_SITO } from '../data/serate-passate';
import { percorsoEn, type Lingua } from '../i18n/rotte';
import { diPortale, leggiPortale, portaleAttivo, prenotaPortale } from './portale';

export type Disponibilita = 'aperta' | 'pochi' | 'telefono' | 'completa';
export interface Portata { portata: string; piatto: string; vino: string }
export interface Serata {
  codice: string; data: string; ora: string; nome: string; descrizione: string; prezzo: string;
  menu: Portata[]; disponibilita: Disponibilita; postiOnline: number | null; maxPersone: number;
  /** Testi inglesi dal foglio (script v1.11): solo quelli scritti */
  en?: TestiEn | null;
}
export interface TestiEn { nome?: string; descrizione?: string; menu?: Portata[] }
export interface SerataPassata {
  data: string; nome: string; slug: string; descrizione: string; prezzo: string;
  cantina: string; menu: Portata[]; foto: string; codice: string;
  /** Solo per le serate scritte nel codice: etichetta rossa «da sistemare» sulla card */
  avviso?: string;
  en?: TestiEn | null;
}
export interface Avviso {
  id: string; tipo: 'banner' | 'popup' | 'entrambi'; dal: string; al: string;
  occhiello: string; titolo: string; testo: string; bottone: string; link: string; immagine: string;
  /** Testi inglesi (colonne «(EN)» del foglio); il link inglese c'è sempre, tradotto dal sito se manca */
  en?: Partial<Pick<Avviso, 'occhiello' | 'titolo' | 'testo' | 'bottone' | 'link'>>;
}
export interface DatiSito { ok: boolean; serate: Serata[]; passate: SerataPassata[]; avvisi: Avviso[]; aggiornato?: string }

export interface DatiPrenotazione {
  serata: string; nome: string; cognome: string; telefono: string; email: string;
  persone: number; note: string; privacy: boolean;
  utm_source: string; utm_medium: string; utm_campaign: string;
  /** Lingua della pagina: l'Apps Script (v1.12.0) manda conferma e calendario in inglese */
  lingua: 'it' | 'en';
}
export interface RispostaPrenotazione {
  ok: boolean; errore?: string; codice?: string; gestisci?: string; massimo?: number; email?: string; serata?: Serata;
}

const URL_SCRIPT = (import.meta.env.CENE_SCRIPT_URL || process.env.CENE_SCRIPT_URL || '').trim();
const SEGRETO = (import.meta.env.CENE_SCRIPT_SEGRETO || process.env.CENE_SCRIPT_SEGRETO || '').trim();
// In locale: dati di prova senza URL, oppure con CENE_PROVA=si in .env (per vedere una serata aperta)
const PROVA = import.meta.env.DEV && (!URL_SCRIPT || (import.meta.env.CENE_PROVA || process.env.CENE_PROVA) === 'si');

async function chiedi(azione: string, ms: number) {
  const r = await fetch(`${URL_SCRIPT}?azione=${azione}`, { signal: AbortSignal.timeout(ms), redirect: 'follow' });
  if (!r.ok) throw new Error(`foglio ${r.status}`);
  return r.json();
}

/** Archivio del foglio più le serate scritte nel codice (src/data/serate-passate.ts), dalla più recente */
function conArchivioSito(d: DatiSito): DatiSito {
  const slug = new Set(d.passate.map((p) => p.slug));
  const passate = [...d.passate, ...SERATE_PASSATE_SITO.filter((p) => !slug.has(p.slug))]
    .sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  // Link inglese degli avvisi: quello del foglio, altrimenti lo stesso indirizzo nella versione inglese
  const avvisi = d.avvisi.map((a) => ({ ...a, en: { ...a.en, link: a.en?.link || percorsoEn(a.link || '/') } }));
  return { ...d, passate, avvisi };
}

/** Una serata nella lingua della pagina: i testi inglesi del foglio, dove ci sono */
export function inLingua<T extends { nome: string; descrizione: string; menu: Portata[]; en?: TestiEn | null }>(s: T, lingua: Lingua): T {
  if (lingua !== 'en' || !s.en) return s;
  // La foto si sceglie dal nome italiano (fotoDi cerca «funghi», «castagne»…), prima di tradurlo
  const foto = 'foto' in s ? { foto: fotoDi(s as { nome: string; foto?: string }) } : {};
  return { ...s, ...foto, nome: s.en.nome || s.nome, descrizione: s.en.descrizione || s.descrizione, menu: s.en.menu?.length ? s.en.menu : s.menu };
}

/** Tutto quello che serve al sito. Mai un'eccezione: se il foglio non risponde, ok = false. */
export async function leggiSito(ms = 15000): Promise<DatiSito> {
  const portale = portaleAttivo() ? await leggiPortale() : null;
  if (portale?.soloPortale) return conArchivioSito({ ok: portale.ok, serate: portale.serate, passate: portale.passate, avvisi: portale.avvisi });
  const foglio = await leggiFoglio(ms);
  return conArchivioSito(portale ? unisci(foglio, portale) : foglio);
}

/** Solo durante il passaggio (soloPortale = false): il foglio dà archivio e avvisi. Le serate in calendario sono quelle del portale appena ne ha una:
 *  due fonti insieme venderebbero gli stessi posti due volte. Se il portale non risponde e non c'è una
 *  copia buona, nessuna serata: la pagina resta «in preparazione» per pochi secondi. */
function unisci(foglio: DatiSito, p: Awaited<ReturnType<typeof leggiPortale>>): DatiSito {
  const slug = new Set(p.passate.map((x) => x.slug));
  return {
    ...foglio, ok: foglio.ok && p.ok,
    avvisi: p.ok ? foglio.avvisi : [], // portale muto: meglio nessun avviso che uno vecchio del foglio
    serate: p.serate.length || !p.ok ? p.serate : foglio.serate,
    passate: [...p.passate, ...foglio.passate.filter((x) => !slug.has(x.slug))],
  };
}

async function leggiFoglio(ms: number): Promise<DatiSito> {
  if (PROVA) return datiDiProva();
  if (!URL_SCRIPT) return { ok: false, serate: [], passate: [], avvisi: [] };
  try {
    let j = await chiedi('sito', ms);
    // Script ancora alla v1.9: solo le serate, archivio e avvisi vuoti
    if (!j.ok && j.errore === 'azione-sconosciuta') j = { ...(await chiedi('serate', ms)), passate: [], avvisi: [] };
    if (!j.ok) return { ok: false, serate: [], passate: [], avvisi: [] };
    return { ok: true, serate: j.serate || [], passate: j.passate || [], avvisi: j.avvisi || [], aggiornato: j.aggiornato };
  } catch (e) {
    console.error('Cene a tema: foglio non raggiungibile', e);
    return { ok: false, serate: [], passate: [], avvisi: [] };
  }
}

export async function inviaPrenotazione(d: DatiPrenotazione): Promise<RispostaPrenotazione> {
  if (diPortale(d.serata)) return prenotaPortale(d);
  if (PROVA) return prenotaDiProva(d);
  if (!URL_SCRIPT || !SEGRETO) return { ok: false, errore: 'non-configurato' };
  const r = await fetch(URL_SCRIPT, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...d, segreto: SEGRETO }),
    signal: AbortSignal.timeout(50000),
    redirect: 'follow',
  });
  return r.json();
}

// ─── Testi per le pagine ───

export const ALLERGENI = ['', 'Glutine', 'Crostacei', 'Uova', 'Pesce', 'Arachidi', 'Soia', 'Latte', 'Frutta a guscio',
  'Sedano', 'Senape', 'Semi di sesamo', 'Anidride solforosa', 'Lupini', 'Molluschi'];

/** «Strudel di finferli (1, 3)» → testo e numeri degli allergeni, come nel menù di sala */
export function piatto(testo: string) {
  const m = testo.match(/^(.*?)\s*\(\s*(\d+(?:\s*[,;]\s*\d+)*)\s*\)\s*$/);
  if (!m) return { testo, allergeni: [] as number[] };
  return { testo: m[1], allergeni: m[2].split(/[,;]/).map(Number).filter((n) => n >= 1 && n < ALLERGENI.length) };
}

/** Le portate con i piatti divisi (più piatti per portata separati da «;») */
export function portate(menu: Portata[]) {
  return menu.map((m) => ({
    ...m,
    piatti: String(m.piatto || '').split(';').map((x) => x.trim()).filter(Boolean).map(piatto),
  }));
}

export function allergeniDi(menu: ReturnType<typeof portate>) {
  return [...new Set(menu.flatMap((m) => m.piatti.flatMap((p) => p.allergeni)))].sort((a, b) => a - b);
}

const fmt = (o: Intl.DateTimeFormatOptions, lingua: Lingua = 'it') => new Intl.DateTimeFormat(lingua === 'en' ? 'en-GB' : 'it-IT', { ...o, timeZone: 'Europe/Rome' });
const maiuscola = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** «Venerdì 18 settembre» · «Friday 18 September» */
export function giorno(iso: string, lingua: Lingua = 'it') {
  return maiuscola(fmt({ weekday: 'long', day: 'numeric', month: 'long' }, lingua).format(new Date(`${iso}T12:00:00Z`)));
}
/** «Ore 20» / «Ore 20.30» · «8 pm» / «8.30 pm» */
export function ore(ora: string, lingua: Lingua = 'it') {
  const m = String(ora || '').match(/^(\d{1,2})[:.](\d{2})$/);
  if (lingua === 'en') {
    if (!m) return ora || '';
    const h = Number(m[1]);
    return `${h % 12 || 12}${m[2] === '00' ? '' : '.' + m[2]} ${h < 12 ? 'am' : 'pm'}`;
  }
  if (!m) return ora ? `Ore ${ora}` : '';
  return `Ore ${Number(m[1])}${m[2] === '00' ? '' : '.' + m[2]}`;
}
/** «Venerdì 18 settembre, ore 20» · «Friday 18 September, 8 pm» */
export function quando(s: { data: string; ora: string }, lingua: Lingua = 'it') {
  const o = ore(s.ora, lingua);
  return o ? `${giorno(s.data, lingua)}, ${lingua === 'en' ? o : o.toLowerCase()}` : giorno(s.data, lingua);
}
/** «Novembre 2026» · «November 2026» */
export function mese(iso: string, lingua: Lingua = 'it') {
  return maiuscola(fmt({ month: 'long', year: 'numeric' }, lingua).format(new Date(`${iso}T12:00:00Z`)));
}
/** Il prezzo scritto in italiano nel foglio, reso in inglese («75 € a persona, vini inclusi» → «€75 per person, wines included») */
export function prezzoEn(p: string) {
  return p.replace(/(\d+(?:[.,]\d{1,2})?)\s*€/g, '€$1').replace(/a persona/g, 'per person')
    .replace(/vini in abbinamento inclusi/g, 'paired wines included').replace(/vini inclusi/g, 'wines included')
    .replace(/bevande incluse/g, 'drinks included').replace(/bambini/g, 'children');
}

/** Prezzo come lo leggono i clienti: «70» diventa «70 € a persona» */
export function prezzoTesto(v: unknown) {
  const s = String(v ?? '').trim();
  const m = s.match(/^(?:€\s*)?(\d+(?:[.,]\d{1,2})?)(?:\s*€)?$/);
  if (!m) return s;
  const n = Number(m[1].replace(',', '.'));
  return n > 0 ? `${n % 1 === 0 ? n : n.toFixed(2).replace('.', ',')} € a persona` : '';
}

export const DOMANDE = [
  { id: 'intolleranze', testo: 'Hai intolleranze?', breve: 'intolleranze' },
  { id: 'allergie', testo: 'Hai allergie?', breve: 'allergie' },
  { id: 'modifiche', testo: 'Hai bisogno di modifiche al menù?', breve: 'modifiche al menù' },
  { id: 'bambini', testo: 'Ci sono bambini al vostro tavolo?', breve: 'bambini al tavolo' },
] as const;
export const DOMANDE_EN: Record<string, { testo: string; breve: string }> = {
  intolleranze: { testo: 'Do you have any intolerances?', breve: 'intolerances' },
  allergie: { testo: 'Do you have any allergies?', breve: 'allergies' },
  modifiche: { testo: 'Do you need any changes to the menu?', breve: 'changes to the menu' },
  bambini: { testo: 'Are there children at your table?', breve: 'children at the table' },
};
export const ALLERGENI_EN = ['', 'Gluten', 'Crustaceans', 'Eggs', 'Fish', 'Peanuts', 'Soy', 'Milk', 'Tree nuts',
  'Celery', 'Mustard', 'Sesame seeds', 'Sulphur dioxide and sulphites', 'Lupin', 'Molluscs'];

// ─── Cantine con il logo (public/img/cantine/), riconosciute dal nome della serata ───
export const CANTINE = [
  { nome: 'Berlucchi', chiave: /berlucchi/i, logo: '/img/cantine/berlucchi.svg' },
  { nome: 'Bosco Longhino', chiave: /longhino/i, logo: '/img/cantine/bosco-longhino.svg' },
  { nome: 'Luigi Pira', chiave: /pira\b/i, logo: '/img/cantine/luigi-pira.svg' },
  { nome: 'Bussia Soprana', chiave: /bussia/i, logo: '/img/cantine/bussia-soprana.webp' },
  { nome: 'Dante Rivetti', chiave: /rivetti/i, logo: '/img/cantine/dante-rivetti.webp' },
  { nome: 'Fattoria Mancini', chiave: /mancini/i, logo: '/img/cantine/fattoria-mancini.webp' },
  // Senza logo: non vanno nel carosello delle cantine (14/12/2026), solo nella scheda della serata col nome scritto
  { nome: 'Plozza', chiave: /plozza/i, logo: '' },
  { nome: 'Tenute Gregu', chiave: /gregu/i, logo: '' },
  { nome: 'Folini', chiave: /folini/i, logo: '' },
];
export const cantinaDi = (testo: string) => CANTINE.find((c) => c.chiave.test(testo)) ?? null;

// Foto delle card d'archivio quando il foglio non ne indica una: per tema, poi una generica
const FOTO_TEMA: [RegExp, string][] = [
  [/fungh|porcin/i, 'serata-funghi-bosco'],
  [/castagn/i, 'serata-castagne-riccio'],
  [/selvaggin|cacciagion/i, 'serata-selvaggina'],
  [/mare|pesce|baccal/i, 'serata-mare-cozze'],
];
export function fotoDi(s: { nome: string; foto?: string }) {
  if (s.foto) return s.foto;
  const t = FOTO_TEMA.find(([r]) => r.test(s.nome));
  return `/img/cene-a-tema/${t ? t[1] : 'serata-castagne-riccio'}-ristorante-passone-montevecchia-card.webp`;
}
/** Foto dell'eroe della pagina di una serata passata: la stessa della card del carosello, nel
 *  formato dell'eroe (file «…-hero.webp» accanto a «…-card.webp», 15/12/2026). Ogni card in
 *  /img/cene-a-tema/ deve avere il suo hero. */
export function heroDi(s: { nome: string; foto?: string }) {
  return fotoDi(s).replace(/-card\.webp$/, '-hero.webp');
}

// ═══ Dati di prova (solo sviluppo in locale, senza CENE_SCRIPT_URL) ═══
function fraGiorni(n: number) {
  const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10);
}
let prenotatiProva = 92;
function serataProva(): Serata {
  const residui = Math.max(0, 100 - prenotatiProva);
  return {
    codice: 'prova-berlucchi', data: fraGiorni(9), ora: '20:00',
    nome: 'Il pesce e i vini di Berlucchi',
    descrizione: 'Cinque portate di pesce, ognuna con il suo Franciacorta Berlucchi.',
    prezzo: '75 € a persona, vini inclusi',
    menu: [
      { portata: 'Aperitivo', piatto: 'Crostino con burro di Montevecchia montato e acciuga del Cantabrico «Fredo» (1, 4, 7)', vino: 'Franciacorta Berlucchi · etichetta da confermare' },
      { portata: 'Antipasto', piatto: '«Pizza» di gambero: carpaccio di gambero viola «Don Gambero» con salsa al datterino, bufala e crumble al basilico (1, 2, 7, 8)', vino: 'Franciacorta Berlucchi · etichetta da confermare' },
      { portata: 'Primo', piatto: 'Cannolo ripieno di baccalà con salsa alle vongole (1, 3, 4, 9, 12)', vino: 'Franciacorta Berlucchi · etichetta da confermare' },
      { portata: 'Secondo', piatto: 'Baccalà in olio cottura avvolto in zucchine su crema di pomodori', vino: 'Franciacorta Berlucchi · etichetta da confermare' },
      { portata: 'Dessert', piatto: 'Meringata scomposta al limone: crumble di mandorla, crema al limone e meringa all’italiana', vino: 'Franciacorta Berlucchi · etichetta da confermare' },
    ],
    disponibilita: residui <= 0 ? 'telefono' : residui <= 10 ? 'pochi' : 'aperta',
    postiOnline: residui <= 10 ? residui : null, maxPersone: Math.min(10, residui),
  };
}
function datiDiProva(): DatiSito {
  return {
    ok: true, serate: [serataProva()],
    passate: [
      { data: '2026-11-20', nome: 'Le Castagne e i Vini di Mancini', slug: 'le-castagne-e-i-vini-di-mancini', descrizione: 'Cinque portate costruite sulle castagne d’autunno, ognuna con il suo Pinot Nero di Mancini.', prezzo: '70 € a persona, vini in abbinamento inclusi', cantina: 'Fattoria Mancini', menu: [{ portata: 'Primo', piatto: 'Zuppa rustica di funghi e castagne (7, 8, 9, 12)', vino: 'JNOIR 2024 Pinot Noir' }], foto: '', codice: 'p1' },
      { data: '2026-10-30', nome: 'I funghi e i vini di Folini Valtellina', slug: 'i-funghi-e-i-vini-di-folini-valtellina', descrizione: 'Cinque portate costruite sui funghi di stagione.', prezzo: '80 € a persona', cantina: 'Folini', menu: [{ portata: 'Secondo', piatto: 'Brasato d’asino con trifolato di funghi e polenta taragna', vino: 'Sforzato 2021' }], foto: '', codice: 'p2' },
    ],
    avvisi: [{
      id: 'prova1', tipo: 'entrambi', dal: fraGiorni(-1), al: fraGiorni(9),
      occhiello: 'Cena a tema', titolo: 'Il pesce e i vini di Berlucchi',
      testo: 'Cinque portate di pesce, ognuna con il suo Franciacorta.', bottone: 'Scopri il menù', link: '/cene-a-tema/',
      immagine: '/img/cene-a-tema/hero-bottiglie-ristorante-passone-montevecchia.webp',
    }],
  };
}
async function prenotaDiProva(d: DatiPrenotazione): Promise<RispostaPrenotazione> {
  await new Promise((r) => setTimeout(r, 700));
  const s = serataProva();
  if (d.serata !== s.codice) return { ok: false, errore: 'serata-inesistente' };
  if (d.persone > s.maxPersone) return { ok: false, errore: 'troppe-persone', massimo: s.maxPersone };
  prenotatiProva += d.persone;
  return { ok: true, codice: 'PS-PROVA1', serata: serataProva(), email: '✅ Inviata (prova)' };
}

/** Indirizzo inglese di una serata passata (audit SEO 17/12/2026): lo slug del nome inglese scritto
 *  nel foglio (colonna «Nome (EN)»); senza nome inglese resta quello italiano. Il vecchio indirizzo
 *  inglese con lo slug italiano porta qui con un redirect permanente. */
export function slugEn(p: { slug: string; en?: TestiEn | null }): string {
  const nome = p.en?.nome?.trim();
  if (!nome) return p.slug;
  const s = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’']/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || p.slug;
}

/** Le due lingue di una serata passata, per hreflang e sitemap */
export const coppiaSerata = (p: { slug: string; en?: TestiEn | null }) => ({ it: `/cene-a-tema/${p.slug}/`, en: `/en-gb/themed-dinners/${slugEn(p)}/` });
