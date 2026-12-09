#!/usr/bin/env node
// LM-2 (en LM-3) van docs/basisonderwijs/LICHTKAMER-MOMENTEN.md: schermafbeeldingen van de kijkdoos van de app per scène
// en per stand, naast die van de goedgekeurde proefpagina, plus de lekproef. Ontwikkelharnas (Z17), geen deel van de build.
//
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/prototypes/lichtkamer/kijkdoos-foto.mjs --moment kleuter --uit <map>
//
// Opties:
//   --moment kleuter|6de   welke scènes (standaard kleuter)
//   --uit <map>            waar de beelden komen (verplicht)
//   --basis <url>          een draaiende Vite-ontwikkelserver gebruiken (anders start het script er zelf een)
//   --standen a,b          standen van de app (standaard hoog,midden,laag)
//   --lek <n>              hoe vaak openen en sluiten in de lekproef (standaard 20; 0 = geen lekproef)
//   --geen-proto           de proefpagina overslaan
//   --maat 752x470         de maat van de kijkdoos zonder proefpagina (anders die van het canvas van de proefpagina)
//   --alleen a,b           alleen deze scènes (bv. bronnen-aan,spiegel-raak), om sneller te proberen
//
// Wat het doet:
//  1. start de Vite-ontwikkelserver (of gebruikt --basis) en opent Chromium met software-WebGL, zonder internet;
//  2. de proefpagina (/proef/lichtkamer-proef.html, three r128 uit de eigen map): per scène een beeld in de stand van de
//     Chromebook ('midden') en van het bord ('hoog');
//  3. het harnas (/tools/prototypes/lichtkamer/kijkdoos-proef.html): per scène en per stand een beeld van de echte
//     kijkdoos, even groot als het canvas van de proefpagina, met de stand gedwongen (SwiftShader kiest anders 'laag');
//  4. per scène en per stand een beeld met beide naast elkaar (naast-<scène>-<stand>.png);
//  5. de lekproef: in één kijkdoos <n> keer alle scènes rond, en <n> keer openen en sluiten per scène; telkens moet
//     renderer.info.memory (geometrieën en texturen) terug op het beginpunt staan, er mag nooit meer dan één
//     WebGL-context leven en na het sluiten geen canvas meer staan;
//  6. schrijft verslag.json in de uitvoermap.
// Exit 0: alles gelukt, geen consolefout in de app, geen lek. Exit 1: een fout.

import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '../../..');
const CHROMIUM = process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium';
const require = createRequire(path.join(REPO, 'package.json'));
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require('playwright-core');
}

const arg = (naam, standaard) => {
  const i = process.argv.indexOf(naam);
  return i >= 0 ? process.argv[i + 1] : standaard;
};
const log = (t) => process.stderr.write(`${t}\n`);
const moment = arg('--moment', 'kleuter');
const uitArg = arg('--uit');
if (!uitArg) {
  log('Geef --uit <map> mee.');
  process.exit(1);
}
const UIT = path.resolve(uitArg);
mkdirSync(UIT, { recursive: true });
const STANDEN = arg('--standen', 'hoog,midden,laag').split(',').filter(Boolean);
const LEK = Number(arg('--lek', '20'));
const metProto = !process.argv.includes('--geen-proto');
const ALLEEN = arg('--alleen', '');

