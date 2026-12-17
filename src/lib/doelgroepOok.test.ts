// Een cursus voor meer dan één klas (`Doelgroep.ook`, docs/NIEUWE-CURSUS.md § 6.1 punt 2): het veld zelf en de vijf plaatsen
// die het gebruiken. Bij elke plaats ook de controle dat een cursus met één klas zich precies gedraagt als vroeger.

import { describe, expect, it } from 'vitest';
import type { ClassGroup } from './classTypes';
import { createCourse } from './courses';
import type { Course } from './courseTypes';
import type { Curriculum } from './curriculumTypes';
import { cursussenVoorRichting } from './dekkingMinimumdoelen';
import {
  doelgroepenVan, doelgroepVoorCursus, doelgroepVoorKlas, doelgroepVoorLeerplan, MAX_OOK, sanitizeDoelgroep, type Doelgroep,
} from './doelgroep';
import { cursussenVoorToewijzen, klassenBijRichting, klassenVoorToewijzen, passendeKlassen, pastBijKlas, zonderRichting } from './doelgroepGebruik';
import { cursussenVanRichting } from './klasRichtingWeergave';
import { richtingInfo } from './richtingKader';
import { mijnRichtingen } from './richtingOverzicht';
import { bevestigRichting } from './richtingVenster';
import { cursusBijRichting } from './richtingWeergave';
import type { MatrixBestand } from './studierichtingen';

const B1: Doelgroep = { groep: 'G-0308', titel: 'Eerste leerjaar B', soort: 'so', graad: 1, jaar: 1 };
const B2 = { groep: 'G-0355', titel: 'Tweede leerjaar B', soort: 'so' as const, graad: 1 as const, jaar: 2 };
const ONTHAAL5 = { groep: 'G-0393', titel: 'Onthaal en recreatie', soort: 'so' as const, graad: 3 as const, jaar: 5 };
const ONTHAAL6 = { ...ONTHAAL5, jaar: 6 };

/** 1B met 2B erbij, en het vak. */
const TWEE: Doelgroep = { ...B1, vak: 'wiskunde', ook: [B2] };

function cursus(id: string, doelgroep?: Doelgroep, extra: Partial<Course> = {}): Course {
  return { ...createCourse(id), id, ...(doelgroep ? { doelgroep } : {}), updatedAt: 1, ...extra };
}

function klas(id: string, doelgroep?: Doelgroep): ClassGroup {
  return { id, name: id, ...(doelgroep ? { doelgroep } : {}) } as ClassGroup;
}

// ── Het veld ────────────────────────────────────────────────────────────────

describe('Doelgroep.ook', () => {
  it('een doelgroep zonder ook blijft precies wat ze was', () => {
    expect(sanitizeDoelgroep(B1)).toStrictEqual(B1);
    expect(Object.keys(sanitizeDoelgroep(B1) as object)).not.toContain('ook');
    expect(sanitizeDoelgroep({ ...B1, ook: [] })).toStrictEqual(B1);
    expect(sanitizeDoelgroep({ ...B1, ook: 'rommel' })).toStrictEqual(B1);
  });

  it('saneert elke klas, zonder vak en kadervelden, zonder dubbels en zonder de eerste klas', () => {
    const d = sanitizeDoelgroep({
      ...B1,
      ook: [
        { ...B2, vak: 'x', kader: 'a'.repeat(64), extra: 1, titel: ' Tweede \n leerjaar B ' },
        B2,
        { ...B1 },
        { groep: 'kapot' },
        null,
        { groep: 'G-0393', soort: 'buso', graad: '3', jaar: 9, onderdeel: 5 },
      ],
    });
    expect(d?.ook).toStrictEqual([B2, { groep: 'G-0393', titel: 'G-0393', soort: 'buso', graad: 3, onderdeel: 5 }]);
    expect(sanitizeDoelgroep(d)).toStrictEqual(d);
  });

  it('hoogstens 8 andere klassen', () => {
    const ook = Array.from({ length: 12 }, (_, i) => ({ groep: `G-${1000 + i}`, titel: `K${i}`, soort: 'so' }));
    expect(sanitizeDoelgroep({ ...B1, ook })?.ook).toHaveLength(MAX_OOK);
    expect(MAX_OOK).toBe(8);
  });

  it('een leerplan en een klas krijgen het nooit; een cursus wel', () => {
    expect(doelgroepVoorLeerplan(TWEE)?.ook).toBeUndefined();
    expect(doelgroepVoorKlas(TWEE)?.ook).toBeUndefined();
    expect(doelgroepVoorCursus({ ...TWEE, kader: 'a'.repeat(64) })).toStrictEqual(TWEE);
  });

  it('doelgroepenVan: de eerste klas zonder ook, dan de andere; één klas geeft precies de doelgroep', () => {
    expect(doelgroepenVan(TWEE)).toStrictEqual([{ ...B1, vak: 'wiskunde' }, B2]);
    expect(doelgroepenVan(B1)).toStrictEqual([B1]);
    expect(doelgroepenVan(undefined)).toStrictEqual([]);
    expect(doelgroepenVan({ groep: 'kapot' } as Doelgroep)).toStrictEqual([]);
  });
});

