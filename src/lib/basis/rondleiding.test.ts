// De rondleiding van vijf minuten (src/lib/basis/rondleiding.ts): elf haltes in vaste volgorde, elk met een adres dat de
// padlezer terug leest, en de genoemde lesplancode, het onderdeel, het pakket, het doel en de bordles bestaan.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { basisPad, basisRoute, type BasisScherm } from './basisRoutes';
import { bordlesVan } from './bordlessen';
import type { GoAanbodBestand } from './go/aanbod';
import { pakketVoor } from './pakketten';
import { HALTES } from './rondleiding';

const PUBLIC = fileURLToPath(new URL('../../../public/', import.meta.url));
const lees = (rel: string): unknown => JSON.parse(readFileSync(join(PUBLIC, rel), 'utf8'));

/** Splitst een pad zoals de router het doet: het stuk achter '/basis' en de zoekopdracht. */
function terug(pad: string): BasisScherm {
  const [pad0, zoek = ''] = pad.split('?');
  return basisRoute(pad0.replace(/^\/basis\/?/, ''), zoek ? `?${zoek}` : '');
}

describe('de haltes van de rondleiding', () => {
  it('zijn er elf, in de afgesproken volgorde: na het kindscherm de Lichtkamer van de kleuters en van het 6de', () => {
    expect(HALTES.map((h) => h.scherm.s)).toEqual(['leerjaar', 'doel', 'go', 'lesplan', 'aanbod', 'pakket', 'bord', 'oefen', 'bord', 'pakket', 'bordles']);
    expect(HALTES.map((h) => h.id).slice(5, 10)).toEqual(['lichtkamer-les', 'lichtkamer-bord', 'lichtkamer-kind', 'lichtkamer-kleuter', 'lichtkamer-6de']);
    expect(new Set(HALTES.map((h) => h.id)).size).toBe(HALTES.length);
  });

  it('heeft per halte een titel, een zin om te tonen en een tekst om te zeggen', () => {
    for (const h of HALTES) {
      expect(h.titel.trim(), h.id).not.toBe('');
      expect(h.toon.trim(), h.id).not.toBe('');
      expect(h.zeg.trim(), h.id).not.toBe('');
      // Toon is één zin (zonder regeleinde); zeg zijn er twee of drie korte. 'GO!' en een getal als '2,5' zijn geen zinseinde.
      expect(h.toon, `toon van ${h.id}`).not.toMatch(/\n|;/);
      const zinnen = h.zeg.replace(/GO!/g, 'GO').match(/[.!?](\s|$)/g) ?? [];
      expect(zinnen.length, `zeg van ${h.id}`).toBeLessThanOrEqual(3);
    }
  });

  it('geeft elke halte een adres dat de padlezer terug leest en dat niet onbekend is', () => {
    for (const h of HALTES) {
      const pad = basisPad(h.scherm);
      expect(pad.startsWith('/basis'), pad).toBe(true);
      expect(terug(pad), pad).toEqual(h.scherm);
      expect(terug(pad).s, pad).not.toBe('onbekend');
    }
  });

  it('belooft niets over AI, rapporten of een overzicht van de klas', () => {
    const alles = HALTES.map((h) => `${h.titel} ${h.toon} ${h.zeg}`).join(' ');
    expect(alles).not.toMatch(/\bAI\b|kunstmatige|rapport|dashboard|overzicht van (je|de) klas|per kind bewaard/i);
  });

  it('zegt over bewaren alleen wat klopt: niets bewaard bij het bord en de kleuterles, bij het kind blijven antwoorden in het tabblad', () => {
    const tekst = (id: string) => {
      const h = HALTES.find((x) => x.id === id)!;
      return `${h.toon} ${h.zeg}`;
    };
    for (const h of HALTES) {
      if (/niets (wordt )?bewaard|bewaart niets|iets bewaard wordt/i.test(`${h.toon} ${h.zeg}`)) {
        expect(['kleuterles', 'lichtkamer-bord', 'lichtkamer-kleuter'], h.id).toContain(h.id);
      }
    }
    expect(tekst('lichtkamer-kind')).toContain('De antwoorden blijven alleen in dit tabblad en verdwijnen als het tabblad sluit.');
    expect(tekst('lichtkamer-kind')).not.toMatch(/niets/i);
    expect(tekst('lichtkamer-bord')).toContain('zonder dat er iets bewaard wordt');
    expect(tekst('kleuterles')).toContain('niets bewaard');
    expect(tekst('lichtkamer-kleuter')).toContain('de hoek bewaart niets, ook geen naam');
    expect(tekst('lichtkamer-kleuter')).toContain('Alles wordt voorgelezen');
  });

  it('noemt alleen dingen die bestaan: lesplan, onderdeel, pakket, doel en bordles', () => {
    for (const h of HALTES) {
      const s = h.scherm;
      if (s.s === 'lesplan' || s.s === 'aanbod') {
        const pad = `basis/go/lesplannen/${s.code}.json`;
        expect(existsSync(join(PUBLIC, pad)), pad).toBe(true);
        const lesplan = lees(pad) as { code: string; titel: string };
        expect(lesplan.code).toBe(s.code);
        // De genoemde titel van het lesplan staat in de halte.
        if (s.s === 'lesplan') expect(`${h.toon} ${h.zeg}`).toContain(`${s.code}, ${lesplan.titel}`);
      }
      if (s.s === 'aanbod') {
        const manifest = lees(`basis/aanbod/${s.code}.json`) as GoAanbodBestand;
        const onderdeel = manifest.onderdelen.find((o) => o.id === s.onderdeel);
        expect(onderdeel, `onderdeel ${s.onderdeel}`).toBeDefined();
        expect(onderdeel?.widget?.type).toBe('bordles');
        expect(h.toon, h.id).toContain(onderdeel!.titel);
        expect(existsSync(join(PUBLIC, 'basis', 'aanbod', s.code, onderdeel!.widget!.bestand))).toBe(true);
      }
      if (s.s === 'pakket' || s.s === 'bord' || s.s === 'oefen') {
        const pakket = pakketVoor(s.pakket, s.eind);
        expect(pakket, s.pakket).toBeDefined();
        expect(pakket.eind).toBe(s.eind);
        // De titel van het pakket staat in de halte, zodat de zin klopt met het scherm.
        if (s.eind !== 'L4') expect(`${h.titel} ${h.toon}`, h.id).toContain(pakket.titel.replace('Lichtkamer: ', ''));
      }
      if (s.s === 'doel') {
        const set = lees(`leerplannen/minimumdoelen/${s.setId}.json`) as { doelen: { id: string | number; code: string }[] };
        const doel = set.doelen.find((d) => String(d.id) === s.doelId);
        expect(doel, `doel ${s.doelId}`).toBeDefined();
        // De code van het doel staat in de halte.
        expect(h.toon).toContain(doel!.code);
      }
      if (s.s === 'bordles') {
        const b = bordlesVan(s.id);
        expect(b, s.id).toBeDefined();
        expect(h.toon).toContain(b!.titel);
        expect(existsSync(join(PUBLIC, 'basis', 'bordlessen', b!.bestand))).toBe(true);
      }
      if (s.s === 'leerjaar') expect(s).toMatchObject({ soort: 'bao', leerjaar: 'L3' });
    }
  });
});