/** Per moment: de scènes, met de toestand in de app en hoe de proefpagina dezelfde stand krijgt. */
const SCENES = {
  kleuter: {
    knop: 'k',
    lijst: [
      { naam: 'bronnen-uit', taak: 0, toestand: { scene: 'bronnen', aan: { lamp: false, kaars: false, zaklamp: false } } },
      {
        naam: 'bronnen-aan',
        taak: 0,
        toestand: { scene: 'bronnen', aan: { lamp: true, kaars: true, zaklamp: true } },
        proto: () => actief.items.filter((it) => it.bron).forEach((it) => it.g.userData.pick.tap()),
      },
      { naam: 'spiegel-begin', taak: 1, toestand: { scene: 'spiegel', hoek: 30, ronde: 0 } },
      {
        naam: 'spiegel-raak',
        taak: 1,
        toestand: { scene: 'spiegel', hoek: -45, ronde: 0 },
        proto: () => {
          actief.beta = -45;
          actief.update();
        },
      },
      { naam: 'groot-klein', taak: 2, toestand: { scene: 'groot-klein', lampZ: 3.4 } },
    ],
  },
  '6de': {
    knop: '6',
    lijst: [
      { naam: 'stoffen-voor', taak: 0, toestand: { scene: 'stoffen', stof: 'glas', gemeten: false } },
      {
        naam: 'stoffen-calque',
        taak: 0,
        toestand: { scene: 'stoffen', stof: 'calque', gemeten: true },
        proto: () => {
          actief.kies('calque');
          actief.toon();
        },
      },
      {
        naam: 'stoffen-spiegel',
        taak: 0,
        toestand: { scene: 'stoffen', stof: 'spiegel', gemeten: true },
        proto: () => {
          actief.kies('spiegel');
          actief.toon();
        },
      },
      { naam: 'gordijn', taak: 1, toestand: { scene: 'gordijn', gordijn: 'vitrage' } },
    ],
  },
};
const M = SCENES[moment];
if (M && ALLEEN) M.lijst = M.lijst.filter((s) => ALLEEN.split(',').includes(s.naam));
if (!M) {
  log(`Onbekend moment ${moment}: kies kleuter of 6de.`);
  process.exit(1);
}

// Ruis van de softwarerenderer, geen fout van de app.
const RUIS = /GPU stall|ReadPixels|swiftshader|GL Driver Message|Automatic fallback to software WebGL/i;

let server = null;
let browser = null;
const verslag = { moment, standen: STANDEN, beelden: [], fouten: [], protoFouten: [], lek: null, contexten: null };
const fout = (t) => {
  verslag.fouten.push(t);
  log(`FOUT: ${t}`);
};

/** Telt de levende WebGL-contexten en de beelden die requestAnimationFrame vraagt (vóór elk script op de pagina). */
function telScript() {
  const oud = HTMLCanvasElement.prototype.getContext;
  const w = window;
  const contexten = [];
  // levend = niet verloren (forceContextLoss); de peiling van WebGL laat haar context meteen los
  const levend = () => contexten.filter((c) => !c.isContextLost()).length;
  w.__lk = { max: 0, gemaakt: 0, raf: 0, get levend() { return levend(); } };
  const gezien = new WeakSet();
  HTMLCanvasElement.prototype.getContext = function (soort, ...rest) {
    const c = oud.call(this, soort, ...rest);
    if (c && /webgl/.test(String(soort)) && !gezien.has(this)) {
      gezien.add(this);
      contexten.push(c);
      w.__lk.gemaakt++;
      w.__lk.max = Math.max(w.__lk.max, levend());
    }
    return c;
  };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => {
    w.__lk.raf++;
    return raf(f);
  };
}

