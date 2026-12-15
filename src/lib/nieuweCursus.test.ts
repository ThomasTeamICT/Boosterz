import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Curriculum } from './curriculumTypes';
import { sanitizeDoelgroep } from './doelgroep';
import type { Minimumdoel, MinimumdoelenIndexSet, MinimumdoelenSetBestand } from './minimumdoelen';
import {
  bewaarStand,
  cursusTitel,
  cursusVoorWizard,
  doelenVoorWizard,
  doelgroepVoorWizard,
  eersteOpenStap,
  importStartUitState,
  isBegonnen,
  laadStand,
  legeStand,
  leerplanVoorWizard,
  leesStand,
  STAND_SLEUTEL,
  stapToegelaten,
  voorstelKeuze,
  wisStand,
  type KlasKeuze,
  type WizardStand,
} from './nieuweCursus';
import { FOUT_DOELEN_NIET_VEILIG, HOOFDSTUK_OEFENINGEN } from './nieuweCursusTeksten';
import { bouwKader, richtingInfo, type KaderSet, type RichtingInfo, type RichtingKader, type RichtingKeuze } from './richtingKader';
import type { MatrixBestand, StudierichtingGroep, Structuuronderdeel } from './studierichtingen';

const VANDAAG = '2026-12-15';

// ── Nagemaakte sets en kaders (zoals in richtingCursus.test.ts) ─────────────

function doel(id: string, code: string, tekst: string, rubrieken: string[] = []): Minimumdoel {
  const titels: Record<string, unknown> = {};
  rubrieken.forEach((titel, i) => { titels[String(i + 1)] = { titel }; });
  return { id, code, tekst, ...(rubrieken.length > 0 ? { extra: { titels } } : {}) };
}

function maakBestand(id: string, naam: string, korteNaam: string, doelen: Minimumdoel[]): MinimumdoelenSetBestand {
  return {
    app: 'boosterz', kind: 'minimumdoelen', v: 1,
    set: {
      id, naam, korteNaam, versie: '1.0', geldigheid: 'Geldig', geldigVan: '2024-09-01', graad: '2de graad', sleutelcompetenties: [],
      bron: 'https://www.onderwijsdoelen.be/', api: 'https://onderwijs.api.vlaanderen.be/onderwijsdoelen',
      naamsvermelding: 'Bron: Vlaamse overheid, Onderwijs en Vorming (onderwijsdoelen.be)',
      licentie: 'nog te bevestigen', opgehaald: '2026-10-05T12:20:49Z', aantal: doelen.length, sha256: 'a'.repeat(64),
    },
    doelen,
  };
}

function indexVan(b: MinimumdoelenSetBestand): MinimumdoelenIndexSet {
  return {
    id: b.set.id, naam: b.set.naam, korteNaam: b.set.korteNaam, versie: '1.0', geldigheid: 'Geldig', graad: '2de graad',
    aantal: b.doelen.length, sha256: `${b.set.id.replace(/\D/g, '')}${'cd'.repeat(32)}`.slice(0, 64), opgehaald: '2026-10-05T12:20:49Z', bestand: `${b.set.id}.json`,
  };
}

function kaderSet(b: MinimumdoelenSetBestand, ids: 'alle' | string[], verplicht = true): KaderSet {
  const index = indexVan(b);
  const lijst = ids === 'alle' ? b.doelen.map((d) => d.id as string) : ids;
  return { set: index, ids: lijst, volledig: lijst.length === index.aantal, verplicht, versieGelijk: true };
}

function maakKader(sets: KaderSet[], keuze: Partial<RichtingKeuze> = {}): RichtingKader {
  const som = (lijst: KaderSet[]) => lijst.reduce((n, k) => n + k.ids.length, 0);
  return {
    keuze: { groep: 'G-0100', soort: 'so', jaar: 3, ...keuze }, herkomst: 'api', opgehaald: '2026-10-09T00:00:00Z',
    sets, aantalDoelen: som(sets), aantalVerplicht: som(sets.filter((k) => k.verplicht)),
    nietVoorDitJaar: [], verborgenOud: 0, verborgenAndereSoort: 0, onbekend: [], teGroot: false,
  };
}

const NAAM = 'Secundair onderwijs 2de graad';
const WISKUNDE = maakBestand('ODS_9201', `${NAAM} -  Wiskunde - Cesuurdoelen`, 'Wiskunde', [
  doel('w1', 'W01', 'De leerlingen rekenen met breuken in contexten.', ['Getallen']),
  doel('w2', 'W02', 'De leerlingen tekenen vlakke figuren.', ['Meetkunde']),
  doel('w3', 'W03', 'De leerlingen vereenvoudigen breukvormen.', ['Algebra']),
  doel('w4', 'W04', 'De leerlingen lezen grafieken.', ['Breuken en verhoudingen']),
  doel('w5', 'W05', 'De leerlingen schatten resultaten.', ['Getallen']),
]);
const STEM = maakBestand('ODS_9202', `${NAAM} -  STEM - Cesuurdoelen`, 'STEM', [
  doel('s1', 'S01', 'De leerlingen gebruiken breuken in een technisch probleem.'),
  doel('s2', 'S02', 'De leerlingen ontwerpen een eenvoudig systeem.'),
]);
const NEDERLANDS = maakBestand('ODS_9203', `${NAAM} -  Nederlands - Cesuurdoelen`, 'Nederlands', [
  doel('n1', 'N01', 'De leerlingen lezen een zakelijke tekst.'),
  doel('n2', 'N02', 'De leerlingen schrijven een verslag.'),
]);
const BESTANDEN = new Map([WISKUNDE, STEM, NEDERLANDS].map((b) => [b.set.id, b]));

