// Rooktest van de Lichtkamer, de twee nieuwe momenten (LM-8): einde kleuter ("Lichtkamer: poppenhuis") en einde 6de leerjaar
// ("Lichtkamer: lichtlabo"). Naast tests/basis/lichtkamer.mjs, dat het 4de speelt en ongemoeid blijft.
//
//   npm run build && node node_modules/vite/bin/vite.js preview --port 4173 --strictPort &
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tests/basis/lichtkamer-momenten.mjs
//
// Een andere poort geef je mee met SMOKE_BASE=http://localhost:<poort>. Schermafbeeldingen komen in LK_FOTO (standaard
// <tmp>/lichtkamer-momenten-rooktest), nooit in de repo. LM_ALLEEN=leerkracht,kleuter,... draait maar een deel van de secties
// (alleen om te ontwikkelen). Faalt (exit 1) bij een mislukte check of bij een console- of paginafout. Een check met `bekend()`
// is een fout in de app die gemeld is: ze staat apart en laat de rest doorlopen (geen exit 1).
//
// Deze test speelt de schermen zoals een leerkracht, een kleuter in de hoek en een kind van het 6de ze gebruiken. Ze past de
// schermen niet aan om groen te worden. De kleuterhoek gaat met alleen tikken (geen toetsenbord, geen invoerveld), het 6de met
// alleen het toetsenbord (Tab, Shift+Tab, Enter, spatie, pijltjes: nooit een muisklik of element.click()). De juiste antwoorden
// komen uit een eigen nabootsing van de rekenregels van de app (of uit wat het scherm zelf aanvaardt, zoals bij de hoek van de
// spiegel), en elk antwoord wordt daarna gecontroleerd tegen wat het scherm zegt: klopt de nabootsing niet meer, dan faalt de
// check met een duidelijke melding in plaats van stil verkeerd te lopen.
//
// Wat deze test bewust niet doet: de beeldkwaliteit van de 3D beoordelen (dat is een oog op een echt toestel), frametijden meten
// (?meet), spraak horen, en de bestanden van tests/safari14.mjs herhalen.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const BASE = (process.env.SMOKE_BASE || 'http://localhost:4173').replace(/\/$/, '');
const FOTO = process.env.LK_FOTO || path.join(os.tmpdir(), 'lichtkamer-momenten-rooktest');
fs.mkdirSync(FOTO, { recursive: true });
const ALLEEN = (process.env.LM_ALLEEN || '').split(',').map((s) => s.trim()).filter(Boolean);

const K = { naam: 'kleuter', slug: 'einde-kleuter', titel: 'Lichtkamer: poppenhuis', leerjaar: 'K3', doelen: 4 };
const Z = { naam: '6de', slug: 'einde-6de', titel: 'Lichtkamer: lichtlabo', leerjaar: 'L6', doelen: 3 };
const adres = (soort, m, q = '') => `${BASE}/#/basis/${soort}/lichtkamer/${m.slug}${q}`;
const KLOK = '2026-12-09T10:00:00Z';

const errors = [];
const bekendeFouten = [];
let failures = 0;
let checks = 0;

