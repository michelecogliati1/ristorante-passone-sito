import type { APIRoute } from "astro";
import { inviaPrenotazione, type DatiPrenotazione } from "../../lib/cene";

// POST /api/prenota/ — registra una prenotazione nel foglio (popup «Prenota online» di /cene-a-tema/).
// Portata dal sito prenotazioni: stessa validazione, stessi messaggi, stesso Apps Script.
//
// Questa rotta valida e ripulisce i dati, poi li passa all'Apps Script
// con il codice segreto. È l'Apps Script a decidere se c'è posto: lì il
// controllo della soglia e la scrittura avvengono dentro un blocco, quindi
// due prenotazioni simultanee non possono superare la soglia.
export const prerender = false;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// Le stesse domande del modulo (src/lib/cene.ts, DOMANDE)
const DOMANDE = ["intolleranze", "allergie", "modifiche", "bambini"];

function testo(v: unknown, max: number): string {
  if (v === undefined || v === null) return "";
  return String(v).trim().slice(0, max);
}

// Messaggi per il cliente, uno per ogni esito dell'Apps Script.
// Dicono cosa fare, non solo cosa è andato storto.
const MESSAGGI: Record<string, string> = {
  campi: "Mancano alcuni dati: controlla i campi segnati.",
  "solo-telefono": "I posti online per questa serata sono finiti proprio ora. Chiamaci: in sala possiamo ancora sistemarti.",
  "troppe-persone": "Online non ci sono più posti per tutte queste persone. Riduci il numero o chiamaci.",
  "serata-inesistente": "Questa serata non è più in calendario. Ricarica la pagina per vedere quelle disponibili.",
  "serata-non-prenotabile": "Questa serata non si prenota più online. Ricarica la pagina o chiamaci.",
  "richiesta-particolare": "Per allergie, intolleranze, modifiche al menù o bambini al tavolo prenotiamo insieme: chiamaci o scrivici su WhatsApp.",
  occupato:"In questo momento stiamo ricevendo molte prenotazioni. Riprova tra qualche secondo.",
  // Lo script non ha risposto in tempo: la prenotazione può essere già
  // registrata. Riprovare è sicuro: lo script riconosce il doppio invio
  // (stessa email, stessa serata) e restituisce la stessa prenotazione.
  "in-verifica": "La conferma sta impiegando più del solito. Controlla la tua email: se è arrivata la conferma, la prenotazione è fatta. Altrimenti premi di nuovo «Conferma la prenotazione»: non verrà registrata due volte.",
  generico: "Non siamo riusciti a registrare la prenotazione. Riprova tra poco o chiamaci.",
};

export const POST: APIRoute = async ({ request }) => {
  let corpo: Record<string, unknown>;
  try {
    corpo = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 400);
  }
  if (!corpo || typeof corpo !== "object") {
    return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 400);
  }

  // Honeypot: campo invisibile. Se è compilato ha scritto un bot: si
  // risponde «ok» senza registrare niente, per non insegnargli il trucco.
  if (testo(corpo["sito-web"], 200)) {
    console.warn("[prenota] Honeypot compilato: invio scartato.");
    return json({ ok: true, codice: "—" }, 200);
  }

  const dati: DatiPrenotazione = {
    serata: testo(corpo.serata, 120),
    nome: testo(corpo.nome, 60),
    cognome: testo(corpo.cognome, 60),
    telefono: testo(corpo.telefono, 30),
    email: testo(corpo.email, 120).toLowerCase(),
    persone: Math.floor(Number(corpo.persone)),
    note: testo(corpo.note, 500),
    privacy: corpo.privacy === true,
    utm_source: testo(corpo.utm_source, 60),
    utm_medium: testo(corpo.utm_medium, 60),
    utm_campaign: testo(corpo.utm_campaign, 80),
    lingua: corpo.lingua === "en" ? "en" : "it",
  };

  // Stessa validazione del browser: il browser si può aggirare, questa no
  const campi: string[] = [];
  if (!dati.serata) campi.push("serata");
  if (!dati.nome) campi.push("nome");
  if (!dati.cognome) campi.push("cognome");
  if (!dati.telefono) campi.push("telefono");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dati.email)) campi.push("email");
  if (!(dati.persone >= 1 && dati.persone <= 50)) campi.push("persone");
  if (!dati.privacy) campi.push("privacy");

  // Domande obbligatorie: online si prenota solo con quattro «no».
  // Un «sì» si gestisce al telefono o su WhatsApp, come a soglia superata.
  const domande = (corpo.domande && typeof corpo.domande === "object" ? corpo.domande : {}) as Record<string, unknown>;
  const risposte = DOMANDE.map((d) => testo(domande[d], 3).toLowerCase());
  if (risposte.some((r) => r !== "si" && r !== "no")) campi.push("domande");
  if (campi.length) return json({ ok: false, errore: "campi", campi, messaggio: MESSAGGI.campi }, 400);
  if (risposte.includes("si")) {
    return json({ ok: false, errore: "richiesta-particolare", messaggio: MESSAGGI["richiesta-particolare"] }, 409);
  }

  try {
    const esito = await inviaPrenotazione(dati);
    if (esito.ok) return json(esito, 200);

    if (esito.errore === "non-autorizzato" || esito.errore === "corpo-illeggibile") {
      // Configurazione sbagliata (codice segreto diverso): problema nostro, non del cliente
      console.error(`[prenota] L'Apps Script ha rifiutato la richiesta: ${esito.errore}`);
      return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 502);
    }
    const chiave = esito.errore && esito.errore in MESSAGGI ? esito.errore : "generico";
    let messaggio = MESSAGGI[chiave];
    if (chiave === "troppe-persone" && esito.massimo) {
      messaggio = `Online restano ${esito.massimo} ${esito.massimo === 1 ? "posto" : "posti"} per questa serata. Riduci il numero o chiamaci.`;
    }
    return json({ ...esito, errore: chiave, messaggio }, 409);
  } catch (errore) {
    const scaduto = errore instanceof Error && (errore.name === "TimeoutError" || errore.name === "AbortError");
    console.error(`[prenota] Chiamata all'Apps Script ${scaduto ? "scaduta" : "fallita"}:`, errore);
    if (scaduto) return json({ ok: false, errore: "in-verifica", messaggio: MESSAGGI["in-verifica"] }, 504);
    return json({ ok: false, errore: "generico", messaggio: MESSAGGI.generico }, 502);
  }
};

export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, errore: "metodo" }), {
    status: 405,
    headers: { "content-type": "application/json; charset=utf-8", allow: "POST" },
  });
