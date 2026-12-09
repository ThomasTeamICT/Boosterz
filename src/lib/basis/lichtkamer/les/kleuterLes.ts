// De lesmachine van het poppenhuis (einde kleuter): 'Wie maakt licht?', 'Breng licht bij de beer' en 'Grote en kleine
// schaduw'. Zuiver: per oefening een toestand, acties en een reducer, zonder DOM, klok of opslag. Het paneel en de
// kijkdoos vertalen tikken, knoppen en pijltjes naar deze acties en tonen de toestand. De lichtlogica zelf staat in ../kleuter.
//
// Terugkoppeling: elke nieuwe terugkoppeling is een nieuw object. Is de verwijzing dezelfde als vorige keer, dan is er niets
// nieuws te zeggen (en dus niets voor te lezen). Tikken op een lamp die weer uitgaat, verandert de terugkoppeling niet (zoals
// in het prototype: dan blijft de vorige zin staan).

import {
  GROOT_KLEIN,
  KLEUTER_VOORWERPEN,
  SPIEGEL,
  beschrijfBronnen,
  beschrijfSpiegel,
  grootKleinHoogteCm,
  grootKleinStap,
  spiegelStraal,
  volgendeHoek,
  type BronId,
  type BronnenScene,
  type GrootKleinScene,
  type SpiegelScene,
} from '../kleuter';
import { LAMP_HOOGTE, NAAM_VOORWERP, beschrijfSchaduw, type Voorwerp } from '../schaduw';
import type { BewijsGeheugen, BewijsMelding } from './bewijsOntvanger';
import { hoofdletter, type Terugkoppeling } from './tekstenMomenten';

const BRONNEN: readonly BronId[] = ['lamp', 'kaars', 'zaklamp'];
const aantalAan = (aan: Readonly<Record<BronId, boolean>>): number => BRONNEN.filter((b) => aan[b]).length;

// ─── Wie maakt licht? ────────────────────────────────────────────────────────

export type BronnenToestand = {
  aan: Readonly<Record<BronId, boolean>>;
  /** Hoe vaak het kind vóór de afronding op de spiegel of de bal tikte. */
  fout: number;
  /** Alle drie de lichtbronnen brandden: de afronding is gebeurd, één keer. */
  klaar: boolean;
  terugkoppeling: Terugkoppeling | null;
  /** Het bewijs 'k-bronnen': pas bij de afronding vastgelegd, daarna verandert het niet meer. */
  bewijs: BewijsGeheugen | null;
};

export type BronnenActie =
  /** Een tik op een voorwerp van de tafel (lamp, kaars, spiegel, zaklamp of bal), in de kijkdoos of op de knop in het paneel. */
  { type: 'tik'; id: string };

export function beginBronnen(): BronnenToestand {
  return { aan: { lamp: false, kaars: false, zaklamp: false }, fout: 0, klaar: false, terugkoppeling: null, bewijs: null };
}

export function bronnenReducer(t: BronnenToestand, a: BronnenActie): BronnenToestand {
  if (a.type !== 'tik' || typeof a.id !== 'string') return t;
  const v = KLEUTER_VOORWERPEN.find((x) => x.id === a.id);
  if (!v) return t;
  let { aan, fout, klaar, terugkoppeling, bewijs } = t;
  if (v.bron) {
    const id = v.id as BronId;
    const nu = !aan[id];
    aan = { ...aan, [id]: nu };
    // Alleen een lamp die aangaat, krijgt een zin; gaat ze uit, dan blijft de vorige terugkoppeling staan.
    if (nu) terugkoppeling = { soort: 'ok', titel: `Ja, ${v.naam} maakt licht.`, uitleg: `${hoofdletter(v.naam)} is een lichtbron.` };
  } else {
    if (!klaar) fout += 1;
    terugkoppeling = {
      soort: 'warn',
      titel: `${hoofdletter(v.naam)} maakt zelf geen licht.`,
      uitleg: v.id === 'spiegel' ? 'Een spiegel kaatst licht terug, als er een lamp brandt.' : 'De bal glimt, maar alleen als er licht op valt.',
    };
  }
  // De afronding gebeurt één keer; een tik op de spiegel of de bal daarna toont alleen de uitleg.
  if (aantalAan(aan) === 3 && !klaar) {
    klaar = true;
    terugkoppeling = {
      soort: 'ok',
      titel: 'Alle lichtbronnen branden.',
      uitleg: 'Kijk naar de spiegel en de bal. Maken die nu licht? Nee: ze kaatsen het licht van de lampen terug.',
    };
    bewijs = { juist: fout === 0, fout: fout === 0 ? null : 'verwart glimmen met zelf licht maken' };
  }
  return { aan, fout, klaar, terugkoppeling, bewijs };
}

