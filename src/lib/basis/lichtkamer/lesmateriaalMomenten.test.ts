// Tests van de spiekkaarten van kleuter en 6de (LM-5): elk id staat in het manifest van het moment, de doelen volgen de
// doelkaart, elk antwoord klopt met de lichtlogica van LM-1, elk leerplandoel van het GO! is officieel gekoppeld, en
// elke kant blijft onder 500 woorden. Zelfde aanpak als lesmateriaal.test.ts (het 4de).
//
// Zoals lichtkamerManifest.test.ts leest dit de bestanden van de app in public/. GEGEVENSRUN=1 slaat dat deel over.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { htmlNaarTekst, type MinimumdoelenSetBestand } from '../../minimumdoelen';
import { lichtkamerMoment, type LichtkamerMoment } from '../bewijs/lichtkamerManifest';
import { laatsteVersie } from '../bewijs/pakket';
import { bronvermeldingLeerplan, type GoBijMinimumdoelBestand, type GoLeerplanBestand } from '../go/types';
import { CHECKS_6, CHECKS_K, juisteIndex, type CheckVraag } from './checks';
import { DOELKAART_K, GROOT_KLEIN, KLEUTER_VOORWERPEN, SPIEGEL, grootKleinHoogteCm, grootKleinStap, spiegelStraal, volgendeHoek } from './kleuter';
import { telWoorden, tekstenVanSpiekkaart, vulSpiekkaart, type LesmateriaalBronnen, type OefeningTitels, type Spiekkaart } from './lesmateriaal';
import { OEFENING_TITEL_6, SPIEKKAART_6 } from './lesmateriaal6de';
import { OEFENING_TITEL_K, SPIEKKAART_K } from './lesmateriaalKleuter';
import { VOORWERPEN } from './schaduw';
import { DOELKAART_6, GORDIJNEN, JUIST6, STOFFEN, bolletjes, gordijnMeting, grootste, type GordijnId } from './zesde';

const REPO = fileURLToPath(new URL('../../../../', import.meta.url));
const GEGEVENSRUN = process.env.GEGEVENSRUN === '1';
const leesJson = <T>(...pad: string[]): T => JSON.parse(readFileSync(join(REPO, ...pad), 'utf8')) as T;
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

interface Geval {
  naam: string;
  kaart: Spiekkaart;
  titels: OefeningTitels;
  moment: LichtkamerMoment;
  doelkaart: readonly { id: string; kind: string; zie: string }[];
  checks: readonly CheckVraag[];
  minuten: number;
  /** Waar elke oefening in het lesverloop gebeurt. */
  plek: Readonly<Record<string, string>>;
  /** De leeftijd die elk gekozen leerplandoel van het GO! moet dekken. */
  leeftijd: readonly string[];
}

const moment = (naam: string): LichtkamerMoment => {
  const m = lichtkamerMoment(naam);
  if (!m) throw new Error(`Het moment ${naam} staat niet in het manifest.`);
  return m;
};

const GEVALLEN: readonly Geval[] = [
  {
    naam: 'einde-kleuter',
    kaart: SPIEKKAART_K,
    titels: OEFENING_TITEL_K,
    moment: moment('einde-kleuter'),
    doelkaart: DOELKAART_K,
    checks: CHECKS_K,
    minuten: 40,
    plek: { 'wie-maakt-licht': 'bord', 'licht-bij-de-beer': 'bord', 'grote-en-kleine-schaduw': 'chromebook' },
    leeftijd: ['5-6'],
  },
  {
    naam: 'einde-6de',
    kaart: SPIEKKAART_6,
    titels: OEFENING_TITEL_6,
    moment: moment('einde-6de'),
    doelkaart: DOELKAART_6,
    checks: CHECKS_6,
    minuten: 50,
    plek: { 'stoffen-in-de-lichtstraal': 'bord', 'onderzoek-gordijn': 'chromebook' },
    leeftijd: ['10-11', '11-12'],
  },
];

const bewijzenVan = (m: LichtkamerMoment) => laatsteVersie(m.manifest).bewijzen;
const foutpatroonTekst = (m: LichtkamerMoment, id: string): string | undefined => {
  for (const b of bewijzenVan(m)) for (const f of b.foutpatronen) if (f.id === id) return f.tekst;
  return undefined;
};

