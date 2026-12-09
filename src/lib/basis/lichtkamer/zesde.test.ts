// Tests van de lichtlogica van het lichtlabo (LM-1): zesde.ts, naast het prototype.
//
// Zoals kleuter.test.ts: letterlijk (gegevens en zinnen uit tools/prototypes/lichtkamer/lichtkamer.html geknipt) en in
// `node:vm` (de rekenregels van het prototype zelf uitgevoerd en over alle invoer vergeleken met de app).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { lichtkamerMoment } from '../bewijs/lichtkamerManifest';
import {
  DOELKAART_6,
  GEDRAG,
  GORDIJNEN,
  JUIST6,
  STOFFEN,
  beschrijfGordijn,
  beschrijfStof,
  bolletjes,
  gordijnMeting,
  grootste,
  niveau,
  type GordijnId,
  type LampSterkte,
  type StofId,
  type Verdeling,
} from './zesde';

const REPO = fileURLToPath(new URL('../../../../', import.meta.url));
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

/** De tekst van `start` tot en met `eind`. */
function knip(start: string, eind: string): string {
  const i = HTML.indexOf(start);
  if (i < 0) throw new Error(`Niet gevonden in lichtkamer.html: ${start}`);
  const j = HTML.indexOf(eind, i + start.length);
  if (j < 0) throw new Error(`Geen einde '${eind}' na '${start}' in lichtkamer.html`);
  return HTML.slice(i, j + eind.length);
}
function vind(re: RegExp): RegExpExecArray {
  const m = re.exec(HTML);
  if (!m) throw new Error(`Niet gevonden in lichtkamer.html: ${String(re)}`);
  return m;
}
/** Gegevens uit de andere context als gewone JSON, zodat vergelijken in deze context zuiver gebeurt. */
const json = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;

const STOF_IDS: StofId[] = ['glas', 'calque', 'wit', 'zwart', 'alu', 'spiegel'];
const GORDIJN_IDS: GordijnId[] = ['vitrage', 'katoen', 'verduister'];

// ─── De doelkaart ────────────────────────────────────────────────────────────

describe('DOELKAART_6', () => {
  const proto = json<{ 6: { code: string; id: string; kind: string; zie: string }[] }>(runInNewContext(`${knip('const DOELEN = {', '\n};')}\n;DOELEN`, {}));

  it('is letterlijk de doelkaart van het prototype: id, code, zin in kindertaal en wat je ziet, in dezelfde volgorde', () => {
    expect(DOELKAART_6).toEqual(proto[6].map(({ id, code, kind, zie }) => ({ id, code, kind, zie })));
    expect(DOELKAART_6.map((d) => d.id)).toEqual(['92833', '92836', '92849']);
  });

  it('de doelen zijn die van het 6de in het manifest', () => {
    expect(DOELKAART_6.map((d) => d.id)).toEqual(lichtkamerMoment('einde-6de')!.doelen.map((d) => d.id));
  });
});

// ─── Stoffen in de lichtstraal ───────────────────────────────────────────────

