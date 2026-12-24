import type { APIRoute } from "astro";
import { inviaRichiestaRegali, type ArticoloRichiesta, type DatiRichiestaRegali, type SezioneRichiesta } from "../../lib/regali";
import { CONFEZIONI, DETTAGLI, componibile, type Prodotto } from "../../data/regali";
import { entroIl, giornoMese, leggiCatalogo, type Pagina } from "../../lib/catalogo-regali";

// POST /api/regali/ — registra una richiesta di regali di Natale.
//
// Non è un ordine pagato: è una richiesta che lo staff conferma per email o
// telefono. Questa rotta valida e ripulisce i dati, ricalcola nomi e prezzi
// dal catalogo (portale, src/lib/catalogo-regali.ts) e passa tutto all'Apps Script.
export const prerender = false;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
function testo(v: unknown, max: number): string {
  if (v === undefined || v === null) return "";
  return String(v).trim().slice(0, max);
}

// Messaggi in inglese per /en-gb/christmas-hampers/ (il browser manda lingua: "en")
const MESSAGGI_EN: Record<string, string> = {
  campi: "Some details are missing: check the highlighted fields.",
  vuota: "Your request is empty: add at least one gift, or build your hamper.",
  data: "Choose a valid collection day: at least two days from today, by Christmas Eve, not a Wednesday.",
  esaurito: "One of the products you chose has just sold out. Reload the page: we will remove it from your request and you can send the rest.",
  occupato: "We are receiving a lot of requests right now. Please try again in a few seconds.",
  "in-verifica": "Sending is taking longer than usual. Check your email: if the receipt has arrived, your request is recorded. Otherwise press «Send request» again: it won't be recorded twice.",
  generico: "We couldn't send your request. Please try again shortly, or message us on WhatsApp.",
};
const MESSAGGI_IT: Record<string, string> = {
  campi: "Mancano alcuni dati: controlla i campi segnati.",
  vuota: "La richiesta è vuota: aggiungi almeno un regalo, oppure componi il tuo cesto.",
  data: "Scegli un giorno di ritiro valido: almeno due giorni da oggi, entro la vigilia, non di mercoledì.",
  esaurito: "Uno dei prodotti scelti è appena andato sold out. Ricarica la pagina: lo togliamo dalla richiesta e puoi inviarla con gli altri.",
  occupato: "In questo momento stiamo ricevendo molte richieste. Riprova tra qualche secondo.",
  "in-verifica": "L'invio sta impiegando più del solito. Controlla la tua email: se è arrivata la ricevuta, la richiesta è registrata. Altrimenti premi di nuovo «Invia la richiesta»: non verrà registrata due volte.",
  generico: "Non siamo riusciti a inviare la richiesta. Riprova tra poco, oppure scrivici su WhatsApp.",
};

/** Il giorno di ritiro: formato, anticipo minimo, ultimo giorno, giorno di chiusura. */
function dataValida(iso: string, RITIRO: { anticipoGiorni: number; ultimoRitiro: string; chiusura: number }): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return false;
  const oggi = new Date();
  const minimo = new Date(Date.UTC(oggi.getUTCFullYear(), oggi.getUTCMonth(), oggi.getUTCDate() + RITIRO.anticipoGiorni, 0, 0, 0));
  const massimo = RITIRO.ultimoRitiro ? new Date(`${RITIRO.ultimoRitiro}T23:59:59Z`) : new Date(Date.UTC(oggi.getUTCFullYear() + 1, oggi.getUTCMonth(), oggi.getUTCDate()));
  return d >= minimo && d <= massimo && d.getUTCDay() !== RITIRO.chiusura;
}

const inConfezioni = (n: number) => (n === 1 ? "In 1 confezione" : `In ${n} confezioni`);