// ─── Samenhang met het manifest en de doelkaart ──────────────────────────────

describe.each(GEVALLEN)('spiekkaart $naam naast het manifest', (g) => {
  const ids = new Set(g.moment.oefeningen.map((o) => o.id));

  it('de titels zijn precies de oefeningen van het moment, letterlijk zoals in het prototype', () => {
    expect(Object.keys(g.titels).sort()).toEqual([...ids].sort());
    for (const t of Object.values(g.titels)) expect(HTML, t).toContain(`titel:'${t}'`);
  });

  it('elke oefening van een fase en van een antwoord bestaat in het moment', () => {
    for (const f of g.kaart.fasen) for (const o of f.oefeningen) expect(ids.has(o), o).toBe(true);
    for (const a of g.kaart.antwoorden) if (a.waar !== 'check') expect(ids.has(a.waar), a.waar).toBe(true);
    for (const r of g.kaart.fouten) expect(r.ookBij).toBeUndefined();
  });

  it('elk bewijs van een antwoord hoort bij die oefening of bij de check; samen dekken ze alle bewijzen', () => {
    const alle = new Set(bewijzenVan(g.moment).map((b) => b.id));
    const gezien: string[] = [];
    for (const a of g.kaart.antwoorden) {
      const verwacht = a.waar === 'check' ? g.moment.check : g.moment.oefeningen.find((o) => o.id === a.waar)?.bewijzen;
      expect([...a.bewijzen].sort(), a.waar).toEqual([...(verwacht ?? [])].sort());
      for (const b of a.bewijzen) expect(alle.has(b), b).toBe(true);
      gezien.push(...a.bewijzen);
    }
    expect(gezien.sort()).toEqual([...alle].sort());
  });

  it('één rij per foutpatroon van het manifest, met precies de bewijzen die het dragen', () => {
    const inManifest = new Set(bewijzenVan(g.moment).flatMap((b) => b.foutpatronen.map((f) => f.id)));
    const rijen = g.kaart.fouten.map((r) => r.foutpatroon);
    expect(new Set(rijen).size).toBe(rijen.length);
    expect([...rijen].sort()).toEqual([...inManifest].sort());
    for (const r of g.kaart.fouten) {
      const dragers = bewijzenVan(g.moment).filter((b) => b.foutpatronen.some((f) => f.id === r.foutpatroon)).map((b) => b.id);
      expect([...r.bewijzen].sort(), r.foutpatroon).toEqual(dragers.sort());
    }
  });

  it('wat het scherm zegt (zieJe) staat letterlijk in het prototype', () => {
    for (const r of g.kaart.fouten) if (r.zieJe) expect(HTML.includes(r.zieJe) || HTML.includes(r.zieJe.replace(/^De spiegel/, '${cap(it.naam)}')), r.zieJe).toBe(true);
  });

  it('de doelen zijn die van het moment en van de doelkaart, in dezelfde volgorde, met de zinnen van de doelkaart', () => {
    expect(g.kaart.doelen.map((d) => [d.set, d.id])).toEqual(g.moment.doelen.map((d) => [d.set, d.id]));
    expect(g.kaart.doelen.map((d) => [d.id, d.kind, d.zie])).toEqual(g.doelkaart.map((d) => [d.id, d.kind, d.zie]));
    for (const d of g.kaart.doelen) {
      expect(HTML, d.id).toContain(`kind:'${d.kind}'`);
      expect(HTML, d.id).toContain(`zie:'${d.zie}'`);
    }
  });

  it(`het lesverloop: ${g.minuten} minuten zonder gaten, elke oefening één keer en op de afgesproken plek`, () => {
    const f = g.kaart.fasen;
    expect(f[0]?.van).toBe(0);
    expect(f[f.length - 1]?.tot).toBe(g.minuten);
    for (let i = 1; i < f.length; i++) expect(f[i]?.van).toBe(f[i - 1]?.tot);
    expect(f.flatMap((x) => x.oefeningen).sort()).toEqual([...ids].sort());
    for (const [o, plek] of Object.entries(g.plek)) expect(f.find((x) => x.oefeningen.some((y) => y === o))?.plek, o).toBe(plek);
    // de check komt na de laatste oefening
    const check = f.findIndex((x) => x.titel.startsWith('Check'));
    expect(check).toBeGreaterThan(f.findIndex((x) => x.oefeningen.length > 0));
  });

  it('de foutpatronen van de check horen bij de keuze die ze verraden', () => {
    const uitCheck = new Set(g.checks.flatMap((v) => v.opties.flatMap((o) => (o.fout ? [o.fout] : []))));
    const checkIds = new Set(g.moment.check);
    for (const r of g.kaart.fouten.filter((x) => x.bewijzen.some((b) => checkIds.has(b)))) {
      expect(uitCheck.has(foutpatroonTekst(g.moment, r.foutpatroon) as string), r.foutpatroon).toBe(true);
    }
  });

  it('het antwoord van de check is de juiste keuze uit checks.ts', () => {
    const regel = g.kaart.antwoorden.find((a) => a.waar === 'check')?.regels.join(' ') ?? '';
    const verwacht = g.checks.map((v, i) => `Vraag ${i + 1}: ${(v.opties[juisteIndex(v)]?.t ?? '').toLowerCase()}`);
    // de juiste keuze, zonder het stuk tussen haakjes ('Het laat licht door (doorlaten)')
    for (const v of verwacht) expect(regel.toLowerCase(), v).toContain(v.toLowerCase().replace(/ \(.*\)$/, ''));
  });
});