function check(name, cond, detail = '') {
  checks++;
  if (cond) console.log(`  ✓ ${name}`);
  else {
    console.log(`  ✗ FAIL: ${name}${detail ? ` (${detail})` : ''}`);
    failures++;
  }
  return !!cond;
}
/** Een gemelde fout van de app: rood zolang ze bestaat, maar zonder de rest te blokkeren. */
function bekend(name, cond, detail = '') {
  checks++;
  if (cond) console.log(`  ✓ ${name} (BEKEND-fout is opgelost: haal de BEKEND-markering weg)`);
  else {
    console.log(`  ~ BEKEND: ${name}${detail ? ` (${detail})` : ''}`);
    bekendeFouten.push(name);
  }
  return !!cond;
}
const kop = (t) => console.log(`\n${t}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ───────────────────────────────────────────── gereedschap ─────────────────────────────────────────────

const CSP_INIT = `document.addEventListener('securitypolicyviolation', (e) => console.error('CSP: ' + e.violatedDirective + ' ' + e.blockedURI));`;

async function maakCtx(browser, breedte, hoogte, { tijd, init } = {}) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: breedte, height: hoogte } });
  await ctx.addInitScript(CSP_INIT);
  if (init) await ctx.addInitScript(init);
  ctx.__tijd = tijd;
  return ctx;
}

/**
 * Een pagina met opvang van console- en paginafouten; `fetches` bewaart de adressen van alle opgehaalde bestanden.
 * `verwachtFout`: een reguliere uitdrukking voor het adres van een bestand dat de test zelf blokkeert (de browser meldt dat als
 * consolefout; die telt dan niet mee).
 */
async function pagina(ctx, label, { verwachtFout } = {}) {
  const p = await ctx.newPage();
  p.setDefaultTimeout(20000);
  p.__fetches = [];
  p.on('request', (r) => p.__fetches.push(r.url()));
  p.on('pageerror', (e) => errors.push(`pageerror(${label}): ${e.message}`));
  p.on('console', (m) => {
    if (m.type() !== 'error' || /ERR_CERT_AUTHORITY_INVALID/.test(m.text())) return;
    if (verwachtFout && /Failed to load resource/.test(m.text()) && verwachtFout.test(m.location().url || '')) return;
    errors.push(`console(${label}): ${m.text().slice(0, 300)}`);
  });
  if (ctx.__tijd) await p.clock.setFixedTime(new Date(ctx.__tijd));
  return p;
}

const foto = async (p, naam) => {
  try {
    await p.screenshot({ path: path.join(FOTO, `${naam}.png`), fullPage: true });
  } catch (e) {
    console.log(`  (schermafbeelding ${naam} mislukt: ${e.message.split('\n')[0]})`);
  }
};

/** Wacht op een toestand in de pagina; geeft false (geen worp) als ze niet komt. */
async function wachtOp(p, fn, arg, ms = 8000) {
  try {
    await p.waitForFunction(fn, arg, { timeout: ms });
    return true;
  } catch {
    return false;
  }
}

/** Een adres dat alleen in de hash verschilt laadt de pagina niet opnieuw: eerst leegmaken, zodat de app echt vers begint. */
const openVers = async (p, url, opties = { waitUntil: 'networkidle' }) => {
  await p.goto('about:blank');
  await p.goto(url, opties);
};

const opslag = (p) =>
  p.evaluate(() => {
    const lees = (s) => JSON.stringify(Object.entries(s).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    return { lokaal: lees(localStorage), sessie: lees(sessionStorage) };
  });
const aantal = (p, sel) => p.locator(sel).count();
const tekstVan = (p, sel) => p.evaluate((s) => Array.from(document.querySelectorAll(s)).map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim()).join(' | '), sel);
/** De kop van het scherm (niet die van de klasvraag, die ook een h2 is). */
const h2 = (p) => p.evaluate(() => (document.querySelector('.b-lk-les h2:not(#lk-vraag-titel)')?.textContent || '').trim());
const fb = (p) => tekstVan(p, '.b-lk-les .b-lk-fb');
const heeftEenKop = async (p) => (await aantal(p, 'main')) === 1 && (await aantal(p, 'h1')) === 1 && (await aantal(p, 'main h1')) === 1;
const passtOpSmal = (p) => p.evaluate(() => ({ breed: document.documentElement.scrollWidth, venster: window.innerWidth }));
const WACHT_OP_DOOS = '.b-lk-kijk canvas';
const beschrijving = (p) => tekstVan(p, '.b-lk-les > p.sr-only[aria-live]');
const heeftData = (p, naam) => p.evaluate((n) => document.documentElement.hasAttribute(n), naam);

/** Wat de leerling aan opslag zou zien: alles moet leeg of ongewijzigd zijn. */
const geenInvoer = (p) => p.locator('input, textarea, select').count();

/**
 * Elke zichtbare knop en link die lager is dan `min` px, en elke tegel (b-lk-tegel) die lager is dan `tegelMin`. De skip-link is
 * pas zichtbaar met de focus.
 */
const kleineTikdoelen = (p, min, tegelMin = min) =>
  p.evaluate(
    ([m, t]) => {
      const uit = [];
      for (const e of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button]')) {
        if (e.classList.contains('skip-link') || e.closest('.sr-only')) continue;
        const s = getComputedStyle(e);
        if (s.display === 'none' || s.visibility === 'hidden') continue;
        const r = e.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const grens = e.classList.contains('b-lk-tegel') ? t : m;
        if (Math.round(r.height) < grens) {
          const naam = (e.getAttribute('aria-label') || e.textContent || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40);
          uit.push(`${e.tagName.toLowerCase()} "${naam}" ${Math.round(r.height * 10) / 10}px (minder dan ${grens})`);
        }
      }
      return uit;
    },
    [min, tegelMin],
  );

// Toetsenbord: wat is gefocust, en Tab (of Shift+Tab) tot het gefocuste element past.
const actief = (p) =>
  p.evaluate(() => {
    const e = document.activeElement;
    if (!e || e === document.body) return null;
    const naam = (n) => (n.nodeType === 3 ? n.textContent : n.nodeType === 1 && n.getAttribute('aria-hidden') !== 'true' ? Array.from(n.childNodes).map(naam).join('') : '');
    const tekst = (e.getAttribute('aria-label') || naam(e) || '').replace(/\s+/g, ' ').trim();
    const groep = e.closest('[role=group]');
    return {
      tag: e.tagName.toLowerCase(),
      id: e.id || '',
      klasse: String(e.className || ''),
      tekst: tekst.slice(0, 200),
      waarde: 'value' in e ? e.value : '',
      pressed: e.getAttribute('aria-pressed'),
      aangevinkt: e.type === 'checkbox' ? e.checked : null,
      groep: groep?.getAttribute('aria-labelledby') || groep?.getAttribute('aria-label') || '',
      volgnr: groep ? Array.from(groep.querySelectorAll('button')).indexOf(e) : -1,
      indialoog: !!e.closest('[role=dialog]'),
      uitgeschakeld: e.disabled === true,
    };
  });
const knopMet = (rx) => (i) => !!i && (i.tag === 'button' || i.tag === 'a') && (rx instanceof RegExp ? rx.test(i.tekst) : i.tekst === rx);

async function tabTot(p, test, { max = 90, terug = false } = {}) {
  for (let ronde = 0; ronde < 2; ronde++) {
    const richting = (ronde === 0) === !terug ? 'Tab' : 'Shift+Tab';
    for (let i = 0; i < max; i++) {
      if (test(await actief(p))) return actief(p);
      await p.keyboard.press(richting);
    }
  }
  const a = await actief(p);
  return test(a) ? a : null;
}
/** Naar het element met Tab en dan een toets (Enter of Space). Meldt een mislukte check als het niet bereikbaar is. */
async function bereik(p, naam, test, opties) {
  const a = await tabTot(p, test, opties);
  check(`${naam}: bereikbaar met Tab`, !!a);
  return a;
}
async function druk(p, naam, test, toets = 'Enter', opties) {
  const a = await bereik(p, naam, test, opties);
  if (a) await p.keyboard.press(toets);
  return a;
}
const focusOp = async (p, fn) => wachtOp(p, fn, undefined, 4000);
const wachtOpDoos = (p, ms = 25000) => wachtOp(p, () => !!document.querySelector('.b-lk-kijk canvas'), undefined, ms);

// ──────────────────── de rekenregels van het 6de, nagebootst om de juiste invoer te kiezen (src/lib/basis/lichtkamer/zesde.ts) ────────────────────

const STOF = {
  glas: { naam: 'Glas', T: 0.9, R: 0.1, juist: 'doorlaten' },
  calque: { naam: 'Calqueerpapier', T: 0.5, R: 0.4, juist: 'doorlaten' },
  wit: { naam: 'Wit karton', T: 0, R: 0.8, juist: 'terugkaatsen' },
  zwart: { naam: 'Zwart karton', T: 0, R: 0.1, juist: 'opslorpen' },
  alu: { naam: 'Aluminiumfolie', T: 0, R: 0.8, juist: 'terugkaatsen' },
  spiegel: { naam: 'Spiegel', T: 0, R: 0.9, juist: 'terugkaatsen' },
};
const bolletjes = (s) => ({ terug: Math.round(s.R * 10), door: Math.round(s.T * 10), blijft: 10 - Math.round(s.R * 10) - Math.round(s.T * 10) });
const grootste = (v) => {
  let k = 'terug';
  if (v.door > v[k]) k = 'door';
  if (v.blijft > v[k]) k = 'blijft';
  return k;
};
const RIJ_LABEL = { terug: /^Meer bij reflecteren/, door: /^Meer bij doorlaten/, blijft: /^Meer bij absorberen/ };
const METER_LABEL = { terug: /Gereflecteerd \(meter B\): ongeveer (\d+) van de 10/, door: /Doorgelaten \(meter A\): ongeveer (\d+) van de 10/, blijft: /Geabsorbeerd \(rest\): ongeveer (\d+) van de 10/ };
// De keuzelijst heeft de volgorde 'kies', doorlaten, terugkaatsen, opslorpen: ArrowDown loopt er met het toetsenbord doorheen.
const GEDRAG_VOLGORDE = ['', 'doorlaten', 'terugkaatsen', 'opslorpen'];
const GORDIJN_METING = { vitrage: 70, katoen: 32, verduister: 2 }; // 100 x T x sterkte x (30/afstand)^2 op 30 cm met de sterke lamp

// ───────────────────────────────────────── 1. de zes schermen: kop, breedte, opmaak ─────────────────────────────────────────

const BEGIN_K = [
  ['keuze', 'Kies een oefening'],
  ['wie-maakt-licht', 'Wie maakt licht?'],
  ['licht-bij-de-beer', 'Breng licht bij de beer'],
  ['grote-en-kleine-schaduw', 'Grote en kleine schaduw'],
  ['check', 'De check'],
  ['kan', 'Wat ik al kan'],
];
const BEGIN_Z = [
  ['keuze', 'Kies een oefening'],
  ['stoffen-in-de-lichtstraal', 'Stoffen in de lichtstraal'],
  ['onderzoek-gordijn', 'Onderzoek: welk gordijn houdt het meeste licht tegen?'],
  ['check', 'De check'],
  ['kan', 'Wat ik al kan'],
];

/** De knop 'Leesinstellingen' van de schil (A11yMenu) staat op elk scherm, is van de leerkracht en is 44 px. */
const LEESKNOP = /^button "Leesinstellingen/;

async function schermen(browser) {
  kop('1. De zes schermen: één main en één h1, geen horizontale scroll op 390 px');
  const leesknop = [];
  const ctx = await maakCtx(browser, 390, 800);
  for (const m of [K, Z]) {
    for (const [soort, wacht, naam] of [
      ['pakket', '.b-lkp', 'lespagina'],
      ['bord', '.b-lk-les h2', 'bord'],
      ['oefen', '.b-lk-les h2', 'kind'],
    ]) {
      const p = await pagina(ctx, `1-${m.naam}-${naam}`);
      await p.goto(adres(soort, m), { waitUntil: 'networkidle' });
      await p.waitForSelector(wacht);
      await sleep(300);
      check(`${m.naam} ${naam}: precies één main en één h1 (de h1 staat in de main)`, await heeftEenKop(p));
      check(`${m.naam} ${naam}: de h1 is de naam van het pakket`, (await p.locator('h1').innerText()).trim() === m.titel, await p.locator('h1').innerText());
      const b = await passtOpSmal(p);
      check(`${m.naam} ${naam}: op 390 px scrolt niets horizontaal`, b.breed <= b.venster + 1, `scrollWidth ${b.breed}`);
      await foto(p, `01-${m.naam}-${naam}-390`);
      await p.close();
    }
    // Elk beginscherm van het kind, op 390 px (het bord is voor een digibord: dat heeft zijn eigen sectie).
    for (const [param, titel] of m === K ? BEGIN_K : BEGIN_Z) {
      for (const soort of ['oefen']) {
        const p = await pagina(ctx, `1-${m.naam}-${soort}-${param}`);
        await p.goto(adres(soort, m, `?scherm=${param}`), { waitUntil: 'networkidle' });
        await p.waitForSelector('.b-lk-les h2');
        if (!['keuze', 'check', 'kan'].includes(param)) await wachtOpDoos(p, 15000);
        await sleep(150);
        check(`${m.naam} ${soort} ?scherm=${param}: opent op "${titel}"`, (await h2(p)) === titel, await h2(p));
        check(`${m.naam} ${soort} ?scherm=${param}: één main en één h1`, await heeftEenKop(p));
        const b = await passtOpSmal(p);
        check(`${m.naam} ${soort} ?scherm=${param}: geen horizontale scroll op 390 px`, b.breed <= b.venster + 1, `scrollWidth ${b.breed}`);
        if (soort === 'oefen') {
          if (m === K) {
            check(`kleuter ?scherm=${param}: geen enkel invoerveld`, (await geenInvoer(p)) === 0);
            const klein = await kleineTikdoelen(p, 64, 96);
            const eigen = klein.filter((t) => !LEESKNOP.test(t));
            check(`kleuter ?scherm=${param}: elke knop minstens 64 px en elke tegel minstens 96 px hoog (390 px breed)`, eigen.length === 0, eigen.slice(0, 4).join('; '));
            leesknop.push(...klein.filter((t) => LEESKNOP.test(t)));
          } else {
            const klein = await kleineTikdoelen(p, 44);
            check(`6de ?scherm=${param}: elk tikdoel minstens 44 px hoog (390 px breed)`, klein.length === 0, klein.slice(0, 4).join('; '));
          }
          await foto(p, `01-${m.naam}-kind-${param}-390`);
        }
        await p.close();
      }
    }
  }
  // De knop 'Leesinstellingen' in de kop is van de leerkracht en houdt het gewone minimum van 44 px; de 64 px geldt voor de
  // knoppen van het kind (beslissing van de hoofdsessie, 9 december 2026: een grotere knop lokt net meer kindertikken uit).
  void leesknop;
  await ctx.close();
}

// ───────────────────────────────────────── 2. de weg van de leerkracht ─────────────────────────────────────────

async function leerkrachtWeg(browser, m) {
  kop(`2. De weg van de leerkracht: ${m.naam} (${m.titel})`);
  const ctx = await maakCtx(browser, 1280, 900, { tijd: KLOK, init: 'window.__print = 0; window.print = () => { window.__print++; };' });
  const p = await pagina(ctx, `2-${m.naam}`);
  await p.goto(`${BASE}/#/basis`, { waitUntil: 'networkidle' });
  await p.waitForSelector('.b-tegel');
  const tegel = p.locator('a.b-tegel', { hasText: m.titel });
  check(`de startpagina van #/basis heeft de tegel '${m.titel}'`, (await tegel.count()) === 1);
  if (m === K) await foto(p, '02-startpagina');
  await tegel.click();
  await p.waitForSelector('.b-lkp');
  check('de tegel leidt naar de lespagina', p.url().endsWith(`#/basis/pakket/lichtkamer/${m.slug}`), p.url());
  check('de lespagina heeft één main en één h1 met de naam van het pakket', (await heeftEenKop(p)) && (await p.locator('h1').innerText()).trim() === m.titel);

  const geladen = await wachtOp(p, (n) => document.querySelectorAll('.b-lkp-doeltekst q').length === n, m.doelen, 20000);
  check(`de ${m.doelen} doelteksten staan er (uit de officiële set)`, geladen);
  const doelen = await p.evaluate(() =>
    [...document.querySelectorAll('.b-lkp-doel')].map((d) => ({
      code: d.querySelector('.b-lkp-code')?.textContent?.trim() ?? '',
      tekst: d.querySelector('q')?.textContent?.trim() ?? '',
      kind: /In kindertaal:/.test(d.textContent || ''),
      zie: /Zo zie je dat het lukt:/.test(d.textContent || ''),
    })),
  );
  check('elk doel heeft een code en een tekst van minstens 20 tekens', doelen.length === m.doelen && doelen.every((d) => /^\d\.\d\.\d$/.test(d.code) && d.tekst.length >= 20), JSON.stringify(doelen.map((d) => [d.code, d.tekst.length])));
  check("elk doel heeft 'In kindertaal' en 'Zo zie je dat het lukt'", doelen.length === m.doelen && doelen.every((d) => d.kind && d.zie));
  check('de lespagina meldt geen doelen die niet laadden', !/konden niet geladen worden/.test(await p.locator('main').innerText()));
  check('de lespagina toont geen meetblad of observatieblad (alleen een spiekkaart, Z14)', (await aantal(p, '[data-blad=meetblad], [data-blad=observatieblad]')) === 0 && (await aantal(p, '[data-blad=spiekkaart]')) === 1);
  await foto(p, `02-${m.naam}-lespagina`);

  // De spiekkaart is afdrukbaar: de knop zet de printstand, in de afdrukweergave is er één blad met de titels en zonder knoppen of navigatie.
  const knop = p.getByRole('button', { name: /Afdrukken/ });
  check("'Afdrukken' wordt bruikbaar zodra de doelen geladen zijn", await wachtOp(p, () => { const b = [...document.querySelectorAll('button')].find((x) => /Afdrukken/.test(x.textContent || '')); return !!b && !b.disabled; }, undefined, 20000));
  await knop.click();
  check('de afdrukknop zet de printstand van de spiekkaart en vraagt de browser af te drukken', (await p.evaluate(() => document.documentElement.dataset.druk)) === 'spiekkaart' && (await p.evaluate(() => window.__print)) === 1);
  await p.emulateMedia({ media: 'print' });
  const druk_ = await p.evaluate(() => {
    const zichtbaar = (e) => {
      const s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const kaart = document.querySelector('.b-sk');
    return {
      knoppen: [...document.querySelectorAll('button')].filter(zichtbaar).map((e) => (e.textContent || '').trim().slice(0, 30)),
      links: [...document.querySelectorAll('a[href]')].filter(zichtbaar).map((e) => (e.textContent || '').trim().slice(0, 30)),
      // de kop van de spiekkaart zelf (header.b-sk-kop) is geen navigatie
      navigatie: [...document.querySelectorAll('nav, header, footer')].filter((e) => zichtbaar(e) && !e.closest('.b-sk')).map((e) => `${e.tagName}.${e.className}`),
      andereDelen: [...document.querySelectorAll('.b-lkp-deel')].filter((e) => !e.matches('[data-blad=spiekkaart]') && zichtbaar(e)).length,
      invoer: [...document.querySelectorAll('input, select, textarea')].filter(zichtbaar).length,
      kaartTekst: kaart ? kaart.innerText : '',
    };
  });
  check('in de afdrukweergave staan geen knoppen, geen links en geen navigatie', druk_.knoppen.length === 0 && druk_.links.length === 0 && druk_.navigatie.length === 0, JSON.stringify(druk_.knoppen.concat(druk_.links, druk_.navigatie)));
  check('in de afdrukweergave staat alleen de spiekkaart (geen ander deel van de pagina, geen invoerveld)', druk_.andereDelen === 0 && druk_.invoer === 0, `${druk_.andereDelen} delen, ${druk_.invoer} velden`);
  const titels = m === K ? ['Wie maakt licht?', 'Breng licht bij de beer', 'Grote en kleine schaduw'] : ['Stoffen in de lichtstraal', 'Onderzoek: welk gordijn houdt het meeste licht tegen?'];
  check(`de afdrukbare spiekkaart noemt de titels van de oefeningen (${titels.length})`, titels.every((t) => druk_.kaartTekst.includes(t)), titels.filter((t) => !druk_.kaartTekst.includes(t)).join(' | '));
  const pdf = await p.pdf({ format: 'A4' });
  const bladzijden = (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s])/g) || []).length;
  check(`de spiekkaart past op hoogstens twee bladzijden A4 (${bladzijden})`, bladzijden >= 1 && bladzijden <= 2, `${bladzijden} bladzijden`);
  fs.writeFileSync(path.join(FOTO, `02-${m.naam}-spiekkaart.pdf`), pdf);
  await p.emulateMedia({ media: 'screen' });

  // De kindlink: een volledig adres naar het kindscherm van dit moment; open het echt. Er staat een QR-code.
  const link = await p.locator('#lkp-kindlink').inputValue();
  check('de kindlink is een volledig adres dat naar het kindscherm van dit moment wijst', new RegExp(`^https?://[^/]+/.*#/basis/oefen/lichtkamer/${m.slug}$`).test(link), link);
  check('de kindlink bevat geen naam en geen klascode (geen query)', !/[?&]/.test(link), link);
  check('er staat een QR-code bij de kindlink', await wachtOp(p, () => !!document.querySelector('.b-lkp-qr img'), undefined, 10000));
  const kind = await pagina(ctx, `2-${m.naam}-kindlink`);
  await kind.goto(link, { waitUntil: 'networkidle' });
  const opent = await wachtOp(kind, () => !!document.querySelector('main h1') && !!document.querySelector('.b-lk-les h2'), undefined, 15000);
  check('de kindlink opent echt het kindscherm (h1 en de keuze van de oefeningen)', opent && (await kind.locator('h1').innerText()).trim() === m.titel && (await h2(kind)) === 'Kies een oefening');
  check('het kindscherm van de link heeft geen "Naar Boosterz" en geen navigatie van de leerkracht', (await kind.locator('a', { hasText: 'Naar Boosterz' }).count()) === 0 && (await kind.locator('main nav, header nav').count()) === 0);
  await kind.close();

  // Het bord.
  await p.getByRole('link', { name: /Open het bord/ }).click();
  await p.waitForSelector('.b-lk-les[data-stand="bord"]');
  check("'Open het bord' leidt naar het bordscherm van dit moment", p.url().endsWith(`#/basis/bord/lichtkamer/${m.slug}`) && (await heeftData(p, 'data-bord')), p.url());
  await p.close();

  // 'Klaar om te geven' op de pagina van het leerjaar.
  const lj = await pagina(ctx, `2-${m.naam}-leerjaar`);
  const leerjaren = m === K ? ['K3'] : ['L5', 'L6'];
  for (const j of leerjaren) {
    await lj.goto(`${BASE}/#/basis/leerjaar/gewoon/${j}`, { waitUntil: 'networkidle' });
    await lj.waitForSelector('main h1');
    const klaar = await wachtOp(lj, (t) => [...document.querySelectorAll('section#b-klaar-kop, section[aria-labelledby=b-klaar-kop]')].some((s) => (s.textContent || '').includes(t)), m.titel, 10000);
    const kopTekst = await lj.locator('#b-klaar-kop').first().innerText().catch(() => '');
    check(`'Klaar om te geven' staat op de pagina van ${j} met de tegel '${m.titel}'`, klaar && kopTekst.trim() === 'Klaar om te geven', kopTekst);
    if (klaar) {
      await lj.locator('section[aria-labelledby=b-klaar-kop] a.b-tegel', { hasText: m.titel }).click();
      await lj.waitForSelector('.b-lkp');
      check(`de tegel op de pagina van ${j} leidt naar de lespagina van dit moment`, lj.url().includes(`/pakket/lichtkamer/${m.slug}`), lj.url());
    }
  }
  await lj.close();
  await ctx.close();
}
const leerkrachtK = (b) => leerkrachtWeg(b, K);
const leerkrachtZ = (b) => leerkrachtWeg(b, Z);

// ───────────────────────────────────────── 3. een volledige les in de kleuterhoek, alleen tikken ─────────────────────────────────────────

/** Draai de spiegel tot de terugkoppeling `patroon` toont: eerst links (+15), dan rechts (-15). Geeft het aantal draaien of -1. */
async function draaiTot(p, patroon, max = 14) {
  let n = 0;
  for (const knop of ['Draai links', 'Draai rechts']) {
    for (let i = 0; i < max; i++) {
      if (patroon.test(await fb(p))) return n;
      await p.locator('.b-lk-les button', { hasText: new RegExp(`^${knop}$`) }).click();
      n++;
    }
  }
  return patroon.test(await fb(p)) ? n : -1;
}
const knopTekst = (p, rx) => p.locator('.b-lk-les button', { hasText: rx });
const voorwerp = (p, rx) => p.locator('.b-lkm-voorwerp', { hasText: rx });