export function bronnenBewijzen(t: BronnenToestand): BewijsMelding[] {
  return t.bewijs ? [{ id: 'k-bronnen', juist: t.bewijs.juist, fout: t.bewijs.fout }] : [];
}

export function bronnenScene(t: BronnenToestand): BronnenScene {
  return { scene: 'bronnen', aan: { lamp: t.aan.lamp, kaars: t.aan.kaars, zaklamp: t.aan.zaklamp } };
}

/** Wat de kijkdoos zegt voor wie het beeld niet ziet, na elke tik: 'Er branden 2 van de 3 lichtbronnen.' */
export function bronnenBeschrijving(t: BronnenToestand): string {
  return beschrijfBronnen(aantalAan(t.aan));
}

// ─── Breng licht bij de beer ─────────────────────────────────────────────────

/** Na de eerste treffer verhuist de beer na zoveel milliseconden; de timer is van de component. */
export const VERHUIS_NA_MS = 2400;
/** In de prikkelarme stand verhuist de beer niet vanzelf: het kind drukt op 'Verder: de beer verhuist'. */
export function verhuisNaMs(prikkelarm: boolean): number | null {
  return prikkelarm ? null : VERHUIS_NA_MS;
}

export type SpiegelLesToestand = {
  /** De stand van de spiegel in graden: links is positief, 0 komt niet voor. */
  hoek: number;
  ronde: 0 | 1;
  /** Het aantal geldige draaien (zoals `pogingen` in het prototype). */
  pogingen: number;
  /** De beer werd in de eerste ronde geraakt: de spiegel staat vast tot de beer verhuisd is. */
  verhuist: boolean;
  /** De tweede treffer is binnen: de oefening is af en de spiegel staat vast. */
  klaar: boolean;
  /** Valt de teruggekaatste straal nu op de beer? */
  raak: boolean;
  terugkoppeling: Terugkoppeling | null;
  /** Het bewijs 'k-spiegel' (juist), bij de tweede treffer. */
  bewijs: BewijsGeheugen | null;
  /** Het bewijs 'k-kring' (observatie door de leerkracht), zodra ze het aantikte. */
  kring: BewijsGeheugen | null;
  /** De zin onder de kring-knop: 'Genoteerd bij Wat ik al kan.' of 'Dat was al genoteerd.' (zonder naam, Z8). */
  kringMelding: string | null;
};

export type SpiegelActie =
  /** Links draaien is +15, rechts draaien is -15. `prikkelarm`: de zin zegt dat het kind op Verder drukt in plaats van te wachten. */
  | { type: 'draai'; d: 15 | -15; prikkelarm?: boolean }
  /** De beer verhuist naar de tweede plaats (de timer of de knop 'Verder: de beer verhuist'). */
  | { type: 'verhuis' }
  /** De leerkracht tikt op 'Het kind zei het met licht, spiegel, terugkaatsen'. */
  | { type: 'kring' };

export function beginSpiegel(): SpiegelLesToestand {
  return {
    hoek: SPIEGEL.beginHoek,
    ronde: 0,
    pogingen: 0,
    verhuist: false,
    klaar: false,
    raak: spiegelStraal(SPIEGEL.beginHoek, 0).raak,
    terugkoppeling: null,
    bewijs: null,
    kring: null,
    kringMelding: null,
  };
}