/** Klas 1: wiskunde (deel: w1, w2, w3, w4), STEM en Nederlands. Klas 2: wiskunde (deel: w1, w5) en Nederlands. */
const KADER_1 = maakKader([kaderSet(WISKUNDE, ['w1', 'w2', 'w3', 'w4']), kaderSet(STEM, 'alle'), kaderSet(NEDERLANDS, 'alle')], { groep: 'G-0100', jaar: 3 });
const KADER_2 = maakKader([kaderSet(WISKUNDE, ['w1', 'w5']), kaderSet(NEDERLANDS, 'alle')], { groep: 'G-0200', jaar: 5 });

// ── Nagemaakte matrix, voor RichtingInfo ────────────────────────────────────

function onderdeel(nummer: number, groep: string, extra: Partial<Structuuronderdeel> = {}): Structuuronderdeel {
  return { nummer, groep, titel: `Onderdeel ${nummer}`, onderwijsvorm: 'ASO', begindatum: '2021-09-01', leerjaren: [{ code: '1' }, { code: '2' }], hoofdstructuren: ['311'], ...extra };
}

function groepVan(nummer: string, titel: string, onderdelen: number[], extra: Partial<StudierichtingGroep> = {}): StudierichtingGroep {
  return { nummer, titel, graad: '2', finaliteit: 'DO', onderdelen, ...extra };
}

const MATRIX: MatrixBestand = {
  app: 'boosterz', kind: 'studierichtingen', v: 1, bron: 'x', api: 'x', naamsvermelding: 'x', licentie: 'x', opgehaald: '2026-10-09T00:00:00Z',
  aantalGroepen: 2, aantalOnderdelen: 2, sha256: 'f'.repeat(64),
  groepen: [groepVan('G-0100', 'Economische wetenschappen', [100]), groepVan('G-0200', 'Onthaal en recreatie', [200], { graad: '3', finaliteit: 'A' })],
  onderdelen: [onderdeel(100, 'G-0100', { titel: 'Economische wetenschappen' }), onderdeel(200, 'G-0200', { titel: 'Onthaal en recreatie' })],
};
const INFO_1 = richtingInfo(MATRIX, 'G-0100', VANDAAG) as RichtingInfo;
const INFO_2 = richtingInfo(MATRIX, 'G-0200', VANDAAG) as RichtingInfo;

const KLAS_1: KlasKeuze = { groep: 'G-0100', titel: 'Economische wetenschappen', graad: 2, jaar: 3, soort: 'so' };
const KLAS_2: KlasKeuze = { groep: 'G-0200', titel: 'Onthaal en recreatie', graad: 3, jaar: 5, soort: 'so' };

function stand(extra: Partial<WizardStand> = {}): WizardStand {
  return { ...legeStand(), klassen: [KLAS_1], vak: 'wiskunde', bereikt: 'klopt', ...extra };
}

// ── leesStand ───────────────────────────────────────────────────────────────

