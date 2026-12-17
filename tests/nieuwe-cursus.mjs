// Browsertest voor de ingang "Nieuwe cursus" (docs/NIEUWE-CURSUS.md § 6, pakket NC-2): draait tegen een preview-build.
//
//   npm run build && node node_modules/vite/bin/vite.js preview --port 4173 --strictPort &
//   SMOKE_BASE=http://localhost:4173 PW_CHROMIUM=/opt/pw-browsers/chromium node tests/nieuwe-cursus.mjs
//
// Scenario's op de nagebootste matrix van tests/fixtures/structuur/uit/ (1A = G-0307, twee richtingen van de 2de graad) en
// "1B" op de echte matrix. Eindigt met "ALLE CHECKS GESLAAGD" of een exitcode ongelijk aan 0.

import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const BASE = process.env.SMOKE_BASE || 'http://localhost:4173';
const RT_FIXTURES = new URL('./fixtures/structuur/uit/', import.meta.url);
const RT_KW_FIXTURES = new URL('./fixtures/kwalificaties/uit/', import.meta.url);
const errors = [];
let failures = 0;
function check(name, cond) {
  if (cond) console.log(`  ✓ ${name}`);
  else { console.log(`  ✗ FAIL: ${name}`); failures++; }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });

/** Een eigen context zonder service worker; met `fixtures` serveert een route de nagebootste matrix (404 voor wat er niet is). */
async function rtOpen(label, { fixtures, kwalificaties = false, breedte = 1000 }) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: breedte, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`pageerror(${label}): ${e.message}`));
  p.on('console', (m) => {
    if (m.type() !== 'error' || /ERR_CERT_AUTHORITY_INVALID|Failed to load resource/.test(m.text())) return;
    errors.push(`console(${label}): ${m.text()}`);
  });
  if (fixtures) {
    await p.route('**/leerplannen/structuur/**', (r) => {
      const rest = decodeURIComponent(new URL(r.request().url()).pathname.split('/leerplannen/structuur/')[1] ?? '');
      let body = null;
      if (/^[\w./-]+$/.test(rest) && !rest.includes('..')) { try { body = readFileSync(new URL(rest, RT_FIXTURES)); } catch { body = null; } }
      if (body === null) return r.fulfill({ status: 404, contentType: 'text/plain', body: 'niet gevonden' });
      return r.fulfill({ status: 200, contentType: 'application/json', body });
    });
  }
  // De nagebootste beroepskwalificaties (praktijk); wat er niet staat, is een 404. `kwVerzoeken` telt elk verzoek naar de map.
  const kwVerzoeken = [];
  if (kwalificaties) {
    p.on('request', (r) => { if (/\/leerplannen\/kwalificaties\//.test(r.url())) kwVerzoeken.push(r.url()); });
    await p.route('**/leerplannen/kwalificaties/**', (r) => {
      const rest = decodeURIComponent(new URL(r.request().url()).pathname.split('/leerplannen/kwalificaties/')[1] ?? '');
      let body = null;
      if (/^[\w./-]+$/.test(rest) && !rest.includes('..')) { try { body = readFileSync(new URL(rest, RT_KW_FIXTURES)); } catch { body = null; } }
      if (body === null) return r.fulfill({ status: 404, contentType: 'text/plain', body: 'niet gevonden' });
      return r.fulfill({ status: 200, contentType: 'application/json', body });
    });
  }
  const go = async (hash) => { await p.goto(BASE + hash, { waitUntil: 'networkidle' }); await sleep(400); };
  return { ctx, p, go, kwVerzoeken };
}

const tekst = (p) => p.locator('.nc-pagina').innerText();
const stapUrl = (p) => new URL(p.url().replace('#/', '')).searchParams.get('stap');
const cursussen = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('wf.courses.v1') || '[]'));
const leerplannen = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('wf.curricula.v1') || '[]'));
const geenScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1);
const verder = (p) => p.getByRole('button', { name: /^Verder$/ }).click();

async function kiesKlas(p, typ, label) {
  await p.getByLabel('Typ je klas').fill(typ);
  const knop = p.getByRole('button', { name: label, exact: true });
  await knop.waitFor({ timeout: 8000 });
  await knop.click();
}
async function vulVak(p, vak, onderwerp) {
  await p.getByLabel('Vak', { exact: true }).fill(vak);
  if (onderwerp) await p.getByLabel(/^Onderwerp/).fill(onderwerp);
}
const gekozenTeller = async (p) => (await p.locator('.nc-teller').innerText()).trim();

