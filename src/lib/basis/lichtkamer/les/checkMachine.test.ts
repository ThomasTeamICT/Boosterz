// De algemene check (LM-4): dezelfde machine voor kc1 tot kc3, 4c1 tot 4c3 en 6c1 tot 6c3, en de doorgeefluiken van het 4de.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { controleerMoment, lichtkamerMoment, type LichtkamerMomentNaam } from '../../bewijs/lichtkamerManifest';
import { CHECKS_4, CHECKS_6, CHECKS_K, juisteIndex, kijkCheckNa, type CheckVraag } from '../checks';
import { beginCheckLes, checkBewijzen, checkReducer, eersteAntwoordBij, huidigeVraag, isKlaar, uitkomstBij, AANTAL_VRAGEN } from './checkLes';
import { maakCheckMachine, spreekCheck, type CheckLesActie, type CheckLesToestand } from './checkMachine';

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

const REEKSEN: { moment: LichtkamerMomentNaam; vragen: readonly CheckVraag[] }[] = [
  { moment: 'einde-kleuter', vragen: CHECKS_K },
  { moment: 'einde-4de', vragen: CHECKS_4 },
  { moment: 'einde-6de', vragen: CHECKS_6 },
];

describe('de algemene check: voor elk moment van begin tot eind gespeeld met alleen acties', () => {
  for (const { moment, vragen } of REEKSEN) {
    describe(moment, () => {
      const m = maakCheckMachine(vragen);
      const manifest = lichtkamerMoment(moment)!;
      const speel = (acties: CheckLesActie[], begin: CheckLesToestand = m.begin()) => acties.reduce(m.reducer, begin);
      const alleVragen = (kies: (v: CheckVraag, i: number) => number): CheckLesActie[] =>
        vragen.flatMap((v, i) => [{ type: 'kies', keuze: kies(v, i) } as CheckLesActie, { type: 'volgende' } as CheckLesActie]);
      const fout = (v: CheckVraag): number => v.opties.findIndex((o) => !o.juist);

      it('het manifest is in orde en de vragen zijn die van het manifest', () => {
        expect(controleerMoment(manifest)).toEqual([]);
        expect(vragen.map((v) => v.id)).toEqual([...manifest.check]);
        expect(m.aantal).toBe(3);
      });

      it('begint bij de eerste vraag, zonder antwoorden en zonder bewijs', () => {
        const t = m.begin();
        expect(t).toEqual({ eerste: [null, null, null], vraag: 0, antwoorden: [null, null, null], oefenronde: false });
        expect(m.huidigeVraag(t)).toBe(vragen[0]);
        expect(m.isKlaar(t)).toBe(false);
        expect(m.bewijzen(t)).toEqual([]);
        expect(m.uitkomstBij(t, 0)).toBeNull();
        expect(m.eersteAntwoordBij(t, 0)).toBeNull();
      });

      it('alles juist: elke vraag krijgt zijn uitkomst, de check is klaar en het bewijs is juist', () => {
        let t = m.begin();
        vragen.forEach((v, i) => {
          expect(m.huidigeVraag(t)).toBe(v);
          t = speel([{ type: 'kies', keuze: juisteIndex(v) }], t);
          expect(m.uitkomstBij(t, i)).toMatchObject({ juist: true, titel: 'Juist.', uitleg: null, spreek: 'Juist' });
          t = speel([{ type: 'volgende' }], t);
        });
        expect(m.isKlaar(t)).toBe(true);
        expect(m.huidigeVraag(t)).toBeNull();
        expect(m.bewijzen(t)).toEqual(vragen.map((v) => ({ id: v.id, juist: true, fout: null })));
      });

      it('alles fout: het foutpatroon van de gekozen optie, en het juiste antwoord zonder dubbelpunt', () => {
        const t = speel(alleVragen((v) => fout(v)));
        expect(m.bewijzen(t)).toEqual(vragen.map((v) => ({ id: v.id, juist: false, fout: v.opties[fout(v)]!.fout })));
        vragen.forEach((v, i) => {
          const u = m.uitkomstBij(t, i)!;
          expect(u.titel).toBe('Nog niet.');
          expect(u.uitleg).toBe(`Het juiste antwoord is ${v.opties[juisteIndex(v)]!.label ?? v.opties[juisteIndex(v)]!.t}.`);
          expect(u).toEqual(kijkCheckNa(v, fout(v), false));
        });
      });

      it("dubbel tikken telt niet: het eerste antwoord blijft, ook voor 'volgende' en na het einde", () => {
        const v0 = vragen[0]!;
        const t1 = speel([{ type: 'kies', keuze: fout(v0) }]);
        expect(speel([{ type: 'kies', keuze: juisteIndex(v0) }], t1)).toBe(t1);
        expect(speel([{ type: 'kies', keuze: fout(v0) }], t1)).toBe(t1);
        expect(m.reducer(m.begin(), { type: 'volgende' })).toEqual(m.begin());
        const klaar = speel(alleVragen((v) => juisteIndex(v)));
        expect(m.isKlaar(klaar)).toBe(true);
        expect(m.reducer(klaar, { type: 'kies', keuze: 0 })).toBe(klaar);
        expect(m.reducer(klaar, { type: 'volgende' })).toBe(klaar);
        expect(m.reducer(m.begin(), { type: 'opnieuw' })).toEqual(m.begin());
        for (const keuze of [-1, 5, 0.5, NaN]) expect(m.reducer(m.begin(), { type: 'kies', keuze })).toEqual(m.begin());
        expect(m.reducer(m.begin(), { type: 'nee' } as unknown as CheckLesActie)).toEqual(m.begin());
      });

      it('na het einde een oefenronde: de eerste antwoorden blijven het bewijs', () => {
        const eerst = speel(alleVragen((v) => fout(v)));
        const bewijs = m.bewijzen(eerst);
        let t = speel([{ type: 'opnieuw' }], eerst);
        expect(t).toMatchObject({ oefenronde: true, vraag: 0, antwoorden: [null, null, null] });
        vragen.forEach((v, i) => {
          t = speel([{ type: 'kies', keuze: juisteIndex(v) }], t);
          expect(m.uitkomstBij(t, i)?.juist).toBe(true);
          expect(m.eersteAntwoordBij(t, i)?.titel).toBe('Je eerste antwoord telt: nog niet.');
          t = speel([{ type: 'volgende' }], t);
        });
        expect(m.bewijzen(t)).toEqual(bewijs);
      });

      it('na het herladen: staan alle vragen in de stand, dan telt het eerste antwoord al en begint de oefenronde', () => {
        const eerst = speel(alleVragen((v) => fout(v)));
        const stand = Object.fromEntries(m.bewijzen(eerst).map((b) => [b.id, { juist: b.juist, fout: b.fout }]));
        const t = m.beginUitStand(stand);
        expect(t.oefenronde).toBe(true);
        expect(t.eerste).toEqual(eerst.eerste);
        expect(m.bewijzen(t)).toEqual(m.bewijzen(eerst));
        const onvolledig = { ...stand };
        delete onvolledig[vragen[1]!.id];
        expect(m.beginUitStand(onvolledig)).toEqual(m.begin());
        expect(m.beginUitStand({})).toEqual(m.begin());
      });

      it('elke bewijs-id die de machine meldt, staat in de check van het manifest', () => {
        const ids = [...m.bewijzen(speel(alleVragen((v) => juisteIndex(v)))), ...m.bewijzen(speel(alleVragen((v) => fout(v))))].map((b) => b.id);
        for (const id of ids) expect(manifest.check).toContain(id);
      });
    });
  }
});