// ─── De antwoorden, nagerekend met de lichtlogica ────────────────────────────

const antwoord = (k: Spiekkaart, waar: string) => k.antwoorden.find((a) => a.waar === waar)?.regels.join(' ') ?? '';
const TELWOORD = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];

/** Het aantal tikken van een hoek naar een andere, met volgendeHoek (0 wordt overgeslagen). */
function tikken(van: number, naar: number): number {
  const d = naar > van ? 15 : -15;
  let h: number | null = van;
  let n = 0;
  while (h !== naar) {
    h = volgendeHoek(h, d);
    if (h === null) throw new Error(`Van ${van} geraak je niet op ${naar}.`);
    n++;
  }
  return n;
}

describe('kleuter: de antwoorden kloppen met kleuter.ts', () => {
  it("'Wie maakt licht?': de lamp, de kaars en de zaklamp; de spiegel en de glimmende bal niet", () => {
    const t = antwoord(SPIEKKAART_K, 'wie-maakt-licht');
    const bronnen = KLEUTER_VOORWERPEN.filter((v) => v.bron).map((v) => v.naam);
    const geen = KLEUTER_VOORWERPEN.filter((v) => !v.bron).map((v) => v.naam);
    expect(t).toContain(`Licht maken: ${bronnen.slice(0, -1).join(', ')} en ${bronnen[bronnen.length - 1]}.`);
    expect(t).toContain(`${geen[0][0].toUpperCase()}${geen[0].slice(1)} en ${geen[1]} maken zelf geen licht.`);
  });

  it("'Breng licht bij de beer': alleen −45 graden raakt de eerste beer, alleen −15 de tweede; vier keer rechts, dan twee keer links", () => {
    const hoeken: number[] = [];
    for (let h = -SPIEGEL.maxHoek; h <= SPIEGEL.maxHoek; h += SPIEGEL.stap) if (h !== 0) hoeken.push(h);
    const raak0 = hoeken.filter((h) => spiegelStraal(h, 0).raak);
    const raak1 = hoeken.filter((h) => spiegelStraal(h, 1).raak);
    expect(raak0).toEqual([-45]);
    expect(raak1).toEqual([-15]);
    // rechts is -15 (Draai rechts in het prototype); de spiegel blijft staan bij de verhuis
    const eerst = tikken(SPIEGEL.beginHoek, raak0[0] as number);
    const dan = tikken(raak0[0] as number, raak1[0] as number);
    expect([eerst, dan]).toEqual([4, 2]);
    const t = antwoord(SPIEKKAART_K, 'licht-bij-de-beer');
    expect(t).toContain(`Eerste beer: ${TELWOORD[eerst]} keer Draai rechts. Na de verhuis: ${TELWOORD[dan]} keer Draai links.`);
    expect(HTML).toContain("'Draai rechts'");
    expect(HTML).toContain("'Draai links'");
  });

  it("'Grote en kleine schaduw': zo'n vijf keer Dichterbij voor groot, vijf à zes keer Verder weg voor klein, bij elk voorwerp", () => {
    const groot = new Set<number>();
    const klein = new Set<number>();
    for (const v of VOORWERPEN) {
      let z: number = GROOT_KLEIN.beginZ;
      let n = 0;
      while (grootKleinHoogteCm(z, v) <= GROOT_KLEIN.grootBoven) {
        z = grootKleinStap(z, 'dichter');
        if (++n > 20) throw new Error('nooit groot');
      }
      let m = 0;
      while (grootKleinHoogteCm(z, v) >= GROOT_KLEIN.kleinOnder) {
        z = grootKleinStap(z, 'verder');
        if (++m > 20) throw new Error('nooit klein');
      }
      groot.add(n);
      klein.add(m);
    }
    expect([...groot]).toEqual([5]);
    expect([...klein].sort()).toEqual([5, 6]);
    const t = antwoord(SPIEKKAART_K, 'grote-en-kleine-schaduw');
    expect(t).toContain("zo'n vijf keer Dichterbij");
    expect(t).toContain('vijf à zes keer Verder weg');
    expect(t).toContain('Hoe dichter de lamp, hoe groter de schaduw.');
  });

  it('de check: de kaars, rechts, met een spiegel', () => {
    expect(CHECKS_K.map((v) => v.opties[juisteIndex(v)]?.t)).toEqual(['De kaars', 'Rechts', 'Met een spiegel']);
    expect(antwoord(SPIEKKAART_K, 'check')).toBe('Vraag 1: de kaars. Vraag 2: rechts. Vraag 3: met een spiegel.');
  });
});