// ── (a) één klas, vak en onderwerp, voorgestelde doelen, lege opbouw ─────────
console.log('(a) 1A, wiskunde, breuken: lege opbouw');
{
  const { ctx, p, go } = await rtOpen('a', { fixtures: true });
  await go('/#/cursussen/nieuw');
  check('de pagina heeft één h1 "Nieuwe cursus" en de vraag als h2', (await p.locator('h1').count()) === 1 && (await p.locator('h1').innerText()) === 'Nieuwe cursus' && (await p.locator('h2').first().innerText()) === 'Voor welke klas?');
  check('bovenaan staat "Stap 1 van 4"', /Stap 1 van 4/.test(await tekst(p)));
  await p.getByRole('button', { name: /^Verder$/ }).click();
  check('"Verder" zonder klas geeft "Kies eerst een klas."', /Kies eerst een klas\./.test(await tekst(p)));
  await p.getByLabel('Typ je klas').fill('1A');
  await p.getByRole('button', { name: '1ste leerjaar A', exact: true }).waitFor();
  await p.getByLabel('Typ je klas').press('Enter');
  check('Enter kiest het eerste voorstel: een etiket "1A" met "Verwijder 1A"', (await p.getByRole('button', { name: 'Verwijder 1A' }).count()) === 1);
  check('de knop "Nog een klas toevoegen" staat er', (await p.getByRole('button', { name: 'Nog een klas toevoegen' }).count()) === 1);
  await verder(p);
  await p.getByLabel('Vak', { exact: true }).waitFor();
  check('de stap staat in de url (?stap=vak)', stapUrl(p) === 'vak');
  await p.getByRole('button', { name: /^Verder$/ }).click();
  check('"Verder" zonder vak geeft "Vul eerst je vak in."', /Vul eerst je vak in\./.test(await tekst(p)));
  await vulVak(p, 'wiskunde', 'breuken');
  await p.getByText(/We vonden \d+ doelen voor wiskunde\./).waitFor({ timeout: 15000 });
  check('onder het vak staat het aantal gevonden doelen', true);
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  check('stap 3: de doelen die bij het onderwerp passen zijn aangevinkt', /^[1-9]\d* van \d+ doelen gekozen$/.test(await gekozenTeller(p)) && (await p.getByRole('group', { name: 'Past bij je onderwerp' }).count()) === 1);
  const aantal = Number((await gekozenTeller(p)).split(' ')[0]);
  check('de groepen "Past bij je onderwerp" en "Andere doelen van wiskunde" staan er', /Andere doelen van wiskunde/.test(await tekst(p)));
  await p.getByRole('button', { name: 'Niets aanvinken' }).click();
  check('"Niets aanvinken" zet de teller op 0 en de knop heet "Verder zonder doelen"', /^0 van/.test(await gekozenTeller(p)) && (await p.getByRole('button', { name: 'Verder zonder doelen' }).count()) === 1);
  await p.getByRole('button', { name: 'Alles aanvinken' }).click();
  const alles = Number((await gekozenTeller(p)).split(' ')[0]);
  check('"Alles aanvinken" vinkt alle doelen aan', alles > aantal);
  await p.getByRole('button', { name: 'Niets aanvinken' }).click();
  await p.getByLabel('Zoek in de doelen').fill('breuk');
  await sleep(200);
  await p.locator('.nc-doel input').first().check();
  await p.getByLabel('Zoek in de doelen').fill('');
  check('zelf één doel aanvinken telt 1', /^1 van/.test(await gekozenTeller(p)));
  await verder(p);
  await p.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  check('stap 4: de lege opbouw staat gekozen; geen AI-keuze zonder sleutel', await p.getByRole('radio', { name: /Met een lege opbouw/ }).isChecked() && (await p.getByRole('radio', { name: /AI-cursusbouwer/ }).count()) === 0);
  check('"Met oefeningen die je al hebt" is uitgeschakeld met uitleg', (await p.getByRole('radio', { name: /Met oefeningen die je al hebt/ }).isDisabled()) && /Je hebt nog geen oefeningen/.test(await tekst(p)));
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor({ timeout: 15000 });
  const t = await tekst(p);
  check('stap 5: het overzicht toont klas, vak, titel, doelen en begin', /1A/.test(t) && /wiskunde/.test(t) && /1 doel gekozen/.test(t) && /Met een lege opbouw/.test(t));
  check('de titel is het onderwerp met een hoofdletter', (await p.getByLabel('Titel').inputValue()) === 'Breuken');
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 15000 });
  const toastTekst = await p.locator('.toast').first().innerText().catch(() => '');
  await sleep(500);
  const cs = (await cursussen(p)).filter((c) => c.title === 'Breuken');
  check('de cursus opent in de editor en staat bewaard', cs.length === 1);
  check('de cursus draagt de doelgroep van 1A en een leerplan met 1 doel', cs[0]?.doelgroep?.groep === 'G-0307' && !cs[0].doelgroep.ook && cs[0].curriculumId && (await leerplannen(p)).some((l) => l.id === cs[0].curriculumId && l.goals.length === 1));
  check('de stand in sessionStorage is gewist', await p.evaluate(() => sessionStorage.getItem('wf.nieuwecursus.v1')) === null);
  check('een melding met de telling verscheen', /Cursus gemaakt\. 1 doel: 0 uitgewerkt, 1 gepland, 0 nog niet\./.test(toastTekst));
  // Aankomen (NC-3): de welkomstbalk één keer, en "Geef aan je klas" in de kop van de editor.
  await p.getByText(/Je cursus staat klaar\./).waitFor({ timeout: 15000 }).catch(() => {});
  check('in de editor staat één keer de welkomstbalk', (await p.getByText(/Je cursus staat klaar\./).count()) === 1);
  check('de knop "Geef aan je klas" staat in de editor', (await p.getByRole('button', { name: 'Geef aan je klas' }).count()) === 1);
  await p.getByRole('button', { name: 'Sluiten' }).first().click();
  check('"Sluiten" haalt de balk weg', (await p.getByText(/Je cursus staat klaar\./).count()) === 0);
  // (h) de startpagina bij terugkeer
  await go('/#/');
  const groot = p.getByRole('link', { name: /Nieuwe cursus/ }).first();
  check('(h) startpagina bij terugkeer: een grote knop "Nieuwe cursus" boven "Snel maken"', (await groot.count()) === 1 && (await p.locator('.start-nieuwecursus').count()) === 1);
  await p.locator('.start-nieuwecursus').click();
  await p.getByLabel('Typ je klas').waitFor();
  check('(h) die knop opent de pagina', /cursussen\/nieuw/.test(p.url()));
  // het menu Nieuw
  await go('/#/widgets');
  await p.getByRole('button', { name: 'Nieuw maken' }).click();
  const items = await p.getByRole('menuitem').allInnerTexts();
  check('(h) menu Nieuw: "Nieuwe cursus" staat bovenaan', /^Nieuwe cursus/.test(items[0] ?? ''));
  check('(h) menu Nieuw: de groep "Gevorderd" met drie items', (await p.getByRole('group', { name: 'Gevorderd' }).getByRole('menuitem').count()) === 3 && /Lege cursus zonder doelen/.test(items.join('|')));
  await p.getByRole('menuitem', { name: /^Nieuwe cursus/ }).click();
  await p.getByLabel('Typ je klas').waitFor();
  check('(h) het menu leidt naar de pagina', /cursussen\/nieuw/.test(p.url()));
  await ctx.close();
}