describe('de doorgeefluiken van het 4de geven hetzelfde als de algemene check met CHECKS_4', () => {
  it('dezelfde toestand, dezelfde uitkomsten en dezelfde bewijzen na een gemengde reeks acties', () => {
    const m = maakCheckMachine(CHECKS_4);
    const acties: CheckLesActie[] = [
      { type: 'kies', keuze: 1 }, { type: 'kies', keuze: 2 }, { type: 'volgende' }, { type: 'kies', keuze: 0 }, { type: 'volgende' },
      { type: 'kies', keuze: 2 }, { type: 'volgende' }, { type: 'volgende' }, { type: 'opnieuw' }, { type: 'kies', keuze: 2 }, { type: 'volgende' },
    ];
    let a = beginCheckLes();
    let b = m.begin();
    expect(a).toEqual(b);
    for (const x of acties) {
      a = checkReducer(a, x);
      b = m.reducer(b, x);
      expect(a).toEqual(b);
      expect(isKlaar(a)).toBe(m.isKlaar(b));
      expect(huidigeVraag(a)).toBe(m.huidigeVraag(b));
      expect(checkBewijzen(a)).toEqual(m.bewijzen(b));
      for (let i = 0; i < AANTAL_VRAGEN; i++) {
        expect(uitkomstBij(a, i)).toEqual(m.uitkomstBij(b, i));
        expect(eersteAntwoordBij(a, i)).toEqual(m.eersteAntwoordBij(b, i));
      }
    }
    expect(AANTAL_VRAGEN).toBe(3);
  });
});

