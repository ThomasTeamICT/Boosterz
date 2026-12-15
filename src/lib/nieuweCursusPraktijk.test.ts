import { describe, expect, it } from 'vitest';
import type { Course } from './courseTypes';
import type { Curriculum } from './curriculumTypes';
import { cursusAfwerken, legeStand, leesStand, type KlasKeuze, type WizardStand } from './nieuweCursus';
import {
  aantalCompetenties, competentieSelectie, isPraktijk, kiesbareVersies, leerplanUitKeuze, naKlasWijziging, praktijkKeuze, praktijkRichting,
  praktijkVraag, zetCompetenties,
} from './nieuweCursusPraktijk';
import { HOOFDSTUK_OEFENINGEN } from './nieuweCursusTeksten';

const KLAS: KlasKeuze = { groep: 'G-0008', titel: 'Assistent dierlijke productie', soort: 'so', graad: 3, jaar: 3 };
const KLAS2: KlasKeuze = { groep: 'G-0009', titel: 'Assistent plantaardige productie', soort: 'so', graad: 3, jaar: 3 };

function stand(patch: Partial<WizardStand> = {}): WizardStand {
  return { ...legeStand(), klassen: [KLAS], vak: 'Praktijk', praktijk: true, ...patch };
}

describe('isPraktijk', () => {
  it('alleen met praktijk, precies één klas en niet zonder klas', () => {
    expect(isPraktijk(stand())).toBe(true);
    expect(isPraktijk(stand({ praktijk: false }))).toBe(false);
    expect(isPraktijk(stand({ klassen: [KLAS, KLAS2] }))).toBe(false);
    expect(isPraktijk(stand({ klassen: [] }))).toBe(false);
    expect(isPraktijk(stand({ zonderKlas: true }))).toBe(false);
  });

  it('leesStand laat praktijk alleen toe bij één klas', () => {
    expect(leesStand({ v: 1, klassen: [KLAS], praktijk: true }).praktijk).toBe(true);
    expect(leesStand({ v: 1, klassen: [KLAS, KLAS2], praktijk: true }).praktijk).toBe(false);
  });
});

describe('praktijkVraag (wat stap 1 toont)', () => {
  it('één klas met beroepskwalificaties: de vraag; zonder: niets', () => {
    expect(praktijkVraag(1, [true])).toBe('vraag');
    expect(praktijkVraag(1, [false])).toBe('geen');
    expect(praktijkVraag(1, [])).toBe('geen');
  });
  it('meer klassen waarvan er een praktijk kan hebben: de melding "één klas tegelijk"', () => {
    expect(praktijkVraag(2, [true, false])).toBe('een-klas');
    expect(praktijkVraag(2, [false, true])).toBe('een-klas');
    expect(praktijkVraag(2, [false, false])).toBe('geen');
  });
  it('nog geen klas: niets', () => {
    expect(praktijkVraag(0, [])).toBe('geen');
  });
});

describe('de keuze wijzigen', () => {
  it('een andere keuze zet de doelen en de competenties terug op null', () => {
    expect(praktijkKeuze(stand({ praktijk: false }), true)).toEqual({ praktijk: true, doelen: null, competenties: null });
    expect(praktijkKeuze(stand(), false)).toEqual({ praktijk: false, doelen: null, competenties: null });
  });
  it('dezelfde keuze nog eens verandert niets', () => {
    expect(praktijkKeuze(stand(), true)).toBeUndefined();
    expect(praktijkKeuze(stand({ praktijk: false }), false)).toBeUndefined();
  });
  it('een klas erbij of weg laat praktijk vervallen en begint de keuzes opnieuw', () => {
    expect(naKlasWijziging([KLAS, KLAS2])).toEqual({ klassen: [KLAS, KLAS2], praktijk: false, doelen: null, competenties: null });
    expect(naKlasWijziging([]).praktijk).toBe(false);
  });
});

describe('praktijkRichting', () => {
  it('de enige klas als richting, zonder lege velden', () => {
    expect(praktijkRichting(stand())).toEqual({ groep: 'G-0008', soort: 'so', jaar: 3 });
    expect(praktijkRichting(stand({ klassen: [{ ...KLAS, onderdeel: 12 }] }))).toEqual({ groep: 'G-0008', soort: 'so', jaar: 3, onderdeel: 12 });
  });
  it('zonder praktijk geen richting', () => {
    expect(praktijkRichting(stand({ praktijk: false }))).toBeUndefined();
  });
});