// ── cursussenVoorRichting (dekkingMinimumdoelen.ts) ─────────────────────────

describe('cursussenVoorRichting met meer klassen', () => {
  const opGroep = (groep: string) => (d: Doelgroep) => d.groep === groep;

  it('een cursus voor 1B en 2B hoort bij allebei, één keer', () => {
    const c = cursus('c', TWEE);
    expect(cursussenVoorRichting([c], [], opGroep('G-0308')).map((b) => b.course.id)).toStrictEqual(['c']);
    expect(cursussenVoorRichting([c], [], opGroep('G-0355')).map((b) => b.course.id)).toStrictEqual(['c']);
    expect(cursussenVoorRichting([c], [], (d) => d.graad === 1)).toHaveLength(1);
    expect(cursussenVoorRichting([c], [], opGroep('G-0393'))).toStrictEqual([]);
  });

  it('het jaar telt per klas', () => {
    const c = cursus('c', { ...ONTHAAL5, ook: [ONTHAAL6] });
    expect(cursussenVoorRichting([c], [], opGroep('G-0393'), 6)).toHaveLength(1);
    expect(cursussenVoorRichting([c], [], opGroep('G-0393'), 7)).toHaveLength(0);
  });

  it('één klas: zoals vroeger (eigen doelgroep, anders die van het leerplan, jaarfilter)', () => {
    const lp = { id: 'lp', doelgroep: { ...ONTHAAL5 } } as unknown as Curriculum;
    const eigen = cursus('a', ONTHAAL5);
    const viaLeerplan = cursus('b', undefined, { curriculumId: 'lp' });
    const anders = cursus('c', B1, { curriculumId: 'lp' });
    expect(cursussenVoorRichting([eigen, viaLeerplan, anders], [lp], opGroep('G-0393')).map((x) => x.course.id)).toStrictEqual(['a', 'b']);
    expect(cursussenVoorRichting([eigen, viaLeerplan], [lp], opGroep('G-0393'), 6).map((x) => x.course.id)).toStrictEqual(['b']);
  });
});

// ── mijnRichtingen (richtingOverzicht.ts) ───────────────────────────────────

describe('mijnRichtingen met meer klassen', () => {
  it('een cursus voor 1B en 2B telt in beide rijen', () => {
    const rijen = mijnRichtingen({ courses: [cursus('c', TWEE)], curricula: [], klassen: [] });
    expect(rijen.map((r) => [r.groep, r.cursussen])).toStrictEqual([['G-0308', 1], ['G-0355', 1]]);
  });

  it('twee jaren van dezelfde richting: één rij, de cursus één keer, beide jaren', () => {
    const rijen = mijnRichtingen({ courses: [cursus('c', { ...ONTHAAL5, ook: [ONTHAAL6] })], curricula: [], klassen: [] });
    expect(rijen).toHaveLength(1);
    expect(rijen[0]).toMatchObject({ groep: 'G-0393', cursussen: 1 });
    expect(rijen[0].jaren).toStrictEqual([5, 6]);
  });

  it('één klas: zoals vroeger', () => {
    const rijen = mijnRichtingen({ courses: [cursus('a', ONTHAAL5), cursus('b', ONTHAAL6)], curricula: [], klassen: [klas('k', ONTHAAL5)] });
    expect(rijen).toHaveLength(1);
    expect(rijen[0]).toMatchObject({ groep: 'G-0393', cursussen: 2, klassen: 1, jaren: [5, 6] });
  });
});