describe('spreekCheck: wat de stem zegt bij een vraag', () => {
  it('bij de kleuters ook de keuzes, bij de andere momenten alleen de vraag', () => {
    expect(spreekCheck(CHECKS_K[0]!, true)).toBe('Welk ding maakt licht? De spiegel, de kaars of de bal?');
    expect(spreekCheck(CHECKS_K[1]!, true)).toBe('De lamp staat links van de boom. Waar komt de schaduw? Links of rechts?');
    expect(spreekCheck(CHECKS_K[2]!, true)).toBe('De zaklamp schijnt. De beer zit in het donker achter de kast. Waarmee breng je het licht bij de beer? Met een spiegel, met een bal of met een boek?');
    for (const v of [...CHECKS_4, ...CHECKS_6]) expect(spreekCheck(v, false)).toBe(v.vraag);
  });

  it('is gelijk aan spreekCheck van het prototype, uitgevoerd in node:vm, voor elke vraag van de kleuters', () => {
    const i = HTML.indexOf('function spreekCheck(q){');
    const j = HTML.indexOf('\n', i);
    expect(i).toBeGreaterThan(0);
    const bron = HTML.slice(i, j);
    const proto = runInNewContext(`const S = { moment: 'k' }; ${bron}; spreekCheck`) as (q: { vraag: string; opties: readonly { t: string }[] }) => string;
    const andere = runInNewContext(`const S = { moment: '4' }; ${bron}; spreekCheck`) as (q: { vraag: string; opties: readonly { t: string }[] }) => string;
    for (const v of CHECKS_K) expect(spreekCheck(v, true)).toBe(proto(v));
    for (const v of [...CHECKS_4, ...CHECKS_6]) expect(spreekCheck(v, false)).toBe(andere(v));
  });
});

describe('afwijking van het prototype: het nakijken zegt het juiste antwoord zonder dubbelpunt', () => {
  it("het prototype zegt 'Het juiste antwoord is: …'; de app 'Het juiste antwoord is …' (herstelling uit LK-6, kijkCheckNa)", () => {
    expect(HTML.includes('`Het juiste antwoord is: ${tJuist}.`')).toBe(true);
    expect(HTML.includes("'Nog niet. Het juiste antwoord is: '+")).toBe(true);
    const u = kijkCheckNa(CHECKS_K[0]!, 0);
    expect(u.uitleg).toBe('Het juiste antwoord is De kaars.');
    expect(u.spreek).toBe('Nog niet. Het juiste antwoord is De kaars');
  });
});