describe('leesStand', () => {
  it('geeft een lege stand voor rommel, een andere versie of niets', () => {
    for (const ruw of [undefined, null, 'tekst', 42, [], { v: 2, vak: 'wiskunde' }, { vak: 'wiskunde' }]) {
      expect(leesStand(ruw)).toStrictEqual(legeStand());
    }
  });

  it('gooit nooit, ook niet bij een eigenschap die gooit', () => {
    const boos = { v: 1 };
    Object.defineProperty(boos, 'klassen', { enumerable: true, get() { throw new Error('boem'); } });
    expect(() => leesStand(boos)).not.toThrow();
    expect(leesStand(boos)).toStrictEqual(legeStand());
  });

  it('laat een geldige stand ongewijzigd door, en is idempotent', () => {
    const s: WizardStand = {
      v: 1, klassen: [KLAS_1, KLAS_2], zonderKlas: false, praktijk: false, vak: 'wiskunde', onderwerp: 'breuken', titel: 'Breuken',
      doelen: ['ODS_9201|w1'], extraSets: ['ODS_9203'], competenties: null, begin: 'oefeningen', oefeningen: ['oef1'], bereikt: 'begin',
    };
    expect(leesStand(s)).toStrictEqual(s);
    expect(leesStand(JSON.parse(JSON.stringify(s)))).toStrictEqual(s);
    expect(leesStand(leesStand(s))).toStrictEqual(s);
  });

  it('saneert de klassen: geldige groep, titel op één regel, jaar bij de graad, zonder dubbels, hoogstens 9', () => {
    const klassen = [
      { groep: 'kapot', titel: 'x', soort: 'so' },
      { groep: 'G-0100', titel: '  Economische\n wetenschappen ', graad: 2, jaar: 6, soort: 'raar', onderdeel: -1 },
      { groep: 'G-0100', titel: 'dubbel', graad: 2, soort: 'so' },
      ...Array.from({ length: 12 }, (_, i) => ({ groep: `G-${1000 + i}`, titel: `Klas ${i}`, graad: 3, jaar: 5, soort: 'buso' })),
    ];
    const s = leesStand({ v: 1, klassen, zonderKlas: true, praktijk: true });
    expect(s.klassen).toHaveLength(9);
    expect(s.klassen[0]).toStrictEqual({ groep: 'G-0100', titel: 'Economische wetenschappen', graad: 2, soort: 'so' });
    expect(s.klassen[1]).toStrictEqual({ groep: 'G-1000', titel: 'Klas 0', graad: 3, jaar: 5, soort: 'buso' });
    expect(s.zonderKlas).toBe(false);
    expect(s.praktijk).toBe(false);
  });

  it('zonderKlas en praktijk alleen waar het kan', () => {
    expect(leesStand({ v: 1, zonderKlas: true }).zonderKlas).toBe(true);
    expect(leesStand({ v: 1, zonderKlas: 'ja' }).zonderKlas).toBe(false);
    expect(leesStand({ v: 1, klassen: [KLAS_1], praktijk: true }).praktijk).toBe(true);
    expect(leesStand({ v: 1, klassen: [KLAS_1, KLAS_2], praktijk: true }).praktijk).toBe(false);
  });

  it('knipt teksten af en maakt een lege titel het voorstel (null)', () => {
    const s = leesStand({ v: 1, vak: 'w'.repeat(200), onderwerp: 'o'.repeat(300), titel: '   ' });
    expect(s.vak).toHaveLength(80);
    expect(s.onderwerp).toHaveLength(120);
    expect(s.titel).toBeNull();
    expect(leesStand({ v: 1, titel: 5 }).titel).toBeNull();
  });

  it('houdt alleen geldige doelsleutels, set-ids en oefeningen, zonder dubbels', () => {
    const s = leesStand({
      v: 1,
      doelen: ['ODS_1|a', 'ODS_1|a', 'ODS_1|', '|a', 'XYZ|a', 'ODS_1|a|b', 7, 'ODS_2| b '],
      extraSets: ['ODS_3', 'ODS_3', 'set', 9],
      oefeningen: ['a', 'a', '', 3, 'b'],
    });
    expect(s.doelen).toStrictEqual(['ODS_1|a', 'ODS_2| b']);
    expect(s.extraSets).toStrictEqual(['ODS_3']);
    expect(s.oefeningen).toStrictEqual(['a', 'b']);
    expect(leesStand({ v: 1, doelen: 'ODS_1|a' }).doelen).toBeNull();
  });

  it('competenties: alleen gewone sleutels met lijsten; __proto__ vervuilt niets', () => {
    const ruw = JSON.parse('{"v":1,"competenties":{"__proto__":{"x":["1"]},"BK_1":["a","a","b"],"BK_2":"rommel"}}');
    const s = leesStand(ruw);
    expect(s.competenties).toStrictEqual({ BK_1: ['a', 'b'], BK_2: [] });
    expect(({} as Record<string, unknown>).x).toBeUndefined();
    expect(leesStand({ v: 1, competenties: [] }).competenties).toBeNull();
  });

  it('begin en bereikt: een onbekende waarde wordt de standaard', () => {
    const s = leesStand({ v: 1, begin: 'magie', bereikt: 'einde' });
    expect(s.begin).toBe('geraamte');
    expect(s.bereikt).toBe('klas');
  });
});

describe('laadStand, bewaarStand en wisStand', () => {
  function geheugen(): Storage {
    const m = new Map<string, string>();
    return {
      get length() { return m.size; },
      clear: () => m.clear(),
      getItem: (k) => m.get(k) ?? null,
      key: (i) => [...m.keys()][i] ?? null,
      removeItem: (k) => { m.delete(k); },
      setItem: (k, v) => { m.set(k, v); },
    };
  }

  it('bewaart gesaneerd onder de vaste sleutel en leest het terug', () => {
    const o = geheugen();
    expect(bewaarStand(o, stand({ onderwerp: 'breuken' }))).toBe(true);
    expect(JSON.parse(o.getItem(STAND_SLEUTEL) as string).onderwerp).toBe('breuken');
    expect(laadStand(o)).toStrictEqual(stand({ onderwerp: 'breuken' }));
    wisStand(o);
    expect(o.getItem(STAND_SLEUTEL)).toBeNull();
    expect(laadStand(o)).toStrictEqual(legeStand());
  });

  it('een opslag die gooit of ontbreekt, of kapotte JSON: nooit een fout', () => {
    const boos = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('vol'); }, removeItem: () => { throw new Error('x'); } };
    expect(laadStand(boos)).toStrictEqual(legeStand());
    expect(bewaarStand(boos, stand())).toBe(false);
    expect(() => wisStand(boos)).not.toThrow();
    expect(laadStand(undefined)).toStrictEqual(legeStand());
    expect(bewaarStand(undefined, stand())).toBe(false);
    expect(laadStand({ getItem: () => '{kapot' })).toStrictEqual(legeStand());
  });
});

// ── Stappen en titel ────────────────────────────────────────────────────────

