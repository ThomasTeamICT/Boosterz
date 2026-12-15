import { describe, expect, it, vi } from 'vitest';
import { createCourse } from './courses';
import type { Course } from './courseTypes';
import type { Curriculum } from './curriculumTypes';
import { bewaarLeerplan, bewaarLeerplanEnCursus, overdrachtNaarAI, type Opslag } from './cursusMaken';

function leerplan(id = 'lp1'): Curriculum {
  return {
    id, title: 'Leerplan', net: 'minimumdoelen', subject: 'wiskunde', level: '', createdAt: 1, updatedAt: 1,
    goals: [{ id: 'g1', code: 'W01', text: 'Doel 1' }, { id: 'g2', code: 'W02', text: 'Doel 2' }],
  };
}

/** Een nagebootste opslag die bijhoudt wat er gebeurde. */
function opslag(o: { leerplanOk?: boolean; cursusOk?: boolean; leerplanGooit?: boolean; cursusGooit?: boolean; wissenGooit?: boolean } = {}) {
  const leerplannen = new Map<string, Curriculum>();
  const cursussen = new Map<string, Course>();
  const log: string[] = [];
  const s: Opslag = {
    saveCurriculum: vi.fn((c: Curriculum) => {
      log.push(`leerplan ${c.id}`);
      if (o.leerplanGooit) {
        leerplannen.set(c.id, c);
        throw new Error('boem');
      }
      if (o.leerplanOk === false) return false;
      leerplannen.set(c.id, c);
      return true;
    }),
    deleteCurriculum: vi.fn((id: string) => {
      log.push(`wis ${id}`);
      if (o.wissenGooit) throw new Error('boem');
      leerplannen.delete(id);
    }),
    saveCourse: vi.fn((c: Course) => {
      log.push(`cursus ${c.id}`);
      if (o.cursusGooit) throw new Error('boem');
      if (o.cursusOk === false) return false;
      cursussen.set(c.id, c);
      return true;
    }),
  };
  return { s, leerplannen, cursussen, log };
}

describe('bewaarLeerplanEnCursus', () => {
  it('nieuw leerplan: eerst het leerplan, dan de cursus bouwen en bewaren', () => {
    const o = opslag();
    const cursus = createCourse('Breuken');
    const bouw = vi.fn(() => {
      // De cursus wordt pas gebouwd als het leerplan bewaard is.
      expect(o.leerplannen.has('lp1')).toBe(true);
      return cursus;
    });
    expect(bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: true, bouwCursus: bouw }, o.s)).toStrictEqual({ cursus });
    expect(o.log).toStrictEqual(['leerplan lp1', `cursus ${cursus.id}`]);
    expect(bouw).toHaveBeenCalledTimes(1);
  });

  it('een leerplan dat al bestond wordt niet bewaard en nooit gewist', () => {
    const o = opslag({ cursusOk: false });
    const r = bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: false, bouwCursus: () => createCourse('x') }, o.s);
    expect(r).toStrictEqual({ probleem: 'cursus' });
    expect(o.s.saveCurriculum).not.toHaveBeenCalled();
    expect(o.s.deleteCurriculum).not.toHaveBeenCalled();
  });

  it('zonder leerplan: alleen de cursus', () => {
    const o = opslag();
    const r = bewaarLeerplanEnCursus({ leerplanNieuw: true, bouwCursus: () => createCourse('x') }, o.s);
    expect('cursus' in r).toBe(true);
    expect(o.s.saveCurriculum).not.toHaveBeenCalled();
  });

  it('het leerplan kan niet bewaard worden: niets gebouwd, niets gewist', () => {
    const o = opslag({ leerplanOk: false });
    const bouw = vi.fn(() => createCourse('x'));
    expect(bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: true, bouwCursus: bouw }, o.s)).toStrictEqual({ probleem: 'leerplan' });
    expect(bouw).not.toHaveBeenCalled();
    expect(o.s.deleteCurriculum).not.toHaveBeenCalled();
    expect(o.s.saveCourse).not.toHaveBeenCalled();
  });

  it('de cursus kan niet bewaard worden: het nieuwe leerplan wordt weer gewist', () => {
    const o = opslag({ cursusOk: false });
    expect(bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: true, bouwCursus: () => createCourse('x') }, o.s)).toStrictEqual({ probleem: 'cursus' });
    expect(o.leerplannen.size).toBe(0);
    expect(o.log[o.log.length - 1]).toBe('wis lp1');
  });

  it('bouwCursus gooit: onverwacht, en het nieuwe leerplan is weer weg', () => {
    const o = opslag();
    const r = bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: true, bouwCursus: () => { throw new Error('x'); } }, o.s);
    expect(r).toStrictEqual({ probleem: 'onverwacht' });
    expect(o.leerplannen.size).toBe(0);
    expect(o.s.saveCourse).not.toHaveBeenCalled();
  });

  it('de opslag gooit bij de cursus of bij het leerplan: onverwacht, en wat nieuw was is weer weg', () => {
    const a = opslag({ cursusGooit: true });
    expect(bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: true, bouwCursus: () => createCourse('x') }, a.s)).toStrictEqual({ probleem: 'onverwacht' });
    expect(a.leerplannen.size).toBe(0);
    const b = opslag({ leerplanGooit: true });
    expect(bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: true, bouwCursus: () => createCourse('x') }, b.s)).toStrictEqual({ probleem: 'onverwacht' });
    expect(b.leerplannen.size).toBe(0);
  });

  it('een bestaand leerplan wordt ook bij een fout nooit gewist', () => {
    const o = opslag({ cursusGooit: true });
    expect(bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: false, bouwCursus: () => createCourse('x') }, o.s)).toStrictEqual({ probleem: 'onverwacht' });
    expect(o.s.deleteCurriculum).not.toHaveBeenCalled();
  });

  it('wissen dat zelf gooit, verandert de uitkomst niet', () => {
    const o = opslag({ cursusOk: false, wissenGooit: true });
    expect(bewaarLeerplanEnCursus({ leerplan: leerplan(), leerplanNieuw: true, bouwCursus: () => createCourse('x') }, o.s)).toStrictEqual({ probleem: 'cursus' });
  });
});

