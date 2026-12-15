import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { klasKort, klasLabel, leesKlas, zoekKlassen } from './klasZoek';
import type { MatrixBestand, StudierichtingGroep, Structuuronderdeel } from './studierichtingen';

const VANDAAG = '2026-12-15';

// ── leesKlas ────────────────────────────────────────────────────────────────

describe('leesKlas', () => {
  it.each([
    ['1B', { jaar: 1, stroom: 'B', woorden: '' }],
    ['1b', { jaar: 1, stroom: 'B', woorden: '' }],
    ['2A', { jaar: 2, stroom: 'A', woorden: '' }],
    ['1 B', { jaar: 1, stroom: 'B', woorden: '' }],
    ['1ste B', { jaar: 1, stroom: 'B', woorden: '' }],
    ['eerste leerjaar B', { jaar: 1, stroom: 'B', woorden: '' }],
    ['Tweede leerjaar A', { jaar: 2, stroom: 'A', woorden: '' }],
    ['1 a-stroom', { jaar: 1, stroom: 'A', woorden: '' }],
    ['1B wiskunde', { jaar: 1, stroom: 'B', woorden: 'wiskunde' }],
    ['3 Architectuur', { jaar: 3, woorden: 'Architectuur' }],
    ['3de jaar Economische wetenschappen', { jaar: 3, woorden: 'Economische wetenschappen' }],
    ['5e onthaal', { jaar: 5, woorden: 'onthaal' }],
    ['vijfde jaar onthaal', { jaar: 5, woorden: 'onthaal' }],
    ['7 animator', { jaar: 7, woorden: 'animator' }],
    ['onthaal en recreatie', { woorden: 'onthaal en recreatie' }],
    ['2de graad onthaal', { graad: 2, woorden: 'onthaal' }],
  ])('%s', (tekst, verwacht) => {
    expect(leesKlas(tekst)).toStrictEqual(verwacht);
  });

  it('"3 Architectuur" en "3 A" zijn nooit stroom A; een letter na jaar 3 of hoger valt weg', () => {
    expect(leesKlas('3 Architectuur').stroom).toBeUndefined();
    expect(leesKlas('3 A').stroom).toBeUndefined();
    expect(leesKlas('3A')).toStrictEqual({ jaar: 3, woorden: '' });
    expect(leesKlas('1 Architectuur').stroom).toBeUndefined();
  });

  it('een getal dat geen jaar is, of iets na de tekst: geen jaar (een los teken valt weg)', () => {
    expect(leesKlas('8 onthaal')).toStrictEqual({ woorden: 'onthaal' });
    expect(leesKlas('12 onthaal')).toStrictEqual({ woorden: '12 onthaal' });
    expect(leesKlas('onthaal 5')).toStrictEqual({ woorden: 'onthaal' });
  });

  it('leeg, witruimte en geen tekst: niets', () => {
    expect(leesKlas('')).toStrictEqual({ woorden: '' });
    expect(leesKlas('   \n\t ')).toStrictEqual({ woorden: '' });
    expect(leesKlas(undefined as unknown as string)).toStrictEqual({ woorden: '' });
  });
});

// ── klasLabel en klasKort ───────────────────────────────────────────────────

describe('klasLabel en klasKort', () => {
  it('1ste graad: het leerjaar in cijfers, zonder het jaar nog eens', () => {
    expect(klasLabel({ titel: 'Eerste leerjaar B', graad: 1, jaar: 1 })).toBe('1ste leerjaar B');
    expect(klasLabel({ titel: 'Tweede leerjaar A: Economie en organisatie', graad: 1, jaar: 2 })).toBe('2de leerjaar A: Economie en organisatie');
    expect(klasKort({ titel: 'Eerste leerjaar B', graad: 1, jaar: 1 })).toBe('1B');
    expect(klasKort({ titel: 'Tweede leerjaar A', graad: 1, jaar: 2 })).toBe('2A');
    expect(klasKort({ titel: 'Tweede leerjaar A: Sport', graad: 1, jaar: 2 })).toBe('2de leerjaar A: Sport');
  });

  it('met jaar, zonder jaar, zonder graad', () => {
    expect(klasLabel({ titel: 'Onthaal en recreatie', graad: 3, jaar: 5 })).toBe('5de jaar · Onthaal en recreatie');
    expect(klasLabel({ titel: 'Onthaal en recreatie', graad: 3 })).toBe('Onthaal en recreatie · 3de graad');
    expect(klasLabel({ titel: 'OKAN' })).toBe('OKAN');
    expect(klasKort({ titel: 'Onthaal en recreatie', graad: 3, jaar: 5 })).toBe('5de jaar · Onthaal en recreatie');
  });
});

