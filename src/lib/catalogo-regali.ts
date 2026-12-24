// Catalogo dei regali di Natale dal portale («Regali di Natale», «Prodotti e foto»): prodotti, foto, prezzi e date.
// Struttura, categorie e testi fissi restano qui. src/data/regali.ts è la riserva se il portale non ha ancora il catalogo o non risponde.
// Lo usano la pagina e /api/regali/: nomi e prezzi della richiesta vengono sempre dallo stesso elenco.
import { INFO_PRANZO_CENA, PRODOTTI, RITIRO, type CategoriaId, type InfoBuono, type Prodotto } from '../data/regali';
import { INFO_PRANZO_CENA_EN, PRODOTTI_EN } from '../data/regali-en';
import { menuPortale, portaleAttivo } from './portale';

export interface Catalogo { prodotti: Prodotto[]; inglese: Record<string, Partial<Prodotto>>; ritiro: typeof RITIRO; anno: number; cache: string }
const CATEGORIE: CategoriaId[] = ['cesti', 'buoni', 'delizie', 'terra'];
const testo = (v: unknown) => String(v ?? '').trim(), elenco = (v: unknown): string[] => (Array.isArray(v) ? v.map(testo).filter(Boolean) : []);
const data = (v: unknown): v is string => /^\d{4}-\d{2}-\d{2}$/.test(testo(v));

/** I buoni valgono fino alla fine dell'anno dopo: nei testi fissi ci sono il 2026 e il 2027 */
const conAnno = (i: InfoBuono, anno: number): InfoBuono => ({ ...i, righe: i.righe.map((r) => ({ ...r, testo: r.testo.replace(/202[67]/g, (x) => String(anno + (x === '2027' ? 1 : 0))) })) });

function componi(v: any): Omit<Catalogo, 'cache'> | null {
  const ritiro = { ...RITIRO, ...(data(v?.ordiniEntro) && { ordiniEntro: v.ordiniEntro }), ...(data(v?.ultimoRitiro) && { ultimoRitiro: v.ultimoRitiro }) }, anno = Number(ritiro.ultimoRitiro.slice(0, 4));
  const inglese: Catalogo['inglese'] = {};
  const prodotti = (Array.isArray(v?.prodotti) ? v.prodotti : []).flatMap((x: any): Prodotto[] => {
    const id = testo(x?.id), suMisura = id === 'cesto-su-misura', prezzo = suMisura ? null : Number(x?.prezzo), categoria = x?.categoria as CategoriaId, contenuto = elenco(x?.contenuto), contenutoEn = elenco(x?.contenutoEn), produttore = testo(x?.produttore);
    if (!id || !testo(x?.nome) || !CATEGORIE.includes(categoria) || (prezzo !== null && !(prezzo > 0))) return [];
    inglese[id] = { ...(testo(x.nomeEn) && { nome: testo(x.nomeEn) }), ...(testo(x.descrizioneEn) && { descrizione: testo(x.descrizioneEn) }), ...(contenutoEn.length && { contenuto: contenutoEn }), ...(/^fatt[oa] in casa$/i.test(produttore) && { produttore: 'Homemade' }), ...(x.regole && { info: conAnno(INFO_PRANZO_CENA_EN, anno) }) };
    return [{ id, categoria, nome: testo(x.nome), descrizione: testo(x.descrizione), prezzo, immagine: testo(x.immagine), ...(produttore && { produttore }), ...(contenuto.length && { contenuto }), ...(categoria === 'buoni' && { buono: true }), ...(suMisura && { suMisura }), ...(x.regole && { info: conAnno(INFO_PRANZO_CENA, anno) }), ...(x.esaurito && { esaurito: true }) }];
  });
  // Senza il cesto su misura la pagina non funziona: meglio la copia di riserva
  return prodotti.some((p: Prodotto) => p.suMisura) ? { prodotti, inglese, ritiro, anno } : null;
}

export async function leggiCatalogo(): Promise<Catalogo> {
  let ok = true, valore: unknown = null;
  if (portaleAttivo()) ({ ok, valore } = await menuPortale('regali'));
  const c = (valore && componi(valore)) || { prodotti: PRODOTTI, inglese: PRODOTTI_EN, ritiro: RITIRO, anno: Number(RITIRO.ultimoRitiro.slice(0, 4)) };
  return { ...c, cache: ok ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400' : 'public, max-age=0, s-maxage=30' };
}
/** «24 dicembre», «24 December» */
export const giornoMese = (iso: string, en = false) => new Intl.DateTimeFormat(en ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
/** «entro il 24 dicembre», «entro l’8 dicembre» */
export const entroIl = (iso: string) => { const g = giornoMese(iso); return `entro ${/^(8|11) /.test(g) ? 'l’' : 'il '}${g}`; };