async function kleuterHoek(browser) {
  kop('3. Een volledige les in de kleuterhoek: alleen tikken, geen invoerveld, niets bewaard');
  const ctx = await maakCtx(browser, 1280, 900);
  const p = await pagina(ctx, '3-kleuter');
  await p.goto(adres('oefen', K), { waitUntil: 'networkidle' });
  await p.waitForSelector('.b-lk-les h2');
  await sleep(300);
  const voor = await opslag(p);
  console.log(`  (localStorage bij het openen: ${voor.lokaal.slice(0, 80)}; sessionStorage: ${voor.sessie})`);
  const stilStaat = async (waar) => {
    const nu = await opslag(p);
    check(`${waar}: sessionStorage is leeg en localStorage byte-gelijk aan vooraf`, nu.sessie === '[]' && nu.lokaal === voor.lokaal, `sessie ${nu.sessie.slice(0, 80)}; lokaal gelijk: ${nu.lokaal === voor.lokaal}`);
  };
  const tikdoelen = async (waar) => {
    const klein = (await kleineTikdoelen(p, 64, 96)).filter((t) => !LEESKNOP.test(t));
    check(`${waar}: elke knop minstens 64 px en elke tegel minstens 96 px hoog (de Leesinstellingen-knop van de schil is van de leerkracht en telt niet mee)`, klein.length === 0, klein.slice(0, 5).join('; '));
  };

  // 'Opnieuw (ander kind)' staat apart (beslissing van de eigenaar, 10 december 2026): in een eigen blok 'Voor de leerkracht', en
  // minstens 48 px van elke andere knop van de les, zodat een kleuter er niet per ongeluk op tikt.
  const apart = async (waar) => {
    const m = await p.evaluate(() => {
      const zichtbaar = (e) => e.getClientRects().length > 0;
      const knoppen = [...document.querySelectorAll('.b-lk-les button')].filter(zichtbaar);
      const wis = knoppen.filter((k) => /Opnieuw \(ander kind\)/.test(k.textContent || ''));
      if (wis.length !== 1) return { aantal: wis.length };
      const a = wis[0].getBoundingClientRect();
      let kleinste = Infinity;
      let dichtst = '';
      for (const k of knoppen) {
        if (k === wis[0]) continue;
        const b = k.getBoundingClientRect();
        const dx = Math.max(0, b.left - a.right, a.left - b.right);
        const dy = Math.max(0, b.top - a.bottom, a.top - b.bottom);
        const d = Math.hypot(dx, dy);
        if (d < kleinste) {
          kleinste = d;
          dichtst = (k.textContent || k.getAttribute('aria-label') || '').trim().slice(0, 40);
        }
      }
      return { aantal: 1, inBlok: !!wis[0].closest('.b-lkm-wissel'), inRij: !!wis[0].closest('.b-lk-acties'), label: wis[0].closest('.b-lkm-wissel')?.querySelector('.b-lkm-wissel-tekst')?.textContent || '', kleinste: Math.round(kleinste), dichtst, laatste: knoppen[knoppen.length - 1] === wis[0] };
    });
    check(`${waar}: 'Opnieuw (ander kind)' staat in een eigen blok 'Voor de leerkracht', niet in een knoppenrij van het kind, en is de laatste knop`, m.aantal === 1 && m.inBlok && !m.inRij && m.label === 'Voor de leerkracht' && m.laatste, JSON.stringify(m));
    check(`${waar}: 'Opnieuw (ander kind)' staat minstens 48 px van elke andere knop`, m.aantal === 1 && m.kleinste >= 48, `${m.kleinste} px van "${m.dichtst}"`);
  };

  check('de keuze begint met "Kies een oefening", vier tegels en geen invoerveld', (await h2(p)) === 'Kies een oefening' && (await aantal(p, '.b-lk-tegel')) === 4 && (await geenInvoer(p)) === 0);
  check('de keuze toont nog geen "Wat ik al kan" en geen "gedaan" (er is nog niets gebeurd)', (await aantal(p, '.b-lk-kan')) === 0 && (await aantal(p, '.b-lk-gedaan')) === 0);
  check("de keuze heeft de knop 'Opnieuw (ander kind)'", (await aantal(p, 'button:has-text("Opnieuw (ander kind)")')) === 1);
  await tikdoelen('keuze');
  await apart('keuze');
  await foto(p, '03-kleuter-01-keuze');

  // ── Wie maakt licht? Eerst een fout voorwerp (de spiegel), dan alle drie de lichtbronnen.
  await p.locator('.b-lk-tegel', { hasText: 'Wie maakt licht?' }).click();
  check('Wie maakt licht? opent met de focus op de kop', (await h2(p)) === 'Wie maakt licht?' && (await focusOp(p, () => document.activeElement?.tagName === 'H2')));
  check('de kijkdoos tekent een canvas', await wachtOpDoos(p));
  check('vijf grote voorwerpknoppen, geen invoerveld', (await aantal(p, '.b-lkm-voorwerp')) === 5 && (await geenInvoer(p)) === 0);
  check('zolang er niets getikt is, staat er geen terugkoppeling', (await aantal(p, '.b-lk-les .b-lk-fb')) === 0);
  await tikdoelen('Wie maakt licht? (begin)');
  await foto(p, '03-kleuter-02-wie-maakt-licht-begin');
  await voorwerp(p, /^De spiegel/).click();
  check('een tik op de spiegel: "maakt zelf geen licht" met uitleg', /De spiegel maakt zelf geen licht\./.test(await fb(p)) && /kaatst licht terug/.test(await fb(p)), await fb(p));
  check('een tik op de spiegel zet niets aan (geen lichtbron brandt)', (await aantal(p, '.b-lkm-voorwerp[aria-pressed=true]')) === 0);
  await foto(p, '03-kleuter-03-wie-maakt-licht-fout');
  await voorwerp(p, /^De lamp/).click();
  check('de lamp gaat aan: "Ja, de lamp maakt licht."', /Ja, de lamp maakt licht\./.test(await fb(p)) && (await voorwerp(p, /^De lamp/).getAttribute('aria-pressed')) === 'true', await fb(p));
  await voorwerp(p, /^De kaars/).click();
  await voorwerp(p, /^De zaklamp/).click();
  const afgerond = await fb(p);
  check('alle drie branden: "Alle lichtbronnen branden." en de spiegel en de bal kaatsen alleen terug', /Alle lichtbronnen branden\./.test(afgerond) && /ze kaatsen het licht/.test(afgerond), afgerond);
  check('de drie lichtbronnen staan op "aan" (woord in beeld, niet alleen kleur)', (await p.locator('.b-lkm-stand').allTextContents()).map((t) => t.trim()).join(',') === 'aan,aan,aan');
  await foto(p, '03-kleuter-04-wie-maakt-licht-af');
  await stilStaat('na Wie maakt licht?');
  await knopTekst(p, /^Terug naar de oefeningen/).click();
  check("de tegel 'Wie maakt licht?' staat nu op 'gedaan'", (await p.locator('.b-lk-tegel', { hasText: 'Wie maakt licht?' }).innerText()).includes('gedaan'));
  check('de keuze toont nu "Wat ik al kan" (er is bewijs)', (await aantal(p, '.b-lk-kan')) === 1);

  // ── Breng licht bij de beer: draaien tot het licht de beer raakt, de beer verhuist, opnieuw raken.
  await p.locator('.b-lk-tegel', { hasText: 'Breng licht bij de beer' }).click();
  check('Breng licht bij de beer opent, de kijkdoos tekent', (await h2(p)) === 'Breng licht bij de beer' && (await wachtOpDoos(p)));
  check('twee grote draaiknoppen en geen kaart voor de leerkracht', (await aantal(p, 'button:has-text("Draai links")')) === 1 && (await aantal(p, 'button:has-text("Draai rechts")')) === 1 && (await aantal(p, '.b-lkm-kaart')) === 0);
  await tikdoelen('Breng licht bij de beer (begin)');
  const eerste = await draaiTot(p, /Het licht is bij de beer!/);
  check(`de eerste treffer: "Het licht is bij de beer!" na ${eerste} draaien`, eerste >= 0, await fb(p));
  check('de eerste treffer zegt dat de beer zo meteen verhuist (de prikkelarme stand is niet aan)', /verhuist de beer naar een andere hoek/.test(await fb(p)), await fb(p));
  await foto(p, '03-kleuter-05-beer-eerste-treffer');
  // Tijdens het wachten blijft de spiegel staan.
  await knopTekst(p, /^Draai links$/).click();
  check('tijdens het wachten op de verhuis blijft de spiegel staan (de terugkoppeling blijft)', /Het licht is bij de beer!/.test(await fb(p)) || /De beer is verhuisd/.test(await fb(p)), await fb(p));
  const t0 = Date.now();
  const verhuisd = await wachtOp(p, () => /De beer is verhuisd\./.test(document.querySelector('.b-lk-les .b-lk-fb')?.textContent || ''), undefined, 9000);
  const duur = Date.now() - t0;
  check(`de beer verhuist vanzelf na ongeveer 2,4 s (${duur} ms na de treffer en de extra tik)`, verhuisd && duur < 4500, `${duur} ms`);
  check('na de verhuis staat er "Draai de spiegel opnieuw, tot het licht bij de beer komt."', /Draai de spiegel opnieuw/.test(await fb(p)), await fb(p));
  await foto(p, '03-kleuter-06-beer-verhuisd');
  const tweede = await draaiTot(p, /Weer gelukt!/);
  check(`de tweede treffer: "Weer gelukt!" na ${tweede} draaien`, tweede >= 0, await fb(p));
  const kaart = p.locator('.b-lkm-kaart');
  check('na de tweede treffer verschijnt de kaart "Voor de leerkracht" met de kring-knop', (await kaart.count()) === 1 && /Voor de leerkracht/.test(await kaart.innerText()) && (await kaart.locator('button').innerText()).includes('Het kind zei het met licht, spiegel, terugkaatsen'));
  await foto(p, '03-kleuter-07-beer-weer-gelukt');
  await knopTekst(p, /^Draai rechts$/).click();
  check('na de tweede treffer blijft de spiegel staan ("Weer gelukt!" blijft)', /Weer gelukt!/.test(await fb(p)));
  await kaart.locator('button').click();
  check('de kring-knop meldt "Genoteerd bij Wat ik al kan." (zonder naam)', (await p.locator('.b-lkm-kringmelding').innerText()).trim() === 'Genoteerd bij Wat ik al kan.');
  await kaart.locator('button').click();
  check('een tweede tik meldt "Dat was al genoteerd."', (await p.locator('.b-lkm-kringmelding').innerText()).trim() === 'Dat was al genoteerd.');
  await stilStaat('na Breng licht bij de beer');
  await knopTekst(p, /^Terug naar de oefeningen/).click();

  // ── Grote en kleine schaduw: eerst groot, dan klein. Eerst verder weg kan niets "klein" laten tellen.
  await p.locator('.b-lk-tegel', { hasText: 'Grote en kleine schaduw' }).click();
  check('Grote en kleine schaduw opent, de kijkdoos tekent', (await h2(p)) === 'Grote en kleine schaduw' && (await wachtOpDoos(p)));
  await tikdoelen('Grote en kleine schaduw (begin)');
  await knopTekst(p, /^Verder weg$/).click();
  await knopTekst(p, /^Verder weg$/).click();
  check('eerst de schaduw klein maken telt niet: de volgorde is eerst groot, dan klein', !/Nu is de schaduw klein/.test(await fb(p)) && !/grote schaduw/.test(await fb(p)), await fb(p));
  let groot = -1;
  for (let i = 1; i <= 12 && groot < 0; i++) {
    await knopTekst(p, /^Dichterbij$/).click();
    if (/Wat een grote schaduw!/.test(await fb(p))) groot = i;
  }
  check(`met "Dichterbij" wordt de schaduw groot: "Wat een grote schaduw!" (na ${groot} tikken)`, groot > 0 && groot <= 12, await fb(p));
  check('de grote schaduw vraagt om de kleine ("Maak de schaduw nu heel klein.")', /Maak de schaduw nu heel klein/.test(await fb(p)), await fb(p));
  await foto(p, '03-kleuter-08-schaduw-groot');
  let klein = -1;
  for (let i = 1; i <= 14 && klein < 0; i++) {
    await knopTekst(p, /^Verder weg$/).click();
    if (/Nu is de schaduw klein\./.test(await fb(p))) klein = i;
  }
  check(`met "Verder weg" wordt de schaduw klein: "Nu is de schaduw klein." (na ${klein} tikken)`, klein > 0, await fb(p));
  await foto(p, '03-kleuter-09-schaduw-klein');
  await stilStaat('na Grote en kleine schaduw');
  await knopTekst(p, /^Terug naar de oefeningen/).click();
  const gedaan = await p.locator('.b-lk-gedaan').count();
  check(`de keuze toont nu drie oefeningen op 'gedaan' (${gedaan})`, gedaan === 3);

  // ── De check: drie vragen. Vraag 1 juist (de kaars), vraag 2 fout (links), vraag 3 juist (met een spiegel).
  await p.locator('.b-lk-tegel', { hasText: 'De check' }).click();
  check('de check opent met de focus op de kop "De check"', (await h2(p)) === 'De check' && (await focusOp(p, () => document.activeElement?.tagName === 'H2')));
  const plan = [
    { naam: 'vraag 1: de kaars', rx: /^De kaars/, juist: true },
    { naam: 'vraag 2: links', rx: /^Links/, juist: false },
    { naam: 'vraag 3: met een spiegel', rx: /^Met een spiegel/, juist: true },
  ];
  for (let v = 0; v < 3; v++) {
    const q = plan[v];
    check(`vraag ${v + 1} van 3 staat in beeld, zonder invoerveld`, new RegExp(`Vraag ${v + 1} van 3`).test(await tekstVan(p, '.b-lk-ronde')) && (await geenInvoer(p)) === 0);
    if (v === 0) await tikdoelen('check (vraag 1)');
    await p.locator('.b-lk-opt', { hasText: q.rx }).click();
    check(`${q.naam}: het scherm zegt dat het ${q.juist ? 'juist' : 'fout'} is`, ((await aantal(p, '.b-lk-opt.b-lk-fout')) === 0) === q.juist && (await aantal(p, '.b-lk-opt.b-lk-juist')) === 1, await fb(p));
    if (!q.juist) await foto(p, '03-kleuter-10-check-fout');
    await tikdoelen(`check (na ${q.naam})`);
    await p.getByRole('button', { name: v === 2 ? 'Klaar' : 'Volgende vraag' }).click();
  }

  // ── Wat ik al kan.
  check("'Wat ik al kan' opent met de focus op de kop", (await h2(p)) === 'Wat ik al kan' && (await focusOp(p, () => document.activeElement?.tagName === 'H2' && /Wat ik al kan/.test(document.activeElement.textContent || ''))));
  const rijen = await p.locator('.b-lk-kan-rij').evaluateAll((l) => l.map((r) => ({ doel: r.getAttribute('data-doel'), status: r.getAttribute('data-status'), kind: r.querySelector('.b-lk-kan-doel')?.textContent?.trim(), woord: r.querySelector('.b-lk-st')?.textContent?.trim() })));
  // De kleuters zien en horen kindwoorden (beslissing van de eigenaar, 10 december 2026); de stand zelf staat in data-status.
  const KINDWOORD = { 'toont-het': 'ik kan het', 'nog-wankel': 'ik ben er bijna', 'nog-niet': 'ik oefen nog', 'nog-geen-bewijs': 'dat komt nog' };
  console.log(`  (wat ik al kan: ${rijen.map((r) => `${r.doel}: ${r.woord}`).join('; ')})`);
  check('per doel een kindwoord dat bij de stand hoort: vier doelen', rijen.length === 4 && rijen.every((r) => r.woord && KINDWOORD[r.status] === r.woord), JSON.stringify(rijen));
  check("op het kindscherm staan de woorden van het bewijsmodel niet ('toont het', 'nog wankel', 'nog geen bewijs')", !/toont het|nog wankel|nog geen bewijs/.test(await tekstVan(p, '.b-lk-kan')));
  const hoorRij = await p.locator('.b-lk-kan-rij .b-lkm-hoorrij').evaluateAll((l) => l.map((k) => k.getAttribute('aria-label') || ''));
  check('elke rij leest zich voor met haar kindwoord aan het eind', hoorRij.length === 4 && hoorRij.every((n, i) => n.endsWith(`: ${rijen[i].woord}.`)), JSON.stringify(hoorRij));
  check('de doelen staan in de volgorde van de doelkaart (92730, 92729, 92734, 92735) met een zin in kindertaal', rijen.map((r) => r.doel).join(',') === '92730,92729,92734,92735' && rijen.every((r) => (r.kind || '').length > 10), rijen.map((r) => r.doel).join(','));
  check('na de hele les heeft elk doel bewijs (geen "nog-geen-bewijs")', rijen.length === 4 && rijen.every((r) => r.status && r.status !== 'nog-geen-bewijs'), JSON.stringify(rijen.map((r) => r.status)));
  check('het doel "redeneren met woorden" (92735) toont het: de kring-knop is aangetikt', rijen.find((r) => r.doel === '92735')?.status === 'toont-het');
  check('de vorm van elk woord staat in css (b-lk-st-<vorm>), zodat het niet alleen een kleur is', (await aantal(p, '.b-lk-kan-rij .b-lk-st[class*="b-lk-st-"]')) === 4);
  await tikdoelen("'Wat ik al kan'");
  await apart("'Wat ik al kan'");
  await foto(p, '03-kleuter-11-wat-ik-al-kan');
  await stilStaat("aan het eind van 'Wat ik al kan'");

  // ── Opnieuw (ander kind): alles is gewist.
  await p.getByRole('button', { name: 'Opnieuw (ander kind)' }).click();
  check('na "Opnieuw (ander kind)" staat de keuze er, met de focus op de kop', (await h2(p)) === 'Kies een oefening' && (await focusOp(p, () => document.activeElement?.tagName === 'H2')));
  check('de keuze is leeg: geen "gedaan" en geen "Wat ik al kan"', (await aantal(p, '.b-lk-gedaan')) === 0 && (await aantal(p, '.b-lk-kan')) === 0);
  await foto(p, '03-kleuter-12-opnieuw');
  await p.locator('.b-lk-tegel', { hasText: 'Wie maakt licht?' }).click();
  check('Wie maakt licht? begint opnieuw: geen terugkoppeling en alle lichtbronnen uit', (await aantal(p, '.b-lk-les .b-lk-fb')) === 0 && (await aantal(p, '.b-lkm-voorwerp[aria-pressed=true]')) === 0);
  await knopTekst(p, /^Terug naar de oefeningen/).click();
  await p.locator('.b-lk-tegel', { hasText: 'Breng licht bij de beer' }).click();
  check('Breng licht bij de beer begint opnieuw: geen terugkoppeling en geen kaart voor de leerkracht', (await aantal(p, '.b-lk-les .b-lk-fb')) === 0 && (await aantal(p, '.b-lkm-kaart')) === 0);
  await knopTekst(p, /^Terug naar de oefeningen/).click();
  await p.locator('.b-lk-tegel', { hasText: 'De check' }).click();
  check('de check begint opnieuw als eerste keer (vraag 1 van 3, geen oefenronde, keuzes bruikbaar)', /^Vraag 1 van 3$/.test((await tekstVan(p, '.b-lk-ronde')).trim()) && (await p.locator('.b-lk-opt:not([disabled])').count()) === 2 + 1);
  // Het tweede kind: drie goede antwoorden. De oefeningen zijn niet gedaan, dus alleen de doelen van de check hebben bewijs.
  for (const [rx, k] of [[/^De kaars/, 1], [/^Rechts/, 2], [/^Met een spiegel/, 3]]) {
    await p.locator('.b-lk-opt', { hasText: rx }).click();
    await p.getByRole('button', { name: k === 3 ? 'Klaar' : 'Volgende vraag' }).click();
  }
  const rijen2 = await p.locator('.b-lk-kan-rij').evaluateAll((l) => l.map((r) => ({ doel: r.getAttribute('data-doel'), status: r.getAttribute('data-status'), woord: r.querySelector('.b-lk-st')?.textContent?.trim() })));
  console.log(`  (het tweede kind: ${rijen2.map((r) => `${r.doel}: ${r.woord}`).join('; ')})`);
  const w2 = (d) => rijen2.find((r) => r.doel === d)?.status;
  check('het tweede kind ziet niets van het eerste: 92729 (woorden) en 92735 (kring) staan op "dat komt nog" (nog geen bewijs)', w2('92729') === 'nog-geen-bewijs' && w2('92735') === 'nog-geen-bewijs' && rijen2.filter((r) => r.status === 'nog-geen-bewijs').every((r) => r.woord === 'dat komt nog'), JSON.stringify(rijen2));
  check('het tweede kind heeft alleen bewijs bij de doelen van de check (92730 en 92734)', !!w2('92730') && w2('92730') !== 'nog-geen-bewijs' && !!w2('92734') && w2('92734') !== 'nog-geen-bewijs', JSON.stringify(rijen2));
  await foto(p, '03-kleuter-13-tweede-kind');
  await stilStaat('na het tweede kind');
  // Herladen wist ook alles.
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForSelector('.b-lk-les h2');
  check('na herladen staat de keuze er leeg: geen "gedaan" en geen "Wat ik al kan"', (await aantal(p, '.b-lk-gedaan')) === 0 && (await aantal(p, '.b-lk-kan')) === 0);
  await stilStaat('na herladen');
  await ctx.close();
}