describe('de keuze van de competenties', () => {
  it('kiesbare versies: die met een bestand', () => {
    expect(kiesbareVersies([{ bk: 'BK-1-1' }, { bk: 'BK-2-1', zonderBestand: true }, { bk: 'BK-3-1', zonderBestand: false }])).toEqual(['BK-1-1', 'BK-3-1']);
  });
  it('de selectie laat lege lijsten weg en dubbels vallen samen', () => {
    const s = competentieSelectie({ 'BK-1-1': ['a', 'b', 'a'], 'BK-2-1': [] });
    expect([...s.entries()]).toEqual([['BK-1-1', ['a', 'b']]]);
    expect(competentieSelectie(null).size).toBe(0);
  });
  it('het aantal telt over alle versies', () => {
    expect(aantalCompetenties({ 'BK-1-1': ['a', 'b'], 'BK-2-1': ['c'] })).toBe(3);
    expect(aantalCompetenties({})).toBe(0);
    expect(aantalCompetenties(null)).toBe(0);
  });
  it('één versie wijzigen laat de andere staan, en wijzigt niets aan het origineel', () => {
    const huidig = { 'BK-1-1': ['a'], 'BK-2-1': ['c'] };
    const nieuw = zetCompetenties(huidig, 'BK-1-1', ['a', 'b']);
    expect(nieuw).toEqual({ 'BK-2-1': ['c'], 'BK-1-1': ['a', 'b'] });
    expect(huidig).toEqual({ 'BK-1-1': ['a'], 'BK-2-1': ['c'] });
    expect(zetCompetenties(null, 'BK-1-1', ['x'])).toEqual({ 'BK-1-1': ['x'] });
    expect(zetCompetenties(huidig, 'BK-1-1', [])).toEqual({ 'BK-2-1': ['c'], 'BK-1-1': [] });
  });
  it('de keuze overleeft leesStand (sessionStorage)', () => {
    const s = leesStand(JSON.parse(JSON.stringify(stand({ competenties: { 'BK-1-1': ['a'] } }))));
    expect(s.competenties).toEqual({ 'BK-1-1': ['a'] });
    expect(s.praktijk).toBe(true);
  });
});

describe('leerplanUitKeuze', () => {
  const lp = { id: 'lp1', goals: [] } as unknown as Curriculum;
  it('een nieuw nagekeken leerplan is nieuw', () => {
    expect(leerplanUitKeuze({ soort: 'nieuw', leerplan: lp, waarschuwingen: [] })).toEqual({ leerplan: lp, nieuw: true });
  });
  it('een hergebruikt leerplan is niet nieuw (er wordt niets bewaard)', () => {
    expect(leerplanUitKeuze({ soort: 'hergebruik', leerplan: lp })).toEqual({ leerplan: lp, nieuw: false });
  });
  it('een probleem geeft de melding en geen leerplan', () => {
    expect(leerplanUitKeuze({ soort: 'probleem', tekst: 'Kies minstens één competentie.' })).toEqual({ probleem: 'Kies minstens één competentie.' });
  });
});

describe('cursusAfwerken (gedeeld met een algemeen vak)', () => {
  function cursus(hoofdstukken: string[]): Course {
    return {
      id: 'c1', title: 'T', chapters: hoofdstukken.map((t, i) => ({ id: `h${i}`, title: t, sections: [] })),
    } as unknown as Course;
  }
  it('één hoofdstuk en een onderwerp: het hoofdstuk heet zoals het onderwerp', () => {
    const c = cursusAfwerken(cursus(['Beroepsgerichte vorming']), stand({ onderwerp: 'stalhygiëne' }));
    expect(c.chapters[0].title).toBe('Stalhygiëne');
  });
  it('meer hoofdstukken: ongewijzigd', () => {
    const c = cursusAfwerken(cursus(['A', 'B']), stand({ onderwerp: 'x' }));
    expect(c.chapters.map((h) => h.title)).toEqual(['A', 'B']);
  });
  it('de start "oefeningen": een eerste hoofdstuk met de bestaande gekozen oefeningen, zonder doelcodes', () => {
    const c = cursusAfwerken(cursus(['A']), stand({ begin: 'oefeningen', oefeningen: ['w2', 'weg', 'w1'] }), [{ id: 'w1' }, { id: 'w2' }]);
    expect(c.chapters).toHaveLength(2);
    expect(c.chapters[0].title).toBe(HOOFDSTUK_OEFENINGEN);
    const blokken = c.chapters[0].sections[0].blocks as unknown as { widgetId: string }[];
    expect(blokken.map((b) => b.widgetId)).toEqual(['w2', 'w1']);
    expect(c.chapters[0].sections[0].goalCodes).toBeUndefined();
  });
  it('zonder gekozen oefening die bestaat komt er geen hoofdstuk bij', () => {
    const c = cursusAfwerken(cursus(['A']), stand({ begin: 'oefeningen', oefeningen: ['weg'] }), [{ id: 'w1' }]);
    expect(c.chapters).toHaveLength(1);
  });
});
