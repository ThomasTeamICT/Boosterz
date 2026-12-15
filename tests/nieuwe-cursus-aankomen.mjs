// Browsercontroles voor het aankomen na "Nieuwe cursus" (docs/NIEUWE-CURSUS.md § 6, pakket NC-3): de welkomstbalk en
// "Geef aan je klas" in de editor, Word of pdf met klas en doelen op de importpagina, en de rij "Gevorderd" op de
// cursuspagina. De wizard zelf (NC-2) is hier niet nodig: de aankomst wordt nagebootst met opslag die we vooraf zetten.
//
//   npm run build && node node_modules/vite/bin/vite.js preview --port 4173 --strictPort &
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tests/nieuwe-cursus-aankomen.mjs
//
// Eindigt op "ALLE CHECKS GESLAAGD", of met exitcode 1 bij een mislukte check of een console- of paginafout.

import pw from 'playwright-core';
import { readFileSync } from 'node:fs';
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
  const { browser, page, go } = await open({ welkom: 'cwelkom', courses: [{ ...COURSE, curriculumId: LEERPLAN.id, doelgroep: DOELGROEP }], curricula: [LEERPLAN] });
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
  check('"Lege cursus" opent het venster om een lege cursus te maken', (await page.getByRole('dialog', { name: 'Lege cursus' }).count()) === 1);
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

// ── (f) Later een doel toevoegen (NC-5) ─────────────────────────────────────
console.log('(f) Later een doel toevoegen');
const RT_FIXTURES = new URL('./fixtures/structuur/uit/', import.meta.url);
/** Een verse browser met de nagebootste matrix van tests/fixtures/structuur/uit/ (1A = G-0307), zoals tests/nieuwe-cursus.mjs. */
async function openMetMatrix(viewport = { width: 1000, height: 900 }) {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fouten.push(`pageerror(f): ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error' || /ERR_CERT_AUTHORITY_INVALID|Failed to load resource/.test(m.text())) return;
    fouten.push(`console(f): ${m.text()}`);
  });
  await page.route('**/leerplannen/structuur/**', (r) => {
    const rest = decodeURIComponent(new URL(r.request().url()).pathname.split('/leerplannen/structuur/')[1] ?? '');
    let body = null;
    if (/^[\w./-]+$/.test(rest) && !rest.includes('..')) { try { body = readFileSync(new URL(rest, RT_FIXTURES)); } catch { body = null; } }
    if (body === null) return r.fulfill({ status: 404, contentType: 'text/plain', body: 'niet gevonden' });
    return r.fulfill({ status: 200, contentType: 'application/json', body });
  });
  const go = async (hash) => { await page.goto(`${BASE}/#${hash}`, { waitUntil: 'networkidle' }); await sleep(400); };
  return { browser, page, go };
}
const leerplannen = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('wf.curricula.v1') || '[]'));
/** Maakt via de wizard een cursus voor 1A wiskunde met precies 1 doel; geeft het id van de cursus. */
async function maakCursusMet1Doel(page, go) {
  await go('/cursussen/nieuw');
  await page.getByLabel('Typ je klas').fill('1A');
  const klas = page.getByRole('button', { name: '1ste leerjaar A', exact: true });
  await klas.waitFor({ timeout: 8000 });
  await klas.click();
  await page.getByRole('button', { name: /^Verder$/ }).click();
  await page.getByLabel('Vak', { exact: true }).fill('wiskunde');
  await page.getByLabel(/^Onderwerp/).fill('breuken');
  await page.getByText(/We vonden \d+ doelen voor wiskunde\./).waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: /^Verder$/ }).click();
  await page.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: 'Niets aanvinken' }).click();
  await page.getByLabel('Zoek in de doelen').fill('breuk');
  await sleep(200);
  await page.locator('.nc-doel input').first().check();
  await page.getByLabel('Zoek in de doelen').fill('');
  await page.getByRole('button', { name: /^Verder$/ }).click();
  await page.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  await page.getByRole('button', { name: /^Verder$/ }).click();
  await page.getByRole('button', { name: 'Maak de cursus' }).waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await page.getByRole('button', { name: 'Maak de cursus' }).click();
  await page.waitForURL(/#\/cursus\/bewerk\//, { timeout: 15000 });
  await sleep(600);
  return page.url().split('/').pop();
}
const focusTekst = (page) => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');

