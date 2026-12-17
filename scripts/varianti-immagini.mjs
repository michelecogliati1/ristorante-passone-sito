// ═══════════════════════════════════════════════════════════════════════
// Versioni ridotte delle foto per le immagini responsive (audit SEO 17/12/2026).
//
// Gira prima di `astro build` (npm run build). Per ogni foto in public/img (tranne i loghi)
// più larga di 600 px crea in public/img/_v/ le larghezze 480, 800 e 1200 che servono,
// in WebP, e scrive l'elenco in src/data/immagini-varianti.json. Poi src/middleware.ts
// aggiunge srcset e sizes a ogni <img> del sito che punta a quelle foto.
//
// Le varianti e l'elenco non sono nel repository (.gitignore): si rifanno a ogni build,
// anche su Vercel. Una variante già fatta e più recente della foto non si rifà.
// ═══════════════════════════════════════════════════════════════════════
import { readdir, stat, mkdir, writeFile } from 'node:fs/promises';
import { join, relative, dirname, extname } from 'node:path';
import sharp from 'sharp';

const RADICE = 'public';
const CARTELLA = join(RADICE, 'img');
const USCITA = join(CARTELLA, '_v');
const LARGHEZZE = [480, 800, 1200];
const ESTENSIONI = new Set(['.webp', '.jpg', '.jpeg', '.png']);

async function* foto(dir) {
  for (const voce of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, voce.name);
    if (voce.isDirectory()) {
      if (p === USCITA || voce.name === 'brand' || voce.name === 'sito') continue;
      yield* foto(p);
    } else if (ESTENSIONI.has(extname(voce.name).toLowerCase())) yield p;
  }
}

const aggiornata = async (file, origine) => {
  try { return (await stat(file)).mtimeMs >= (await stat(origine)).mtimeMs; } catch { return false; }
};

const elenco = {};
let fatte = 0;
let totale = 0;
for await (const p of foto(CARTELLA)) {
  totale++;
  const { width } = await sharp(p).metadata();
  if (!width || width <= 600) continue;
  const url = '/' + relative(RADICE, p).replaceAll('\\', '/');
  const base = relative(CARTELLA, p).replaceAll('\\', '/').replace(/\.[^.]+$/, '');
  const varianti = [];
  for (const w of LARGHEZZE) {
    if (w >= width * 0.85) continue;
    const file = join(USCITA, `${base}-${w}.webp`);
    if (!(await aggiornata(file, p))) {
      await mkdir(dirname(file), { recursive: true });
      await sharp(p).resize({ width: w }).webp({ quality: 78 }).toFile(file);
      fatte++;
    }
    varianti.push([w, `/img/_v/${base}-${w}.webp`]);
  }
  if (varianti.length) elenco[url] = { w: width, v: varianti };
}
await writeFile('src/data/immagini-varianti.json', JSON.stringify(elenco));
console.log(`varianti-immagini: ${Object.keys(elenco).length} foto su ${totale} con versioni ridotte, ${fatte} file nuovi`);
