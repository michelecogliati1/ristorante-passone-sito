// ═══════════════════════════════════════════════════════════════════════
// Feste dell'anno dal portale (scheda «Feste nazionali»): giorno, menù, prezzi e testi.
// Nomi, titoli e foto restano in src/data/feste.ts, che fa anche da riserva se il portale non risponde.
// Passato il giorno della festa, il menù resta in pagina come «quello dell'ultima volta».
// ═══════════════════════════════════════════════════════════════════════
import { FESTE_DATI, festaDi, festaIn, type Festa } from '../data/feste';
import { menuPortale, portaleAttivo } from './portale';

type Lingua = 'it' | 'en';
const testo = (v: unknown) => String(v ?? '').trim();
const oggi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());
const maiuscola = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

function giorno(data: string, lg: Lingua) {
  return maiuscola(new Intl.DateTimeFormat(lg === 'en' ? 'en-GB' : 'it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${data}T12:00:00Z`)).replace(',', ''));
}

/** Unisce alla festa del sito quello che arriva dal portale */
function componi(base: Festa, v: any, lg: Lingua): Festa {
  const en = lg === 'en', scegli = (it: unknown, ing: unknown) => (en && testo(ing)) || testo(it);
  const portate = (Array.isArray(v.portate) ? v.portate : []).map((p: any) => ({
    id: testo(p?.id), titolo: scegli(p?.titolo, p?.titoloEn),
    piatti: (Array.isArray(p?.piatti) ? p.piatti : []).map((x: any) => ({ nome: scegli(x?.nome, x?.en?.nome), allergeni: (Array.isArray(x?.allergeni) ? x.allergeni : []).map(Number).filter((n: number) => n >= 1 && n <= 14) })).filter((x: any) => x.nome),
  })).filter((p: any) => p.titolo && p.piatti.length);
  const menu = portate.filter((p: any) => p.id !== 'bambini'), bimbi = portate.find((p: any) => p.id === 'bambini');
  const data = /^\d{4}-\d{2}-\d{2}$/.test(testo(v.data)) ? testo(v.data) : undefined;
  const cena = v.pasto === 'cena', pasto = en ? (cena ? 'dinner' : 'lunch') : cena ? 'cena' : 'pranzo';
  const ora = testo(v.ora).replace(':', '.'), euro = (n: number) => (en ? '€' : '€ ') + String(n).replace('.', en ? '.' : ',');
  const inclusi = scegli(v.inclusi, v.inclusiEn);
  return {
    slug: base.slug, nome: base.nome, titolo: base.titolo, foto: base.foto,
    occhiello: [base.occhiello.split(' · ')[0].replace(/\s*\d{4}$/, '') + (data ? ` ${data.slice(0, 4)}` : ''), maiuscola(pasto)].join(' · '),
    lead: scegli(v.lead, v.leadEn) || base.lead,
    data, quando: data && `${giorno(data, lg)} · ${ora ? `${en ? 'from' : 'dalle'} ${ora}` : pasto}`,
    ...(menu.length && {
      menu, inclusi: inclusi ? [inclusi] : undefined,
      prezzi: (Array.isArray(v.prezzi) ? v.prezzi : []).map((x: any): [string, string] => [euro(x.euro), scegli(x.nota, x.notaEn) || (en ? 'per person' : 'a persona')]),
      bambini: bimbi && { piatti: bimbi.piatti, prezzo: v.bambini?.euro ? `${euro(v.bambini.euro)} ${en ? 'per child' : 'a bambino'}` : '', nota: scegli(v.bambini?.nota, v.bambini?.notaEn) || undefined },
      // La scelta della sala ha senso solo finché ci sono due prezzi
      scelta: (v.prezzi?.length ?? 0) > 1 ? base.scelta : undefined,
      menuPrecedente: v.precedente ? AVVISO[lg] : undefined,
    }),
  };
}
const AVVISO = {
  it: 'Il nuovo menù è in preparazione. Qui sotto trovi quello dell’ultima volta, per farti un’idea.',
  en: 'The new menu is being prepared. Below is the most recent one, to give you an idea.',
};
/** Festa passata: niente data né prezzo in evidenza come se fosse ancora da venire */
function passata(f: Festa, lg: Lingua): Festa {
  if (!f.data || f.data >= oggi()) return f;
  return { ...f, data: undefined, quando: undefined, occhiello: f.occhiello.replace(/\s\d{4}/, ''), menuPrecedente: f.menu?.length ? AVVISO[lg] : undefined };
}

export async function leggiFesta(slug: string, lg: Lingua): Promise<{ festa: Festa; cache: string }> {
  const base = festaIn(festaDi(slug)!, lg);
  let ok = true, valore: unknown = null;
  if (portaleAttivo()) ({ ok, valore } = await menuPortale(`festa-${slug}`));
  return {
    festa: passata(valore ? componi(base, valore, lg) : base, lg),
    cache: ok ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400' : 'public, max-age=0, s-maxage=20',
  };
}

/** Indirizzi delle feste con un menù in pagina: servono alla sitemap */
export async function festeConMenu(): Promise<string[]> {
  const tutte = await Promise.all(FESTE_DATI.map(async (f) => (await leggiFesta(f.slug, 'it')).festa));
  return tutte.filter((f) => f.menu?.length).map((f) => `/${f.slug}/`);
}
