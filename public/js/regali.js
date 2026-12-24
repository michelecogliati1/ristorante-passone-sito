// ═══════════════════════════════════════════════════════════════════════
// Regali · comportamento di /idee-regalo/ (tutto l'anno) e /cesti-natalizi/
//
// 1. La richiesta (il «cesto»): ogni scheda ha «Aggiungi» e poi − / +.
//    La scelta resta in sessionStorage: ricaricando la pagina non si perde.
//    Il cesto su misura si compone nel riquadro #componi: i prodotti scelti
//    lì (`cesto`) restano separati da quelli presi sciolti (`scelta`), così
//    lo staff sa esattamente cosa va dentro il cesto.
// 2. Il modulo si adatta a cosa c'è nella richiesta, per tipologia:
//    - cesti: un biglietto con dedica per OGNI cesto (Cesto 1, Cesto 2…);
//    - buoni: ricezione e un intestatario per OGNI buono;
//    - prodotti sciolti: sciolti oppure in confezione regalo, e allora quante (da una in su)
//      e quali prodotti in ognuna, con la sua dedica.
//    Restano libere solo le note generali. Ritiro solo se serve.
// 3. Validazione, invio a /api/regali/, poi la pagina grazie.
//    Nel dataLayer mai dati personali: solo codice, numero di articoli, totale.
// 4. L'indice delle categorie resta sotto la testata e accende la sezione a vista.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  // Lingua dalla pagina: /en-gb/christmas-hampers/ ha <html lang="en-GB"> (17/12/2026)
  var EN = /^en/i.test(document.documentElement.lang || "");
  var t = function (it, en) { return EN ? en : it; };
  var catalogo = [], ritiro = {};
  try { catalogo = JSON.parse($("rg-catalogo").textContent || "[]"); ritiro = JSON.parse($("rg-ritiro").textContent || "{}"); } catch (e) {}
  var perId = {}; catalogo.forEach(function (p) { perId[p.id] = p; });
  // Due pagine, due scelte separate: «Regali di Natale» e «Idee regalo» (tutto l'anno)
  var OCCASIONE = $("modulo-regali").getAttribute("data-occasione") || "natale", CODA = OCCASIONE === "natale" ? "" : "-anno";
  var CHIAVE = "passone-regali-scelta" + CODA, CHIAVE_CESTO = "passone-regali-cesto" + CODA, CHIAVE_COPIE = "passone-regali-cesto-copie" + CODA;
  var suMisura = catalogo.filter(function (p) { return p.suMisura; })[0] || { nome: t("Cesto su misura", "Made-to-order hamper"), immagine: "" };
  var euro = new Intl.NumberFormat(t("it-IT", "en-GB"), { style: "currency", currency: "EUR" });

  // ─── Provenienza (utm) ───
  var UTM = ["utm_source", "utm_medium", "utm_campaign"], provenienza = {};
  try {
    var qs = new URLSearchParams(location.search), salvata = JSON.parse(sessionStorage.getItem("passone-utm") || "{}");
    UTM.forEach(function (k) { provenienza[k] = (qs.get(k) || salvata[k] || "").slice(0, 80); });
    if (UTM.some(function (k) { return qs.get(k); })) sessionStorage.setItem("passone-utm", JSON.stringify(provenienza));
  } catch (e) { UTM.forEach(function (k) { provenienza[k] = ""; }); }

  // La barra in basso serve a raggiungere il modulo: quando è già a vista si nasconde
  var moduloVisibile = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (v) { moduloVisibile = v[0].isIntersecting; aggiorna(); }, { rootMargin: "0px 0px -30% 0px" }).observe($("richiesta"));
  }

  // ─── 1. La scelta ───
  var scelta = {};
  try { scelta = JSON.parse(sessionStorage.getItem(CHIAVE) || "{}") || {}; } catch (e) {}
  Object.keys(scelta).forEach(function (id) { if (!perId[id] || perId[id].esaurito || perId[id].suMisura || !(scelta[id] >= 1)) delete scelta[id]; });
  // Il contenuto del cesto su misura: { id: quantità }
  var cesto = {};
  try { cesto = JSON.parse(sessionStorage.getItem(CHIAVE_CESTO) || "{}") || {}; } catch (e) {}
  Object.keys(cesto).forEach(function (id) { if (!perId[id] || perId[id].esaurito || !perId[id].componibile || !(cesto[id] >= 1)) delete cesto[id]; });
  // Quanti cesti su misura uguali
  var copie = 1;
  try { copie = Math.min(50, Math.max(1, parseInt(sessionStorage.getItem(CHIAVE_COPIE), 10) || 1)); } catch (e) {}
  function salva() { try { sessionStorage.setItem(CHIAVE, JSON.stringify(scelta)); sessionStorage.setItem(CHIAVE_CESTO, JSON.stringify(cesto)); sessionStorage.setItem(CHIAVE_COPIE, String(copie)); } catch (e) {} }
  function nelCesto(id, qta) {
    if (qta < 1) delete cesto[id]; else cesto[id] = Math.min(qta, 50);
    if (!idsCesto().length) copie = 1;
    salva(); aggiorna();
  }
  function idsCesto() { return Object.keys(cesto); }
  function pezziCesto() { return idsCesto().reduce(function (s, id) { return s + cesto[id]; }, 0); }
  function totaleCesto() { return idsCesto().reduce(function (s, id) { return s + (perId[id].prezzo || 0) * cesto[id]; }, 0); }
  function imposta(id, qta) {
    if (qta < 1) delete scelta[id]; else scelta[id] = Math.min(qta, 50);
    salva(); aggiorna();
  }
  function ids() { return Object.keys(scelta); }
  function haSuMisura() { return idsCesto().length > 0; }
  function numero() { return ids().reduce(function (s, id) { return s + scelta[id]; }, 0) + (haSuMisura() ? copie : 0); }
  function totale() { return ids().reduce(function (s, id) { return s + (perId[id].prezzo || 0) * scelta[id]; }, 0) + totaleCesto() * copie; }
  function haBuoni() { return ids().some(function (id) { return perId[id].buono; }); }
  function soloBuoni() { return !haSuMisura() && ids().length > 0 && ids().every(function (id) { return perId[id].buono; }); }
  function haSciolti() { return ids().some(function (id) { return perId[id].componibile; }); }

  // ─── I dettagli per singolo regalo ───
  // dediche["id#n"] = biglietto dell'n-esimo cesto di quel tipo; intestatari["id#n"] = nome sul buono.
  // La chiave segue il prodotto, non la posizione: aggiungendo un cesto i testi già scritti non si spostano.
  // conf[i] = { art: { id: quantità }, dedica } per ogni confezione di prodotti sciolti.
  var CHIAVE_DET = "passone-regali-dettagli" + CODA, UNITA_MAX = 30, CONF_MIN = 1, CONF_MAX = 12;
  var det = { dediche: {}, dedicaUguale: false, dedicaTutti: "", intestatari: {}, stessoDest: false, intestatarioTutti: "", nConf: CONF_MIN, conf: [] };
  try {
    var salvati = JSON.parse(sessionStorage.getItem(CHIAVE_DET) || "{}") || {};
    Object.keys(det).forEach(function (k) { if (typeof salvati[k] === typeof det[k] && Array.isArray(salvati[k]) === Array.isArray(det[k])) det[k] = salvati[k]; });
  } catch (e) {}
  function salvaDet() { try { sessionStorage.setItem(CHIAVE_DET, JSON.stringify(det)); } catch (e) {} }
  function ripeti(id, nome, q) { var a = []; for (var i = 0; i < q; i++) a.push({ n: nome, k: id + "#" + i }); return a; }
  // I cesti uno per uno, nell'ordine dell'elenco: prima quelli pronti, poi quelli su misura
  function unitaCesti() {
    var u = [];
    ids().forEach(function (id) { var p = perId[id]; if (!p.buono && !p.componibile) u = u.concat(ripeti(id, p.nome, scelta[id])); });
    return haSuMisura() ? u.concat(ripeti("su-misura", suMisura.nome, copie)) : u;
  }
  function unitaBuoni() {
    var u = [];
    ids().forEach(function (id) { var p = perId[id]; if (p.buono) u = u.concat(ripeti(id, p.nome, scelta[id])); });
    return u;
  }
  function idsSciolti() { return ids().filter(function (id) { return perId[id].componibile; }); }
  function inConfezioni() { return haSciolti() && scelto("confezione") === "piu-cesti"; }
  // Tiene le confezioni coerenti con i prodotti scelti: numero giusto, niente più pezzi di quelli presi
  function sistemaConfezioni() {
    det.nConf = Math.min(CONF_MAX, Math.max(CONF_MIN, det.nConf || CONF_MIN));
    while (det.conf.length < det.nConf) det.conf.push({ art: {}, dedica: "" });
    det.conf.length = det.nConf;
    var presi = {};
    det.conf.forEach(function (c) {
      if (!c.art || typeof c.art !== "object") c.art = {};
      if (typeof c.dedica !== "string") c.dedica = "";
      Object.keys(c.art).forEach(function (id) {
        var max = perId[id] && perId[id].componibile ? (scelta[id] || 0) - (presi[id] || 0) : 0;
        var q = Math.min(Math.floor(c.art[id]) || 0, max);
        if (q > 0) { c.art[id] = q; presi[id] = (presi[id] || 0) + q; } else delete c.art[id];
      });
    });
    return presi;
  }
  function restoDi(id, presi) { return (scelta[id] || 0) - (presi[id] || 0); }
  function confezioniOk() { return det.conf.slice(0, det.nConf).every(function (c) { return Object.keys(c.art).length > 0; }); }

  // ─── Schede che si girano: «i» mostra le regole d'uso, × torna al fronte ───
  function gira(scheda, aperta) {
    if (!scheda) return;
    var fronte = scheda.querySelector(".fronte"), retro = scheda.querySelector(".retro"), apri = scheda.querySelector("[data-gira]");
    scheda.classList.toggle("girata", aperta);
    if (aperta) { fronte.setAttribute("inert", ""); retro.removeAttribute("inert"); } else { retro.setAttribute("inert", ""); fronte.removeAttribute("inert"); }
    if (apri) apri.setAttribute("aria-expanded", aperta ? "true" : "false");
    // il fuoco segue la faccia a vista, così da tastiera non si resta sul lato nascosto
    var meta = aperta ? retro.querySelector("h3") : apri;
    if (meta) meta.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (ev) {
    var g = ev.target.closest("[data-gira],[data-rigira]");
    if (g) { gira(g.closest(".rg-scheda"), g.hasAttribute("data-gira")); return; }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    var aperta = ev.target.closest && ev.target.closest(".rg-scheda.girata");
    if (aperta) gira(aperta, false);
  });

  document.addEventListener("click", function (ev) {
    var c = ev.target.closest("[data-cesto-piu],[data-cesto-meno],[data-svuota-cesto],[data-copie-piu],[data-copie-meno]");
    if (c) {
      if (c.hasAttribute("data-svuota-cesto")) { cesto = {}; copie = 1; salva(); aggiorna(); return; }
      if (c.hasAttribute("data-copie-piu") || c.hasAttribute("data-copie-meno")) {
        if (!haSuMisura()) return;
        var dentroLista = !!c.closest(".rg-lista");
        copie = Math.min(50, Math.max(1, copie + (c.hasAttribute("data-copie-piu") ? 1 : -1)));
        salva(); aggiorna();
        // l'elenco del riepilogo viene ricostruito: il fuoco torna sul bottone
        if (dentroLista) { var di = document.querySelector(".rg-lista [" + (c.hasAttribute("data-copie-piu") ? "data-copie-piu" : "data-copie-meno") + "]:not(:disabled)") || document.querySelector(".rg-lista [data-copie-piu]"); if (di) di.focus(); }
        return;
      }
      var idc = c.getAttribute("data-cesto-piu") || c.getAttribute("data-cesto-meno");
      if (!perId[idc] || !perId[idc].componibile) return;
      nelCesto(idc, (cesto[idc] || 0) + (c.hasAttribute("data-cesto-piu") ? 1 : -1));
      return;
    }
    var k = ev.target.closest("[data-nconf-piu],[data-nconf-meno],[data-conf-piu],[data-conf-meno]");
    if (k) {
      if (k.hasAttribute("data-nconf-piu")) det.nConf = Math.min(CONF_MAX, det.nConf + 1);
      else if (k.hasAttribute("data-nconf-meno")) det.nConf = Math.max(CONF_MIN, det.nConf - 1);
      else {
        var dove = (k.getAttribute("data-conf-piu") || k.getAttribute("data-conf-meno")).split(":"), ci = +dove[0], pid = dove[1];
        var conf = det.conf[ci]; if (!conf || !perId[pid]) return;
        var presi = sistemaConfezioni();
        if (k.hasAttribute("data-conf-piu")) { if (restoDi(pid, presi) > 0) conf.art[pid] = (conf.art[pid] || 0) + 1; }
        else if (conf.art[pid] > 1) conf.art[pid]--; else delete conf.art[pid];
      }
      $("rg-confezioni").classList.remove("errato");
      salvaDet(); aggiorna();
      return;
    }
    var b = ev.target.closest("[data-aggiungi],[data-piu],[data-meno],[data-rimuovi]");
    if (!b) return;
    var id = b.getAttribute("data-aggiungi") || b.getAttribute("data-piu") || b.getAttribute("data-meno") || b.getAttribute("data-rimuovi");
    if (!perId[id]) return;
    if (b.hasAttribute("data-aggiungi")) {
      imposta(id, 1);
      var qta = document.querySelector('[data-azione="' + id + '"] .qta button[data-piu]');
      if (qta) qta.focus();
    } else if (b.hasAttribute("data-piu")) imposta(id, (scelta[id] || 0) + 1);
    else if (b.hasAttribute("data-meno")) {
      imposta(id, (scelta[id] || 0) - 1);
      if (!scelta[id]) { var ag = document.querySelector('[data-aggiungi="' + id + '"]'); if (ag && !b.closest(".rg-lista")) ag.focus(); }
    } else imposta(id, 0);
  });

  function el(tag, attrs, figli) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "testo") n.textContent = attrs[k]; else if (k === "classe") n.className = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (figli || []).forEach(function (f) { if (f) n.appendChild(f); });
    return n;
  }

  function aggiorna() {
    // schede
    catalogo.forEach(function (p) {
      var box = document.querySelector('[data-azione="' + p.id + '"]'); if (!box) return;
      var q = scelta[p.id] || 0;
      box.querySelector(".aggiungi").hidden = q > 0;
      box.querySelector(".qta").hidden = q === 0;
      box.querySelector("[data-qta]").textContent = q;
      box.closest(".rg-scheda").classList.toggle("scelta", q > 0);
    });
    // il cesto su misura: righe del riquadro, stato, scheda
    var pezzi = pezziCesto(), totCesto = totaleCesto();
    document.querySelectorAll("[data-cesto-riga]").forEach(function (riga) {
      var id = riga.getAttribute("data-cesto-riga"), q = cesto[id] || 0;
      riga.querySelector("[data-cesto-qta]").textContent = q;
      riga.querySelector("[data-cesto-meno]").disabled = q === 0;
      riga.classList.toggle("dentro", q > 0);
    });
    var riassunto = pezzi + (pezzi === 1 ? t(" prodotto", " product") : t(" prodotti", " products")) + " · " + euro.format(totCesto);
    var quanti = copie > 1 ? copie + t(" cesti · ", " hampers · ") + euro.format(totCesto * copie) : riassunto;
    $("rg-componi-stato").textContent = pezzi ? t("Nel tuo cesto: ", "In your hamper: ") + riassunto + (copie > 1 ? " · " + copie + t(" cesti uguali, ", " identical hampers, ") + euro.format(totCesto * copie) : "") + t(". È già nella richiesta.", ". It's already in your request.") : t("Il cesto è vuoto: aggiungi il primo prodotto.", "The hamper is empty: add the first product.");
    $("rg-componi-copie").hidden = !pezzi;
    document.querySelectorAll("#rg-componi-copie [data-copie]").forEach(function (o) { o.textContent = copie; });
    document.querySelector("#rg-componi-copie [data-copie-meno]").disabled = copie <= 1;
    $("rg-cesto-prezzo").textContent = pezzi ? quanti : t("Secondo i prodotti", "Depends on the products");
    $("rg-cesto-vai").textContent = pezzi ? t("Modifica il cesto", "Edit the hamper") : t("Componi il cesto", "Build the hamper");
    $("rg-cesto-vai").closest(".rg-scheda").classList.toggle("scelta", pezzi > 0);

    // riepilogo nel modulo, diviso per tipologia: cesti, buoni, prodotti sciolti
    var liste = { cesti: $("rg-lista-cesti"), buoni: $("rg-lista-buoni"), sciolti: $("rg-lista-sciolti") };
    Object.keys(liste).forEach(function (k) { liste[k].replaceChildren(); });
    function contatore(nome, q, meno, piu, menoSpento) {
      var m = el("button", { type: "button", "aria-label": t("Uno in meno: ", "One less: ") + nome, testo: "−" }); m.setAttribute(meno[0], meno[1]); if (menoSpento) m.disabled = true;
      var pi = el("button", { type: "button", "aria-label": t("Uno in più: ", "One more: ") + nome, testo: "+" }); pi.setAttribute(piu[0], piu[1]);
      return el("div", { classe: "qta", role: "group", "aria-label": t("Quantità di ", "Quantity of ") + nome }, [m, el("output", { testo: String(q) }), pi]);
    }
    ids().forEach(function (id) {
      var p = perId[id], q = scelta[id];
      liste[p.buono ? "buoni" : p.componibile ? "sciolti" : "cesti"].appendChild(el("li", {}, [
        el("img", { src: p.immagine, alt: "", width: "56", height: "42", loading: "lazy" }),
        el("div", { classe: "rg-voce" }, [
          el("span", { classe: "nome", testo: p.nome + (p.produttore ? " · " + p.produttore : "") }),
          el("span", { classe: "unitario", testo: euro.format(p.prezzo) + t(" cad.", " each") })
        ]),
        contatore(p.nome, q, ["data-meno", id], ["data-piu", id]),
        el("button", { type: "button", classe: "rimuovi", "data-rimuovi": id, "aria-label": t("Togli dalla richiesta: ", "Remove from request: ") + p.nome, testo: "×" })
      ]));
    });
    if (pezzi) {
      liste.cesti.appendChild(el("li", { classe: "rg-cesto" }, [
        el("img", { src: suMisura.immagine, alt: "", width: "56", height: "42", loading: "lazy" }),
        el("div", { classe: "rg-voce" }, [
          el("span", { classe: "nome", testo: suMisura.nome }),
          el("span", { classe: "unitario", testo: euro.format(totCesto) + t(" cad. · in ogni cesto:", " each · in every hamper:") }),
          el("ul", { classe: "dentro" }, idsCesto().map(function (id) { return el("li", { testo: cesto[id] + " × " + perId[id].nome }); })),
          el("a", { href: "#componi", classe: "modifica", testo: t("Modifica il contenuto", "Edit the contents") })
        ]),
        contatore(suMisura.nome, copie, ["data-copie-meno", ""], ["data-copie-piu", ""], copie <= 1),
        el("button", { type: "button", classe: "rimuovi", "data-svuota-cesto": "", "aria-label": t("Togli dalla richiesta: ", "Remove from request: ") + suMisura.nome, testo: "×" })
      ]));
    }
    $("rg-g-cesti").hidden = !liste.cesti.children.length;
    $("rg-g-buoni").hidden = !liste.buoni.children.length;
    $("rg-g-sciolti").hidden = !liste.sciolti.children.length;
    var n = numero(), tot = totale();
    $("rg-vuota").hidden = n > 0;
    $("rg-totale").hidden = n === 0;
    $("rg-totale").textContent = n ? t("Totale indicativo ", "Estimated total ") + euro.format(tot) + t(". Il prezzo finale te lo confermiamo noi.", ". We will confirm the final price.") : "";
    // barra in basso
    $("rg-barra").hidden = n === 0 || moduloVisibile;
    $("rg-barra-n").textContent = n + (n === 1 ? t(" regalo nella richiesta", " gift in your request") : t(" regali nella richiesta", " gifts in your request"));
    $("rg-barra-tot").textContent = tot ? " · " + euro.format(tot) : "";
    // campi che dipendono dalla scelta
    disegnaDettagli();
    $("rg-campi-ritiro").hidden = !serveRitiro();
    aggiornaBottone();
  }

  function scelto(nome) { var c = document.querySelector('input[name="' + nome + '"]:checked'); return c ? c.value : ""; }
  // ─── I riquadri per singolo regalo: si ridisegnano dallo stato a ogni cambio ───
  function campoUnita(etichetta, chiave, valore, max, righe) {
    var id = "u-" + chiave.replace(/[^a-z0-9]+/gi, "-");
    var c = righe ? el("textarea", { id: id, rows: String(righe), maxlength: String(max), "data-det": chiave, "data-k": chiave }) : el("input", { id: id, maxlength: String(max), "data-det": chiave, "data-k": chiave });
    c.value = valore || "";
    return el("div", { classe: "campo" }, [el("label", { "for": id, testo: etichetta }), c]);
  }
  function disegnaUnita(dove, unita, nome, valori, uguale, tutti, chiave, etichettaTutti, max, righe) {
    var box = $(dove); box.replaceChildren();
    if (!unita.length) return;
    if (uguale && unita.length > 1) { box.appendChild(campoUnita(etichettaTutti, chiave + ":tutti", tutti, max, righe)); return; }
    unita.slice(0, UNITA_MAX).forEach(function (u, i) { box.appendChild(campoUnita(nome + " " + (i + 1) + " · " + u.n, chiave + ":" + u.k, valori[u.k], max, righe)); });
    if (unita.length > UNITA_MAX) box.appendChild(el("p", { classe: "aiuto", testo: t("Per gli altri ", "For the other ") + (unita.length - UNITA_MAX) + t(" scrivici nelle note.", ", write to us in the notes.") }));
  }
  function disegnaDettagli() {
    var attivo = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute("data-k") : null;
    var cesti = unitaCesti(), buoni = unitaBuoni();
    $("riga-dedicaUguale").hidden = cesti.length < 2; $("dedicaUguale").checked = det.dedicaUguale;
    disegnaUnita("rg-dediche", cesti, "Cesto", det.dediche, det.dedicaUguale, det.dedicaTutti, "dedica", t("Dedica per tutti i cesti", "Message for all hampers"), 300, 2);
    $("riga-stessoDest").hidden = buoni.length < 2; $("stessoDest").checked = det.stessoDest;
    disegnaUnita("rg-intestatari", buoni, "Buono", det.intestatari, det.stessoDest, det.intestatarioTutti, "intestatario", "Intestati a", 120, 0);

    var aperto = inConfezioni();
    $("rg-confezioni").hidden = !aperto;
    var elenco = $("rg-conf-elenco"); elenco.replaceChildren();
    if (aperto) {
      var presi = sistemaConfezioni(), sciolti = idsSciolti();
      $("rg-nconf").textContent = det.nConf;
      document.querySelector("[data-nconf-meno]").disabled = det.nConf <= CONF_MIN;
      document.querySelector("[data-nconf-piu]").disabled = det.nConf >= CONF_MAX;
      det.conf.forEach(function (c, i) {
        var dentro = Object.keys(c.art).reduce(function (s, id) { return s + c.art[id]; }, 0);
        var righe = sciolti.map(function (id) {
          var p = perId[id], q = c.art[id] || 0, resto = restoDi(id, presi);
          var meno = el("button", { type: "button", "data-conf-meno": i + ":" + id, "data-k": "cm:" + i + ":" + id, "aria-label": t("Togli dalla confezione ", "Remove from pack ") + (i + 1) + ": " + p.nome, testo: "−" }); meno.disabled = q === 0;
          var piu = el("button", { type: "button", "data-conf-piu": i + ":" + id, "data-k": "cp:" + i + ":" + id, "aria-label": t("Metti nella confezione ", "Put in pack ") + (i + 1) + ": " + p.nome, testo: "+" }); piu.disabled = resto === 0;
          // tre stati, tre pesi: qui dentro (fatto), ancora da sistemare (attivo), sistemato altrove (spento)
          return el("li", { classe: (q ? "dentro" : "") + (resto ? " da-fare" : " finito") }, [
            el("span", { classe: "nome", testo: p.nome }),
            el("span", { classe: "resto", testo: resto ? (resto === 1 ? t("ne resta 1", "1 left") : t("ne restano ", "") + resto + t("", " left")) : (q ? t("✓ sistemato", "✓ placed") : t("✓ già sistemato", "✓ already placed")) }),
            el("div", { classe: "qta", role: "group", "aria-label": p.nome + t(" nella confezione ", " in pack ") + (i + 1) }, [meno, el("output", { testo: String(q) }), piu])
          ]);
        });
        elenco.appendChild(el("div", { classe: "rg-conf" + (dentro ? "" : " vuota") }, [
          el("p", { classe: "rg-conf-titolo", testo: t("Confezione ", "Pack ") + (i + 1) + (dentro ? " · " + dentro + (dentro === 1 ? t(" prodotto", " product") : t(" prodotti", " products")) : t(" · vuota", " · empty")) }),
          el("ul", {}, righe),
          campoUnita(t("Biglietto con dedica (facoltativo)", "Gift card with a message (optional)"), "confdedica:" + i, c.dedica, 300, 2)
        ]));
      });
      var fuori = sciolti.filter(function (id) { return restoDi(id, presi) > 0; }).map(function (id) { return restoDi(id, presi) + " × " + perId[id].nome; });
      var vuote = det.conf.filter(function (c) { return !Object.keys(c.art).length; }).length;
      $("rg-conf-resto").textContent = fuori.length ? t("Da sistemare: ", "Still to place: ") + fuori.join(", ") + t(". Se li lasci fuori restano sciolti.", ". If you leave them out they stay loose.") : (vuote ? t("Prodotti tutti sistemati, ma ", "All products placed, but ") + (vuote === 1 ? t("una confezione è vuota", "one pack is empty") : vuote + t(" confezioni sono vuote", " packs are empty")) + ": " + (det.nConf > 1 ? t("riduci il numero di confezioni o sposta un prodotto.", "reduce the number of packs or move a product.") : t("metti almeno un prodotto nella confezione.", "put at least one product in the pack.")) : t("✓ Tutti i prodotti sono in una confezione.", "✓ All products are in a pack."));
      $("rg-conf-resto").className = "rg-conf-resto " + (fuori.length || vuote ? "da-fare" : "fatto");
      salvaDet();
    }
    if (attivo) { var di = document.querySelector('[data-k="' + attivo + '"]:not(:disabled)'); if (di && di !== document.activeElement) di.focus(); }
  }
  // quello che si scrive nei riquadri va nello stato, senza ridisegnare
  $("modulo-regali").addEventListener("input", function (ev) {
    var c = ev.target, chiave = c.getAttribute && c.getAttribute("data-det"); if (!chiave) return;
    var pezzi = chiave.split(":"), tipo = pezzi[0], i = pezzi[1];
    if (tipo === "dedica") { if (i === "tutti") det.dedicaTutti = c.value; else det.dediche[i] = c.value; }
    else if (tipo === "intestatario") { if (i === "tutti") det.intestatarioTutti = c.value; else det.intestatari[i] = c.value; }
    else if (tipo === "confdedica" && det.conf[+i]) det.conf[+i].dedica = c.value;
    salvaDet();
  });
  $("dedicaUguale").addEventListener("change", function () { det.dedicaUguale = this.checked; if (this.checked && !det.dedicaTutti) det.dedicaTutti = primoPieno(det.dediche); salvaDet(); aggiorna(); });
  $("stessoDest").addEventListener("change", function () { det.stessoDest = this.checked; if (this.checked && !det.intestatarioTutti) det.intestatarioTutti = primoPieno(det.intestatari); salvaDet(); aggiorna(); });
  function primoPieno(valori) { return Object.keys(valori).map(function (k) { return valori[k]; }).filter(function (v) { return v && v.trim(); })[0] || ""; }
  function valoriUnita(unita, valori, uguale, tutti) {
    return unita.slice(0, UNITA_MAX).map(function (u) { return String((uguale && unita.length > 1 ? tutti : valori[u.k]) || "").trim(); });
  }
  function serveRitiro() { return numero() > 0 && !(soloBuoni() && scelto("buoniRicezione") === "email"); }
  document.querySelectorAll('input[name="buoniRicezione"]').forEach(function (r) { r.addEventListener("change", aggiorna); });

  // ─── 2. Giorno di ritiro ───
  var dataIn = $("dataRitiro");
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var minimo = new Date(); minimo.setHours(12, 0, 0, 0); minimo.setDate(minimo.getDate() + (ritiro.anticipoGiorni || 2));
  if (minimo.getDay() === ritiro.chiusura) minimo.setDate(minimo.getDate() + 1);
  dataIn.min = iso(minimo); dataIn.max = ritiro.ultimoRitiro || "";
  function dataOk(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    var d = new Date(v + "T12:00:00");
    return v >= dataIn.min && (!dataIn.max || v <= dataIn.max) && d.getDay() !== ritiro.chiusura;
  }

  // ─── 3. Validazione ───
  var CONTROLLI = {
    nome: { etichetta: t("nome", "first name"), ok: function (v) { return v.trim().length >= 2; } },
    cognome: { etichetta: t("cognome", "surname"), ok: function (v) { return v.trim().length >= 2; } },
    telefono: { etichetta: t("telefono", "phone"), ok: function (v) { return v.replace(/[^\d]/g, "").length >= 6; } },
    email: { etichetta: "email", ok: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } }
  };
  function mancanti() {
    var m = [];
    if (!numero()) m.push(t("almeno un regalo", "at least one gift"));
    if (haBuoni() && !scelto("buoniRicezione")) m.push(t("come ricevere i buoni", "how to receive the vouchers"));
    if (inConfezioni() && !confezioniOk()) m.push(t("un prodotto in ogni confezione", "a product in each pack"));
    if (serveRitiro()) {
      if (!dataOk(dataIn.value)) m.push(t("il giorno di ritiro", "the collection day"));
      if (!scelto("fascia")) m.push(t("l'orario di ritiro", "the collection time"));
    }
    Object.keys(CONTROLLI).forEach(function (n) { if (!CONTROLLI[n].ok($(n).value)) m.push(CONTROLLI[n].etichetta); });
    if (!$("privacy").checked) m.push(t("consenso privacy", "privacy consent"));
    return m;
  }
  var inInvio = false;
  function aggiornaBottone() {
    if (inInvio) return;
    var m = mancanti();
    $("invia").disabled = m.length > 0;
    $("invia-aiuto").textContent = m.length ? t("Per inviare manca: ", "Still needed to send: ") + m.join(", ") + "." : "";
    $("invia-aiuto").hidden = !m.length;
  }
  function segna(id, ok) {
    var c = $(id); if (!c) return ok;
    c.classList.toggle("errato", !ok);
    var i = c.querySelector("input,select,textarea"); if (i) { if (ok) i.removeAttribute("aria-invalid"); else i.setAttribute("aria-invalid", "true"); }
    return ok;
  }
  Object.keys(CONTROLLI).forEach(function (n) {
    $(n).addEventListener("blur", function () { segna("campo-" + n, CONTROLLI[n].ok($(n).value)); });
    $(n).addEventListener("input", function () { if ($("campo-" + n).classList.contains("errato")) segna("campo-" + n, CONTROLLI[n].ok($(n).value)); aggiornaBottone(); });
  });
  dataIn.addEventListener("change", function () { segna("campo-dataRitiro", dataOk(dataIn.value)); aggiornaBottone(); });
  $("privacy").addEventListener("change", aggiornaBottone);
  document.querySelectorAll('#modulo-regali input[type="radio"]').forEach(function (r) {
    r.addEventListener("change", function () { var f = r.closest("fieldset"); if (f) f.classList.remove("errato"); aggiornaBottone(); });
  });
  $("note").addEventListener("input", aggiornaBottone);
  document.querySelectorAll('input[name="confezione"]').forEach(function (r) { r.addEventListener("change", aggiorna); });

  // ─── 4. Invio ───
  $("modulo-regali").addEventListener("submit", function (ev) {
    ev.preventDefault();
    $("errore-invio").hidden = true;
    var primo = null;
    function verifica(id, ok, fuoco) { if (!segna(id, ok) && !primo) primo = fuoco || $(id); }
    if (!numero()) { $("rg-vuota").focus(); return; }
    if (haBuoni()) verifica("campo-buoniRicezione", !!scelto("buoniRicezione"), document.querySelector('input[name="buoniRicezione"]'));
    if (inConfezioni()) verifica("rg-confezioni", confezioniOk(), document.querySelector("[data-conf-piu]:not(:disabled)") || document.querySelector("[data-nconf-meno]"));
    if (serveRitiro()) {
      verifica("campo-dataRitiro", dataOk(dataIn.value), dataIn);
      verifica("campo-fascia", !!scelto("fascia"), document.querySelector('input[name="fascia"]'));
    }
    Object.keys(CONTROLLI).forEach(function (n) { verifica("campo-" + n, CONTROLLI[n].ok($(n).value), $(n)); });
    verifica("campo-privacy", $("privacy").checked, $("privacy"));
    if (primo) { primo.focus(); return; }

    var bottone = $("invia");
    inInvio = true; bottone.disabled = true; bottone.textContent = t("Invio in corso…", "Sending…");
    var attesa = setTimeout(function () {
      $("invia-aiuto").textContent = t("Stiamo registrando la richiesta e inviando l'email di riepilogo: può richiedere fino a 20 secondi. Non chiudere la pagina.", "We are recording your request and sending the summary email: it can take up to 20 seconds. Please don't close the page.");
      $("invia-aiuto").hidden = false;
    }, 4000);
    var dati = {
      articoli: ids().map(function (id) { return { id: id, qta: scelta[id] }; }),
      cesto: idsCesto().map(function (id) { return { id: id, qta: cesto[id] }; }),
      cestoCopie: haSuMisura() ? copie : 0,
      confezione: haSciolti() ? scelto("confezione") : "",
      confezioni: inConfezioni() ? det.conf.slice(0, det.nConf).map(function (c) { return { articoli: Object.keys(c.art).map(function (id) { return { id: id, qta: c.art[id] }; }), dedica: (c.dedica || "").trim() }; }) : [],
      dediche: valoriUnita(unitaCesti(), det.dediche, det.dedicaUguale, det.dedicaTutti),
      intestatari: haBuoni() ? valoriUnita(unitaBuoni(), det.intestatari, det.stessoDest, det.intestatarioTutti) : [],
      buoniRicezione: haBuoni() ? scelto("buoniRicezione") : "",
      dataRitiro: serveRitiro() ? dataIn.value : "",
      fascia: serveRitiro() ? scelto("fascia") : "",
      nome: $("nome").value.trim(), cognome: $("cognome").value.trim(),
      telefono: $("telefono").value.trim(), email: $("email").value.trim(),
      note: $("note").value.trim(), privacy: true, "sito-web": $("sito-web").value,
      lingua: EN ? "en" : "it", occasione: OCCASIONE,
      utm_source: provenienza.utm_source, utm_medium: provenienza.utm_medium, utm_campaign: provenienza.utm_campaign
    };
    fetch("/api/regali/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(dati) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (esito) {
        clearTimeout(attesa);
        if (esito && esito.ok) return vaiAlGrazie(dati, esito);
        mostraErrore(esito && esito.messaggio || t("Non siamo riusciti a inviare la richiesta. Riprova tra poco, oppure scrivici su WhatsApp.", "We couldn't send your request. Please try again shortly, or message us on WhatsApp."));
        riattiva();
      })
      .catch(function () { clearTimeout(attesa); mostraErrore(t("La connessione si è interrotta. Controlla la tua email: se è arrivato il riepilogo, la richiesta è registrata. Altrimenti riprova: non verrà registrata due volte.", "The connection was interrupted. Check your email: if the summary has arrived, your request is recorded. Otherwise try again: it won't be recorded twice.")); riattiva(); });
  });
  function riattiva() { inInvio = false; $("invia").textContent = t("Invia la richiesta", "Send request"); aggiornaBottone(); }
  function mostraErrore(t) { $("errore-invio-testo").textContent = t; $("errore-invio").hidden = false; }

  function vaiAlGrazie(dati, esito) {
    var quando = "";
    if (dati.dataRitiro) {
      var d = new Date(dati.dataRitiro + "T12:00:00");
      quando = new Intl.DateTimeFormat(t("it-IT", "en-GB"), { weekday: "long", day: "numeric", month: "long" }).format(d);
      quando = quando.charAt(0).toUpperCase() + quando.slice(1);
      var f = (ritiro.fasce || []).filter(function (x) { return x.id === dati.fascia; })[0];
      if (f) quando += ", " + f.testo.toLowerCase();
    }
    try {
      sessionStorage.setItem("passone-regali-richiesta", JSON.stringify({
        codice: esito.codice || "—", email: dati.email, quando: quando,
        articoli: ids().map(function (id) { return scelta[id] + " × " + perId[id].nome; })
          .concat(haSuMisura() ? [copie + " × " + suMisura.nome + t(", ognuno con ", ", each with ") + idsCesto().map(function (id) { return cesto[id] + " × " + perId[id].nome; }).join(", ")] : []),
        numero: numero(), totale: totale(), suMisura: false,
        emailOk: !esito.email || /^✅/.test(esito.email), tracciata: false
      }));
      sessionStorage.removeItem(CHIAVE); sessionStorage.removeItem(CHIAVE_CESTO); sessionStorage.removeItem(CHIAVE_COPIE); sessionStorage.removeItem(CHIAVE_DET);
    } catch (e) {}
    location.assign(($("modulo-regali") && $("modulo-regali").getAttribute("data-grazie")) || (OCCASIONE === "natale" ? "/cesti-natalizi/grazie/" : "/idee-regalo/grazie/"));
  }

  // ─── Indice delle categorie: sezione a vista ───
  // Accesa è l'ultima sezione il cui inizio ha passato il bordo dell'indice.
  // Prima della prima categoria e dopo l'ultima nessuna voce è accesa.
  (function () {
    var indice = document.querySelector(".rg-indice"), testata = document.querySelector(".testata");
    if (!indice) return;
    var voci = [].slice.call(indice.querySelectorAll("a[href^='#']"));
    var sezioni = voci.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var fila = indice.querySelector(".wrap"), accesa = null, inAttesa = false;

    function misura() {
      var radice = document.documentElement.style;
      radice.setProperty("--alto-testata", (testata ? testata.offsetHeight : 0) + "px");
      radice.setProperty("--alto-indice", indice.offsetHeight + "px");
    }
    function accendi() {
      inAttesa = false;
      var linea = indice.getBoundingClientRect().bottom + 24, nuova = null;
      sezioni.forEach(function (s, i) {
        if (!s) return;
        var r = s.getBoundingClientRect();
        if (r.top <= linea && r.bottom > linea) nuova = voci[i];
      });
      if (nuova === accesa) return;
      if (accesa) accesa.removeAttribute("aria-current");
      accesa = nuova;
      if (!accesa) return;
      accesa.setAttribute("aria-current", "location");
      // sul telefono l'indice scorre di lato: la voce accesa resta a vista
      if (fila.scrollWidth > fila.clientWidth) {
        var sx = accesa.offsetLeft - fila.offsetLeft, dx = sx + accesa.offsetWidth;
        if (sx < fila.scrollLeft || dx > fila.scrollLeft + fila.clientWidth) fila.scrollTo({ left: sx - 16, behavior: "smooth" });
      }
    }
    function richiedi() { if (!inAttesa) { inAttesa = true; requestAnimationFrame(accendi); } }

    misura(); accendi();
    window.addEventListener("scroll", richiedi, { passive: true });
    window.addEventListener("resize", function () { misura(); richiedi(); });
    // la testata del sito si accorcia dopo lo scroll: l'indice la segue
    if (testata && window.ResizeObserver) new ResizeObserver(function () { misura(); richiedi(); }).observe(testata);
  })();

  aggiorna();
})();
