/**
 * ============================================
 * MENÙ DEGLI EVENTI · RISTORANTE PASSONE · v1.1
 * ============================================
 *
 * Il foglio «Menù eventi · Sito Ristorante Passone» è la fonte degli esempi di menù
 * delle pagine degli eventi di ristorantepassone.it. Una scheda per evento, con il
 * nome della pagina: «comunioni», «cresime», «meeting-e-cene-aziendali». Le altre
 * pagine (battesimi, anniversari, lauree, compleanni) non hanno menù: se un giorno
 * servono, basta aggiungere la scheda col nome giusto e avvisare chi gestisce il sito.
 *
 * Colonne di ogni scheda (una riga per piatto):
 *   Menù      nome del menù, es. «Liquirizia». Le righe con lo stesso nome fanno un menù.
 *   Stagione  «Autunno-inverno», «Primavera-estate» o vuoto (menù di tutto l'anno).
 *   Lettera   l'iniziale nel medaglione (comunioni e cresime), es. «L».
 *   Portata   «Antipasto», «Primi», «Secondo», «Dessert», «Caffè», «Vini»…
 *   Piatto    il piatto. Vuoto per una portata senza piatti (es. «Caffè»).
 *   Visibile  «no» per nascondere la riga senza cancellarla.
 *   Menù (EN), Portata (EN), Piatto (EN)  testi del sito inglese /en-gb/ (v1.1, 17/12/2026),
 *             facoltativi: vuoti, il sito inglese usa quelli italiani.
 * L'ordine delle righe è l'ordine sul sito. I testi entrano nel sito come testo.
 *
 * Il sito chiede i menù a questo script (web app) e tiene la pagina in cache 5 minuti:
 * una modifica nel foglio si vede da sola, senza pubblicare niente.
 *
 *   GET ?azione=menu&evento=comunioni  → i menù della scheda «comunioni»
 *   GET ?azione=elenco                 → le schede presenti
 *   GET ?azione=prova                  → controlla che la web app risponda
 *
 * Solo lettura di testi già pubblici: niente codice segreto.
 *
 * MESSA ONLINE (una volta sola)
 * 1. Il foglio esiste già (creato il 16/12/2026 nel Drive di residencepassone@gmail.com, con
 *    «Leggimi» e le tre schede piene). Estensioni → Apps Script: incolla questo file al posto
 *    di Codice.gs e salva.
 * 2. Esegui → «impianta» una volta e accetta le autorizzazioni. Non tocca le schede già piene:
 *    serve ad autorizzare lo script e a ricreare una scheda se un giorno manca.
 * 3. Esegui il deployment → Nuovo deployment → Tipo «App web».
 *    Esegui come: Me. Chi può accedere: Chiunque. → Esegui il deployment.
 * 4. Copia l'URL che finisce con /exec e passalo a chi gestisce il sito: va su Vercel
 *    come MENU_EVENTI_SCRIPT_URL.
 * Dopo una modifica allo script: Gestisci deployment → modifica → Nuova versione
 * (l'URL resta lo stesso).
 */

const CONFIG = {
  INTESTAZIONI: ['Menù', 'Stagione', 'Lettera', 'Portata', 'Piatto', 'Visibile'],
  SCHEDE_ESCLUSE: ['Leggimi'],
  CACHE_SECONDI: 60
};

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.azione === 'prova') return json_({ ok: true, ora: new Date().toISOString() });
    if (p.azione === 'elenco') return json_({ ok: true, schede: schede_().map(function (s) { return s.getName(); }) });
    if (p.azione === 'menu') {
      const evento = String(p.evento || '').trim().toLowerCase();
      if (!/^[a-z0-9-]{1,60}$/.test(evento)) return json_({ ok: false, errore: 'evento non valido' });
      const cache = CacheService.getScriptCache();
      const chiave = 'menu-evento:' + evento;
      const salvato = cache.get(chiave);
      if (salvato) return ContentService.createTextOutput(salvato).setMimeType(ContentService.MimeType.JSON);
      const scheda = schede_().filter(function (s) { return s.getName().toLowerCase() === evento; })[0];
      if (!scheda) return json_({ ok: false, errore: 'scheda non trovata: ' + evento });
      const testo = JSON.stringify({ ok: true, evento: evento, menu: leggi_(scheda), aggiornato: new Date().toISOString() });
      cache.put(chiave, testo, CONFIG.CACHE_SECONDI);
      return ContentService.createTextOutput(testo).setMimeType(ContentService.MimeType.JSON);
    }
    return json_({ ok: false, errore: 'azione sconosciuta' });
  } catch (err) {
    return json_({ ok: false, errore: String(err && err.message || err) });
  }
}

