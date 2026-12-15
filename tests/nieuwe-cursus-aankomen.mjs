// Browsercontroles voor het aankomen na "Nieuwe cursus" (docs/NIEUWE-CURSUS.md § 6, pakket NC-3): de welkomstbalk en
// "Geef aan je klas" in de editor, Word of pdf met klas en doelen op de importpagina, en de rij "Gevorderd" op de
// cursuspagina. De wizard zelf (NC-2) is hier niet nodig: de aankomst wordt nagebootst met opslag die we vooraf zetten.
//
//   npm run build && node node_modules/vite/bin/vite.js preview --port 4173 --strictPort &
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tests/nieuwe-cursus-aankomen.mjs
//
// Eindigt op "ALLE CHECKS GESLAAGD", of met exitcode 1 bij een mislukte check of een console- of paginafout.

import pw from 'playwright-core';
const { chromium } = pw;

const BASE = process.env.SMOKE_BASE || 'http://localhost:4173';
let failures = 0;
const fouten = [];
function check(naam, ok) {
  if (ok) console.log(`  ✓ ${naam}`);
  else { console.log(`  ✗ FAIL: ${naam}`); failures++; }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const COURSE = {
  id: 'cwelkom', title: 'Breuken in 1B', author: '', coverEmoji: '📘', code: 'ABC123',
  settings: { accentColor: '#4f46e5', requireName: true, showProgressToStudent: true },
  createdAt: 1, updatedAt: 1,
  chapters: [{ id: 'h1', title: 'Breuken', emoji: '📖', sections: [{ id: 's1', title: 'Wat is een breuk?', blocks: [] }] }],
};
const DOELGROEP = { groep: 'G-0307', titel: '1ste leerjaar A', graad: 1, jaar: 1, soort: 'so' };
const LEERPLAN = {
  id: 'lp1', title: 'Wiskunde · 1ste leerjaar A', net: 'minimumdoelen', subject: 'Wiskunde', level: '1ste graad',
  createdAt: 1, updatedAt: 1,
  goals: [
    { id: 'g1', code: 'W1.1', text: 'De leerlingen kunnen breuken vergelijken.', theme: 'Getallen' },
    { id: 'g2', code: 'W1.2', text: 'De leerlingen kunnen breuken optellen.', theme: 'Getallen' },
  ],
  doelgroep: DOELGROEP,
};

/** Een verse browser, met opslag die vooraf gezet wordt (één keer per tabblad, dus niet opnieuw na een herlading). */
async function open({ courses = [COURSE], curricula = [], welkom = null, viewport = { width: 1280, height: 900 } } = {}) {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
  const ctx = await browser.newContext({ viewport });
  await ctx.addInitScript((seed) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('wf.courses.v1', JSON.stringify(seed.courses));
    localStorage.setItem('wf.curricula.v1', JSON.stringify(seed.curricula));
    localStorage.setItem('wf.prefs.v1', JSON.stringify({ theme: 'auto', teacherName: 'T', seeded: true }));
    localStorage.setItem('wf.democursus.v1', '1');
    // Een herkenbare nepsleutel: de AI-cursusbouwer opent alleen met een sleutel. Er gaat nooit een vraag naar een aanbieder.
    localStorage.setItem('wf.ai.v1', JSON.stringify({ provider: 'gemini', apiKey: 'test-sleutel-1234', model: 'gemini-3.7-flash' }));
    if (seed.welkom) sessionStorage.setItem('wf.nieuwecursus.welkom.v1', seed.welkom);
  }, { courses, curricula, welkom });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fouten.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/ERR_CERT_AUTHORITY_INVALID/.test(m.text())) fouten.push(`console: ${m.text()}`);
  });
  const go = async (hash) => { await page.goto(`${BASE}/#${hash}`, { waitUntil: 'networkidle' }); await sleep(300); };
  return { browser, page, go };
}
const geenZijwaarts = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
const cursussen = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('wf.courses.v1') || '[]'));