// ───────────────────────────────────────── 4. een volledige les van het 6de, alleen het toetsenbord ─────────────────────────────────────────

async function zesdeToetsenbord(browser) {
  kop('4. Een volledige les van het 6de: alleen het toetsenbord');
  const ctx = await maakCtx(browser, 1280, 900);
  const p = await pagina(ctx, '4-6de');
  await p.goto(adres('oefen', Z), { waitUntil: 'networkidle' });
  await p.waitForSelector('.b-lk-les h2');
  await sleep(300);
  const voor = await opslag(p);
  console.log(`  (localStorage bij het openen: ${voor.lokaal.slice(0, 80)}; sessionStorage: ${voor.sessie})`);
  check('de keuze begint met "Kies een oefening" en drie tegels', (await h2(p)) === 'Kies een oefening' && (await aantal(p, '.b-lk-tegel')) === 3);
  check('er is geen naamveld en geen invoerveld op de keuze', (await geenInvoer(p)) === 0);
  await foto(p, '04-6de-01-keuze');

  // ── Stoffen in de lichtstraal.
  await druk(p, 'tegel "Stoffen in de lichtstraal"', knopMet(/^Stoffen in de lichtstraal/));
  check('na Enter staat de focus op de kop van de oefening', await focusOp(p, () => document.activeElement?.tagName === 'H2' && /Stoffen in de lichtstraal/.test(document.activeElement.textContent || '')));
  check('de kijkdoos tekent een canvas (het labo laadt)', await wachtOpDoos(p));
  check('de zaklamp is nog uit: de lichtmeters staan er nog niet en het paneel vraagt eerst te verdelen', (await aantal(p, '.b-lkm-meters')) === 0 && /Verdeel eerst je 10 lichtbolletjes/.test(await tekstVan(p, '.b-lk-paneel')));
  await foto(p, '04-6de-02-stoffen-begin');

  // Meet zonder verdeling: een waarschuwing.
  await druk(p, "'Meet' zonder verdeling", knopMet(/^Meet$/));
  check('"Meet" zonder verdeling: "Verdeel eerst alle 10 lichtbolletjes."', /Verdeel eerst alle 10 lichtbolletjes/.test(await fb(p)) && /Nog te verdelen: 10/.test(await fb(p)), await fb(p));
  check('er is nog niets gemeten (geen lichtmeters)', (await aantal(p, '.b-lkm-meters')) === 0);

  // Voorspellen en meten voor vier stoffen: glas, calqueerpapier en wit karton juist, zwart karton fout (alles in "reflecteren").
  const voorspel = [
    { id: 'glas', rij: grootste(bolletjes(STOF.glas)) },
    { id: 'calque', rij: grootste(bolletjes(STOF.calque)) },
    { id: 'wit', rij: grootste(bolletjes(STOF.wit)) },
    { id: 'zwart', rij: 'terug' },
  ];
  for (const v of voorspel) {
    const s = STOF[v.id];
    const echt = grootste(bolletjes(s));
    await druk(p, `stof ${s.naam}`, (i) => !!i && i.tag === 'button' && i.tekst === s.naam && i.groep === 'lk-stof-kop', 'Space', { terug: true });
    check(`${s.naam}: de stof staat in de houder (aria-pressed) en de verdeling begint leeg`, (await actief(p)).pressed === 'true' && /Nog te verdelen: 10/.test(await tekstVan(p, '#lk-nog-te-verdelen')));
    await bereik(p, `${s.naam}: knop meer bij ${v.rij}`, (i) => !!i && i.tag === 'button' && RIJ_LABEL[v.rij].test(i.tekst));
    for (let n = 0; n < 10; n++) await p.keyboard.press('Enter');
    check(`${s.naam}: de 10 bolletjes staan in de rij ${v.rij}, er is niets meer te verdelen`, /Nog te verdelen: 0/.test(await tekstVan(p, '#lk-nog-te-verdelen')));
    check(`${s.naam}: de schermlezer hoort de stand van de verdeling`, /Nog te verdelen: 0\./.test(await tekstVan(p, '.b-lk-paneel p.sr-only[aria-live]')));
    await druk(p, `${s.naam}: Meet`, knopMet(/^Meet$/));
    const goed = v.rij === echt;
    check(`${s.naam}: de nabootsing zegt dat de voorspelling ${goed ? 'klopt' : 'niet klopt'} en het scherm zegt dat ook`, goed ? /Je voorspelling klopte grotendeels/.test(await fb(p)) : /Kijk naar de meters/.test(await fb(p)), await fb(p));
    // De lichtmeters tonen de bolletjes van de stof: gelijk aan de nabootsing.
    const meters = await p.locator('.b-lkm-balk').evaluateAll((l) => l.map((e) => e.getAttribute('aria-label') || ''));
    const verwacht = bolletjes(s);
    const gelezen = {};
    for (const r of ['terug', 'door', 'blijft']) gelezen[r] = Number((meters.map((t) => METER_LABEL[r].exec(t)).find(Boolean) || [])[1]);
    check(`${s.naam}: de lichtmeters tonen ${verwacht.terug}-${verwacht.door}-${verwacht.blijft} bolletjes (terug, door, blijft)`, gelezen.terug === verwacht.terug && gelezen.door === verwacht.door && gelezen.blijft === verwacht.blijft, JSON.stringify(gelezen));
    if (!goed) {
      check(`${s.naam}: de terugkoppeling noemt waar het meeste licht naartoe gaat`, /Bij zwart karton gaat het meeste licht naar "absorberen/.test(await fb(p)), await fb(p));
      await foto(p, '04-6de-03-stoffen-voorspelling-fout');
    }
    if (v.id === 'glas') await foto(p, '04-6de-03-stoffen-glas-gemeten');
  }
  const sessieMidden = await opslag(p);
  check("na de vierde voorspelling heeft de oefening '6-voorspel' vastgelegd (in sessionStorage onder één eigen sleutel)", /6-voorspel/.test(sessieMidden.sessie), sessieMidden.sessie.slice(0, 160));

  // Sorteren: alle zes de stoffen via de keuzelijsten, met het toetsenbord. Eerst aluminiumfolie fout (absorberen), nakijken, verbeteren.
  const kiesGedrag = async (s, gedrag) => {
    const label = `Wat doet ${s.naam.toLowerCase()} vooral?`;
    const a = await bereik(p, `keuzelijst ${s.naam}`, (i) => !!i && i.tag === 'select' && i.tekst === label);
    if (!a) return;
    let nu = GEDRAG_VOLGORDE.indexOf(a.waarde);
    const doel = GEDRAG_VOLGORDE.indexOf(gedrag);
    for (let g = 0; g < 4 && nu !== doel; g++) {
      await p.keyboard.press(nu < doel ? 'ArrowDown' : 'ArrowUp');
      nu = GEDRAG_VOLGORDE.indexOf((await actief(p)).waarde);
    }
    check(`${s.naam}: de keuzelijst staat met het toetsenbord op "${gedrag}"`, (await actief(p)).waarde === gedrag, (await actief(p)).waarde);
  };
  const eerstFout = 'alu';
  for (const [id, s] of Object.entries(STOF)) await kiesGedrag(s, id === eerstFout ? 'opslorpen' : s.juist);
  await foto(p, '04-6de-04-stoffen-gesorteerd');
  await druk(p, "'Nakijken' met aluminiumfolie fout", knopMet(/^Nakijken$/));
  check('Nakijken met aluminiumfolie op "absorberen": de eerste foute stof wordt genoemd, met de uitleg over glanzende stoffen', /Kijk aluminiumfolie nog eens na\./.test(await fb(p)) && /Glanzende stoffen absorberen/.test(await fb(p)) && /meter B/.test(await fb(p)), await fb(p));
  await foto(p, '04-6de-05-stoffen-nakijken-fout');
  await kiesGedrag(STOF.alu, 'terugkaatsen');
  await druk(p, "'Nakijken' na het verbeteren", knopMet(/^Nakijken$/));
  check('Nakijken na verbeteren: "Alles juist gesorteerd." met de uitleg over calqueerpapier', /Alles juist gesorteerd\./.test(await fb(p)) && /Calqueerpapier laat een deel door/.test(await fb(p)), await fb(p));
  await foto(p, '04-6de-06-stoffen-juist');

  // ── Onderzoek: welk gordijn houdt het meeste licht tegen?
  await druk(p, "'Terug naar de oefeningen'", knopMet(/^Terug naar de oefeningen/), 'Enter', { terug: true });
  check('terug op de keuze, met de focus op de kop; de tegel Stoffen staat op gedaan', (await h2(p)) === 'Kies een oefening' && (await p.locator('.b-lk-tegel', { hasText: 'Stoffen in de lichtstraal' }).innerText()).includes('gedaan'));
  await druk(p, 'tegel "Onderzoek: welk gordijn"', knopMet(/^Onderzoek: welk gordijn/));
  check('het onderzoek opent met de kop en de kijkdoos tekent', (await h2(p)).startsWith('Onderzoek: welk gordijn') && (await wachtOpDoos(p)));
  const fase = () => tekstVan(p, '.b-lkm-fase[aria-current=step]');
  check('de onderzoekscyclus staat op Verkennen', /^Verkennen/.test(await fase()), await fase());
  await foto(p, '04-6de-07-onderzoek-verkennen');
  await druk(p, "'Verder: onderzoek opzetten'", knopMet(/^Verder: onderzoek opzetten$/));
  check('fase Onderzoek opzetten, met de focus op de kop "Wat verander je?"', /^Onderzoek opzetten/.test(await fase()) && (await focusOp(p, () => /Wat verander je/.test(document.activeElement?.textContent || ''))), await fase());
  // Eerst fout: de afstand veranderen.
  await druk(p, 'verander: de afstand van de zaklamp', (i) => !!i && i.tag === 'button' && i.groep === 'lk-verander-kop' && /De afstand/.test(i.tekst), 'Space');
  await druk(p, "'Mijn plan nakijken' (verandert de afstand)", knopMet(/^Mijn plan nakijken$/));
  check('het plan verandert de afstand: "Wat wil je te weten komen?"', /Wat wil je te weten komen\?/.test(await fb(p)) && /^Onderzoek opzetten/.test(await fase()), await fb(p));
  // Dan fout: de stof veranderen, maar alleen de afstand gelijk houden.
  await druk(p, 'verander: de stof van het gordijn', (i) => !!i && i.tag === 'button' && i.groep === 'lk-verander-kop' && /De stof/.test(i.tekst), 'Space', { terug: true });
  check('de stof is gekozen (aria-pressed)', (await actief(p)).pressed === 'true');
  const vink = async (id, aan) => {
    const a = await bereik(p, `vinkje ${id}`, (i) => !!i && i.id === `lk-gelijk-${id}`);
    if (a && a.aangevinkt !== aan) await p.keyboard.press('Space');
    check(`vinkje "${id}" staat ${aan ? 'aan' : 'uit'}`, (await actief(p)).aangevinkt === aan);
  };
  await vink('afstand', true);
  await druk(p, "'Mijn plan nakijken' (alleen de afstand gelijk)", knopMet(/^Mijn plan nakijken$/));
  check('alleen de afstand gelijk: "Het is nog geen eerlijk onderzoek."', /Het is nog geen eerlijk onderzoek\./.test(await fb(p)) && /^Onderzoek opzetten/.test(await fase()), await fb(p));
  await foto(p, '04-6de-08-onderzoek-plan-fout');
  await vink('lamp', true);
  await druk(p, "'Mijn plan nakijken' (afstand en zaklamp gelijk)", knopMet(/^Mijn plan nakijken$/));
  check('afstand en zaklamp gelijk: "Een eerlijk onderzoek." en de cyclus staat op Onderzoek uitvoeren', /Een eerlijk onderzoek\./.test(await fb(p)) && /^Onderzoek uitvoeren/.test(await fase()), `${await fb(p)} / ${await fase()}`);
  check('de focus staat op de kop van de nieuwe fase', await focusOp(p, () => /Meten en herhalen/.test(document.activeElement?.textContent || '')));
  // De metingen: elk gordijn twee keer. 'Verder: concluderen' kan pas daarna.
  const verder = await actief(p);
  check("'Verder: concluderen' is uitgeschakeld zolang niet elk gordijn twee keer gemeten is", (await p.locator('button[data-verder]').isDisabled()) && !!verder);
  const meet = async (g) => druk(p, `meting ${g}`, (i) => !!i && i.tag === 'button' && new RegExp(`^(Meet|Herhaal) ${g === 'verduister' ? 'verduisteringsstof' : g}$`).test(i.tekst));
  for (const g of ['vitrage', 'katoen', 'verduister', 'vitrage', 'katoen', 'verduister']) await meet(g);
  const cellen = await p.locator('.b-lk-tabel tbody tr').evaluateAll((r) => r.map((x) => [...x.querySelectorAll('td')].slice(0, 2).map((c) => c.textContent.trim())));
  check(`de metingen staan in de tabel: vitrage ${GORDIJN_METING.vitrage}, katoen ${GORDIJN_METING.katoen}, verduisteringsstof ${GORDIJN_METING.verduister} (twee keer hetzelfde)`, JSON.stringify(cellen) === JSON.stringify([['70', '70'], ['32', '32'], ['2', '2']]), JSON.stringify(cellen));
  check('"Je kreeg twee keer hetzelfde: je proef is herhaalbaar."', /Je kreeg twee keer hetzelfde/.test(await tekstVan(p, '.b-lk-paneel')));
  check("na twee metingen per gordijn is 'Verder: concluderen' bruikbaar", !(await p.locator('button[data-verder]').isDisabled()));
  await foto(p, '04-6de-09-onderzoek-metingen');
  await druk(p, "'Verder: concluderen'", knopMet(/^Verder: concluderen$/));
  check('fase Concluderen, met de focus op de kop', /^Concluderen/.test(await fase()) && (await focusOp(p, () => /Welk gordijn houdt het meeste licht tegen/.test(document.activeElement?.textContent || ''))), await fase());
  await druk(p, 'conclusie: vitrage (fout)', (i) => !!i && i.tag === 'button' && i.groep === 'lk-conclusie-kop' && /^Vitrage$/.test(i.tekst));
  check('conclusie vitrage: "Kijk naar je metingen." en nog steeds Concluderen', /Kijk naar je metingen\./.test(await fb(p)) && /^Concluderen/.test(await fase()), await fb(p));
  await druk(p, 'conclusie: verduisteringsstof', (i) => !!i && i.tag === 'button' && i.groep === 'lk-conclusie-kop' && /^Verduisteringsstof$/.test(i.tekst));
  check('conclusie verduisteringsstof: "Juist besloten." en de fase Presenteren', /Juist besloten\./.test(await fb(p)) && /^Presenteren/.test(await fase()), `${await fb(p)} / ${await fase()}`);
  check('Presenteren toont de zin voor de klas en de vraag voor de nabespreking', /Verduisteringsstof houdt het meeste licht tegen/.test(await tekstVan(p, '.b-lk-paneel')) && /nabespreking/.test(await tekstVan(p, '.b-lk-paneel')));
  await foto(p, '04-6de-10-onderzoek-presenteren');

  // ── De check: vraag 1 juist, vraag 2 fout (aluminiumfolie), vraag 3 juist.
  await druk(p, "'Terug naar de oefeningen'", knopMet(/^Terug naar de oefeningen/), 'Enter', { terug: true });
  await druk(p, 'tegel "De check"', knopMet(/^De check/));
  check('de check opent met de focus op de kop "De check" en de zin "Je eerste antwoord telt."', (await h2(p)) === 'De check' && (await focusOp(p, () => document.activeElement?.tagName === 'H2')) && /Je eerste antwoord telt/.test(await tekstVan(p, '.b-lk-uitleg')));
  const checkPlan = [
    { naam: 'vraag 1: het laat licht door', rx: /^Het laat licht door/, juist: true },
    { naam: 'vraag 2: aluminiumfolie', rx: /^Aluminiumfolie/, juist: false },
    { naam: 'vraag 3: dezelfde zaklamp, allebei op 30 cm', rx: /^Twee gordijnen, dezelfde zaklamp, allebei op 30 cm/, juist: true },
  ];
  for (let v = 0; v < 3; v++) {
    const q = checkPlan[v];
    check(`vraag ${v + 1} van 3 staat in beeld`, new RegExp(`Vraag ${v + 1} van 3`).test(await tekstVan(p, '.b-lk-ronde')));
    await druk(p, q.naam, (i) => !!i && i.tag === 'button' && i.klasse.includes('b-lk-opt') && q.rx.test(i.tekst), v === 1 ? 'Space' : 'Enter');
    await wachtOp(p, () => document.querySelectorAll('.b-lk-les .b-lk-opt.b-lk-juist').length === 1, undefined, 4000);
    check(`${q.naam}: het scherm zegt dat het ${q.juist ? 'juist' : 'fout'} is`, ((await aantal(p, '.b-lk-opt.b-lk-fout')) === 0) === q.juist, await fb(p));
    const laatste = v === 2;
    const a = await actief(p);
    check(`${q.naam}: de focus staat na het antwoord op '${laatste ? 'Klaar' : 'Volgende vraag'}'`, !!a && a.tekst === (laatste ? 'Klaar' : 'Volgende vraag'), a?.tekst);
    if (v === 1) await foto(p, '04-6de-11-check-fout');
    await p.keyboard.press('Enter');
    if (!laatste) check(`vraag ${v + 2}: de focus gaat naar de vraag`, await focusOp(p, () => document.activeElement?.id === 'lk-check-vraag'));
  }

  // ── Wat ik al kan.
  check("'Wat ik al kan' opent met de focus op de kop", (await h2(p)) === 'Wat ik al kan' && (await focusOp(p, () => document.activeElement?.tagName === 'H2' && /Wat ik al kan/.test(document.activeElement.textContent || ''))));
  const rijen = await p.locator('.b-lk-kan-rij').evaluateAll((l) => l.map((r) => ({ doel: r.getAttribute('data-doel'), status: r.getAttribute('data-status'), kind: r.querySelector('.b-lk-kan-doel')?.textContent?.trim(), woord: r.querySelector('.b-lk-st')?.textContent?.trim() })));
  // Ook het 6de ziet kindwoorden; de stand zelf staat in data-status.
  const KINDWOORD = { 'toont-het': 'ik kan het', 'nog-wankel': 'ik ben er bijna', 'nog-niet': 'ik oefen nog', 'nog-geen-bewijs': 'dat komt nog' };
  console.log(`  (wat ik al kan: ${rijen.map((r) => `${r.doel}: ${r.woord}`).join('; ')})`);
  check('per doel een woord: drie doelen (92833, 92836, 92849), elk met een van de vier woorden en een zin in kindertaal', rijen.map((r) => r.doel).join(',') === '92833,92836,92849' && rijen.every((r) => r.woord && KINDWOORD[r.status] === r.woord && (r.kind || '').length > 10), JSON.stringify(rijen));
  check('na de hele les heeft elk doel bewijs (geen "nog-geen-bewijs")', rijen.length === 3 && rijen.every((r) => r.status && r.status !== 'nog-geen-bewijs'), JSON.stringify(rijen.map((r) => r.status)));
  check('de vorm van elk woord staat in css (b-lk-st-<vorm>)', (await aantal(p, '.b-lk-kan-rij .b-lk-st[class*="b-lk-st-"]')) === 3);
  await foto(p, '04-6de-12-wat-ik-al-kan');

  // ── Opslag: localStorage byte-gelijk, sessionStorage onder één eigen sleutel. Herladen kost niets.
  const na = await opslag(p);
  kop('4b. Opslag na de volledige les van het 6de');
  check('na de volledige les is localStorage byte-gelijk aan ervoor', na.lokaal === voor.lokaal, `${voor.lokaal.slice(0, 60)} -> ${na.lokaal.slice(0, 60)}`);
  const sleutels = JSON.parse(na.sessie).map(([s]) => s);
  check('de sessionStorage heeft precies één sleutel: wf.basis.lichtkamer.les.v1.einde-6de', sleutels.length === 1 && sleutels[0] === 'wf.basis.lichtkamer.les.v1.einde-6de', sleutels.join(', '));
  check('de sessionStorage bevat geen namen of vrije tekst, alleen bewijs-id\'s', !/naam|name|@/i.test(na.sessie) && /6-stoffen/.test(na.sessie) && /6-cyclus/.test(na.sessie), na.sessie.slice(0, 200));
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForSelector('.b-lk-les h2');
  const rijenNa = await p.locator('.b-lk-kan-rij').evaluateAll((l) => l.map((r) => r.getAttribute('data-status')));
  check('na herladen staat het bewijs er nog (uit sessionStorage): de keuze toont "Wat ik al kan" zonder "nog geen bewijs"', rijenNa.length === 3 && rijenNa.every((w) => w && w !== 'nog-geen-bewijs'), JSON.stringify(rijenNa));
  check('na herladen staan de drie tegels op "gedaan"', (await aantal(p, '.b-lk-gedaan')) === 3);
  const naHerlaad = await opslag(p);
  check('na herladen is localStorage nog steeds gelijk en de sleutel nog dezelfde', naHerlaad.lokaal === voor.lokaal && JSON.parse(naHerlaad.sessie).length === 1);
  await ctx.close();
}

// ───────────────────────────────────────── 5. het bord ─────────────────────────────────────────

async function bordK(browser) {
  kop('5. Het bord van het poppenhuis (kleuter)');
  const ctx = await maakCtx(browser, 1600, 900);
  const p = await pagina(ctx, '5-bord-kleuter');
  await p.goto(adres('bord', K), { waitUntil: 'networkidle' });
  await p.waitForSelector('.b-lk-les h2');
  await wachtOpDoos(p);
  const voor = await opslag(p);
  check('het bord zet html[data-bord]', await heeftData(p, 'data-bord'));
  check('het bord opent op de eerste oefening "Wie maakt licht?"', (await h2(p)) === 'Wie maakt licht?');
  const naamLeeg = async (naam) => {
    const inv = await p.evaluate(() => [...document.querySelectorAll('input, textarea, select')].map((e) => ({ id: e.id, naam: e.getAttribute('name') || '', label: (document.querySelector(`label[for="${e.id}"]`)?.textContent || e.getAttribute('aria-label') || '').trim() })));
    check(`bord ${naam}: geen invoerveld (dus ook geen naamveld)`, inv.length === 0, JSON.stringify(inv));
    const knoppen = await p.locator('button').evaluateAll((l) => l.map((b) => (b.textContent || '').trim()));
    check(`bord ${naam}: geen opslagknop (opslaan, bewaren, naam) en geen "Opnieuw (ander kind)"`, knoppen.every((t) => !/opslaan|bewaar|bewaren|mijn naam|naam|Opnieuw \(ander kind\)/i.test(t)), knoppen.filter((t) => /opslaan|bewaar|naam|Opnieuw/i.test(t)).join(', '));
  };
  await naamLeeg('Wie maakt licht?');
  await foto(p, '05-bord-kleuter-01-bronnen');
  check('bord Wie maakt licht?: geen kaart voor de leerkracht', (await aantal(p, '.b-lkm-kaart')) === 0 && !/Voor de leerkracht/.test(await p.locator('main').innerText()));
  check('bord: geen klasvraag-knop (die heeft het prototype bij de kleuters niet)', (await aantal(p, 'button:has-text("Klasvraag")')) === 0);

  // PageDown en PageUp, ook met de focus op een knop; na de laatste komt de eerste.
  const volgorde = ['Wie maakt licht?', 'Breng licht bij de beer', 'Grote en kleine schaduw'];
  const wisselVan = async (toets, verwacht, naam, knopRx) => {
    const a = await tabTot(p, knopMet(knopRx));
    await p.keyboard.press(toets);
    const ok = await wachtOp(p, (t) => (document.querySelector('.b-lk-les h2')?.textContent || '').trim() === t, verwacht, 4000);
    check(`${toets} met de focus op een ${a?.tag ?? '?'}-knop (${a?.tekst ?? '?'}): ${naam}`, ok && !!a, await h2(p));
  };
  await wisselVan('PageDown', volgorde[1], 'naar Breng licht bij de beer', /^(De lamp|Van voor)/);
  await naamLeeg('Breng licht bij de beer');
  // Het bord kan de oefening ook spelen: draai tot de tweede treffer; de kaart voor de leerkracht verschijnt hier nooit.
  const e1 = await draaiTot(p, /Het licht is bij de beer!/);
  check(`op het bord raakt de spiegel de beer (${e1} draaien)`, e1 >= 0, await fb(p));
  check('op het bord verhuist de beer vanzelf', await wachtOp(p, () => /De beer is verhuisd\./.test(document.querySelector('.b-lk-les .b-lk-fb')?.textContent || ''), undefined, 9000));
  const e2 = await draaiTot(p, /Weer gelukt!/);
  check(`op het bord lukt het ook een tweede keer (${e2} draaien)`, e2 >= 0, await fb(p));
  check('na de tweede treffer staat de kaart "Voor de leerkracht" NIET op het bord (geen kring-knop, geen tekst)', (await aantal(p, '.b-lkm-kaart')) === 0 && (await aantal(p, 'button:has-text("Het kind zei het")')) === 0 && !/Voor de leerkracht/.test(await p.locator('main').innerText()));
  await foto(p, '05-bord-kleuter-02-beer-geen-kaart');
  await wisselVan('PageDown', volgorde[2], 'naar Grote en kleine schaduw', /^(Draai links|Van voor)/);
  await naamLeeg('Grote en kleine schaduw');
  await foto(p, '05-bord-kleuter-03-schaduw');
  await wisselVan('PageDown', volgorde[0], 'rond naar Wie maakt licht? (na de laatste komt de eerste)', /^(Dichterbij|Van voor)/);
  await wisselVan('PageUp', volgorde[2], 'rond terug naar Grote en kleine schaduw', /^(De lamp|Van voor)/);
  await wisselVan('PageUp', volgorde[1], 'naar Breng licht bij de beer', /^(Dichterbij|Van voor)/);
  // Spatie doet niets bijzonders: er is geen uitkomst om te tonen.
  await p.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  const hVoor = await h2(p);
  await p.keyboard.press('Space');
  await sleep(200);
  check('spatie zonder gefocuste knop verandert niets aan het bord van de kleuters (geen uitkomst om te tonen)', (await h2(p)) === hVoor && (await aantal(p, '.b-lk-opt.b-lk-juist')) === 0);
  const na = await opslag(p);
  check('na de bordproef is localStorage byte-gelijk aan ervoor', na.lokaal === voor.lokaal, `${voor.lokaal.slice(0, 60)} -> ${na.lokaal.slice(0, 60)}`);
  check('het bord schrijft niets in sessionStorage', na.sessie === '[]' && voor.sessie === '[]', `${voor.sessie} -> ${na.sessie}`);
  await p.getByRole('link', { name: /Terug naar de lespagina/ }).click();
  await p.waitForSelector('.b-lkp');
  check("'Terug naar de lespagina' brengt je op de lespagina en haalt html[data-bord] weg", !(await heeftData(p, 'data-bord')) && p.url().endsWith(`#/basis/pakket/lichtkamer/${K.slug}`), p.url());
  await openVers(p, adres('bord', K));
  await p.waitForSelector('.b-lk-les h2');
  check('opnieuw op het bord: data-bord staat er weer', await heeftData(p, 'data-bord'));
  await p.evaluate(() => { location.hash = '#/basis'; });
  await p.waitForSelector('.b-tegel');
  check('weg van het bord (naar #/basis): data-bord is weg', !(await heeftData(p, 'data-bord')));
  await p.close();
  await ctx.close();
}

async function bordZ(browser) {
  kop('5b. Het bord van het lichtlabo (6de), 1366 x 768');
  const ctx = await maakCtx(browser, 1366, 768);
  const p = await pagina(ctx, '5-bord-6de');
  await p.goto(adres('bord', Z), { waitUntil: 'networkidle' });
  await p.waitForSelector('.b-lk-les h2');
  await wachtOpDoos(p);
  const voor = await opslag(p);
  check('het bord zet html[data-bord]', await heeftData(p, 'data-bord'));
  check('het bord opent op de eerste oefening "Stoffen in de lichtstraal"', (await h2(p)) === 'Stoffen in de lichtstraal');
  const inv = await p.evaluate(() => [...document.querySelectorAll('input, textarea')].map((e) => e.id));
  const knoppen = await p.locator('button').evaluateAll((l) => l.map((b) => (b.textContent || '').trim()));
  check('bord: geen naamveld en geen tekstveld', inv.length === 0, inv.join(','));
  check('bord: geen opslagknop (opslaan, bewaren, naam)', knoppen.every((t) => !/opslaan|bewaar|bewaren|mijn naam|naam/i.test(t)), knoppen.filter((t) => /opslaan|bewaar|naam/i.test(t)).join(', '));
  await foto(p, '05-bord-6de-01-stoffen');

  // De klasvraag: opent met het toetsenbord, vangt de focus, is volledig in beeld, Escape sluit en geeft de focus terug.
  await druk(p, "'Klasvraag'", knopMet(/^Klasvraag$/));
  check('de klasvraag opent als dialoog (role=dialog, aria-modal)', await wachtOp(p, () => document.querySelector('[role=dialog][aria-modal=true]') !== null, undefined, 4000));
  check('de klasvraag stelt de vraag "Wat doet deze stof vooral met het licht?"', /Wat doet deze stof vooral met het licht\?/.test(await tekstVan(p, '[role=dialog] h2')));
  const keuzes = await p.locator('[role=dialog] .b-lk-keuze').allTextContents();
  check('drie keuzes, met nummer en woord (1. Doorlaten, 2. Reflecteren, 3. Absorberen)', keuzes.length === 3 && /^1\. Doorlaten/.test(keuzes[0]) && /^2\. Reflecteren/.test(keuzes[1]) && /^3\. Absorberen/.test(keuzes[2]), JSON.stringify(keuzes));
  check('de focus staat in de dialoog', (await actief(p))?.indialoog === true);
  const inBeeld = await wachtOp(p, () => {
    const r = document.querySelector('[role=dialog]')?.getBoundingClientRect();
    return !!r && r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight + 1 && r.right <= window.innerWidth + 1;
  }, undefined, 4000);
  const rect = await p.evaluate(() => { const r = document.querySelector('[role=dialog]')?.getBoundingClientRect(); return r ? `${Math.round(r.top)}-${Math.round(r.bottom)} van ${window.innerHeight}` : 'geen'; });
  check(`de klasvraag staat volledig in beeld op 1366 x 768 (${rect})`, inBeeld, rect);
  let binnen = true;
  for (let i = 0; i < 9; i++) {
    await p.keyboard.press('Tab');
    binnen = binnen && (await actief(p))?.indialoog === true;
  }
  check('de focus blijft in de dialoog bij Tab (focusval, 9 keer)', binnen);
  binnen = true;
  for (let i = 0; i < 5; i++) {
    await p.keyboard.press('Shift+Tab');
    binnen = binnen && (await actief(p))?.indialoog === true;
  }
  check('de focus blijft in de dialoog bij Shift+Tab (5 keer)', binnen);
  await foto(p, '05-bord-6de-02-klasvraag');
  await p.keyboard.press('Escape');
  check('Escape sluit de klasvraag', await wachtOp(p, () => document.querySelector('[role=dialog]') === null, undefined, 4000));
  const terug = await actief(p);
  check("na Escape staat de focus weer op 'Klasvraag'", !!terug && terug.tag === 'button' && /^Klasvraag$/.test(terug.tekst), JSON.stringify(terug?.tekst));

  // De uitkomst in de klasvraag, per stof: glas = doorlaten, zwart karton = absorberen. De dialoog sluit daarna vanzelf (±4,5 s).
  const uitkomstVoor = async (stofNaam, juistRx) => {
    await druk(p, `stof ${stofNaam}`, (i) => !!i && i.tag === 'button' && i.tekst === stofNaam && i.groep === 'lk-stof-kop', 'Enter', { terug: true });
    await druk(p, "'Klasvraag'", knopMet(/^Klasvraag$/));
    await wachtOp(p, () => document.querySelector('[role=dialog]') !== null, undefined, 4000);
    await druk(p, "'Toon de uitkomst'", knopMet(/^Toon de uitkomst$/));
    const juist = await wachtOp(p, () => document.querySelectorAll('[role=dialog] .b-lk-keuze.b-lk-juist').length === 1, undefined, 4000);
    const tekst = await tekstVan(p, '[role=dialog] .b-lk-keuze.b-lk-juist');
    check(`klasvraag bij ${stofNaam}: de uitkomst markeert het juiste antwoord`, juist && juistRx.test(tekst), tekst);
    check(`klasvraag bij ${stofNaam}: de uitkomst toont ook de lichtmeters in het paneel`, (await aantal(p, '.b-lkm-meters')) === 1);
    if (stofNaam === 'Glas') await foto(p, '05-bord-6de-03-klasvraag-uitkomst');
    const t0 = Date.now();
    const sluit = await wachtOp(p, () => document.querySelector('[role=dialog]') === null, undefined, 9000);
    check(`klasvraag bij ${stofNaam}: sluit vanzelf na de uitkomst (${Date.now() - t0} ms)`, sluit);
    const a = await actief(p);
    check(`klasvraag bij ${stofNaam}: na het sluiten staat de focus weer op 'Klasvraag'`, !!a && /^Klasvraag$/.test(a.tekst), JSON.stringify(a?.tekst));
  };
  await uitkomstVoor('Glas', /Doorlaten/);
  await uitkomstVoor('Zwart karton', /Absorberen/);

  // Spatie toont de uitkomst als geen knop de focus heeft; met de focus op een knop doet de knop zijn werk.
  await druk(p, 'stof Wit karton', (i) => !!i && i.tag === 'button' && i.tekst === 'Wit karton' && i.groep === 'lk-stof-kop', 'Enter', { terug: true });
  check('Wit karton: de lichtmeters staan er nog niet (niet gemeten)', (await aantal(p, '.b-lkm-meters')) === 0);
  const zicht = await tabTot(p, knopMet(/^Van voor$/));
  await p.keyboard.press('Space');
  await sleep(250);
  check('spatie met de focus op een knop (Van voor) toont de uitkomst niet', !!zicht && (await aantal(p, '.b-lkm-meters')) === 0);
  await p.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  check('vóór de spatie heeft niets de focus', (await actief(p)) === null);
  await p.keyboard.press('Space');
  check('spatie zonder gefocuste knop toont de uitkomst van de stof in de houder (de lichtmeters)', await wachtOp(p, () => document.querySelectorAll('.b-lkm-meters').length === 1, undefined, 4000));
  await foto(p, '05-bord-6de-04-spatie');

  // PageDown en PageUp, ook met de focus op een knop; rond.
  const volgorde = ['Stoffen in de lichtstraal', 'Onderzoek: welk gordijn houdt het meeste licht tegen?'];
  const wisselVan = async (toets, verwacht, naam, knopRx) => {
    const a = await tabTot(p, knopMet(knopRx));
    await p.keyboard.press(toets);
    const ok = await wachtOp(p, (t) => (document.querySelector('.b-lk-les h2:not(#lk-vraag-titel)')?.textContent || '').trim() === t, verwacht, 4000);
    check(`${toets} met de focus op een ${a?.tag ?? '?'}-knop (${a?.tekst ?? '?'}): ${naam}`, ok && !!a, await h2(p));
  };
  await wisselVan('PageDown', volgorde[1], 'naar het onderzoek', /^Klasvraag$/);
  check('bij het onderzoek staat geen klasvraag-knop (die hoort er niet)', (await aantal(p, 'button:has-text("Klasvraag")')) === 0);
  check('bij het onderzoek staat geen invoerveld of naamveld', (await p.locator('input[type=text], input:not([type]), textarea').count()) === 0);
  await foto(p, '05-bord-6de-05-onderzoek');
  await wisselVan('PageDown', volgorde[0], 'rond naar Stoffen in de lichtstraal', /^(Van voor|Verder: onderzoek opzetten)$/);
  await wisselVan('PageUp', volgorde[1], 'rond terug naar het onderzoek', /^(Klasvraag|Meet)$/);
  await wisselVan('PageUp', volgorde[0], 'naar Stoffen in de lichtstraal', /^(Van voor|Verder: onderzoek opzetten)$/);

  const na = await opslag(p);
  check('na de bordproef is localStorage byte-gelijk aan ervoor', na.lokaal === voor.lokaal, `${voor.lokaal.slice(0, 60)} -> ${na.lokaal.slice(0, 60)}`);
  check('het bord schrijft niets in sessionStorage', na.sessie === '[]' && voor.sessie === '[]', `${voor.sessie} -> ${na.sessie}`);
  await p.getByRole('link', { name: /Terug naar de lespagina/ }).click();
  await p.waitForSelector('.b-lkp');
  check("'Terug naar de lespagina' brengt je op de lespagina en haalt html[data-bord] weg", !(await heeftData(p, 'data-bord')) && p.url().endsWith(`#/basis/pakket/lichtkamer/${Z.slug}`), p.url());
  await p.evaluate(() => { location.hash = '#/basis/bord/lichtkamer/einde-6de'; });
  await p.waitForSelector('.b-lk-les h2');
  check('opnieuw op het bord: data-bord staat er weer', await heeftData(p, 'data-bord'));
  await p.evaluate(() => { location.hash = '#/basis'; });
  await p.waitForSelector('.b-tegel');
  check('weg van het bord (naar #/basis): data-bord is weg', !(await heeftData(p, 'data-bord')));
  await p.close();
  await ctx.close();
}

// ───────────────────────────────────────── 6. pijltjes op de kijkdoos (Z12) ─────────────────────────────────────────

async function pijltjes(browser) {
  kop('6. Pijltjes op de kijkdoos (Z12) en een tik in de kijkdoos');
  const ctx = await maakCtx(browser, 1000, 520);
  const p = await pagina(ctx, '6-pijltjes');
  const scrollY = () => p.evaluate(() => Math.round(window.scrollY));
  const canvasFocus = async (naam) => {
    const a = await bereik(p, naam, (i) => !!i && i.tag === 'canvas');
    return a;
  };

  // Breng licht bij de beer: links en rechts draaien de spiegel.
  await p.goto(adres('oefen', K, '?scherm=licht-bij-de-beer'), { waitUntil: 'networkidle' });
  await p.waitForSelector('.b-lk-les h2');
  check('de kijkdoos van de beer tekent', await wachtOpDoos(p));
  const label = await p.evaluate(() => document.querySelector('.b-lk-kijk canvas')?.getAttribute('aria-label') || '');
  check('het aria-label van het canvas belooft pijltje links en rechts', /Pijltje links en rechts draaien de spiegel/.test(label), label);
  await canvasFocus('de kijkdoos (canvas) bij de beer');
  await p.evaluate(() => window.scrollTo(0, 40));
  const y0 = await scrollY();
  const hoek = async () => /De spiegel staat op (-?\d+) graden/.exec(await beschrijving(p))?.[1];
  const h0 = await hoek();
  await p.keyboard.press('ArrowLeft');
  const h1 = await wachtOp(p, (v) => /De spiegel staat op (-?\d+) graden/.exec(document.querySelector('.b-lk-les > p.sr-only[aria-live]')?.textContent || '')?.[1] !== v, h0, 4000) ? await hoek() : h0;
  check(`pijl links draait de spiegel naar links (${h0} -> ${h1} graden)`, h0 === '30' ? h1 === '45' : Number(h1) === Number(h0) + 15 || (h0 === '-15' && h1 === '15'), `${h0} -> ${h1}`);
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  const h3 = await wachtOp(p, (v) => /De spiegel staat op (-?\d+) graden/.exec(document.querySelector('.b-lk-les > p.sr-only[aria-live]')?.textContent || '')?.[1] === v, '15', 4000) ? await hoek() : await hoek();
  check(`pijl rechts, twee keer, draait de spiegel naar rechts (45 -> 30 -> ${h3} graden)`, h3 === '15', `${h3}`);
  check('de focus blijft op het canvas bij pijltjes', (await actief(p))?.tag === 'canvas');
  check(`de pagina scrolt niet bij pijltjes op de kijkdoos (scrollY ${y0} -> ${await scrollY()})`, (await scrollY()) === y0);
  await foto(p, '06-pijltjes-beer');

  // Pijltjes dwars door een treffer heen: de lesmachine beslist. Zoek met knoppen de treffer, probeer dan te draaien.
  // In de prikkelarme stand verhuist de beer niet vanzelf: de spiegel blijft zo lang staan als nodig om te kijken.
  await p.getByRole('button', { name: 'Prikkelarm' }).click();
  const t = await draaiTot(p, /Het licht is bij de beer!/);
  check(`met knoppen vind je de treffer (${t} draaien); de lesmachine kent de hoek`, t >= 0);
  // De beschrijving voor de schermlezer komt een beeld na de terugkoppeling: wacht tot ze de treffer noemt.
  check('de beschrijving voor de schermlezer zegt "Het licht valt op de beer"', await wachtOp(p, () => /Het licht valt op de beer/.test(document.querySelector('.b-lk-les > p.sr-only[aria-live]')?.textContent || ''), undefined, 4000), await beschrijving(p));
  const hTreffer = await hoek();
  await canvasFocus('de kijkdoos (canvas) tijdens het wachten op de verhuis');
  await p.keyboard.press('ArrowLeft');
  await sleep(350);
  check('tijdens het wachten op de verhuis draait een pijltje de spiegel niet weg van de beer (de lesmachine weigert, Z12)', (await hoek()) === hTreffer && /Het licht is bij de beer!/.test(await fb(p)), `${hTreffer} -> ${await hoek()}; ${await fb(p)}`);
  check("in de prikkelarme stand staat 'Verder: de beer verhuist' in beeld en verhuist de beer niet vanzelf", (await aantal(p, 'button:has-text("Verder: de beer verhuist")')) === 1 && /Druk op Verder/.test(await fb(p)), await fb(p));
  await p.getByRole('button', { name: 'Verder: de beer verhuist' }).click();
  check("een tik op 'Verder: de beer verhuist' verhuist de beer", /De beer is verhuisd\./.test(await fb(p)) && (await aantal(p, 'button:has-text("Verder: de beer verhuist")')) === 0, await fb(p));

  // Grote en kleine schaduw: omhoog zet de zaklamp dichterbij.
  await openVers(p, adres('oefen', K, '?scherm=grote-en-kleine-schaduw'));
  await p.waitForSelector('.b-lk-les h2');
  check('de kijkdoos van de schaduw tekent', await wachtOpDoos(p));
  const label2 = await p.evaluate(() => document.querySelector('.b-lk-kijk canvas')?.getAttribute('aria-label') || '');
  check('het aria-label van het canvas belooft pijltje omhoog (dichterbij) en omlaag (verder weg)', /Pijltje omhoog zet de zaklamp dichterbij, pijltje omlaag verder weg/.test(label2), label2);
  await canvasFocus('de kijkdoos (canvas) bij de schaduw');
  await p.evaluate(() => window.scrollTo(0, 40));
  const y1 = await scrollY();
  const d0 = await beschrijving(p);
  await p.keyboard.press('ArrowUp');
  const d1 = await wachtOp(p, (v) => (document.querySelector('.b-lk-les > p.sr-only[aria-live]')?.textContent || '') !== v, d0, 4000) ? await beschrijving(p) : d0;
  check('pijl omhoog zet de zaklamp dichterbij: de beschrijving van de schaduw verandert', d1 !== d0, `${d0} -> ${d1}`);
  let grootGeworden = /Wat een grote schaduw!/.test(await fb(p));
  for (let i = 0; i < 8 && !grootGeworden; i++) {
    await p.keyboard.press('ArrowUp');
    grootGeworden = /Wat een grote schaduw!/.test(await fb(p));
  }
  check('met pijl omhoog wordt de schaduw groot: "Wat een grote schaduw!"', grootGeworden, await fb(p));
  let kleinGeworden = false;
  for (let i = 0; i < 14 && !kleinGeworden; i++) {
    await p.keyboard.press('ArrowDown');
    kleinGeworden = /Nu is de schaduw klein\./.test(await fb(p));
  }
  check('met pijl omlaag wordt de schaduw weer klein: "Nu is de schaduw klein."', kleinGeworden, await fb(p));
  check(`de pagina scrolt niet bij pijltjes op de kijkdoos (scrollY ${y1} -> ${await scrollY()})`, (await scrollY()) === y1);
  await foto(p, '06-pijltjes-schaduw');

  // Een tik in de kijkdoos doet hetzelfde als een tik op de knop (Wie maakt licht?): zoek met een raster van tikken een voorwerp.
  await openVers(p, adres('oefen', K, '?scherm=wie-maakt-licht'));
  await p.waitForSelector('.b-lk-les h2');
  check('de kijkdoos van Wie maakt licht? tekent', await wachtOpDoos(p));
  await p.evaluate(() => window.scrollTo(0, 0));
  const doos = await p.locator('.b-lk-kijk canvas').boundingBox();
  let geraakt = null;
  if (doos) {
    zoek: for (const fy of [0.55, 0.65, 0.45, 0.75, 0.35, 0.85, 0.25]) {
      for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85, 0.4, 0.6, 0.22, 0.78, 0.08, 0.92]) {
        await p.mouse.click(doos.x + doos.width * fx, doos.y + doos.height * fy);
        if ((await aantal(p, '.b-lk-les .b-lk-fb')) > 0) {
          geraakt = `${fx},${fy}`;
          break zoek;
        }
      }
    }
  }
  check('een tik in de kijkdoos raakt een voorwerp: er komt een terugkoppeling (zoals een tik op de knop)', geraakt !== null, 'geen enkele tik van het raster raakte een voorwerp');
  if (geraakt) console.log(`  (de eerste raak: ${geraakt}: "${(await fb(p)).slice(0, 70)}")`);
  await foto(p, '06-tik-in-de-kijkdoos');
  await p.close();
  await ctx.close();
}

