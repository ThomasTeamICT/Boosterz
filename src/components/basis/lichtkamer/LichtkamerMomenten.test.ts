// De les-onderdelen van het poppenhuis (kleuter) en het lichtlabo (6de), LM-6, als statische opmaak: renderToStaticMarkup, zonder
// jsdom. Effecten draaien niet, dus de kijkdoos opent niet; wat hier telt is wat op het scherm komt te staan: namen van knoppen,
// labels, de koppen, het bord zonder naam of opslag, de kleuterhoek zonder invoerveld en met knoppen van 64 px, en de opslag.
// Het gedrag met effecten (timers, focus, 'Opnieuw (ander kind)', de klasvraag, de presentertoetsen) speelt de browserproef
// (tools/prototypes/lichtkamer/les-proef.html).

import { readFileSync, readdirSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHECKS_6, CHECKS_K, GORDIJNEN, STOFFEN, juisteIndex } from '../../../lib/basis/lichtkamer';
import {
  LEGE_STAND,
  METINGEN_PER_GORDIJN,
  OEFENING_VOLGORDE_6,
  OEFENING_VOLGORDE_K,
  beginBronnen,
  beginGordijn,
  beginGrootKlein,
  beginSpiegel,
  beginStoffen,
  bronnenReducer,
  gordijnReducer,
  grootKleinReducer,
  maakCheckMachine,
  oefeningTekst6,
  oefeningTekstKleuter,
  spiegelReducer,
  stoffenReducer,
  type GordijnActie,
  type SpiegelActie,
  type SpiegelLesToestand,
  type StoffenActie,
} from '../../../lib/basis/lichtkamer/les';
import { BronnenPaneel } from './BronnenPaneel';
import { CheckPaneel } from './CheckPaneel';
import { GordijnPaneel } from './GordijnPaneel';
import { GrootKleinPaneel } from './GrootKleinPaneel';
import { LichtkamerLes6de, type Scherm6 } from './LichtkamerLes6de';
import { LichtkamerLesKleuter, type KleuterScherm } from './LichtkamerLesKleuter';
import type { LesStand } from './LichtkamerLes';
import { SpiegelPaneel } from './SpiegelPaneel';
import { StoffenPaneel } from './StoffenPaneel';
import { SESSIE_SLEUTEL, leesSessie, maakKindBewijs, schrijfSessie, sessieSleutel } from './useKindBewijs';
import { useVoorlezen } from './useVoorlezen';
import { WatIkKan } from './WatIkKan';

const geen = () => undefined;
const toonK = (stand: LesStand, beginScherm?: KleuterScherm) => renderToStaticMarkup(createElement(LichtkamerLesKleuter, { stand, bewijs: null, beginScherm }));
const toon6 = (stand: LesStand, beginScherm?: Scherm6) => renderToStaticMarkup(createElement(LichtkamerLes6de, { stand, bewijs: null, beginScherm }));

const ENTITEITEN: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" };
const tekstVan = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|#x27);/g, (m) => ENTITEITEN[m] ?? m)
    .replace(/\s+/g, ' ')
    .trim();

/** Alle knoppen van een stuk html: de attributen en de binnenste tekst (zonder wat aria-hidden is). */
function knoppen(html: string): { attr: string; tekst: string }[] {
  return [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].map((m) => ({
    attr: m[1] as string,
    tekst: tekstVan((m[2] as string).replace(/<(span|svg)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, '')),
  }));
}
const naam = (k: { attr: string; tekst: string }) => (/aria-label="([^"]*)"/.exec(k.attr)?.[1] ?? k.tekst).trim();

const KLEUTER_SCHERMEN: [LesStand, KleuterScherm][] = [
  ['kind', 'keuze'],
  ['kind', 'wie-maakt-licht'],
  ['kind', 'licht-bij-de-beer'],
  ['kind', 'grote-en-kleine-schaduw'],
  ['kind', 'check'],
  ['kind', 'kan'],
  ['bord', 'wie-maakt-licht'],
  ['bord', 'licht-bij-de-beer'],
  ['bord', 'grote-en-kleine-schaduw'],
  ['uitproberen', 'keuze'],
  ['uitproberen', 'licht-bij-de-beer'],
  ['uitproberen', 'check'],
];
const ZESDE_SCHERMEN: [LesStand, Scherm6][] = [
  ['kind', 'keuze'],
  ['kind', 'stoffen-in-de-lichtstraal'],
  ['kind', 'onderzoek-gordijn'],
  ['kind', 'check'],
  ['kind', 'kan'],
  ['bord', 'stoffen-in-de-lichtstraal'],
  ['bord', 'onderzoek-gordijn'],
  ['uitproberen', 'keuze'],
  ['uitproberen', 'stoffen-in-de-lichtstraal'],
  ['uitproberen', 'check'],
];

