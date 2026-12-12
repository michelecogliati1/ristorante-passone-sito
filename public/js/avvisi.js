// ═══════════════════════════════════════════════════════════════════════
// Banner in testata e popup degli eventi, dal foglio Google
// (scheda «Sito · Banner e popup» del foglio delle cene a tema).
//
// Rispetto al sito del TRE, da cui prende l'idea:
// - le date «Dal» e «Al» le controlla il browser al momento della visita, non la
//   pubblicazione: un avviso programmato si accende e si spegne da solo, giusto;
// - il foglio si legge da /api/sito/ (cache di 30 secondi sulla CDN): niente da pubblicare;
// - l'ultimo stato resta nel browser, così il banner compare subito anche nelle pagine dopo;
// - il popup si vede una volta per avviso (non a ogni visita), mai sulla pagina dove porta
//   e mai sopra un altro popup; il banner chiuso resta chiuso finché l'avviso non cambia.
// I testi entrano sempre come testo (textContent), mai come HTML.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  var posto = document.querySelector('[data-avvisi-banner]');
  if (!posto) return;
  var CACHE = 'passone-avvisi', ls = window.localStorage;
  function leggi(k) { try { return ls.getItem(k); } catch (e) { return null; } }
  function scrivi(k, v) { try { ls.setItem(k, v); } catch (e) {} }

  // Oggi a Montevecchia, come «aaaa-mm-gg»
  var oggi = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  function attivo(a) { return (!a.dal || a.dal <= oggi) && (!a.al || a.al >= oggi); }
  function percorso(link) { try { return new URL(link, location.href).pathname; } catch (e) { return ''; } }
  function el(tag, classe, testo) { var n = document.createElement(tag); if (classe) n.className = classe; if (testo) n.textContent = testo; return n; }
  function traccia(evento, a) { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: evento, avviso: a.titolo, link: a.link }); }

  // ─── Banner ───
  var bannerId = null;
  function altezza() {
    var b = posto.firstElementChild;
    document.documentElement.style.setProperty('--altezza-avviso', b ? b.offsetHeight + 'px' : '0px');
  }
  function banner(avvisi) {
    var a = avvisi.filter(function (x) { return x.tipo !== 'popup' && attivo(x) && !leggi('passone-banner-chiuso-' + x.id); })[0];
    if ((a && a.id) === bannerId) return;
    bannerId = a ? a.id : null;
    posto.replaceChildren();
    if (a) {
      var b = el('div', 'avviso-banner');
      var testo = el('p', 'avviso-banner__testo');
      testo.appendChild(el('strong', '', a.titolo));
      if (a.testo) testo.appendChild(el('span', 'avviso-banner__extra', ' · ' + a.testo));
      b.appendChild(testo);
      if (a.link) {
        var l = el('a', 'avviso-banner__link', a.bottone || 'Scopri di più');
        l.href = a.link;
        l.addEventListener('click', function () { traccia('avviso_banner_clic', a); });
        b.appendChild(l);
      }
      var x = el('button', 'avviso-banner__chiudi');
      x.type = 'button';
      x.setAttribute('aria-label', 'Chiudi l’avviso');
      x.textContent = '×';
      x.addEventListener('click', function () { scrivi('passone-banner-chiuso-' + a.id, '1'); posto.replaceChildren(); bannerId = null; altezza(); });
      b.appendChild(x);
      posto.appendChild(b);
    }
    altezza();
  }
  window.addEventListener('resize', altezza);

  // ─── Popup ───
  var popupFatto = false;
  function popup(avvisi) {
    if (popupFatto) return;
    var qui = location.pathname;
    var a = avvisi.filter(function (x) {
      return x.tipo !== 'banner' && attivo(x) && !leggi('passone-popup-visto-' + x.id) && (!x.link || percorso(x.link) !== qui);
    })[0];
    if (!a) return;
    popupFatto = true;
    setTimeout(function () {
      if (document.querySelector('dialog[open]') || document.documentElement.classList.contains('menu-aperto')) { popupFatto = false; return; }
      var d = el('dialog', 'popup popup--avviso');
      d.setAttribute('aria-label', a.titolo);
      var chiudi = el('button', 'popup__chiudi popup__chiudi--sopra');
      chiudi.type = 'button';
      chiudi.innerHTML = '<img src="/img/icone/chiudi.svg" width="24" height="24" alt=""><span class="solo-lettori">Chiudi</span>';
      chiudi.addEventListener('click', function () { d.close(); });
      d.appendChild(chiudi);
      if (a.immagine) {
        var img = el('img', 'popup--avviso__foto');
        img.src = a.immagine; img.alt = ''; img.width = 640; img.height = 400;
        d.appendChild(img);
      }
      var corpo = el('div', 'popup--avviso__corpo');
      if (a.occhiello) corpo.appendChild(el('p', 'occhiello', a.occhiello));
      corpo.appendChild(el('h2', 't-h3', a.titolo));
      if (a.testo) corpo.appendChild(el('p', '', a.testo));
      if (a.link) {
        var l = el('a', 'btn', a.bottone || 'Scopri di più');
        l.href = a.link;
        l.addEventListener('click', function () { traccia('avviso_popup_clic', a); });
        corpo.appendChild(l);
      }
      d.appendChild(corpo);
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      d.addEventListener('close', function () { document.documentElement.classList.remove('popup-aperto'); d.remove(); });
      document.body.appendChild(d);
      d.showModal();
      document.documentElement.classList.add('popup-aperto');
      scrivi('passone-popup-visto-' + a.id, oggi);
      traccia('avviso_popup_visto', a);
    }, 4000);
  }

  function usa(avvisi) { if (Array.isArray(avvisi)) { banner(avvisi); popup(avvisi); } }

  // Prima l'ultimo stato salvato (banner subito), poi quello fresco
  try { usa((JSON.parse(leggi(CACHE) || 'null') || {}).avvisi); } catch (e) {}
  fetch('/api/sito/', { headers: { accept: 'application/json' } })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || !d.ok) return;
      scrivi(CACHE, JSON.stringify({ avvisi: d.avvisi || [] }));
      usa(d.avvisi || []);
      if (!(d.avvisi || []).length && bannerId) { posto.replaceChildren(); bannerId = null; altezza(); }
    })
    .catch(function () {});
})();