describe('6de: de antwoorden kloppen met zesde.ts', () => {
  it("'Stoffen in de lichtstraal': de sortering volgt JUIST6", () => {
    const groep = (g: string) => STOFFEN.filter((s) => JUIST6[s.id] === g).map((s) => s.naam).join(', ');
    expect(antwoord(SPIEKKAART_6, 'stoffen-in-de-lichtstraal')).toContain(
      `Doorlaten: ${groep('doorlaten')}. Reflecteren: ${groep('terugkaatsen')}. Absorberen: ${groep('opslorpen')}.`,
    );
  });

  it('de bolletjes per stof zijn die van bolletjes(), en het grootste bakje is het gedrag van JUIST6', () => {
    const lijst = STOFFEN.map((s) => {
      const b = bolletjes(s);
      return `${s.naam} ${b.terug}-${b.door}-${b.blijft}`;
    }).join(', ');
    expect(antwoord(SPIEKKAART_6, 'stoffen-in-de-lichtstraal')).toContain(`(B terug, A door, rest opgeslorpt): ${lijst}.`);
    const naarGedrag = { terug: 'terugkaatsen', door: 'doorlaten', blijft: 'opslorpen' } as const;
    for (const s of STOFFEN) expect(naarGedrag[grootste(bolletjes(s))], s.id).toBe(JUIST6[s.id]);
  });

  it("'Onderzoek: welk gordijn': de metingen op 30 cm met de sterke zaklamp, en verduisteringsstof houdt het meeste licht tegen", () => {
    const ids = Object.keys(GORDIJNEN) as GordijnId[];
    const t = antwoord(SPIEKKAART_6, 'onderzoek-gordijn');
    expect(t).toContain(`Meter M, twee keer hetzelfde: ${ids.map((g) => `${GORDIJNEN[g].naam} ${gordijnMeting(g)}`).join(', ')}.`);
    const laagste = [...ids].sort((a, b) => gordijnMeting(a) - gordijnMeting(b))[0] as GordijnId;
    expect(laagste).toBe('verduister');
    expect(t).toContain(`Conclusie: ${GORDIJNEN[laagste].naam} houdt het meeste licht tegen.`);
    // het plan zoals het prototype het nakijkt: de stof veranderen, afstand en zaklamp gelijk, de stof niet gelijk
    expect(HTML).toContain("const gelijkOk = p.gelijk.has('afstand') && p.gelijk.has('lamp') && !p.gelijk.has('stof');");
    expect(t).toContain('Plan: verander alleen de stof. Vink aan: de afstand (30 cm) en dezelfde zaklamp, even sterk.');
  });

  it('de check: doorlaten, zwart karton, de eerlijke proef van Lotte', () => {
    expect(CHECKS_6.map((v) => v.opties[juisteIndex(v)]?.t)).toEqual([
      'Het laat licht door (doorlaten)',
      'Zwart karton',
      'Twee gordijnen, dezelfde zaklamp, allebei op 30 cm',
    ]);
  });
});