describe('bewaarLeerplan', () => {
  it('alleen een nieuw leerplan wordt bewaard', () => {
    const o = opslag();
    expect(bewaarLeerplan({ leerplan: leerplan(), leerplanNieuw: false }, o.s)).toStrictEqual({ ok: true });
    expect(bewaarLeerplan({ leerplanNieuw: true }, o.s)).toStrictEqual({ ok: true });
    expect(o.s.saveCurriculum).not.toHaveBeenCalled();
    expect(bewaarLeerplan({ leerplan: leerplan(), leerplanNieuw: true }, o.s)).toStrictEqual({ ok: true });
    expect(o.leerplannen.has('lp1')).toBe(true);
  });

  it('vol of gooit: een probleem, en niets blijft staan', () => {
    expect(bewaarLeerplan({ leerplan: leerplan(), leerplanNieuw: true }, opslag({ leerplanOk: false }).s)).toStrictEqual({ probleem: 'leerplan' });
    const o = opslag({ leerplanGooit: true });
    expect(bewaarLeerplan({ leerplan: leerplan(), leerplanNieuw: true }, o.s)).toStrictEqual({ probleem: 'onverwacht' });
    expect(o.leerplannen.size).toBe(0);
  });
});

describe('overdrachtNaarAI', () => {
  it('zoals het venster van de studierichting ze maakte: titel, leerplan, alle codes en de doelgroep', () => {
    const dg = { groep: 'G-0100', titel: 'Economische wetenschappen', soort: 'so' as const, graad: 2 as const, jaar: 3, vak: 'wiskunde' };
    const h = overdrachtNaarAI({ titel: '  Breuken ', leerplan: leerplan(), doelgroep: dg });
    expect(h).toStrictEqual({ source: '', title: 'Breuken', curriculumId: 'lp1', goalCodes: ['W01', 'W02'], doelgroep: dg });
    expect(JSON.stringify(h)).toBe(JSON.stringify({ source: '', title: 'Breuken', curriculumId: 'lp1', goalCodes: ['W01', 'W02'], doelgroep: dg }));
  });

  it('eigen codes (ook leeg), de kadervelden vallen weg, een ongeldige doelgroep ook', () => {
    const h = overdrachtNaarAI({ titel: 'x', leerplan: leerplan(), codes: [], doelgroep: { groep: 'G-0100', titel: 'X', soort: 'so', kader: 'a'.repeat(64), volgtKader: true } });
    expect(h).toStrictEqual({ source: '', title: 'x', curriculumId: 'lp1', goalCodes: [], doelgroep: { groep: 'G-0100', titel: 'X', soort: 'so' } });
    expect(overdrachtNaarAI({ titel: 'x', doelgroep: { groep: 'kapot' } as never })).toStrictEqual({ source: '', title: 'x' });
  });

  it('de andere klassen gaan mee', () => {
    const dg = { groep: 'G-0100', titel: 'A', soort: 'so' as const, ook: [{ groep: 'G-0200', titel: 'B', soort: 'so' as const }] };
    expect(overdrachtNaarAI({ titel: 'x', doelgroep: dg }).doelgroep?.ook).toStrictEqual([{ groep: 'G-0200', titel: 'B', soort: 'so' }]);
  });
});