export function spiegelReducer(t: SpiegelLesToestand, a: SpiegelActie): SpiegelLesToestand {
  switch (a.type) {
    case 'draai': {
      if (a.d !== 15 && a.d !== -15) return t;
      // Tijdens het wachten op de verhuis en na het tweede succes blijft de spiegel staan.
      if ((t.verhuist && t.ronde === 0) || t.klaar) return t;
      const hoek = volgendeHoek(t.hoek, a.d);
      if (hoek === null) return t;
      const raak = spiegelStraal(hoek, t.ronde).raak;
      const n: SpiegelLesToestand = { ...t, hoek, raak, pogingen: t.pogingen + 1 };
      if (!raak) return n;
      if (t.ronde === 0) {
        return {
          ...n,
          verhuist: true,
          terugkoppeling: {
            soort: 'ok',
            titel: 'Het licht is bij de beer!',
            uitleg: a.prikkelarm
              ? 'De spiegel kaatst het licht van de zaklamp naar de beer. Druk op Verder: dan verhuist de beer.'
              : 'De spiegel kaatst het licht van de zaklamp naar de beer. Zo meteen verhuist de beer naar een andere hoek.',
          },
        };
      }
      return {
        ...n,
        klaar: true,
        terugkoppeling: { soort: 'ok', titel: 'Weer gelukt!', uitleg: 'Vraag in de kring: hoe komt het licht bij de beer? Woorden: licht, spiegel, terugkaatsen.' },
        bewijs: { juist: true, fout: null },
      };
    }
    case 'verhuis':
      // Alleen na de eerste treffer, en maar één keer (de timer en de knop kunnen allebei komen).
      if (t.ronde !== 0 || !t.verhuist) return t;
      return {
        ...t,
        ronde: 1,
        raak: spiegelStraal(t.hoek, 1).raak,
        terugkoppeling: { soort: 'info', titel: 'De beer is verhuisd.', uitleg: 'Draai de spiegel opnieuw, tot het licht bij de beer komt.' },
      };
    case 'kring':
      // De kaart bestaat pas na de tweede treffer.
      if (!kringKaartTonen(t)) return t;
      return { ...t, kring: { juist: true, fout: null }, kringMelding: t.kring ? 'Dat was al genoteerd.' : 'Genoteerd bij Wat ik al kan.' };
    default:
      return t;
  }
}

/** Wacht de oefening op de verhuis van de beer? (Dan staat de knop 'Verder: de beer verhuist' in beeld in de prikkelarme stand.) */
export function wachtOpVerhuis(t: SpiegelLesToestand): boolean {
  return t.verhuist && t.ronde === 0;
}

/** De kaart "Voor de leerkracht" is er pas na de tweede treffer (en nooit op het bord: dat beslist de component). */
export function kringKaartTonen(t: SpiegelLesToestand): boolean {
  return t.ronde === 1 && t.raak;
}

export function spiegelBewijzen(t: SpiegelLesToestand): BewijsMelding[] {
  const uit: BewijsMelding[] = [];
  if (t.bewijs) uit.push({ id: 'k-spiegel', juist: t.bewijs.juist, fout: t.bewijs.fout });
  if (t.kring) uit.push({ id: 'k-kring', juist: t.kring.juist, fout: t.kring.fout });
  return uit;
}

export function spiegelScene(t: SpiegelLesToestand): SpiegelScene {
  return { scene: 'spiegel', hoek: t.hoek, ronde: t.ronde };
}

/** De zin voor wie het beeld niet ziet, na elke draai, elke verhuis en bij het begin. */
export function spiegelBeschrijving(t: SpiegelLesToestand): string {
  return beschrijfSpiegel(t.hoek, t.ronde);
}

// ─── Grote en kleine schaduw ─────────────────────────────────────────────────

