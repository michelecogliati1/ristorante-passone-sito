// ═══════════════════════════════════════════════════════════════════════
// iubenda: documenti e Cookie Solution. Stesso impianto della Corte
// (C:\dev\CORTE\corte-site-astro: src/i18n/iubenda.ts, src/data/iubenda-cs.js,
// src/viste/PaginaLegale.astro, Layout), scelto il 16/12/2026.
//
// PROGETTO CREATO il 17/12/2026 dal browser, nel team «Team of residencepassone@gmail.com»
// (team 2184109), piano gratuito, lingue italiano e inglese UK, URL https://www.ristorantepassone.it.
// Pannello: https://www.iubenda.com/app/it/flow/7ee35db8-7ba9-4426-980b-7d3c3247afbd
// Il connettore iubenda non lo vede: michelecogliati4@gmail.com nel team è USER, non ADMIN.
// Titolare e Termini inseriti il 17/12/2026 dall account del residence; banner configurato lo stesso giorno.
// Ancora da fare: la cookie policy inglese (en-GB) per le pagine /en-gb/.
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
// Copiata alla lettera dal Configuratore il 17/12/2026 (configurazione remota DISATTIVATA).
// Banner come residencepassone.it con i colori del Ristorante; testo quello generato da iubenda
// (finalità comprese quelle di marketing: il sito userà Google Ads e Meta). Si cambia solo
// rifacendo il giro: pannello → Privacy Controls and Cookie Solution → MODIFICA → Completa →
// INTEGRA, e si ricopia qui. Il logo punta all'host di Vercel (17/12): funziona ora e resta valido dopo il cambio di DNS.
export const CS_CONFIGURATION: Record<string, unknown> | null = {"askConsentAtCookiePolicyUpdate":true,"countryDetection":true,"emailMarketing":{"styles":{"backgroundColor":"#F8F5EF","buttonsBackgroundColor":"#8A6C36","buttonsTextColor":"#FFFFFF","footerBackgroundColor":"#2E241E","footerTextColor":"#FFFFFF","textColor":"#2E241E"},"theme":"dark"},"enableFadp":true,"enableLgpd":true,"enableUspr":true,"floatingPreferencesButtonDisplay":"bottom-right","lgpdAppliesGlobally":false,"perPurposeConsent":true,"siteId":4804871,"storage":{"useSiteId":true},"whitelabel":true,"cookiePolicyId":65912140,"i18n":{"it":{"banner":{"title":"Informativa Privacy"}}},"banner":{"acceptButtonCaptionColor":"#FFFFFF","acceptButtonColor":"#8A6C36","acceptButtonDisplay":true,"backgroundColor":"#F8F5EF","backgroundOverlay":true,"brandBackgroundColor":"#F8F5EF","brandTextColor":"#2E241E","closeButtonDisplay":false,"customizeButtonCaptionColor":"#FFFFFF","customizeButtonColor":"#2E241E","customizeButtonDisplay":true,"explicitWithdrawal":true,"linksColor":"#2E241E","listPurposes":true,"logo":"https://ristorante-passone-sito.vercel.app/img/brand/logo-esteso-oro-scuro.svg","ownerName":"https://www.ristorantepassone.it","position":"bottom","rejectButtonCaptionColor":"#FFFFFF","rejectButtonColor":"#8A6C36","rejectButtonDisplay":true,"showTotalNumberOfProviders":true,"textColor":"#2E241E"}};

/** Policy per lingua: la chiave inglese «en-GB» arriva quando c'è la cookie policy inglese. */
export const CS_LANG_CONFIGURATION: Record<string, { cookiePolicyId: number }> = {"it":{"cookiePolicyId":65912140}};

export type DocumentoLegale = 'privacy' | 'cookie' | 'termini';

/** URL del documento iubenda, o null se il progetto non c'è ancora. */
export function urlIubenda(tipo: DocumentoLegale): string | null {
  if (tipo === 'termini') return IUBENDA.termini ? `https://www.iubenda.com/termini-e-condizioni/${IUBENDA.termini}` : null;
  if (!IUBENDA.policyId) return null;
  return `https://www.iubenda.com/privacy-policy/${IUBENDA.policyId}${tipo === 'cookie' ? '/cookie-policy' : ''}`;
}

/** La Cookie Solution è attiva solo con sito, policy e configurazione. */
export const iubendaAttiva = () => Boolean(IUBENDA.siteId && IUBENDA.policyId && CS_CONFIGURATION);
