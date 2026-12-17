// Rooktest van de bordlessen van het basisdeel (RP-5): het overzicht, elke losse bordles wiskunde en elke bordles uit het
// aanbod bij een lesplan van het GO!, telkens van de eerste tot de laatste stap als leerling doorlopen.
//
//   npm run build && node node_modules/vite/bin/vite.js preview --port 4173 --strictPort &
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tests/basis/bordlessen.mjs
//
// Een andere poort geef je mee met SMOKE_BASE=http://localhost:<poort>.
//   BORDLES_ALLEEN=<id>     draait alleen die les (het id van de bordles, of van het onderdeel in het aanbod, of de lesplancode)
//   BORDLES_BEELDEN=<map>   bewaart van elke stap een schermafbeelding van het bord: <id>-NN-<stapid>.png (schaal 1)
//
// Hoe de test werkt: de lessen worden niet uit de app opgesomd maar van schijf gelezen (public/basis/bordlessen/*.json en
// de manifesten public/basis/aanbod/LP*.json). Zo telt elke les mee die in de map staat, ook een nieuwe. Elke les gaat
// in een eigen tabblad. De test loopt gelijk op met het bestand: bij elke stap moet de uitleg op het scherm die van het
// bestand zijn, en het antwoord komt uit het bestand (invulvraag: typen en controleren, met de zekerheidsvraag waar ze er is;
// keuze: de juiste optie; waaromvraag: iets typen en het modelantwoord tonen). De snelheid staat op 'Meteen'. Een ontbrekende
// prent (404, of een pagina in plaats van een beeld) is geen fout: het bord schrijft dan de alt-tekst. Ze wordt per les geteld.
// Faalt (exit 1) bij een mislukte check of bij een console- of paginafout.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const BASE = (process.env.SMOKE_BASE || 'http://localhost:4173').replace(/\/$/, '');
const ALLEEN = process.env.BORDLES_ALLEEN || '';
const BEELDEN = process.env.BORDLES_BEELDEN || '';
const PUBLIC = fileURLToPath(new URL('../../public/', import.meta.url));
const MAP_LOSSE = path.join(PUBLIC, 'basis', 'bordlessen');
const MAP_AANBOD = path.join(PUBLIC, 'basis', 'aanbod');
if (BEELDEN) fs.mkdirSync(BEELDEN, { recursive: true });

let failures = 0;
let checks = 0;
const regels = [];
const fouten = [];
function check(name, cond, detail = '') {
  checks++;
  if (cond) console.log(`  ✓ ${name}`);
  else {
    console.log(`  ✗ FAIL: ${name}${detail ? ` (${detail})` : ''}`);
    failures++;
  }
  return !!cond;
}
const kop = (t) => console.log(`\n${t}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const schoon = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();
const lees = (pad) => JSON.parse(fs.readFileSync(pad, 'utf8'));

// ───────────────────────────────────────────── de lessen van schijf ─────────────────────────────────────────────

/** Alle stappen van een les in de volgorde van de speler: eerst de instapvraag, dan de fases. */
function stappenVan(cfg) {
  const uit = [];
  if (cfg.instapvraag) uit.push({ fase: null, stap: cfg.instapvraag, nr: 1, van: 1 });
  for (const f of cfg.fases) f.stappen.forEach((s, i) => uit.push({ fase: f, stap: s, nr: i + 1, van: f.stappen.length }));
  return uit;
}
/** Zoals telendeStappen in src/lib/bordles/formaat.ts: invullen en kiezen buiten 'kijk mee'. */
function aantalTelend(cfg) {
  let n = 0;
  for (const f of cfg.fases) if (f.soort !== 'kijk') for (const s of f.stappen) if (s.invul || s.keuze) n++;
  return n;
}

const losse = fs.existsSync(MAP_LOSSE)
  ? fs.readdirSync(MAP_LOSSE).filter((n) => n.endsWith('.json')).sort().map((bestand) => {
      const les = lees(path.join(MAP_LOSSE, bestand));
      const id = bestand.replace(/\.json$/, '');
      return { soort: 'bordles', id, naam: id, bestand, titel: les.titel, cfg: les.config, url: `${BASE}/#/basis/bordles/${id}` };
    })
  : [];