describe('eersteOpenStap en stapToegelaten', () => {
  it('volgt de antwoorden en de verste stap', () => {
    expect(eersteOpenStap(legeStand())).toBe('klas');
    expect(eersteOpenStap({ ...legeStand(), zonderKlas: true })).toBe('vak');
    expect(eersteOpenStap(stand({ vak: '  ', bereikt: 'klopt' }))).toBe('vak');
    expect(eersteOpenStap(stand({ bereikt: 'vak' }))).toBe('doelen');
    expect(eersteOpenStap(stand({ bereikt: 'doelen' }))).toBe('doelen');
    expect(eersteOpenStap(stand({ bereikt: 'begin' }))).toBe('begin');
    expect(eersteOpenStap(stand({ bereikt: 'klopt' }))).toBe('klopt');
  });

  it('zonder klas valt de stap met doelen weg', () => {
    expect(eersteOpenStap({ ...legeStand(), zonderKlas: true, vak: 'LO', bereikt: 'vak' })).toBe('begin');
  });

  it('"Met oefeningen" zonder gekozen oefening is nog open', () => {
    expect(eersteOpenStap(stand({ begin: 'oefeningen', oefeningen: [] }))).toBe('begin');
    expect(eersteOpenStap(stand({ begin: 'oefeningen', oefeningen: ['a'] }))).toBe('klopt');
  });

  it('een latere stap zonder de vorige antwoorden is niet toegelaten', () => {
    expect(stapToegelaten(legeStand(), 'klas')).toBe(true);
    expect(stapToegelaten(legeStand(), 'klopt')).toBe(false);
    expect(stapToegelaten(stand({ bereikt: 'vak' }), 'vak')).toBe(true);
    expect(stapToegelaten(stand({ bereikt: 'vak' }), 'begin')).toBe(false);
    expect(stapToegelaten(stand(), 'onzin' as never)).toBe(false);
  });

  it('isBegonnen', () => {
    expect(isBegonnen(legeStand())).toBe(false);
    expect(isBegonnen(stand())).toBe(true);
  });
});

describe('cursusTitel', () => {
  it('de eigen titel, dan het onderwerp met een hoofdletter, dan vak en klassen', () => {
    expect(cursusTitel(stand({ titel: '  Mijn cursus ', onderwerp: 'breuken' }))).toBe('Mijn cursus');
    expect(cursusTitel(stand({ onderwerp: 'breuken' }))).toBe('Breuken');
    expect(cursusTitel(stand())).toBe('Wiskunde · 3de jaar · Economische wetenschappen');
    expect(cursusTitel(stand({ klassen: [KLAS_1, KLAS_2] }))).toBe('Wiskunde · 3de jaar · Economische wetenschappen en 5de jaar · Onthaal en recreatie');
    expect(cursusTitel({ ...legeStand(), klassen: [{ groep: 'G-0308', titel: 'Eerste leerjaar B', graad: 1, jaar: 1, soort: 'so' }], vak: 'wiskunde' }))
      .toBe('Wiskunde · 1ste leerjaar B');
  });

  it('zonder klas het vak, zonder vak "Nieuwe cursus", en hoogstens 120 tekens', () => {
    expect(cursusTitel({ ...legeStand(), zonderKlas: true, vak: 'LO' })).toBe('LO');
    expect(cursusTitel(legeStand())).toBe('Nieuwe cursus');
    expect(cursusTitel(stand({ onderwerp: 'x'.repeat(200) })).length).toBeLessThanOrEqual(120);
  });
});

// ── Doelen ──────────────────────────────────────────────────────────────────

