import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { BordlesConfig } from '../types';
import { rekenfouten, rekenzinnen, tekstenVanBordles } from './rekencontrole';

const klopt = (t: string) => rekenzinnen(t).map((r) => [r.zin, r.klopt]);

describe('rekenzinnen: juiste zinnen', () => {
  it.each([
    ['8 + 6 = 14', '8 + 6 = 14'],
    ['Dus 347 + 285 = 632.', '347 + 285 = 632'],
    ['6 + 5 + 1 = 12', '6 + 5 + 1 = 12'],
    ['9 − 4 = 5', '9 − 4 = 5'],
    ['9 - 4 = 5', '9 - 4 = 5'],
    ['6 × 7 = 42', '6 × 7 = 42'],
    ['6 x 7 = 42', '6 x 7 = 42'],
    ['6 · 7 = 42', '6 · 7 = 42'],
    ['42 : 6 = 7', '42 : 6 = 7'],
    ['2 + 3 × 4 = 14', '2 + 3 × 4 = 14'],
    ['(2 + 3) × 4 = 20', '(2 + 3) × 4 = 20'],
    ['20 − 6 : 2 = 17', '20 − 6 : 2 = 17'],
    ['4 318 + 2 000 = 6 318', '4 318 + 2 000 = 6 318'],
    ['9 999 + 1 = 10 000', '9 999 + 1 = 10 000'],
    ['3,75 + 1,25 = 5', '3,75 + 1,25 = 5'],
    ['0,1 + 0,2 = 0,3', '0,1 + 0,2 = 0,3'],
    ['1/2 + 1/4 = 3/4', '1/2 + 1/4 = 3/4'],
    ['3/8 + 5/8 = 1', '3/8 + 5/8 = 1'],
    ['2/8 + 4/8 = 6/8', '2/8 + 4/8 = 6/8'],
    ['25 % van 80 = 20', '25 % van 80 = 20'],
    ['25% van 80 = 20', '25% van 80 = 20'],
    ['3/4 van 20 = 15', '3/4 van 20 = 15'],
    ['5 + 3 = 8 = 4 + 4', '5 + 3 = 8 = 4 + 4'],
    ['23 : 4 = 5 rest 3', '23 : 4 = 5 rest 3'],
    ['20 : 4 = 5 rest 0', '20 : 4 = 5 rest 0'],
    ['12 cm + 3 cm = 15 cm', '12 cm + 3 cm = 15 cm'],
    ['4 cm × 3 cm = 12 cm²', '4 cm × 3 cm = 12 cm²'],
    ['€ 5 + € 3 = € 8', '€ 5 + € 3 = € 8'],
    ['5 euro + 3 euro = 8 euro', '5 euro + 3 euro = 8 euro'],
    ['30 min + 15 min = 45 min', '30 min + 15 min = 45 min'],
  ])('%s', (tekst, zin) => {
    expect(rekenzinnen(tekst)).toEqual([{ zin, klopt: true }]);
  });

  it('rekent exact: 0,1 + 0,2 = 0,3 en 1/3 + 1/3 + 1/3 = 1', () => {
    expect(klopt('0,1 + 0,2 = 0,3')).toEqual([['0,1 + 0,2 = 0,3', true]]);
    expect(klopt('1/3 + 1/3 + 1/3 = 1')).toEqual([['1/3 + 1/3 + 1/3 = 1', true]]);
  });

  it('leest vaste en smalle spaties als gewone spaties', () => {
    expect(klopt('4\u00A0318 + 1 = 4\u202F319')).toEqual([['4 318 + 1 = 4 319', true]]);
  });

  it('vindt meer zinnen in één tekst, ook na elkaar in één zin', () => {
    expect(klopt('Eerst 8 + 6 = 14, dan 14 − 4 = 10 en tot slot 10 : 2 = 5.')).toEqual([
      ['8 + 6 = 14', true], ['14 − 4 = 10', true], ['10 : 2 = 5', true],
    ]);
  });

  it('een zin tussen haakjes of na een dubbele punt', () => {
    expect(klopt('Het werk van Mila: 405 + 238 = 643')).toEqual([['405 + 238 = 643', true]]);
    expect(klopt('Klopt dit (want 7 + 3 = 10)?')).toEqual([['7 + 3 = 10', true]]);
    expect(klopt('(7 + 5 = 12)')).toEqual([['7 + 5 = 12', true]]);
  });
});