// ─── Letterlijke teksten uit de gegevens ─────────────────────────────────────

describe.skipIf(GEGEVENSRUN)('de teksten komen letterlijk uit public/ en elke kant blijft kort', () => {
  const bij = GEGEVENSRUN ? undefined : leesJson<GoBijMinimumdoelBestand>('public', 'basis', 'go', 'bij-minimumdoel', '3.json');
  const wt = GEGEVENSRUN ? undefined : leesJson<GoLeerplanBestand>('public', 'basis', 'go', 'leerplan', 'WT.json');
  const bijDoel = (id: string) => new Map(Object.entries(bij?.doelen ?? {})).get(id) ?? [];

  const bronnenVoor = (g: Geval): LesmateriaalBronnen => {
    const set = GEGEVENSRUN ? undefined : leesJson<MinimumdoelenSetBestand>('public', 'leerplannen', 'minimumdoelen', `${g.moment.set}.json`);
    return {
      minimumdoel(s, id) {
        if (s !== set?.set.id) return undefined;
        const d = set.doelen.find((x) => String(x.id) === id);
        return d ? { code: d.code, tekst: htmlNaarTekst(d.tekst) } : undefined;
      },
      goBijMinimumdoel(id, code) {
        const l = bijDoel(id).find((x) => x.code === code && x.status === 'officieel');
        return l ? { tekst: l.tekst, leeftijden: l.leeftijden } : undefined;
      },
      foutpatroon: (id) => foutpatroonTekst(g.moment, id),
    };
  };

  describe.each(GEVALLEN)('$naam', (g) => {
    const bronnen = bronnenVoor(g);

    it('vulSpiekkaart vindt alles, zonder fouten, met de codes van de doelkaart', () => {
      const { kaart, fouten } = vulSpiekkaart(g.kaart, bronnen);
      expect(fouten).toEqual([]);
      const codes = new Map(g.doelkaart.map((d) => [d.id, (d as { code?: string }).code]));
      for (const d of kaart?.doelen ?? []) expect(d.code, d.id).toBe(codes.get(d.id));
    });

    it('elk leerplandoel van het GO! is officieel aan zijn minimumdoel gekoppeld, met dezelfde tekst als in het leerplan, en voor deze leeftijd', () => {
      const perCode = new Map((wt?.doelen ?? []).map((d) => [d.code, d]));
      for (const d of g.kaart.doelen) {
        expect(d.go.length, d.id).toBeGreaterThan(0);
        for (const go of d.go) {
          const gb = bronnen.goBijMinimumdoel(d.id, go.code);
          expect(gb, `${go.code} bij ${d.id}`).toBeDefined();
          const lp = perCode.get(go.code);
          expect(lp?.tekst, go.code).toBe(gb?.tekst);
          expect(lp?.minimumdoelen.refs.some((r) => r.set === d.set && r.id === d.id && r.status === 'officieel'), go.code).toBe(true);
          expect(gb?.leeftijden.some((l) => g.leeftijd.includes(l)), `${go.code}: ${gb?.leeftijden.join(', ')}`).toBe(true);
        }
      }
      expect(bronvermeldingLeerplan(g.kaart.goTerInfo.goVak)).toContain('doelenset wetenschap en techniek');
    });

    it('de spiekkaart past op één blad A4, recto-verso: hoogstens 500 woorden per kant, met de doelteksten erbij', () => {
      const { kaart } = vulSpiekkaart(g.kaart, bronnen);
      const teksten = [...tekstenVanSpiekkaart(kaart as NonNullable<typeof kaart>, g.titels), bronvermeldingLeerplan(g.kaart.goTerInfo.goVak)];
      // de titels van de oefeningen komen uit `titels`, niet uit de id's
      for (const t of Object.values(g.titels)) expect(teksten).toContain(t);
      const keer = teksten.indexOf('Als het misloopt bij een kind');
      expect(keer).toBeGreaterThan(0);
      const voor = telWoorden(teksten.slice(0, keer));
      const achter = telWoorden(teksten.slice(keer));
      expect(voor, 'voorkant').toBeLessThanOrEqual(500);
      expect(achter, 'achterkant').toBeLessThanOrEqual(500);
      expect(voor + achter).toBeGreaterThan(300);
    });
  });

  it('wat de kaart van de kleuters over het GO! zegt, klopt: aan 92730 geen doel over de spiegel', () => {
    expect(bijDoel('92730').filter((x) => /spiegel|reflect|weerkaats/i.test(x.tekst))).toEqual([]);
    expect(SPIEKKAART_K.goTerInfo.zin).toContain('Aan 92730 koppelt het GO! geen doel over de spiegel.');
  });

  it('wat de kaart van het 6de over het GO! zegt, klopt: aan 92833 alleen doelen over reflecteren', () => {
    const l = bijDoel('92833');
    expect(l.length).toBeGreaterThan(0);
    for (const x of l) expect(x.tekst, x.code).toMatch(/reflect/i);
    expect(l.filter((x) => /doorla|absorb|opslorp/i.test(x.tekst))).toEqual([]);
    expect(SPIEKKAART_6.goTerInfo.zin).toContain('Aan 92833 koppelt het GO! alleen doelen over reflecteren, niet over doorlaten of absorberen.');
  });
});