// ── pastBijKlas en toewijzen (doelgroepGebruik.ts) ──────────────────────────

describe('pastBijKlas en toewijzen met meer klassen', () => {
  it('een cursus past bij een klas als één van haar klassen past', () => {
    expect(pastBijKlas(B1, TWEE)).toBe(true);
    expect(pastBijKlas(B2, TWEE)).toBe(true);
    expect(pastBijKlas(ONTHAAL5, TWEE)).toBe(false);
    expect(pastBijKlas({ ...B2, jaar: undefined }, TWEE)).toBe(true);
  });

  it('één klas: zoals vroeger', () => {
    expect(pastBijKlas(B1, B1)).toBe(true);
    expect(pastBijKlas(B1, { ...B1, jaar: undefined })).toBe(true);
    expect(pastBijKlas(ONTHAAL5, ONTHAAL6)).toBe(false);
    expect(pastBijKlas(B1, { ...B1, soort: 'buso' })).toBe(false);
    expect(pastBijKlas(B1, { groep: 'kapot' } as Doelgroep)).toBe(false);
  });

  it('toewijzen: de cursus staat bij de klas van 2B, eerst als het jaar gelijk is', () => {
    const tweeJaren = cursus('t', { ...ONTHAAL5, ook: [ONTHAAL6] });
    const zonderJaar = cursus('z', { ...ONTHAAL5, jaar: undefined });
    const r = cursussenVoorToewijzen([zonderJaar, tweeJaren], [], ONTHAAL6);
    expect(r.passend.map((c) => c.id)).toStrictEqual(['t', 'z']);
    expect(cursussenVoorToewijzen([cursus('c', TWEE)], [], B2).passend).toHaveLength(1);
    expect(klassenVoorToewijzen([klas('1b', B1), klas('2b', B2), klas('o', ONTHAAL5)], TWEE).passend.map((k) => k.id)).toStrictEqual(['1b', '2b']);
  });
});

// ── cursusBijRichting (richtingWeergave.ts) ─────────────────────────────────

describe('cursusBijRichting met meer klassen', () => {
  it('"Haal weg" kan: alleen de klassen van die richting vallen weg (`zonderRichting`)', () => {
    expect(cursusBijRichting({ doelgroep: TWEE }, undefined, B1)).toStrictEqual({ eigen: true, viaLeerplan: false, kanWeghalen: true });
    expect(cursusBijRichting({ doelgroep: TWEE }, undefined, B2)).toStrictEqual({ eigen: true, viaLeerplan: false, kanWeghalen: true });
    // Het leerplan van de wizard hoort bij de eerste klas: daar houdt het leerplan de cursus bij de richting.
    expect(cursusBijRichting({ doelgroep: TWEE }, { doelgroep: B1 }, B1).kanWeghalen).toBe(false);
    expect(cursusBijRichting({ doelgroep: TWEE }, { doelgroep: B1 }, B2).kanWeghalen).toBe(true);
  });

  it('één klas: zoals vroeger', () => {
    expect(cursusBijRichting({ doelgroep: B1 }, undefined, B1)).toStrictEqual({ eigen: true, viaLeerplan: false, kanWeghalen: true });
    expect(cursusBijRichting({}, { doelgroep: B1 }, B1)).toStrictEqual({ eigen: false, viaLeerplan: true, kanWeghalen: false });
  });
});

// ── Een cursus voor meer klassen in de lijsten van elke richting (docs/NIEUWE-CURSUS.md § 6.12) ──

