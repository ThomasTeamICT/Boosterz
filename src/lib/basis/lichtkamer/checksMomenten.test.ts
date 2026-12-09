// Tests van de checkvragen van einde kleuter (kc1 tot kc3) en einde 6de leerjaar (6c1 tot 6c3), LM-1:
// CHECKS_K en CHECKS_6 in checks.ts, naast het prototype en naast het manifest.
//
// - CHECKS.k en CHECKS[6] worden uit lichtkamer.html geknipt en in een eigen Node-context uitgevoerd (de prenten, `s:`,
//   horen bij het paneel van LM-6 en worden hier door een lege functie vervangen), zodat de vergelijking gebeurt met de
//   echte gegevens van het prototype en niet met een overgetypte kopie;
// - elk foutpatroon en elk doel van een vraag moet bij dat bewijs in het manifest staan.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { lichtkamerMoment } from '../bewijs/lichtkamerManifest';
import { CHECKS_4, CHECKS_6, CHECKS_K, juisteIndex, kijkCheckNa, type CheckVraag } from './checks';

const REPO = fileURLToPath(new URL('../../../../', import.meta.url));
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

const json = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;

interface ProtoOptie {
  t: string;
  label?: string;
  juist?: boolean;
  fout?: string;
}
interface ProtoVraag {
  id: string;
  doel: string;
  vraag: string;
  uitleg?: string;
  opties: ProtoOptie[];
}

const proto = (() => {
  const i = HTML.indexOf('const CHECKS = {');
  const j = HTML.indexOf('\nlet checkIdx', i);
  if (i < 0 || j < 0) throw new Error('CHECKS niet gevonden in lichtkamer.html');
  // de prenten (svg) horen bij het paneel: een lege tekst volstaat
  const stub = { svg: () => '', S_LAMP: () => '', S_STRAAL: '', KAARTEN: '' };
  return json<Record<'k' | '4' | '6', ProtoVraag[]>>(runInNewContext(`${HTML.slice(i, j)}\n;CHECKS`, stub));
})();

/** De vraag zoals de app ze heeft, als het prototype ze zou hebben: zonder prent, met label en uitleg alleen als ze er zijn. */
const alsProto = (v: CheckVraag): ProtoVraag => json<ProtoVraag>({ ...v, opties: v.opties.map((o) => ({ ...o })) });
const zonderPrent = (v: ProtoVraag): ProtoVraag => ({ ...v, opties: v.opties.map(({ t, label, juist, fout }) => ({ t, label, juist, fout })) });

describe('CHECKS_K en CHECKS_6 zijn letterlijk de vragen van het prototype', () => {
  it('kleuter: drie vragen met hun keuzes, juiste antwoord en foutpatroon, in dezelfde volgorde', () => {
    expect(CHECKS_K.map((v) => v.id)).toEqual(['kc1', 'kc2', 'kc3']);
    expect(CHECKS_K.map(alsProto)).toEqual(json(proto.k.map(zonderPrent)));
  });

  it('6de leerjaar: drie vragen met hun keuzes, juiste antwoord en foutpatroon, in dezelfde volgorde', () => {
    expect(CHECKS_6.map((v) => v.id)).toEqual(['6c1', '6c2', '6c3']);
    expect(CHECKS_6.map(alsProto)).toEqual(json(proto['6'].map(zonderPrent)));
  });

  it('het prototype heeft per moment precies deze aantallen: 3, 3 en 3', () => {
    expect([proto.k.length, proto['4'].length, proto['6'].length]).toEqual([3, 3, 3]);
  });

  it('de negen id van de drie checks zijn allemaal verschillend', () => {
    const ids = [...CHECKS_4, ...CHECKS_K, ...CHECKS_6].map((v) => v.id);
    expect(new Set(ids).size).toBe(9);
    expect(ids).toEqual(['4c1', '4c2', '4c3', 'kc1', 'kc2', 'kc3', '6c1', '6c2', '6c3']);
  });
});

