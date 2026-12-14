// ═══════════════════════════════════════════════════════════════════════
// Menù del sito · ponte con il foglio «Menù · Sito Ristorante Passone»
//
// Lo script del foglio (apps-script/Codice.gs) restituisce un menù per scheda:
//   GET MENU_SCRIPT_URL?azione=menu&menu=alla-carta
// Le pagine dei menù sono server con cache della CDN (5 minuti), come le cene:
// una modifica nel foglio si vede da sola. Se il foglio non risponde, o in
// locale senza MENU_SCRIPT_URL, si usa la copia di riserva in src/data/.
// I testi del foglio entrano sempre come testo, mai come HTML.
// ═══════════════════════════════════════════════════════════════════════
import { PORTATE as RISERVA_ALLA_CARTA } from '../data/menu-alla-carta';

export interface Piatto { nome: string; descrizione: string; allergeni: number[]; prezzo: string }
export interface Portata { id: string; titolo: string; piatti: Piatto[] }
export interface DatiMenu { ok: boolean; fonte: 'foglio' | 'riserva'; portate: Portata[]; aggiornato?: string }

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
    titolo: testo(p?.titolo),
    piatti: (Array.isArray(p?.piatti) ? p.piatti : []).map((v: any) => ({
      nome: testo(v?.nome), descrizione: testo(v?.descrizione), prezzo: testo(v?.prezzo),
      allergeni: (Array.isArray(v?.allergeni) ? v.allergeni : []).map(Number).filter((n: number) => Number.isInteger(n) && n >= 1 && n <= 14),
    })).filter((v: Piatto) => v.nome),
  })).filter((p) => p.titolo && p.piatti.length);
}

/** Il menù di una scheda del foglio. Mai un'eccezione: se il foglio non risponde, la riserva. */
export async function leggiMenu(id: string, ms = 10000): Promise<DatiMenu> {
  const riserva: DatiMenu = { ok: false, fonte: 'riserva', portate: RISERVE[id] ?? [] };
  if (!URL_SCRIPT) return riserva;
  try {
    const r = await fetch(`${URL_SCRIPT}?azione=menu&menu=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(ms), redirect: 'follow' });
    if (!r.ok) throw new Error(`foglio ${r.status}`);
    const j = await r.json();
    const portate = j?.ok ? pulisci(j.menu?.portate) : [];
    if (!portate.length) throw new Error(j?.errore || 'menù vuoto');
    return { ok: true, fonte: 'foglio', portate, aggiornato: j.aggiornato };
  } catch (e) {
    console.error(`Menù «${id}»: foglio non raggiungibile, uso la riserva`, e);
    return riserva;
  }
}