describe('klassenBijRichting', () => {
  it('geeft de klassen van de cursus in die richting: ook een klas uit `ook`', () => {
    expect(klassenBijRichting(cursus('c', TWEE), [], 'G-0308', 'so').map((k) => k.jaar)).toStrictEqual([1]);
    expect(klassenBijRichting(cursus('c', TWEE), [], 'G-0355', 'so')).toStrictEqual([B2]);
    expect(klassenBijRichting(cursus('c', TWEE), [], 'G-0393', 'so')).toStrictEqual([]);
    expect(klassenBijRichting(cursus('c', TWEE), [], 'G-0355', 'buso')).toStrictEqual([]);
  });

  it('twee jaren van dezelfde richting: allebei', () => {
    const c = cursus('c', { ...ONTHAAL5, ook: [ONTHAAL6, B1] });
    expect(klassenBijRichting(c, [], 'G-0393', 'so').map((k) => k.jaar)).toStrictEqual([5, 6]);
  });

  it('zonder eigen doelgroep telt het leerplan, en zonder beide niets', () => {
    const lp = { id: 'lp', doelgroep: ONTHAAL5 };
    expect(klassenBijRichting(cursus('c', undefined, { curriculumId: 'lp' }), [lp], 'G-0393', 'so')).toHaveLength(1);
    // Een eigen doelgroep gaat voor: het leerplan van een andere richting brengt de cursus daar niet.
    expect(klassenBijRichting(cursus('c', B1, { curriculumId: 'lp' }), [lp], 'G-0393', 'so')).toStrictEqual([]);
    expect(klassenBijRichting(cursus('c'), [], 'G-0393', 'so')).toStrictEqual([]);
  });
});

describe('cursussenVanRichting met meer klassen', () => {
  it('een cursus voor twee klassen staat bij allebei de richtingen, en één keer', () => {
    const lijst = [cursus('t', TWEE), cursus('o', { ...ONTHAAL5, ook: [ONTHAAL6] }), cursus('z')];
    expect(cursussenVanRichting(lijst, [], 'G-0308', 'so').map((c) => c.id)).toStrictEqual(['t']);
    expect(cursussenVanRichting(lijst, [], 'G-0355', 'so').map((c) => c.id)).toStrictEqual(['t']);
    expect(cursussenVanRichting(lijst, [], 'G-0393', 'so').map((c) => c.id)).toStrictEqual(['o']);
  });
});

describe('zonderRichting', () => {
  it('haalt alleen de klas van die richting weg; de andere blijven', () => {
    expect(zonderRichting(TWEE, 'G-0355', 'so')).toStrictEqual({ ...B1, vak: 'wiskunde' });
    const drie: Doelgroep = { ...B1, vak: 'wiskunde', ook: [B2, ONTHAAL5] };
    expect(zonderRichting(drie, 'G-0355', 'so')).toStrictEqual({ ...B1, vak: 'wiskunde', ook: [ONTHAAL5] });
  });

  it('valt de eerste klas weg, dan wordt de volgende de eerste en blijft het vak', () => {
    expect(zonderRichting(TWEE, 'G-0308', 'so')).toStrictEqual({ ...B2, vak: 'wiskunde' });
    const drie: Doelgroep = { ...B1, vak: 'wiskunde', ook: [B2, ONTHAAL5] };
    expect(zonderRichting(drie, 'G-0308', 'so')).toStrictEqual({ ...B2, vak: 'wiskunde', ook: [ONTHAAL5] });
  });

  it('twee jaren van dezelfde richting gaan samen weg', () => {
    expect(zonderRichting({ ...ONTHAAL5, ook: [ONTHAAL6, B1] }, 'G-0393', 'so')).toStrictEqual(B1);
  });

  it('blijft er geen klas over (of is de doelgroep ongeldig), dan undefined', () => {
    expect(zonderRichting(B1, 'G-0308', 'so')).toBeUndefined();
    expect(zonderRichting({ ...ONTHAAL5, ook: [ONTHAAL6] }, 'G-0393', 'so')).toBeUndefined();
    expect(zonderRichting(undefined, 'G-0308', 'so')).toBeUndefined();
    expect(zonderRichting({ groep: 'kapot' }, 'G-0308', 'so')).toBeUndefined();
  });

  it('een andere richting of een ander soort onderwijs verandert niets; kadervelden komen nooit op een cursus', () => {
    expect(zonderRichting(TWEE, 'G-0393', 'so')).toStrictEqual(doelgroepVoorCursus(TWEE));
    expect(zonderRichting(TWEE, 'G-0355', 'buso')).toStrictEqual(doelgroepVoorCursus(TWEE));
    expect(zonderRichting({ ...TWEE, kader: 'a'.repeat(64), volgtKader: true }, 'G-0355', 'so')).toStrictEqual({ ...B1, vak: 'wiskunde' });
  });
});