// ── (b) twee klassen: doelgroep.ook ─────────────────────────────────────────
console.log('(b) twee klassen');
{
  const { ctx, p, go } = await rtOpen('b', { fixtures: true });
  await go('/#/cursussen/nieuw');
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await p.getByRole('button', { name: 'Nog een klas toevoegen' }).click();
  await kiesKlas(p, '3 Natuurwetenschappen', '3de jaar · Natuurwetenschappen');
  check('twee etiketten', (await p.locator('.nc-etiket').count()) === 2);
  await verder(p);
  await vulVak(p, 'wiskunde');
  await p.getByText(/We vonden \d+ doelen voor wiskunde\./).waitFor({ timeout: 15000 });
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  check('doelen die niet voor alle klassen gelden krijgen een etiket "alleen …"', (await p.locator('.nc-doel-etiket').count()) > 0 && /alleen/.test(await p.locator('.nc-doel-etiket').first().innerText()));
  await p.getByRole('button', { name: 'Alles aanvinken' }).click();
  await verder(p);
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 15000 });
  await sleep(400);
  const c = (await cursussen(p)).find((x) => x.doelgroep);
  check('(b) de cursus draagt doelgroep.ook met de tweede klas', c?.doelgroep?.groep === 'G-0307' && Array.isArray(c.doelgroep.ook) && c.doelgroep.ook.length === 1 && c.doelgroep.ook[0].groep === 'G-0193');
  // De cursus staat in de cursuslijst van elke klas: ook op de richtingpagina van de tweede klas, met het jaar van die klas.
  await go('/#/cursussen/richtingen/G-0193?jaar=3');
  const lijstB = p.locator('section[aria-labelledby="ri-cursussen-kop"]');
  const rijB = lijstB.locator('.ri-item', { hasText: c.title });
  await rijB.waitFor({ timeout: 20000 }).catch(() => {});
  check('(b) de cursus staat onder "Cursussen voor deze richting" van de tweede klas, met "3de jaar"', (await rijB.count()) === 1 && /3de jaar/.test(await rijB.innerText().catch(() => '')));
  // In de editor staat de tweede klas bij de studierichting.
  await go(`/#/cursus/bewerk/${c.id}`);
  await p.getByRole('button', { name: 'Instellingen' }).click();
  const ookB = p.locator('.rc-ook li');
  await ookB.first().waitFor({ timeout: 8000 }).catch(() => {});
  check('(b) de editor toont "Ook voor: Natuurwetenschappen · 3de jaar" met "Haal weg"', (await ookB.count()) === 1 && /Ook voor: Natuurwetenschappen · 3de jaar/.test(await ookB.first().innerText().catch(() => ''))
    && (await ookB.getByRole('button', { name: /^Haal weg/ }).count()) === 1);
  check('(b) met meer klassen heet "Geen richting" in de editor "Haal alle klassen weg"',
    (await p.getByRole('button', { name: 'Haal alle klassen weg' }).count()) === 1 && (await p.getByRole('button', { name: 'Geen richting' }).count()) === 0);
  // De kaart op de cursuspagina zegt dat er nog een klas is.
  await go('/#/cursussen');
  const kaartB = p.locator(`#cursus-${c.id} .rc-doelgroep`);
  await kaartB.waitFor({ timeout: 15000 }).catch(() => {});
  check('(b) de kaart op de cursuspagina zegt "en 1 andere klas"', /en 1 andere klas$/.test((await kaartB.innerText().catch(() => '')).trim()));
  // "Haal weg uit deze richting" haalt alleen die klas weg: de eerste klas blijft.
  await go('/#/cursussen/richtingen/G-0193?jaar=3');
  await rijB.waitFor({ timeout: 20000 }).catch(() => {});
  await rijB.getByRole('button', { name: /^Haal weg uit deze richting/ }).click();
  await sleep(500);
  const na = (await cursussen(p)).find((x) => x.id === c.id);
  check('(b) "Haal weg uit deze richting" haalt alleen de tweede klas weg: de eerste klas en het vak blijven',
    (await rijB.count()) === 0 && na?.doelgroep?.groep === 'G-0307' && na.doelgroep.ook === undefined && na.doelgroep.vak === c.doelgroep.vak && na.curriculumId === c.curriculumId);
  await ctx.close();
}

// ── (c) zonder klas en zonder doelen ────────────────────────────────────────
console.log('(c) verder zonder klas / zonder doelen');
{
  const { ctx, p, go } = await rtOpen('c', { fixtures: true });
  await go('/#/cursussen/nieuw');
  await p.getByRole('button', { name: /^Verder zonder klas/ }).click();
  await p.getByLabel('Vak', { exact: true }).waitFor();
  check('zonder klas telt de wizard drie stappen: "Stap 2 van 3" bij het vak', /Stap 2 van 3/.test(await tekst(p)));
  await vulVak(p, 'Aardrijkskunde');
  await verder(p);
  await p.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  check('zonder klas slaat de wizard de stap met de doelen over', stapUrl(p) === 'begin');
  check('zonder klas: "Stap 3 van 3" bij de startvorm, en geen belofte over doelen of een klas', /Stap 3 van 3/.test(await tekst(p))
    && !/met je doelen erbij|je klas en je doelen gaan mee/.test(await tekst(p)));
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  check('het overzicht noemt "Geen klas" en "Zonder doelen is er geen telling."', /Geen klas/.test(await tekst(p)) && /Zonder doelen is er geen telling\./.test(await tekst(p)));
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 15000 });
  await sleep(400);
  const balkC = p.locator('.course-editor-welkom');
  await balkC.waitFor({ timeout: 8000 }).catch(() => {});
  check('zonder doelen belooft de welkomstbalk geen doelen', (await balkC.innerText().catch(() => '')).includes("Je cursus staat klaar. Vul de secties in. Klaar? Klik op 'Geef aan je klas'."));
  let cs = (await cursussen(p)).filter((x) => x.title === 'Aardrijkskunde');
  check('(c) een cursus zonder leerplan en zonder doelgroep', cs.length === 1 && !cs[0].curriculumId && !cs[0].doelgroep);
  // Verder zonder doelen, wel met klas
  await go('/#/cursussen/nieuw?stap=klas');
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await verder(p);
  await vulVak(p, 'wiskunde', 'Meetkunde');
  await p.getByText(/We vonden \d+ doelen/).waitFor({ timeout: 15000 });
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  await p.getByRole('button', { name: 'Niets aanvinken' }).click();
  await p.getByRole('button', { name: 'Verder zonder doelen' }).click();
  await p.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 15000 });
  await sleep(400);
  cs = (await cursussen(p)).filter((x) => x.title === 'Meetkunde');
  check('(c) "Verder zonder doelen": geen leerplan, wel de doelgroep van 1A', cs.length === 1 && !cs[0].curriculumId && cs[0].doelgroep?.groep === 'G-0307');
  await ctx.close();
}