describe('de vragen volgen de regels van de check', () => {
  const ALLES: [string, readonly CheckVraag[]][] = [
    ['kleuter', CHECKS_K],
    ['6de', CHECKS_6],
  ];

  for (const [naam, lijst] of ALLES) {
    describe(naam, () => {
      it('elke vraag heeft precies één juist antwoord, en een foutpatroon bij elk fout antwoord en bij geen enkel juist antwoord', () => {
        for (const v of lijst) {
          expect(v.opties.filter((o) => o.juist), v.id).toHaveLength(1);
          for (const o of v.opties) expect(!!o.juist !== !!o.fout, `${v.id} ${o.t}`).toBe(true);
        }
      });

      it('elke vraag heeft minstens twee keuzes met een eigen tekst', () => {
        for (const v of lijst) {
          expect(v.opties.length, v.id).toBeGreaterThanOrEqual(2);
          expect(new Set(v.opties.map((o) => o.t)).size, v.id).toBe(v.opties.length);
        }
      });
    });
  }

  it('de juiste antwoorden: kc1 de kaars, kc2 rechts, kc3 met een spiegel; 6c1 doorlaten, 6c2 zwart karton, 6c3 dezelfde zaklamp op 30 cm', () => {
    expect(CHECKS_K.map((v) => v.opties[juisteIndex(v)]!.t)).toEqual(['De kaars', 'Rechts', 'Met een spiegel']);
    expect(CHECKS_6.map((v) => v.opties[juisteIndex(v)]!.t)).toEqual([
      'Het laat licht door (doorlaten)',
      'Zwart karton',
      'Twee gordijnen, dezelfde zaklamp, allebei op 30 cm',
    ]);
  });
});

describe('de vragen horen bij het manifest', () => {
  const MOMENTEN = [
    ['einde-kleuter', CHECKS_K],
    ['einde-6de', CHECKS_6],
  ] as const;

  for (const [naam, lijst] of MOMENTEN) {
    describe(naam, () => {
      const m = lichtkamerMoment(naam)!;
      const bewijzen = new Map(m.manifest.versies[m.manifest.versies.length - 1]!.bewijzen.map((b) => [b.id, b]));

      it('de vragen staan in de volgorde van de check van het moment, elk met een bewijs van de soort check', () => {
        expect(lijst.map((v) => v.id)).toEqual(m.check);
        for (const v of lijst) expect(bewijzen.get(v.id)?.soort, v.id).toBe('check');
      });

      it('het doel van elke vraag is een doel van haar bewijs, in de set van het moment', () => {
        for (const v of lijst) {
          const b = bewijzen.get(v.id)!;
          expect(
            b.doelen.some((d) => d.soort === 'minimumdoel' && d.set === m.set && d.id === v.doel),
            `${v.id}: doel ${v.doel}`,
          ).toBe(true);
        }
      });

      it('elk foutpatroon van een keuze is een foutpatroon van haar bewijs, en elk foutpatroon van het bewijs komt in een keuze voor (letterlijk dezelfde tekst)', () => {
        for (const v of lijst) {
          const b = bewijzen.get(v.id)!;
          const teksten = b.foutpatronen.map((f) => f.tekst);
          const inKeuzes = v.opties.flatMap((o) => (o.fout ? [o.fout] : []));
          for (const t of inKeuzes) expect(teksten, `${v.id}: ${t}`).toContain(t);
          for (const t of teksten) expect(inKeuzes, `${v.id}: ${t}`).toContain(t);
        }
      });
    });
  }
});

