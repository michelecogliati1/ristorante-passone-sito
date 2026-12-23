# Sito Ristorante Passone v2 — regole di progetto

Sito del Ristorante Passone (Montevecchia, LC), redesign v2. Il piano completo, con fasi,
decisioni e domande aperte, è in `docs/piano-produzione.md`: **leggilo prima di iniziare**.

## Ambiente

- Astro 7 statico + adapter `@astrojs/vercel`, `trailingSlash: 'always'`. Stesso impianto della
  Corte (`C:\dev\CORTE\corte-site-astro`), che è il riferimento per come si scrive il codice.
- **Usa sempre `npm.cmd`, mai `npm`.**
- Dev: `npm.cmd run dev` → `http://localhost:4321` (anteprima: configurazione `sito` in
  `.claude/launch.json`). Build: `npm.cmd run build`.
- Repository `michelecogliati1/ristorante-passone-sito`, progetto Vercel `ristorante-passone-sito`.
- Staging: `https://ristorante-passone-sito.vercel.app`. **Ogni push su `main` va online lì.**
- Il dominio `ristorantepassone.it` resta sul sito attuale fino al cambio di DNS (piano §8).
- **Niente `git push` né deploy senza richiesta esplicita.** I commit in locale sì.

## Fonti

| Fonte | Per cosa |
|---|---|
| Figma `Rt9mSsqSXgmxnGxtgj8SKB`, pagina «Sito v2 — Redesign 2026» | Layout di ogni pagina, desktop 1440 e mobile 390 |
| Figma, Kit (sezione 00) e pannello «Decisioni di design · v2» | Componenti e decisioni |
| Figma, pagina «Asset — Immagini per pagina» | Immagini e loro nomi file |
| `docs/style-guide-ristorante-passone.html` | Token |
| `C:\dev\PASSONE\10. Brand guidelines\brand-manual.md` | Tono e testi |

Una pagina si costruisce **solo dopo il via sul suo frame** in Figma.

## Struttura

| File | Ruolo |
|---|---|
| `src/layouts/Layout.astro` | Head, SEO, Open Graph, noindex, Consent Mode v2 e GTM |
| `public/css/style.css` | **Tutto il CSS.** Token in testa, indice per sezioni |
| `public/fonts/` | Marcellus e Karla in self-hosting (OFL, licenze accanto ai file) |
| `src/pages/prova-token/` | Banco dei token: sempre noindex, mai nella sitemap |
| `scripts/kit-prenotazioni.mjs` | `npm.cmd run kit`: copia testata, piede, dati e il loro CSS nel sito prenotazioni (piano §13.4). Dopo ogni modifica a testata, piede o navigazione si rilancia |
| `src/lib/cene.ts` | Lettura del foglio delle cene (Apps Script `?azione=sito`): serate, menù, archivio, banner e popup. In locale `CENE_PROVA=si` usa dati di prova |
| `src/lib/menu.ts`, `apps-script/` | Menù dal foglio «Menù · Sito Ristorante Passone» (una scheda per menù), `MENU_SCRIPT_URL`. Lo script del foglio sta in `apps-script/Codice.gs`; se il foglio non risponde si usa la copia in `src/data/` |
| `src/lib/portale.ts` | Con `PORTALE_URL` e `PORTALE_SEGRETO` cene, archivio, banner, menù, regali e preventivi passano dal portale (`01. passone-cene-prenotazioni`, ramo `tavoli`), non dai fogli. Senza, valgono i fogli |
| `src/components/CampoQuando.astro`, `public/js/quando.js`, `src/pages/api/festa.ts` | Data dei moduli: giorno certo, periodo o da definire. Se il giorno scelto è una festa a menù fisso avvisa e porta alla sua pagina. `/api/festa/` legge il giorno dal portale e prenota il tavolo della festa. `data-it.js` è una copia di quello del portale |
| `src/pages/contatti/index.astro` | Il modulo manda solo «Informazioni», per email e non nel portale. Tavolo: telefono e WhatsApp. Matrimonio ed eventi: link al modulo della pagina giusta |
| `src/pages/cene-a-tema/` | Pagina e serate passate, server con cache della CDN (piano §14) |
| `src/pages/api/` | `prenota` (popup), `sito` (posti e avvisi dal vivo), `iscrizione` (anteprime) |
| `public/js/avvisi.js` | Banner in testata e popup degli eventi, date controllate nel browser |
| `vercel.json` | `X-Robots-Tag: noindex` sull'host di staging, cache, più avanti i redirect |
| `docs/`, `materiali/` | Solo in locale, fuori dal repository |

## Regole

- **Colori e misure solo dai token** di `style.css`. Un valore nuovo si chiede, non si inventa.
- Niente blocchi `<style>` nei componenti e niente `style=""` nelle pagine: tutto in `style.css`.
- Il Rosso Passone `#780307` non porta mai un'azione. Pietra e sabbia non portano mai testo.
- Marcellus ha un solo peso e nessun corsivo. Il corsivo esiste solo in Karla, per vini, note di
  servizio e piatti in lingua.
- Bottoni: oro scuro con testo bianco sul chiaro, oro chiaro con testo inchiostro sulle sezioni scure.
- Nessuna chiamata a Google Fonts: i font sono in `public/fonts/`.
- **Indicizzazione chiusa** finché su Vercel non c'è `PUBLIC_INDICIZZA=si`, che si imposta solo il
  giorno del cambio di DNS. Le pagine di servizio passano `noindex` e restano chiuse sempre.
- GTM solo nelle build e solo con `GTM_ID` su Vercel (GTM-PG72CHK, senza `PUBLIC_`). Parte anche sullo
  staging: il contenitore è già quello del sito nuovo (`docs/gtm/`). Consent Mode v2 con tutto negato all'avvio.
- Le function stanno in `src/pages/api/` con `export const prerender = false` (D-041 della Corte).
- **Le chiavi non entrano mai nel codice né in chat**: solo nelle variabili di Vercel e in `.env`.
- Nel `dataLayer` mai dati personali.
- **Brevo**: le email dei moduli si compongono nel codice; dall'account si leggono liste e template.
  Mai invii di prova a contatti reali, e nessuna modifica all'account senza conferma.
- Testi dal foglio Google (menù, cene) sempre come testo, mai come HTML.
- Allergeni: da far confermare alla cucina prima di pubblicare.

## Nodi aperti

Sono nel §11 del piano. Non risolverli da solo, segnalali. In più, da questa fase:

- **Cookie banner**: arriva con la cookie policy (fase 6). Da decidere se iubenda, come la Corte,
  o il banner del sito prenotazioni.
- **Logo**: in `public/img/brand/` c'è solo il marchio breve oro scuro, ricolorato (R-05).
  Quelli ufficiali si esportano dal Figma in fase 2.
- **Registro Cerimonie** (`--colore-lino`, `--colore-cotto`): valori presi dalle note di design,
  da confermare sul Kit in fase 2.