describe('doelenVoorWizard en voorstelKeuze', () => {
  it('één klas: de deelset van het vak en de STEM-set apart; zonder onderwerp is niets aangevinkt', () => {
    const r = doelenVoorWizard({ kaders: [KADER_1], bestanden: BESTANDEN, vak: 'wiskunde', onderwerp: '' });
    expect(r.geenVak).toBe(false);
    expect(r.setsNodig).toStrictEqual([]);
    expect(r.doelen.map((d) => d.sleutel)).toStrictEqual(['ODS_9201|w1', 'ODS_9201|w2', 'ODS_9201|w3', 'ODS_9201|w4', 'ODS_9202|s1', 'ODS_9202|s2']);
    expect(r.doelen.filter((d) => d.stem).map((d) => d.id)).toStrictEqual(['s1', 's2']);
    expect(r.doelen.every((d) => d.score === 0)).toBe(true);
    expect(voorstelKeuze(r.doelen)).toStrictEqual([]);
    expect(r.doelen[0]).toMatchObject({ set: 'ODS_9201', id: 'w1', vakNaam: 'Wiskunde', rubriek: 'Getallen', klassen: [0] });
  });

  it('met onderwerp: op score, hoogste eerst; STEM nooit in het voorstel', () => {
    const r = doelenVoorWizard({ kaders: [KADER_1], bestanden: BESTANDEN, vak: 'wiskunde', onderwerp: 'de breuken' });
    const scores = Object.fromEntries(r.doelen.map((d) => [d.id, d.score]));
    // w1: dezelfde stam (2); w3: "breukvormen", een samenstelling (1); w4: alleen in de rubriek (1); s1: dezelfde stam, maar STEM.
    expect(scores).toMatchObject({ w1: 2, w3: 1, w4: 1, s1: 2, w2: 0 });
    expect(r.doelen.slice(0, 2).map((d) => d.id)).toStrictEqual(['w1', 's1']);
    expect(voorstelKeuze(r.doelen)).toStrictEqual(['ODS_9201|w1', 'ODS_9201|w3', 'ODS_9201|w4']);
  });

  it('twee klassen: de vereniging, met per doel de klassen waarvoor het geldt', () => {
    const r = doelenVoorWizard({ kaders: [KADER_1, KADER_2], bestanden: BESTANDEN, vak: 'wiskunde', onderwerp: '' });
    const klassen = Object.fromEntries(r.doelen.map((d) => [d.id, d.klassen]));
    expect(klassen).toMatchObject({ w1: [0, 1], w2: [0], w3: [0], w4: [0], w5: [1] });
    expect(r.doelen.filter((d) => d.sleutel === 'ODS_9201|w1')).toHaveLength(1);
  });

  it('een set die nog niet geladen is, staat in setsNodig; geenVak als niets het vak noemt', () => {
    const zonderStem = new Map(BESTANDEN);
    zonderStem.delete('ODS_9202');
    const r = doelenVoorWizard({ kaders: [KADER_1], bestanden: zonderStem, vak: 'wiskunde', onderwerp: '' });
    expect(r.setsNodig).toStrictEqual(['ODS_9202']);
    expect(doelenVoorWizard({ kaders: [KADER_1], bestanden: BESTANDEN, vak: 'godsdienst', onderwerp: '' })).toStrictEqual({ doelen: [], setsNodig: [], geenVak: true });
    expect(doelenVoorWizard({ kaders: [KADER_1], bestanden: BESTANDEN, vak: '', onderwerp: '' }).geenVak).toBe(true);
    expect(doelenVoorWizard({ kaders: [], bestanden: BESTANDEN, vak: 'wiskunde', onderwerp: 'x' }).doelen).toStrictEqual([]);
  });

  it('extraSets brengt een ander vak erbij, niet als STEM', () => {
    const r = doelenVoorWizard({ kaders: [KADER_1], bestanden: BESTANDEN, vak: 'wiskunde', onderwerp: 'verslag', extraSets: ['ODS_9203', 'ODS_9999'] });
    const n2 = r.doelen.find((d) => d.id === 'n2');
    expect(n2).toMatchObject({ stem: false, score: 2, vakNaam: 'Nederlands' });
    expect(voorstelKeuze(r.doelen)).toStrictEqual(['ODS_9203|n2']);
  });

  it('een vak met alleen STEM-sets (wiskunde in de 1ste graad): die tellen als het vak', () => {
    const kader = maakKader([kaderSet(STEM, 'alle'), kaderSet(NEDERLANDS, 'alle')]);
    const r = doelenVoorWizard({ kaders: [kader], bestanden: BESTANDEN, vak: 'stem', onderwerp: 'breuken' });
    expect(r.doelen.every((d) => !d.stem)).toBe(true);
    expect(voorstelKeuze(r.doelen)).toStrictEqual(['ODS_9202|s1']);
  });
});

// ── Doelgroep ───────────────────────────────────────────────────────────────

describe('doelgroepVoorWizard', () => {
  it('de eerste klas met het vak, de andere in ook', () => {
    const d = doelgroepVoorWizard(stand({ klassen: [KLAS_1, KLAS_2] }), [INFO_1, INFO_2]);
    expect(d).toStrictEqual({
      groep: 'G-0100', titel: 'Economische wetenschappen', soort: 'so', graad: 2, jaar: 3, vak: 'wiskunde',
      ook: [{ groep: 'G-0200', titel: 'Onthaal en recreatie', soort: 'so', graad: 3, jaar: 5 }],
    });
    expect(sanitizeDoelgroep(d)).toStrictEqual(d);
  });

  it('één klas: geen ook; zonder klas: undefined; zonder info: uit de keuze zelf', () => {
    expect(doelgroepVoorWizard(stand(), [INFO_1])?.ook).toBeUndefined();
    expect(doelgroepVoorWizard({ ...legeStand(), zonderKlas: true }, [])).toBeUndefined();
    expect(doelgroepVoorWizard(stand({ klassen: [KLAS_2] }), [])).toMatchObject({ groep: 'G-0200', jaar: 5, vak: 'wiskunde' });
  });
});

// ── Leerplan ────────────────────────────────────────────────────────────────

