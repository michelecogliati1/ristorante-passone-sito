// ═══════════════════════════════════════════════════════════════════════
// Regali di Natale · catalogo della pagina /cesti-natalizi/
//
// DAL 24/12/2026 È SOLO LA RISERVA: prodotti, foto, prezzi e date si gestiscono
// nel portale e li legge src/lib/catalogo-regali.ts. Qui restano categorie,
// regole dei buoni, confezioni e la copia usata se il portale non risponde.
//
// CATALOGO NATALE 2026, dal foglio «Natale 26 - Idee Regalo» (novembre 2026).
// Finché ANTEPRIMA è true la pagina lo dice in alto, in un avviso.
//
// IMMAGINI: stanno in public/img/regali/, WebP 1200×900 (4:3), esportate dal
// file Figma «Ristorante Passone». Le foto scattate a novembre 2026 (cesti,
// creme, composte, giardiniera, pasta e l'apertura della pagina, 1200×1200)
// sono ritagliate nella sezione «IDEE REGALO 2026 · foto prodotti» della
// pagina «11 · CAMPAGNE 2026 · Natale e regali». SEGNAPOSTO resta per un
// prodotto nuovo che non ha ancora la sua foto.
//
// CESTO SU MISURA: non è più composto da noi. Il cliente lo compone nella
// sezione «Componi il tuo cesto» con i prodotti di «Delizie uniche» e «Dalla
// nostra terra» (tutto ciò che non è un cesto o un buono).
//
// L'API /api/regali/ ricalcola nomi e prezzi da qui: il browser manda solo
// id e quantità, quindi un prezzo modificato nella pagina non passa.
// ═══════════════════════════════════════════════════════════════════════

export const ANTEPRIMA = false;

export type CategoriaId = "cesti" | "buoni" | "delizie" | "terra";

export interface Prodotto {
  id: string;
  categoria: CategoriaId;
  nome: string;
  produttore?: string;
  descrizione: string;
  /** Righe del contenuto, solo per i cesti già composti */
  contenuto?: string[];
  /** Euro. null = dipende da cosa ci metti (cesto su misura) */
  prezzo: number | null;
  immagine: string;
  /** Il buono si può ricevere via email: chiediamo intestatario e ricezione */
  buono?: boolean;
  /** Il cesto che compone il cliente: non si «aggiunge», si compone */
  suMisura?: boolean;
  /** Regole d'uso: la scheda ha una «i» e si gira per mostrarle */
  info?: InfoBuono;
  /** Sold out: la scheda resta con la sua descrizione e l'etichetta, ma non si può più
      aggiungere, nemmeno al cesto su misura. Per rimetterlo in vendita si toglie la riga. */
  esaurito?: boolean;
}

export interface InfoBuono {
  titolo: string;
  /** Ogni riga è un punto; in grassetto la parte prima dei due punti */
  righe: Array<{ chiave: string; testo: string }>;
  nota?: string;
}

/** Come funzionano i buoni pranzo o cena (dal ristorante, novembre 2026) */
export const INFO_PRANZO_CENA: InfoBuono = {
  titolo: "Come funziona il buono",
  righe: [
    { chiave: "Dal menù alla carta", testo: "scegli liberamente i piatti, a pranzo o a cena." },
    { chiave: "Si scala dal conto", testo: "oltre 10 € in meno, ricevi un buono per la differenza; oltre 10 € in più, aggiungi l'eccedenza." },
    { chiave: "Quando", testo: "tutti i giorni, esclusi festività, ricorrenze e menù fissi (Natale, Pasqua, San Valentino, cene a tema)." },
    { chiave: "Scadenza", testo: "dicembre 2027 per i buoni emessi nel 2026." },
    { chiave: "Come lo ricevi", testo: "lo ritiri da noi, oppure via email dopo il bonifico." },
  ],
  nota: "Consigliamo quello da 150 €: di solito copre tutto il pasto. Altro importo? Scrivilo nelle note.",
};