// ───────────────────────────────────────── 7. een toestel zonder WebGL ─────────────────────────────────────────

const GEEN_GL_INIT = `(() => {
  const oud = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...r) {
    if (/webgl/.test(String(t))) return null;
    return oud.call(this, t, ...r);
  };
})();`;
const GROTE_BESTANDEN = /\/(three|three-spiegel|three-gloed|kijkdoos3d|poppenhuis|labo)-[^/]*\.js/;

async function zonderWebGL(browser) {
  kop('7. Zonder WebGL: melding in gewone taal, three niet opgehaald, check en "Wat ik al kan" werken');
  const ctx = await maakCtx(browser, 1280, 900, { init: GEEN_GL_INIT });
  const p = await pagina(ctx, '7-geen-webgl');
  for (const [m, lijst, materiaal] of [
    [K, [['wie-maakt-licht', 'Wie maakt licht?'], ['licht-bij-de-beer', 'Breng licht bij de beer'], ['grote-en-kleine-schaduw', 'Grote en kleine schaduw']], /echte zaklamp, een spiegel en een knuffelbeer/],
    [Z, [['stoffen-in-de-lichtstraal', 'Stoffen in de lichtstraal'], ['onderzoek-gordijn', 'Onderzoek: welk gordijn']], /echte stoffen, een zaklamp en een stuk gordijnstof/],
  ]) {
    for (const [param, titel] of lijst) {
      await openVers(p, adres('oefen', m, `?scherm=${param}`));
      await p.waitForSelector('.b-lk-les h2');
      check(`${m.naam}: het scherm opent echt op ${titel}`, (await h2(p)).startsWith(titel), await h2(p));
      const melding = await wachtOp(p, () => !!document.querySelector('.b-lk-melding'), undefined, 6000);
      const tekst = await tekstVan(p, '.b-lk-melding');
      check(`${m.naam} ${titel}: zonder WebGL staat er een melding in de kijkdoos`, melding && tekst.length > 20, tekst);
      check(`${m.naam} ${titel}: de melding noemt WebGL niet en is gewone taal (juf of meester)`, !/webgl|context|renderer|three/i.test(tekst) && /juf of meester/.test(tekst), tekst);
      check(`${m.naam} ${titel}: de oefening zegt dat de kijkdoos nodig is en wijst naar de check`, /kijkdoos nodig/.test(await fb(p)) && (await aantal(p, '.b-lk-paneel button:has-text("Naar de check")')) === 1, await fb(p));
      check(`${m.naam} ${titel}: er staat geen canvas en geen paneel met dode knoppen (Meer, Meet, Draai, Dichterbij)`, (await aantal(p, 'canvas')) === 0 && (await aantal(p, '.b-lkm-voorwerp, .b-lkm-meters, button:has-text("Draai links"), button:has-text("Dichterbij"), button:has-text("Meet")')) === 0);
      check(`${m.naam} ${titel}: zonder kijkdoos staan er geen dode knoppen (Van voor, Schuin) onder het lege vak`, (await aantal(p, '.b-lk-balk button')) === 0, `${await aantal(p, '.b-lk-balk button')} knoppen doen niets`);
      check(`${m.naam} ${titel}: de uitleg noemt het echte materiaal als plan B`, materiaal.test(await tekstVan(p, '.b-lk-paneel')) || materiaal.test(await tekstVan(p, '.b-lk-les')), await tekstVan(p, '.b-lk-paneel'));
    }
    await foto(p, `07-${m.naam}-geen-webgl-oefening`);
    // Het bord zonder WebGL: de melding met het echte materiaal.
    await openVers(p, adres('bord', m, `?scherm=${m === K ? 'wie-maakt-licht' : 'stoffen-in-de-lichtstraal'}`));
    await p.waitForSelector('.b-lk-les h2');
    await wachtOp(p, () => !!document.querySelector('.b-lk-melding'), undefined, 6000);
    check(`${m.naam} bord zonder WebGL: de melding en het echte materiaal als plan B, zonder knoppen die doen alsof`, materiaal.test(await tekstVan(p, '.b-lk-les')) && (await aantal(p, '.b-lk-balk button')) === 0);
    await foto(p, `07-${m.naam}-geen-webgl-bord`);
    // Van de melding naar de check, en door de check heen (met de muis: het toetsenbord is al bewezen in 4).
    await openVers(p, adres('oefen', m, `?scherm=${m === K ? 'wie-maakt-licht' : 'stoffen-in-de-lichtstraal'}`));
    await p.waitForSelector('.b-lk-melding');
    await p.getByRole('button', { name: 'Naar de check' }).click();
    await p.waitForSelector('.b-lk-check');
    check(`${m.naam}: 'Naar de check' opent de check`, (await h2(p)) === 'De check');
    const antwoorden = m === K ? [/^De kaars/, /^Rechts/, /^Met een spiegel/] : [/^Het laat licht door/, /^Zwart karton/, /^Twee gordijnen, dezelfde zaklamp, allebei op 30 cm/];
    for (let v = 0; v < 3; v++) {
      await p.locator('.b-lk-opt', { hasText: antwoorden[v] }).click();
      await p.getByRole('button', { name: /^(Volgende vraag|Klaar)$/ }).click();
    }
    await p.waitForSelector('.b-lk-kan');
    const rijen = await p.locator('.b-lk-kan-rij').evaluateAll((l) => l.map((r) => [r.getAttribute('data-doel'), r.getAttribute('data-status'), r.querySelector('.b-lk-st')?.textContent?.trim()]));
    // De check dekt niet elk doel: de andere doelen krijgen hun bewijs uit de oefeningen, en die hebben de kijkdoos nodig.
    const metBewijs = m === K ? ['92730', '92734'] : ['92833', '92849'];
    const zonder = m === K ? ['92729', '92735'] : ['92836'];
    // De stand komt uit data-status: het woord op het scherm verschilt per moment (de kleuters zien kindwoorden).
    const woord = (d) => rijen.find((r) => r[0] === d)?.[1];
    check(`${m.naam}: zonder WebGL werkt de check tot en met 'Wat ik al kan': ${rijen.length} doelen, die van de check hebben bewijs`, rijen.length === m.doelen && metBewijs.every((d) => woord(d) && woord(d) !== 'nog-geen-bewijs'), JSON.stringify(rijen));
    console.log(`  (${m.naam} zonder WebGL: ${rijen.map((r) => `${r[0]}: ${r[2]}`).join('; ')}; zonder kijkdoos blijven ${zonder.join(', ')} op "nog geen bewijs": hun bewijs komt uit de oefeningen)`);
    check(`${m.naam}: de doelen zonder check-bewijs staan terecht op 'nog geen bewijs'`, zonder.every((d) => woord(d) === 'nog-geen-bewijs'), JSON.stringify(rijen));
    await foto(p, `07-${m.naam}-geen-webgl-wat-ik-al-kan`);
    check(`${m.naam}: zonder WebGL staat er een knop om terug te gaan naar de oefeningen`, (await aantal(p, 'button:has-text("Kies een oefening")')) === 1);
  }
  check('zonder WebGL zijn three, kijkdoos3d, poppenhuis en labo nooit opgehaald (kleuter, 6de, lespagina niet meegeteld)', !p.__fetches.some((u) => GROTE_BESTANDEN.test(u)), p.__fetches.filter((u) => GROTE_BESTANDEN.test(u)).join(', '));
  await p.close();
  await ctx.close();
}