// ── zoekKlassen op een nagemaakte matrix (andere groepnummers: niets ligt vast in de code) ──

function onderdeel(nummer: number, groep: string, titel: string, leerjaren: string[], extra: Partial<Structuuronderdeel> = {}): Structuuronderdeel {
  return { nummer, groep, titel, begindatum: '2021-09-01', leerjaren: leerjaren.map((code) => ({ code })), hoofdstructuren: ['311'], ...extra };
}

function groep(nummer: string, titel: string, graad: '1' | '2' | '3' | undefined, onderdelen: number[], extra: Partial<StudierichtingGroep> = {}): StudierichtingGroep {
  return { nummer, titel, ...(graad ? { graad } : {}), onderdelen, ...extra };
}

const MATRIX: MatrixBestand = {
  app: 'boosterz', kind: 'studierichtingen', v: 1, bron: 'x', api: 'x', naamsvermelding: 'x', licentie: 'x', opgehaald: '2026-10-09T00:00:00Z',
  aantalGroepen: 0, aantalOnderdelen: 0, sha256: 'f'.repeat(64),
  groepen: [
    groep('G-9001', 'Eerste leerjaar A', '1', [1]),
    groep('G-9002', 'Eerste leerjaar B', '1', [2]),
    groep('G-9003', 'Tweede leerjaar B', '1', [3, 4, 5]),
    groep('G-9004', 'Architecturale vorming', '2', [6]),
    groep('G-9005', 'Onthaal en recreatie', '3', [7, 8]),
    groep('G-9006', 'Animator', '3', [9], { type7: '1' }),
    groep('G-9007', 'Onthaal', undefined, [10], { opleidingsvorm: { code: '3' } }),
    groep('G-9008', 'Onthaal oud', '3', [11]),
    groep('G-9009', 'Onthaalonderwijs voor anderstalige nieuwkomers', undefined, [12]),
  ],
  onderdelen: [
    onderdeel(1, 'G-9001', 'Eerste leerjaar A', ['1']),
    onderdeel(2, 'G-9002', 'Eerste leerjaar B', ['1']),
    onderdeel(3, 'G-9003', 'Tweede leerjaar B: Economie en organisatie', ['2']),
    onderdeel(4, 'G-9003', 'Tweede leerjaar B: Stem-technieken', ['2']),
    onderdeel(5, 'G-9003', 'Tweede leerjaar B: Sport', ['2']),
    onderdeel(6, 'G-9004', 'Architecturale vorming', ['1', '2']),
    onderdeel(7, 'G-9005', 'Onthaal en recreatie', ['1', '2']),
    onderdeel(8, 'G-9005', 'Onthaal en recreatie duaal', ['1', '2'], { duaal: true }),
    onderdeel(9, 'G-9006', 'Animator', ['3']),
    onderdeel(10, 'G-9007', 'Onthaal', [], { hoofdstructuren: ['321'] }),
    onderdeel(11, 'G-9008', 'Onthaal oud', ['1', '2'], { einddatum: '2020-08-31' }),
    onderdeel(12, 'G-9009', 'Okan', []),
  ],
};

