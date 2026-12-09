// De nieuwe scènes van de kijkdoos (LM-2): normaliseren, vergelijken, het label en het moment per scène.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { GROOT_KLEIN, SPIEGEL, STOFFEN } from '..';
import { SCENES, kijkdoosLabel, normaliseer, zelfdeToestand, type SceneToestand } from './toestand';
import { MOMENT_SCENES, isMomentScene, isSpiegelHoek, labelMoment, momentVanScene, normaliseerMoment, zelfdeMoment } from './toestandMomenten';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const LK = readFileSync(path.resolve(HIER, '../../../../../tools/prototypes/lichtkamer/lichtkamer.html'), 'utf8');
const raar = <T>(x: unknown) => x as T;

describe('de nieuwe scènes in SceneToestand', () => {
  it('SCENES kent de drie scènes van het 4de en de vijf nieuwe, in die volgorde', () => {
    expect(SCENES).toEqual(['voorspel', 'kaartjes', 'onderzoek', 'bronnen', 'spiegel', 'groot-klein', 'stoffen', 'gordijn']);
    expect(MOMENT_SCENES).toEqual(['bronnen', 'spiegel', 'groot-klein', 'stoffen', 'gordijn']);
  });

  it('momentVanScene: kleuter, 6de, en al de rest is het 4de', () => {
    expect(['bronnen', 'spiegel', 'groot-klein'].map(momentVanScene)).toEqual(['einde-kleuter', 'einde-kleuter', 'einde-kleuter']);
    expect(['stoffen', 'gordijn'].map(momentVanScene)).toEqual(['einde-6de', 'einde-6de']);
    expect(['voorspel', 'kaartjes', 'onderzoek', 'iets', ''].map(momentVanScene)).toEqual(Array(5).fill('einde-4de'));
  });

  it('isMomentScene herkent alleen de vijf nieuwe', () => {
    expect(isMomentScene({ scene: 'bronnen' })).toBe(true);
    expect(isMomentScene({ scene: 'voorspel' })).toBe(false);
    expect(isMomentScene({ scene: 'toString' })).toBe(false);
  });
});

describe('normaliseren', () => {
  it('bronnen: elk veld dat geen true is, wordt false', () => {
    expect(normaliseer({ scene: 'bronnen', aan: { lamp: true, kaars: false, zaklamp: true } })).toEqual({ scene: 'bronnen', aan: { lamp: true, kaars: false, zaklamp: true } });
    expect(normaliseer(raar<SceneToestand>({ scene: 'bronnen', aan: { lamp: 1, kaars: 'ja', zaklamp: null } }))).toEqual({ scene: 'bronnen', aan: { lamp: false, kaars: false, zaklamp: false } });
    expect(normaliseer(raar<SceneToestand>({ scene: 'bronnen' }))).toEqual({ scene: 'bronnen', aan: { lamp: false, kaars: false, zaklamp: false } });
    expect(normaliseer(raar<SceneToestand>({ scene: 'bronnen', aan: null }))).toEqual({ scene: 'bronnen', aan: { lamp: false, kaars: false, zaklamp: false } });
  });

  it('spiegel: een hoek buiten ±15 ... ±75 wordt 30; een ronde anders dan 1 wordt 0', () => {
    for (const h of [-75, -60, -45, -30, -15, 15, 30, 45, 60, 75]) {
      expect(isSpiegelHoek(h)).toBe(true);
      expect(normaliseer({ scene: 'spiegel', hoek: h, ronde: 1 })).toEqual({ scene: 'spiegel', hoek: h, ronde: 1 });
    }
    for (const h of [0, 90, -90, 20, 7.5, NaN, Infinity, '30', null]) {
      expect(normaliseer(raar<SceneToestand>({ scene: 'spiegel', hoek: h, ronde: 0 }))).toEqual({ scene: 'spiegel', hoek: SPIEGEL.beginHoek, ronde: 0 });
    }
    for (const r of [2, -1, '1', true, null, undefined]) {
      expect(normaliseer(raar<SceneToestand>({ scene: 'spiegel', hoek: 45, ronde: r }))).toEqual({ scene: 'spiegel', hoek: 45, ronde: 0 });
    }
  });

  it('groot-klein: lampZ geklemd op [1,63; 4,2]; geen eindig getal wordt 3,4', () => {
    expect(normaliseer({ scene: 'groot-klein', lampZ: 2.5 })).toEqual({ scene: 'groot-klein', lampZ: 2.5 });
    expect(normaliseer({ scene: 'groot-klein', lampZ: 0 })).toEqual({ scene: 'groot-klein', lampZ: GROOT_KLEIN.zmin });
    expect(normaliseer({ scene: 'groot-klein', lampZ: 9 })).toEqual({ scene: 'groot-klein', lampZ: GROOT_KLEIN.zmax });
    for (const z of [NaN, Infinity, -Infinity, '3', undefined]) {
      expect(normaliseer(raar<SceneToestand>({ scene: 'groot-klein', lampZ: z }))).toEqual({ scene: 'groot-klein', lampZ: 3.4 });
    }
  });

  it('stoffen: een onbekende stof wordt glas; gemeten alleen als het true is', () => {
    for (const s of STOFFEN) expect(normaliseer({ scene: 'stoffen', stof: s.id, gemeten: true })).toEqual({ scene: 'stoffen', stof: s.id, gemeten: true });
    expect(normaliseer(raar<SceneToestand>({ scene: 'stoffen', stof: 'hout', gemeten: 1 }))).toEqual({ scene: 'stoffen', stof: 'glas', gemeten: false });
    expect(normaliseer(raar<SceneToestand>({ scene: 'stoffen' }))).toEqual({ scene: 'stoffen', stof: 'glas', gemeten: false });
  });

  it('gordijn: een onbekend gordijn wordt vitrage (ook geen erfenis van Object)', () => {
    for (const g of ['vitrage', 'katoen', 'verduister'] as const) expect(normaliseer({ scene: 'gordijn', gordijn: g })).toEqual({ scene: 'gordijn', gordijn: g });
    for (const g of ['fluweel', 'toString', '__proto__', undefined]) {
      expect(normaliseer(raar<SceneToestand>({ scene: 'gordijn', gordijn: g }))).toEqual({ scene: 'gordijn', gordijn: 'vitrage' });
    }
  });

  it('normaliseren verandert de invoer niet en geeft een nieuw voorwerp', () => {
    const t = { scene: 'bronnen' as const, aan: { lamp: true, kaars: false, zaklamp: false } };
    const n = normaliseerMoment(t);
    expect(n).toEqual(t);
    expect(n).not.toBe(t);
    if (n.scene === 'bronnen') expect(n.aan).not.toBe(t.aan);
  });
});

