// Het register van de losse bordlessen (src/lib/basis/bordlessen.ts) tegenover de bestanden in public/basis/bordlessen/ en de
// officiële sets in public/leerplannen/minimumdoelen/. Elk bestand doorstaat dezelfde controle als een bordles uit het aanbod.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { alleStappen, valideerBordles } from '../bordles/formaat';
import type { BordlesConfig } from '../types';
import { isGeldigAanbodBestand, isGeldigeOnderdeelId, lichtAanbodBordles, type GoAanbodBordles } from './go/aanbod';
import { BORDLESSEN, bordlesVan, bordlessenVoorLeerjaar, setsVan } from './bordlessen';
import { LEERJAREN_BASIS } from './kalender';
import { rekenfouten } from './rekencontrole';

const PUBLIC = fileURLToPath(new URL('../../../public/', import.meta.url));
const MAP = join(PUBLIC, 'basis', 'bordlessen');
const SETS = join(PUBLIC, 'leerplannen', 'minimumdoelen');
const LIJSTEN = fileURLToPath(new URL('../../../tools/basis/bordlessen/', import.meta.url));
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

  it('bordlessenVoorLeerjaar: elke les staat op de pagina van elk van haar leerjaren en nergens anders, het buitengewoon onderwijs krijgt niets', () => {
    for (const lj of LEERJAREN_BASIS) {
      const verwacht = BORDLESSEN.filter((b) => b.leerjaren.includes(lj)).map((b) => b.id);
      expect(bordlessenVoorLeerjaar('bao', lj).map((b) => b.id), lj).toEqual(verwacht);
      for (const b of BORDLESSEN) {
        expect(bordlessenVoorLeerjaar('bao', lj).some((x) => x.id === b.id), `${b.id} bij ${lj}`).toBe(b.leerjaren.includes(lj));
      }
      expect(bordlessenVoorLeerjaar('bubao', lj), lj).toEqual([]);
    }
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

    describe('inhoud en rekenwerk', () => {
      const config = (): BordlesConfig => (lees(join(MAP, b.bestand)) as GoAanbodBordles).config;

      it('elke doelcode in een stap hoort bij de les en elk doel van de les staat in minstens één stap', () => {
        const codes = new Set(b.doelen.map((d) => d.code));
        const gebruikt = new Set<string>();
        for (const { stap } of alleStappen(config())) {
          for (const d of stap.doelen ?? []) {
            expect(codes.has(d), `stap ${stap.id} noemt ${d}, dat geen doel van de les is`).toBe(true);
            gebruikt.add(d);
          }
        }
        for (const code of codes) expect(gebruikt.has(code), `geen enkele stap noemt doel ${code}`).toBe(true);
      });

      it('heeft een leerdoel, een instapvraag, de vier soorten fases en minstens één woord', () => {
        const c = config();
        expect(c.leerdoel?.trim(), 'leerdoel').toBeTruthy();
        expect(c.instapvraag, 'instapvraag').toBeDefined();
        for (const soort of ['kijk', 'doe', 'fout', 'alleen'] as const) {
          expect(c.fases.some((f) => f.soort === soort), `fase ${soort}`).toBe(true);
        }
        expect((c.woorden ?? []).length, 'woorden').toBeGreaterThan(0);
      });

      it('elke rekenzin die niet klopt staat bewust in de lijst, en elke zin in de lijst komt echt voor', () => {
        const pad = join(LIJSTEN, `${b.id}.bewust-fout.json`);
        const bewust = existsSync(pad) ? (lees(pad) as string[]) : [];
        expect(Array.isArray(bewust) && bewust.every((z) => typeof z === 'string'), 'de lijst is een JSON-lijst van strings').toBe(true);
        const gevonden = rekenfouten(config());
        const ongewenst = gevonden.filter((f) => !bewust.includes(f.zin)).map((f) => `${f.pad}: ${f.zin}${f.verwacht ? ` (moet ${f.verwacht} zijn)` : ''}`);
        expect(ongewenst, 'rekenzinnen die niet kloppen en niet bewust fout zijn').toEqual([]);
        const gevondenZinnen = new Set(gevonden.map((f) => f.zin));
        const verdwenen = bewust.filter((z) => !gevondenZinnen.has(z));
        expect(verdwenen, 'zinnen in de lijst die niet meer als foute rekenzin in de les staan').toEqual([]);
      });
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