async function main() {
  let basis = arg('--basis');
  if (!basis) {
    const { createServer } = await import(path.join(REPO, 'node_modules/vite/dist/node/index.js'));
    server = await createServer({ root: REPO, configFile: path.join(REPO, 'vite.config.ts'), logLevel: 'warn', server: { host: '127.0.0.1', port: 5199, strictPort: false, hmr: false, watch: null } });
    await server.listen();
    basis = server.resolvedUrls.local[0];
  }
  basis = basis.replace(/\/$/, '');
  log(`Vite: ${basis}`);
  browser = await playwright.chromium.launch({
    executablePath: CHROMIUM,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const thuis = new URL(basis).host;
  await context.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.host === thuis) return r.continue();
    verslag.fouten.push(`netwerk naar buiten geweigerd: ${u.href}`);
    return r.abort();
  });

  // ── 2. de proefpagina ──
  const [mb, mh] = arg('--maat', '752x470').split('x').map(Number);
  let maat = { b: mb || 752, h: mh || 470 };
  const protoBeelden = {};
  if (metProto) {
    const p = await context.newPage();
    // De proefpagina zit in een IIFE: in een kopie in het geheugen (nooit in het bestand zelf) komen W, S en actief op
    // window.__lkProef, zoals vergelijk-momenten.mjs het doet.
    const ANKER = 'let actief = null; // toestand van de huidige opdracht';
    await p.route('**/proef/lichtkamer-proef.html', async (r) => {
      const antw = await r.fetch();
      const html = await antw.text();
      if (html.split(ANKER).length !== 2) throw new Error('Het anker staat niet precies één keer in de proefpagina; pas kijkdoos-foto.mjs aan.');
      const erbij = ' window.__lkProef = { get W() { return W; }, get S() { return S; }, get actief() { return actief; }, render: () => render() };';
      await r.fulfill({ response: antw, body: html.replace(ANKER, () => `${erbij}\n${ANKER}`) });
    });
    p.on('pageerror', (e) => verslag.protoFouten.push(`pageerror: ${e.message}`));
    p.on('console', (m) => {
      if (m.type() === 'error' && !RUIS.test(m.text())) verslag.protoFouten.push(`console: ${m.text().slice(0, 300)}`);
    });
    await p.goto(`${basis}/proef/lichtkamer-proef.html`, { waitUntil: 'load' });
    await p.waitForFunction(() => !!window.LK && !!window.LK.W && !!window.LK.W.r, null, { timeout: 90_000 });
    await p.click(`[data-moment="${M.knop}"]`);
    const bb = await p.locator('#cv').boundingBox();
    if (bb) maat = { b: Math.round(bb.width), h: Math.round(bb.height) };
    for (const s of M.lijst) {
      for (const stand of ['midden', 'hoog']) {
        await p.click(`.taak[data-i="${s.taak}"]`);
        await p.waitForTimeout(400);
        if (s.proto) await p.evaluate(`(() => { const actief = window.__lkProef.actief; (${s.proto.toString()})(); })()`);
        await p.evaluate((st) => {
          const P = window.__lkProef;
          P.W.zetKwaliteit(st);
          if (P.S.calm) P.W.gloed = false;
          P.render();
        }, stand);
        await p.waitForTimeout(1500);
        const bestand = path.join(UIT, `proto-${s.naam}-${stand}.png`);
        await p.locator('#cv').screenshot({ path: bestand });
        protoBeelden[`${s.naam}-${stand}`] = bestand;
        log(`proto ${s.naam} ${stand}`);
      }
    }
    await p.close();
  }

  // ── 3. het harnas ──
  const pagina = await context.newPage();
  await pagina.addInitScript(telScript);
  pagina.on('pageerror', (e) => fout(`app pageerror: ${e.message}`));
  pagina.on('console', (m) => {
    if (m.type() === 'error' && !RUIS.test(m.text())) fout(`app console: ${m.text().slice(0, 300)}`);
    if (m.type() === 'warning' && /Kijkdoos/.test(m.text())) fout(`app waarschuwing: ${m.text().slice(0, 300)}`);
  });
  await pagina.goto(`${basis}/tools/prototypes/lichtkamer/kijkdoos-proef.html`, { waitUntil: 'load' });
  await pagina.waitForFunction(() => document.documentElement.dataset.klaar === '1', null, { timeout: 90_000 });
  await pagina.evaluate(([b, h]) => window.kijkdoos.zetMaat(b, h), [maat.b, maat.h]);
  const appBeelden = {};
  for (const s of M.lijst) {
    for (const stand of STANDEN) {
      const status = await pagina.evaluate(([t, st]) => window.kijkdoos.open({ toestand: t, stand: st }), [s.toestand, stand]);
      if (status !== 'klaar') fout(`${s.naam} ${stand}: status ${status}`);
      const echt = await pagina.evaluate(() => window.kijkdoos.stand());
      if (echt !== stand) fout(`${s.naam}: gevraagd ${stand}, getekend in ${echt}`);
      await pagina.waitForTimeout(stand === 'hoog' ? 2500 : 1200);
      const bestand = path.join(UIT, `app-${s.naam}-${stand}.png`);
      await pagina.locator('#vak canvas').screenshot({ path: bestand });
      appBeelden[`${s.naam}-${stand}`] = bestand;
      const zin = await pagina.evaluate(() => window.kijkdoos.log.beschrijvingen.at(-1) ?? '');
      verslag.beelden.push({ scene: s.naam, stand, app: bestand, proto: protoBeelden[`${s.naam}-${stand === 'laag' ? 'midden' : stand}`] ?? null, beschrijving: zin });
      log(`app ${s.naam} ${stand}: ${zin}`);
    }
  }
  // tikken in 'Wie maakt licht?': een tik op elk voorwerp in het beeld (zoals een kleuter)
  if (moment === 'kleuter') {
    await pagina.evaluate(() => window.kijkdoos.open({ scene: 'bronnen', stand: 'midden' }));
    await pagina.waitForTimeout(800);
    const vak = await pagina.locator('#vak canvas').boundingBox();
    // de voorwerpen staan op z = 2,2, op x −2 ... 2: we tikken in een raster over het beeld en houden bij wat terugkomt
    const gevonden = new Set();
    for (let fx = 0.05; fx < 1; fx += 0.05) {
      for (let fy = 0.35; fy < 0.95; fy += 0.05) {
        await pagina.mouse.click(vak.x + vak.width * fx, vak.y + vak.height * fy);
      }
    }
    for (const id of await pagina.evaluate(() => window.kijkdoos.log.tikken)) gevonden.add(id);
    verslag.tikken = [...gevonden].sort();
    for (const id of ['lamp', 'kaars', 'spiegel', 'zaklamp', 'bal']) if (!gevonden.has(id)) fout(`een tik op ${id} kwam niet aan`);
    log(`tikken: ${verslag.tikken.join(', ')}`);
  }

  // ── 4. naast elkaar ──
  const naast = await context.newPage();
  for (const b of verslag.beelden) {
    if (!b.proto) continue;
    const { readFileSync } = await import('node:fs');
    const data = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    await naast.setContent(
      `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#222;color:#fff;font:14px Verdana">` +
        `<div style="display:flex;gap:8px;padding:8px"><figure style="margin:0"><figcaption>app (r162), ${b.stand}</figcaption><img src="${data(b.app)}"></figure>` +
        `<figure style="margin:0"><figcaption>proefpagina (r128), ${b.stand === 'laag' ? 'midden' : b.stand}</figcaption><img src="${data(b.proto)}"></figure></div></body>`,
    );
    const bestand = path.join(UIT, `naast-${b.scene}-${b.stand}.png`);
    await naast.screenshot({ path: bestand, fullPage: true });
    b.naast = bestand;
  }
  await naast.close();

  // ── 5. de lekproef ──
  if (LEK > 0) {
    const lek = { rond: [], openSluit: {} };
    const toestanden = M.lijst.filter((s, i, a) => a.findIndex((x) => x.toestand.scene === s.toestand.scene) === i).map((s) => s.toestand);
    for (const stand of ['midden', 'laag']) {
      // a. in één kijkdoos: alle scènes rond, n keer
      await pagina.evaluate(([t, st]) => window.kijkdoos.open({ toestand: t, stand: st }), [toestanden[0], stand]);
      const rond = async () => {
        for (const t of [...toestanden.slice(1), toestanden[0]]) {
          await pagina.evaluate((x) => window.kijkdoos.toon(x), t);
          await pagina.evaluate(() => window.kijkdoos.beeld(2));
        }
        return pagina.evaluate(() => window.kijkdoos.geheugen());
      };
      const begin = await rond();
      let laatste = begin;
      for (let i = 0; i < LEK; i++) laatste = await rond();
      lek.rond.push({ stand, begin, na: laatste });
      if (!begin || !laatste || begin.geometrieen !== laatste.geometrieen || begin.texturen !== laatste.texturen) {
        fout(`lek bij het wisselen van scène (${stand}): ${JSON.stringify(begin)} → ${JSON.stringify(laatste)}`);
      }
      // b. openen en sluiten, n keer per scène
      for (const t of toestanden) {
        const reeks = [];
        for (let i = 0; i < LEK; i++) {
          const s = await pagina.evaluate(([x, st]) => window.kijkdoos.open({ toestand: x, stand: st }), [t, stand]);
          if (s !== 'klaar') fout(`openen ${t.scene} (${stand}): status ${s}`);
          reeks.push(await pagina.evaluate(() => window.kijkdoos.geheugen()));
          const n = await pagina.evaluate(() => window.kijkdoos.canvassen());
          if (n !== 1) fout(`${n} canvassen terwijl de kijkdoos open is (${t.scene})`);
          await pagina.evaluate(() => window.kijkdoos.sluit());
          const na = await pagina.evaluate(() => window.kijkdoos.canvassen());
          if (na !== 0) fout(`${na} canvassen na het sluiten (${t.scene})`);
        }
        const eerste = reeks[0];
        const anders = reeks.filter((g) => !g || g.geometrieen !== eerste.geometrieen || g.texturen !== eerste.texturen);
        if (anders.length) fout(`lek bij openen en sluiten (${t.scene}, ${stand}): ${JSON.stringify(reeks)}`);
        lek.openSluit[`${t.scene}-${stand}`] = { eerste, laatste: reeks.at(-1) };
      }
    }
    verslag.lek = lek;
  }
  // één teken-lus: in 'hoog' bewegen de stofjes (25 per seconde); in rust nooit meer dan één lus van ±60 per seconde
  await pagina.evaluate(([t]) => window.kijkdoos.open({ toestand: t, stand: 'hoog' }), [M.lijst[M.lijst.length - 1].toestand]);
  await pagina.waitForTimeout(3000);
  const r0 = await pagina.evaluate(() => window.__lk.raf);
  await pagina.waitForTimeout(2000);
  const r1 = await pagina.evaluate(() => window.__lk.raf);
  verslag.rafPerSeconde = (r1 - r0) / 2;
  if (verslag.rafPerSeconde > 75) fout(`te veel beelden gevraagd in rust: ${verslag.rafPerSeconde} per seconde (twee teken-lussen?)`);
  await pagina.evaluate(() => window.kijkdoos.sluit());
  await pagina.waitForTimeout(500);
  verslag.contexten = await pagina.evaluate(() => ({ max: window.__lk.max, gemaakt: window.__lk.gemaakt, levend: window.__lk.levend }));
  // de peiling van WebGL maakt één keer een context en laat ze meteen weer los: daarna nooit meer dan één tegelijk
  if (verslag.contexten.max > 1) fout(`${verslag.contexten.max} WebGL-contexten tegelijk`);
  if (verslag.contexten.levend !== 0) fout(`${verslag.contexten.levend} WebGL-context(en) na het sluiten`);
}

let code = 0;
try {
  await main();
} catch (e) {
  fout(`afgebroken: ${e && e.stack ? e.stack : e}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server) await server.close().catch(() => {});
  writeFileSync(path.join(UIT, 'verslag.json'), JSON.stringify(verslag, null, 2));
  code = verslag.fouten.length ? 1 : 0;
  log(code ? `${verslag.fouten.length} fout(en); zie ${path.join(UIT, 'verslag.json')}` : `In orde: ${verslag.beelden.length} beelden, geen consolefout, geen lek. ${UIT}`);
}
process.exit(code);