// ── (d) herladen halverwege, (e) Wijzig en terug, (f) onbegrepen klas ──────
console.log('(d, e, f) herladen, wijzigen, onbegrepen klas');
{
  const { ctx, p, go } = await rtOpen('d', { fixtures: true });
  await go('/#/cursussen/nieuw');
  await p.getByLabel('Typ je klas').fill('qqqzzz');
  await p.locator('.nc-melding', { hasText: /We vonden geen klas bij 'qqqzzz'/ }).waitFor({ timeout: 8000 });
  check('(f) een schermlezer krijgt bij nul voorstellen dezelfde uitleg', /We vonden geen klas bij 'qqqzzz'/.test(await p.locator('p.sr-only[role="status"]').innerText()));
  check('(f) een onbegrepen klas geeft de melding met een tip', /bv\. '5 onthaal'/.test(await tekst(p)));
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await verder(p);
  await vulVak(p, 'wiskunde', 'breuken');
  await p.getByText(/We vonden \d+ doelen/).waitFor({ timeout: 15000 });
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  await p.reload({ waitUntil: 'networkidle' });
  await sleep(300);
  check("(d) herladen: \"Je was bezig met 'Breuken'.\" als h2", (await p.locator('h2').first().innerText()) === "Je was bezig met 'Breuken'.");
  await p.getByRole('button', { name: 'Verder gaan' }).click();
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  check('(d) "Verder gaan" komt op de stap met de doelen', stapUrl(p) === 'doelen' && /^[1-9]\d* van/.test(await gekozenTeller(p)));
  await verder(p);
  await p.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  await p.getByRole('link', { name: 'Wijzig het vak' }).click();
  await p.getByLabel('Vak', { exact: true }).waitFor();
  check('(e) "Wijzig" gaat naar ?stap=vak&terug=klopt', stapUrl(p) === 'vak' && /terug=klopt/.test(p.url()));
  await p.getByLabel(/^Onderwerp/).fill('Procenten');
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  check('(e) "Verder" brengt terug op het overzicht, met de nieuwe titel', stapUrl(p) === 'klopt' && (await p.getByLabel('Titel').inputValue()) === 'Procenten');
  // Een eigen keuze van doelen overleeft "Wijzig het vak" als het vak na wat typen weer hetzelfde is.
  await p.getByRole('link', { name: 'Wijzig de doelen' }).click();
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  await p.getByRole('button', { name: 'Alles aanvinken' }).click();
  const alle = Number((await gekozenTeller(p)).match(/^(\d+) van/)?.[1]);
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  const telOverzicht = async () => Number((await p.locator('.nc-overzicht').innerText()).match(/(\d+) doel(en)? gekozen/)?.[1]);
  const voor = await telOverzicht();
  await p.getByRole('link', { name: 'Wijzig het vak' }).click();
  await p.getByLabel('Vak', { exact: true }).fill('wiskundex');
  await p.getByLabel('Vak', { exact: true }).fill('wiskunde');
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  await p.waitForFunction(() => /doel(en)? gekozen/.test(document.querySelector('.nc-overzicht')?.textContent ?? ''), null, { timeout: 15000 }).catch(() => {});
  check('(e) vak getypt en teruggezet: de eigen keuze van doelen blijft', stapUrl(p) === 'klopt' && alle > 1 && voor === alle && (await telOverzicht()) === alle);
  await p.goBack();
  await sleep(300);
  check('(e) de browserknop Terug werkt', stapUrl(p) === 'vak');
  await p.getByLabel('Vak', { exact: true }).fill('nederlands');
  await verder(p);
  await sleep(300);
  check('(e) een ander vak: eerst de doelen opnieuw bekijken', stapUrl(p) === 'doelen' && /terug=klopt/.test(p.url()));
  // Een stand met alleen een klas: een stap die nog niet mag (?stap=klopt) springt naar de eerste open stap.
  await p.evaluate(() => sessionStorage.setItem('wf.nieuwecursus.v1', JSON.stringify({ v: 1, klassen: [{ groep: 'G-0307', titel: 'Eerste leerjaar A', soort: 'so', graad: 1, jaar: 1 }] })));
  await p.goto(BASE + '/#/cursussen/nieuw?stap=klopt');
  await p.reload({ waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Verder gaan' }).click();
  await p.getByLabel('Vak', { exact: true }).waitFor();
  check('een stap die nog niet mag springt naar de eerste open stap', stapUrl(p) === 'vak');
  await p.reload({ waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Opnieuw beginnen' }).click();
  await p.getByLabel('Typ je klas').waitFor();
  check('"Opnieuw beginnen" wist de keuze en start bij de klas', stapUrl(p) === 'klas' && await p.evaluate(() => sessionStorage.getItem('wf.nieuwecursus.v1')) === null);
  await ctx.close();
}

// ── Word of pdf: leerplan bewaard, navigatie naar de importpagina ────────────
console.log('Word of pdf');
{
  const { ctx, p, go } = await rtOpen('import', { fixtures: true });
  await go('/#/cursussen/nieuw');
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await verder(p);
  await vulVak(p, 'wiskunde', 'breuken');
  await p.getByText(/We vonden \d+ doelen/).waitFor({ timeout: 15000 });
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  await verder(p);
  await p.getByRole('radio', { name: /Vanuit Word of pdf/ }).check();
  await verder(p);
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await p.getByRole('button', { name: 'Kies je bestand' }).click();
  await p.waitForURL(/#\/importeren/, { timeout: 15000 });
  check('Word of pdf: de importpagina opent en het leerplan met de doelen is bewaard', (await leerplannen(p)).some((l) => l.goals.length >= 1) && (await cursussen(p)).every((c) => c.title !== 'Breuken'));
  // Aankomen (NC-3): de importpagina weet van de klas en de doelen.
  await p.getByTestId('nieuwe-cursus-melding').waitFor({ timeout: 15000 }).catch(() => {});
  check('Word of pdf: de importpagina meldt dat de klas en de doelen meegaan', /Je klas en je \d+ doel(en)? gaan mee/.test(await p.getByTestId('nieuwe-cursus-melding').innerText().catch(() => '')));
  check('Word of pdf: de keuzes blijven staan tot de cursus uit het bestand gemaakt is', await p.evaluate(() => sessionStorage.getItem('wf.nieuwecursus.v1')) !== null);
  // Met een klas maar zonder doelen gaan de klas en de titel toch mee.
  await go('/#/cursussen/nieuw');
  await p.getByRole('button', { name: 'Opnieuw beginnen' }).click();
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await verder(p);
  await vulVak(p, 'wiskunde', 'Kansen');
  await p.getByText(/We vonden \d+ doelen/).waitFor({ timeout: 15000 });
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  await p.getByRole('button', { name: 'Niets aanvinken' }).click();
  await p.getByRole('button', { name: 'Verder zonder doelen' }).click();
  await p.getByRole('radio', { name: /Vanuit Word of pdf/ }).check();
  await verder(p);
  const lpVoor = (await leerplannen(p)).length;
  await p.getByRole('button', { name: 'Kies je bestand' }).click();
  await p.waitForURL(/#\/importeren/, { timeout: 15000 });
  await p.getByTestId('nieuwe-cursus-melding').waitFor({ timeout: 15000 }).catch(() => {});
  check('Word of pdf zonder doelen: de importpagina meldt dat de klas meegaat, en er komt geen leerplan bij',
    /^Je klas gaat mee naar de cursus/.test((await p.getByTestId('nieuwe-cursus-melding').innerText().catch(() => '')).trim()) && (await leerplannen(p)).length === lpVoor);
  await ctx.close();
}

// ── 1B op de echte matrix ───────────────────────────────────────────────────
console.log('1B op de echte matrix');
{
  const { ctx, p, go } = await rtOpen('echt', { fixtures: false });
  await go('/#/cursussen/nieuw');
  await kiesKlas(p, '1B', '1ste leerjaar B');
  check('"1B" vindt "1ste leerjaar B" met etiket "1B"', (await p.getByRole('button', { name: 'Verwijder 1B' }).count()) === 1);
  await verder(p);
  await vulVak(p, 'wiskunde', 'breuken');
  await p.getByText(/We vonden \d+ doelen voor wiskunde\./).waitFor({ timeout: 20000 });
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 20000 });
  await verder(p);
  await verder(p);
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 20000 });
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 20000 });
  await sleep(400);
  const c = (await cursussen(p)).find((x) => x.doelgroep);
  check('(1B) de cursus is voor "Eerste leerjaar B" met jaar 1', /leerjaar B/.test(c?.doelgroep?.titel ?? '') && c.doelgroep.jaar === 1);
  await ctx.close();
}