// ───────────────────────────────────────── 8. een decor dat niet laadt ─────────────────────────────────────────

const LEK_INIT = `(() => {
  const oud = HTMLCanvasElement.prototype.getContext;
  window.__gl = [];
  HTMLCanvasElement.prototype.getContext = function (t, ...r) {
    const c = oud.call(this, t, ...r);
    if (c && /webgl/.test(String(t)) && !window.__gl.some((x) => x === c)) window.__gl.push(c);
    return c;
  };
  const tellers = { window: new Set(), document: new Set() };
  const ids = new WeakMap(); let n = 0;
  const id = (f) => { if (!ids.has(f)) ids.set(f, ++n); return ids.get(f); };
  const sleutel = (type, f, o) => type + '|' + id(f) + '|' + (typeof o === 'boolean' ? o : !!(o && o.capture));
  const naam = (t) => (t === window ? 'window' : t === document ? 'document' : null);
  const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (type, f, o) { const k = naam(this); if (k && f) tellers[k].add(sleutel(type, f, o)); return add.call(this, type, f, o); };
  EventTarget.prototype.removeEventListener = function (type, f, o) { const k = naam(this); if (k && f) tellers[k].delete(sleutel(type, f, o)); return rem.call(this, type, f, o); };
  window.__lek = () => ({ levend: window.__gl.filter((g) => !g.isContextLost()).length, totaal: window.__gl.length, window: tellers.window.size, document: tellers.document.size, canvassen: document.querySelectorAll('canvas').length });
})();`;