// ─── Taal, privacy en plan B ─────────────────────────────────────────────────

function alleTekst(x: unknown): string[] {
  if (typeof x === 'string') return [x];
  if (Array.isArray(x)) return x.flatMap(alleTekst);
  if (x && typeof x === 'object') return Object.values(x).flatMap(alleTekst);
  return [];
}

describe.each(GEVALLEN)('taal en plan B: $naam', (g) => {
  const tekst = alleTekst([g.kaart, g.titels]).join('\n');

  it('geen emoji en geen "widget"', () => {
    expect(/\p{Extended_Pictographic}/u.test(tekst)).toBe(false);
    expect(/widget/i.test(tekst)).toBe(false);
  });

  it('geen namen en niets bewaard; naam alleen in "geen naam"', () => {
    expect(g.kaart.ondertitel).toContain('Geen namen, niets bewaard.');
    const voorNaam = [...tekst.matchAll(/(\S+)\s+(?:naam|namen)\b/gi)].map((m) => (m[1] ?? '').toLowerCase());
    expect(voorNaam.length).toBeGreaterThan(0);
    for (const w of voorNaam) expect(w).toBe('geen');
  });

  it('plan B heeft de storingen van het ontwerp, aangepast aan het moment', () => {
    const storingen = g.kaart.planB.map((p) => p.storing);
    for (const s of ['De kijkdoos laadt niet', 'Tik om de kijkdoos opnieuw te laden', 'Het netwerk valt weg', 'Een kind zit vast', 'Je komt tijd tekort']) expect(storingen).toContain(s);
  });
});

