#!/usr/bin/env node
// LM-1 van docs/basisonderwijs/LICHTKAMER-MOMENTEN.md: leest uit het goedgekeurde prototype af wat het zegt bij
// 'Breng licht bij de beer', voor elke ronde (de beer in zijn eerste of zijn tweede hoek) en elke stand van de
// spiegel (±15 tot ±75 graden): 2 x 10 = 20 standen.
//
// Waarom: de straal van de beer hangt in het prototype ook af van een raycast op het decor, en dat is niet zuiver na
// te bootsen. De tabel hieronder is dus de maat. src/lib/basis/lichtkamer/kleuter.test.ts zet dezelfde tabel vast en
// eist dat spiegelStraal en beschrijfSpiegel (kleuter.ts) er voor alle 20 standen mee overeenkomen.
//
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/prototypes/lichtkamer/vergelijk-momenten.mjs [--alleen-meten] [--map <map>]
//
// Wat het doet:
//  1. maakt de proefpagina (zoals maak-proef.mjs) in een tijdelijke map, met three uit de eigen map;
//  2. maakt in die kopie (nooit in het prototype zelf) twee kleine wijzigingen: de toestand van de spiegel-oefening
//     komt op `window.__lkSpiegel`, zodat de ronde en de hoek rechtstreeks kunnen worden gezet (via de knoppen kan het
//     niet: na de eerste treffer blokkeert het prototype de spiegel tot de beer verhuisd is), en het eindlicht van de
//     straal op `window.__lkEindLicht`, waaruit het eindpunt van de straal volgt;
//  3. opent de pagina in Chromium (software-WebGL), zonder internet: elke aanvraag buiten de eigen map wordt geweigerd
//     en telt als fout;
//  4. zet per stand ronde en hoek, laat het prototype zichzelf bijwerken en leest #sceneDesc af;
//  5. schrijft de tabel als JSON naar de standaarduitvoer (een lijst van [ronde, hoek, tekst, eind x, eind z], het
//     eindpunt op 3 decimalen) en vergelijkt ze met de
//     vastgezette tabel in kleuter.test.ts (tussen SPIEGELTABEL-BEGIN en SPIEGELTABEL-EINDE).
//
// Exit 0: de tabel is gemeten en gelijk aan die van de test. Exit 1: een verschil of een fout.
// --alleen-meten slaat de vergelijking over (om de tabel te maken). --map <map> bewaart de proefpagina daar
// (anders een tijdelijke map die na afloop verdwijnt).

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { MAP, PAGINA, bouw, schrijf } from './maak-proef.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '../../..');
const TEST = path.join(REPO, 'src', 'lib', 'basis', 'lichtkamer', 'kleuter.test.ts');
const CHROMIUM = process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium';
const HOEKEN = [-75, -60, -45, -30, -15, 15, 30, 45, 60, 75];

const require = createRequire(path.join(REPO, 'package.json'));
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require('playwright-core');
}
const { chromium } = playwright;

const log = (t) => process.stderr.write(`${t}\n`);
const stop = (t) => {
  throw new Error(t);
};

const alleenMeten = process.argv.includes('--alleen-meten');
const iMap = process.argv.indexOf('--map');
if (iMap >= 0 && !process.argv[iMap + 1]) stop('Geef na --map een map mee.');
const bewaar = iMap >= 0;
const uitMap = bewaar ? path.resolve(process.argv[iMap + 1]) : mkdtempSync(path.join(tmpdir(), 'lk-vergelijk-'));

/** De tabel die kleuter.test.ts vastzet: [[ronde, hoek, tekst], ...]. */
function leesVastgezet() {
  const tekst = readFileSync(TEST, 'utf8');
  const a = tekst.indexOf('// SPIEGELTABEL-BEGIN');
  const b = tekst.indexOf('// SPIEGELTABEL-EINDE');
  if (a < 0 || b < a) stop(`${path.relative(REPO, TEST)} heeft geen blok SPIEGELTABEL-BEGIN ... SPIEGELTABEL-EINDE.`);
  const blok = tekst
    .slice(a, b)
    .replace(/^\/\/.*$/gm, '')
    .replace(/^\s*(?:export\s+)?const SPIEGELTABEL[^=]*=/, '')
    .replace(/\s*as const;?\s*$/, '')
    .replace(/;\s*$/, '');
  return JSON.parse(JSON.stringify(runInNewContext(`(${blok})`, {})));
}