async function decorLaadtNiet(browser) {
  kop('8. Een decor dat niet laadt: een melding, geen lege kamer, geen canvas of context die achterblijft');
  for (const [m, param, decor, titel] of [
    [K, 'wie-maakt-licht', 'poppenhuis', 'Wie maakt licht?'],
    [Z, 'stoffen-in-de-lichtstraal', 'labo', 'Stoffen in de lichtstraal'],
  ]) {
    const ctx = await maakCtx(browser, 1280, 900, { init: LEK_INIT });
    const re = new RegExp(`/assets/${decor}-[^/]*\\.js`);
    await ctx.route(`**/assets/${decor}-*.js`, (r) => r.abort());
    const p = await pagina(ctx, `8-${decor}`, { verwachtFout: re });
    await p.goto(adres('oefen', m, `?scherm=${param}`), { waitUntil: 'networkidle' });
    await p.waitForSelector('.b-lk-les h2');
    check(`${m.naam}: de oefening opent (${titel})`, (await h2(p)).startsWith(titel));
    const melding = await wachtOp(p, () => !!document.querySelector('.b-lk-melding'), undefined, 15000);
    const tekst = await tekstVan(p, '.b-lk-melding');
    check(`${m.naam}: als het ${decor} niet laadt, komt er een melding (geen lege kamer)`, melding && tekst.length > 20, tekst || 'geen melding');
    check(`${m.naam}: de melding is gewone taal (geen WebGL, geen bestandsnaam, geen foutcode)`, !/webgl|context|renderer|three|chunk|import|fetch|\.js/i.test(tekst), tekst);
    await sleep(500);
    const lek = await p.evaluate(() => window.__lek());
    check(`${m.naam}: er blijft geen canvas en geen levende WebGL-context achter (${JSON.stringify(lek)})`, lek.canvassen === 0 && lek.levend === 0, JSON.stringify(lek));
    check(`${m.naam}: de rest van de pagina blijft staan (kop, check en Wat ik al kan bereikbaar)`, (await aantal(p, 'button:has-text("Naar de check")')) === 1 && (await aantal(p, 'button:has-text("Wat ik al kan")')) === 1 && (await aantal(p, 'button:has-text("Terug naar de oefeningen")')) === 1);
    await foto(p, `08-${m.naam}-decor-laadt-niet`);
    await p.close();
    await ctx.close();
  }
}