// ── (g) 390 px: elke stap ───────────────────────────────────────────────────
console.log('(g) 390 px breed');
{
  const { ctx, p, go } = await rtOpen('smal', { fixtures: true, breedte: 390 });
  await go('/#/cursussen/nieuw');
  check('stap 1 scrolt niet zijwaarts', await geenScroll(p));
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await p.getByLabel('Typ je klas').fill('3 natuur').catch(() => {});
  check('stap 1 met etiket scrolt niet zijwaarts', await geenScroll(p));
  await verder(p);
  await vulVak(p, 'wiskunde', 'breuken');
  await p.getByText(/We vonden \d+ doelen/).waitFor({ timeout: 15000 });
  check('stap 2 scrolt niet zijwaarts', await geenScroll(p));
  await verder(p);
  await p.getByText(/van \d+ doelen gekozen/).waitFor({ timeout: 15000 });
  check('stap 3 scrolt niet zijwaarts', await geenScroll(p));
  const kleine = await p.evaluate(() => [...document.querySelectorAll('.nc-pagina button, .nc-pagina a, .nc-pagina summary, .nc-doel')].filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 43.5).length);
  check('alle tikdoelen zijn minstens 44 px hoog', kleine === 0);
  await verder(p);
  await p.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  check('stap 4 scrolt niet zijwaarts', await geenScroll(p));
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  check('stap 5 scrolt niet zijwaarts', await geenScroll(p));
  await go('/#/');
  await p.getByRole('button', { name: 'Nieuw maken' }).click();
  check('het menu Nieuw scrolt niet zijwaarts op 390 px', await geenScroll(p));
  await ctx.close();
}

