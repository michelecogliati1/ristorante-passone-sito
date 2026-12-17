/**
 * ============================================
 * MENÙ DEL SITO · RISTORANTE PASSONE · v1.1
 * ============================================
 *
 * Il foglio «Menù · Sito Ristorante Passone» è la fonte dei menù del sito
 * ristorantepassone.it. Ogni scheda è un menù («Alla carta», più avanti
 * «Matrimonio», «Comunione e cresima»…); la scheda «Leggimi» spiega le colonne.
 *
 * Il sito chiede il menù a questo script (web app) e tiene la pagina in cache
 * 5 minuti: una modifica nel foglio si vede da sola, senza pubblicare niente.
 *
 *   GET ?azione=menu&menu=alla-carta  → il menù della scheda «Alla carta»
 *   GET ?azione=elenco                → i menù presenti (nomi delle schede)
 *   GET ?azione=prova                 → controlla che la web app risponda
 *
 * Solo lettura di testi già pubblici: niente codice segreto.
 *
 * MESSA ONLINE (una volta sola)
 * 1. Nel foglio: Estensioni → Apps Script. Incolla questo file al posto di
 *    Codice.gs e salva.
 * 2. Esegui → «controllaMenu» una volta e accetta le autorizzazioni.
 * 3. Esegui il deployment → Nuovo deployment → Tipo «App web».
 *    Esegui come: Me. Chi può accedere: Chiunque. → Esegui il deployment.
 * 4. Copia l'URL che finisce con /exec e passalo a chi gestisce il sito: va su
 *    Vercel come MENU_SCRIPT_URL.
 * Dopo una modifica allo script: Gestisci deployment → modifica → Nuova versione
 * (l'URL resta lo stesso).
 */

const CONFIG_MENU = {
  SCHEDE_ESCLUSE: ['Leggimi'],
  INTESTAZIONI: ['Portata', 'Piatto', 'Descrizione', 'Allergeni', 'Prezzo', 'Visibile'],
  // v1.1 (17/12/2026): colonne G, H, I con i testi del sito inglese /en-gb/. Facoltative: vuote,
  // il sito inglese mostra quelle italiane.
  INTESTAZIONI_EN: ['Portata (EN)', 'Piatto (EN)', 'Descrizione (EN)'],
  ALLERGENI_MAX: 14,
  CACHE_SECONDI: 60
};

const ALLERGENI = ['', 'Glutine', 'Crostacei', 'Uova', 'Pesce', 'Arachidi', 'Soia', 'Latte', 'Frutta a guscio',
  'Sedano', 'Senape', 'Semi di sesamo', 'Anidride solforosa e solfiti', 'Lupini', 'Molluschi'];


// ============================================
// MENÙ DEL FOGLIO
// ============================================

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🍽️ Menù del sito')
    .addItem('✅ Controlla i menù', 'controllaMenu')
    .addItem('🔗 Prova il collegamento', 'provaCollegamento')
    .addSeparator()
    .addItem('ℹ️ Come pubblicare lo script', 'mostraIstruzioni')
    .addToUi();
}

/** Ogni modifica svuota la cache: il sito vede il menù nuovo al prossimo giro. */
function onEdit(e) {
  try {
    const nome = e && e.range && e.range.getSheet().getName();
    if (nome) CacheService.getScriptCache().remove('menu:' + slug_(nome));
  } catch (err) { /* nessun problema: la cache scade da sola */ }
}

/** Segnala righe senza nome o prezzo, allergeni scritti male e valori di «Visibile» sconosciuti. */
function controllaMenu() {
  const ui = SpreadsheetApp.getUi();
  const problemi = [];
  schedeMenu_().forEach(function (sh) {
    const valori = sh.getDataRange().getDisplayValues();
    for (let i = 1; i < valori.length; i++) {
      const r = valori[i];
      const riga = sh.getName() + ', riga ' + (i + 1);
      if (r.join('').trim() === '') continue;
      if (!String(r[0]).trim()) problemi.push(riga + ': manca la portata');
      if (!String(r[1]).trim()) problemi.push(riga + ': manca il nome del piatto');
      if (!String(r[4]).trim()) problemi.push(riga + ': manca il prezzo');
      const a = allergeni_(r[3]);
      if (a.errore) problemi.push(riga + ': allergeni «' + r[3] + '» — scrivi i numeri da 1 a 14 separati da virgola');
      const v = String(r[5]).trim().toLowerCase();
      if (v && ['sì', 'si', 'no'].indexOf(v) < 0) problemi.push(riga + ': «Visibile» va lasciato vuoto o scritto Sì / No');
    }
  });
  ui.alert(problemi.length ? '⚠️ Da sistemare' : '✅ Tutto a posto',
    problemi.length ? problemi.slice(0, 30).join('\n') : 'I menù sono pronti: il sito li mostra entro 5 minuti.', ui.ButtonSet.OK);
}