{
  // Eén cursus: het doel komt in hetzelfde leerplan.
  const { browser, page } = await openMetMatrix();
  const goClean = async (h) => { await page.goto(`${BASE}/#${h}`, { waitUntil: 'networkidle' }); await sleep(400); };
  const cursusId = await maakCursusMet1Doel(page, goClean);
  const voor = (await leerplannen(page)).find((l) => l.goals.length === 1);
  const eersteCode = voor?.goals[0]?.code;
  const eersteTekst = voor?.goals[0]?.text;
  check('opstelling: de wizard maakte een leerplan met 1 doel', !!voor && (await cursussen(page)).find((c) => c.id === cursusId)?.curriculumId === voor.id);
  const knop = page.getByRole('button', { name: 'Doel toevoegen' });
  check('in de editor staat "Doel toevoegen"', (await knop.count()) === 1);

  // Escape sluit het venster en de focus keert terug.
  await knop.click();
  const dialoog = page.getByRole('dialog', { name: 'Een doel toevoegen' });
  await dialoog.waitFor({ timeout: 10000 }).catch(() => {});
  await dialoog.locator('.dt-doel').first().waitFor({ timeout: 15000 }).catch(() => {});
  check('het venster heet "Een doel toevoegen" en toont de inleiding',
    (await dialoog.count()) === 1 && (await dialoog.innerText()).includes('Dit zijn de andere officiële doelen voor dit vak en deze klas. Vink aan wat je er later bij neemt.'));
  await page.keyboard.press('Escape');
  await sleep(400);
  check('Escape sluit het venster', (await page.getByRole('dialog').count()) === 0);
  check('en de focus staat weer op "Doel toevoegen"', (await focusTekst(page)).includes('Doel toevoegen'));

  await knop.click();
  await dialoog.locator('.dt-doel').first().waitFor({ timeout: 15000 });
  const aantalKeuzes = await dialoog.locator('.dt-doel').count();
  check(`het venster toont andere doelen (${aantalKeuzes}) in groepen met een legend`, aantalKeuzes > 0 && (await dialoog.locator('fieldset.dt-groep > legend').count()) >= 1);
  check('het doel dat er al in zit, staat er niet bij', (await dialoog.getByText(eersteTekst, { exact: true }).count()) === 0);
  check('de teller (role="status") begint op 0', (await dialoog.locator('.dt-teller').getAttribute('role')) === 'status'
    && new RegExp(`^0 van ${aantalKeuzes} doel(en)? gekozen$`).test((await dialoog.locator('.dt-teller').innerText()).trim()));
  check('er is een zoekveld bij meer dan 12 doelen (of niet erbij als er minder zijn)', (await dialoog.getByLabel('Zoek in de doelen').count()) === (aantalKeuzes > 12 ? 1 : 0));

  // Zonder keuze.
  await dialoog.getByRole('button', { name: 'Toevoegen' }).click();
  check('"Toevoegen" zonder keuze: "Vink eerst een doel aan." (role="alert")', (await dialoog.getByRole('alert').innerText()).includes('Vink eerst een doel aan.'));
  check('en de focus gaat naar de lijst', await page.evaluate(() => document.activeElement?.classList.contains('dt-lijst') === true));
  check('er is niets bewaard', (await leerplannen(page)).find((l) => l.id === voor.id)?.goals.length === 1);

  // Het leerplan is intussen in een ander tabblad gewijzigd: niets overschrijven, wel een melding.
  await dialoog.locator('.dt-doel input').first().check();
  await page.evaluate((id) => {
    const alle = JSON.parse(localStorage.getItem('wf.curricula.v1') || '[]');
    const lp = alle.find((l) => l.id === id);
    lp.updatedAt += 1;
    lp.title += ' (elders gewijzigd)';
    localStorage.setItem('wf.curricula.v1', JSON.stringify(alle));
  }, voor.id);
  await dialoog.getByRole('button', { name: 'Toevoegen' }).click();
  await sleep(300);
  const elders = (await leerplannen(page)).find((l) => l.id === voor.id);
  check('een leerplan dat intussen elders gewijzigd is, wordt niet overschreven en het venster zegt het',
    (await dialoog.getByRole('alert').innerText().catch(() => '')).includes('intussen op een andere plaats gewijzigd')
    && elders?.goals.length === 1 && elders.title.endsWith('(elders gewijzigd)'));
  await page.evaluate((o) => {
    const alle = JSON.parse(localStorage.getItem('wf.curricula.v1') || '[]');
    alle.find((l) => l.id === o.id).title = o.titel;
    localStorage.setItem('wf.curricula.v1', JSON.stringify(alle));
  }, { id: voor.id, titel: voor.title });
  await page.keyboard.press('Escape');
  await sleep(300);
  await knop.click();
  await dialoog.locator('.dt-doel').first().waitFor({ timeout: 15000 });

  // Met keuze.
  const gekozenTekst = (await dialoog.locator('.dt-doel .dt-doel-tekst > span').first().innerText()).trim();
  await dialoog.locator('.dt-doel input').first().check();
  check('de teller telt 1', /^1 van \d+ doel(en)? gekozen$/.test((await dialoog.locator('.dt-teller').innerText()).trim()));
  await dialoog.getByRole('button', { name: 'Toevoegen' }).click();
  await sleep(500);
  check('na "Toevoegen" sluit het venster', (await page.getByRole('dialog').count()) === 0);
  check('een melding: "1 doel toegevoegd. Het staat bij \'nog niet\' …"', (await page.locator('.toast').allInnerTexts()).some((t) => t.includes("1 doel toegevoegd. Het staat bij 'nog niet' tot je het aan een sectie hangt.")));
  check('de focus staat weer op de knop', (await focusTekst(page)).includes('Doel toevoegen'));
  const na = (await leerplannen(page)).find((l) => l.id === voor.id);
  const cursus = (await cursussen(page)).find((c) => c.id === cursusId);
  check('het leerplan heeft nu 2 doelen met hetzelfde id (geen extra leerplan erbij)', na?.goals.length === 2 && (await leerplannen(page)).filter((l) => l.title === voor.title).length === 1);
  const oudDoel = na?.goals.find((g) => g.id === voor.goals[0].id);
  const nieuwDoel = na?.goals.find((g) => g.id !== voor.goals[0].id);
  check('het eerste doel is ongewijzigd (code, tekst en id)', oudDoel?.code === eersteCode && oudDoel?.text === eersteTekst);
  check('het nieuwe doel heeft de gekozen tekst en een andere code', nieuwDoel?.text === gekozenTekst && nieuwDoel?.code !== eersteCode);
  check('de cursus wijst nog naar dat leerplan', cursus?.curriculumId === voor.id);
  // Het nieuwe doel is meteen te kiezen op een sectie: het staat in de lijst met suggesties.
  const nieuweCode = nieuwDoel.code;
  check('het nieuwe doel staat in de suggesties van "Leerplandoelen (codes)"', (await page.locator('datalist option').evaluateAll((o, c) => o.some((x) => x.getAttribute('value') === c), nieuweCode)));
  await page.getByLabel('Leerplandoelen (codes)').fill(nieuweCode);
  await page.getByLabel('Leerplandoelen (codes)').press('Enter');
  const chip = page.getByLabel('Gekoppelde leerplandoelen').locator('li').first();
  check('het nieuwe doel is aan een sectie te hangen, met zijn tekst', (await chip.count()) === 1 && !(await chip.innerText()).includes('onbekende code'));
  await sleep(1200); // de autosave
  check('de autosave van de editor liet het uitgebreide leerplan en de cursus ongemoeid',
    (await leerplannen(page)).find((l) => l.id === voor.id)?.goals.length === 2
    && (await cursussen(page)).find((c) => c.id === cursusId)?.curriculumId === voor.id
    && (await cursussen(page)).find((c) => c.id === cursusId)?.chapters.some((h) => h.sections.some((x) => (x.goalCodes ?? []).includes(nieuweCode))));
  // Alles wat kan, erbij: daarna de melding dat alles erin zit is niet vereist; wel: geen fouten.
  await browser.close();
}

