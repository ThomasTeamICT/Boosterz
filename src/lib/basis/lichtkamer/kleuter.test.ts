// Tests van de lichtlogica van het poppenhuis (LM-1): kleuter.ts, naast het prototype.
//
// Drie soorten vergelijking, zoals LK-1 ze deed (docs/basisonderwijs/LICHTKAMER-MOMENTEN.md, 'Hoe een test met het prototype vergelijkt'):
// 1. letterlijk: gegevens en zinnen worden uit tools/prototypes/lichtkamer/lichtkamer.html geknipt en vergeleken;
// 2. in `node:vm`: de rekenregels van het prototype zelf worden uitgevoerd en vergeleken met de app;
// 3. vastgezet: de tabel van 20 standen van de spiegel, afgelezen uit het draaiende prototype met
//    tools/prototypes/lichtkamer/vergelijk-momenten.mjs (dat dezelfde tabel nog eens meet en vergelijkt).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import {
  BRONNEN_BEGIN,
  DOELKAART_K,
  GROOT_KLEIN,
  KLEUTER_VOORWERPEN,
  SPIEGEL,
  beschrijfBronnen,
  beschrijfSpiegel,
  grootKleinHoogteCm,
  grootKleinStap,
  spiegelStraal,
  volgendeHoek,
} from './kleuter';
import { lichtkamerMoment } from '../bewijs/lichtkamerManifest';
import { VOORWERPEN } from './schaduw';

const REPO = fileURLToPath(new URL('../../../../', import.meta.url));
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

/** De tekst van `start` tot en met `eind` (of tot vóór `eind` als `metEind` onwaar is). */
function knip(start: string, eind: string, metEind = true): string {
  const i = HTML.indexOf(start);
  if (i < 0) throw new Error(`Niet gevonden in lichtkamer.html: ${start}`);
  const j = HTML.indexOf(eind, i + start.length);
  if (j < 0) throw new Error(`Geen einde '${eind}' na '${start}' in lichtkamer.html`);
  return HTML.slice(i, metEind ? j + eind.length : j);
}
/** Een reguliere uitdrukking die precies één keer moet passen. */
function vind(re: RegExp, tekst = HTML): RegExpExecArray {
  const m = re.exec(tekst);
  if (!m) throw new Error(`Niet gevonden in lichtkamer.html: ${String(re)}`);
  return m;
}
/** Gegevens uit de andere context als gewone JSON, zodat vergelijken in deze context zuiver gebeurt. */
const json = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
const getal = (t: string): number => Number(t.trim());

/** Het deel van lichtkamer.html dat bij de kleuteroefeningen hoort. */
const BRON_OEFENING = knip("TAKEN.k.push({\n  titel:'Wie maakt licht?'", "TAKEN.k.push({\n  titel:'Breng licht bij de beer'", false);
const SPIEGEL_OEFENING = knip("TAKEN.k.push({\n  titel:'Breng licht bij de beer'", "TAKEN.k.push({\n  titel:'Grote en kleine schaduw'", false);
const GROOT_KLEIN_OEFENING = knip("TAKEN.k.push({\n  titel:'Grote en kleine schaduw'", '// ── 4de leerjaar ──', false);

// ─── 1. De doelkaart ─────────────────────────────────────────────────────────

describe('DOELKAART_K', () => {
  const proto = json<{ k: { code: string; id: string; tekst: string; kind: string; zie: string }[] }>(runInNewContext(`${knip('const DOELEN = {', '\n};')}\n;DOELEN`, {}));

  it('is letterlijk de doelkaart van het prototype: id, code, zin in kindertaal en wat je ziet, in dezelfde volgorde', () => {
    expect(DOELKAART_K).toEqual(proto.k.map(({ id, code, kind, zie }) => ({ id, code, kind, zie })));
    expect(DOELKAART_K.map((d) => d.id)).toEqual(['92730', '92729', '92734', '92735']);
  });

  it('de doelen zijn die van het kleutermoment in het manifest', () => {
    expect(DOELKAART_K.map((d) => d.id)).toEqual(lichtkamerMoment('einde-kleuter')!.doelen.map((d) => d.id));
  });
});

// ─── 2. Wie maakt licht? ─────────────────────────────────────────────────────