export const POST: APIRoute = async ({ request }) => {
  let MESSAGGI = MESSAGGI_IT;
  let corpo: Record<string, unknown>;
  try {
    corpo = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 400);
  }
  if (!corpo || typeof corpo !== "object") return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 400);

  if (corpo.lingua === "en") MESSAGGI = MESSAGGI_EN;

  // Honeypot: se è compilato ha scritto un bot. «ok» senza registrare niente.
  if (testo(corpo["sito-web"], 200)) return json({ ok: true, codice: "—" }, 200);

  // Ogni pagina ha i suoi prodotti e le sue date
  const occasione: Pagina = corpo.occasione === "sempre" ? "sempre" : "natale";
  const { prodotti, ritiro: RITIRO } = await leggiCatalogo(occasione);
  const PRODOTTI_PER_ID: Record<string, Prodotto> = Object.fromEntries(prodotti.map((p) => [p.id, p]));
  const CESTO_SU_MISURA = prodotti.find((p) => p.suMisura)!;
  MESSAGGI = { ...MESSAGGI, data: !RITIRO.ultimoRitiro ? (corpo.lingua === "en" ? "Choose a valid collection day: at least two days from today, not a Wednesday." : "Scegli un giorno di ritiro valido: almeno due giorni da oggi, non di mercoledì.") : corpo.lingua === "en" ? MESSAGGI.data.replace("Christmas Eve", giornoMese(RITIRO.ultimoRitiro, true)) : MESSAGGI.data.replace("entro la vigilia", entroIl(RITIRO.ultimoRitiro)) };

  // Articoli: dal browser arrivano solo id e quantità. `articoli` sono i regali
  // presi così come sono, `cesto` è il contenuto del cesto su misura.
  const leggi = (v: unknown, ammesso: (id: string) => boolean): Array<{ id: string; qta: number }> => {
    const visti = new Set<string>(), righe: Array<{ id: string; qta: number }> = [];
    for (const a of (Array.isArray(v) ? v.slice(0, 40) : []) as Array<Record<string, unknown>>) {
      const id = testo(a?.id, 60), qta = Math.floor(Number(a?.qta));
      if (!PRODOTTI_PER_ID[id] || visti.has(id) || !ammesso(id) || !(qta >= 1 && qta <= 50)) continue;
      visti.add(id); righe.push({ id, qta });
    }
    return righe;
  };
  const nomeDi = (id: string) => { const p = PRODOTTI_PER_ID[id]; return p.produttore ? `${p.nome} · ${p.produttore}` : p.nome; };
  // Un prodotto andato sold out mentre la pagina era aperta: lo diciamo, non lo togliamo in silenzio
  const richiesti = [...leggi(corpo.articoli, () => true), ...leggi(corpo.cesto, () => true)];
  if (richiesti.some((a) => PRODOTTI_PER_ID[a.id].esaurito)) return json({ ok: false, errore: "esaurito", messaggio: MESSAGGI.esaurito }, 409);

  const sciolti = leggi(corpo.articoli, (id) => !PRODOTTI_PER_ID[id].suMisura);
  const nelCesto = leggi(corpo.cesto, (id) => componibile(PRODOTTI_PER_ID[id]));

  const articoli: ArticoloRichiesta[] = sciolti.map((a) => ({ id: a.id, nome: nomeDi(a.id), qta: a.qta, prezzo: PRODOTTI_PER_ID[a.id].prezzo }));
  // Il cesto su misura: una riga per il cesto, con il numero di cesti uguali e
  // il prezzo di uno (la somma dei suoi prodotti), e sotto una riga «↳» per
  // ogni prodotto, senza prezzo perché è già nel cesto. Quantità = per cesto.
  const suMisura = nelCesto.length > 0;
  const copie = suMisura ? Math.min(50, Math.max(1, Math.floor(Number(corpo.cestoCopie)) || 1)) : 0;
  if (suMisura) {
    const prezzoCesto = nelCesto.reduce((s, a) => s + (PRODOTTI_PER_ID[a.id].prezzo ?? 0) * a.qta, 0);
    articoli.push({ id: CESTO_SU_MISURA.id, nome: `${CESTO_SU_MISURA.nome}, composto dal cliente. In ogni cesto:`, qta: copie, prezzo: prezzoCesto });
    for (const a of nelCesto) articoli.push({ id: a.id, nome: `↳ ${nomeDi(a.id)}`, qta: a.qta, prezzo: null });
  }
  const confezioneScelta = CONFEZIONI.find((c) => c.id === corpo.confezione);
  const totale = articoli.reduce((s, a) => s + (a.prezzo ?? 0) * a.qta, 0);
  const conBuoni = sciolti.some((a) => PRODOTTI_PER_ID[a.id].buono);
  const soloBuoni = !suMisura && sciolti.length > 0 && sciolti.every((a) => PRODOTTI_PER_ID[a.id].buono);
  // La confezione si chiede solo per i prodotti presi sciolti (non cesti, non buoni)
  const conSciolti = sciolti.some((a) => componibile(PRODOTTI_PER_ID[a.id]));

  // ─── I dettagli per singolo regalo ───
  // Il browser manda un testo per ogni cesto e per ogni buono, nell'ordine
  // dell'elenco; qui si ricostruiscono le etichette («Cesto 2 (Cesto Rustico)»)
  // e si compone un testo a righe per il foglio e per le email.
  const ripeti = (nome: string, q: number) => Array.from({ length: q }, () => nome);
  const unitaCesti = [
    ...sciolti.filter((a) => PRODOTTI_PER_ID[a.id].categoria === "cesti").flatMap((a) => ripeti(PRODOTTI_PER_ID[a.id].nome, a.qta)),
    ...ripeti(CESTO_SU_MISURA.nome, copie),
  ];
  const unitaBuoni = sciolti.filter((a) => PRODOTTI_PER_ID[a.id].buono).flatMap((a) => ripeti(PRODOTTI_PER_ID[a.id].nome, a.qta));
  const valoriUnita = (v: unknown, unita: string[], max: number): string[] => {
    const grezzi = Array.isArray(v) ? v : [];
    return unita.slice(0, DETTAGLI.unitaMax).map((_, i) => testo(grezzi[i], max).replace(/\s+/g, " "));
  };
  const perUnita = (v: unknown, unita: string[], etichetta: string, tutti: string, max: number, cita: boolean): string => {
    const valori = valoriUnita(v, unita, max);
    const pieni = valori.filter(Boolean);
    if (!pieni.length) return "";
    const veste = (t: string) => (cita ? `«${t}»` : t);
    if (unita.length === 1) return veste(valori[0]);
    if (pieni.length === unita.length && pieni.every((t) => t === pieni[0])) return `${tutti}: ${veste(pieni[0])}`;
    return valori.map((t, i) => (t ? `${etichetta} ${i + 1} (${unita[i]}): ${veste(t)}` : "")).filter(Boolean).join("\n");
  };
  const dediche = perUnita(corpo.dediche, unitaCesti, "Cesto", "Tutti i cesti", DETTAGLI.dedicaMax, true);
  const intestatari = perUnita(corpo.intestatari, unitaBuoni, "Buono", "Tutti i buoni", DETTAGLI.intestatarioMax, false);

  // Prodotti sciolti in confezione regalo (una o più): cosa va in ognuna, mai più pezzi di quelli scelti
  let confezioni = "", confezioniValide = true;
  const dettagliConfezioni: SezioneRichiesta["dettagli"] = [];
  if (conSciolti && confezioneScelta?.id === "piu-cesti") {
    const grezze = (Array.isArray(corpo.confezioni) ? corpo.confezioni.slice(0, DETTAGLI.confezioniMax) : []) as Array<Record<string, unknown>>;
    const restano = new Map(sciolti.filter((a) => componibile(PRODOTTI_PER_ID[a.id])).map((a) => [a.id, a.qta]));
    const righe: string[] = [];
    for (const [i, c] of grezze.entries()) {
      const dentro: string[] = [];
      for (const a of leggi(c?.articoli, (id) => restano.has(id))) {
        const q = Math.min(a.qta, restano.get(a.id) ?? 0);
        if (q < 1) continue;
        restano.set(a.id, (restano.get(a.id) ?? 0) - q);
        dentro.push(`${q} × ${PRODOTTI_PER_ID[a.id].nome}`);
      }
      if (!dentro.length) confezioniValide = false;
      const dedica = testo(c?.dedica, DETTAGLI.dedicaMax).replace(/\s+/g, " ");
      righe.push(`Confezione ${i + 1}: ${dentro.join(", ")}${dedica ? ` · dedica: «${dedica}»` : ""}`);
      dettagliConfezioni.push({ k: `Confezione ${i + 1}`, v: dentro.join(", "), ...(dedica ? { nota: `Dedica: «${dedica}»` } : {}) });
    }
    if (grezze.length < DETTAGLI.confezioniMin) confezioniValide = false;
    const fuori = [...restano].filter(([, q]) => q > 0).map(([id, q]) => `${q} × ${PRODOTTI_PER_ID[id].nome}`);
    if (fuori.length) dettagliConfezioni.push({ k: "Restano sciolti", v: fuori.join(", ") });
    confezioni = [inConfezioni(grezze.length), ...righe, ...(fuori.length ? [`Restano sciolti: ${fuori.join(", ")}`] : [])].join("\n");
  }

  // ─── Le sezioni per le email: come nel modulo, ogni parte con le sue informazioni ───
  const ricezione = corpo.buoniRicezione === "email" ? "Via email (PDF)" : corpo.buoniRicezione === "ritiro" ? "Stampato, al ritiro" : "";
  const voce = (id: string, qta: number) => ({ qta, nome: nomeDi(id), prezzo: (PRODOTTI_PER_ID[id].prezzo ?? 0) * qta });
  const dettagliUnita = (v: unknown, unita: string[], etichetta: string, max: number, cita: boolean) => {
    const valori = valoriUnita(v, unita, max);
    const pieni = valori.filter(Boolean);
    if (unita.length > 1 && pieni.length === unita.length && pieni.every((t) => t === pieni[0])) return [{ k: `Per tutti (${unita.length})`, v: cita ? `«${pieni[0]}»` : pieni[0] }];
    return valori.map((t, i) => (t ? { k: `${etichetta} ${i + 1} · ${unita[i]}`, v: cita ? `«${t}»` : t } : null)).filter((x): x is { k: string; v: string } => x !== null);
  };
  const sezioni: SezioneRichiesta[] = [];
  const cestiPronti = sciolti.filter((a) => PRODOTTI_PER_ID[a.id].categoria === "cesti");
  if (cestiPronti.length || suMisura) {
    const prezzoCesto = nelCesto.reduce((s, a) => s + (PRODOTTI_PER_ID[a.id].prezzo ?? 0) * a.qta, 0);
    sezioni.push({
      titolo: "Cesti",
      voci: [
        ...cestiPronti.map((a) => voce(a.id, a.qta)),
        ...(suMisura ? [{ qta: copie, nome: `${CESTO_SU_MISURA.nome}, composto da te`, prezzo: prezzoCesto * copie, dentro: nelCesto.map((a) => `${a.qta} × ${nomeDi(a.id)}`) }] : []),
      ],
      info: [],
      titoloDettagli: "Biglietti con dedica",
      dettagli: dettagliUnita(corpo.dediche, unitaCesti, "Cesto", DETTAGLI.dedicaMax, true),
    });
  }
  const buoniScelti = sciolti.filter((a) => PRODOTTI_PER_ID[a.id].buono);
  if (buoniScelti.length) {
    sezioni.push({
      titolo: "Buoni regalo",
      voci: buoniScelti.map((a) => voce(a.id, a.qta)),
      info: ricezione ? [{ k: "Ricezione", v: ricezione }] : [],
      titoloDettagli: "Intestati a",
      dettagli: dettagliUnita(corpo.intestatari, unitaBuoni, "Buono", DETTAGLI.intestatarioMax, false),
    });
  }
  const prodottiSciolti = sciolti.filter((a) => componibile(PRODOTTI_PER_ID[a.id]));
  if (prodottiSciolti.length) {
    sezioni.push({
      titolo: "Prodotti sciolti",
      voci: prodottiSciolti.map((a) => voce(a.id, a.qta)),
      info: confezioneScelta ? [{ k: "Preparazione", v: dettagliConfezioni.length ? inConfezioni(dettagliConfezioni.filter((d) => d.k.startsWith("Confezione")).length) : confezioneScelta.testo }] : [],
      titoloDettagli: "Cosa va in ogni confezione",
      dettagli: dettagliConfezioni,
    });
  }

  const dati: DatiRichiestaRegali = {
    nome: testo(corpo.nome, 60),
    cognome: testo(corpo.cognome, 60),
    telefono: testo(corpo.telefono, 30),
    email: testo(corpo.email, 120).toLowerCase(),
    articoli,
    sezioni,
    totale,
    daDefinire: false, // il totale del cesto su misura è la somma dei suoi prodotti
    confezione: !conSciolti || !confezioneScelta ? "" : confezioni || confezioneScelta.testo,
    budget: "", // il cesto su misura non è più composto da noi su un budget
    dedica: dediche,
    buoniNome: conBuoni ? intestatari : "",
    buoniRicezione: conBuoni ? (corpo.buoniRicezione === "email" ? "Via email (PDF)" : corpo.buoniRicezione === "ritiro" ? "Stampato, al ritiro" : "") : "",
    dataRitiro: testo(corpo.dataRitiro, 10),
    fascia: RITIRO.fasce.find((f) => f.id === corpo.fascia)?.testo ?? "",
    note: testo(corpo.note, 800),
    privacy: corpo.privacy === true,
    utm_source: testo(corpo.utm_source, 60),
    utm_medium: testo(corpo.utm_medium, 60),
    utm_campaign: testo(corpo.utm_campaign, 80),
    lingua: corpo.lingua === "en" ? "en" : "it",
    occasione,
  };

  if (!articoli.length) return json({ ok: false, errore: "vuota", messaggio: MESSAGGI.vuota }, 400);

  const campi: string[] = [];
  if (dati.nome.length < 2) campi.push("nome");
  if (dati.cognome.length < 2) campi.push("cognome");
  if (dati.telefono.replace(/[^\d]/g, "").length < 6) campi.push("telefono");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dati.email)) campi.push("email");
  if (!dati.privacy) campi.push("privacy");
  if (conBuoni && !dati.buoniRicezione) campi.push("buoniRicezione");
  // Con soli buoni via email il ritiro non serve
  const serveRitiro = !(soloBuoni && dati.buoniRicezione === "Via email (PDF)");
  if (serveRitiro) {
    if (conSciolti && !dati.confezione) campi.push("confezione");
    if (!confezioniValide) campi.push("confezioni");
    if (!dati.fascia) campi.push("fascia");
    if (!dataValida(dati.dataRitiro, RITIRO)) campi.push("dataRitiro");
  } else {
    dati.dataRitiro = ""; dati.fascia = ""; dati.confezione = "";
  }
  if (campi.length) {
    const errore = campi.length === 1 && campi[0] === "dataRitiro" ? "data" : "campi";
    return json({ ok: false, errore, campi, messaggio: MESSAGGI[errore] }, 400);
  }

  try {
    const esito = await inviaRichiestaRegali(dati);
    if (esito.ok) return json(esito, 200);
    if (esito.errore === "non-autorizzato" || esito.errore === "corpo-illeggibile" || esito.errore === "azione-sconosciuta") {
      console.error(`[regali] L'Apps Script ha rifiutato la richiesta: ${esito.errore}`);
      return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 502);
    }
    const chiave = esito.errore && esito.errore in MESSAGGI ? esito.errore : "generico";
    return json({ ...esito, errore: chiave, messaggio: MESSAGGI[chiave] }, 409);
  } catch (errore) {
    const scaduto = errore instanceof Error && (errore.name === "TimeoutError" || errore.name === "AbortError");
    console.error(`[regali] Chiamata all'Apps Script ${scaduto ? "scaduta" : "fallita"}:`, errore);
    if (scaduto) return json({ ok: false, errore: "in-verifica", messaggio: MESSAGGI["in-verifica"] }, 504);
    return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 502);
  }
};

export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, errore: "metodo" }), {
    status: 405,
    headers: { "content-type": "application/json; charset=utf-8", allow: "POST" },
  });