describe('leerplanVoorWizard', () => {
  const basis = { infos: [INFO_1], kaders: [KADER_1], bestanden: BESTANDEN, curricula: [] as Curriculum[] };

  it('zonder klas of zonder gekozen doel: geen leerplan', () => {
    expect(leerplanVoorWizard({ ...basis, stand: { ...legeStand(), zonderKlas: true, vak: 'LO' } })).toStrictEqual({ geen: true });
    expect(leerplanVoorWizard({ ...basis, stand: stand({ doelen: [] }) })).toStrictEqual({ geen: true });
    // Zonder onderwerp volgt het voorstel niets.
    expect(leerplanVoorWizard({ ...basis, stand: stand({ doelen: null }) })).toStrictEqual({ geen: true });
  });

  it('een nieuw, nagekeken leerplan met precies de gekozen doelen en de doelgroep van de eerste klas', () => {
    const r = leerplanVoorWizard({ ...basis, stand: stand({ onderwerp: 'breuken', doelen: ['ODS_9201|w3', 'ODS_9201|w1', 'ODS_9203|n2'] }) });
    if (!('leerplan' in r)) throw new Error(JSON.stringify(r));
    expect(r.nieuw).toBe(true);
    expect(r.leerplan.controle?.status).toBe('gecontroleerd');
    expect(r.leerplan.goals.map((g) => g.refs?.[0]?.id)).toStrictEqual(['w1', 'w3', 'n2']);
    expect(r.leerplan.title).toBe('Breuken · Wiskunde · Economische wetenschappen · 2de graad');
    expect(r.leerplan.doelgroep?.groep).toBe('G-0100');
    expect(r.leerplan.doelgroep?.jaar).toBeUndefined();
    expect(r.leerplan.doelgroep?.volgtKader).toBeUndefined();
    expect(r.leerplan.doelgroep?.ook).toBeUndefined();
  });

  it('volgt het voorstel als doelen null is', () => {
    const r = leerplanVoorWizard({ ...basis, stand: stand({ onderwerp: 'breuken', doelen: null }) });
    if (!('leerplan' in r)) throw new Error(JSON.stringify(r));
    expect(r.leerplan.goals.map((g) => g.refs?.[0]?.id)).toStrictEqual(['w1', 'w3', 'w4']);
  });

  it('hergebruikt een leerplan met exact dezelfde keuze, anders niet', () => {
    const eerste = leerplanVoorWizard({ ...basis, stand: stand({ doelen: ['ODS_9201|w1', 'ODS_9201|w3'] }) });
    if (!('leerplan' in eerste)) throw new Error('geen leerplan');
    const opnieuw = leerplanVoorWizard({ ...basis, curricula: [eerste.leerplan], stand: stand({ doelen: ['ODS_9201|w3', 'ODS_9201|w1'] }) });
    expect(opnieuw).toStrictEqual({ leerplan: eerste.leerplan, nieuw: false });
    const anders = leerplanVoorWizard({ ...basis, curricula: [eerste.leerplan], stand: stand({ doelen: ['ODS_9201|w1'] }) });
    expect('nieuw' in anders && anders.nieuw).toBe(true);
  });

  it('een doel buiten het kader, buiten de koppeling, of een set die niet geladen is: een probleem', () => {
    const p = { probleem: FOUT_DOELEN_NIET_VEILIG };
    expect(leerplanVoorWizard({ ...basis, stand: stand({ doelen: ['ODS_9999|x'] }) })).toStrictEqual(p);
    // w5 staat in de set, maar niet in de koppeling van klas 1.
    expect(leerplanVoorWizard({ ...basis, stand: stand({ doelen: ['ODS_9201|w1', 'ODS_9201|w5'] }) })).toStrictEqual(p);
    const zonderNl = new Map(BESTANDEN);
    zonderNl.delete('ODS_9203');
    expect(leerplanVoorWizard({ ...basis, bestanden: zonderNl, stand: stand({ doelen: ['ODS_9203|n1'] }) })).toStrictEqual(p);
    // Een volledige set: een nummer dat niet (meer) in het bestand staat.
    expect(leerplanVoorWizard({ ...basis, stand: stand({ doelen: ['ODS_9203|n9'] }) })).toStrictEqual(p);
  });

  it('een info die niet bij de eerste klas hoort: een probleem, niets gemaakt', () => {
    expect(leerplanVoorWizard({ ...basis, infos: [INFO_2], stand: stand({ doelen: ['ODS_9201|w1'] }) })).toStrictEqual({ probleem: FOUT_DOELEN_NIET_VEILIG });
  });

  it('twee klassen: een doel van alleen de tweede klas mag ook', () => {
    const r = leerplanVoorWizard({
      ...basis, infos: [INFO_1, INFO_2], kaders: [KADER_1, KADER_2], stand: stand({ klassen: [KLAS_1, KLAS_2], doelen: ['ODS_9201|w5', 'ODS_9201|w1'] }),
    });
    if (!('leerplan' in r)) throw new Error(JSON.stringify(r));
    expect(r.leerplan.goals.map((g) => g.refs?.[0]?.id)).toStrictEqual(['w1', 'w5']);
  });
});

// ── Cursus ──────────────────────────────────────────────────────────────────

