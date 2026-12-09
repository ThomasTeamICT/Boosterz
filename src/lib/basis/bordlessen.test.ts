// Het register van de losse bordlessen (src/lib/basis/bordlessen.ts) tegenover de bestanden in public/basis/bordlessen/ en de
// officiële sets in public/leerplannen/minimumdoelen/. Elk bestand doorstaat dezelfde controle als een bordles uit het aanbod.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { valideerBordles } from '../bordles/formaat';
import { isGeldigAanbodBestand, isGeldigeOnderdeelId, lichtAanbodBordles, type GoAanbodBordles } from './go/aanbod';
import { BORDLESSEN, bordlesVan, bordlessenVoorLeerjaar, setsVan } from './bordlessen';
import { LEERJAREN_BASIS } from './kalender';

const PUBLIC = fileURLToPath(new URL('../../../public/', import.meta.url));
const MAP = join(PUBLIC, 'basis', 'bordlessen');
const SETS = join(PUBLIC, 'leerplannen', 'minimumdoelen');
const lees = (pad: string): unknown => JSON.parse(readFileSync(pad, 'utf8'));

const bestandenInMap = existsSync(MAP) ? readdirSync(MAP).filter((n) => n.endsWith('.json')).sort() : [];

describe('het register van de losse bordlessen', () => {
  it('heeft de bordles Cijferend optellen met haar twee doelen', () => {
    expect(BORDLESSEN.map((b) => b.id)).toContain('cijferend-optellen');
    const b = bordlesVan('cijferend-optellen');
    expect(b).toMatchObject({
      titel: 'Cijferend optellen: onthouden',
      ondertitel: 'wiskunde, 3de en 4de leerjaar',
      soort: 'bao',
      leerjaren: ['L3', 'L4'],
      bestand: 'cijferend-optellen.json',
    });
    expect(b?.doelen).toEqual([
      { set: 'ODS_3406', id: '93207', code: '2.2.25' },
      { set: 'ODS_3406', id: '93209', code: '2.2.27' },
    ]);
    expect(setsVan(b!)).toEqual(['ODS_3406']);
  });

  it('elke id is een geldig adresdeel en uniek, en elk bestand heeft een geldige naam', () => {
    for (const b of BORDLESSEN) {
      expect(isGeldigeOnderdeelId(b.id), b.id).toBe(true);
      expect(isGeldigAanbodBestand(b.bestand), b.bestand).toBe(true);
      expect(b.leerjaren.length, b.id).toBeGreaterThan(0);
      for (const lj of b.leerjaren) expect(LEERJAREN_BASIS, `${b.id}: ${lj}`).toContain(lj);
      expect(b.doelen.length, b.id).toBeGreaterThan(0);
    }
    expect(new Set(BORDLESSEN.map((b) => b.id)).size).toBe(BORDLESSEN.length);
    expect(new Set(BORDLESSEN.map((b) => b.bestand)).size).toBe(BORDLESSEN.length);
  });

  it('bordlesVan zoekt nooit op een gewoon object', () => {
    expect(bordlesVan(undefined)).toBeUndefined();
    expect(bordlesVan('bestaat-niet')).toBeUndefined();
    expect(bordlesVan('constructor')).toBeUndefined();
    expect(bordlesVan('__proto__')).toBeUndefined();
  });

  it('bordlessenVoorLeerjaar: L3 en L4 in het gewoon onderwijs, de rest niet', () => {
    expect(bordlessenVoorLeerjaar('bao', 'L3').map((b) => b.id)).toEqual(['cijferend-optellen']);
    expect(bordlessenVoorLeerjaar('bao', 'L4').map((b) => b.id)).toEqual(['cijferend-optellen']);
    for (const lj of LEERJAREN_BASIS.filter((l) => l !== 'L3' && l !== 'L4')) expect(bordlessenVoorLeerjaar('bao', lj), lj).toEqual([]);
    for (const lj of LEERJAREN_BASIS) expect(bordlessenVoorLeerjaar('bubao', lj), lj).toEqual([]);
  });
});

describe('public/basis/bordlessen', () => {
  it('elk bestand in de map staat in het register', () => {
    expect(bestandenInMap.length).toBeGreaterThan(0);
    expect(bestandenInMap).toEqual(BORDLESSEN.map((b) => b.bestand).sort());
  });

  describe.each(BORDLESSEN.map((b) => [b.id, b] as const))('bordles %s', (_id, b) => {
    it('het bestand bestaat en doorstaat de controle van een bordles uit het aanbod', () => {
      const pad = join(MAP, b.bestand);
      if (!existsSync(pad)) throw new Error(`bestand ontbreekt: public/basis/bordlessen/${b.bestand}`);
      const les = lees(pad);
      expect(lichtAanbodBordles(les)).toEqual([]);
      expect(valideerBordles((les as GoAanbodBordles).config).map((f) => `${f.pad}: ${f.melding}`)).toEqual([]);
    });

    it.each(b.doelen.map((d) => [`${d.set}/${d.id}`, d] as const))('doel %s bestaat in zijn set', (_naam, d) => {
      const pad = join(SETS, `${d.set}.json`);
      expect(existsSync(pad), `set ontbreekt: ${d.set}`).toBe(true);
      const set = lees(pad) as { doelen: { id: string | number; code: string; tekst: string }[] };
      const doel = set.doelen.find((x) => String(x.id) === d.id);
      expect(doel, `doel ${d.id} staat niet in ${d.set}`).toBeDefined();
      expect(doel?.tekst.trim()).not.toBe('');
      expect(doel?.code, `de code van ${d.id} in het register`).toBe(d.code);
    });
  });
});
