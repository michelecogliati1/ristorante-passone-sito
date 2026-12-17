// ═══════════════════════════════════════════════════════════════════════
// iubenda: documenti e Cookie Solution. Stesso impianto della Corte
// (C:\dev\CORTE\corte-site-astro: src/i18n/iubenda.ts, src/data/iubenda-cs.js,
// src/viste/PaginaLegale.astro, Layout), scelto il 16/12/2026.
//
// PROGETTO CREATO il 17/12/2026 dal browser, nel team «Team of residencepassone@gmail.com»
// (team 2184109), piano gratuito, lingue italiano e inglese UK, URL https://www.ristorantepassone.it.
// Pannello: https://www.iubenda.com/app/it/flow/7ee35db8-7ba9-4426-980b-7d3c3247afbd
// Il connettore iubenda non lo vede: michelecogliati4@gmail.com nel team è USER, non ADMIN.
// Titolare e Termini inseriti il 17/12/2026 dall account del residence. Ancora da fare: CS_CONFIGURATION dal Configuratore.
// Finché un valore qui sotto è null:
//   - le pagine /privacy-policy/, /cookie-policy/, /termini-condizioni/ si
//     costruiscono con testata e testi, al posto del documento c'è il rimando
//     all'email, e restano in noindex;
//   - nel Layout non parte nessuno script iubenda: resta il Consent Mode v2
//     con tutto negato e GTM, se c'è, non salva statistiche.
//
// QUANDO IL PROGETTO ESISTE:
//   1. siteId e policyId dal pannello iubenda (Privacy e Cookie Policy:
//      il numero in iubenda.com/privacy-policy/<policyId>);
//   2. termini: l'id del documento Termini e Condizioni, se si attiva;
//   3. CS_CONFIGURATION: copiata alla lettera dal Configuratore, con
//      «Abilita la configurazione remota» DISATTIVATA (come la Corte, per
//      non dipendere dal widget remoto con max-age=60);
//   4. versioneCore: quella dichiarata dal widget, per il preload del core.
// ═══════════════════════════════════════════════════════════════════════

export const IUBENDA = {
  siteId: 4804871 as number | null,
  policyId: 65912140 as number | null,
  termini: 65912140 as number | null,
  versioneCore: '1.111.1',
};

/** Configurazione della Cookie Solution: dal Configuratore iubenda, mai scritta a intuito. */
export const CS_CONFIGURATION: Record<string, unknown> | null = null;

export type DocumentoLegale = 'privacy' | 'cookie' | 'termini';

/** URL del documento iubenda, o null se il progetto non c'è ancora. */
export function urlIubenda(tipo: DocumentoLegale): string | null {
  if (tipo === 'termini') return IUBENDA.termini ? `https://www.iubenda.com/termini-e-condizioni/${IUBENDA.termini}` : null;
  if (!IUBENDA.policyId) return null;
  return `https://www.iubenda.com/privacy-policy/${IUBENDA.policyId}${tipo === 'cookie' ? '/cookie-policy' : ''}`;
}

/** La Cookie Solution è attiva solo con sito, policy e configurazione. */
export const iubendaAttiva = () => Boolean(IUBENDA.siteId && IUBENDA.policyId && CS_CONFIGURATION);