describe('cursusVoorWizard', () => {
  function leerplan(doelen: string[], extra: Partial<WizardStand> = {}): Curriculum {
    const r = leerplanVoorWizard({ infos: [INFO_1], kaders: [KADER_1], bestanden: BESTANDEN, curricula: [], stand: stand({ doelen, ...extra }) });
    if (!('leerplan' in r)) throw new Error('geen leerplan');
    return r.leerplan;
  }

  it('een geraamte met de doelcodes; één hoofdstuk krijgt de naam van het onderwerp', () => {
    const s = stand({ onderwerp: 'breuken', doelen: ['ODS_9201|w1', 'ODS_9201|w3'] });
    const lp = leerplan(s.doelen as string[], { onderwerp: 'breuken' });
    const c = cursusVoorWizard({ stand: s, leerplan: lp, infos: [INFO_1], auteur: 'Juf' });
    expect(c.title).toBe('Breuken');
    expect(c.author).toBe('Juf');
    expect(c.curriculumId).toBe(lp.id);
    expect(c.chapters).toHaveLength(1);
    expect(c.chapters[0].title).toBe('Breuken');
    const codes = c.chapters.flatMap((h) => h.sections.flatMap((x) => x.goalCodes ?? []));
    expect(codes.sort()).toStrictEqual(lp.goals.map((g) => g.code).sort());
    expect(c.doelgroep).toMatchObject({ groep: 'G-0100', jaar: 3, vak: 'wiskunde' });
    expect(c.doelgroep?.kader).toBeUndefined();
  });

  it('meer hoofdstukken houden hun eigen naam', () => {
    const s = stand({ onderwerp: 'breuken', doelen: ['ODS_9201|w1', 'ODS_9203|n1'] });
    const c = cursusVoorWizard({ stand: s, leerplan: leerplan(s.doelen as string[]), infos: [INFO_1], auteur: '' });
    expect(c.chapters.map((h) => h.title)).toStrictEqual(['Wiskunde', 'Nederlands']);
  });

  it('zonder leerplan: de lege cursus met de doelgroep en de andere klassen', () => {
    const c = cursusVoorWizard({ stand: stand({ klassen: [KLAS_1, KLAS_2] }), infos: [INFO_1, INFO_2], auteur: '' });
    expect(c.curriculumId).toBeUndefined();
    expect(c.chapters).toHaveLength(1);
    expect(c.doelgroep?.ook).toStrictEqual([{ groep: 'G-0200', titel: 'Onthaal en recreatie', soort: 'so', graad: 3, jaar: 5 }]);
    expect(c.subtitle).toBe('wiskunde · Economische wetenschappen · 3de jaar');
  });

  it('zonder klas: geen doelgroep', () => {
    const c = cursusVoorWizard({ stand: { ...legeStand(), zonderKlas: true, vak: 'LO', onderwerp: 'turnen' }, infos: [], auteur: '' });
    expect(c.doelgroep).toBeUndefined();
    expect(c.title).toBe('Turnen');
    expect(c.chapters[0].title).toBe('Turnen');
  });

  it('met oefeningen: een eerste hoofdstuk zonder doelcodes, alleen bestaande oefeningen, in de volgorde van de keuze', () => {
    const s = stand({ begin: 'oefeningen', oefeningen: ['b', 'weg', 'a'], doelen: ['ODS_9201|w1'] });
    const c = cursusVoorWizard({ stand: s, leerplan: leerplan(['ODS_9201|w1']), infos: [INFO_1], auteur: '', oefeningen: [{ id: 'a' }, { id: 'b' }] });
    expect(c.chapters).toHaveLength(2);
    const eerste = c.chapters[0];
    expect(eerste.title).toBe(HOOFDSTUK_OEFENINGEN);
    expect(eerste.sections.every((x) => x.goalCodes === undefined)).toBe(true);
    expect(eerste.sections[0].blocks.map((b) => (b.type === 'widget' ? b.widgetId : ''))).toStrictEqual(['b', 'a']);
  });

  it('oefeningen zonder bestaande oefening, of een andere start: geen extra hoofdstuk', () => {
    const met = cursusVoorWizard({ stand: stand({ begin: 'oefeningen', oefeningen: ['weg'] }), infos: [INFO_1], auteur: '', oefeningen: [{ id: 'a' }] });
    expect(met.chapters).toHaveLength(1);
    const zonderLijst = cursusVoorWizard({ stand: stand({ begin: 'oefeningen', oefeningen: ['a'] }), infos: [INFO_1], auteur: '' });
    expect(zonderLijst.chapters).toHaveLength(1);
    const geraamte = cursusVoorWizard({ stand: stand({ begin: 'geraamte', oefeningen: ['a'] }), infos: [INFO_1], auteur: '', oefeningen: [{ id: 'a' }] });
    expect(geraamte.chapters).toHaveLength(1);
  });
});

// ── Import ──────────────────────────────────────────────────────────────────