export interface Categoria {
  id: CategoriaId;
  titolo: string;
  breve: string;
  testo: string;
}

const IMG = "/img/regali/";
/** Foto da rifare: logo breve oro con ghirlanda */
export const SEGNAPOSTO = IMG + "segnaposto.webp";

export const CATEGORIE: Categoria[] = [
  {
    id: "buoni",
    titolo: "Buoni regalo",
    breve: "Un pranzo, una cena, un soggiorno",
    testo: "Esperienze da vivere al Passone e alla Corte del Passone: un pranzo o una cena, una notte nel residence, un weekend. Li ricevi via email o in versione stampata.",
  },
  {
    id: "delizie",
    titolo: "Delizie uniche",
    breve: "Specialità scelte da noi",
    testo: "Prodotti artigianali che usiamo e amiamo in cucina: da regalare da soli o da mettere nel tuo cesto.",
  },
  {
    id: "terra",
    titolo: "Dalla nostra terra",
    breve: "Olio, vino e conserve dell'Agriturismo Passonino",
    testo: "I sapori a km 0 della nostra azienda agricola: olio, vino, composte e conserve fatte in casa, per un regalo che racconta il territorio.",
  },
  // I cesti per ultimi: prima si vedono i prodotti, poi si sceglie se farne un cesto
  {
    id: "cesti",
    titolo: "Cesti natalizi",
    breve: "Già pronto, oppure composto da te",
    testo: "Il Cesto Rustico, già pensato da noi, oppure il tuo: scegli i prodotti che preferisci e lo prepariamo noi, confezionato e pronto da regalare.",
  },
];