describe('rekenzinnen: foute zinnen', () => {
  it('geeft de juiste uitkomst mee', () => {
    expect(rekenzinnen('405 + 238 = 633')).toEqual([{ zin: '405 + 238 = 633', klopt: false, verwacht: '643' }]);
    expect(rekenzinnen('6 × 7 = 48')).toEqual([{ zin: '6 × 7 = 48', klopt: false, verwacht: '42' }]);
    expect(rekenzinnen('42 : 6 = 8')).toEqual([{ zin: '42 : 6 = 8', klopt: false, verwacht: '7' }]);
    expect(rekenzinnen('9 − 4 = 6')).toEqual([{ zin: '9 − 4 = 6', klopt: false, verwacht: '5' }]);
  });
  it('voorrang: 2 + 3 × 4 = 20 is fout', () => {
    expect(rekenzinnen('2 + 3 × 4 = 20')[0]).toMatchObject({ klopt: false, verwacht: '14' });
  });
  it('drie termen en haakjes', () => {
    expect(rekenzinnen('6 + 5 + 1 = 13')[0]).toMatchObject({ klopt: false, verwacht: '12' });
    expect(rekenzinnen('(2 + 3) × 4 = 14')[0]).toMatchObject({ klopt: false, verwacht: '20' });
  });
  it('duizendtallen met een spatie', () => {
    expect(rekenzinnen('4 318 + 2 000 = 6 218')[0]).toMatchObject({ klopt: false, verwacht: '6 318' });
  });
  it('kommagetallen en breuken', () => {
    expect(rekenzinnen('3,75 + 1,25 = 4,5')[0]).toMatchObject({ klopt: false, verwacht: '5' });
    expect(rekenzinnen('1/2 + 1/4 = 2/6')[0]).toMatchObject({ klopt: false, verwacht: '3/4' });
    expect(rekenzinnen('1/3 + 1/3 = 0,66')[0]).toMatchObject({ klopt: false, verwacht: '2/3' });
    expect(rekenzinnen('1,5 × 3 = 4,6')[0]).toMatchObject({ klopt: false, verwacht: '4,5' });
  });
  it('een procent of een breuk van een getal', () => {
    expect(rekenzinnen('25 % van 80 = 25')[0]).toMatchObject({ klopt: false, verwacht: '20' });
    expect(rekenzinnen('3/4 van 20 = 12')[0]).toMatchObject({ klopt: false, verwacht: '15' });
  });
  it('een ketting waarvan één deel niet gelijk is', () => {
    expect(rekenzinnen('5 + 3 = 8 = 4 + 5')[0]).toMatchObject({ klopt: false, verwacht: '8' });
  });
  it('een rest die niet klopt', () => {
    expect(rekenzinnen('23 : 4 = 5 rest 2')[0]).toMatchObject({ klopt: false, verwacht: '5 rest 3' });
    expect(rekenzinnen('23 : 4 = 4 rest 7')[0]).toMatchObject({ klopt: false });
    expect(rekenzinnen('23 : 4 = 6 rest -1')).toEqual([]);
  });
  it('met een maateenheid', () => {
    expect(rekenzinnen('12 cm + 3 cm = 16 cm')[0]).toMatchObject({ klopt: false, verwacht: '15' });
  });
});

describe('rekenzinnen: wat overgeslagen wordt', () => {
  it.each([
    '8 + 6?',
    '8 + 6 = ?',
    '? + 5 = 12',
    '347 ≈ 350',
    '347 + 285 ≈ 630 = 640',
    'c² = a² + b²',
    '3 = E',
    'E = 3 + 4',
    'a + 3 = 5',
    '3 + b = 5',
    '2x + 3 = 7',
    '5² = 25',
    '5 + 3 = 8 + a',
    '1 m = 100 cm',
    '1 uur = 60 min',
    '5 euro = 500 cent',
    '1 3/4 + 1/4 = 2',
    '10 : 0 = 5',
    '3.5 + 2 = 5.5',
    '5 m/s = 18 km/h',
    '25 % = 1/4',
    'In 8 + 6 zit een tiental.',
    'Reken 405 + 238.',
    'Kies uit A = 5 of B = 6.',
    '1/2 van 4 × 3 = 6',
    '10 -3 = 7',
    '6×7 = 42',
    '1/2/3 = 5',
  ])('%s', (tekst) => {
    expect(rekenzinnen(tekst)).toEqual([]);
  });

  it('een lege tekst en een tekst zonder gelijkheidsteken', () => {
    expect(rekenzinnen('')).toEqual([]);
    expect(rekenzinnen('Gewone zin zonder getallen.')).toEqual([]);
  });

  it('de ene zin overslaan neemt de volgende niet mee', () => {
    expect(klopt('Eerst 8 + 6 = ? en dan 7 + 2 = 9.')).toEqual([['7 + 2 = 9', true]]);
  });
});