describe('kijkCheckNa met de nieuwe vragen', () => {
  const tel = (lijst: readonly CheckVraag[]) => lijst.flatMap((v) => v.opties.map((_, k) => kijkCheckNa(v, k)));

  it('elk antwoord van elke vraag geeft een uitkomst: juist zonder uitleg, fout met het juiste antwoord erbij', () => {
    for (const uitkomst of [...tel(CHECKS_K), ...tel(CHECKS_6)]) {
      if (uitkomst.juist) {
        expect(uitkomst).toMatchObject({ soort: 'ok', titel: 'Juist.', uitleg: null, spreek: 'Juist', fout: null });
      } else {
        expect(uitkomst.soort).toBe('warn');
        expect(uitkomst.titel).toBe('Nog niet.');
        expect(uitkomst.uitleg).toBe(`Het juiste antwoord is ${uitkomst.juisteTekst}.`);
        expect(uitkomst.spreek).toBe(`Nog niet. Het juiste antwoord is ${uitkomst.juisteTekst}`);
        expect(uitkomst.fout).not.toBeNull();
      }
      expect(uitkomst.bewijs).toEqual({ juist: uitkomst.juist, fout: uitkomst.fout, doel: uitkomst.doel, keuze: uitkomst.keuze });
    }
    expect(tel(CHECKS_K)).toHaveLength(8);
    expect(tel(CHECKS_6)).toHaveLength(9);
  });

  it('zonder label staat de tekst van de keuze in het juiste antwoord ("Het juiste antwoord is zonder dubbelpunt")', () => {
    expect(kijkCheckNa(CHECKS_K[0]!, 0).uitleg).toBe('Het juiste antwoord is De kaars.');
    expect(kijkCheckNa(CHECKS_K[1]!, 0).uitleg).toBe('Het juiste antwoord is Rechts.');
    expect(kijkCheckNa(CHECKS_K[2]!, 1).uitleg).toBe('Het juiste antwoord is Met een spiegel.');
    expect(kijkCheckNa(CHECKS_6[0]!, 1).uitleg).toBe('Het juiste antwoord is Het laat licht door (doorlaten).');
    expect(kijkCheckNa(CHECKS_6[1]!, 0).uitleg).toBe('Het juiste antwoord is Zwart karton.');
  });

  it('het foutpatroon in het bewijs is dat van de gekozen keuze', () => {
    expect(kijkCheckNa(CHECKS_K[0]!, 0).bewijs.fout).toBe('verwart glimmen met zelf licht maken');
    expect(kijkCheckNa(CHECKS_K[0]!, 2).bewijs.fout).toBe('verwart glimmen met zelf licht maken');
    expect(kijkCheckNa(CHECKS_K[1]!, 0).bewijs.fout).toBe('schaduw aan de kant van de lamp');
    expect(kijkCheckNa(CHECKS_K[2]!, 2).bewijs.fout).toBe('kiest niet de spiegel om licht terug te kaatsen');
    expect(kijkCheckNa(CHECKS_6[1]!, 0).bewijs.fout).toBe('verwart reflecteren met absorberen');
    expect(kijkCheckNa(CHECKS_6[1]!, 2).bewijs.fout).toBe('verwart doorlaten met absorberen');
    expect(kijkCheckNa(CHECKS_6[2]!, 1).bewijs.fout).toBe('verandert meer dan één ding');
    expect(kijkCheckNa(CHECKS_6[2]!, 2).bewijs.fout).toBe('onderzoekt een andere vraag');
  });

  it('bij een eerder antwoord: "Je eerste antwoord telt"', () => {
    expect(kijkCheckNa(CHECKS_K[1]!, 1, true).titel).toBe('Je eerste antwoord telt: juist.');
    expect(kijkCheckNa(CHECKS_6[0]!, 2, true).titel).toBe('Je eerste antwoord telt: nog niet.');
  });

  it('weigert een keuze die niet bestaat (kc2 heeft maar twee keuzes)', () => {
    expect(() => kijkCheckNa(CHECKS_K[1]!, 2)).toThrow(RangeError);
    expect(() => kijkCheckNa(CHECKS_6[0]!, 3)).toThrow(RangeError);
  });
});
