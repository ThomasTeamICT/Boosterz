// Lichtkamer, poppenhuis van Beer (einde kleuter): de zuivere lichtlogica van de drie kleuteroefeningen (LM-1).
//
// Zuivere code: geen three.js, geen DOM, geen klok. De kijkdoos (LM-2) en de lesmachine (LM-4) rekenen hiermee;
// de gegevens, de meetkunde en de zinnen komen uit het prototype (tools/prototypes/lichtkamer/lichtkamer.html,
// hierna lk.html) en worden door kleuter.test.ts nagerekend: letterlijk, in `node:vm` en met een tabel die
// tools/prototypes/lichtkamer/vergelijk-momenten.mjs uit het draaiende prototype afleest.
//
// Eenheden zoals in het prototype: 1 = 10 cm, de vloer op y = 0. Plaatsen zijn [x, z] op de vloer van het poppenhuis;
// z loopt naar de kijker toe (de voorkant is open).

import { LAMP_HOOGTE, schaduwHoogteCm, type Voorwerp } from './schaduw';

export type P2 = { x: number; z: number };
export type P3 = { x: number; y: number; z: number };
/** Een rechthoek op de vloer (x en z). */
export type Grenzen = { xmin: number; xmax: number; zmin: number; zmax: number };
/** Een doos op de vloer, bekeken van boven (de straal loopt op die hoogte, dus de hoogte telt niet mee). */
export type Doos2 = Grenzen;

const klem = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

// ─── De doelkaart (lk.html r. 308-311) ───────────────────────────────────────

/** De doelen van het kleutermoment in de volgorde van de doelkaart, met de zin in kindertaal en wat je ziet. */
export const DOELKAART_K: readonly { id: '92730' | '92729' | '92734' | '92735'; code: string; kind: string; zie: string }[] = [
  {
    id: '92730',
    code: '3.5.2',
    kind: 'Ik weet welke dingen licht maken. Ik weet dat een spiegel licht terugkaatst.',
    zie: 'Het kind zet alleen de lichtbronnen aan en brengt met een spiegel licht bij de beer.',
  },
  {
    id: '92729',
    code: '3.5.1',
    kind: 'Ik ken de woorden licht, donker, lamp, schaduw en spiegel.',
    zie: 'Het kind gebruikt de woorden licht, donker, lamp, schaduw en spiegel bij wat het ziet. (Deze oefening dekt alleen dat deel van het doel.)',
  },
  {
    id: '92734',
    code: '3.6.1',
    kind: 'Als ik de lamp dichterbij zet, dan wordt de schaduw groter.',
    zie: 'Het kind maakt de schaduw groter of kleiner wanneer je het vraagt, en zegt waarom.',
  },
  {
    id: '92735',
    code: '3.6.2',
    kind: 'Ik vertel met de woorden licht, schaduw en spiegel hoe het komt.',
    zie: 'In het kringgesprek: "De spiegel kaatst het licht naar de beer."',
  },
];

// ─── Wie maakt licht? (lk.html r. 492-518) ───────────────────────────────────

export type BronId = 'lamp' | 'kaars' | 'zaklamp';
export type KleuterVoorwerpId = BronId | 'spiegel' | 'bal';

/** De vijf voorwerpen op de tafel, van links naar rechts (x), met of ze zelf licht maken. Ze staan op z = 2,2. */
export const KLEUTER_VOORWERPEN: readonly { id: KleuterVoorwerpId; naam: string; bron: boolean; x: number }[] = [
  { id: 'lamp', naam: 'de lamp', bron: true, x: -2.0 },
  { id: 'kaars', naam: 'de kaars', bron: true, x: -1.0 },
  { id: 'spiegel', naam: 'de spiegel', bron: false, x: 0.05 },
  { id: 'zaklamp', naam: 'de zaklamp', bron: true, x: 1.05 },
  { id: 'bal', naam: 'de glimmende bal', bron: false, x: 2.0 },
];

/** Wat de kijkdoos zegt voor wie het beeld niet ziet, en wat de stem zegt bij het openen van de oefening (met de opdracht erbij). */
export const BRONNEN_BEGIN =
  'Het is donker. Op de tafel staan een lamp, een kaars, een spiegel, een zaklamp en een glimmende bal. Tik op de dingen die licht maken.';

/** Na elke tik: hoeveel van de drie lichtbronnen branden. */
export function beschrijfBronnen(aantal: number): string {
  return `Er branden ${aantal} van de 3 lichtbronnen.`;
}

// ─── Breng licht bij de beer (lk.html r. 524-577) ────────────────────────────

