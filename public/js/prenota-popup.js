// ═══════════════════════════════════════════════════════════════════════
// Cene a tema · popup «Prenota online» (src/components/PopupPrenota.astro)
//
// 1. Ricorda la campagna da cui arriva il visitatore (utm_*, per la sessione).
// 2. Apre il popup da ogni link a «#prenota» e arrivando su /cene-a-tema/#prenota.
// 3. Chiede a /api/sito/ i posti del momento: «Restano N posti online» o solo telefono.
//    Se il foglio non risponde si resta prenotabili: la soglia la controlla l'Apps Script.
// 4. Valida, invia a /api/prenota/ e mostra la conferma con Google Calendar e .ics.
//    Nel dataLayer solo codice, serata e persone: mai nome, email o telefono.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  var popup = document.querySelector('[data-popup-prenota]');
  var serata = null;
  try { serata = JSON.parse(document.getElementById('dati-serata').textContent || 'null'); } catch (e) {}
  if (!popup || !serata || typeof popup.showModal !== 'function') return;

  var q = function (s) { return popup.querySelector(s); };
  // Pagine /en-gb/: testi in inglese (17/12/2026)
  var EN = document.documentElement.lang === 'en-GB';
  var T = function (it, en) { return EN ? en : it; };
  var pers = function (n) { return n + (EN ? (n === 1 ? ' person' : ' people') : (n === 1 ? ' persona' : ' persone')); };
  var form = q('[data-modulo-prenota]');
  var stato = { persone: 2, max: serata.maxPersone || 10, inInvio: false };

  // ─── 1. Provenienza ───
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign'], provenienza = {};
  try {
    var qs = new URLSearchParams(location.search);
    var salvata = JSON.parse(sessionStorage.getItem('passone-utm') || '{}');
    UTM.forEach(function (k) { provenienza[k] = (qs.get(k) || salvata[k] || '').slice(0, 80); });
    if (UTM.some(function (k) { return qs.get(k); })) sessionStorage.setItem('passone-utm', JSON.stringify(provenienza));
  } catch (e) { UTM.forEach(function (k) { provenienza[k] = ''; }); }

  // ─── 2. Apertura e chiusura ───
  function apri() {
    if (!popup.open) popup.showModal();
    document.documentElement.classList.add('popup-aperto');
  }
  function chiudi() { if (popup.open) popup.close(); }
  popup.addEventListener('close', function () {
    document.documentElement.classList.remove('popup-aperto');
    if (location.hash === '#prenota') history.replaceState(null, '', location.pathname + location.search);
  });
  popup.addEventListener('click', function (e) { if (e.target === popup) chiudi(); });   // clic sul velo
  popup.querySelectorAll('[data-chiudi-popup]').forEach(function (b) { b.addEventListener('click', chiudi); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="#prenota"]');
    if (!a || popup.contains(a)) return;
    e.preventDefault();
    apri();
  });
  if (location.hash === '#prenota') apri();

  // ─── 3. Disponibilità dal vivo ───
  function prenotabile(s) { return s.disponibilita === 'aperta' || s.disponibilita === 'pochi'; }
  function applica(s) {
    serata.disponibilita = s.disponibilita; serata.postiOnline = s.postiOnline;
    var aperta = prenotabile(s);
    var testo = s.disponibilita === 'pochi' ? T('Restano ' + s.postiOnline + (s.postiOnline === 1 ? ' posto online' : ' posti online'), (s.postiOnline === 1 ? 'Only 1 place left online' : 'Only ' + s.postiOnline + ' places left online'))
      : s.disponibilita === 'completa' ? T('Serata al completo', 'Fully booked')
      : s.disponibilita === 'telefono' ? T('Posti online esauriti: prenota al telefono o su WhatsApp', 'No places left online: book by phone or on WhatsApp') : '';
    document.querySelectorAll('[data-posti]').forEach(function (n) { n.textContent = testo; n.hidden = !testo; });
    q('[data-solo-telefono]').hidden = aperta;
    form.hidden = !aperta;
    // Posti online finiti: i bottoni della pagina aprono sempre il popup, che al posto del modulo
    // mostra telefono e WhatsApp. Testi corti: quello in testata resta «Prenota» e sta su una riga.
    if (!aperta) {
      q('[data-passo-titolo]').textContent = T('Prenota', 'Book');
      document.querySelectorAll('a[href$="#prenota"]').forEach(function (a) {
        if (popup.contains(a)) return;
        a.textContent = a.closest('.testata') ? T('Prenota', 'Book') : T('Prenota al telefono o su WhatsApp', 'Book by phone or on WhatsApp');
      });
    }
    stato.max = aperta ? (s.maxPersone || 10) : 10;
    if (stato.persone > stato.max) stato.persone = Math.max(1, stato.max);
    aggiornaPersone();
  }
  fetch('/api/sito/', { headers: { accept: 'application/json' } })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || !d.ok) return;
      // Il codice nasce da data e nome: se nel frattempo il nome è cambiato nel foglio (o la
      // pagina arriva dalla cache della CDN) si cerca la serata per data. Se non c'è proprio
      // si lascia lo stato della pagina: la soglia la controlla comunque /api/prenota/.
      var serate = d.serate || [];
      var viva = serate.filter(function (x) { return x.codice === serata.codice; })[0]
        || serate.filter(function (x) { return x.data === serata.data; })[0];
      if (viva) applica(viva);
    })
    .catch(function () {});

  // ─── Contatore persone ───
  function aggiornaPersone() {
    q('[data-persone]').textContent = stato.persone;
    q('[data-meno]').disabled = stato.persone <= 1;
    q('[data-piu]').disabled = stato.persone >= stato.max;
    q('[data-persone-aiuto]').textContent = stato.persone >= stato.max && stato.max < 10
      ? T('Online restano ' + stato.max + (stato.max === 1 ? ' posto' : ' posti') + '. Per più persone chiamaci.', (stato.max === 1 ? 'Only 1 place' : 'Only ' + stato.max + ' places') + ' left online. For more people please call us.')
      : T('Fino a ' + stato.max + ' persone online. Per gruppi più grandi chiamaci.', 'Up to ' + stato.max + ' people online. For larger groups please call us.');
  }
  q('[data-meno]').addEventListener('click', function () { if (stato.persone > 1) { stato.persone--; aggiornaPersone(); aggiornaDomande(); } });
  q('[data-piu]').addEventListener('click', function () { if (stato.persone < stato.max) { stato.persone++; aggiornaPersone(); aggiornaDomande(); } });

  // ─── Domande obbligatorie: con un solo «Sì» si prenota al telefono o su WhatsApp ───
  var domande = Array.prototype.slice.call(popup.querySelectorAll('[data-domanda]'));
  function risposta(d) { var c = d.querySelector('input:checked'); return c ? c.value : ''; }
  function richieste() { return domande.filter(function (d) { return risposta(d) === 'si'; }).map(function (d) { return d.dataset.breve; }); }
  function aggiornaDomande() {
    var si = richieste();
    q('[data-richiesta]').hidden = !si.length;
    q('[data-chiusura]').hidden = si.length > 0;
    if (si.length) {
      var wa = q('[data-wa-richiesta]'), base = wa.getAttribute('href').split('?')[0];
      wa.setAttribute('href', base + '?text=' + encodeURIComponent(EN
        ? 'Hello, I would like to book the themed dinner «' + serata.nome + '» on ' + serata.quando + ' for ' + pers(stato.persone) + '. At our table we have: ' + si.join(', ') + '.'
        : 'Ciao, vorrei prenotare per la cena a tema «' + serata.nome + '» di ' + serata.quando.toLowerCase() + ' per ' + pers(stato.persone) + '. Al tavolo abbiamo: ' + si.join(', ') + '.'));
    }
  }
  domande.forEach(function (d) { d.addEventListener('change', aggiornaDomande); });

  // ─── 4. Validazione e invio ───
  var CONTROLLI = {
    nome: function (v) { return v.trim().length >= 2; },
    cognome: function (v) { return v.trim().length >= 2; },
    telefono: function (v) { return v.replace(/\D/g, '').length >= 6; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  };
  function segna(campi) {
    popup.querySelectorAll('[data-errore]').forEach(function (e) {
      var errato = campi.indexOf(e.dataset.errore) !== -1;
      e.classList.toggle('campo__errore--visibile', errato);
      var i = form.elements[e.dataset.errore];
      if (i && i.setAttribute && i.type !== 'checkbox') i.setAttribute('aria-invalid', errato ? 'true' : 'false');
    });
    var primo = campi[0] && (campi[0] === 'domande' ? domande[0].querySelector('input') : form.elements[campi[0]]);
    if (primo && primo.focus) primo.focus();
  }
  Object.keys(CONTROLLI).forEach(function (n) {
    form.elements[n].addEventListener('blur', function () {
      if (form.elements[n].value) form.querySelector('[data-errore="' + n + '"]').classList.toggle('campo__errore--visibile', !CONTROLLI[n](form.elements[n].value));
    });
  });

  function errore(testo) {
    q('[data-errore-testo]').textContent = testo;
    q('[data-errore-invio]').hidden = false;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (stato.inInvio || !prenotabile(serata) || richieste().length) return;
    q('[data-errore-invio]').hidden = true;
    var campi = Object.keys(CONTROLLI).filter(function (n) { return !CONTROLLI[n](form.elements[n].value); });
    if (domande.some(function (d) { return !risposta(d); })) campi.push('domande');
    if (!form.elements.privacy.checked) campi.push('privacy');
    segna(campi);
    if (campi.length) return;

    var bottone = form.querySelector('button[type=submit]');
    stato.inInvio = true; bottone.disabled = true; bottone.textContent = T('Invio in corso…', 'Sending…');
    var attesa = setTimeout(function () {
      q('[data-attesa]').textContent = T('Stiamo registrando la prenotazione e inviando l’email di conferma: può richiedere fino a 20 secondi. Non chiudere la pagina.', 'We are recording your booking and sending the confirmation email: it can take up to 20 seconds. Please do not close the page.');
    }, 4000);
    var dati = {
      serata: serata.codice,
      nome: form.elements.nome.value.trim(), cognome: form.elements.cognome.value.trim(),
      telefono: form.elements.telefono.value.trim(), email: form.elements.email.value.trim(),
      persone: stato.persone, note: form.elements.note.value.trim(), privacy: true,
      domande: domande.reduce(function (o, d) { o[d.dataset.domanda] = risposta(d); return o; }, {}),
      'sito-web': form.elements['sito-web'].value,
      utm_source: provenienza.utm_source, utm_medium: provenienza.utm_medium, utm_campaign: provenienza.utm_campaign,
      // Lingua della pagina: conferma, calendario e invito .ics arrivano in inglese (Apps Script v1.12.0)
      lingua: EN ? 'en' : 'it'
    };
    fetch('/api/prenota/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(dati) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (esito) {
        clearTimeout(attesa);
        if (esito && esito.ok) return conferma(dati, esito);
        errore(EN ? 'We could not record your booking. Please try again shortly or call us.' : (esito && esito.messaggio || 'Non siamo riusciti a registrare la prenotazione. Riprova tra poco o chiamaci.'));
        riattiva();
      })
      .catch(function () {
        clearTimeout(attesa);
        errore(T('La connessione si è interrotta. Controlla la tua email: se è arrivata la conferma, la prenotazione è fatta. Altrimenti riprova: non verrà registrata due volte.', 'The connection was interrupted. Check your email: if the confirmation has arrived, your booking is made. Otherwise try again: it will not be recorded twice.'));
        riattiva();
      });
  });
  function riattiva() {
    stato.inInvio = false;
    var b = form.querySelector('button[type=submit]');
    b.disabled = false; b.textContent = T('Conferma la prenotazione', 'Confirm the booking');
  }

  // ─── Conferma: riepilogo, calendario, conversione ───
  function due(n) { return (n < 10 ? '0' : '') + n; }
  function orari() {
    var m = String(serata.ora || '20:00').match(/(\d{1,2})[:.](\d{2})/) || [0, 20, 0];
    var d = serata.data.replace(/-/g, '');
    var h = Number(m[1]), min = Number(m[2]);
    var fine = h + 3;   // durata indicativa: tre ore
    return { inizio: d + 'T' + due(h) + due(min) + '00', fine: d + 'T' + due(Math.min(fine, 23)) + due(fine > 23 ? 59 : min) + '00' };
  }
  function conferma(dati, esito) {
    var o = orari(), titolo = T('Cena a tema · ', 'Themed dinner · ') + serata.nome;
    var dettagli = T('Prenotazione ', 'Booking ') + (esito.codice || '') + ' · ' + pers(dati.persone) +
      T('. Per modificare o disdire: 039 9930075 o WhatsApp 351 738 7078.', '. To change or cancel: +39 039 9930075 or WhatsApp +39 351 738 7078.');
    q('[data-fatto-titolo]').textContent = T('Ti aspettiamo, ', 'We look forward to seeing you, ') + dati.nome;
    q('[data-fatto-riepilogo]').textContent = serata.nome + ' · ' + serata.quando + ' · ' + pers(dati.persone) + '.';
    var emailOk = !esito.email || /^✅/.test(esito.email);
    q('[data-fatto-email]').textContent = emailOk
      ? T('Ti abbiamo mandato la conferma a ', 'We have sent the confirmation to ') + dati.email + '.'
      : T('L’email di conferma non è partita, ma la prenotazione è registrata: tieni nota del codice.', 'The confirmation email could not be sent, but your booking is recorded: please make a note of the code.');
    q('[data-fatto-codice]').textContent = esito.codice || '—';
    q('[data-google-calendar]').setAttribute('href', 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(titolo) + '&dates=' + o.inizio + '/' + o.fine + '&ctz=Europe/Rome' +
      '&details=' + encodeURIComponent(dettagli) + '&location=' + encodeURIComponent(serata.indirizzo));
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ristorante Passone//Cene a tema//IT', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + (esito.codice || Date.now()) + '@ristorantepassone.it',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
      'DTSTART;TZID=Europe/Rome:' + o.inizio, 'DTEND;TZID=Europe/Rome:' + o.fine,
      'SUMMARY:' + titolo.replace(/[,;]/g, '\\$&'), 'DESCRIPTION:' + dettagli.replace(/[,;]/g, '\\$&'),
      'LOCATION:' + serata.indirizzo.replace(/[,;]/g, '\\$&'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    q('[data-ics]').setAttribute('href', URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })));
    var conversione = { event: 'prenotazione_confermata', codice_prenotazione: esito.codice || '', serata: serata.nome, data_serata: serata.data, persone: dati.persone, posizione: 'popup-cene-a-tema' };

    // Pagina di ringraziamento (17/12/2026): il riepilogo passa in sessionStorage, la conversione parte là.
    // Se il browser non tiene la sessione, si resta qui con il riepilogo nel popup.
    try {
      sessionStorage.setItem('passone-prenotazione', JSON.stringify({
        nome: dati.nome, email: dati.email, codice: esito.codice || '', gestisci: esito.gestisci || '', emailOk: emailOk,
        riepilogo: q('[data-fatto-riepilogo]').textContent, calendario: q('[data-google-calendar]').getAttribute('href'),
        ics: ics, conversione: conversione
      }));
      location.href = EN ? '/en-gb/thank-you/themed-dinner-booking/' : '/grazie/prenotazione-cena-a-tema/';
      return;
    } catch (e) {}

    q('[data-passo="modulo"]').hidden = true;
    q('[data-passo="fatto"]').hidden = false;
    q('[data-passo-titolo]').textContent = T('Prenotazione confermata', 'Booking confirmed');
    q('[data-fatto-titolo]').focus();
    form.reset();

    // Conversione per GTM/GA4, senza dati personali
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(conversione);
  }

  applica(serata);
})();