/** Le righe di una scheda diventano menù → portate → piatti, nell'ordine del foglio. */
function leggi_(scheda) {
  const valori = scheda.getDataRange().getDisplayValues();
  if (valori.length < 2) return [];
  const testa = valori[0].map(function (v) { return String(v).trim().toLowerCase(); });
  const col = {};
  CONFIG.INTESTAZIONI.concat(['Menù (EN)', 'Portata (EN)', 'Piatto (EN)']).forEach(function (n) { col[n] = testa.indexOf(n.toLowerCase()); });
  const menu = [];
  const perNome = {};
  valori.slice(1).forEach(function (r) {
    const v = function (n) { return col[n] >= 0 ? String(r[col[n]] || '').trim() : ''; };
    if (v('Visibile').toLowerCase() === 'no') return;
    const nome = v('Menù'); const portata = v('Portata');
    if (!nome || !portata) return;
    let m = perNome[nome];
    if (!m) { m = perNome[nome] = { nome: nome, nomeEn: v('Menù (EN)'), stagione: v('Stagione'), lettera: v('Lettera').slice(0, 1), portate: [] }; menu.push(m); }
    let pt = m.portate.filter(function (x) { return x.titolo === portata; })[0];
    if (!pt) { pt = { titolo: portata, titoloEn: v('Portata (EN)'), piatti: [], piattiEn: [] }; m.portate.push(pt); }
    if (v('Piatto')) { pt.piatti.push(v('Piatto')); pt.piattiEn.push(v('Piatto (EN)')); }
  });
  return menu;
}

function schede_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(function (s) {
    return CONFIG.SCHEDE_ESCLUSE.indexOf(s.getName()) < 0;
  });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Svuota la cache quando si modifica il foglio: il sito vede la modifica al giro dopo. */
function onEdit(e) {
  const nome = e && e.range && e.range.getSheet().getName();
  if (nome) CacheService.getScriptCache().remove('menu-evento:' + nome.toLowerCase());
}

// ─── Impianto: schede e menù di partenza (dal Figma v2, dicembre 2026) ───