/**
 * De opstelling: een zaklamp (links) schijnt op een draaispiegel; de beer zit in het donker. Bij elke ronde staat de beer
 * ergens anders. De kast staat links van het midden en kan de teruggekaatste straal tegenhouden.
 * De straal loopt op 0,35 hoog en de kast is 0,9 hoog: bekeken van boven telt alleen de rechthoek.
 */
export const SPIEGEL = {
  lamp: { x: -2.2, y: 0.35, z: 2.4 } as P3,
  spiegel: { x: 0.6, y: 0.35, z: 2.4 } as P3,
  /** De beer in ronde 0 en in ronde 1. */
  beren: [
    { x: 0.6, z: 0.55 },
    { x: 2.6, z: 1.25 },
  ] as readonly [P2, P2],
  /** De kast in het kort: een doos van 0,9 x 0,7 op (-0,7 ; 1,2). Wat de straal er echt van raakt, staat in `hindernissen`. */
  kast: { xmin: -1.15, xmax: -0.25, zmin: 0.85, zmax: 1.55 } as Doos2,
  /**
   * Wat de teruggekaatste straal tegenhoudt, bekeken van boven op het hoogte van de straal (0,35). Het prototype laat een
   * raycast over het hele decor lopen; dit zijn de delen die in de 20 standen van de tabel (kleuter.test.ts) een straal
   * stoppen, uitgemeten in het draaiende prototype (tools/prototypes/lichtkamer/vergelijk-momenten.mjs):
   * - de kast: twee zijpanelen, het achterpaneel, de middenwand en de twee bakjes in het onderste vak (de kast is aan de voorkant open);
   * - de zijplank van het bed (x -1,98 tot -1,91), waar de straal bij 75 graden op stopt.
   */
  hindernissen: [
    { xmin: -1.15, xmax: -1.1, zmin: 0.85, zmax: 1.55 },
    { xmin: -0.3, xmax: -0.25, zmin: 0.85, zmax: 1.55 },
    { xmin: -1.11, xmax: -0.29, zmin: 0.855, zmax: 0.885 },
    { xmin: -0.72, xmax: -0.68, zmin: 0.88, zmax: 1.52 },
    { xmin: -1.07, xmax: -0.73, zmin: 1.0, zmax: 1.52 },
    { xmin: -0.67, xmax: -0.33, zmin: 1.0, zmax: 1.52 },
    { xmin: -1.98, xmax: -1.91, zmin: 3.65, zmax: 4.59 },
  ] as readonly Doos2[],
  /** De vloer van het poppenhuis: de voorkant is open, de straal stopt aan elke rand. */
  vloer: { xmin: -3.4, xmax: 3.4, zmin: 0.05, zmax: 4.7 } as Grenzen,
  maxLengte: 3.2 as const,
  stap: 15 as const,
  maxHoek: 75 as const,
  beginHoek: 30 as const,
  /** De beer is geraakt als de straal er minder dan 0,3 langs gaat... */
  raakAfstand: 0.3,
  /** ...en de weg er nog 0,25 voor eindigt niet. */
  marge: 0.25,
  /** Kortste afstand waarop de straal iets kan raken (de near van de raycaster). */
  nabij: 0.08,
};

/** De volgende stand van de spiegel na een draai van 15 graden (links is +15). 0 wordt overgeslagen; buiten ±75 is er geen. */
export function volgendeHoek(hoek: number, d: 15 | -15): number | null {
  let nb = hoek + d;
  if (nb === 0) nb += d;
  if (nb > SPIEGEL.maxHoek || nb < -SPIEGEL.maxHoek) return null;
  return nb;
}

/** Waar de straal een doos (van boven bekeken) raakt: de afstand langs de straal, of null. Zoals de raycaster: niet dichterbij dan `near`. */
function afstandTotDoos(van: P2, richting: P2, d: Doos2, near: number, far: number): number | null {
  let tmin = -Infinity;
  let tmax = Infinity;
  for (const [o, r, a, b] of [
    [van.x, richting.x, d.xmin, d.xmax],
    [van.z, richting.z, d.zmin, d.zmax],
  ] as const) {
    if (Math.abs(r) < 1e-12) {
      if (o < a || o > b) return null;
    } else {
      const t1 = (a - o) / r;
      const t2 = (b - o) / r;
      tmin = Math.max(tmin, Math.min(t1, t2));
      tmax = Math.min(tmax, Math.max(t1, t2));
    }
  }
  if (tmax < tmin) return null;
  return tmin >= near && tmin <= far ? tmin : null;
}