describe('importStartUitState', () => {
  const lp = { id: 'lp1' } as Curriculum;

  it('neemt een gekend leerplan, een gesaneerde doelgroep en de titel over', () => {
    const state = { nieuweCursus: { curriculumId: 'lp1', doelgroep: { groep: 'G-0100', titel: 'X', graad: 2, jaar: 3, kader: 'a'.repeat(64) }, titel: ' Breuken\n' } };
    expect(importStartUitState(state, [lp])).toStrictEqual({
      curriculumId: 'lp1', doelgroep: { groep: 'G-0100', titel: 'X', soort: 'so', graad: 2, jaar: 3 }, titel: 'Breuken',
    });
  });

  it('een onbekend leerplan of rommel geeft undefined; een ongeldige doelgroep of titel valt weg', () => {
    expect(importStartUitState({ nieuweCursus: { curriculumId: 'weg' } }, [lp])).toBeUndefined();
    for (const s of [undefined, null, 'x', [], {}, { nieuweCursus: 'x' }, { nieuweCursus: { curriculumId: 5 } }]) {
      expect(importStartUitState(s, [lp])).toBeUndefined();
    }
    expect(importStartUitState({ nieuweCursus: { curriculumId: 'lp1', doelgroep: { groep: 'kapot' }, titel: '' } }, [lp])).toStrictEqual({ curriculumId: 'lp1' });
  });

  it('zonder leerplan gaan de klas en de titel mee; zonder klas is er niets om mee te nemen', () => {
    const doelgroep = { groep: 'G-0100', titel: 'X', graad: 2, jaar: 3 };
    expect(importStartUitState({ nieuweCursus: { doelgroep, titel: 'PAV' } }, [lp])).toStrictEqual({
      doelgroep: { groep: 'G-0100', titel: 'X', soort: 'so', graad: 2, jaar: 3 }, titel: 'PAV',
    });
    expect(importStartUitState({ nieuweCursus: { titel: 'PAV' } }, [lp])).toBeUndefined();
    expect(importStartUitState({ nieuweCursus: { doelgroep: { groep: 'kapot' }, titel: 'PAV' } }, [lp])).toBeUndefined();
    // Een leerplan dat meekomt maar hier niet staat, blijft een reden om niets over te nemen.
    expect(importStartUitState({ nieuweCursus: { curriculumId: 'weg', doelgroep, titel: 'PAV' } }, [lp])).toBeUndefined();
    expect(importStartUitState({ nieuweCursus: { curriculumId: null, doelgroep, titel: 'PAV' } }, [lp])).toBeUndefined();
  });
});

// ── Op de echte gegevens: 1B en 2B samen, wiskunde, breuken ─────────────────

const WORTEL = fileURLToPath(new URL('../../', import.meta.url));
const STRUCTUUR = join(WORTEL, 'public', 'leerplannen', 'structuur');
const MINIMUMDOELEN = join(WORTEL, 'public', 'leerplannen', 'minimumdoelen');
const HEEFT_ECHTE = ['studierichtingen.json', 'richtingdoelen/index.json', 'richtingdoelen/G-0308.json', 'richtingdoelen/G-0355.json']
  .every((p) => existsSync(join(STRUCTUUR, p))) && existsSync(join(MINIMUMDOELEN, 'index.json'));

function lees<T>(pad: string): T {
  return JSON.parse(readFileSync(pad, 'utf8')) as T;
}

describe.runIf(HEEFT_ECHTE)('op de echte gegevens (tolerant voor een maandelijkse update)', () => {
  it('1B en 2B wiskunde met onderwerp "breuken": een voorstel, een nagekeken leerplan en een cursus voor twee klassen', () => {
    const matrix = lees<MatrixBestand>(join(STRUCTUUR, 'studierichtingen.json'));
    const index = lees<{ groepen: { groep: string }[] }>(join(STRUCTUUR, 'richtingdoelen', 'index.json'));
    const sets = lees<{ sets: MinimumdoelenIndexSet[] }>(join(MINIMUMDOELEN, 'index.json')).sets;
    const maak = (groep: string, jaar: number) => {
      const info = richtingInfo(matrix, groep, VANDAAG) as RichtingInfo;
      const kader = bouwKader(lees(join(STRUCTUUR, 'richtingdoelen', `${groep}.json`)), index.groepen.find((r) => r.groep === groep) as any, sets, { groep, jaar, soort: 'so' }, info);
      return { info, kader };
    };
    const a = maak('G-0308', 1);
    const b = maak('G-0355', 2);
    const bestanden = new Map<string, MinimumdoelenSetBestand>();
    for (const k of [...a.kader.sets, ...b.kader.sets]) {
      const pad = join(MINIMUMDOELEN, k.set.bestand);
      if (existsSync(pad)) bestanden.set(k.set.id, lees(pad));
    }
    const r = doelenVoorWizard({ kaders: [a.kader, b.kader], bestanden, vak: 'wiskunde', onderwerp: 'breuken' });
    expect(r.geenVak).toBe(false);
    expect(r.doelen.length).toBeGreaterThan(0);
    const voorstel = voorstelKeuze(r.doelen);
    expect(voorstel.length).toBeGreaterThan(0);

    const s: WizardStand = {
      ...legeStand(), klassen: [
        { groep: 'G-0308', titel: 'Eerste leerjaar B', graad: 1, jaar: 1, soort: 'so' },
        { groep: 'G-0355', titel: 'Tweede leerjaar B', graad: 1, jaar: 2, soort: 'so' },
      ], vak: 'wiskunde', onderwerp: 'breuken', bereikt: 'klopt',
    };
    const lp = leerplanVoorWizard({ stand: s, infos: [a.info, b.info], kaders: [a.kader, b.kader], bestanden, curricula: [] });
    if (!('leerplan' in lp)) throw new Error(JSON.stringify(lp));
    expect(lp.leerplan.goals).toHaveLength(voorstel.length);
    expect(lp.leerplan.title).not.toMatch(/ODS_|G-\d/);
    const c = cursusVoorWizard({ stand: s, leerplan: lp.leerplan, infos: [a.info, b.info], auteur: '' });
    expect(c.doelgroep).toMatchObject({ groep: 'G-0308', jaar: 1, ook: [{ groep: 'G-0355', jaar: 2 }] });
    expect(c.title).toBe('Breuken');
  });
});