function provaCollegamento() {
  const elenco = schedeMenu_().map(function (sh) {
    const m = leggiMenu_(sh);
    const piatti = m.portate.reduce(function (n, p) { return n + p.piatti.length; }, 0);
    return '• ' + sh.getName() + ' (?menu=' + slug_(sh.getName()) + '): ' + m.portate.length + ' portate, ' + piatti + ' piatti visibili';
  });
  SpreadsheetApp.getUi().alert('🔗 Menù che il sito può leggere', elenco.join('\n') || 'Nessuna scheda di menù.', SpreadsheetApp.getUi().ButtonSet.OK);
}

function mostraIstruzioni() {
  SpreadsheetApp.getUi().alert('ℹ️ Come pubblicare lo script',
    '1. Esegui il deployment → Nuovo deployment → App web.\n' +
    '2. Esegui come: Me. Chi può accedere: Chiunque.\n' +
    '3. Copia l\'URL /exec e mandalo a chi gestisce il sito (Vercel, MENU_SCRIPT_URL).\n\n' +
    'Dopo una modifica allo script: Gestisci deployment → modifica → Nuova versione.',
    SpreadsheetApp.getUi().ButtonSet.OK);
}


// ============================================
// WEB APP
// ============================================

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    const azione = p.azione || 'menu';
    if (azione === 'prova') return json_({ ok: true, messaggio: 'Web app attiva · Menù del sito v1.1' });
    if (azione === 'elenco') {
      return json_({ ok: true, menu: schedeMenu_().map(function (sh) { return { nome: sh.getName(), id: slug_(sh.getName()) }; }) });
    }
    if (azione !== 'menu') return json_({ ok: false, errore: 'azione-sconosciuta' });

    const id = slug_(p.menu || 'alla-carta');
    const cache = CacheService.getScriptCache();
    const inCache = cache.get('menu:' + id);
    if (inCache) return ContentService.createTextOutput(inCache).setMimeType(ContentService.MimeType.JSON);

    const sh = schedeMenu_().filter(function (s) { return slug_(s.getName()) === id; })[0];
    if (!sh) return json_({ ok: false, errore: 'menu-sconosciuto' });
    const testo = JSON.stringify({ ok: true, menu: leggiMenu_(sh), aggiornato: new Date().toISOString() });
    try { cache.put('menu:' + id, testo, CONFIG_MENU.CACHE_SECONDI); } catch (err) { /* menù troppo grande per la cache */ }
    return ContentService.createTextOutput(testo).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    console.error(err);
    return json_({ ok: false, errore: 'interno' });
  }
}

/** Una scheda nella forma che il sito conosce: portate nell'ordine in cui compaiono. */
function leggiMenu_(sh) {
  const valori = sh.getDataRange().getDisplayValues();
  const portate = [];
  const perNome = {};
  for (let i = 1; i < valori.length; i++) {
    const r = valori[i].map(function (x) { return String(x).trim(); });
    const titolo = r[0], nome = r[1];
    if (!titolo || !nome) continue;
    if (r[5].toLowerCase() === 'no') continue;
    if (!perNome[titolo]) {
      perNome[titolo] = { id: slug_(titolo), titolo: titolo, titoloEn: r[6] || '', piatti: [] };
      portate.push(perNome[titolo]);
    }
    perNome[titolo].piatti.push({
      nome: nome,
      descrizione: r[2],
      allergeni: allergeni_(r[3]).numeri,
      prezzo: prezzo_(r[4]),
      en: { nome: r[7] || '', descrizione: r[8] || '' }
    });
  }
  return { id: slug_(sh.getName()), titolo: sh.getName(), portate: portate };
}


// ============================================
// UTILITÀ
// ============================================

function schedeMenu_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(function (sh) {
    return CONFIG_MENU.SCHEDE_ESCLUSE.indexOf(sh.getName()) < 0;
  });
}

/** «1,3, 7» o «(1, 3, 7)» → [1, 3, 7]; errore se c'è altro o un numero fuori da 1–14. */
function allergeni_(testo) {
  const t = String(testo || '').replace(/[()]/g, '').trim();
  if (!t) return { numeri: [] };
  const pezzi = t.split(/[,;\s]+/).filter(String);
  const numeri = pezzi.map(Number);
  const errore = numeri.some(function (n) { return !Number.isInteger(n) || n < 1 || n > CONFIG_MENU.ALLERGENI_MAX; });
  return { numeri: errore ? numeri.filter(function (n) { return Number.isInteger(n) && n >= 1 && n <= CONFIG_MENU.ALLERGENI_MAX; }) : numeri, errore: errore };
}

/** «22» → «22,00 €», «22,5» → «22,50 €»; un testo («7,00 € all'etto») resta com'è. */
function prezzo_(testo) {
  const t = String(testo || '').trim();
  const m = t.match(/^(?:€\s*)?(\d+(?:[.,]\d{1,2})?)(?:\s*€)?$/);
  if (!m) return t;
  const n = Number(m[1].replace(',', '.'));
  return n.toFixed(2).replace('.', ',') + ' €';
}

/** «Alla carta» → «alla-carta» */
function slug_(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