// ── (a) De welkomstbalk: één keer ───────────────────────────────────────────
console.log('(a) Welkomstbalk in de editor');
{
  const { browser, page, go } = await open({ welkom: 'cwelkom' });
  await go('/cursus/bewerk/cwelkom');
  const balk = page.locator('.course-editor-welkom');
  await balk.waitFor({ timeout: 10000 }).catch(() => {});
  check('de balk verschijnt na de wizard', (await balk.count()) === 1);
  check('de balk is een melding (role="status") met de tekst uit het ontwerp', (await balk.getAttribute('role')) === 'status'
    && (await balk.innerText()).includes("Je cursus staat klaar. Vul de secties in; je doelen staan er al bij. Klaar? Klik op 'Geef aan je klas'."));
  check('de vlag is genomen (sessionStorage is leeg)', (await page.evaluate(() => sessionStorage.getItem('wf.nieuwecursus.welkom.v1'))) === null);
  await balk.getByRole('button', { name: 'Sluiten' }).click();
  check('na "Sluiten" is de balk weg', (await page.locator('.course-editor-welkom').count()) === 0);
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(500);
  check('na herladen komt de balk niet terug', (await page.locator('.course-editor-welkom').count()) === 0);
  await browser.close();
}
{
  // Een vlag voor een andere cursus blijft staan en toont niets.
  const { browser, page, go } = await open({ welkom: 'een-andere' });
  await go('/cursus/bewerk/cwelkom');
  check('een vlag voor een andere cursus toont geen balk en blijft staan',
    (await page.locator('.course-editor-welkom').count()) === 0
    && (await page.evaluate(() => sessionStorage.getItem('wf.nieuwecursus.welkom.v1'))) === 'een-andere');
  await browser.close();
}

// ── (b) "Geef aan je klas" ──────────────────────────────────────────────────
console.log('(b) Geef aan je klas');
{
  const { browser, page, go } = await open();
  await go('/cursus/bewerk/cwelkom');
  const knop = page.getByRole('button', { name: 'Geef aan je klas' });
  check('de knop staat in de kop, ook zonder welkomstvlag', (await knop.count()) === 1 && (await page.locator('.course-editor-welkom').count()) === 0);
  // Een wijziging die nog niet bewaard is: ze moet in het deelvenster al bewaard zijn.
  await page.getByLabel('Titel van de cursus').fill('Breuken in 1B, versie 2');
  await knop.click();
  const dialoog = page.getByRole('dialog');
  await dialoog.waitFor({ timeout: 10000 }).catch(() => {});
  check('het deelvenster van deze cursus opent (met de nieuwe titel, dus de bewaarde cursus)',
    (await dialoog.count()) === 1 && (await dialoog.innerText()).includes('Breuken in 1B, versie 2'));
  check('het deelvenster toont de code van de cursus', (await dialoog.innerText()).includes('ABC123'));
  check('de titel is bewaard vóór het venster openging', (await cursussen(page)).find((c) => c.id === 'cwelkom')?.title === 'Breuken in 1B, versie 2');
  await page.keyboard.press('Escape');
  await sleep(300);
  check('Escape sluit het deelvenster', (await page.getByRole('dialog').count()) === 0);
  await browser.close();
}