describe('LichtkamerLesKleuter: de kleuterhoek', () => {
  it.each(KLEUTER_SCHERMEN)('%s, %s: geen enkel invoerveld, ook geen keuzelijst of tekstvak', (stand, scherm) => {
    expect(toonK(stand, scherm)).not.toMatch(/<(input|select|textarea)\b/);
  });

  it.each(KLEUTER_SCHERMEN)('%s, %s: geen naam, geen opslagknop, geen emoji en geen woord widget', (stand, scherm) => {
    const t = tekstVan(toonK(stand, scherm));
    expect(t).not.toMatch(/\b(naam|bewaar|bewaard|opslaan|inloggen|voornaam)\b/i);
    expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(t).not.toMatch(/widget/i);
  });

  it.each(KLEUTER_SCHERMEN)('%s, %s: elke knop heeft een toegankelijke naam en de klasse van 64 px (tegels van 96 px)', (stand, scherm) => {
    const lijst = knoppen(toonK(stand, scherm));
    expect(lijst.length).toBeGreaterThan(0);
    for (const k of lijst) {
      expect(naam(k), k.attr).not.toBe('');
      expect(k.attr, naam(k)).toMatch(/b-lkm-groot|b-lk-groot|b-lk-tegel/);
    }
  });

  it.each(KLEUTER_SCHERMEN)('%s, %s: geen eigen main of h1, hoogstens één h2', (stand, scherm) => {
    const html = toonK(stand, scherm);
    expect(html).not.toMatch(/<main\b/);
    expect(html).not.toMatch(/<h1\b/);
    expect((html.match(/<h2\b/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it('het keuzescherm: drie tegels van de oefeningen en de check, met Opnieuw (ander kind)', () => {
    const html = toonK('kind', 'keuze');
    const tegels = knoppen(html).filter((k) => /b-lk-tegel\b/.test(k.attr));
    expect(tegels).toHaveLength(4);
    expect(tegels.every((k) => /b-lkm-tegel/.test(k.attr))).toBe(true);
    for (const o of OEFENING_VOLGORDE_K) expect(tekstVan(html)).toContain(oefeningTekstKleuter(o).titel);
    expect(tekstVan(html)).toContain('De check');
    expect(knoppen(html).map(naam)).toContain('Opnieuw (ander kind)');
    expect(html).toMatch(/<h2\b[^>]*>Kies een oefening<\/h2>/);
  });

  it('Opnieuw (ander kind) staat bij uitproberen en op het kindscherm, niet op het bord', () => {
    for (const scherm of ['keuze', 'kan'] as const) {
      expect(knoppen(toonK('kind', scherm)).map(naam)).toContain('Opnieuw (ander kind)');
      expect(knoppen(toonK('uitproberen', scherm)).map(naam)).toContain('Opnieuw (ander kind)');
    }
    for (const o of OEFENING_VOLGORDE_K) expect(knoppen(toonK('bord', o)).map(naam)).not.toContain('Opnieuw (ander kind)');
  });

  it("Opnieuw (ander kind) staat apart: in een eigen blok 'Voor de leerkracht', na alle andere knoppen en nooit in een knoppenrij van het kind", () => {
    for (const scherm of ['keuze', 'kan'] as const) {
      const html = toonK('kind', scherm);
      expect((html.match(/class="b-lkm-wissel"/g) ?? []).length, scherm).toBe(1);
      expect(html, scherm).toMatch(/<div class="b-lkm-wissel"><p class="b-lkm-wissel-tekst">Voor de leerkracht<\/p><button\b[^>]*>(?:<svg\b.*?<\/svg>)?Opnieuw \(ander kind\)<\/button><\/div>/);
      // Geen enkele knoppenrij van het kind bevat de knop, en hij is de laatste knop van het scherm.
      for (const rij of html.match(/<div class="b-lk-acties">.*?<\/div>/g) ?? []) expect(rij, scherm).not.toContain('Opnieuw (ander kind)');
      expect(knoppen(html).map(naam).pop(), scherm).toBe('Opnieuw (ander kind)');
    }
    expect(toonK('bord', 'wie-maakt-licht')).not.toContain('b-lkm-wissel');
  });

  it("'Wat ik al kan' bij de kleuters: kindwoorden op het scherm, de stand in data-status", () => {
    const html = toonK('kind', 'kan');
    expect((html.match(/data-status="nog-geen-bewijs"/g) ?? []).length).toBe(4);
    expect(tekstVan(html)).toContain('dat komt nog');
    expect(tekstVan(html)).not.toMatch(/nog geen bewijs|nog wankel|toont het/);
  });

  it("'Wat ik al kan' toont de vier doelen van de kleuters met een woord per doel", () => {
    const html = toonK('kind', 'kan');
    expect([...html.matchAll(/data-doel="(\d+)"/g)].map((m) => m[1])).toEqual(['92730', '92729', '92734', '92735']);
    expect(html).toMatch(/<h2\b[^>]*>Wat ik al kan<\/h2>/);
    expect(html.match(/b-lk-st-leeg/g)).toHaveLength(4);
  });

  it('de titel van elke oefening staat in de h2', () => {
    for (const o of OEFENING_VOLGORDE_K) {
      expect(tekstVan(toonK('kind', o).match(/<h2\b[^>]*>[\s\S]*?<\/h2>/)?.[0] ?? '')).toBe(oefeningTekstKleuter(o).titel);
    }
  });

  it('het bord begint met Wie maakt licht?, bladert met een navigatie met aria-current, en heeft geen klasvraag', () => {
    const html = toonK('bord');
    expect(html).toContain('data-stand="bord"');
    expect(html).toMatch(/<nav[^>]*aria-label="Oefeningen"/);
    expect(html).toMatch(/aria-current="true"[^>]*>Wie maakt licht\?/);
    for (const o of OEFENING_VOLGORDE_K) {
      const t = tekstVan(toonK('bord', o));
      expect(t).not.toContain('Klasvraag');
      expect(t).not.toContain('Toon de uitkomst');
    }
  });

  it('de check van de kleuters: vraag 1 van 3, drie prenten, geen leesopdracht als enige weg', () => {
    const html = toonK('kind', 'check');
    expect(tekstVan(html)).toContain('Vraag 1 van 3');
    expect(html.match(/class="b-lk-prent"/g)).toHaveLength(3);
    const opties = knoppen(html).filter((k) => /b-lk-opt /.test(k.attr));
    expect(opties.map((k) => k.tekst.replace(/\s+/g, ' '))).toEqual(CHECKS_K[0]!.opties.map((o) => o.t));
  });

  it("zonder speechSynthesis (zoals hier) verdwijnen Voorlezen en 'Hoor het nog eens'; Prikkelarm blijft", () => {
    const t = tekstVan(toonK('kind', 'keuze'));
    expect(t).not.toContain('Voorlezen');
    expect(t).not.toContain('Hoor het nog eens');
    expect(t).toContain('Prikkelarm');
  });
});

describe('voorlezen: standaard aan bij de kleuters', () => {
  afterEach(() => vi.unstubAllGlobals());
  const metSpraak = () => {
    vi.stubGlobal('window', { speechSynthesis: { cancel: geen, speak: geen, getVoices: () => [] } });
    vi.stubGlobal('SpeechSynthesisUtterance', function Uiting() {});
  };

  it('de hook begint uit, behalve met beginAan', () => {
    metSpraak();
    const uit = renderToStaticMarkup(createElement(() => createElement('p', null, `${useVoorlezen(false, 'x').aan}`)));
    const aan = renderToStaticMarkup(createElement(() => createElement('p', null, `${useVoorlezen(false, 'x', true).aan}`)));
    expect(uit).toContain('false');
    expect(aan).toContain('true');
  });

  it("de kleuters: Voorlezen staat aan en elke oefening, elke vraag en de keuze hebben een grote knop 'Hoor het nog eens'", () => {
    metSpraak();
    for (const [stand, scherm] of [['kind', 'keuze'], ['kind', 'wie-maakt-licht'], ['kind', 'licht-bij-de-beer'], ['kind', 'grote-en-kleine-schaduw'], ['kind', 'check'], ['kind', 'kan']] as const) {
      const html = toonK(stand, scherm);
      const lijst = knoppen(html);
      const voorlezen = lijst.find((k) => k.tekst === 'Voorlezen');
      expect(voorlezen?.attr, `${scherm} Voorlezen`).toContain('aria-pressed="true"');
      const hoor = lijst.filter((k) => k.tekst === 'Hoor het nog eens');
      expect(hoor.length, `${scherm} Hoor het nog eens`).toBeGreaterThanOrEqual(1);
      for (const k of hoor) expect(k.attr).toMatch(/b-lkm-groot/);
    }
    // 'Wat ik al kan': elke rij heeft een knop die haar voorleest.
    const kan = knoppen(toonK('kind', 'kan')).filter((k) => /b-lkm-hoorrij/.test(k.attr));
    expect(kan).toHaveLength(4);
    for (const k of kan) expect(naam(k)).toMatch(/^Hoor: .+: dat komt nog\.$/);
  });

  it('het 6de begint met Voorlezen uit', () => {
    metSpraak();
    const v = knoppen(toon6('kind', 'keuze')).find((k) => k.tekst === 'Voorlezen');
    expect(v?.attr).toContain('aria-pressed="false"');
  });
});

describe('LichtkamerLes6de: het lichtlabo', () => {
  it.each(ZESDE_SCHERMEN)('%s, %s: elke knop heeft een toegankelijke naam', (stand, scherm) => {
    const lijst = knoppen(toon6(stand, scherm));
    expect(lijst.length).toBeGreaterThan(0);
    for (const k of lijst) expect(naam(k), k.attr).not.toBe('');
  });

  it.each(ZESDE_SCHERMEN)('%s, %s: elk invoerveld en elke keuzelijst heeft een naam, geen eigen main of h1, hoogstens één h2', (stand, scherm) => {
    const html = toon6(stand, scherm);
    for (const m of html.matchAll(/<input\b([^>]*)>/g)) {
      const id = /\bid="([^"]+)"/.exec(m[1] as string)?.[1];
      expect(id, m[0]).toBeDefined();
      expect(html, `label voor ${id}`).toMatch(new RegExp(`<label[^>]*for="${id}"[^>]*>`));
    }
    for (const m of html.matchAll(/<select\b([^>]*)>/g)) expect(m[1], 'select zonder aria-label').toMatch(/aria-label="[^"]+"/);
    expect(html).not.toMatch(/<textarea\b/);
    expect(html).not.toMatch(/<main\b/);
    expect(html).not.toMatch(/<h1\b/);
    expect((html.match(/<h2\b/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it.each(ZESDE_SCHERMEN)('%s, %s: geen naam, geen opslagknop, geen emoji en geen woord widget', (stand, scherm) => {
    const t = tekstVan(toon6(stand, scherm));
    expect(t).not.toMatch(/\b(naam|bewaar|bewaard|opslaan|inloggen|voornaam)\b/i);
    expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(t).not.toMatch(/widget/i);
  });

  it('de titel van elke oefening staat in de h2, en het keuzescherm heeft twee oefeningen en de check', () => {
    for (const o of OEFENING_VOLGORDE_6) {
      expect(tekstVan(toon6('kind', o).match(/<h2\b[^>]*>[\s\S]*?<\/h2>/)?.[0] ?? '')).toBe(oefeningTekst6(o).titel);
    }
    const tegels = knoppen(toon6('kind', 'keuze')).filter((k) => /b-lk-tegel\b/.test(k.attr));
    expect(tegels.map((t) => t.tekst)).toEqual([
      expect.stringContaining('Stoffen in de lichtstraal'),
      expect.stringContaining('Onderzoek: welk gordijn houdt het meeste licht tegen?'),
      expect.stringContaining('De check'),
    ]);
  });

  it("'Wat ik al kan' toont de drie doelen van het 6de", () => {
    const html = toon6('kind', 'kan');
    expect([...html.matchAll(/data-doel="(\d+)"/g)].map((m) => m[1])).toEqual(['92833', '92836', '92849']);
    expect(html).not.toContain('b-lkm-hoorrij');
  });

  it('de check van het 6de: zes keuzes zonder prent, de tekst van de eerste vraag', () => {
    const html = toon6('kind', 'check');
    expect(tekstVan(html)).toContain('Vraag 1 van 3');
    expect(tekstVan(html)).toContain(CHECKS_6[0]!.vraag);
    expect(html).not.toContain('b-lk-prent');
    expect(knoppen(html).filter((k) => /b-lk-opt /.test(k.attr))).toHaveLength(3);
  });

  it('het bord: de klasvraag staat alleen bij de stoffen, met Toon de uitkomst in de dialoog', () => {
    const bordStoffen = toon6('bord', 'stoffen-in-de-lichtstraal');
    expect(knoppen(bordStoffen).some((k) => /Klasvraag/.test(k.tekst) && k.attr.includes('aria-haspopup="dialog"') && k.attr.includes('aria-expanded="false"'))).toBe(true);
    expect(tekstVan(toon6('bord', 'onderzoek-gordijn'))).not.toContain('Klasvraag');
    for (const stand of ['kind', 'uitproberen'] as const) expect(tekstVan(toon6(stand, 'stoffen-in-de-lichtstraal'))).not.toContain('Klasvraag');
    expect(bordStoffen).not.toContain('role="dialog"');
    expect(bordStoffen).toMatch(/aria-current="true"[^>]*>Stoffen in de lichtstraal/);
  });
});

describe('de panelen', () => {
  const draai = (t: SpiegelLesToestand, d: 15 | -15): SpiegelLesToestand => spiegelReducer(t, { type: 'draai', d });
  /** Draait de spiegel tot de straal op de beer valt (in de huidige ronde). */
  function totRaak(begin: SpiegelLesToestand): SpiegelLesToestand {
    let t = begin;
    for (const d of [15, -15] as const) {
      t = begin;
      for (let i = 0; i < 12 && !t.raak; i++) {
        const n = draai(t, d);
        if (n === t) break;
        t = n;
      }
      if (t.raak) return t;
    }
    throw new Error('geen treffer gevonden');
  }
  const klaarMetBeer = () => {
    let t = totRaak(beginSpiegel());
    t = spiegelReducer(t, { type: 'verhuis' } satisfies SpiegelActie);
    return totRaak(t);
  };

  it('Wie maakt licht?: vijf knoppen met hun naam, aria-pressed alleen bij een lichtbron, en aan of uit als woord', () => {
    const html = renderToStaticMarkup(createElement(BronnenPaneel, { t: beginBronnen(), dispatch: geen }));
    const lijst = knoppen(html);
    expect(lijst.map(naam)).toEqual(['De lamp', 'De kaars', 'De spiegel', 'De zaklamp', 'De glimmende bal']);
    expect(lijst.filter((k) => k.attr.includes('aria-pressed')).map(naam)).toEqual(['De lamp', 'De kaars', 'De zaklamp']);
    expect(html).toContain('>uit<');
    const aan = renderToStaticMarkup(createElement(BronnenPaneel, { t: bronnenReducer(beginBronnen(), { type: 'tik', id: 'kaars' }), dispatch: geen }));
    expect(aan).toMatch(/aria-pressed="true"/);
    expect(aan).toContain('b-lkm-stand-aan');
    expect(tekstVan(aan)).toContain('Ja, de kaars maakt licht.');
    expect(tekstVan(html)).toContain('Tik in de kijkdoos, of gebruik deze knoppen:');
  });

  it('Breng licht bij de beer: twee draaiknoppen, Verder alleen in de prikkelarme stand tijdens het wachten', () => {
    const begin = beginSpiegel();
    const paneel = (t: SpiegelLesToestand, prikkelarm: boolean, bord: boolean) => renderToStaticMarkup(createElement(SpiegelPaneel, { t, dispatch: geen, prikkelarm, bord }));
    expect(knoppen(paneel(begin, false, false)).map(naam)).toEqual(['Draai links', 'Draai rechts']);
    const wacht = totRaak(begin);
    expect(wacht.verhuist).toBe(true);
    expect(knoppen(paneel(wacht, false, false)).map(naam)).toEqual(['Draai links', 'Draai rechts']);
    expect(knoppen(paneel(wacht, true, false)).map(naam)).toEqual(['Draai links', 'Draai rechts', 'Verder: de beer verhuist']);
    expect(tekstVan(paneel(wacht, false, false))).toContain('Het licht is bij de beer!');
  });

  it('de kaart voor de leerkracht staat er na de tweede treffer, nooit op het bord, en zonder naam', () => {
    const klaar = klaarMetBeer();
    const kind = renderToStaticMarkup(createElement(SpiegelPaneel, { t: klaar, dispatch: geen, prikkelarm: false, bord: false }));
    expect(tekstVan(kind)).toContain('Voor de leerkracht');
    expect(knoppen(kind).map(naam)).toContain('Het kind zei het met licht, spiegel, terugkaatsen');
    expect(tekstVan(kind)).toContain('Weer gelukt!');
    const bord = renderToStaticMarkup(createElement(SpiegelPaneel, { t: klaar, dispatch: geen, prikkelarm: false, bord: true }));
    expect(tekstVan(bord)).not.toContain('Voor de leerkracht');
    expect(tekstVan(bord)).not.toContain('Het kind zei het');
    // De melding onder de knop zegt geen naam.
    const eerste = spiegelReducer(klaar, { type: 'kring' });
    const tweede = spiegelReducer(eerste, { type: 'kring' });
    expect(tekstVan(renderToStaticMarkup(createElement(SpiegelPaneel, { t: eerste, dispatch: geen, prikkelarm: false, bord: false })))).toContain('Genoteerd bij Wat ik al kan.');
    expect(tekstVan(renderToStaticMarkup(createElement(SpiegelPaneel, { t: tweede, dispatch: geen, prikkelarm: false, bord: false })))).toContain('Dat was al genoteerd.');
  });

  it('Grote en kleine schaduw: Dichterbij en Verder weg', () => {
    const html = renderToStaticMarkup(createElement(GrootKleinPaneel, { t: grootKleinReducer(beginGrootKlein(), { type: 'stap', richting: 'dichter' }), dispatch: geen }));
    expect(knoppen(html).map(naam)).toEqual(['Dichterbij', 'Verder weg']);
  });

  it('Stoffen: zes stoffen, meer en minder per rij, Meet en Nakijken, een keuzelijst per stof, één live-regio voor de teller', () => {
    const t = stoffenReducer(beginStoffen(), { type: 'meer', rij: 'door' });
    const html = renderToStaticMarkup(createElement(StoffenPaneel, { t, dispatch: geen }));
    const lijst = knoppen(html);
    expect(lijst.filter((k) => k.attr.includes('b-lk-opt')).map(naam)).toEqual(STOFFEN.map((s) => s.naam.charAt(0).toUpperCase() + s.naam.slice(1)));
    expect(lijst.filter((k) => k.attr.includes('b-lk-opt'))[0]!.attr).toContain('aria-pressed="true"');
    for (const rij of ['reflecteren (kaatst terug)', 'doorlaten (gaat erdoor)', 'absorberen (blijft in de stof)']) {
      expect(lijst.map(naam)).toContain(`Meer bij ${rij}`);
      expect(lijst.map(naam)).toContain(`Minder bij ${rij}`);
    }
    expect(lijst.map(naam)).toEqual(expect.arrayContaining(['Meet', 'Nakijken']));
    expect([...html.matchAll(/<select\b[^>]*aria-label="([^"]+)"/g)].map((m) => m[1])).toEqual(STOFFEN.map((s) => `Wat doet ${s.naam} vooral?`));
    expect(html.match(/aria-live="polite"/g)).toHaveLength(1);
    expect(tekstVan(html)).toContain('Doorlaten (gaat erdoor): 1. Nog te verdelen: 9.');
    expect(tekstVan(html)).toContain('Nog te verdelen: 9');
  });

  it('Stoffen: de meters verraden niets voor er gemeten is, daarna drie balken met een woord en een getal', () => {
    const voor = renderToStaticMarkup(createElement(StoffenPaneel, { t: beginStoffen(), dispatch: geen }));
    expect(tekstVan(voor)).toContain('Verdeel eerst je 10 lichtbolletjes en druk dan op Meet.');
    expect(voor).not.toContain('role="img"');
    const gemeten = stoffenReducer(beginStoffen(), { type: 'toon' } satisfies StoffenActie);
    const na = renderToStaticMarkup(createElement(StoffenPaneel, { t: gemeten, dispatch: geen }));
    expect(na.match(/role="img"/g)).toHaveLength(3);
    expect(na).toMatch(/aria-label="Doorgelaten \(meter A\): ongeveer 9 van de 10 bolletjes"/);
    expect(tekstVan(na)).toContain('De meters tonen het ongeveer, in lichtbolletjes van de 10.');
  });

  describe('Gordijn', () => {
    const paneel = (t: ReturnType<typeof beginGordijn>) => renderToStaticMarkup(createElement(GordijnPaneel, { t, dispatch: geen }));
    const acties = (t: ReturnType<typeof beginGordijn>, ...a: GordijnActie[]) => a.reduce(gordijnReducer, t);
    const naPlan = () =>
      acties(
        beginGordijn(),
        { type: 'verder' },
        { type: 'verander', keuze: 'stof' },
        { type: 'gelijk', keuze: 'afstand', aan: true },
        { type: 'gelijk', keuze: 'lamp', aan: true },
        { type: 'nakijkenPlan' },
      );

    it('de cyclus noemt de vijf fasen, met een woord bij de fase die klaar is of bezig', () => {
      const html = paneel(naPlan());
      expect([...html.matchAll(/<li class="b-lkm-fase [^"]*"[^>]*>([\s\S]*?)<\/li>/g)].map((m) => tekstVan(m[1] as string))).toEqual([
        'Verkennen (klaar)',
        'Onderzoek opzetten (klaar)',
        'Onderzoek uitvoeren (nu bezig)',
        'Concluderen',
        'Presenteren',
      ]);
      expect(html).toContain('aria-current="step"');
    });

    it('Verkennen en Opzetten: de verhaaltekst, de knoppen, de vinkjes met een label', () => {
      expect(tekstVan(paneel(beginGordijn()))).toContain('Juf Lies wil een gordijn voor de klas');
      expect(knoppen(paneel(beginGordijn())).map(naam)).toEqual(['Verder: onderzoek opzetten']);
      const html = paneel(acties(beginGordijn(), { type: 'verder' }));
      expect(knoppen(html).map(naam)).toEqual(['De stof van het gordijn', 'De afstand van de zaklamp', 'De sterkte van de zaklamp', 'Mijn plan nakijken']);
      expect([...html.matchAll(/<input\b[^>]*type="checkbox"/g)]).toHaveLength(4);
      for (const m of html.matchAll(/<input\b([^>]*)>/g)) {
        const id = /\bid="([^"]+)"/.exec(m[1] as string)?.[1];
        expect(html).toMatch(new RegExp(`<label[^>]*for="${id}"`));
      }
    });

    it('Uitvoeren: een knop per gordijn, Verder pas als elk gordijn twee keer gemeten is', () => {
      const begin = naPlan();
      const html = paneel(begin);
      expect(knoppen(html).map(naam)).toEqual(['Meet vitrage', 'Meet katoen', 'Meet verduisteringsstof', 'Verder: concluderen']);
      expect(knoppen(html).find((k) => k.tekst === 'Verder: concluderen')?.attr).toContain('disabled');
      let t = begin;
      for (const g of Object.keys(GORDIJNEN) as (keyof typeof GORDIJNEN)[]) for (let i = 0; i < METINGEN_PER_GORDIJN; i++) t = gordijnReducer(t, { type: 'meet', gordijn: g });
      const klaar = paneel(t);
      expect(knoppen(klaar).find((k) => k.tekst === 'Verder: concluderen')?.attr).not.toContain('disabled');
      expect(knoppen(klaar).filter((k) => /data-rij/.test(k.attr)).every((k) => k.attr.includes('disabled'))).toBe(true);
      expect(tekstVan(klaar)).toContain('Je kreeg twee keer hetzelfde: je proef is herhaalbaar.');
    });

    it('Concluderen en Presenteren', () => {
      let t = naPlan();
      for (const g of Object.keys(GORDIJNEN) as (keyof typeof GORDIJNEN)[]) for (let i = 0; i < METINGEN_PER_GORDIJN; i++) t = gordijnReducer(t, { type: 'meet', gordijn: g });
      t = gordijnReducer(t, { type: 'verder' });
      expect(knoppen(paneel(t)).map(naam)).toEqual(['Vitrage', 'Katoen', 'Verduisteringsstof']);
      t = gordijnReducer(t, { type: 'kiesConclusie', gordijn: 'verduister' });
      expect(tekstVan(paneel(t))).toContain('Zeg het in één zin aan de klas, bijvoorbeeld:');
      expect(tekstVan(paneel(t))).toContain('Juist besloten.');
    });
  });

  it("de check met de machine van de kleuters: 'Hoor het nog eens', en na de check 'Opnieuw (ander kind)'", () => {
    const m = maakCheckMachine(CHECKS_K);
    let t = m.begin();
    const eerste = renderToStaticMarkup(createElement(CheckPaneel, { t, dispatch: geen, naarWatIkKan: geen, machine: m, hoorNogEens: geen }));
    expect(knoppen(eerste).map(naam)).toEqual(expect.arrayContaining(['Hoor het nog eens']));
    expect(tekstVan(eerste)).toContain(CHECKS_K[0]!.vraag);
    for (const v of CHECKS_K) t = m.reducer(m.reducer(t, { type: 'kies', keuze: juisteIndex(v) }), { type: 'volgende' });
    const klaar = renderToStaticMarkup(createElement(CheckPaneel, { t, dispatch: geen, naarWatIkKan: geen, machine: m, opnieuwAnderKind: geen }));
    expect(knoppen(klaar).map(naam)).toEqual(['Wat ik al kan', 'Probeer de check nog eens', 'Opnieuw (ander kind)']);
    // Zonder die opties (het 4de, het 6de) staat de knop er niet.
    const zonder = renderToStaticMarkup(createElement(CheckPaneel, { t, dispatch: geen, naarWatIkKan: geen, machine: m }));
    expect(knoppen(zonder).map(naam)).toEqual(['Wat ik al kan', 'Probeer de check nog eens']);
  });

  it("'Wat ik al kan' neemt het moment mee: kleuter, 4de (standaard) en 6de hebben elk hun doelen", () => {
    const rij = (moment?: 'einde-kleuter' | 'einde-6de') => [...renderToStaticMarkup(createElement(WatIkKan, { stand: LEGE_STAND, moment })).matchAll(/data-doel="(\d+)"/g)].map((m) => m[1]);
    expect(rij()).toEqual(['92767', '92775', '92777']);
    expect(rij('einde-kleuter')).toEqual(['92730', '92729', '92734', '92735']);
    expect(rij('einde-6de')).toEqual(['92833', '92836', '92849']);
  });
});

describe('teksten: letterlijk uit het prototype', () => {
  const proto = readFileSync(new URL('../../../../tools/prototypes/lichtkamer/lichtkamer.html', import.meta.url), 'utf8');
  it.each([
    'Tik in de kijkdoos, of gebruik deze knoppen:',
    'Draai links',
    'Draai rechts',
    'Verder: de beer verhuist',
    'Voor de leerkracht',
    'Het kind zei het met licht, spiegel, terugkaatsen',
    'Dichterbij',
    'Verder weg',
    'Kies een stof',
    'Lichtmeters',
    'De meters tonen het ongeveer, in lichtbolletjes van de 10.',
    'Verdeel eerst je 10 lichtbolletjes en druk dan op Meet.',
    'Sorteer',
    'Wat doet ze vooral?',
    'Nakijken',
    'Meten en herhalen',
    'Mijn plan nakijken',
    'Verder: concluderen',
    'Opnieuw (ander kind)',
    'Hoor het nog eens',
    'Wat hou je gelijk?',
    'Wat verander je?',
  ])('%s staat in het prototype', (zin) => {
    expect(proto).toContain(zin);
  });
});

describe('opslag: de kleuterhoek bewaart niets, het 6de alleen de sessionStorage van het tabblad', () => {
  afterEach(() => vi.unstubAllGlobals());
  const verboden = (naam: string) => new Proxy({}, { get: () => { throw new Error(`${naam} aangeraakt`); } });
  const opslag = () => {
    const data = new Map<string, string>();
    return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  };

  it('de kleuterhoek raakt localStorage en sessionStorage nooit aan, ook niet bij Opnieuw (ander kind) en bij het tonen van elk scherm', () => {
    // Een opslag die elke toegang telt. Een opslag die gooit, bewijst hier niets: lezen, schrijven en wissen vangen een
    // worp op (een geblokkeerde opslag mag de les niet breken), dus een toegang zou ongemerkt voorbijgaan.
    const geteld = () => ({ getItem: vi.fn(() => null), setItem: vi.fn(), removeItem: vi.fn(), clear: vi.fn(), key: vi.fn(() => null), length: 0 });
    const sessie = geteld();
    const lokaal = geteld();
    vi.stubGlobal('window', { sessionStorage: sessie, localStorage: lokaal });
    vi.stubGlobal('sessionStorage', sessie);
    vi.stubGlobal('localStorage', lokaal);
    expect(sessieSleutel('einde-kleuter')).toBeNull();
    const o = maakKindBewijs('einde-kleuter');
    o.geef({ id: 'k-bronnen', juist: true, fout: null });
    o.geef({ id: 'kc1', juist: false, fout: 'verwart glimmen met zelf licht maken' });
    expect(Object.keys(o.stand())).toEqual(['k-bronnen', 'kc1']);
    expect(leesSessie('einde-kleuter')).toEqual({});
    expect(() => schrijfSessie({ kc1: { juist: true, fout: null } }, 'einde-kleuter')).not.toThrow();
    for (const [stand, scherm] of KLEUTER_SCHERMEN) {
      expect(() => renderToStaticMarkup(createElement(LichtkamerLesKleuter, { stand, bewijs: stand === 'kind' ? o : null, beginScherm: scherm }))).not.toThrow();
    }
    o.opnieuw();
    expect(o.stand()).toEqual({});
    for (const opslagplaats of [sessie, lokaal]) {
      expect(opslagplaats.getItem).not.toHaveBeenCalled();
      expect(opslagplaats.setItem).not.toHaveBeenCalled();
      expect(opslagplaats.removeItem).not.toHaveBeenCalled();
      expect(opslagplaats.clear).not.toHaveBeenCalled();
    }
  });

  it("'Opnieuw (ander kind)': een nieuw geheugen, dezelfde ontvanger, en het volgende kind telt weer vanaf het begin", () => {
    const o = maakKindBewijs('einde-kleuter');
    const stand = o.stand;
    o.geef({ id: 'kc1', juist: false, fout: 'verwart glimmen met zelf licht maken' });
    // Het eerste antwoord telt (kc1 is een checkvraag van de kleuters): een tweede antwoord verandert niets.
    o.geef({ id: 'kc1', juist: true, fout: null });
    expect(o.stand().kc1).toEqual({ juist: false, fout: 'verwart glimmen met zelf licht maken' });
    // Een oefening telt het laatste.
    o.geef({ id: 'k-schaduw', juist: false, fout: null });
    o.geef({ id: 'k-schaduw', juist: true, fout: null });
    expect(o.stand()['k-schaduw']).toEqual({ juist: true, fout: null });
    o.opnieuw();
    expect(o.stand()).toEqual({});
    expect(o.stand).toBe(stand);
    o.geef({ id: 'kc1', juist: true, fout: null });
    expect(o.stand().kc1).toEqual({ juist: true, fout: null });
  });

  it('het 6de: een eigen sleutel per moment, het eerste antwoord telt, een id van een ander moment valt weg', () => {
    const s = opslag();
    vi.stubGlobal('window', { sessionStorage: s, localStorage: verboden('localStorage') });
    vi.stubGlobal('localStorage', verboden('localStorage'));
    expect(sessieSleutel('einde-6de')).toBe(`${SESSIE_SLEUTEL}.einde-6de`);
    expect(sessieSleutel('einde-4de')).toBe(SESSIE_SLEUTEL);
    const o = maakKindBewijs('einde-6de');
    o.geef({ id: '6c1', juist: false, fout: 'verwacht dat glas vooral reflecteert' });
    o.geef({ id: '6c1', juist: true, fout: null });
    expect(o.stand()['6c1']).toEqual({ juist: false, fout: 'verwacht dat glas vooral reflecteert' });
    o.geef({ id: '6-stoffen', juist: false, fout: 'sorteert een stof verkeerd' });
    o.geef({ id: '6-stoffen', juist: true, fout: null });
    expect(o.stand()['6-stoffen']).toEqual({ juist: true, fout: null });
    expect([...s.data.keys()]).toEqual([`${SESSIE_SLEUTEL}.einde-6de`]);
    // Herladen: een nieuwe ontvanger begint met wat het tabblad bewaarde; het 4de en het 6de lezen elk hun eigen sleutel.
    expect(Object.keys(maakKindBewijs('einde-6de').stand()).sort()).toEqual(['6-stoffen', '6c1']);
    expect(maakKindBewijs('einde-4de').stand()).toEqual({});
    // Een id van het 4de in de tekst van het 6de wordt niet overgenomen.
    s.setItem(`${SESSIE_SLEUTEL}.einde-6de`, JSON.stringify({ v: 1, b: { '4c1': { j: true, f: null }, '6c2': { j: true, f: null } } }));
    expect(Object.keys(leesSessie('einde-6de'))).toEqual(['6c2']);
    o.opnieuw();
    expect(o.stand()).toEqual({});
    expect(s.data.size).toBe(0);
  });

  it('het 4de blijft zoals het was: zonder moment dezelfde sleutel', () => {
    const s = opslag();
    vi.stubGlobal('window', { sessionStorage: s });
    schrijfSessie({ '4c1': { juist: true, fout: null } });
    expect([...s.data.keys()]).toEqual([SESSIE_SLEUTEL]);
    expect(leesSessie()).toEqual({ '4c1': { juist: true, fout: null } });
  });

  it('een geblokkeerde opslag breekt het 6de niet: de stand blijft in het geheugen', () => {
    const kapot = { getItem: () => { throw new Error('geblokkeerd'); }, setItem: () => { throw new Error('vol'); }, removeItem: () => { throw new Error('vol'); } };
    vi.stubGlobal('window', { sessionStorage: kapot });
    const o = maakKindBewijs('einde-6de');
    expect(() => o.geef({ id: '6c1', juist: true, fout: null })).not.toThrow();
    expect(o.stand()['6c1']).toEqual({ juist: true, fout: null });
    expect(() => o.opnieuw()).not.toThrow();
    expect(o.stand()).toEqual({});
  });

  it('geen enkel bestand van het onderdeel noemt localStorage; alleen useKindBewijs noemt sessionStorage', () => {
    const map = new URL('.', import.meta.url);
    const nieuw = ['LichtkamerLesKleuter.tsx', 'LichtkamerLes6de.tsx', 'BronnenPaneel.tsx', 'SpiegelPaneel.tsx', 'GrootKleinPaneel.tsx', 'StoffenPaneel.tsx', 'GordijnPaneel.tsx'];
    expect(readdirSync(map)).toEqual(expect.arrayContaining(nieuw));
    for (const f of readdirSync(map).filter((n) => /\.tsx?$/.test(n) && !/\.test\./.test(n))) {
      const code = readFileSync(new URL(f, map), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
      expect(code, f).not.toMatch(/\blocalStorage\b/);
      if (f !== 'useKindBewijs.ts') expect(code, f).not.toMatch(/\bsessionStorage\b/);
    }
  });
});

describe('css van de les-onderdelen', () => {
  const css = readFileSync(new URL('../../../styles/basis-lichtkamer-momenten.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const basis = readFileSync(new URL('../../../styles/basis-lichtkamer.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const minHoogte = (bron: string, selector: string): number => {
    const blok = [...bron.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((m) => (m[1] as string).split(',').map((s) => s.trim()).includes(selector));
    expect(blok, selector).toBeDefined();
    return Number(/min-height:\s*(\d+)px/.exec(blok![2] as string)?.[1] ?? 0);
  };

  it('knoppen van de kleuters zijn minstens 64 px, tegels minstens 96 px', () => {
    expect(minHoogte(css, '.b-lk-les .b-lkm-groot')).toBeGreaterThanOrEqual(64);
    expect(minHoogte(basis, '.b-knop.b-lk-groot')).toBeGreaterThanOrEqual(64);
    expect(minHoogte(css, '.b-lk-les .b-lk-tegel.b-lkm-tegel')).toBeGreaterThanOrEqual(96);
    expect(minHoogte(css, '.b-lk-les .b-lk-opt.b-lkm-voorwerp')).toBeGreaterThanOrEqual(96);
    expect(minHoogte(css, '.b-lkm-vink')).toBeGreaterThanOrEqual(44);
    expect(minHoogte(css, '.b-lkm-keuzelijst')).toBeGreaterThanOrEqual(44);
  });

  it('geen :has(), color-mix, aspect-ratio of dvh, en geen vaste kleuren', () => {
    expect(css).not.toMatch(/:has\(|color-mix|aspect-ratio|dvh/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  });
});