describe('de stoffen', () => {
  const proto = runInNewContext(`${knip('const STOFFEN = [', '\n];')}\n${knip('const GEDRAG = {', '};')}\n${knip('const JUIST6 = {', '};')}\n;({ STOFFEN, GEDRAG, JUIST6 })`, {});
  const p = json<{ STOFFEN: unknown[]; GEDRAG: Record<string, string>; JUIST6: Record<string, string> }>(proto);

  it('de zes stoffen zijn letterlijk die van het prototype: id, naam, doorlating, terugkaatsing, kleur en dekking, in dezelfde volgorde', () => {
    expect(p.STOFFEN).toHaveLength(6);
    expect(json(STOFFEN)).toStrictEqual(p.STOFFEN);
    expect(STOFFEN.map((s) => s.id)).toEqual(STOF_IDS);
  });

  it('wat elke stof doet (JUIST6) en de vakwoorden (GEDRAG) zijn letterlijk die van het prototype, in dezelfde volgorde', () => {
    expect(json(JUIST6)).toStrictEqual(p.JUIST6);
    expect(Object.keys(JUIST6)).toEqual(Object.keys(p.JUIST6));
    expect(json(GEDRAG)).toStrictEqual(p.GEDRAG);
    // de volgorde van de keuzelijst bij het sorteren, en van de keuzes van de klasvraag, is die van GEDRAG
    expect(Object.keys(GEDRAG)).toEqual(['doorlaten', 'terugkaatsen', 'opslorpen']);
  });

  it('de klasvraag van het prototype zegt hetzelfde: het juiste antwoord is de plaats van JUIST6 in doorlaten, terugkaatsen, opslorpen', () => {
    expect(HTML).toContain("antwoord:(st)=>['doorlaten','terugkaatsen','opslorpen'].indexOf(JUIST6[st.stof.id])");
  });

  it('bolletjes en niveau geven voor elke stof hetzelfde als de functies van het prototype (`node:vm`)', () => {
    const f = runInNewContext(`${knip('function bolletjes(s){', '\n')}\n${knip('function niveau(v){', '\n')}\n;({ bolletjes, niveau })`) as {
      bolletjes: (s: { T: number; R: number }) => Verdeling;
      niveau: (v: number) => string;
    };
    for (const s of STOFFEN) {
      expect(bolletjes(s), s.id).toEqual(json(f.bolletjes(s)));
      expect(niveau(s.T), `${s.id} T`).toBe(f.niveau(s.T));
      expect(niveau(s.R), `${s.id} R`).toBe(f.niveau(s.R));
      expect(niveau(Math.max(0, 1 - s.T - s.R)), `${s.id} rest`).toBe(f.niveau(Math.max(0, 1 - s.T - s.R)));
    }
    // en voor elke combinatie van doorlating en terugkaatsing in stappen van 0,05 die samen niet boven 1 komen
    for (let t = 0; t <= 20; t++)
      for (let r = 0; t + r <= 20; r++) {
        const s = { T: t / 20, R: r / 20 };
        expect(bolletjes(s), `${t}/20 ${r}/20`).toEqual(json(f.bolletjes(s)));
      }
  });

  it('niveau: 0 tot 1 in stappen van 0,01 gelijk aan het prototype, en de grenzen op 0,05, 0,25 en 0,6 zelf (`node:vm`)', () => {
    const f = runInNewContext(`${knip('function niveau(v){', '\n')}\n;niveau`) as (v: number) => string;
    for (let i = 0; i <= 100; i++) expect(niveau(i / 100), `${i / 100}`).toBe(f(i / 100));
    for (const grens of [0.05, 0.25, 0.6]) {
      expect(niveau(grens)).toBe(f(grens));
      expect(niveau(grens + 1e-9)).toBe(f(grens + 1e-9));
    }
    expect([0, 0.05, 0.06, 0.25, 0.26, 0.6, 0.61].map(niveau)).toEqual(['bijna geen', 'bijna geen', 'een beetje', 'een beetje', 'wat', 'wat', 'veel']);
  });

  it('elke stof verdeelt precies 10 bolletjes, en het juiste antwoord is waar de meeste bolletjes zitten', () => {
    const vertaal = { terug: 'terugkaatsen', door: 'doorlaten', blijft: 'opslorpen' } as const;
    for (const s of STOFFEN) {
      const b = bolletjes(s);
      expect(b.terug + b.door + b.blijft, s.id).toBe(10);
      expect(vertaal[grootste(b)], s.id).toBe(JUIST6[s.id]);
    }
    expect(bolletjes(STOFFEN[0]!)).toEqual({ terug: 1, door: 9, blijft: 0 });
    expect(bolletjes(STOFFEN[3]!)).toEqual({ terug: 1, door: 0, blijft: 9 });
  });

  it('grootste geeft voor alle 66 verdelingen van 10 bolletjes hetzelfde als het prototype, ook bij gelijke waarden (`node:vm`)', () => {
    const regel = vind(/const grootste = \(o\)=>[^;]*;/)[0];
    const proto = runInNewContext(`${regel}\n;grootste`) as (o: Verdeling) => string;
    let n = 0;
    for (let terug = 0; terug <= 10; terug++)
      for (let door = 0; terug + door <= 10; door++) {
        const v: Verdeling = { terug, door, blijft: 10 - terug - door };
        expect(grootste(v), JSON.stringify(v)).toBe(proto(v));
        n++;
      }
    expect(n).toBe(66);
    // bij gelijke waarden wint de eerste in de volgorde terug, door, blijft
    expect(grootste({ terug: 5, door: 5, blijft: 0 })).toBe('terug');
    expect(grootste({ terug: 0, door: 5, blijft: 5 })).toBe('door');
    expect(grootste({ terug: 4, door: 3, blijft: 3 })).toBe('terug');
    expect(grootste({ terug: 0, door: 0, blijft: 10 })).toBe('blijft');
  });

  it('beschrijfStof is voor elke stof, gemeten en niet gemeten, de zin van het prototype (`node:vm`)', () => {
    const m = vind(/zeg\(gm \? (`[^`]*`) : (`[^`]*`)\)/);
    const niveauProto = runInNewContext(`${knip('function niveau(v){', '\n')}\n;niveau`);
    for (const s of STOFFEN)
      for (const gm of [true, false]) {
        const verwacht = runInNewContext(`gm ? ${m[1]} : ${m[2]}`, { s, gm, niveau: niveauProto });
        expect(beschrijfStof(s.id, gm), `${s.id} ${gm}`).toBe(verwacht);
      }
  });

  it('beschrijfStof: een vastgezet voorbeeld per soort, en de zaklamp blijft uit tot er gemeten is', () => {
    expect(beschrijfStof('glas', true)).toBe('In de lichtstraal staat glas. Achter de stof komt veel licht. Opzij komt een beetje licht. Geabsorbeerd (opgeslorpt): bijna geen licht.');
    expect(beschrijfStof('zwart', true)).toBe('In de lichtstraal staat zwart karton. Achter de stof komt bijna geen licht. Opzij komt een beetje licht. Geabsorbeerd (opgeslorpt): veel licht.');
    expect(beschrijfStof('calque', false)).toBe('In de houder staat calqueerpapier. De zaklamp is nog uit. Verdeel eerst je 10 lichtbolletjes en druk dan op Meet.');
    for (const s of STOF_IDS) expect(beschrijfStof(s, false)).not.toMatch(/licht komt|Achter de stof/);
    expect(() => beschrijfStof('goud' as StofId, true)).toThrow(RangeError);
  });
});

