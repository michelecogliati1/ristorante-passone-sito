// ═══════════════════════════════════════════════════════════════════════
// Menù degli eventi · ponte con il foglio «Menù eventi · Sito Ristorante Passone»
//
// Un foglio dedicato, una scheda per evento (comunioni, cresime, meeting-e-cene-aziendali):
// lo script del foglio sta in apps-script/menu-eventi/Codice.gs e risponde a
//   GET MENU_EVENTI_SCRIPT_URL?azione=menu&evento=comunioni
// Come per il menù alla carta, le pagine sono server con cache della CDN (5 minuti) e, se il
// foglio non risponde o manca la variabile, si usa la copia di riserva in src/data/menu-eventi.ts.
// I testi del foglio entrano sempre come testo, mai come HTML.
// Dal 22/12/2026 si gestiscono nel portale (src/lib/portale.ts): il foglio resta solo come riserva.
// ═══════════════════════════════════════════════════════════════════════
import { menuPortale, portaleAttivo } from './portale';
import { MENU_EVENTI, type MenuEvento } from '../data/menu-eventi';

export type { MenuEvento };
export interface DatiMenuEvento { ok: boolean; fonte: 'portale' | 'foglio' | 'riserva'; menu: MenuEvento[] }

const URL_SCRIPT = (import.meta.env.MENU_EVENTI_SCRIPT_URL || process.env.MENU_EVENTI_SCRIPT_URL || '').trim();
const STAGIONI = ['Autunno-inverno', 'Primavera-estate'];

const testo = (v: unknown, max = 200) => String(v ?? '').trim().slice(0, max);
const PORTATE_EN: Record<string, string> = { antipasto: 'Starter', antipasti: 'Starters', primi: 'First courses', primo: 'First course', secondo: 'Main course', secondi: 'Main courses', dessert: 'Dessert', 'caffè': 'Coffee', vini: 'Wines', aperitivo: 'Aperitif' };

/** Solo testo, stagioni dall'elenco chiuso, una lettera sola, niente menù vuoti. */
function pulisci(menu: unknown): MenuEvento[] {
  if (!Array.isArray(menu)) return [];
  return menu.map((m: any) => {
    const s = testo(m?.stagione).toLowerCase();
    return {
      nome: testo(m?.nome, 60), nomeEn: testo(m?.nomeEn, 60),
      stagione: STAGIONI.find((x) => x.toLowerCase() === s) ?? '',
      lettera: testo(m?.lettera, 1).toUpperCase(),
      portate: (Array.isArray(m?.portate) ? m.portate : []).map((p: any) => {
        const piatti: string[] = Array.isArray(p?.piatti) ? p.piatti.map((x: unknown) => testo(x)) : [];
        const en: string[] = Array.isArray(p?.piattiEn) ? p.piattiEn.map((x: unknown) => testo(x)) : [];
        return {
          titolo: testo(p?.titolo, 60), titoloEn: testo(p?.titoloEn, 60),
          piatti: piatti.filter(Boolean),
          piattiEn: piatti.map((x, i) => en[i] || x).filter(Boolean),
        };
      }).filter((p: { titolo: string }) => p.titolo),
    };
  }).filter((m) => m.nome && m.portate.length);
}

/** I menù di un evento. Mai un'eccezione: se il foglio non risponde, la riserva. */
export async function leggiMenuEvento(evento: string, ms = 10000): Promise<DatiMenuEvento> {
  const riserva: DatiMenuEvento = { ok: false, fonte: 'riserva', menu: MENU_EVENTI[evento] ?? [] };
  let certo = true;
  if (portaleAttivo()) {
    const m = await menuPortale(evento), menu = pulisci(m.valore);
    if (menu.length) return { ok: m.ok, fonte: 'portale', menu };
    certo = m.ok;
  }
  if (!URL_SCRIPT) return riserva;
  try {
    const r = await fetch(`${URL_SCRIPT}?azione=menu&evento=${encodeURIComponent(evento)}`, { signal: AbortSignal.timeout(ms), redirect: 'follow' });
    if (!r.ok) throw new Error(`foglio ${r.status}`);
    const j = await r.json();
    const menu = j?.ok ? pulisci(j.menu) : [];
    if (!menu.length) throw new Error(j?.errore || 'nessun menù');
    return { ok: certo, fonte: 'foglio', menu };
  } catch (e) {
    console.error(`Menù eventi «${evento}»: foglio non raggiungibile, uso la riserva`, e);
    return riserva;
  }
}

/** I menù nella lingua della pagina: le colonne inglesi del foglio (GOOGLETRANSLATE), se no l'italiano. */
export const menuIn = (menu: MenuEvento[], lingua: 'it' | 'en'): MenuEvento[] => lingua === 'it' ? menu : menu.map((m) => ({
  ...m,
  nome: m.nomeEn || m.nome,
  portate: m.portate.map((p) => ({ ...p, titolo: p.titoloEn || PORTATE_EN[p.titolo.toLowerCase()] || p.titolo, piatti: p.piattiEn?.length ? p.piattiEn : p.piatti })),
}));

/** Cache della CDN come il menù alla carta: 5 minuti se il foglio ha risposto, 20 secondi se no. */
export const cacheMenu = (ok: boolean) => ok
  ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
  : 'public, max-age=0, s-maxage=20';