{
  // Twee cursussen delen een leerplan: een kopie voor de cursus waarin het doel komt.
  const { browser, page } = await openMetMatrix();
  const goClean = async (h) => { await page.goto(`${BASE}/#${h}`, { waitUntil: 'networkidle' }); await sleep(400); };
  const a = await maakCursusMet1Doel(page, goClean);
  const b = await maakCursusMet1Doel(page, goClean);
  const cs = await cursussen(page);
  const ca = cs.find((c) => c.id === a);
  const cb = cs.find((c) => c.id === b);
  check('opstelling: twee cursussen delen één leerplan met 1 doel', a !== b && !!ca?.curriculumId && ca.curriculumId === cb?.curriculumId && (await leerplannen(page)).find((l) => l.id === ca.curriculumId)?.goals.length === 1);
  const gedeeld = ca.curriculumId;
  await goClean(`/cursus/bewerk/${a}`);
  await page.getByRole('button', { name: 'Doel toevoegen' }).click();
  const dialoog = page.getByRole('dialog', { name: 'Een doel toevoegen' });
  await dialoog.locator('.dt-doel').first().waitFor({ timeout: 15000 });
  await dialoog.locator('.dt-doel input').first().check();
  await dialoog.getByRole('button', { name: 'Toevoegen' }).click();
  await sleep(600);
  const toasts = (await page.locator('.toast').allInnerTexts()).join(' | ');
  check('de melding vertelt dat de andere cursus blijft zoals ze was', toasts.includes('1 doel toegevoegd.') && toasts.includes('Een andere cursus gebruikte dezelfde doelen. Die cursus blijft zoals ze was.'));
  await sleep(1200);
  const na = await cursussen(page);
  const lp = await leerplannen(page);
  const nieuweA = na.find((c) => c.id === a);
  const nieuweB = na.find((c) => c.id === b);
  const lpA = lp.find((l) => l.id === nieuweA?.curriculumId);
  const lpB = lp.find((l) => l.id === nieuweB?.curriculumId);
  check('cursus A heeft een eigen leerplan (ander id) met 2 doelen', nieuweA?.curriculumId !== gedeeld && lpA?.goals.length === 2);
  check('de kopie draagt de titel "leerplan · cursus"', typeof lpA?.title === 'string' && lpA.title.includes(' · ') && lp.filter((l) => l.title === lpA.title).length === 1);
  check('cursus B houdt haar leerplan met 1 doel', nieuweB?.curriculumId === gedeeld && lpB?.goals.length === 1);
  check('het oorspronkelijke doel staat in de kopie met dezelfde code en tekst', !!lpA?.goals.some((g) => g.code === lpB?.goals[0]?.code && g.text === lpB?.goals[0]?.text));

  // 390 pixels: het venster scrolt niet zijwaarts.
  await page.setViewportSize({ width: 390, height: 844 });
  await sleep(300);
  await page.getByRole('button', { name: 'Doel toevoegen' }).click();
  await page.getByRole('dialog', { name: 'Een doel toevoegen' }).locator('.dt-doel').first().waitFor({ timeout: 15000 }).catch(() => {});
  check('venster op 390 px: geen zijwaarts scrollen', await geenZijwaarts(page));
  check('venster op 390 px: de inhoud past in het venster', await page.evaluate(() => {
    const m = document.querySelector('[role="dialog"]');
    return !!m && m.scrollWidth <= m.clientWidth + 1;
  }));
  await page.keyboard.press('Escape');
  await sleep(300);
  await browser.close();
}

console.log('Fouten in de console of op de pagina');
check(`geen console- of paginafouten${fouten.length ? `: ${fouten.slice(0, 3).join(' | ')}` : ''}`, fouten.length === 0);

if (failures > 0) {
  console.log(`\n${failures} check(s) mislukt`);
  process.exit(1);
}
console.log('\nALLE CHECKS GESLAAGD');
