import { describe, expect, it } from 'vitest';
import type { Curriculum } from '../../lib/curriculumTypes';
import { bewaarUitbreiding, type LeerplanOpslag } from './doelToevoegenBewaar';

const lp = (id: string): Curriculum => ({
  id, title: 'Wiskunde', net: 'minimumdoelen', subject: 'Wiskunde', level: '1ste graad', createdAt: 1, updatedAt: 1, goals: [],
});

function opslag(opties: { bewaarLukt?: boolean; gooit?: boolean } = {}) {
  const staat = new Map<string, Curriculum>();
  const log: string[] = [];
  const o: LeerplanOpslag = {
    saveCurriculum: (c) => {
      log.push(`bewaar ${c.id}`);
      if (opties.gooit) throw new Error('kapot');
      if (opties.bewaarLukt === false) return false;
      staat.set(c.id, c);
      return true;
    },
    deleteCurriculum: (id) => { log.push(`wis ${id}`); staat.delete(id); },
  };
  return { o, staat, log };
}

describe('bewaarUitbreiding', () => {
  it('kopie: eerst het leerplan, dan de cursus', () => {
    const { o, staat, log } = opslag();
    const uit = bewaarUitbreiding({ leerplan: lp('nieuw'), kopie: true, zetCursus: () => { log.push('cursus'); return true; } }, o);
    expect(uit).toBe('ok');
    expect(log).toEqual(['bewaar nieuw', 'cursus']);
    expect(staat.has('nieuw')).toBe(true);
  });

  it('kopie: lukt de cursus niet, dan wordt het nieuwe leerplan gewist', () => {
    const { o, staat, log } = opslag();
    const uit = bewaarUitbreiding({ leerplan: lp('nieuw'), kopie: true, zetCursus: () => false }, o);
    expect(uit).toBe('mislukt');
    expect(log).toEqual(['bewaar nieuw', 'wis nieuw']);
    expect(staat.size).toBe(0);
  });

  it('kopie: lukt het leerplan niet, dan komt de cursus er niet aan te pas', () => {
    const { o, log } = opslag({ bewaarLukt: false });
    let cursusAangeroepen = false;
    const uit = bewaarUitbreiding({ leerplan: lp('nieuw'), kopie: true, zetCursus: () => { cursusAangeroepen = true; return true; } }, o);
    expect(uit).toBe('mislukt');
    expect(cursusAangeroepen).toBe(false);
    expect(log).toEqual(['bewaar nieuw', 'wis nieuw']);
  });

  it('zonder kopie: het leerplan wordt bewaard en nooit gewist', () => {
    const { o, staat, log } = opslag();
    staat.set('oud', lp('oud'));
    expect(bewaarUitbreiding({ leerplan: lp('oud'), kopie: false, zetCursus: () => true }, o)).toBe('ok');
    expect(bewaarUitbreiding({ leerplan: lp('oud'), kopie: false, zetCursus: () => false }, o)).toBe('mislukt');
    expect(bewaarUitbreiding({ leerplan: lp('oud'), kopie: false, zetCursus: () => true }, { ...o, saveCurriculum: () => false })).toBe('mislukt');
    expect(log.filter((r) => r.startsWith('wis'))).toEqual([]);
    expect(staat.has('oud')).toBe(true);
  });

  it('een opslag die gooit: mislukt, en een kopie wordt gewist', () => {
    const { o, log } = opslag({ gooit: true });
    expect(bewaarUitbreiding({ leerplan: lp('nieuw'), kopie: true, zetCursus: () => true }, o)).toBe('mislukt');
    expect(log).toEqual(['bewaar nieuw', 'wis nieuw']);
    const b = opslag({ gooit: true });
    expect(bewaarUitbreiding({ leerplan: lp('oud'), kopie: false, zetCursus: () => true }, b.o)).toBe('mislukt');
    expect(b.log).toEqual(['bewaar oud']);
  });

  it('een zetCursus die gooit: mislukt, de kopie wordt gewist', () => {
    const { o, log } = opslag();
    expect(bewaarUitbreiding({ leerplan: lp('nieuw'), kopie: true, zetCursus: () => { throw new Error('x'); } }, o)).toBe('mislukt');
    expect(log).toEqual(['bewaar nieuw', 'wis nieuw']);
  });
});