describe('passendeKlassen', () => {
  it('geeft de klas van de cursus die bij de klas past, ook uit `ook`', () => {
    expect(passendeKlassen(B2, TWEE)).toStrictEqual([B2]);
    expect(passendeKlassen(ONTHAAL6, { ...ONTHAAL5, ook: [ONTHAAL6] }).map((k) => k.jaar)).toStrictEqual([6]);
    expect(passendeKlassen(ONTHAAL5, B1)).toStrictEqual([]);
  });
});

// ── bevestigRichting (richtingVenster.ts) ───────────────────────────────────

describe('bevestigRichting laat ook staan', () => {
  const MATRIX: MatrixBestand = {
    app: 'boosterz', kind: 'studierichtingen', v: 1, bron: 'x', api: 'x', naamsvermelding: 'x', licentie: 'x', opgehaald: '2026-10-09T00:00:00Z',
    aantalGroepen: 2, aantalOnderdelen: 2, sha256: 'f'.repeat(64),
    groepen: [
      { nummer: 'G-0393', titel: 'Onthaal en recreatie', graad: '3', onderdelen: [1] },
      { nummer: 'G-0200', titel: 'Onthaal, organisatie en sales', graad: '3', onderdelen: [2] },
    ],
    onderdelen: [
      { nummer: 1, groep: 'G-0393', titel: 'Onthaal en recreatie', leerjaren: [{ code: '1' }, { code: '2' }], hoofdstructuren: ['311'] },
      { nummer: 2, groep: 'G-0200', titel: 'Onthaal, organisatie en sales', leerjaren: [{ code: '1' }, { code: '2' }], hoofdstructuren: ['311'] },
    ],
  };
  const info393 = richtingInfo(MATRIX, 'G-0393', '2026-12-15');
  const info200 = richtingInfo(MATRIX, 'G-0200', '2026-12-15');
  const huidig = sanitizeDoelgroep({ ...ONTHAAL5, vak: 'Frans', onderdeel: 1, ook: [B1, ONTHAAL6] }) as Doelgroep;

  it('zonder wijziging: huidig zelf', () => {
    expect(bevestigRichting(info393!, { groep: 'G-0393', jaar: 5, soort: 'so' }, huidig)).toBe(huidig);
  });

  it('een ander jaar of een andere richting: de andere klassen blijven; wordt de eerste klas er één van, dan valt die daar weg', () => {
    const ander = bevestigRichting(info200!, { groep: 'G-0200', jaar: 5, soort: 'so' }, huidig);
    expect(ander.groep).toBe('G-0200');
    expect(ander.ook).toStrictEqual([B1, ONTHAAL6]);
    const jaar6 = bevestigRichting(info393!, { groep: 'G-0393', jaar: 6, soort: 'so' }, huidig);
    expect(jaar6).toMatchObject({ groep: 'G-0393', jaar: 6, vak: 'Frans' });
    expect(jaar6.ook).toStrictEqual([B1]);
  });

  it('één klas: zoals vroeger, zonder ook', () => {
    const een = sanitizeDoelgroep({ ...ONTHAAL5, vak: 'Frans' }) as Doelgroep;
    const uit = bevestigRichting(info393!, { groep: 'G-0393', jaar: 6, soort: 'so' }, een);
    expect(uit).toStrictEqual({ groep: 'G-0393', titel: 'Onthaal en recreatie', soort: 'so', graad: 3, jaar: 6, vak: 'Frans' });
  });
});
