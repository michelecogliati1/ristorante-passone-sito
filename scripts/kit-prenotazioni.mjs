// Copia testata e piede del sito nel sito prenotazioni (01. passone-cene-prenotazioni),
// così i due siti hanno la stessa navigazione. Si lancia con: npm.cmd run kit
//
// Cosa copia:
//   src/components/Testata.astro, Piede.astro  → <prenotazioni>/src/components/sito/
//   src/data/navigazione.ts, contatti.ts, iubenda.ts → <prenotazioni>/src/data/sito/
//   src/i18n/rotte.ts (indirizzi IT ↔ EN)        → <prenotazioni>/src/data/sito/
//   le sezioni di style.css che servono        → <prenotazioni>/public/css/sito.css
//   le immagini che usano                      → <prenotazioni>/public/img/sito/
// Il CSS è chiuso in @scope (.testata, .menu-mobile, .piede): non tocca il resto delle pagine
// prenotazioni, che hanno token e bottoni propri. I file copiati non si modificano là:
// si cambia qui e si rilancia lo script.
import fs from 'node:fs';
import path from 'node:path';

const SITO = path.resolve(import.meta.dirname, '..');
const DEST = path.resolve(SITO, '..', '01. passone-cene-prenotazioni');
if (!fs.existsSync(path.join(DEST, 'package.json'))) throw new Error('Progetto prenotazioni non trovato: ' + DEST);

const AVVISO = 'GENERATO da 00. ristorante-passone-astro-site con «npm.cmd run kit»: non modificare qui.';
const immagini = new Set();
const img = (testo) => testo.replace(/\/img\/([\w\-./]+\.(?:svg|webp|png|jpg))/g, (_, p) => { immagini.add(p); return '/img/sito/' + p; });
const scrivi = (rel, testo) => { const f = path.join(DEST, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, testo); console.log('  ' + rel); };

console.log('Kit sito → prenotazioni');

// ─── Componenti e dati ───
for (const nome of ['Testata.astro', 'Piede.astro']) {
  let t = fs.readFileSync(path.join(SITO, 'src/components', nome), 'utf8');
  t = t.replace(/from '\.\.\/data\//g, "from '../../data/sito/").replace("from '../i18n/rotte'", "from '../../data/sito/rotte'");
  t = t.replace(/data-traccia="contatto_/g, 'data-traccia="');   // gli eventi là si chiamano già contatto_<tipo>
  t = t.replace('---\n', `---\n// ${AVVISO}\n`);
  scrivi(`src/components/sito/${nome}`, img(t));
}
for (const nome of ['navigazione.ts', 'contatti.ts', 'iubenda.ts', '../i18n/rotte.ts']) {
  const t = fs.readFileSync(path.join(SITO, 'src/data', nome), 'utf8').replace("from '../i18n/rotte'", "from './rotte'");
  scrivi(`src/data/sito/${path.basename(nome)}`, `// ${AVVISO}\n${t}`);
}

// ─── CSS ───
const css = fs.readFileSync(path.join(SITO, 'public/css/style.css'), 'utf8');
const sezioni = {};
for (const m of css.matchAll(/\/\* ═══ (\d+)\. [\s\S]*?(?=\/\* ═══ \d+\. |$)/g)) sezioni[m[1]] = m[0];
const token = sezioni['2'].match(/:root\s*\{([\s\S]*?)\n\}/)[1];
let corpo = ['4', '6', '7', '9', '10', '13'].map((n) => sezioni[n]).join('\n');
corpo = corpo.replace(/:root\b/g, ':scope');
// Dentro @scope ogni selettore è letto come discendente della radice: quando un selettore parte dalla
// radice stessa (.piede ul, .testata--compatta …) va scritto :scope, altrimenti non aggancia nulla.
corpo = corpo.replace(/(^|[\s,(>+~])\.(testata|piede|menu-mobile)(--[\w-]+)?(?![\w-])/gm,
  (_, prima, radice, modificatore) => prima + ':scope.' + radice + (modificatore || ''));
const fuori = [];
corpo = corpo.replace(/^html\.menu-aperto[^\n]*\n/m, (r) => { fuori.push(r.trim()); return ''; });
const rientro = (s) => s.split('\n').map((r) => (r ? '  ' + r : r)).join('\n');
const sito = `/* ${AVVISO}
   Testata, menù mobile e piede del sito, uguali nei due siti. Fonte: public/css/style.css del sito. */
@scope (.testata, .menu-mobile, .piede) {
  :scope {${token}
    font-family: var(--font-testo);
    color: var(--colore-inchiostro);
    line-height: var(--lh-corpo);
  }
  :scope *, :scope *::before, :scope *::after { box-sizing: border-box; }
  :where(p, h1, h2, h3, h4, ul, ol, figure) { margin: 0; }
  img, svg { display: block; max-width: 100%; height: auto; }
  a { color: var(--colore-link); text-underline-offset: .18em; }

${rientro(corpo)}
}
${fuori.join('\n')}
`;
scrivi('public/css/sito.css', img(sito));

// ─── Immagini ───
// La cartella è tutta del kit: si svuota, così un'immagine tolta dal sito sparisce anche lì.
fs.rmSync(path.join(DEST, 'public/img/sito'), { recursive: true, force: true });
for (const p of immagini) {
  const da = path.join(SITO, 'public/img', p);
  if (!fs.existsSync(da)) { console.warn('  manca ' + p); continue; }
  const a = path.join(DEST, 'public/img/sito', p);
  fs.mkdirSync(path.dirname(a), { recursive: true });
  fs.copyFileSync(da, a);
}
console.log(`  public/img/sito/ (${immagini.size} immagini)`);