export const PRODOTTI: Prodotto[] = [
  // ─── Cesti ───
  {
    id: "cesto-rustico", categoria: "cesti", nome: "Cesto Rustico",
    descrizione: "Il nostro cesto già composto, con i prodotti del territorio.",
    contenuto: [
      "Passonino rosso 750 ml",
      "Olio Franco 250 ml",
      "Formaggini di Montevecchia sott'olio, Az. Maggioni Amabile",
      "Salame artigianale 500 g",
      "Miele Az. Agr. Cazzaniga Angelo 500 g",
      "Composta fatta in casa 250 g, di kiwi e alloro",
      "Giardiniera fatta in casa 300 g",
    ],
    prezzo: 75, immagine: IMG + "cesto-rustico.webp",
  },
  {
    id: "cesto-su-misura", categoria: "cesti", nome: "Cesto su misura",
    descrizione: "Lo componi tu: scegli i prodotti e le quantità qui sotto, noi lo confezioniamo e lo prepariamo per il ritiro.",
    prezzo: null, immagine: IMG + "cesto-su-misura.webp", suMisura: true,
  },

  // ─── Buoni regalo ───
  { id: "buono-100", categoria: "buoni", nome: "Buono pranzo o cena · 100 €", descrizione: "Un'esperienza gastronomica per due persone nel nostro ristorante.", prezzo: 100, immagine: IMG + "buono-100.webp", buono: true, info: INFO_PRANZO_CENA },
  { id: "buono-150", categoria: "buoni", nome: "Buono pranzo o cena · 150 €", descrizione: "Un'esperienza ancora più ricca, per una serata da ricordare.", prezzo: 150, immagine: IMG + "buono-150.webp", buono: true, info: INFO_PRANZO_CENA },
  { id: "soggiorno-corte", categoria: "buoni", nome: "Soggiorno alla Corte del Passone", descrizione: "Una notte per due persone nel nostro residence, a due passi dal ristorante.", prezzo: 110, immagine: IMG + "soggiorno-corte.webp", buono: true },
  { id: "soggiorno-melissa", categoria: "buoni", nome: "Soggiorno in suite con Jacuzzi", descrizione: "Una notte per due persone nella suite «Melissa», per un'esperienza di puro relax.", prezzo: 200, immagine: IMG + "soggiorno-melissa.webp", buono: true },
  { id: "weekend-gastronomico", categoria: "buoni", nome: "Weekend gastronomico", descrizione: "Cena e pernottamento alla Corte del Passone per due persone.", prezzo: 220, immagine: IMG + "weekend-gastronomico.webp", buono: true },
  { id: "weekend-romantico", categoria: "buoni", nome: "Weekend romantico", descrizione: "Cena e pernottamento nella suite «Melissa» per due persone.", prezzo: 300, immagine: IMG + "weekend-romantico.webp", buono: true },

  // ─── Delizie uniche ───
  { id: "panettone-vezzoli", categoria: "delizie", nome: "Panettone Vezzoli", descrizione: "Artigianale, a lunga lievitazione naturale, con burro fresco e uova da allevamento a terra.", prezzo: 47, immagine: IMG + "panettone-vezzoli.webp" },
  { id: "acquerello-250", categoria: "delizie", nome: "Riso Acquerello in latta 250 g", descrizione: "Carnaroli invecchiato almeno un anno: risotti cremosi e ben mantecati.", prezzo: 5, immagine: IMG + "acquerello-250.webp" },
  { id: "acquerello-500", categoria: "delizie", nome: "Riso Acquerello in latta 500 g", descrizione: "Carnaroli invecchiato, per piatti raffinati.", prezzo: 9, immagine: IMG + "acquerello-500.webp" },
  // Un solo prodotto con tre formati: il formato si sceglie dopo, nella conferma
  { id: "pasta-cavalieri", categoria: "delizie", nome: "Pasta Benedetto Cavalieri 500 g", produttore: "Pastificio Benedetto Cavalieri", descrizione: "Pasta artigianale di grano duro, dal 1918. Tre formati: fusilloni, spaghettoni o penne rigate. Scrivi nelle note quali preferisci.", prezzo: 5, immagine: IMG + "pasta-cavalieri.webp" },
  { id: "miele-cazzaniga", categoria: "delizie", nome: "Miele", produttore: "Az. Agr. Angelo Cazzaniga", descrizione: "Miele artigianale lombardo: acacia, millefiori, castagno e tiglio.", prezzo: 8, immagine: IMG + "miele-cazzaniga.webp" },
  { id: "crema-nocciole-cacao", categoria: "delizie", nome: "Crema di nocciole e cacao 200 g", produttore: "Il Nocciolaio", descrizione: "Crema spalmabile alle nocciole IGP delle Langhe e cacao.", prezzo: 10, immagine: IMG + "crema-nocciole-cacao.webp" },
  { id: "crema-inverno", categoria: "delizie", nome: "Crema Inverno 200 g", produttore: "Il Nocciolaio", descrizione: "Crema spalmabile alle nocciole IGP ed estratti di fiori invernali delle Langhe.", prezzo: 12, immagine: IMG + "crema-inverno.webp" },

  // ─── Dalla nostra terra ───
  { id: "composta-more", categoria: "terra", nome: "Composta di more selvatiche 250 g", produttore: "Fatta in casa", descrizione: "More selvatiche dei nostri terreni, preparate e confezionate da noi.", prezzo: 7, immagine: IMG + "composta-more.webp", esaurito: true },
  { id: "composta-kiwi", categoria: "terra", nome: "Composta di kiwi e alloro 250 g", produttore: "Fatta in casa", descrizione: "Kiwi e alloro dei nostri terreni, preparati e confezionati da noi.", prezzo: 7, immagine: IMG + "composta-kiwi.webp" },
  { id: "olio-franco-250", categoria: "terra", nome: "Olio Franco 250 ml", produttore: "Agriturismo Passonino", descrizione: "Extravergine di nostra produzione, fruttato e delicato: a crudo su insalate e verdure.", prezzo: 9, immagine: IMG + "olio-franco-250.webp" },
  { id: "olio-franco-500", categoria: "terra", nome: "Olio Franco 500 ml", produttore: "Agriturismo Passonino", descrizione: "Extravergine di nostra produzione, dal gusto persistente.", prezzo: 18, immagine: IMG + "olio-franco-500.webp" },
  { id: "passonino-rosso", categoria: "terra", nome: "Passonino rosso 750 ml", produttore: "Agriturismo Passonino", descrizione: "Il nostro rosso, con note di frutti rossi: con carni rosse e formaggi stagionati.", prezzo: 18, immagine: IMG + "passonino-rosso.webp" },
  // ⚠️ Descrizione provvisoria: quella con le verdure usate arriva dal ristorante
  { id: "giardiniera", categoria: "terra", nome: "Giardiniera 300 g", produttore: "Fatta in casa", descrizione: "Verdure in agrodolce, preparate e confezionate da noi.", prezzo: 10, immagine: IMG + "giardiniera.webp" },
];