// ── (h) eerste bezoek ───────────────────────────────────────────────────────
console.log('(h) eerste bezoek');
{
  const { ctx, p, go } = await rtOpen('eerst', { fixtures: true });
  await go('/#/');
  const links = await p.locator('.start-ctas a').allInnerTexts();
  check('de eerste knop bij een eerste bezoek is "Nieuwe cursus" (primair)', /Nieuwe cursus/.test(links[0] ?? '') && (await p.locator('.start-ctas a').first().getAttribute('class')).includes('btn-primary'));
  await p.locator('.start-ctas a').first().click();
  await p.getByLabel('Typ je klas').waitFor();
  check('die knop opent de pagina', /cursussen\/nieuw/.test(p.url()));
  await ctx.close();
}

// ── (i) praktijk: de competenties van het beroep (NC-4) ─────────────────────
console.log('(i) praktijk');
{
  const { ctx, p, go, kwVerzoeken } = await rtOpen('praktijk', { fixtures: true, kwalificaties: true });
  const vraag = p.getByRole('group', { name: 'Geef je een algemeen vak of praktijk?' });
  const praktijkRadio = p.getByRole('radio', { name: /Praktijk of een beroepsgericht vak/ });
  // De luie delen van praktijk: welke chunks de pagina wanneer ophaalt.
  const chunks = [];
  p.on('request', (r) => { const m = /\/assets\/(BkKeuze|CompetentiesStap|CompetentiesLijst|PraktijkVraag)-/.exec(r.url()); if (m) chunks.push(m[1]); });
  await go('/#/cursussen/nieuw');
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await sleep(1200);
  check('(i) bij 1A (een klas zonder beroepskwalificaties) staat de vraag er niet', (await vraag.count()) === 0 && (await p.getByText('Praktijk kan voor één klas tegelijk.').count()) === 0);
  await p.getByRole('button', { name: 'Verwijder 1A' }).click();
  await p.getByLabel('Typ je klas').fill('3 dierlijke');
  const knop = p.getByRole('button', { name: /Assistent dierlijke productie/ }).first();
  await knop.waitFor({ timeout: 8000 });
  await knop.click();
  await vraag.waitFor({ timeout: 8000 });
  check('(i) bij een klas met beroepskwalificaties staat de vraag er, met "Een algemeen vak" als standaard', await p.getByRole('radio', { name: /Een algemeen vak/ }).isChecked() && !(await praktijkRadio.isChecked()));
  check('(i) beide keuzes hebben hun zin (Nederlands, wiskunde, PAV, Frans … en "Je kiest zo meteen uit de competenties van het beroep.")', /Nederlands, wiskunde, PAV, Frans/.test(await vraag.innerText()) && /Je kiest zo meteen uit de competenties van het beroep\./.test(await vraag.innerText()));
  check('(i) nog geen verzoek naar de beroepskwalificaties en nog geen BkKeuze (de vraag zelf is een eigen klein chunk)', kwVerzoeken.length === 0 && !chunks.includes('BkKeuze') && !chunks.includes('CompetentiesStap') && chunks.includes('PraktijkVraag'));

  // Praktijk kiezen en een tweede klas toevoegen: praktijk vervalt, met de melding.
  await praktijkRadio.check();
  check('(i) praktijk kiezen zet de stand op praktijk', await p.evaluate(() => JSON.parse(sessionStorage.getItem('wf.nieuwecursus.v1')).praktijk === true));
  await p.getByRole('button', { name: 'Nog een klas toevoegen' }).click();
  await kiesKlas(p, '1A', '1ste leerjaar A');
  await p.getByText('Praktijk kan voor één klas tegelijk.').waitFor({ timeout: 8000 });
  check('(i) een tweede klas: de vraag is weg en er staat "Praktijk kan voor één klas tegelijk."', (await vraag.count()) === 0 && await p.evaluate(() => JSON.parse(sessionStorage.getItem('wf.nieuwecursus.v1')).praktijk === false));
  await p.getByRole('button', { name: 'Verwijder 1A' }).click();
  await vraag.waitFor({ timeout: 8000 });
  check('(i) de tweede klas weghalen brengt de vraag terug, weer met "Een algemeen vak" gekozen', await p.getByRole('radio', { name: /Een algemeen vak/ }).isChecked());

  // De hele weg met praktijk.
  await praktijkRadio.check();
  await verder(p);
  await vulVak(p, 'Dierenverzorging', 'Stalhygiëne');
  await sleep(900);
  check('(i) stap 2: het vak blijft, maar de zin "We vonden N doelen voor …" verschijnt niet', /Dierenverzorging/.test(await p.getByLabel('Vak', { exact: true }).inputValue()) && !/We vonden/.test(await tekst(p)) && !/geen doelen/.test(await p.locator('.nc-telling').innerText()));
  await verder(p);
  await p.getByRole('heading', { level: 2, name: 'Welke competenties behandel je?' }).waitFor({ timeout: 8000 });
  check('(i) stap 3: de kop is "Welke competenties behandel je?"', stapUrl(p) === 'doelen');
  await p.locator('fieldset.rc-bk-groep').first().waitFor({ timeout: 20000 });
  const groepen = p.locator('fieldset.rc-bk-groep');
  check('(i) stap 3: de beroepskwalificaties van de klas staan er als groepen (twee in de fixtures); BkKeuze is nu pas opgehaald', (await groepen.count()) === 2 && chunks.includes('CompetentiesStap') && chunks.includes('BkKeuze'));
  check('(i) stap 3: zonder keuze heet de knop "Verder zonder doelen" en de teller zegt "0 competenties gekozen"', (await p.getByRole('button', { name: 'Verder zonder doelen' }).count()) === 1 && /^0 competenties gekozen$/.test((await p.locator('.nc-teller').innerText()).trim()));
  check('(i) stap 3: geen doelenlijst van minimumdoelen', (await p.locator('.nc-doel').count()) === 0 && (await p.getByLabel('Zoek in de doelen').count()) === 0);
  const eerste = groepen.first();
  const legende = (await eerste.locator('legend').innerText()).trim();
  const nAlle = Number(/(\d+) competenties/.exec(await eerste.locator('.rc-bk-alle').innerText())?.[1]);
  check(`(i) stap 3: "Alle ${nAlle} competenties" bij de eerste groep`, nAlle >= 2);
  await eerste.locator('.rc-bk-alle input').check();
  await p.getByText(`${nAlle} competenties gekozen`, { exact: true }).waitFor();
  // één competentie uitvinken: de valkuil van "alle"
  await eerste.locator('summary').click();
  await eerste.locator('.rc-bk-lijst input').first().uncheck();
  await p.getByText(`${nAlle - 1} competenties gekozen`, { exact: true }).waitFor();
  check(`(i) stap 3: één competentie uitvinken geeft "${nAlle - 1} competenties gekozen"`, true);
  check('(i) stap 3: geen set-id, competentiecode of groepnummer op het scherm', !/ODS_|bkc\d|G-0\d/.test(await tekst(p)));
  check('(i) de keuze staat per versie in de stand (sessionStorage)', await p.evaluate((n) => { const c = JSON.parse(sessionStorage.getItem('wf.nieuwecursus.v1')).competenties; return Object.values(c).flat().length === n; }, nAlle - 1));
  const gekozenTeksten = (await eerste.locator('.rc-bk-lijst label').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  const uitgevinkt = gekozenTeksten[0];
  await verder(p);
  await p.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  check('(i) overzicht: "Competenties" in plaats van "Doelen", met de telling', (await p.locator('.nc-regel dt', { hasText: /^Competenties$/ }).count()) === 1 && (await p.locator('.nc-regel dt', { hasText: /^Doelen$/ }).count()) === 0 && new RegExp(`${nAlle - 1} competenties gekozen`).test(await tekst(p)));
  check('(i) overzicht: het vak staat er nog en de titel is het onderwerp', /Dierenverzorging/.test(await tekst(p)) && (await p.getByLabel('Titel').inputValue()) === 'Stalhygiëne');
  check('(i) overzicht: de lijst met competenties is nog niet opgehaald', !chunks.includes('CompetentiesLijst'));
  await p.getByText('Toon de competenties').click();
  await p.locator('.nc-toon .nc-doellijst li').first().waitFor({ timeout: 15000 });
  const getoond = (await p.locator('.nc-toon .nc-doellijst li').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  check(`(i) overzicht: de uitklapper toont de ${nAlle - 1} gekozen competenties met hun tekst, zonder de uitgevinkte`, getoond.length === nAlle - 1 && !getoond.includes(uitgevinkt));
  check('(i) overzicht: het openen van de uitklapper haalt de lijst op', chunks.includes('CompetentiesLijst'));
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 20000 });
  const toastTekst = await p.locator('.toast').first().innerText().catch(() => '');
  await sleep(500);
  const cs = (await cursussen(p)).filter((c) => c.title === 'Stalhygiëne');
  const lp = (await leerplannen(p)).find((l) => l.id === cs[0]?.curriculumId);
  check('(i) de cursus opent in de editor en staat bewaard', cs.length === 1);
  check('(i) de doelgroep is die van de klas: G-0008, jaar 3, zonder "ook", het vak is wat de leerkracht typte', cs[0]?.doelgroep?.groep === 'G-0008' && cs[0].doelgroep.jaar === 3 && !cs[0].doelgroep.ook && cs[0].doelgroep.vak === 'Dierenverzorging');
  check(`(i) het leerplan draagt precies de ${nAlle - 1} gekozen competenties (methode beroepskwalificatie, nagekeken, elk doel met bkRefs)`, !!lp && lp.herkomst?.methode === 'beroepskwalificatie' && lp.controle?.status === 'gecontroleerd' && lp.goals.length === nAlle - 1 && lp.goals.every((g) => Array.isArray(g.bkRefs) && g.bkRefs.length === 1) && !lp.goals.some((g) => g.text.replace(/\s+/g, ' ').trim() === uitgevinkt));
  const secties = (cs[0]?.chapters ?? []).flatMap((h) => h.sections);
  check('(i) de lege opbouw: een sectie per competentie, elk met één doelcode van het leerplan', secties.length === nAlle - 1 && secties.every((sec) => sec.goalCodes?.length === 1 && lp?.goals.some((g) => g.code === sec.goalCodes[0])));
  check(`(i) de melding: "Cursus gemaakt. ${nAlle - 1} competenties: 0 uitgewerkt, ${nAlle - 1} gepland, 0 nog niet."`, toastTekst.includes(`Cursus gemaakt. ${nAlle - 1} competenties: 0 uitgewerkt, ${nAlle - 1} gepland, 0 nog niet.`));
  check('(i) de stand in sessionStorage is gewist', await p.evaluate(() => sessionStorage.getItem('wf.nieuwecursus.v1')) === null);

  await ctx.close();
}