const aanbod = [];
for (const m of fs.existsSync(MAP_AANBOD) ? fs.readdirSync(MAP_AANBOD).filter((n) => /^LP.*\.json$/.test(n)).sort() : []) {
  const manifest = lees(path.join(MAP_AANBOD, m));
  const code = manifest.lesplan.code;
  for (const o of manifest.onderdelen) {
    if (o.widget?.type !== 'bordles') continue;
    const les = lees(path.join(MAP_AANBOD, code, o.widget.bestand));
    aanbod.push({
      soort: 'aanbod', id: o.id, code, naam: `${code}/${o.id}`, bestand: o.widget.bestand, titel: les.titel, cfg: les.config,
      url: `${BASE}/#/basis/aanbod/${code}/${o.id}`,
    });
  }
}
const dezeLessen = (lijst) => lijst.filter((l) => !ALLEEN || l.id === ALLEEN || l.code === ALLEEN || l.naam === ALLEEN);

// ───────────────────────────────────────────── browser ─────────────────────────────────────────────

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const context = await browser.newContext({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 1 });

const BEELD = /\.(webp|png|jpe?g|gif|svg)(\?|$)/i;

/** Een tabblad met de fout- en prentenverzameling. Prenten die niet laden zijn geen fout. */
async function nieuwTabblad(breedte = 1360) {
  const page = await context.newPage();
  await page.setViewportSize({ width: breedte, height: 900 });
  page.fouten = [];
  page.ontbrekend = new Set();
  page.on('pageerror', (e) => page.fouten.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const url = m.location()?.url ?? '';
    if (/ERR_CERT_AUTHORITY_INVALID/.test(m.text())) return;
    if (BEELD.test(url)) return; // het laden van een prent mislukte: dat telt de test apart
    page.fouten.push(`console: ${m.text()}`);
  });
  page.on('response', (r) => {
    if (!BEELD.test(r.url())) return;
    const type = r.headers()['content-type'] ?? '';
    if (r.status() >= 400 || /text\/html/.test(type)) page.ontbrekend.add(r.url());
  });
  page.on('requestfailed', (q) => { if (BEELD.test(q.url())) page.ontbrekend.add(q.url()); });
  return page;
}

const uitleg = (page) => page.locator('.bl-uitleg').innerText().then(schoon);

/** Klik op Volgende (of Afronden) tot de uitleg verandert of het resultaat er staat. */
async function volgende(page, laatste) {
  const knop = page.getByRole('button', { name: laatste ? 'Afronden' : 'Volgende', exact: true });
  const voor = await uitleg(page).catch(() => '');
  for (let poging = 0; poging < 3; poging++) {
    if (await knop.isDisabled()) return false;
    await knop.click();
    if (laatste) {
      try { await page.waitForSelector('.result-hero', { timeout: 3000 }); return true; } catch { continue; }
    }
    await sleep(80);
    if ((await uitleg(page).catch(() => voor)) !== voor) return true;
  }
  return false;
}

/**
 * Doorloopt een les van de eerste tot de laatste stap met de juiste antwoorden uit het bestand.
 * opties.bordstand: de bordstand staat aan en bij een stap met een klasmoment wordt dat getoond en opgelost.
 * opties.stopBij(stapInfo): geeft true om vóór het antwoorden te stoppen (voor de smalle-schermcheck).
 */