describe('vergelijken', () => {
  it('zelfdeToestand en zelfdeMoment', () => {
    const b = (lamp: boolean): SceneToestand => ({ scene: 'bronnen', aan: { lamp, kaars: false, zaklamp: true } });
    expect(zelfdeToestand(b(true), b(true))).toBe(true);
    expect(zelfdeToestand(b(true), b(false))).toBe(false);
    expect(zelfdeToestand({ scene: 'spiegel', hoek: 30, ronde: 0 }, { scene: 'spiegel', hoek: 30, ronde: 1 })).toBe(false);
    expect(zelfdeToestand({ scene: 'spiegel', hoek: 30, ronde: 1 }, { scene: 'spiegel', hoek: 30, ronde: 1 })).toBe(true);
    expect(zelfdeToestand({ scene: 'groot-klein', lampZ: 2 }, { scene: 'groot-klein', lampZ: 2 + 1e-12 })).toBe(true);
    expect(zelfdeToestand({ scene: 'stoffen', stof: 'glas', gemeten: false }, { scene: 'stoffen', stof: 'glas', gemeten: true })).toBe(false);
    expect(zelfdeToestand({ scene: 'gordijn', gordijn: 'katoen' }, { scene: 'gordijn', gordijn: 'katoen' })).toBe(true);
    expect(zelfdeToestand({ scene: 'gordijn', gordijn: 'katoen' }, { scene: 'stoffen', stof: 'glas', gemeten: false })).toBe(false);
    expect(zelfdeMoment({ scene: 'gordijn', gordijn: 'katoen' }, { scene: 'spiegel', hoek: 30, ronde: 0 })).toBe(false);
    // het 4de blijft zoals het was
    expect(zelfdeToestand({ scene: 'onderzoek', afstandCm: 15 }, { scene: 'onderzoek', afstandCm: 15 })).toBe(true);
  });
});

describe('het label: letterlijk de canvasLabel van het prototype', () => {
  it('elk label van kleuter en 6de staat zo in lichtkamer.html', () => {
    const scenes: SceneToestand[] = [
      { scene: 'bronnen', aan: { lamp: false, kaars: false, zaklamp: false } },
      { scene: 'spiegel', hoek: 30, ronde: 0 },
      { scene: 'stoffen', stof: 'glas', gemeten: false },
      { scene: 'gordijn', gordijn: 'vitrage' },
    ];
    for (const t of scenes) expect(LK).toContain(`canvasLabel:'${kijkdoosLabel(t, 'boom')}'`);
  });

  it('groot-klein noemt het voorwerp, zoals naamVoorwerp() in het prototype', () => {
    const vorm = /canvasLabel:\(\)=>`([^`]*Pijltje omhoog zet de zaklamp dichterbij[^`]*)`/.exec(LK);
    expect(vorm).not.toBeNull();
    for (const [v, naam] of [['boom', 'boompje'], ['huis', 'huisje'], ['kind', 'kartonnen kind']] as const) {
      expect(labelMoment({ scene: 'groot-klein', lampZ: 3.4 }, v)).toBe((vorm?.[1] ?? '').replace('${naamVoorwerp()}', naam));
    }
  });
});