let browser;
try {
  // 1 en 2: de proefpagina, met de ene wijziging in de kopie
  const bestanden = bouw();
  schrijf(uitMap, bestanden);
  const paginaPad = path.join(uitMap, PAGINA);
  const html = readFileSync(paginaPad, 'utf8');
  let pagina_html = html;
  for (const [zoek, erbij] of [
    ['st.draai = draai; actief = st; st.update();', ' window.__lkSpiegel = st;'],
    ['const eindLicht = new THREE.PointLight(0xffd27a, 0, 1.1, 1.6); W.root.add(eindLicht);', ' window.__lkEindLicht = eindLicht;'],
  ]) {
    if (pagina_html.split(zoek).length !== 2) stop(`Verwachtte precies één keer ${JSON.stringify(zoek)} in de proefpagina. Pas vergelijk-momenten.mjs aan.`);
    pagina_html = pagina_html.replace(zoek, () => `${zoek}${erbij}`);
  }
  writeFileSync(paginaPad, pagina_html);
  mkdirSync(path.join(uitMap, MAP), { recursive: true });

  // 3: Chromium zonder internet
  browser = await chromium.launch({
    executablePath: CHROMIUM,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const geweigerd = [];
  await context.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
    geweigerd.push(u);
    return r.abort();
  });
  const pagina = await context.newPage();
  const fouten = [];
  pagina.on('pageerror', (e) => fouten.push(`pageerror: ${e.message}`));
  pagina.on('console', (m) => {
    if (m.type() === 'error' && !/GPU stall|ReadPixels|swiftshader|GL Driver Message/i.test(m.text())) fouten.push(`console: ${m.text().slice(0, 300)}`);
  });
  await pagina.goto(pathToFileURL(paginaPad).href, { waitUntil: 'load' });
  await pagina.waitForFunction(() => !!window.LK && !!window.LK.W && !!window.LK.W.r, null, { timeout: 60_000 });

  // 4: naar het kleutermoment, oefening 2 ('Breng licht bij de beer')
  await pagina.click('[data-moment="k"]');
  await pagina.click('.taak[data-i="1"]');
  await pagina.waitForFunction(() => !!window.__lkSpiegel && !!window.__lkEindLicht, null, { timeout: 30_000 });
  const titel = await pagina.evaluate(() => document.querySelector('#stageChip').textContent);
  if (!/Breng licht bij de beer/.test(titel)) stop(`Verkeerde oefening geopend: ${titel}`);
  const begin = await pagina.evaluate(() => ({ beta: window.__lkSpiegel.beta, ronde: window.__lkSpiegel.ronde, tekst: document.querySelector('#sceneDesc').textContent }));
  if (begin.beta !== 30 || begin.ronde !== 0) stop(`De oefening begint niet op 30 graden in ronde 0: ${JSON.stringify(begin)}`);

  const tabel = [];
  for (const ronde of [0, 1]) {
    for (const hoek of HOEKEN) {
      const { tekst, x, z } = await pagina.evaluate(
        ([r, h]) => {
          const st = window.__lkSpiegel;
          st.ronde = r;
          st.beta = h;
          st.update();
          // het eindlicht staat 0,12 vóór het eindpunt van de straal, langs de richting van de straal
          const br = (h * Math.PI) / 180;
          const nx = -Math.sin(br);
          const nz = Math.cos(br);
          const rx = 1 - 2 * nx * nx;
          const rz = -2 * nx * nz;
          const len = Math.hypot(rx, rz) || 1;
          const p = window.__lkEindLicht.position;
          const rond = (v) => Math.round(v * 1000) / 1000;
          return { tekst: document.querySelector('#sceneDesc').textContent, x: rond(p.x + (rx / len) * 0.12), z: rond(p.z + (rz / len) * 0.12) };
        },
        [ronde, hoek],
      );
      tabel.push([ronde, hoek, tekst, x, z]);
    }
  }
  const beginRij = tabel.find(([r, h]) => r === 0 && h === 30);
  if (beginRij[2] !== begin.tekst) stop(`De beginstand (${begin.tekst}) wijkt af van de gemeten stand (${beginRij[2]}).`);

  if (geweigerd.length) stop(`Aanvragen buiten de eigen map (er mag niets van buiten komen): ${geweigerd.join(', ')}`);
  if (fouten.length) stop(`Fouten in de pagina:\n- ${fouten.join('\n- ')}`);

  // 5: de tabel, en de vergelijking met de vastgezette
  process.stdout.write(`[\n${tabel.map((r) => ` ${JSON.stringify(r)}`).join(',\n')}\n]\n`);
  if (alleenMeten) {
    log('Gemeten: 20 standen (vergelijking overgeslagen).');
  } else {
    const vast = leesVastgezet();
    const verschillen = [];
    if (vast.length !== tabel.length) verschillen.push(`aantal standen: ${vast.length} in de test, ${tabel.length} gemeten`);
    tabel.forEach((rij, i) => {
      if (JSON.stringify(rij) !== JSON.stringify(vast[i])) verschillen.push(`stand ${i}: gemeten ${JSON.stringify(rij)}, in de test ${JSON.stringify(vast[i])}`);
    });
    if (verschillen.length) stop(`De tabel verschilt van die in kleuter.test.ts:\n- ${verschillen.join('\n- ')}`);
    log('Gemeten: 20 standen, gelijk aan de tabel in kleuter.test.ts.');
  }
} catch (e) {
  log(`FOUT: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (!bewaar) rmSync(uitMap, { recursive: true, force: true });
}