describe('wie maakt licht?', () => {
  it('de vijf voorwerpen: id, naam, of ze een lichtbron zijn en hun plaats, letterlijk uit het prototype', () => {
    const uit = [...BRON_OEFENING.matchAll(/\{id:'(\w+)', naam:'([^']+)', bron:(true|false), x:(-?[\d.]+),/g)].map((m) => ({ id: m[1], naam: m[2], bron: m[3] === 'true', x: getal(m[4]!) }));
    expect(uit).toHaveLength(5);
    expect(KLEUTER_VOORWERPEN).toEqual(uit);
    expect(KLEUTER_VOORWERPEN.filter((v) => v.bron).map((v) => v.id)).toEqual(['lamp', 'kaars', 'zaklamp']);
  });

  it('de voorwerpen staan van links naar rechts', () => {
    const xs = KLEUTER_VOORWERPEN.map((v) => v.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it('de beginzin (kijkdoos en stem) is letterlijk die van het prototype', () => {
    expect(BRON_OEFENING).toContain(`zeg('${BRONNEN_BEGIN}')`);
    // de stem zegt bij het openen van de oefening de opdracht: de laatste zin van de beginzin
    expect(BRON_OEFENING).toContain("zeg:'Het is donker. Tik op de dingen die licht maken.'");
    expect(BRONNEN_BEGIN.endsWith('Tik op de dingen die licht maken.')).toBe(true);
  });

  it("de zin na elke tik is de sjabloontekst van het prototype, voor 0 tot 3 lichtbronnen (`node:vm`)", () => {
    const sjabloon = vind(/zeg\((`Er branden[^`]*`)\)/, BRON_OEFENING)[1]!;
    for (let aantal = 0; aantal <= 3; aantal++) {
      expect(beschrijfBronnen(aantal)).toBe(runInNewContext(sjabloon, { aantal }));
    }
    expect(beschrijfBronnen(2)).toBe('Er branden 2 van de 3 lichtbronnen.');
  });
});

// ─── 3. Breng licht bij de beer ──────────────────────────────────────────────

describe('SPIEGEL: de opstelling staat letterlijk in het prototype', () => {
  const [lampX, lampY, lampZ, spX, spY, spZ] = vind(/const lampPos = new THREE\.Vector3\(([^)]*)\), spPos = new THREE\.Vector3\(([^)]*)\);/, SPIEGEL_OEFENING)
    .slice(1)
    .flatMap((t) => t!.split(',').map(getal));

  it('de lamp en de spiegel', () => {
    expect(SPIEGEL.lamp).toEqual({ x: lampX, y: lampY, z: lampZ });
    expect(SPIEGEL.spiegel).toEqual({ x: spX, y: spY, z: spZ });
  });

  it('de twee plaatsen van de beer', () => {
    const uit = [...vind(/const BEREN = \[([^\]]*)\];/, SPIEGEL_OEFENING)[1]!.matchAll(/\{x:(-?[\d.]+),z:(-?[\d.]+)\}/g)].map((m) => ({ x: getal(m[1]!), z: getal(m[2]!) }));
    expect(SPIEGEL.beren).toEqual(uit);
    expect(uit).toHaveLength(2);
  });

  it('de kast en wat de straal ervan raakt: de delen liggen binnen de doos van de kast', () => {
    const k = SPIEGEL.kast;
    const delen = SPIEGEL.hindernissen.slice(0, 6);
    for (const d of delen) {
      expect(d.xmin).toBeGreaterThanOrEqual(k.xmin);
      expect(d.xmax).toBeLessThanOrEqual(k.xmax);
      expect(d.zmin).toBeGreaterThanOrEqual(k.zmin);
      expect(d.zmax).toBeLessThanOrEqual(k.zmax);
    }
    // het bed staat ver van de kast
    expect(SPIEGEL.hindernissen[6]!.zmin).toBeGreaterThan(k.zmax);
  });

  it('de kast: een doos van 0,9 x 0,9 x 0,7 op (-0,7 ; 0 ; 1,2)', () => {
    const [bx, by, bz] = vind(/new THREE\.BoxGeometry\(([^)]*)\), mat\(0x55607a\)\); m\.position\.y=\.45/, SPIEGEL_OEFENING)[1]!.split(',').map(getal);
    const [px, , pz] = vind(/kast\.position\.set\(([^)]*)\)/, SPIEGEL_OEFENING)[1]!.split(',').map(getal);
    expect(by).toBe(0.9); // hoger dan de straal (0,35): bekeken van boven telt alleen de rechthoek
    expect(SPIEGEL.kast.xmin).toBeCloseTo(px! - bx! / 2, 12);
    expect(SPIEGEL.kast.xmax).toBeCloseTo(px! + bx! / 2, 12);
    expect(SPIEGEL.kast.zmin).toBeCloseTo(pz! - bz! / 2, 12);
    expect(SPIEGEL.kast.zmax).toBeCloseTo(pz! + bz! / 2, 12);
    expect(SPIEGEL.kast.xmin).toBeLessThan(SPIEGEL.spiegel.x);
  });

  it('de vloer van het poppenhuis en de grootste lengte van de straal', () => {
    const v = SPIEGEL.vloer;
    expect(SPIEGEL_OEFENING).toContain(`rd.x>1e-6 ? (${v.xmax}-m.x)/rd.x : (rd.x<-1e-6 ? (${v.xmin}-m.x)/rd.x : 99)`);
    expect(SPIEGEL_OEFENING).toContain(`rd.z>1e-6 ? (${v.zmax}-m.z)/rd.z : (rd.z<-1e-6 ? (${String(v.zmin).replace('0.', '.')}-m.z)/rd.z : 99)`);
    expect(SPIEGEL_OEFENING).toContain(`Math.min(${SPIEGEL.maxLengte}, tx, tz)`);
  });

  it('wanneer de beer geraakt is: minder dan 0,3 ernaast, en de weg eindigt niet meer dan 0,25 vóór de beer; ray.near is 0,08', () => {
    expect(SPIEGEL_OEFENING).toContain(`const raak = t>0 && dist < ${String(SPIEGEL.raakAfstand).replace('0.', '.')} && vrij >= t-${String(SPIEGEL.marge).replace('0.', '.')};`);
    expect(SPIEGEL_OEFENING).toContain(`ray.near=${String(SPIEGEL.nabij).replace('0.', '.')}`);
  });

  it('de oefening begint op 30 graden, draait per 15 graden en blijft tussen -75 en 75', () => {
    expect(SPIEGEL_OEFENING).toContain(`const st = {beta:${SPIEGEL.beginHoek}, ronde:0, pogingen:0};`);
    expect(SPIEGEL_OEFENING).toContain(`draai(${SPIEGEL.stap})`);
    expect(SPIEGEL_OEFENING).toContain(`draai(-${SPIEGEL.stap})`);
    expect(SPIEGEL_OEFENING).toContain(`if(nb>${SPIEGEL.maxHoek}||nb<-${SPIEGEL.maxHoek}) return;`);
  });
});

describe('volgendeHoek', () => {
  // de regels van het prototype zelf: `let nb = st.beta + d; if(nb===0) nb += d; if(nb>75||nb<-75) return;`
  const regels = vind(/let nb = st\.beta \+ d; if\(nb===0\) nb \+= d; if\(nb>75\|\|nb<-75\) return;/, SPIEGEL_OEFENING)[0];
  const proto = runInNewContext(`(function(beta, d){ ${regels.replace('st.beta', 'beta').replace('return;', 'return null;')} return nb; })`) as (beta: number, d: number) => number | null;
  const STANDEN = [-75, -60, -45, -30, -15, 15, 30, 45, 60, 75];

  it('geeft in elke stand en voor beide richtingen hetzelfde als het prototype (`node:vm`)', () => {
    for (const hoek of STANDEN) for (const d of [15, -15] as const) expect(volgendeHoek(hoek, d), `${hoek} ${d}`).toBe(proto(hoek, d));
  });

  it('slaat 0 over en stopt bij ±75', () => {
    expect(volgendeHoek(15, -15)).toBe(-15);
    expect(volgendeHoek(-15, 15)).toBe(15);
    expect(volgendeHoek(75, 15)).toBeNull();
    expect(volgendeHoek(-75, -15)).toBeNull();
    expect(volgendeHoek(30, 15)).toBe(45);
    expect(volgendeHoek(30, -15)).toBe(15);
  });

  it('elke stand is bereikbaar vanaf de beginstand', () => {
    const gezien = new Set([SPIEGEL.beginHoek as number]);
    for (const d of [15, -15] as const) for (let h: number | null = SPIEGEL.beginHoek; h !== null; h = volgendeHoek(h, d)) gezien.add(h);
    expect([...gezien].sort((a, b) => a - b)).toEqual(STANDEN);
  });
});

describe('spiegelStraal: de richting is die van het prototype (`node:vm`)', () => {
  // de regels van het prototype van `const br` tot en met `const dist`, met de beer en de spiegel als invoer
  const regels = knip('const br = st.beta*Math.PI/180;', 'const dist = Math.abs(vx*r.z - vz*r.x);');
  const proto = runInNewContext(
    `(function(beta, b, m){ const st = {beta}; ${regels} return {r, t, dist}; })`,
  ) as (beta: number, b: { x: number; z: number }, m: { x: number; z: number }) => { r: { x: number; z: number }; t: number; dist: number };
  const HOEKEN = [-75, -60, -45, -30, -15, 15, 30, 45, 60, 75];

  it('de teruggekaatste richting is voor elke stand bit voor bit gelijk', () => {
    for (const ronde of [0, 1] as const)
      for (const hoek of HOEKEN) {
        const p = proto(hoek, SPIEGEL.beren[ronde], SPIEGEL.spiegel);
        const a = spiegelStraal(hoek, ronde);
        expect(a.richting.x, `${ronde} ${hoek} x`).toBe(p.r.x);
        expect(a.richting.z, `${ronde} ${hoek} z`).toBe(p.r.z);
      }
  });

  it('zonder kast en rand zou de straal precies in de standen raken waar het prototype ze raakt: de kast blokkeert de beer nooit', () => {
    for (const ronde of [0, 1] as const)
      for (const hoek of HOEKEN) {
        const p = proto(hoek, SPIEGEL.beren[ronde], SPIEGEL.spiegel);
        expect(spiegelStraal(hoek, ronde).raak, `${ronde} ${hoek}`).toBe(p.t > 0 && p.dist < 0.3);
      }
  });

  it('de straal is een eenheidsvector', () => {
    for (const hoek of HOEKEN) {
      const { richting: r } = spiegelStraal(hoek, 0);
      expect(Math.hypot(r.x, r.z)).toBeCloseTo(1, 12);
    }
  });

  it('weigert een ronde die niet bestaat', () => {
    expect(() => spiegelStraal(30, 2 as 0)).toThrow(RangeError);
  });

  it('de kast houdt een straal tegen die erop valt, en een straal die niets raakt loopt door tot de rand', () => {
    const k = spiegelStraal(-60, 0).eind;
    expect(k.x).toBeCloseTo(SPIEGEL.kast.xmax, 3); // de rechterkant van de kast
    expect(k.z).toBeGreaterThan(SPIEGEL.kast.zmin);
    expect(k.z).toBeLessThan(SPIEGEL.kast.zmax);
    expect(spiegelStraal(45, 0).eind.z).toBeCloseTo(SPIEGEL.vloer.zmax, 12); // naar voren: de rand van de vloer
    // bij -75 graden gaat de straal de open voorkant van de kast in en stopt aan de bakjes
    expect(spiegelStraal(-75, 0).eind.z).toBeCloseTo(1.52, 2);
    // bij 75 graden stopt ze aan de zijplank van het bed
    expect(spiegelStraal(75, 0).eind.x).toBeCloseTo(SPIEGEL.hindernissen[6]!.xmax, 12);
  });
});

// De tabel van het prototype: [ronde, hoek, wat het zegt, eindpunt van de straal x, z]. Afgelezen met
// tools/prototypes/lichtkamer/vergelijk-momenten.mjs uit het draaiende prototype (de raycast op het decor inbegrepen).
// Dat script leest dit blok ook: het meet de tabel opnieuw en eist dat ze gelijk is. Wie het prototype wijzigt, meet opnieuw
// met `--alleen-meten` en zet de nieuwe tabel hier; verschilt ze, dan beslist de tabel (LICHTKAMER-MOMENTEN.md, 'Risico's').
// SPIEGELTABEL-BEGIN
const SPIEGELTABEL = [
  [0, -75, 'De spiegel staat op -75 graden. Het licht gaat naar achter, niet naar de beer.', -0.922, 1.521],
  [0, -60, 'De spiegel staat op -60 graden. Het licht gaat naar achter, niet naar de beer.', -0.25, 0.928],
  [0, -45, 'De spiegel staat op -45 graden. Het licht valt op de beer.', 0.6, 0.55],
  [0, -30, 'De spiegel staat op -30 graden. Het licht gaat naar achter, niet naar de beer.', 1.957, 0.05],
  [0, -15, 'De spiegel staat op -15 graden. Het licht gaat naar achter, niet naar de beer.', 3.371, 0.8],
  [0, 15, 'De spiegel staat op 15 graden. Het licht gaat naar voor, niet naar de beer.', 3.371, 4],
  [0, 30, 'De spiegel staat op 30 graden. Het licht gaat naar voor, niet naar de beer.', 1.928, 4.7],
  [0, 45, 'De spiegel staat op 45 graden. Het licht gaat naar voor, niet naar de beer.', 0.6, 4.7],
  [0, 60, 'De spiegel staat op 60 graden. Het licht gaat naar voor, niet naar de beer.', -0.728, 4.7],
  [0, 75, 'De spiegel staat op 75 graden. Het licht gaat naar voor, niet naar de beer.', -1.91, 3.849],
  [1, -75, 'De spiegel staat op -75 graden. Het licht gaat naar achter, niet naar de beer.', -0.922, 1.521],
  [1, -60, 'De spiegel staat op -60 graden. Het licht gaat naar achter, niet naar de beer.', -0.25, 0.928],
  [1, -45, 'De spiegel staat op -45 graden. Het licht gaat naar achter, niet naar de beer.', 0.6, 0.05],
  [1, -30, 'De spiegel staat op -30 graden. Het licht gaat naar achter, niet naar de beer.', 1.957, 0.05],
  [1, -15, 'De spiegel staat op -15 graden. Het licht valt op de beer.', 2.598, 1.246],
  [1, 15, 'De spiegel staat op 15 graden. Het licht gaat naar voor, niet naar de beer.', 3.371, 4],
  [1, 30, 'De spiegel staat op 30 graden. Het licht gaat naar voor, niet naar de beer.', 1.928, 4.7],
  [1, 45, 'De spiegel staat op 45 graden. Het licht gaat naar voor, niet naar de beer.', 0.6, 4.7],
  [1, 60, 'De spiegel staat op 60 graden. Het licht gaat naar voor, niet naar de beer.', -0.728, 4.7],
  [1, 75, 'De spiegel staat op 75 graden. Het licht gaat naar voor, niet naar de beer.', -1.91, 3.849],
] as const;
// SPIEGELTABEL-EINDE

describe('de spiegel volgt het prototype: de vastgezette tabel van 20 standen', () => {
  it('heeft 2 rondes van 10 standen, zonder 0 graden', () => {
    expect(SPIEGELTABEL).toHaveLength(20);
    expect(SPIEGELTABEL.filter((r) => r[0] === 0)).toHaveLength(10);
    expect(SPIEGELTABEL.map((r) => r[1] as number).includes(0)).toBe(false);
  });

  it.each(SPIEGELTABEL as unknown as readonly [0 | 1, number, string, number, number][])('ronde %i, %i graden: %s', (r, hoek, tekst, x, z) => {
    expect(beschrijfSpiegel(hoek, r)).toBe(tekst);
    const s = spiegelStraal(hoek, r);
    expect(s.raak).toBe(tekst === `De spiegel staat op ${hoek} graden. Het licht valt op de beer.`);
    // op 2 decimalen: in het prototype zijn de bakjes in de kast 0,04 radiaal gedraaid, wat bij -75 graden 2 mm scheelt
    expect(s.eind.x).toBeCloseTo(x, 2);
    expect(s.eind.z).toBeCloseTo(z, 2);
  });

  it('de beer wordt in elke ronde in precies één stand geraakt: ronde 0 op -45 graden, ronde 1 op -15 graden', () => {
    const raak = (n: 0 | 1) => SPIEGELTABEL.filter((r) => r[0] === n && r[2].endsWith('Het licht valt op de beer.')).map((r) => r[1]);
    expect(raak(0)).toEqual([-45]);
    expect(raak(1)).toEqual([-15]);
  });

  it("'opzij' komt in geen enkele stand voor: de straal gaat altijd naar voor of naar achter (de tak blijft staan, zoals in het prototype)", () => {
    expect(SPIEGELTABEL.some((r) => r[2].includes('opzij'))).toBe(false);
    for (const hoek of [-75, -60, -45, -30, -15, 15, 30, 45, 60, 75]) expect(Math.abs(spiegelStraal(hoek, 0).richting.z)).toBeGreaterThan(0.3);
  });
});

// ─── 4. Grote en kleine schaduw ──────────────────────────────────────────────

describe('grote en kleine schaduw', () => {
  it('de instellingen staan letterlijk in het prototype', () => {
    const o = GROOT_KLEIN_OEFENING;
    expect(o).toContain(`schaduwOpstelling({z:${GROOT_KLEIN.beginZ}, stap:.35, alleenAfstand:true, xmin:0, xmax:0, zmin:${GROOT_KLEIN.zmin}, zmax:${GROOT_KLEIN.zmax},`);
    expect(GROOT_KLEIN.stap).toBe(0.35);
    expect(o).toContain(`s.doel==='groot' && hcm>${GROOT_KLEIN.grootBoven}`);
    expect(o).toContain(`s.doel==='klein' && hcm<${GROOT_KLEIN.kleinOnder}`);
    expect(o).toContain("st.doel='groot'");
  });

  it('een tik verschuift de zaklamp zoals het prototype: clamp(z -/+ 0,35, 1,63, 4,2) (`node:vm`)', () => {
    const clamp = runInNewContext(`${knip('function clamp(', '}')}\n;clamp`) as (v: number, a: number, b: number) => number;
    const zs = [0, 1, 1.63, 1.65, 1.98, 2.5, 3.4, 3.75, 4.05, 4.2, 4.5, 9];
    for (let z = 1.63; z <= 4.2; z += 0.05) zs.push(z);
    for (const z of zs) {
      expect(grootKleinStap(z, 'dichter'), `dichter ${z}`).toBe(clamp(z - 0.35, 1.63, 4.2));
      expect(grootKleinStap(z, 'verder'), `verder ${z}`).toBe(clamp(z + 0.35, 1.63, 4.2));
    }
  });

  it('de zaklamp blijft tussen 1,63 en 4,2', () => {
    let z: number = GROOT_KLEIN.beginZ;
    for (let i = 0; i < 20; i++) z = grootKleinStap(z, 'dichter');
    expect(z).toBe(GROOT_KLEIN.zmin);
    for (let i = 0; i < 20; i++) z = grootKleinStap(z, 'verder');
    expect(z).toBe(GROOT_KLEIN.zmax);
  });

  it('de hoogte van de schaduw volgt schaduwHoogteCm met de zaklamp op 5 cm hoogte, recht voor het voorwerp', () => {
    // het prototype: schaduwPunt({x:lamp.x, y:lamp.y, z:lamp.z-.23}, 0, top, 1.0).y * 10, met lamp.y = .5
    // y = 0,5 + (top - 0,5) * (1 + d) / d, met d de afstand lens-voorwerp in 10 cm: 3,4 - 0,23 - 1
    const d = 3.4 - 0.23 - 1;
    expect(grootKleinHoogteCm(3.4, 'boom')).toBeCloseTo(10 * (0.5 + (0.5 * (1 + d)) / d), 9);
    expect(grootKleinHoogteCm(3.4, 'kind')).toBeCloseTo(10 * (0.5 + (0.48 * (1 + d)) / d), 9);
  });

  it('groot en daarna klein is voor elk voorwerp bereikbaar, in 5 à 6 tikken per stap ("5 à 6 tikken", lk.html r. 593)', () => {
    expect(GROOT_KLEIN_OEFENING).toContain('groot en klein liggen 5 à 6 tikken uit elkaar');
    const verwacht: Record<string, [number, number]> = { boom: [5, 6], huis: [5, 6], kind: [5, 5] };
    for (const v of VOORWERPEN) {
      let z: number = GROOT_KLEIN.beginZ;
      let groot = 0;
      while (grootKleinHoogteCm(z, v) <= GROOT_KLEIN.grootBoven && groot < 30) {
        z = grootKleinStap(z, 'dichter');
        groot++;
      }
      expect(grootKleinHoogteCm(z, v), `${v}: groot`).toBeGreaterThan(GROOT_KLEIN.grootBoven);
      let klein = 0;
      while (grootKleinHoogteCm(z, v) >= GROOT_KLEIN.kleinOnder && klein < 30) {
        z = grootKleinStap(z, 'verder');
        klein++;
      }
      expect(grootKleinHoogteCm(z, v), `${v}: klein`).toBeLessThan(GROOT_KLEIN.kleinOnder);
      expect([groot, klein], v).toEqual(verwacht[v]);
    }
  });

  it('de beginstand is voor niemand al een grote schaduw (anders bleef de eerste stap leeg)', () => {
    for (const v of VOORWERPEN) expect(grootKleinHoogteCm(GROOT_KLEIN.beginZ, v)).toBeLessThanOrEqual(GROOT_KLEIN.grootBoven);
  });
});