async function speel(page, les, opties = {}) {
  const stappen = stappenVan(les.cfg);
  const uitslag = { bezocht: 0, aanvaard: 0, verwachtAanvaard: 0, klasmomenten: 0, stappen: stappen.length, fout: null, gestopt: false };
  const mislukt = (melding) => { uitslag.fout = melding; return uitslag; };

  await page.goto('about:blank');
  await page.goto(les.url, { waitUntil: 'networkidle' });
  try { await page.waitForSelector('.bl-les', { timeout: 15000 }); } catch { return mislukt('de speler (.bl-les) verscheen niet'); }
  await page.getByRole('button', { name: 'Meteen', exact: true }).click();
  const bordstand = page.getByLabel('Bordstand');
  if ((await bordstand.isChecked()) !== !!opties.bordstand) await bordstand.setChecked(!!opties.bordstand);

  for (let i = 0; i < stappen.length; i++) {
    const { fase, stap, nr, van } = stappen[i];
    const wacht = `stap ${i + 1} van ${stappen.length} (${stap.id})`;
    // gelijk op met het bestand: de uitleg op het scherm is die van de stap
    const op = await uitleg(page).catch(() => '');
    if (op !== schoon(stap.uitleg)) return mislukt(`${wacht}: de uitleg op het scherm is niet die van het bestand (scherm: "${op.slice(0, 60)}")`);
    if (fase) {
      const teller = schoon(await page.locator('.bl-teller').innerText());
      if (!new RegExp(`stap ${nr} van ${van}$`).test(teller)) return mislukt(`${wacht}: de teller zegt "${teller}", verwacht stap ${nr} van ${van}`);
    }
    uitslag.bezocht++;

    if (opties.stopBij?.({ stap, fase })) { uitslag.gestopt = true; return uitslag; }

    const klas = opties.bordstand && stap.klasmoment;
    if (klas) {
      if (!(await page.locator('.bl-klasmoment').isVisible())) return mislukt(`${wacht}: de bordstand toont het klasmoment niet`);
      uitslag.klasmomenten++;
      if (opties.stopNaKlasmoment) { uitslag.gestopt = true; return uitslag; }
      await page.getByRole('button', { name: 'Toon de oplossing' }).click();
      if (!(await page.locator('.bl-feedback.goed').count())) return mislukt(`${wacht}: na "Toon de oplossing" staat er geen oplossing`);
      if (stap.invul || stap.keuze) uitslag.verwachtAanvaard++, uitslag.aanvaard++;
    } else {
      if (stap.invul) {
        uitslag.verwachtAanvaard++;
        if (stap.invul.zekerheid) await page.locator('.bl-zeker button', { hasText: /^Zeker$/ }).click();
        await page.locator('.bl-input').fill(String(stap.invul.antwoord));
        await page.getByRole('button', { name: 'Controleer', exact: true }).click();
        const feedback = schoon(await page.locator('.bl-feedback').innerText());
        if (!/^Juist!/.test(feedback)) return mislukt(`${wacht}: het antwoord "${stap.invul.antwoord}" uit het bestand werd niet aanvaard (scherm: "${feedback.slice(0, 80)}")`);
        uitslag.aanvaard++;
      }
      if (stap.keuze) {
        uitslag.verwachtAanvaard++;
        const juist = stap.keuze.opties.findIndex((o) => o.juist);
        if (juist < 0) return mislukt(`${wacht}: de keuzevraag heeft geen juiste optie in het bestand`);
        await page.locator('.bl-optie').nth(juist).click();
        if (!(await page.locator('.bl-feedback.goed').count())) return mislukt(`${wacht}: de juiste optie (${juist + 1}) werd niet aanvaard`);
        uitslag.aanvaard++;
      }
      if (stap.waarom) {
        await page.locator('.bl-waarom textarea').fill('Omdat dat de regel is die hier hoort.');
        await page.getByRole('button', { name: 'Toon het modelantwoord' }).click();
        const model = schoon(await page.locator('.bl-model').innerText());
        if (!model.includes(schoon(stap.waarom.modelantwoord).slice(0, 25))) return mislukt(`${wacht}: het modelantwoord staat niet op het scherm`);
      }
    }

    if (BEELDEN) {
      const naam = `${les.id}-${String(i + 1).padStart(2, '0')}-${stap.id}`.replace(/[^\w.-]+/g, '_');
      await page.locator('.bl-bord').screenshot({ path: path.join(BEELDEN, `${naam}.png`) });
    }

    // na de instapvraag kiest de leerling: hier de weg waarbij de hele les volgt
    if (!fase) {
      const verder = page.getByRole('button', { name: /^(Verder|Toch eerst meekijken)$/ });
      if (!(await verder.count())) return mislukt(`${wacht}: na de instapvraag staat er geen knop om verder te gaan`);
      await verder.first().click();
      await sleep(80);
      continue;
    }
    const laatste = i === stappen.length - 1;
    if (!(await volgende(page, laatste))) return mislukt(`${wacht}: ${laatste ? 'Afronden' : 'Volgende'} werkte niet`);
  }

  uitslag.einde = await page.locator('.result-hero').isVisible();
  uitslag.samenvatting = await page.locator('.bl-samenvatting li').allInnerTexts().catch(() => []);
  return uitslag;
}