// ── (c) De importpagina ─────────────────────────────────────────────────────
console.log('(c) Word of pdf met klas en doelen');
const TEKST = '# Breuken, een inleiding\n\n## Wat is een breuk?\n\nEen breuk is een deel van een geheel.\n\n## Breuken vergelijken\n\nVergelijk teller en noemer.\n';
async function plakTekst(page) {
  await page.locator('details:has(textarea[placeholder="Plak hier je tekst…"]) > summary').click();
  await sleep(200);
  await page.locator('textarea[placeholder="Plak hier je tekst…"]').fill(TEKST);
  await page.getByRole('button', { name: /Tekst toevoegen als bron/ }).click();
  await sleep(300);
}
const zetState = (page, state) => page.evaluate((s) => { history.replaceState({ usr: s, key: 'x', idx: 0 }, '', '#/importeren'); }, state);
{
  const { browser, page, go } = await open({ courses: [], curricula: [LEERPLAN] });
  await go('/importeren');
  check('zonder routerstate: geen melding', (await page.getByTestId('nieuwe-cursus-melding').count()) === 0);
  await zetState(page, { nieuweCursus: { curriculumId: 'lp1', doelgroep: DOELGROEP, titel: 'Wiskunde · 1A, breuken' } });
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(400);
  const melding = page.getByTestId('nieuwe-cursus-melding');
  check('met routerstate (ook na een herlading): de melding met de telling', (await melding.count()) === 1
    && (await melding.innerText()).includes('Je klas en je 2 doelen gaan mee naar de cursus die je uit dit bestand maakt.'));
  await plakTekst(page);
  const select = page.locator('select.select').first();
  check('het leerplan van de wizard staat al gekozen in "Leerplan (optioneel)"', (await select.inputValue()) === 'lp1');
  await page.getByRole('button', { name: /Omzetten naar cursus/ }).first().click();
  await page.waitForURL(/#\/cursus\/bewerk\//, { timeout: 10000 });
  await sleep(500);
  const gemaakt = (await cursussen(page)).find((c) => c.title === 'Wiskunde · 1A, breuken');
  check('de cursus draagt de titel, het leerplan en de doelgroep van de wizard',
    !!gemaakt && gemaakt.curriculumId === 'lp1' && gemaakt.doelgroep?.groep === 'G-0307' && gemaakt.doelgroep?.jaar === 1);
  check('de cursus heeft de hoofdstukken uit de tekst', !!gemaakt && gemaakt.chapters.length >= 1);
  await page.goBack();
  await sleep(500);
  check('de routerstate hangt niet aan de import: terug op de importpagina is er geen melding meer', (await page.getByTestId('nieuwe-cursus-melding').count()) === 0);
  await browser.close();
}
{
  // Een andere import erft niets: zonder state komt er geen leerplan, geen doelgroep en geen vaste titel op de cursus.
  const { browser, page, go } = await open({ courses: [], curricula: [LEERPLAN] });
  await go('/importeren');
  await plakTekst(page);
  check('zonder routerstate: "Leerplan (optioneel)" begint leeg', (await page.locator('select.select').first().inputValue()) === '');
  await page.getByRole('button', { name: /Omzetten naar cursus/ }).first().click();
  await page.waitForURL(/#\/cursus\/bewerk\//, { timeout: 10000 });
  await sleep(500);
  const gemaakt = (await cursussen(page))[0];
  check('zonder routerstate: de cursus heeft geen leerplan en geen doelgroep', !!gemaakt && !gemaakt.curriculumId && !gemaakt.doelgroep);
  await browser.close();
}
{
  // Een ongeldige of onbekende state wordt genegeerd.
  const { browser, page, go } = await open({ courses: [], curricula: [LEERPLAN] });
  await go('/importeren');
  await zetState(page, { nieuweCursus: { curriculumId: 'bestaat-niet', titel: 'x' } });
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(400);
  check('een routerstate met een onbekend leerplan geeft geen melding', (await page.getByTestId('nieuwe-cursus-melding').count()) === 0);
  await browser.close();
}
{
  // De AI-cursusbouwer krijgt de klas, de doelen en de titel mee via de overdracht.
  const { browser, page, go } = await open({ courses: [], curricula: [LEERPLAN] });
  await go('/importeren');
  await zetState(page, { nieuweCursus: { curriculumId: 'lp1', doelgroep: DOELGROEP, titel: 'Wiskunde · 1A, breuken' } });
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(400);
  await plakTekst(page);
  await page.getByRole('button', { name: /Cursus bouwen met AI/ }).click();
  const bouwer = page.getByRole('dialog', { name: 'AI-cursusbouwer' });
  await bouwer.waitFor({ timeout: 10000 }).catch(() => {});
  check('"Cursus bouwen met AI": de bouwer opent met de titel van de wizard', (await bouwer.count()) === 1
    && (await bouwer.getByLabel('Voorgestelde titel').inputValue()) === 'Wiskunde · 1A, breuken');
  check('"Cursus bouwen met AI": het leerplan met 2 van 2 doelen en de klas gaan mee', (await bouwer.getByText('2 van 2 doelen').first().isVisible())
    && (await bouwer.getByLabel('Doelgroep').inputValue()).includes('1ste leerjaar A'));
  await browser.close();
}

// ── (d) De cursuspagina ─────────────────────────────────────────────────────
console.log('(d) Cursuspagina: Nieuwe cursus en Gevorderd');
{
  const { browser, page, go } = await open();
  await go('/cursussen');
  const nieuw = page.locator('.page-head-actions').getByRole('link', { name: 'Nieuwe cursus' });
  check('"Nieuwe cursus" is een link naar #/cursussen/nieuw', (await nieuw.count()) === 1 && (await nieuw.getAttribute('href')) === '#/cursussen/nieuw');
  check('"Nieuwe cursus" is de primaire knop (de enige btn-primary in de kop) en de eerste', (await nieuw.getAttribute('class')).includes('btn-primary')
    && (await page.locator('.page-head-actions .btn-primary').count()) === 1
    && (await page.locator('.page-head-actions .btn').first().innerText()).trim() === 'Nieuwe cursus');
  check('naast "Nieuwe cursus": "Uit Word of pdf"', (await page.locator('.page-head-actions').getByRole('link', { name: 'Uit Word of pdf' }).getAttribute('href')) === '#/importeren');
  const rij = page.getByRole('group', { name: 'Gevorderd:' });
  check('de rij "Gevorderd:" staat er', (await rij.count()) === 1 && (await rij.innerText()).includes('Gevorderd:'));
  check('de rij toont de vier keuzes', (await rij.getByRole('button', { name: 'Lege cursus' }).count()) === 1
    && (await rij.getByRole('button', { name: 'Blanco vanuit leerplan' }).count()) === 1
    && (await rij.getByRole('link', { name: 'Voor een studierichting' }).count()) === 1
    && (await rij.getByRole('button', { name: 'JSON openen' }).count()) === 1);
  check('"Blanco vanuit leerplan" is nog precies één knop met die naam', (await page.getByRole('button', { name: 'Blanco vanuit leerplan' }).count()) === 1);
  await rij.getByRole('button', { name: 'Lege cursus' }).click();
  check('"Lege cursus" opent het venster om een lege cursus te maken', (await page.getByRole('dialog', { name: 'Nieuwe cursus' }).count()) === 1);
  await page.keyboard.press('Escape');
  await sleep(200);
  await page.getByRole('button', { name: 'Blanco vanuit leerplan' }).click();
  await page.getByRole('dialog', { name: 'AI-cursusbouwer' }).waitFor({ timeout: 10000 }).catch(() => {});
  check('"Blanco vanuit leerplan" opent de AI-cursusbouwer', (await page.getByRole('dialog', { name: 'AI-cursusbouwer' }).count()) === 1);
  await go('/cursussen'); // de bouwer sluit niet met Escape: de pagina opnieuw
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(300);
  const voorKlik = fouten.length;
  const richting = page.locator('a.btn[href="#/cursussen/richtingen"]').first();
  check('"Voor een studierichting" is een zichtbare link (a.btn)', (await richting.isVisible()) && /Voor een studierichting/.test(await richting.innerText()));
  await richting.click();
  await sleep(500);
  check('"Voor een studierichting" gaat naar #/cursussen/richtingen', /#\/cursussen\/richtingen$/.test(page.url()));
  fouten.length = voorKlik; // de richtingenpagina haalt bestanden op die in deze omgeving ontbreken
  await browser.close();
}
{
  const { browser, page, go } = await open({ courses: [] });
  await go('/cursussen');
  const eerste = page.locator('.mat-starts .card').first();
  check('lege toestand: de eerste kaart is "Nieuwe cursus", met een primaire link naar #/cursussen/nieuw',
    (await eerste.innerText()).includes('Nieuwe cursus') && (await eerste.locator('a.btn-primary').getAttribute('href')) === '#/cursussen/nieuw');
  check('lege toestand: de rij "Gevorderd:" staat er ook', (await page.getByRole('group', { name: 'Gevorderd:' }).count()) === 1);
  await browser.close();
}

// ── (e) 390 pixels ──────────────────────────────────────────────────────────
console.log('(e) 390 pixels breed');
{
  const { browser, page, go } = await open({ welkom: 'cwelkom', viewport: { width: 390, height: 844 } });
  await go('/cursussen');
  check('cursuspagina: geen zijwaarts scrollen', await geenZijwaarts(page));
  await go('/cursus/bewerk/cwelkom');
  await page.locator('.course-editor-welkom').waitFor({ timeout: 10000 }).catch(() => {});
  check('editor met de welkomstbalk: geen zijwaarts scrollen', (await page.locator('.course-editor-welkom').count()) === 1 && (await geenZijwaarts(page)));
  const hoog = await page.getByRole('button', { name: 'Geef aan je klas' }).evaluate((e) => e.getBoundingClientRect().height);
  check(`"Geef aan je klas" is te raken (${Math.round(hoog)} px hoog)`, hoog >= 30);
  await page.getByRole('button', { name: 'Geef aan je klas' }).click();
  await page.getByRole('dialog').waitFor({ timeout: 10000 }).catch(() => {});
  check('deelvenster op 390 px: geen zijwaarts scrollen', await geenZijwaarts(page));
  await browser.close();
}
{
  const { browser, page, go } = await open({ courses: [], curricula: [LEERPLAN], viewport: { width: 390, height: 844 } });
  await go('/importeren');
  await zetState(page, { nieuweCursus: { curriculumId: 'lp1', doelgroep: DOELGROEP, titel: 'Wiskunde' } });
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(400);
  check('importpagina met de melding op 390 px: geen zijwaarts scrollen', (await page.getByTestId('nieuwe-cursus-melding').count()) === 1 && (await geenZijwaarts(page)));
  await browser.close();
}

console.log('Fouten in de console of op de pagina');
check(`geen console- of paginafouten${fouten.length ? `: ${fouten.slice(0, 3).join(' | ')}` : ''}`, fouten.length === 0);

if (failures > 0) {
  console.log(`\n${failures} check(s) mislukt`);
  process.exit(1);
}
console.log('\nALLE CHECKS GESLAAGD');