describe('zoekKlassen (nagemaakte matrix)', () => {
  it('1B en 2B vinden de groep van hun stroom en jaar in de matrix', () => {
    expect(zoekKlassen(MATRIX, '1B', VANDAAG).voorstellen).toStrictEqual([
      { groep: 'G-9002', titel: 'Eerste leerjaar B', graad: 1, jaar: 1, jaren: [1], soort: 'so', label: '1ste leerjaar B' },
    ]);
    expect(zoekKlassen(MATRIX, '2b', VANDAAG).voorstellen.map((v) => v.groep)).toStrictEqual(['G-9003']);
    expect(zoekKlassen(MATRIX, '1A', VANDAAG).voorstellen.map((v) => v.groep)).toStrictEqual(['G-9001']);
    expect(zoekKlassen(MATRIX, 'eerste leerjaar B', VANDAAG).voorstellen.map((v) => v.groep)).toStrictEqual(['G-9002']);
  });

  it('een stroom zonder treffer voor de woorden blijft de stroom ("1B wiskunde")', () => {
    expect(zoekKlassen(MATRIX, '1B wiskunde', VANDAAG).voorstellen.map((v) => v.groep)).toStrictEqual(['G-9002']);
  });

  it('de basisopties staan onder meer; woorden die een basisoptie noemen, houden alleen die', () => {
    const r = zoekKlassen(MATRIX, '2B', VANDAAG);
    expect(r.meer.map((v) => v.label)).toStrictEqual([
      '2de leerjaar B: Economie en organisatie', '2de leerjaar B: Stem-technieken', '2de leerjaar B: Sport',
    ]);
    expect(r.meer.every((v) => v.groep === 'G-9003' && v.jaar === 2 && v.onderdeel !== undefined)).toBe(true);
    expect(zoekKlassen(MATRIX, '2B sport', VANDAAG).meer.map((v) => v.onderdeel)).toStrictEqual([5]);
  });

  it('"3 Architectuur" is geen stroom A: het zoekt in de 2de graad', () => {
    const r = zoekKlassen(MATRIX, '3 architecturale', VANDAAG);
    expect(r.voorstellen.map((v) => [v.groep, v.jaar, v.label])).toStrictEqual([['G-9004', 3, '3de jaar · Architecturale vorming']]);
    expect(zoekKlassen(MATRIX, '1 architecturale', VANDAAG).voorstellen).toStrictEqual([]);
  });

  it('met jaar: alleen richtingen met dat jaar; duaal onder meer', () => {
    const r = zoekKlassen(MATRIX, '5 onthaal', VANDAAG);
    expect(r.voorstellen.map((v) => [v.groep, v.jaar])).toStrictEqual([['G-9005', 5]]);
    expect(r.meer.map((v) => v.label)).toStrictEqual(['5de jaar · Onthaal en recreatie duaal']);
    expect(zoekKlassen(MATRIX, '3 onthaal', VANDAAG).voorstellen).toStrictEqual([]);
  });

  it('zonder jaar: de jaren als keuze; nooit buitengewoon, afgebouwd of zonder jaren (OKAN)', () => {
    const r = zoekKlassen(MATRIX, 'onthaal', VANDAAG);
    expect(r.voorstellen.map((v) => [v.groep, v.jaar, v.jaren, v.label])).toStrictEqual([
      ['G-9005', undefined, [5, 6], 'Onthaal en recreatie · 3de graad'],
    ]);
    const alle = [...r.voorstellen, ...r.meer].map((v) => v.groep);
    expect(alle).not.toContain('G-9007');
    expect(alle).not.toContain('G-9008');
    expect(alle).not.toContain('G-9009');
  });

  it('een zevende jaar: onder meer, of als voorstel als er niets anders is', () => {
    expect(zoekKlassen(MATRIX, '7 animator', VANDAAG).voorstellen.map((v) => [v.groep, v.jaar])).toStrictEqual([['G-9006', 7]]);
    const r = zoekKlassen(MATRIX, '6', VANDAAG);
    expect(r.voorstellen.map((v) => v.groep)).toStrictEqual(['G-9005']);
  });

  it('niets getypt: twee lege lijsten; max beperkt', () => {
    expect(zoekKlassen(MATRIX, '  ', VANDAAG)).toStrictEqual({ voorstellen: [], meer: [] });
    expect(zoekKlassen(MATRIX, '2B', VANDAAG, 1).meer).toHaveLength(1);
  });
});

// ── Op de echte matrix: 1B en 2B (de fixtures hebben ze niet) ───────────────

const ECHTE_MATRIX = join(fileURLToPath(new URL('../../', import.meta.url)), 'public', 'leerplannen', 'structuur', 'studierichtingen.json');

describe.runIf(existsSync(ECHTE_MATRIX))('zoekKlassen op de echte matrix', () => {
  const matrix = existsSync(ECHTE_MATRIX) ? (JSON.parse(readFileSync(ECHTE_MATRIX, 'utf8')) as MatrixBestand) : undefined;
  const groepen = (tekst: string) => zoekKlassen(matrix as MatrixBestand, tekst, VANDAAG).voorstellen.map((v) => v.groep);

  it('1A, 1B, 2A en 2B vinden elk precies hun groep', () => {
    expect(groepen('1A')).toStrictEqual(['G-0307']);
    expect(groepen('1B')).toStrictEqual(['G-0308']);
    expect(groepen('2A')).toStrictEqual(['G-0311']);
    expect(groepen('2B')).toStrictEqual(['G-0355']);
  });

  it('"3 Economische wetenschappen" en "5 onthaal"', () => {
    expect(groepen('3 Economische wetenschappen')).toContain('G-0080');
    const onthaal = zoekKlassen(matrix as MatrixBestand, '5 onthaal', VANDAAG).voorstellen;
    expect(onthaal.length).toBeGreaterThan(0);
    expect(onthaal.every((v) => v.jaar === 5 && v.graad === 3 && !/G-\d/.test(v.label))).toBe(true);
  });

  it('"3 Architectuur" wordt nooit een klas van stroom A', () => {
    const r = zoekKlassen(matrix as MatrixBestand, '3 Architectuur', VANDAAG);
    expect([...r.voorstellen, ...r.meer].every((v) => v.graad !== 1)).toBe(true);
  });
});
