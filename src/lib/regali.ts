// ═══════════════════════════════════════════════════════════════════════
// Il ponte fra la pagina dei regali e il SUO Apps Script.
//
// Foglio e script SEPARATI da quelli delle cene a tema: foglio Google
// «Regali di Natale · Richieste» con lo script apps-script/Regali.gs, che ha
// il suo URL e il suo codice segreto (variabili REGALI_SCRIPT_URL e
// REGALI_SCRIPT_SEGRETO su Vercel e nel .env). Lo script scrive la richiesta
// nel foglio «Richieste», manda al cliente l'email di ricevuta e allo staff
// la notifica.
//
// Senza REGALI_SCRIPT_URL, e solo in sviluppo, risponde una richiesta di prova.
// ═══════════════════════════════════════════════════════════════════════

import { portaleAttivo, regaliPortale } from "./portale";

// Dal 22/12/2026, con PORTALE_URL, le richieste vanno nel portale; il foglio resta per quando manca.

export interface ArticoloRichiesta { id: string; nome: string; qta: number; prezzo: number | null }

/** Una parte della richiesta (Cesti, Buoni regalo, Prodotti sciolti) con le sue informazioni: serve alle email. */
export interface SezioneRichiesta {
  titolo: string;
  voci: Array<{ qta: number; nome: string; prezzo: number | null; dentro?: string[] }>;
  info: Array<{ k: string; v: string }>;
  titoloDettagli: string;
  dettagli: Array<{ k: string; v: string; nota?: string }>;
}

export interface DatiRichiestaRegali {
  nome: string;
  cognome: string;
  telefono: string;
  email: string;
  articoli: ArticoloRichiesta[];
  /** Gli stessi regali, raggruppati come nel modulo: le email li mostrano così */
  sezioni: SezioneRichiesta[];
  totale: number;
  daDefinire: boolean;
  confezione: string;
  budget: string;
  dedica: string;
  buoniNome: string;
  buoniRicezione: string;
  dataRitiro: string; // yyyy-mm-dd
  fascia: string;
  note: string;
  privacy: boolean;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  /** Lingua della pagina, per la ricevuta */
  lingua?: "it" | "en";
  /** Da quale pagina arriva: «Regali di Natale» o «Idee regalo» */
  occasione: "natale" | "sempre";
}

export interface RispostaRichiestaRegali { ok: boolean; codice?: string; email?: string; ripetuta?: boolean; errore?: string; campi?: string[] }

// Come per le prenotazioni: la prima chiamata dopo una pausa trova lo
// script «freddo». La funzione Vercel ha 60 s (astro.config.mjs).
const TIMEOUT_MS = 50000;

export async function inviaRichiestaRegali(dati: DatiRichiestaRegali): Promise<RispostaRichiestaRegali> {
  if (portaleAttivo()) return regaliPortale(dati);
  const url = (import.meta.env.REGALI_SCRIPT_URL || process.env.REGALI_SCRIPT_URL || "").trim();
  const segreto = (import.meta.env.REGALI_SCRIPT_SEGRETO || process.env.REGALI_SCRIPT_SEGRETO || "").trim();
  if (!url && import.meta.env.DEV) {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, codice: "RG-PROVA1", email: "✅ Inviata (prova in locale)" };
  }
  if (!url || !segreto) throw new Error("REGALI_SCRIPT_URL o REGALI_SCRIPT_SEGRETO non configurate");

  const risposta = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ azione: "regali", ...dati, segreto }),
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!risposta.ok) throw new Error(`Apps Script ha risposto ${risposta.status}`);
  return (await risposta.json()) as RispostaRichiestaRegali;
}