function impianta() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let leggimi = ss.getSheetByName('Leggimi');
  if (!leggimi) {
    leggimi = ss.getSheets()[0].getLastRow() === 0 ? ss.getSheets()[0].setName('Leggimi') : ss.insertSheet('Leggimi', 0);
    leggimi.getRange(1, 1, 9, 1).setValues([
      ['Menù degli eventi del sito ristorantepassone.it: una scheda per pagina.'],
      ['Il nome della scheda è quello della pagina: comunioni, cresime, meeting-e-cene-aziendali.'],
      ['Una riga per piatto. Le righe con lo stesso «Menù» fanno un menù, nell\'ordine del foglio.'],
      ['Stagione: «Autunno-inverno», «Primavera-estate» o vuoto. Lettera: l\'iniziale nel medaglione.'],
      ['Piatto vuoto: la portata compare senza piatti (es. «Caffè»).'],
      ['Visibile «no»: la riga resta nel foglio ma sparisce dal sito.'],
      ['Il sito si aggiorna da solo entro 5 minuti.'],
      ['Allergeni e piatti nuovi: da far confermare alla cucina prima di pubblicarli.'],
      ['Non rinominare le colonne della prima riga.']
    ]);
    leggimi.setColumnWidth(1, 720);
  }
  const ai = 'Autunno-inverno', pe = 'Primavera-estate';
  const chiusura = [['Dessert', 'Torta di nostra produzione'], ['Caffè', ''], ['Vini', 'Bianco e Rosso della nostra cantina'], ['Vini', 'Acqua naturale e frizzante']];
  const festa = [
    ['Liquirizia', ai, 'L', [['Antipasto', 'Tortino alle cime di rapa piccanti e salsiccia con fonduta di zola e noci'], ['Antipasto', 'Prosciutto crudo, Salame brianzolo'], ['Primi', 'Gnocchetti di zucca con crema di patate e speck'], ['Secondo', 'Vitello cotto a bassa temperatura alle erbe con purè']]],
    ['Aloe', ai, 'A', [['Antipasto', '«Purple polpo» su crema di barbabietola e patate viola al rosmarino'], ['Primi', 'Risottino acquerello con funghi e zafferano'], ['Primi', 'Tortelloni di ricotta con radicchio e Asiago'], ['Secondo', 'Filetto di orata al forno con crosta di patate e olio di taggiasche']]],
    ['Vaniglia', ai, 'V', [['Antipasto', 'Baccalà mantecato su crema di carote, cipolle marinate e crumble all’aneto'], ['Antipasto', 'Piccola tartare con scaglie di Asiago e pesto di rucola'], ['Primi', 'Risottino acquerello con code di gamberi e pistacchi'], ['Primi', 'Gnocchetti di patate con ragù di coniglio, olive e pomodori secchi'], ['Secondi', 'Filetto di branzino con carciofi e olio alla vaniglia'], ['Secondi', 'Trancetto di patanegra su radicchio al forno e noci con riduzione al melograno']]],
    ['Limone', pe, 'L', [['Antipasto', 'Tartare di manzo con straccetti di zucchine e stracciatella di burrata'], ['Primi', 'Risottino acquerello al rosmarino e scorza di limone'], ['Primi', 'Gnocchetti di carote con crema al parmigiano e speck'], ['Secondo', 'Rotolo di coniglio con patate al forno']]],
    ['Bergamotto', pe, 'B', [['Antipasto', 'Cannolo di baccalà e patate croccanti su gazpacho di pomodoro'], ['Primi', 'Risottino acquerello con mirepoix di verdure'], ['Primi', 'Gnocchetti di patate con code di gamberi rosa e burrata'], ['Secondo', 'Filetto di orata con zucchine e olio al basilico']]],
    ['Cedro', pe, 'C', [['Antipasto', 'Salmone selvaggio marinato su guacamole'], ['Antipasto', 'Tartare di gambero rosso esotica'], ['Antipasto', 'Crostone di acciuga del Cantabrico e burro montato'], ['Primi', 'Risottino acquerello ai sapori del mare'], ['Primi', 'Tortelloni di ricotta con pesto di basilico, fagiolini e pomodori'], ['Secondi', 'Branzino al forno con caponata di verdure'], ['Secondi', 'Filetto di maialino con salsa ai frutti rossi e purè di patate']]]
  ];
  const aziende = [['Dessert', 'Fantasia del maestro pasticcere'], ['Caffè', ''], ['Vini', 'Acqua naturale e frizzante'], ['Vini', 'Vini della nostra cantina']];
  const azienda = [
    ['Proposta menù carne', '', '', [['Antipasto', 'Strudel di funghi e patate con lenticchie di Castelluccio ai porri e salame cotto'], ['Primi piatti', 'Risottino acquerello mantecato al rosmarino e robiola piemontese'], ['Primi piatti', 'Gnocchetti di patate con crema di taleggio, pere e noci'], ['Secondo piatto', 'Reale di manzo brasato alle verdure con polenta rustica']]],
    ['Proposta menù pesce', '', '', [['Antipasto', 'Baccalà mantecato su tortino di spinaci e gamberone al curry'], ['Primi piatti', 'Risottino acquerello mantecato con salmone e polvere di spinaci'], ['Primi piatti', 'Tortelloni fatti in casa con burro alle nocciole e speck'], ['Secondo piatto', 'Filetto di orata su crema di zucca e patate sabbiate']]]
  ];
  const righe = function (menu, coda) {
    const out = [];
    menu.forEach(function (m) { m[3].concat(coda).forEach(function (r) { out.push([m[0], m[1], m[2], r[0], r[1], 'sì']); }); });
    return out;
  };
  [['comunioni', righe(festa, chiusura)], ['cresime', righe(festa, chiusura)], ['meeting-e-cene-aziendali', righe(azienda, aziende)]].forEach(function (x) {
    let s = ss.getSheetByName(x[0]);
    if (s && s.getLastRow() > 1) return; // già piena: non si tocca
    if (!s) s = ss.insertSheet(x[0]);
    s.getRange(1, 1, 1, CONFIG.INTESTAZIONI.length).setValues([CONFIG.INTESTAZIONI]).setFontWeight('bold');
    s.getRange(2, 1, x[1].length, CONFIG.INTESTAZIONI.length).setValues(x[1]);
    s.setFrozenRows(1);
    s.setColumnWidths(1, 4, 150); s.setColumnWidth(5, 520);
  });
  return 'Schede pronte';
}