describe('rekenfouten en tekstenVanBordles', () => {
  const les: BordlesConfig = {
    leerdoel: 'Ik reken 3 + 4 = 7.',
    woorden: [{ woord: 'som', uitleg: 'Het antwoord van 2 + 2 = 5.' }],
    instapvraag: {
      id: 'instap', uitleg: 'Reken.', teken: [],
      invul: { label: 'c =', antwoord: '5', hints: ['Tel 2 + 3 = 5'], naJuist: 'Goed zo.' },
    },
    fases: [{
      id: 'f1', soort: 'kijk', stappen: [{
        id: 'k1', uitleg: 'Mila deed 405 + 238 = 633.', deeldoel: 'Optellen',
        teken: [{ soort: 'tekst', plek: [100, 100], delen: [{ tekst: '4 + 4 = ' }, { tekst: '9', kleur: 'groen' }] }],
        invul: { label: 'x', antwoord: '1', hints: ['a', '6 × 7 = 42'], gekendeFouten: [{ antwoord: '2', uitleg: '3 × 3 = 10' }] },
        klasmoment: { opdracht: 'Wat is 1 + 1 = 2?' },
      }],
    }],
  };

  it('verzamelt alle tekst met zijn plaats', () => {
    const paden = tekstenVanBordles(les).map((t) => t.pad);
    expect(paden).toEqual([
      'leerdoel', 'woorden[0].woord', 'woorden[0].uitleg',
      'instapvraag.uitleg', 'instapvraag.invul.label', 'instapvraag.invul.hints[0]', 'instapvraag.invul.naJuist',
      'fases[0].stappen[0].uitleg', 'fases[0].stappen[0].deeldoel',
      'fases[0].stappen[0].invul.label', 'fases[0].stappen[0].invul.hints[0]', 'fases[0].stappen[0].invul.hints[1]',
      'fases[0].stappen[0].invul.gekendeFouten[0].uitleg', 'fases[0].stappen[0].klasmoment.opdracht', 'fases[0].stappen[0].teken[0]',
    ]);
    expect(tekstenVanBordles(les).find((t) => t.pad.endsWith('teken[0]'))?.tekst).toBe('4 + 4 = 9');
  });

  it('verzamelt keuze en waarom', () => {
    const cfg: BordlesConfig = {
      fases: [{ id: 'f', soort: 'fout', stappen: [{
        id: 's', uitleg: 'u', teken: [],
        keuze: { vraag: 'Wat?', opties: [{ tekst: 'A', juist: true, uitleg: 'ja' }, { tekst: 'B', uitleg: 'nee' }] },
      }, { id: 't', uitleg: 'u', teken: [], waarom: { vraag: 'Waarom?', modelantwoord: 'Omdat.' } }] }],
    };
    expect(tekstenVanBordles(cfg).map((t) => t.pad)).toEqual([
      'fases[0].stappen[0].uitleg', 'fases[0].stappen[0].keuze.vraag',
      'fases[0].stappen[0].keuze.opties[0].tekst', 'fases[0].stappen[0].keuze.opties[0].uitleg',
      'fases[0].stappen[0].keuze.opties[1].tekst', 'fases[0].stappen[0].keuze.opties[1].uitleg',
      'fases[0].stappen[1].uitleg', 'fases[0].stappen[1].waarom.vraag', 'fases[0].stappen[1].waarom.modelantwoord',
    ]);
  });

  it('rekenfouten geeft alleen de zinnen die niet kloppen, met hun plaats', () => {
    expect(rekenfouten(les)).toEqual([
      { pad: 'woorden[0].uitleg', zin: '2 + 2 = 5', verwacht: '4' },
      { pad: 'fases[0].stappen[0].uitleg', zin: '405 + 238 = 633', verwacht: '643' },
      { pad: 'fases[0].stappen[0].invul.gekendeFouten[0].uitleg', zin: '3 × 3 = 10', verwacht: '9' },
      { pad: 'fases[0].stappen[0].teken[0]', zin: '4 + 4 = 9', verwacht: '8' },
    ]);
  });
});

describe('de echte les cijferend-optellen', () => {
  const les = JSON.parse(
    readFileSync(fileURLToPath(new URL('../../../public/basis/bordlessen/cijferend-optellen.json', import.meta.url)), 'utf8'),
  ) as { config: BordlesConfig };

  it('heeft rekenzinnen die de controle leest (het bord, de schattingen)', () => {
    const alle = tekstenVanBordles(les.config).flatMap((t) => rekenzinnen(t.tekst));
    expect(alle.length).toBeGreaterThan(5);
    expect(alle.some((r) => r.zin === '347 + 285 = 632' && r.klopt)).toBe(true);
    expect(alle.some((r) => r.zin === '2 700 + 1 600 = 4 300' && r.klopt)).toBe(true);
  });
});
