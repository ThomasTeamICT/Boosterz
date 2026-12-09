// De teksten van het poppenhuis en het lichtlabo (LM-4): elke zin letterlijk teruggevonden in het prototype
// (tools/prototypes/lichtkamer/lichtkamer.html, hierna lk.html).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { lichtkamerMoment } from '../../bewijs/lichtkamerManifest';
import { VOORWERPEN } from '../schaduw';
import {
  BEER_VERDER_KNOP,
  GORDIJN_FASEN,
  GORDIJN_PANEEL,
  HOOR_NOG_EENS,
  KRING_KAART,
  OEFENING_VOLGORDE_6,
  OEFENING_VOLGORDE_K,
  OPNIEUW_ANDER_KIND,
  VERDEEL_RIJEN,
  hoofdletter,
  oefeningTekst6,
  oefeningTekstKleuter,
  zegTerugkoppeling,
} from './tekstenMomenten';

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

/** Een tekst staat letterlijk, als tekenreeks tussen enkele aanhalingstekens, in lk.html. */
const staat = (tekst: string): void => expect(HTML.includes(`'${tekst}'`), tekst).toBe(true);

describe('teksten van de kleuteroefeningen: letterlijk uit lk.html', () => {
  for (const id of OEFENING_VOLGORDE_K) {
    it(id, () => {
      const t = oefeningTekstKleuter(id);
      for (const z of [t.titel, t.hint, t.zeg]) staat(z);
      expect(HTML.includes(`stappen:[${t.stappen.map((s) => `'${s}'`).join(',')}]`), 'stappen').toBe(true);
      expect(t.stappen).toHaveLength(3);
    });
  }

  it('het label van het canvas: de eerste twee letterlijk, het derde met de naam van het voorwerp', () => {
    staat(oefeningTekstKleuter('wie-maakt-licht').canvasLabel);
    staat(oefeningTekstKleuter('licht-bij-de-beer').canvasLabel);
    const sjabloon = "`Lichtkamer. Een zaklamp schijnt op het ${naamVoorwerp()} voor een scherm. Pijltje omhoog zet de zaklamp dichterbij, pijltje omlaag verder weg.`";
    expect(HTML.includes(`canvasLabel:()=>${sjabloon}`)).toBe(true);
    for (const [v, naam] of [['boom', 'boompje'], ['huis', 'huisje'], ['kind', 'kartonnen kind']] as const) {
      expect(oefeningTekstKleuter('grote-en-kleine-schaduw', v).canvasLabel).toBe(sjabloon.slice(1, -1).replace('${naamVoorwerp()}', naam));
    }
    expect(VOORWERPEN).toHaveLength(3);
  });

  it('de volgorde en de id\'s zijn die van het manifest (en van het prototype)', () => {
    const m = lichtkamerMoment('einde-kleuter')!;
    expect(OEFENING_VOLGORDE_K).toEqual(m.oefeningen.map((o) => o.id));
    const volgorde = [...HTML.matchAll(/TAKEN\.k\.push\(\{\s*titel:'([^']+)'/g)].map((x) => x[1]);
    expect(OEFENING_VOLGORDE_K.map((id) => oefeningTekstKleuter(id).titel)).toEqual(volgorde);
  });
});

describe('teksten van de oefeningen van het 6de: letterlijk uit lk.html', () => {
  for (const id of OEFENING_VOLGORDE_6) {
    it(id, () => {
      const t = oefeningTekst6(id);
      for (const z of [t.titel, t.hint, t.zeg, t.canvasLabel]) staat(z);
      expect(HTML.includes(`stappen:[${t.stappen.map((s) => `'${s}'`).join(',')}]`), 'stappen').toBe(true);
    });
  }

  it('de volgorde en de id\'s zijn die van het manifest (en van het prototype)', () => {
    const m = lichtkamerMoment('einde-6de')!;
    expect(OEFENING_VOLGORDE_6).toEqual(m.oefeningen.map((o) => o.id));
    const volgorde = [...HTML.matchAll(/TAKEN\[6\]\.push\(\{\s*titel:'([^']+)'/g)].map((x) => x[1]);
    expect(OEFENING_VOLGORDE_6.map((id) => oefeningTekst6(id).titel)).toEqual(volgorde);
  });

  it('de stappen van de stoffen hebben drie regels, die van het gordijnonderzoek vier', () => {
    expect(oefeningTekst6('stoffen-in-de-lichtstraal').stappen).toHaveLength(3);
    expect(oefeningTekst6('onderzoek-gordijn').stappen).toHaveLength(4);
  });
});

describe('de kleine teksten van het paneel: letterlijk uit lk.html', () => {
  it('knoppen en kaart', () => {
    for (const z of [HOOR_NOG_EENS, OPNIEUW_ANDER_KIND, BEER_VERDER_KNOP, KRING_KAART.titel, KRING_KAART.tekst, KRING_KAART.knop]) staat(z);
    // De knop van de beer staat in lk.html als 'Verder: de beer verhuist', de rest als hieronder.
    expect(HTML.includes(`html:ico('speaker')+'${HOOR_NOG_EENS}'`)).toBe(true);
  });

  it('de rijen van de verdeling en de meters', () => {
    for (const r of VERDEEL_RIJEN) {
      expect(HTML.includes(`['${r.sleutel}','${r.tekst}']`), r.tekst).toBe(true);
      staat(r.meter);
    }
  });

  it('de fasen en de teksten van het gordijnonderzoek', () => {
    expect(HTML.includes(`const fasen=[${GORDIJN_FASEN.map((f) => `'${f}'`).join(',')}]`)).toBe(true);
    const p = GORDIJN_PANEEL;
    for (const z of [p.verkennen.kop, p.verkennen.verhaal, p.verkennen.vraagKop, p.verkennen.vraag, p.verkennen.verder, p.opzetten.veranderKop, p.opzetten.gelijkKop, p.opzetten.nakijken, p.uitvoeren.kop, p.uitvoeren.uitleg, p.uitvoeren.herhaalbaar, p.uitvoeren.verder, p.concluderen.kop, p.presenteren.kop, p.presenteren.intro, p.presenteren.zin, p.presenteren.nabespreking]) staat(z);
    for (const o of p.opzetten.verander) expect(HTML.includes(`['${o.sleutel}','${o.tekst}']`), o.tekst).toBe(true);
    for (const o of p.opzetten.gelijk) expect(HTML.includes(`['${o.sleutel}','${o.tekst}']`), o.tekst).toBe(true);
  });
});

describe('hulpfuncties', () => {
  it('hoofdletter zet de eerste letter groot', () => {
    expect(hoofdletter('de lamp')).toBe('De lamp');
    expect(hoofdletter('')).toBe('');
  });

  it('zegTerugkoppeling leest kop en uitleg, zonder dubbel leesteken', () => {
    expect(zegTerugkoppeling({ soort: 'ok', titel: 'Alle lichtbronnen branden.', uitleg: 'Kijk.' })).toBe('Alle lichtbronnen branden. Kijk.');
    expect(zegTerugkoppeling({ soort: 'ok', titel: 'Wat een grote schaduw!', uitleg: 'Kleiner.' })).toBe('Wat een grote schaduw! Kleiner.');
    expect(zegTerugkoppeling({ soort: 'warn', titel: 'Kijk naar de meters', uitleg: 'Zo.' })).toBe('Kijk naar de meters. Zo.');
    expect(zegTerugkoppeling({ soort: 'info', titel: 'Klaar', uitleg: null })).toBe('Klaar.');
  });
});
