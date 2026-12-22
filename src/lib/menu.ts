// ═══════════════════════════════════════════════════════════════════════
// Menù del sito · ponte con il foglio «Menù · Sito Ristorante Passone»
//
// Lo script del foglio (apps-script/Codice.gs) restituisce un menù per scheda:
//   GET MENU_SCRIPT_URL?azione=menu&menu=alla-carta
// Le colonne inglesi del foglio (G:I) si riempiono da sole con GOOGLETRANSLATE: in inglese si
// usano quelle, e dove sono vuote resta l'italiano. Gli allergeni sono gli stessi numeri.
// Le pagine dei menù sono server con cache della CDN (5 minuti), come le cene:
// una modifica nel foglio si vede da sola. Se il foglio non risponde, o in
// locale senza MENU_SCRIPT_URL, si usa la copia di riserva in src/data/.
// I testi del foglio entrano sempre come testo, mai come HTML.
// Dal 22/12/2026 il menù si gestisce nel portale (src/lib/portale.ts): il foglio resta solo come riserva.
// ═══════════════════════════════════════════════════════════════════════
import { menuPortale, portaleAttivo } from './portale';
import { PORTATE as RISERVA_ALLA_CARTA } from '../data/menu-alla-carta';
import { titoloPortataEn } from '../data/en';

export interface Piatto { nome: string; descrizione: string; allergeni: number[]; prezzo: string; en?: { nome: string; descrizione: string } }
export interface Portata { id: string; titolo: string; titoloEn?: string; piatti: Piatto[] }
export interface DatiMenu { ok: boolean; fonte: 'portale' | 'foglio' | 'riserva'; portate: Portata[]; aggiornato?: string }

const URL_SCRIPT = (import.meta.env.MENU_SCRIPT_URL || process.env.MENU_SCRIPT_URL || '').trim();

const RISERVE: Record<string, Portata[]> = {
  'alla-carta': RISERVA_ALLA_CARTA.map((p) => ({
    id: p.id, titolo: p.titolo,
    piatti: p.piatti.map((v) => ({
      nome: v.nome, descrizione: v.nota ?? '', prezzo: v.prezzo,
      allergeni: (v.allergeni ?? '').split(',').map(Number).filter((n) => n >= 1 && n <= 14),
    })),
  })),
};

const testo = (v: unknown) => String(v ?? '').trim();

/** Ripulisce quello che arriva dal foglio: solo testo, solo numeri validi, niente portate vuote. */
function pulisci(portate: unknown): Portata[] {
  if (!Array.isArray(portate)) return [];
  return portate.map((p: any) => ({
    id: testo(p?.id).replace(/[^a-z0-9-]/g, '') || 'portata',
    titolo: testo(p?.titolo), titoloEn: testo(p?.titoloEn),
    piatti: (Array.isArray(p?.piatti) ? p.piatti : []).map((v: any) => ({
      nome: testo(v?.nome), descrizione: testo(v?.descrizione), prezzo: testo(v?.prezzo),
      en: { nome: testo(v?.en?.nome), descrizione: testo(v?.en?.descrizione) },
      allergeni: (Array.isArray(v?.allergeni) ? v.allergeni : []).map(Number).filter((n: number) => Number.isInteger(n) && n >= 1 && n <= 14),
    })).filter((v: Piatto) => v.nome),
  })).filter((p) => p.titolo && p.piatti.length);
}

/** Le portate nella lingua della pagina: inglese dal foglio dove c'è, altrimenti l'italiano. */
export const portateIn = (portate: Portata[], lingua: 'it' | 'en'): Portata[] => lingua === 'it' ? portate : portate.map((p) => ({
  ...p,
  titolo: p.titoloEn || titoloPortataEn(p.id, p.titolo),
  piatti: p.piatti.map((v) => ({ ...v, nome: v.en?.nome || v.nome, descrizione: v.en?.descrizione || v.descrizione })),
}));

/** Il menù di una scheda del foglio. Mai un'eccezione: se il foglio non risponde, la riserva. */
export async function leggiMenu(id: string, ms = 10000): Promise<DatiMenu> {
  const riserva: DatiMenu = { ok: false, fonte: 'riserva', portate: RISERVE[id] ?? [] };
  let certo = true;
  if (portaleAttivo()) {
    const m = await menuPortale(id), portate = pulisci(m.valore);
    if (portate.length) return { ok: m.ok, fonte: 'portale', portate };
    certo = m.ok; // portale muto e nessuna copia: il foglio, ma con cache corta
  }
  if (!URL_SCRIPT) return riserva;
  try {
    const r = await fetch(`${URL_SCRIPT}?azione=menu&menu=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(ms), redirect: 'follow' });
    if (!r.ok) throw new Error(`foglio ${r.status}`);
    const j = await r.json();
    const portate = j?.ok ? pulisci(j.menu?.portate) : [];
    if (!portate.length) throw new Error(j?.errore || 'menù vuoto');
    return { ok: certo, fonte: 'foglio', portate, aggiornato: j.aggiornato };
  } catch (e) {
    console.error(`Menù «${id}»: foglio non raggiungibile, uso la riserva`, e);
    return riserva;
  }
}