// ───────────────────────────────────────── 9. geen lek bij herhaald openen ─────────────────────────────────────────

async function lek(browser) {
  kop('9. Twintig keer openen en verlaten: geen lek van contexten of luisteraars');
  // Na elkaar: naast elkaar draaien maakt het niet sneller (de 3D tekent met software en gebruikt alle processorkernen).
  await lekMoment(browser, K, ['wie-maakt-licht', 'licht-bij-de-beer', 'grote-en-kleine-schaduw']);
  await lekMoment(browser, Z, ['stoffen-in-de-lichtstraal', 'onderzoek-gordijn']);
}

async function lekMoment(browser, m, oefeningen) {
  const ctx = await maakCtx(browser, 1280, 900, { init: LEK_INIT });
  const p = await pagina(ctx, `9-lek-${m.naam}`);
  await p.goto(`${BASE}/#/basis`, { waitUntil: 'networkidle' });
  await p.waitForSelector('.b-tegel');
  const naarHash = (h) => p.evaluate((x) => { location.hash = x; }, h);
  {
    const open = [];
    const weg = [];
    let maxLevend = 0;
    for (let i = 0; i < 20; i++) {
      await naarHash(`#/basis/oefen/lichtkamer/${m.slug}?scherm=${oefeningen[i % oefeningen.length]}`);
      await p.waitForSelector(WACHT_OP_DOOS);
      await sleep(150);
      const o = await p.evaluate(() => window.__lek());
      open.push(o);
      maxLevend = Math.max(maxLevend, o.levend);
      await naarHash('#/basis');
      await p.waitForSelector('.b-tegel');
      await wachtOp(p, () => window.__lek().levend === 0 && window.__lek().canvassen === 0, undefined, 5000);
      weg.push(await p.evaluate(() => window.__lek()));
    }
    const rond = oefeningen.length;
    console.log(`  (${m.naam} open: levend ${open.map((o) => o.levend).join(',')}; luisteraars window ${open.map((o) => o.window).join(',')}, document ${open.map((o) => o.document).join(',')})`);
    console.log(`  (${m.naam} weg: levend ${weg.map((o) => o.levend).join(',')}; luisteraars window ${weg.map((o) => o.window).join(',')}, document ${weg.map((o) => o.document).join(',')}; contexten gemaakt in totaal ${weg[19].totaal})`);
    check(`${m.naam}: terwijl het scherm open is, leeft hoogstens één WebGL-context (20 keer)`, maxLevend <= 1, `hoogste ${maxLevend}`);
    check(`${m.naam}: na het verlaten leeft er geen enkele WebGL-context meer (20 keer)`, weg.every((o) => o.levend === 0), weg.map((o) => o.levend).join(','));
    check(`${m.naam}: na het verlaten staat er geen canvas meer in de pagina`, weg.every((o) => o.canvassen === 0));
    // Dezelfde oefening, een volle ronde later: het aantal luisteraars is niet gegroeid (vanaf de tweede ronde, na het lui laden).
    let groeitOpen = [];
    let groeitWeg = [];
    for (let i = 2 * rond; i < 20; i++) {
      if (open[i].window > open[i - rond].window || open[i].document > open[i - rond].document) groeitOpen.push(i);
      if (weg[i].window > weg[i - rond].window || weg[i].document > weg[i - rond].document) groeitWeg.push(i);
    }
    check(`${m.naam}: geen groeiend aantal luisteraars op window en document terwijl een oefening open is (vergeleken met een ronde eerder)`, groeitOpen.length === 0, `groei bij beurt ${groeitOpen.join(',')}`);
    check(`${m.naam}: geen groeiend aantal luisteraars op window en document na het verlaten`, groeitWeg.length === 0, `groei bij beurt ${groeitWeg.join(',')}`);
    check(`${m.naam}: na twintig keer staat er niet meer luisteraars op window en document dan na de eerste ronde`, weg[19].window <= weg[rond - 1].window && weg[19].document <= weg[rond - 1].document, `window ${weg[rond - 1].window} -> ${weg[19].window}, document ${weg[rond - 1].document} -> ${weg[19].document}`);

    // Haastig: openen en meteen verlaten, voor de kijkdoos klaar is.
    const eerder = errors.length;
    for (let i = 0; i < 5; i++) {
      await naarHash(`#/basis/oefen/lichtkamer/${m.slug}?scherm=${oefeningen[0]}`);
      await p.waitForSelector('.b-lk-les h2');
      await naarHash('#/basis');
      await p.waitForSelector('.b-tegel');
    }
    await sleep(1500);
    const na = await p.evaluate(() => window.__lek());
    check(`${m.naam}: haastig 5 keer openen en meteen verlaten: daarna leeft geen WebGL-context en staat er geen canvas`, na.levend === 0 && na.canvassen === 0, JSON.stringify(na));
    check(`${m.naam}: haastig openen en verlaten geeft geen console- of paginafout`, errors.length === eerder, errors.slice(eerder).join(' | '));
    // Wisselen tussen de oefeningen binnen één scherm (bord): ook daar blijft het bij één context.
    await naarHash(`#/basis/bord/lichtkamer/${m.slug}`);
    await p.waitForSelector(WACHT_OP_DOOS);
    for (const toets of [...oefeningen.map(() => 'PageDown'), 'PageUp']) {
      await p.keyboard.press(toets);
      await sleep(250);
    }
    await sleep(600);
    const bordLek = await p.evaluate(() => window.__lek());
    check(`${m.naam} bord: na ${oefeningen.length + 1} keer wisselen van oefening leeft hoogstens één WebGL-context`, bordLek.levend <= 1 && bordLek.canvassen <= 1, JSON.stringify(bordLek));
    await naarHash('#/basis');
    await p.waitForSelector('.b-tegel');
    await wachtOp(p, () => window.__lek().levend === 0, undefined, 5000);
    check(`${m.naam}: weg van het bord: geen levende WebGL-context`, (await p.evaluate(() => window.__lek().levend)) === 0);
  }
  await p.close();
  await ctx.close();
}

// ───────────────────────────────────────── 10. alleen laden waar het hoort ─────────────────────────────────────────

async function alleenWaarHetHoort(browser) {
  kop('10. three en de decors worden alleen opgehaald waar het hoort');
  const ctx = await maakCtx(browser, 1280, 900, { tijd: KLOK });
  const soort = (u) => ({
    three: /\/three-[0-9A-Za-z_-]+\.js/.test(u) && !/three-(spiegel|gloed)/.test(u),
    kijkdoos: /\/kijkdoos3d-[^/]*\.js/.test(u),
    poppenhuis: /\/poppenhuis-[^/]*\.js/.test(u),
    labo: /\/labo-[^/]*\.js/.test(u),
  });
  const wat = (p) => {
    const uit = { three: false, kijkdoos: false, poppenhuis: false, labo: false };
    for (const u of p.__fetches) for (const [k, v] of Object.entries(soort(u))) if (v) uit[k] = true;
    return uit;
  };
  const geen = (p) => p.__fetches.filter((u) => GROTE_BESTANDEN.test(u)).map((u) => u.split('/').pop());
  for (const [naam, url, wacht] of [
    ['de startpagina van de app (#/)', `${BASE}/#/`, 'main'],
    ['#/basis', `${BASE}/#/basis`, '.b-tegel'],
    ['#/basis/go', `${BASE}/#/basis/go`, 'main h1'],
    ['de lespagina van het poppenhuis (vóór Uitproberen)', adres('pakket', K), '.b-lkp'],
    ['de lespagina van het lichtlabo (vóór Uitproberen)', adres('pakket', Z), '.b-lkp'],
    ['het kindscherm van het poppenhuis op de keuze', adres('oefen', K), '.b-lk-les h2'],
    ['het kindscherm van het lichtlabo op de keuze', adres('oefen', Z), '.b-lk-les h2'],
  ]) {
    const p = await pagina(ctx, `10-${naam}`);
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.waitForSelector(wacht);
    await sleep(700);
    check(`${naam}: geen three, kijkdoos3d, poppenhuis of labo opgehaald`, geen(p).length === 0, geen(p).join(', '));
    await p.close();
  }
  // Na 'Uitproberen' op de lespagina, en op kind en bord: three, de kijkdoos en alleen het decor van het eigen moment.
  for (const [m, eigen, vreemd, tegelTitel, param] of [
    [K, 'poppenhuis', 'labo', 'Wie maakt licht?', 'wie-maakt-licht'],
    [Z, 'labo', 'poppenhuis', 'Stoffen in de lichtstraal', 'stoffen-in-de-lichtstraal'],
  ]) {
    const p = await pagina(ctx, `10-uitproberen-${m.naam}`);
    await p.goto(adres('pakket', m), { waitUntil: 'networkidle' });
    await p.waitForSelector('.b-lkp');
    await p.getByRole('button', { name: /Probeer de oefeningen uit/ }).click();
    await p.waitForSelector('.b-lk-les[data-stand="uitproberen"] h2');
    await sleep(500);
    check(`${m.naam} lespagina: na 'Uitproberen' maar vóór een oefening is nog niets van de 3D opgehaald`, geen(p).length === 0, geen(p).join(', '));
    await p.locator('.b-lk-les .b-lk-tegel', { hasText: tegelTitel }).click();
    await wachtOpDoos(p);
    let w = wat(p);
    check(`${m.naam} lespagina: na 'Uitproberen' en een oefening zijn three, de kijkdoos en het ${eigen} opgehaald`, w.three && w.kijkdoos && w[eigen], JSON.stringify(w));
    check(`${m.naam} lespagina: het ${vreemd} is niet opgehaald`, !w[vreemd], JSON.stringify(w));
    await foto(p, `10-uitproberen-${m.naam}`);
    await p.close();
    for (const soortScherm of ['oefen', 'bord']) {
      const q = await pagina(ctx, `10-${soortScherm}-${m.naam}`);
      await q.goto(adres(soortScherm, m, `?scherm=${param}`), { waitUntil: 'networkidle' });
      await wachtOpDoos(q);
      w = wat(q);
      check(`${m.naam} ${soortScherm}: three, de kijkdoos en het ${eigen} zijn opgehaald, het ${vreemd} niet`, w.three && w.kijkdoos && w[eigen] && !w[vreemd], JSON.stringify(w));
      await q.close();
    }
  }
  // Het 4de blijft zoals het was: geen decor van de nieuwe momenten.
  const p4 = await pagina(ctx, '10-4de');
  await p4.goto(`${BASE}/#/basis/oefen/lichtkamer/einde-4de?scherm=drie-kaartjes`, { waitUntil: 'networkidle' });
  await wachtOpDoos(p4);
  const w4 = wat(p4);
  check('het 4de haalt three en de kijkdoos op, maar geen poppenhuis en geen labo', w4.three && w4.kijkdoos && !w4.poppenhuis && !w4.labo, JSON.stringify(w4));
  await p4.close();
  await ctx.close();
}

// ───────────────────────────────────────────── uitvoeren ─────────────────────────────────────────────

const start = Date.now();
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  console.log('Lichtkamer: poppenhuis (einde kleuter) en lichtlabo (einde 6de)');
  const sectie = async (naam, fn) => {
    if (ALLEEN.length && !ALLEEN.includes(naam)) return;
    const t = Date.now();
    try {
      await fn(browser);
    } catch (e) {
      failures++;
      console.log(`  ✗ FAIL: de sectie "${naam}" stopte met een uitzondering: ${String(e.message).split('\n')[0]}`);
      errors.push(`sectie ${naam}: ${String(e.stack || e).split('\n').slice(0, 3).join(' / ')}`);
    }
    console.log(`  (${naam}: ${((Date.now() - t) / 1000).toFixed(1)} s)`);
  };
  await sectie('schermen', schermen);
  await sectie('leerkracht-kleuter', leerkrachtK);
  await sectie('leerkracht-6de', leerkrachtZ);
  await sectie('kleuter', kleuterHoek);
  await sectie('6de', zesdeToetsenbord);
  await sectie('bord-kleuter', bordK);
  await sectie('bord-6de', bordZ);
  await sectie('pijltjes', pijltjes);
  await sectie('zonder-webgl', zonderWebGL);
  await sectie('decor', decorLaadtNiet);
  await sectie('lek', lek);
  await sectie('laden', alleenWaarHetHoort);
} finally {
  await browser.close();
}
const duur = ((Date.now() - start) / 1000).toFixed(1);

if (errors.length) {
  console.log(`\n${errors.length} console-/paginafout(en):`);
  for (const e of errors) console.log(`  - ${e}`);
}
if (bekendeFouten.length) {
  console.log(`\n${bekendeFouten.length} BEKENDE fout(en) in de app (gemeld, laten de test niet falen):`);
  for (const b of bekendeFouten) console.log(`  ~ ${b}`);
}
console.log(`\n${checks} checks. Duur: ${duur} s. Schermafbeeldingen: ${FOTO}`);
console.log(failures || errors.length ? `\n${failures} check(s) mislukt, ${errors.length} fout(en).` : `\nAlle checks van de Lichtkamer (poppenhuis en lichtlabo) zijn groen${bekendeFouten.length ? ` (op ${bekendeFouten.length} bekende fout(en) na)` : ''}.`);
process.exit(failures || errors.length ? 1 : 0);
