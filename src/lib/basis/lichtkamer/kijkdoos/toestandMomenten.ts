// Wat de kijkdoos toont bij de nieuwe momenten (LM-2): het poppenhuis van de kleuters en het lichtlabo van het 6de.
// Zuiver: geen three.js, geen DOM.
//
// toestand.ts stuurt de vijf nieuwe scènes hierheen (normaliseer, zelfdeToestand, kijkdoosLabel). Voor de drie scènes
// van het 4de verandert daar geen regel. De lichtformules en de types komen uit LM-1 (kleuter.ts en zesde.ts); hier
// staat alleen wat de kijkdoos ermee doet: een geldige toestand maken, toestanden vergelijken, de toegankelijke naam
// van het canvas, en bij welk moment (en dus welk decor) een scène hoort.

import type { LichtkamerMomentNaam } from '../../bewijs/lichtkamerManifest';
import {
  GORDIJNEN,
  GROOT_KLEIN,
  NAAM_VOORWERP,
  SPIEGEL,
  STOFFEN,
  type BronnenScene,
  type GordijnScene,
  type GrootKleinScene,
  type SpiegelScene,
  type StoffenScene,
  type Voorwerp,
} from '..';

/** De scènes van kleuter en 6de. */
export type MomentScene = BronnenScene | SpiegelScene | GrootKleinScene | StoffenScene | GordijnScene;
export type MomentSceneNaam = MomentScene['scene'];
export const MOMENT_SCENES: readonly MomentSceneNaam[] = ['bronnen', 'spiegel', 'groot-klein', 'stoffen', 'gordijn'];

/** Is dit een scène van kleuter of 6de (en dus niet van het 4de)? */
export function isMomentScene(t: { scene: string }): t is MomentScene {
  return (MOMENT_SCENES as readonly string[]).includes(t.scene);
}

/** Bij welk moment een scène hoort: dat beslist welk decor de kijkdoos laadt. Onbekend is het 4de (het schaduwtheater). */
export function momentVanScene(scene: string): LichtkamerMomentNaam {
  if (scene === 'bronnen' || scene === 'spiegel' || scene === 'groot-klein') return 'einde-kleuter';
  if (scene === 'stoffen' || scene === 'gordijn') return 'einde-6de';
  return 'einde-4de';
}

const klem = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Een geldige hoek van de draaispiegel: ±15, ±30, ..., ±75 (0 bestaat niet). */
export function isSpiegelHoek(h: unknown): h is number {
  return typeof h === 'number' && Number.isInteger(h) && h !== 0 && h % SPIEGEL.stap === 0 && Math.abs(h) <= SPIEGEL.maxHoek;
}

/** Een geldige toestand, wat er ook binnenkomt (docs/basisonderwijs/LICHTKAMER-MOMENTEN.md, 'De kijkdoos: nieuwe scènes'). */
export function normaliseerMoment(t: MomentScene): MomentScene {
  switch (t.scene) {
    case 'bronnen': {
      const a = (t.aan ?? {}) as Partial<Record<keyof BronnenScene['aan'], unknown>>;
      return { scene: 'bronnen', aan: { lamp: a.lamp === true, kaars: a.kaars === true, zaklamp: a.zaklamp === true } };
    }
    case 'spiegel':
      return { scene: 'spiegel', hoek: isSpiegelHoek(t.hoek) ? t.hoek : SPIEGEL.beginHoek, ronde: t.ronde === 1 ? 1 : 0 };
    case 'groot-klein': {
      const z = typeof t.lampZ === 'number' && Number.isFinite(t.lampZ) ? klem(t.lampZ, GROOT_KLEIN.zmin, GROOT_KLEIN.zmax) : GROOT_KLEIN.beginZ;
      return { scene: 'groot-klein', lampZ: z };
    }
    case 'stoffen': {
      const s = STOFFEN.find((x) => x.id === t.stof);
      return { scene: 'stoffen', stof: s ? s.id : 'glas', gemeten: t.gemeten === true };
    }
    case 'gordijn':
      return { scene: 'gordijn', gordijn: Object.prototype.hasOwnProperty.call(GORDIJNEN, t.gordijn) ? t.gordijn : 'vitrage' };
  }
}

export function zelfdeMoment(a: MomentScene, b: MomentScene): boolean {
  if (a.scene === 'bronnen' && b.scene === 'bronnen') return a.aan.lamp === b.aan.lamp && a.aan.kaars === b.aan.kaars && a.aan.zaklamp === b.aan.zaklamp;
  if (a.scene === 'spiegel' && b.scene === 'spiegel') return a.hoek === b.hoek && a.ronde === b.ronde;
  if (a.scene === 'groot-klein' && b.scene === 'groot-klein') return Math.abs(a.lampZ - b.lampZ) < 1e-9;
  if (a.scene === 'stoffen' && b.scene === 'stoffen') return a.stof === b.stof && a.gemeten === b.gemeten;
  if (a.scene === 'gordijn' && b.scene === 'gordijn') return a.gordijn === b.gordijn;
  return false;
}

/** De toegankelijke naam van de kijkdoos: letterlijk de canvasLabel van het prototype (lk.html r. 494, 524, 589, 738, 800). */
export function labelMoment(t: MomentScene, voorwerp: Voorwerp): string {
  switch (t.scene) {
    case 'bronnen':
      return 'Lichtkamer. Op de tafel staan een lamp, een kaars, een spiegel, een zaklamp en een glimmende bal. Tik op een voorwerp, of gebruik de knoppen bij de oefening.';
    case 'spiegel':
      return 'Lichtkamer. Een zaklamp schijnt op een spiegel. De beer zit in het donker. Pijltje links en rechts draaien de spiegel.';
    case 'groot-klein':
      return `Lichtkamer. Een zaklamp schijnt op het ${NAAM_VOORWERP[voorwerp]} voor een scherm. Pijltje omhoog zet de zaklamp dichterbij, pijltje omlaag verder weg.`;
    case 'stoffen':
      return 'Lichtkamer. Een zaklamp schijnt op een stof in een houder. Lichtmeter A staat erachter, lichtmeter B opzij. Kies de stof met de knoppen bij de oefening.';
    case 'gordijn':
      return 'Lichtkamer. Een zaklamp schijnt op een gordijnstaal. Achter het gordijn hangt lichtmeter M. Volg de stappen bij de oefening.';
  }
}