describe('punten van de nakijker (LM-5)', () => {
  const rij = (k: Spiekkaart, id: string) => k.fouten.find((r) => r.foutpatroon === id);

  it('kleuter: de kring-knop staat bij de hoek, met de tekst van de knop uit het prototype', () => {
    const knop = 'Het kind zei het met licht, spiegel, terugkaatsen';
    expect(HTML).toContain(`'${knop}'`);
    const hoek = SPIEKKAART_K.fasen.find((f) => f.oefeningen.includes('grote-en-kleine-schaduw'));
    expect(hoek?.doe.join(' ')).toContain(`Tik op ${knop}.`);
    expect(hoek?.doe.join(' ')).toContain('Weer gelukt!');
    expect(HTML).toContain("'Weer gelukt!'");
  });

  it('kleuter: geen zin die zegt dat een bal of een boek geen licht terugkaatst', () => {
    const r = rij(SPIEKKAART_K, 'geen-spiegel');
    expect(r?.zeg).not.toMatch(/lukt dat niet/);
    expect(r?.zeg).toContain('alle kanten op');
    expect(rij(SPIEKKAART_K, 'schaduw-kant-lamp')?.zeg).toContain('aan de andere kant dan de lamp');
    expect(SPIEKKAART_K.planB.find((p) => p.storing === 'Het toestel leest niet voor')?.doe).toContain('Tik eerst één keer op het scherm.');
  });

  it('6de: de zin op de Chromebook verraadt het plan niet', () => {
    const f = SPIEKKAART_6.fasen.find((x) => x.oefeningen.includes('onderzoek-gordijn'));
    expect(f?.zeg).toBe('Wat wil je weten? Wat verander je, en wat hou je gelijk?');
    expect(f?.zeg).not.toMatch(/stof/);
  });

  it('6de: opslorpen wordt met meter A én meter B getoond, en glas niet met erdoor kijken', () => {
    const r = rij(SPIEKKAART_6, 'doorlaten-absorberen');
    expect(r?.doe).toContain('meter A én meter B');
    expect(r?.zeg).not.toMatch(/donker/);
    // zwart karton: bijna niets door en bijna niets terug, volgens bolletjes()
    const zwart = STOFFEN.find((s) => s.id === 'zwart');
    expect(zwart && bolletjes(zwart)).toEqual({ terug: 1, door: 0, blijft: 9 });
    expect(rij(SPIEKKAART_6, 'glas-reflecteert')?.zeg).not.toMatch(/raam|zie je door/);
  });

  it('6de: het antwoord op de nabesprekingsvraag komt uit gordijnMeting', () => {
    expect(HTML).toContain('Vraag in de nabespreking: wat zou er gebeuren als je bij het tweede gordijn de zaklamp dichterbij zet?');
    const t = antwoord(SPIEKKAART_6, 'onderzoek-gordijn');
    expect(gordijnMeting('katoen', 10)).toBeGreaterThan(gordijnMeting('katoen'));
    expect(t).toContain(`katoen op 10 cm: ${gordijnMeting('katoen', 10)} in plaats van ${gordijnMeting('katoen')}`);
    expect(t).toContain('geen eerlijke proef');
    // wit karton verstrooit (wijd), net als in de kijkdoos
    expect(STOFFEN.find((s) => s.id === 'wit')?.wijd).toBe(true);
    expect(antwoord(SPIEKKAART_6, 'stoffen-in-de-lichtstraal')).toContain('Wit karton kaatst ook terug, maar alle kanten op.');
  });
});

describe('wat elk moment eigen heeft', () => {
  it('kleuter: de hoek wist alles met Opnieuw (ander kind), en voorlezen kan ook door de leerkracht', () => {
    const tekst = alleTekst(SPIEKKAART_K).join('\n');
    expect(tekst).toContain('Opnieuw (ander kind)');
    expect(HTML).toContain('Opnieuw (ander kind)');
    expect(SPIEKKAART_K.planB.map((p) => p.storing)).toContain('Het toestel leest niet voor');
    // het echte materiaal van het prototype
    for (const w of ['zaklamp', 'spiegel', 'knuffelbeer', 'boompje']) expect(SPIEKKAART_K.materiaal.toLowerCase(), w).toContain(w);
    // kleuters lezen en typen niet: de kaart vraagt nergens om te typen of te lezen
    expect(/\btyp/i.test(tekst)).toBe(false);
  });

  it('6de: de klasvraag op het bord met 1, 2 of 3, het materiaal van het prototype, en een Chromebook die uitvalt', () => {
    const bord = SPIEKKAART_6.fasen.find((f) => f.plek === 'bord');
    expect(bord?.doe.join(' ')).toContain('1, 2 of 3');
    expect(SPIEKKAART_6.planB.map((p) => p.storing)).toContain('Een Chromebook valt uit');
    expect(HTML).toContain(`'${SPIEKKAART_6.materiaal}'`);
    // de vijf fasen van de onderzoekscyclus, in de woorden van de doelkaart
    expect(SPIEKKAART_6.fasen.some((f) => f.doe.includes('Vijf stappen: verkennen, opzetten, uitvoeren, concluderen, presenteren.'))).toBe(true);
    expect(DOELKAART_6.find((d) => d.id === '92836')?.kind).toContain('verkennen, opzetten, uitvoeren, concluderen, presenteren');
  });
});