// ── (i2) praktijk met de startvormen Word en eigen oefeningen, en geen beroepskwalificaties ──
console.log('(i2) praktijk: Word en oefeningen');
{
  const { ctx, p, go } = await rtOpen('praktijk2', { fixtures: true, kwalificaties: true });
  await go('/#/cursussen/nieuw');
  // Een eigen oefening: een kopie van een voorbeeld, onder een eigen titel.
  await p.evaluate(() => {
    const ws = JSON.parse(localStorage.getItem('wf.widgets.v1') || '[]');
    const bron = ws[0];
    if (bron) localStorage.setItem('wf.widgets.v1', JSON.stringify([...ws, { ...bron, id: 'eigen-1', title: 'Mijn eigen oefening', folderId: null }]));
  });
  await p.reload({ waitUntil: 'networkidle' });
  await p.getByLabel('Typ je klas').fill('3 dierlijke');
  await p.getByRole('button', { name: /Assistent dierlijke productie/ }).first().click();
  await p.getByRole('radio', { name: /Praktijk of een beroepsgericht vak/ }).check();
  await verder(p);
  await vulVak(p, 'Praktijk');
  await verder(p);
  await p.locator('fieldset.rc-bk-groep').first().waitFor({ timeout: 20000 });
  await p.locator('fieldset.rc-bk-groep').first().locator('.rc-bk-alle input').check();
  await verder(p);
  await p.getByRole('radio', { name: /Met oefeningen die je al hebt/ }).check();
  await p.getByLabel('Mijn eigen oefening').check();
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 20000 });
  await sleep(600);
  const c = (await cursussen(p)).find((x) => x.doelgroep?.groep === 'G-0008');
  check('(i2) oefeningen: het eerste hoofdstuk is "Oefeningen om mee te starten" zonder doelcodes en het tweede draagt de competenties', c?.chapters[0]?.title === 'Oefeningen om mee te starten' && c.chapters[0].sections.every((sec) => !sec.goalCodes?.length) && c.chapters.slice(1).flatMap((h) => h.sections).some((sec) => sec.goalCodes?.length === 1));
  check('(i2) oefeningen: de cursus hangt aan een leerplan met competenties', !!c?.curriculumId && (await leerplannen(p)).some((l) => l.id === c.curriculumId && l.herkomst?.methode === 'beroepskwalificatie'));

  // Word of pdf: het leerplan wordt bewaard, de importpagina opent.
  await go('/#/cursussen/nieuw');
  await p.getByRole('button', { name: 'Opnieuw beginnen' }).click().catch(() => {});
  await p.getByLabel('Typ je klas').fill('3 dierlijke');
  await p.getByRole('button', { name: /Assistent dierlijke productie/ }).first().click();
  await p.getByRole('radio', { name: /Praktijk of een beroepsgericht vak/ }).check();
  await verder(p);
  await vulVak(p, 'Praktijk', 'Voeding');
  await verder(p);
  await p.locator('fieldset.rc-bk-groep').first().waitFor({ timeout: 20000 });
  await p.locator('fieldset.rc-bk-groep').nth(1).locator('.rc-bk-alle input').check();
  await verder(p);
  await p.getByRole('radio', { name: /Vanuit Word of pdf/ }).check();
  await verder(p);
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await p.getByRole('button', { name: 'Kies je bestand' }).click();
  await p.waitForURL(/#\/importeren/, { timeout: 20000 });
  const bk = (await leerplannen(p)).filter((l) => l.herkomst?.methode === 'beroepskwalificatie');
  check('(i2) Word: de importpagina opent met een bewaard leerplan met competenties (twee BK-leerplannen op het toestel)', bk.length === 2 && (await cursussen(p)).every((x) => x.title !== 'Voeding'));
  await ctx.close();
}