// ─── Idee regalo, tutto l'anno: riserva se il portale non risponde ───
const IDS_ANNO = ["buono-100", "buono-150", "soggiorno-corte", "soggiorno-melissa", "weekend-gastronomico", "weekend-romantico", "acquerello-250", "acquerello-500", "pasta-cavalieri", "miele-cazzaniga", "olio-franco-250", "olio-franco-500", "passonino-rosso"];
export const IDEE: Prodotto[] = [
  { id: "cesto-regalo", categoria: "cesti", nome: "Cesto regalo", descrizione: "Lo componi tu: scegli i prodotti e le quantità qui sotto, noi lo confezioniamo e lo prepariamo per il ritiro.", prezzo: null, immagine: IMG + "cesto-regalo.webp", suMisura: true },
  ...PRODOTTI.filter((p) => IDS_ANNO.includes(p.id)).map((p) => (/^buono-1/.test(p.id) ? { ...p, immagine: `${IMG}${p.id}-anno.webp` } : p)),
];
/** I testi delle categorie che cambiano rispetto a Natale */
export const CATEGORIE_ANNO: Partial<Record<CategoriaId, Partial<Categoria>>> = {
  cesti: { titolo: "Cesti regalo", breve: "Composto da te, confezionato da noi", testo: "Scegli i prodotti che preferisci: noi prepariamo il cesto, confezionato e pronto da regalare." },
};

export const PRODOTTI_PER_ID: Record<string, Prodotto> = Object.fromEntries(PRODOTTI.map((p) => [p.id, p]));

/** Nel cesto su misura entra tutto ciò che non è un cesto o un buono */
export const componibile = (p: Prodotto): boolean => p.categoria !== "cesti" && !p.buono;
export const CESTO_SU_MISURA = PRODOTTI.find((p) => p.suMisura)!;

// ─── Ordini e ritiro ─── (date del 2025 riportate al 2026: da confermare)
export const RITIRO = {
  /** Ultimo giorno per ordinare, mostrato nelle FAQ, yyyy-mm-dd */
  ordiniEntro: "2026-12-15",
  /** Giorni di anticipo minimo fra richiesta e ritiro */
  anticipoGiorni: 2,
  /** Ultimo giorno di ritiro, yyyy-mm-dd */
  ultimoRitiro: "2026-12-24",
  /** Giorno di chiusura (0 = domenica … 3 = mercoledì) */
  chiusura: 3,
  fasce: [
    { id: "giorno", testo: "Dalle 10:00 alle 15:00" },
    { id: "sera", testo: "Dalle 17:30 alle 21:00" },
  ],
};

// Solo per i prodotti presi sciolti: chi li vuole in un cesto lo compone
export const CONFEZIONI = [
  { id: "sciolti", testo: "Prodotti sciolti, senza cesto" },
  // Questa apre il riquadro delle confezioni: quante (anche una sola), e cosa va in ognuna.
  // L'id resta «piu-cesti»: lo usano pagina, API e richieste già arrivate.
  { id: "piu-cesti", testo: "In confezione regalo: una o più, scegli tu cosa va in ognuna" },
];

/** Limiti dei dettagli per singolo regalo (dediche, intestatari, confezioni) */
export const DETTAGLI = { unitaMax: 30, confezioniMin: 1, confezioniMax: 12, dedicaMax: 300, intestatarioMax: 120 };