/**
 * De teruggekaatste straal bij een stand van de spiegel (`hoek` in graden, links is positief) en een ronde (0: de beer
 * zit op zijn eerste plaats, 1: op de tweede).
 * - `richting`: de eenheidsrichting van de straal na de spiegel (x, z);
 * - `raak`: valt de straal op de beer (minder dan 0,3 ernaast, vooruit, en niet tegengehouden door een hindernis of een rand);
 * - `eind`: waar de straal stopt: bij de beer als hij raak is, anders aan de eerste hindernis of de rand van de vloer.
 * De formules zijn die van het prototype, stap voor stap (ook de volgorde van de bewerkingen, zodat de getallen gelijk zijn).
 */
export function spiegelStraal(hoek: number, ronde: 0 | 1): { richting: P2; raak: boolean; eind: P2 } {
  const b = SPIEGEL.beren[ronde];
  if (!b) throw new RangeError(`Ronde ${ronde} bestaat niet.`);
  const m = SPIEGEL.spiegel;
  const br = (hoek * Math.PI) / 180;
  const n = { x: -Math.sin(br), z: Math.cos(br) };
  const dn = 1 * n.x;
  const r = { x: 1 - 2 * dn * n.x, z: -2 * dn * n.z };
  // raakt de straal de beer? (afstand tot de lijn, alleen vooruit)
  const vx = b.x - m.x;
  const vz = b.z - m.z;
  const t = vx * r.x + vz * r.z;
  const dist = Math.abs(vx * r.z - vz * r.x);
  const inv = 1 / (Math.sqrt(r.x * r.x + r.z * r.z) || 1);
  const rd = { x: r.x * inv, z: r.z * inv };
  const v = SPIEGEL.vloer;
  const tx = rd.x > 1e-6 ? (v.xmax - m.x) / rd.x : rd.x < -1e-6 ? (v.xmin - m.x) / rd.x : 99;
  const tz = rd.z > 1e-6 ? (v.zmax - m.z) / rd.z : rd.z < -1e-6 ? (v.zmin - m.z) / rd.z : 99;
  const max = Math.min(SPIEGEL.maxLengte, tx, tz);
  let vrij = max;
  for (const d of SPIEGEL.hindernissen) {
    const a = afstandTotDoos(m, rd, d, SPIEGEL.nabij, vrij);
    if (a !== null) vrij = a;
  }
  const raak = t > 0 && dist < SPIEGEL.raakAfstand && vrij >= t - SPIEGEL.marge;
  const L = raak ? t : vrij;
  return { richting: r, raak, eind: { x: m.x + r.x * L, z: m.z + r.z * L } };
}

/** De zin voor wie het beeld niet ziet, na elke draai (en bij het begin van de ronde). */
export function beschrijfSpiegel(hoek: number, ronde: 0 | 1): string {
  const { richting: r, raak } = spiegelStraal(hoek, ronde);
  return raak
    ? `De spiegel staat op ${hoek} graden. Het licht valt op de beer.`
    : `De spiegel staat op ${hoek} graden. Het licht gaat ${r.z < -0.3 ? 'naar achter' : r.z > 0.3 ? 'naar voor' : 'opzij'}, niet naar de beer.`;
}

// ─── Grote en kleine schaduw (lk.html r. 585-600) ────────────────────────────

/**
 * De zaklamp staat recht voor het voorwerp op `lampZ` (met handgreep, zoals in `schaduw.ts`) en verschuift met stappen van 0,35.
 * De schaduw is groot als hij hoger is dan 19 cm, klein als hij lager is dan 12,2 cm.
 */
export const GROOT_KLEIN = { beginZ: 3.4, stap: 0.35, zmin: 1.63, zmax: 4.2, grootBoven: 19, kleinOnder: 12.2 } as const;

/** Eén tik op "Dichterbij" (pijltje omhoog) of "Verder weg" (pijltje omlaag): de nieuwe plaats van de zaklamp, binnen de grenzen. */
export function grootKleinStap(z: number, richting: 'dichter' | 'verder'): number {
  return klem(richting === 'dichter' ? z - GROOT_KLEIN.stap : z + GROOT_KLEIN.stap, GROOT_KLEIN.zmin, GROOT_KLEIN.zmax);
}

/** De hoogte van de schaduw in centimeters met de zaklamp op `lampZ`. */
export function grootKleinHoogteCm(lampZ: number, voorwerp: Voorwerp): number {
  return schaduwHoogteCm({ x: 0, y: LAMP_HOOGTE, z: lampZ }, voorwerp);
}

// ─── De types van de nieuwe scènes (LM-2 voegt ze toe aan SceneToestand) ─────

export type BronnenScene = { scene: 'bronnen'; aan: Readonly<Record<BronId, boolean>> };
export type SpiegelScene = { scene: 'spiegel'; hoek: number; ronde: 0 | 1 };
export type GrootKleinScene = { scene: 'groot-klein'; lampZ: number };