// ── (i3) praktijk: "Verder zonder doelen" en 390 px ─────────────────────────
console.log('(i3) praktijk zonder keuze, 390 px');
{
  const { ctx, p, go } = await rtOpen('praktijk3', { fixtures: true, kwalificaties: true, breedte: 390 });
  await go('/#/cursussen/nieuw');
  await p.getByLabel('Typ je klas').fill('3 dierlijke');
  await p.getByRole('button', { name: /Assistent dierlijke productie/ }).first().click();
  await p.getByRole('group', { name: 'Geef je een algemeen vak of praktijk?' }).waitFor();
  check('(i) 390 px: stap 1 met de vraag scrolt niet zijwaarts', await geenScroll(p));
  const klein1 = await p.evaluate(() => [...document.querySelectorAll('.nc-praktijk .nc-keuze-rij')].filter((e) => e.getBoundingClientRect().height < 43.5).length);
  check('(i) 390 px: de keuzes van de vraag zijn minstens 44 px hoog', klein1 === 0);
  await p.getByRole('radio', { name: /Praktijk of een beroepsgericht vak/ }).check();
  await verder(p);
  await vulVak(p, 'Praktijk');
  await verder(p);
  await p.locator('fieldset.rc-bk-groep').first().waitFor({ timeout: 20000 });
  check('(i) 390 px: stap 3 met de competenties scrolt niet zijwaarts', await geenScroll(p));
  await p.locator('fieldset.rc-bk-groep').first().locator('summary').click();
  check('(i) 390 px: stap 3 met de lijst open scrolt niet zijwaarts', await geenScroll(p));
  const klein3 = await p.evaluate(() => [...document.querySelectorAll('.nc-pagina button, .nc-pagina a, .nc-pagina summary, .rc-bk-rij')].filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 43.5).length);
  check('(i) 390 px: alle tikdoelen in stap 3 zijn minstens 44 px hoog', klein3 === 0);
  await p.getByRole('button', { name: 'Verder zonder doelen' }).click();
  await p.getByRole('radio', { name: /Met een lege opbouw/ }).waitFor();
  await verder(p);
  await p.getByRole('button', { name: 'Maak de cursus' }).waitFor();
  check('(i) zonder competenties: het overzicht zegt "Zonder doelen is er geen telling."', /Zonder doelen is er geen telling\./.test(await tekst(p)));
  check('(i) 390 px: het overzicht scrolt niet zijwaarts', await geenScroll(p));
  await p.waitForFunction(() => !document.querySelector('button.btn-lg')?.disabled, null, { timeout: 15000 });
  await p.getByRole('button', { name: 'Maak de cursus' }).click();
  await p.waitForURL(/#\/cursus\/bewerk\//, { timeout: 20000 });
  await sleep(500);
  const c = (await cursussen(p)).find((x) => x.doelgroep?.groep === 'G-0008');
  check('(i) zonder competenties: een cursus zonder leerplan, wel met de doelgroep van de klas', !!c && !c.curriculumId && c.doelgroep.jaar === 3);
  await ctx.close();
}

await browser.close();
if (errors.length) { console.log('Fouten in de browser:'); for (const e of errors) console.log('  ' + e); failures += 1; }
if (failures) { console.log(`\n${failures} check(s) mislukt`); process.exit(1); }
console.log('\nALLE CHECKS GESLAAGD');