// ─── Onderzoek: welk gordijn? ────────────────────────────────────────────────

describe('de gordijnen', () => {
  it('de drie staaltjes zijn letterlijk die van het prototype: naam, doorlating, kleur en dekking, in dezelfde volgorde', () => {
    const proto = json<Record<string, unknown>>(runInNewContext(`${vind(/const GORD = \{[^;]*\};/)[0]}\n;GORD`));
    expect(json(GORDIJNEN)).toStrictEqual(proto);
    expect(Object.keys(GORDIJNEN)).toEqual(Object.keys(proto));
    expect(Object.keys(GORDIJNEN)).toEqual(GORDIJN_IDS);
    expect(GORDIJNEN.verduister.naam).toBe('verduisteringsstof');
  });

  it('gordijnMeting is voor elk gordijn, elke afstand van 10 tot 30 cm en beide sterktes gelijk aan st.meet van het prototype (`node:vm`)', () => {
    const body = vind(/st\.meet = \(\) => \{([^}]*)\};/)[1]!;
    const gord = vind(/const GORD = \{[^;]*\};/)[0];
    const proto = runInNewContext(`(function(GORD, st){ ${body} })`) as (g: unknown, st: unknown) => number;
    const GORD = runInNewContext(`${gord}\n;GORD`);
    let n = 0;
    for (const g of GORDIJN_IDS)
      for (let cm = 10; cm <= 30; cm++)
        for (const lamp of ['sterk', 'zwak'] as LampSterkte[]) {
          expect(gordijnMeting(g, cm, lamp), `${g} ${cm} ${lamp}`).toBe(proto(GORD, { gordijn: g, afstand: cm, lamp }));
          n++;
        }
    expect(n).toBe(3 * 21 * 2);
  });

  it('de proef op 30 cm met de sterke lamp: vitrage 70, katoen 32, verduisteringsstof 2 (de standaard)', () => {
    expect(GORDIJN_IDS.map((g) => gordijnMeting(g))).toEqual([70, 32, 2]);
    expect(GORDIJN_IDS.map((g) => gordijnMeting(g, 30, 'sterk'))).toEqual([70, 32, 2]);
  });

  it('dichterbij is meer licht, een zwakke lamp de helft, en verduisteringsstof houdt altijd het meeste tegen', () => {
    expect(gordijnMeting('vitrage', 10)).toBe(630);
    expect(gordijnMeting('vitrage', 30, 'zwak')).toBe(35);
    for (const lamp of ['sterk', 'zwak'] as const)
      for (let cm = 10; cm <= 30; cm++) {
        const m = GORDIJN_IDS.map((g) => gordijnMeting(g, cm, lamp));
        expect(Math.min(...m)).toBe(gordijnMeting('verduister', cm, lamp));
      }
  });

  it('beschrijfGordijn is de zin van het prototype voor elk gordijn en elke instelling (`node:vm`)', () => {
    const sjabloon = vind(/zeg\((`Gordijn: [^`]*`)\)/)[1]!;
    for (const g of GORDIJN_IDS)
      for (const [cm, lamp] of [[30, 'sterk'], [30, 'zwak'], [10, 'sterk'], [20, 'zwak']] as const) {
        const verwacht = runInNewContext(sjabloon, { g: GORDIJNEN[g], st: { lamp, afstand: cm }, v: gordijnMeting(g, cm, lamp) });
        expect(beschrijfGordijn(g, cm, lamp), `${g} ${cm} ${lamp}`).toBe(verwacht);
      }
    expect(beschrijfGordijn('katoen')).toBe('Gordijn: katoen. Zaklamp sterk, op 30 cm. De lichtmeter achter het gordijn wijst 32 aan.');
    expect(beschrijfGordijn('verduister', 30, 'zwak')).toBe('Gordijn: verduisteringsstof. Zaklamp zwak, op 30 cm. De lichtmeter achter het gordijn wijst 1 aan.');
  });
});