/** Controles die voor elke les gelden; geeft de regel voor het verslag. */
function beoordeel(les, uitslag, page) {
  console.log(`\n${les.soort === 'bordles' ? 'Bordles' : 'Aanbod'} ${les.naam}: ${les.titel}`);
  const kloppen = check('de les liep van de eerste tot de laatste stap', !uitslag.fout, uitslag.fout ?? '');
  if (!kloppen) { regels.push(`${les.naam}: MISLUKT (${uitslag.fout})`); return; }
  check(`het aantal bezochte stappen (${uitslag.bezocht}) is dat van het bestand (${uitslag.stappen})`, uitslag.bezocht === uitslag.stappen);
  check(`elke invul- en keuzestap werd als juist aanvaard (${uitslag.aanvaard} van ${uitslag.verwachtAanvaard})`, uitslag.aanvaard === uitslag.verwachtAanvaard && uitslag.verwachtAanvaard > 0);
  check('het einde van de les verschijnt', uitslag.einde === true);
  const telend = aantalTelend(les.cfg);
  check(`de samenvatting telt ${telend} stappen en geen enkele is met hulp of getoond`,
    uitslag.samenvatting.length === telend && uitslag.samenvatting.every((t) => !/met hulp|oplossing getoond|niet gemaakt/.test(t)),
    uitslag.samenvatting.join(' | '));
  check('geen console- of paginafouten', page.fouten.length === 0, page.fouten.join(' | '));
  for (const f of page.fouten) fouten.push(`${les.naam}: ${f}`);
  const prenten = page.ontbrekend.size;
  regels.push(`${les.naam}: ${uitslag.bezocht} stappen, ${uitslag.aanvaard} antwoorden aanvaard, ${prenten} ${prenten === 1 ? 'prent ontbreekt' : 'prenten ontbreken'}`);
}

async function doorloop(les, opties) {
  const page = await nieuwTabblad();
  try {
    const uitslag = await speel(page, les, opties);
    beoordeel(les, uitslag, page);
  } finally {
    await page.close();
  }
}

// ───────────────────────────────────────────── het overzicht ─────────────────────────────────────────────