export type GrootKleinLesToestand = {
  voorwerp: Voorwerp;
  /** Waar de zaklamp staat (z, 1,63 tot 4,2; 1 eenheid is 10 cm). */
  lampZ: number;
  /** Wat het kind nu moet doen: eerst de schaduw groot maken, dan klein; null als het klaar is. */
  doel: 'groot' | 'klein' | null;
  terugkoppeling: Terugkoppeling | null;
  /** Het bewijs 'k-schaduw' (juist), als ook de kleine schaduw lukte. */
  bewijs: BewijsGeheugen | null;
};

export type GrootKleinActie =
  /** Eén tik op 'Dichterbij' (pijltje omhoog) of 'Verder weg' (pijltje omlaag). */
  | { type: 'stap'; richting: 'dichter' | 'verder' }
  /** De kijkdoos meldt een plaats (het kind sleepte de zaklamp); de lesmachine neemt die altijd aan, binnen de grenzen. */
  | { type: 'zet'; lampZ: number };

export function beginGrootKlein(voorwerp: Voorwerp = 'boom'): GrootKleinLesToestand {
  return { voorwerp, lampZ: GROOT_KLEIN.beginZ, doel: 'groot', terugkoppeling: null, bewijs: null };
}

const klem = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** Na elke verplaatsing: is de schaduw nu groot genoeg (eerst) of klein genoeg (daarna)? Het kartonnen kind begint al klein: de volgorde zit hier. */
function controleer(t: GrootKleinLesToestand, lampZ: number): GrootKleinLesToestand {
  const n = { ...t, lampZ };
  if (!t.doel) return n;
  const hcm = grootKleinHoogteCm(lampZ, t.voorwerp);
  const naam = NAAM_VOORWERP[t.voorwerp];
  if (t.doel === 'groot' && hcm > GROOT_KLEIN.grootBoven) {
    return { ...n, doel: 'klein', terugkoppeling: { soort: 'ok', titel: 'Wat een grote schaduw!', uitleg: `De zaklamp staat dicht bij het ${naam}. Maak de schaduw nu heel klein.` } };
  }
  if (t.doel === 'klein' && hcm < GROOT_KLEIN.kleinOnder) {
    return {
      ...n,
      doel: null,
      terugkoppeling: { soort: 'ok', titel: 'Nu is de schaduw klein.', uitleg: 'De zaklamp staat ver weg. Vraag: wat moet je doen voor een grote schaduw?' },
      bewijs: { juist: true, fout: null },
    };
  }
  return n;
}

export function grootKleinReducer(t: GrootKleinLesToestand, a: GrootKleinActie): GrootKleinLesToestand {
  switch (a.type) {
    case 'stap': {
      if (a.richting !== 'dichter' && a.richting !== 'verder') return t;
      const z = grootKleinStap(t.lampZ, a.richting);
      return z === t.lampZ ? t : controleer(t, z);
    }
    case 'zet': {
      if (typeof a.lampZ !== 'number' || !Number.isFinite(a.lampZ)) return t;
      const z = klem(a.lampZ, GROOT_KLEIN.zmin, GROOT_KLEIN.zmax);
      return z === t.lampZ ? t : controleer(t, z);
    }
    default:
      return t;
  }
}

/** De hoogte van de schaduw in centimeters, voor de beschrijving. */
export function grootKleinHoogte(t: GrootKleinLesToestand): number {
  return grootKleinHoogteCm(t.lampZ, t.voorwerp);
}

export function grootKleinBewijzen(t: GrootKleinLesToestand): BewijsMelding[] {
  return t.bewijs ? [{ id: 'k-schaduw', juist: t.bewijs.juist, fout: t.bewijs.fout }] : [];
}

export function grootKleinScene(t: GrootKleinLesToestand): GrootKleinScene {
  return { scene: 'groot-klein', lampZ: t.lampZ };
}

/** De zin voor wie het beeld niet ziet, na elke verplaatsing (de zaklamp staat recht voor het voorwerp). */
export function grootKleinBeschrijving(t: GrootKleinLesToestand): string {
  return beschrijfSchaduw({ x: 0, y: LAMP_HOOGTE, z: t.lampZ }, t.voorwerp);
}