if (!ALLEEN) {
  kop('Het overzicht #/basis/bordlessen');
  check('er staan lesbestanden in public/basis/bordlessen', losse.length > 0);
  const page = await nieuwTabblad();
  await page.goto(`${BASE}/#/basis/bordlessen`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.b-bordlessen h1', { timeout: 15000 });
  check('één h1: "Bordlessen wiskunde"', (await page.locator('h1').count()) === 1 && schoon(await page.locator('h1').innerText()) === 'Bordlessen wiskunde');
  check('één main', (await page.locator('main').count()) === 1);
  check('de inleiding zegt dat er niets bewaard wordt', /niets bewaard/.test(await page.locator('.b-bordlessen .b-lead').innerText()));
  check('elke groep heeft een h2 en een lijst', (await page.locator('.b-bl-groep h2').count()) > 0 && (await page.locator('.b-bl-groep h2').count()) === (await page.locator('.b-bl-groep ul').count()));

  const links = await page.locator('.b-bl-titel').evaluateAll((a) => a.map((x) => ({ href: x.getAttribute('href'), tekst: x.textContent.trim() })));
  const idsOpPagina = links.map((l) => /#?\/?basis\/bordles\/([a-z0-9-]+)$/.exec(l.href ?? '')?.[1]).filter(Boolean);
  check(`elke les staat op het overzicht (${losse.length} bestanden, ${idsOpPagina.length} lessen)`, losse.every((l) => idsOpPagina.includes(l.id)), `ontbreekt: ${losse.filter((l) => !idsOpPagina.includes(l.id)).map((l) => l.id).join(', ')}`);
  check('elke les op het overzicht heeft een bestand', idsOpPagina.every((id) => losse.some((l) => l.id === id)), `zonder bestand: ${idsOpPagina.filter((id) => !losse.some((l) => l.id === id)).join(', ')}`);
  check('elke les heeft "Bij minimumdoel(en) ..." met minstens één doelcode die een link is',
    (await page.locator('.b-bl-les').evaluateAll((li) => li.every((x) => /^Bij minimumdoel(en)? \d/.test(x.querySelector('.b-bl-doelen')?.textContent ?? '') && x.querySelectorAll('.b-bl-doelen a').length > 0))));
  const doelhrefs = await page.locator('.b-bl-doellink').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  check(`elke doelcode is een link naar een doelpagina (${doelhrefs.length} links)`, doelhrefs.length > 0 && doelhrefs.every((h) => /#?\/?basis\/doel\/ODS_\d+\/\d+$/.test(h ?? '')));

  // elke link werkt: het scherm van de les opent met de titel van de link als h1 en met de weg terug naar het overzicht
  let linksWerken = true;
  let uitleggen = '';
  for (const l of links) {
    const p = await nieuwTabblad();
    await p.goto(`${BASE}/#${l.href.replace(/^#/, '')}`, { waitUntil: 'networkidle' });
    await p.waitForSelector('h1', { timeout: 15000 });
    const h1 = schoon(await p.locator('h1').innerText());
    const terug = await p.getByRole('link', { name: 'Alle bordlessen wiskunde' }).count();
    if (h1 !== l.tekst || terug !== 1) { linksWerken = false; uitleggen += `${l.href}: h1 "${h1}", terug-links ${terug}; `; }
    await p.close();
  }
  check('elke link van een les opent die les, met "Alle bordlessen wiskunde" ernaast', linksWerken, uitleggen);

  // het doel op de pagina van het doel verwijst terug naar de les
  if (doelhrefs.length > 0) {
    const eerste = links[0];
    const hrefDoel = await page.locator('.b-bl-les').first().locator('.b-bl-doellink').first().getAttribute('href');
    await page.goto(`${BASE}/#${hrefDoel.replace(/^#/, '')}`, { waitUntil: 'networkidle' });
    try {
      await page.waitForSelector('#b-bordles-bij-kop', { timeout: 20000 });
      check('de doelpagina heeft het blok "Bordles bij dit doel" met een link naar de les',
        (await page.locator('#b-bordles-bij-kop').innerText()) === 'Bordles bij dit doel' &&
          (await page.locator('.b-bordles-bij a', { hasText: eerste.tekst }).count()) === 1);
    } catch {
      check('de doelpagina heeft het blok "Bordles bij dit doel"', false, 'het blok verscheen niet');
    }
  }

  // de startpagina: één tegel, niet één per les
  const start = await nieuwTabblad();
  await start.goto(`${BASE}/#/basis`, { waitUntil: 'networkidle' });
  await start.waitForSelector('.b-tegels', { timeout: 15000 });
  const tegel = start.locator('a.b-tegel', { hasText: 'Bordlessen wiskunde' });
  check('de startpagina heeft één tegel "Bordlessen wiskunde"', (await tegel.count()) === 1);
  const sub = schoon(await tegel.locator('.b-tegel-sub').innerText());
  const verwachtAantal = idsOpPagina.length;
  check(`de ondertitel noemt het aantal lessen en de leerjaren ("${sub}")`, new RegExp(`^${verwachtAantal} ${verwachtAantal === 1 ? 'les' : 'lessen'} op het bord, \\d`).test(sub));
  check('de startpagina heeft geen tegel per les', (await start.locator('a.b-tegel[href*="/basis/bordles/"]').count()) === 0);
  await tegel.click();
  await start.waitForSelector('.b-bordlessen h1', { timeout: 10000 });
  check('de tegel leidt naar het overzicht', /#\/basis\/bordlessen$/.test(start.url()));
  await start.close();

  // de pagina van een leerjaar houdt haar tegels onder "Klaar om te geven"
  if (losse.length > 0) {
    const lj = await nieuwTabblad();
    await lj.goto(`${BASE}/#/basis/leerjaar/gewoon/L3`, { waitUntil: 'networkidle' });
    await lj.waitForSelector('#b-klaar-kop', { timeout: 15000 });
    check('op de pagina van het 3de leerjaar staan de lessen nog als tegel onder "Klaar om te geven"', (await lj.locator('#b-klaar-kop ~ ul a[href*="/basis/bordles/"]').count()) > 0);
    await lj.close();
  }

  // 390 pixels
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/#/basis/bordlessen`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.b-bordlessen h1');
  const breed = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
  check(`op 390 pixels breed scrolt het overzicht niet horizontaal (${breed})`, breed <= 392);
  const klein = await page.locator('.b-bl-titel, .b-bl-doellink').evaluateAll((a) => a.filter((x) => x.getBoundingClientRect().height < 44).length);
  check('de links van het overzicht zijn minstens 44 pixels hoog', klein === 0, `${klein} te klein`);
  check('geen console- of paginafouten op het overzicht', page.fouten.length === 0, page.fouten.join(' | '));
  for (const f of page.fouten) fouten.push(`overzicht: ${f}`);
  await page.close();
}

// ───────────────────────────────────────────── de losse bordlessen ─────────────────────────────────────────────

const teDoen = dezeLessen(losse);
const teDoenAanbod = dezeLessen(aanbod);
if (ALLEEN && teDoen.length + teDoenAanbod.length === 0) check(`BORDLES_ALLEEN=${ALLEEN} is een les`, false, 'geen les met dat id');

kop(`De losse bordlessen als leerling (${teDoen.length})`);
for (const les of teDoen) await doorloop(les);

// de eerste les op 390 pixels, bij een stap met een invulvraag
if (teDoen.length > 0) {
  const les = teDoen[0];
  kop(`Smal scherm: ${les.naam}`);
  const page = await nieuwTabblad(390);
  const uitslag = await speel(page, les, { stopBij: ({ stap }) => !!stap.invul });
  check('een stap met een invulvraag werd bereikt', uitslag.gestopt, uitslag.fout ?? '');
  await page.setViewportSize({ width: 390, height: 844 });
  const breed = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
  check(`op 390 pixels breed scrolt een stap met een invulvraag niet horizontaal (${breed})`, breed <= 392);
  const bord = await page.locator('.bl-bord').boundingBox();
  check('het bord past in het scherm', !!bord && bord.x >= -1 && bord.x + bord.width <= 392);
  check('geen console- of paginafouten', page.fouten.length === 0, page.fouten.join(' | '));
  for (const f of page.fouten) fouten.push(`smal: ${f}`);
  await page.close();
}

// één les in de bordstand: het klasmoment verschijnt bij een stap die er een heeft (eerst een losse les, anders een uit het aanbod)
{
  const kandidaat = [...teDoen, ...teDoenAanbod].find((l) => stappenVan(l.cfg).some(({ stap }) => stap.klasmoment));
  kop(`Bordstand${kandidaat ? `: ${kandidaat.naam}` : ''}`);
  if (!kandidaat) check('er is een les met een klasmoment om in de bordstand te tonen', false, 'geen enkele geteste les heeft een klasmoment');
  else {
    const page = await nieuwTabblad();
    const uitslag = await speel(page, kandidaat, { bordstand: true, stopNaKlasmoment: true });
    check('in de bordstand verschijnt het klasmoment bij een stap die er een heeft', uitslag.gestopt && uitslag.klasmomenten === 1, uitslag.fout ?? '');
    check('het klasmoment heeft "Toon de oplossing"', await page.getByRole('button', { name: 'Toon de oplossing' }).isVisible());
    check('geen console- of paginafouten', page.fouten.length === 0, page.fouten.join(' | '));
    for (const f of page.fouten) fouten.push(`bordstand: ${f}`);
    await page.close();
    // de hele les in de bordstand: elke stap met een klasmoment wordt gezien en opgelost
    const volledig = await nieuwTabblad();
    const alles = await speel(volledig, kandidaat, { bordstand: true });
    const verwacht = stappenVan(kandidaat.cfg).filter(({ stap }) => stap.klasmoment).length;
    check(`de hele les in de bordstand: ${verwacht} klasmomenten gezien en de les loopt uit`, !alles.fout && alles.einde === true && alles.klasmomenten === verwacht, alles.fout ?? `gezien ${alles.klasmomenten}`);
    for (const f of volledig.fouten) fouten.push(`bordstand-volledig: ${f}`);
    check('geen console- of paginafouten in de volledige bordstand', volledig.fouten.length === 0, volledig.fouten.join(' | '));
    await volledig.close();
  }
}

// ───────────────────────────────────────────── de lessen uit het aanbod ─────────────────────────────────────────────

kop(`De bordlessen uit het aanbod bij een lesplan van het GO! als kind (${teDoenAanbod.length})`);
for (const les of teDoenAanbod) await doorloop(les);

// ───────────────────────────────────────────── slot ─────────────────────────────────────────────

kop('Verslag per les');
for (const r of regels) console.log(`  ${r}`);
check('geen console- of paginafouten in de hele test', fouten.length === 0, fouten.slice(0, 5).join(' | '));
await browser.close();
console.log(`\n${checks} checks, ${failures ? `${failures} mislukt` : 'alle geslaagd'}`);
process.exit(failures ? 1 : 0);
