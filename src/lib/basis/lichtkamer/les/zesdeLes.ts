// De lesmachine van het lichtlabo (einde 6de leerjaar): 'Stoffen in de lichtstraal' en 'Onderzoek: welk gordijn houdt het
// meeste licht tegen?'. Zuiver: per oefening een toestand, acties en een reducer, zonder DOM, klok of opslag. Er wordt niets
// getypt: de verdeling gaat met knoppen, de sortering met keuzelijsten, het plan met knoppen en vinkjes. De lichtlogica zelf
// staat in ../zesde.
//
// Terugkoppeling: elke nieuwe terugkoppeling is een nieuw object (dezelfde verwijzing: niets nieuws te zeggen).

import {
  GEDRAG,
  GORDIJNEN,
  JUIST6,
  STOFFEN,
  beschrijfGordijn,
  beschrijfStof,
  bolletjes,
  gordijnMeting,
  grootste,
  type Gedrag,
  type GordijnId,
  type GordijnScene,
  type LampSterkte,
  type StofId,
  type StoffenScene,
  type Verdeling,
} from '../zesde';
import type { BewijsGeheugen, BewijsMelding } from './bewijsOntvanger';
import type { Klasvraag } from './klasvraag';
import { VERDEEL_RIJEN, hoofdletter, type Terugkoppeling } from './tekstenMomenten';

const STOF_IDS: readonly StofId[] = STOFFEN.map((s) => s.id);
const GEDRAG_IDS = Object.keys(GEDRAG) as Gedrag[];
const AANTAL_BOLLETJES = 10;

// ─── Stoffen in de lichtstraal ───────────────────────────────────────────────

export type StoffenToestand = {
  /** De stof in de houder. */
  stof: StofId;
  /** De voorspelling van deze stof: 10 lichtbolletjes verdeeld over reflecteren (terug), doorlaten (door) en absorberen (blijft). */
  verdeling: Verdeling;
  /** Van welke stoffen is al gemeten (of getoond): alleen dan gaat de zaklamp aan. */
  gemeten: Readonly<Partial<Record<StofId, true>>>;
  /** Per stof of de eerste voorspelling klopte (het grootste bakje). De eerste voorspelling per stof telt. */
  voorspeld: Readonly<Partial<Record<StofId, boolean>>>;
  /** Wat het kind in de tabel koos; een stof zonder keuze staat er niet in. */
  sortering: Readonly<Partial<Record<StofId, Gedrag>>>;
  terugkoppeling: Terugkoppeling | null;
  /** De zin voor de schermlezer na elke verandering van de verdeling: 'Doorlaten (gaat erdoor): 3. Nog te verdelen: 7.' */
  melding: string | null;
  /** Wat de oefening aan bewijs opleverde: '6-stoffen' (het laatste telt) en '6-voorspel' (eenmalig, zodra er vier stoffen voorspeld zijn). */
  bewijzen: Readonly<Record<string, BewijsGeheugen>>;
};

export type StoffenActie =
  | { type: 'kies'; stof: StofId }
  | { type: 'meer'; rij: keyof Verdeling }
  | { type: 'minder'; rij: keyof Verdeling }
  /** De knop Meet: de verdeling moet 10 bolletjes zijn; dan gaat de zaklamp aan. */
  | { type: 'meet' }
  /** De uitkomst tonen zonder voorspelling (de klasvraag en de spatie op het bord). */
  | { type: 'toon' }
  /** Een keuze in de tabel; `gedrag` null is 'kies' (geen keuze). */
  | { type: 'sorteer'; stof: StofId; gedrag: Gedrag | null }
  | { type: 'nakijken' };

const LEGE_VERDELING: Verdeling = { terug: 0, door: 0, blijft: 0 };

export function beginStoffen(): StoffenToestand {
  return { stof: 'glas', verdeling: LEGE_VERDELING, gemeten: {}, voorspeld: {}, sortering: {}, terugkoppeling: null, melding: null, bewijzen: {} };
}

export const somVerdeling = (v: Verdeling): number => v.terug + v.door + v.blijft;
export const nogTeVerdelen = (t: StoffenToestand): number => AANTAL_BOLLETJES - somVerdeling(t.verdeling);

const GROOTSTE_TEKST: Readonly<Record<keyof Verdeling, string>> = { terug: 'reflecteren (terugkaatsen)', door: 'doorlaten', blijft: 'absorberen (in de stof)' };

export function stoffenReducer(t: StoffenToestand, a: StoffenActie): StoffenToestand {
  switch (a.type) {
    case 'kies':
      if (!STOF_IDS.includes(a.stof)) return t;
      // Een andere stof begint met een lege verdeling (de voorspelling begint leeg: niets is voorgevuld).
      return { ...t, stof: a.stof, verdeling: LEGE_VERDELING, melding: null };
    case 'meer':
    case 'minder': {
      const rij = VERDEEL_RIJEN.find((r) => r.sleutel === a.rij);
      if (!rij) return t;
      const nu = t.verdeling[rij.sleutel];
      if (a.type === 'meer' ? somVerdeling(t.verdeling) >= AANTAL_BOLLETJES : nu <= 0) return t;
      const verdeling = { ...t.verdeling, [rij.sleutel]: nu + (a.type === 'meer' ? 1 : -1) };
      return { ...t, verdeling, melding: `${hoofdletter(rij.tekst)}: ${verdeling[rij.sleutel]}. Nog te verdelen: ${AANTAL_BOLLETJES - somVerdeling(verdeling)}.` };
    }
    case 'meet': {
      const som = somVerdeling(t.verdeling);
      if (som !== AANTAL_BOLLETJES) {
        return {
          ...t,
          terugkoppeling: { soort: 'warn', titel: 'Verdeel eerst alle 10 lichtbolletjes.', uitleg: `Nog te verdelen: ${AANTAL_BOLLETJES - som}. Pas daarna gaat de zaklamp aan.` },
        };
      }
      const s = STOFFEN.find((x) => x.id === t.stof) as (typeof STOFFEN)[number];
      const echt = grootste(bolletjes(s));
      const ok = grootste(t.verdeling) === echt;
      // De eerste voorspelling per stof telt.
      const voorspeld = t.voorspeld[t.stof] === undefined ? { ...t.voorspeld, [t.stof]: ok } : t.voorspeld;
      const bewijzen: Record<string, BewijsGeheugen> = { ...t.bewijzen };
      const aantal = Object.keys(voorspeld).length;
      // '6-voorspel' wordt één keer vastgelegd, zodra er vier stoffen voorspeld zijn, en verandert daarna niet meer.
      if (aantal >= 4 && !bewijzen['6-voorspel']) {
        const goed = Object.values(voorspeld).filter(Boolean).length;
        bewijzen['6-voorspel'] = { juist: goed >= 3, fout: null };
      }
      return {
        ...t,
        gemeten: { ...t.gemeten, [t.stof]: true },
        voorspeld,
        bewijzen,
        terugkoppeling: ok
          ? { soort: 'ok', titel: 'Je voorspelling klopte grotendeels.', uitleg: 'Kijk of er nog bolletjes in een ander bakje zitten: een stof doet vaak meer dan één ding.' }
          : { soort: 'warn', titel: 'Kijk naar de meters.', uitleg: `Bij ${s.naam} gaat het meeste licht naar "${GROOTSTE_TEKST[echt]}".` },
      };
    }
    case 'toon':
      return t.gemeten[t.stof] ? t : { ...t, gemeten: { ...t.gemeten, [t.stof]: true } };
    case 'sorteer': {
      if (!STOF_IDS.includes(a.stof)) return t;
      if (a.gedrag !== null && !GEDRAG_IDS.includes(a.gedrag)) return t;
      if ((t.sortering[a.stof] ?? null) === a.gedrag) return t;
      const sortering = { ...t.sortering };
      if (a.gedrag === null) delete sortering[a.stof];
      else sortering[a.stof] = a.gedrag;
      return { ...t, sortering };
    }
    case 'nakijken': {
      const fout = STOFFEN.filter((s) => t.sortering[s.id] !== JUIST6[s.id]);
      const f = fout[0];
      if (!f) {
        return {
          ...t,
          terugkoppeling: {
            soort: 'ok',
            titel: 'Alles juist gesorteerd.',
            uitleg: 'Calqueerpapier laat een deel door en reflecteert (kaatst) een deel terug: het laat het licht verstrooid door.',
          },
          bewijzen: { ...t.bewijzen, '6-stoffen': { juist: true, fout: null } },
        };
      }
      const verwar = (f.id === 'alu' || f.id === 'spiegel') && t.sortering[f.id] === 'opslorpen';
      return {
        ...t,
        terugkoppeling: {
          soort: 'warn',
          titel: `Kijk ${f.naam} nog eens na.`,
          uitleg: verwar
            ? 'Glanzende stoffen absorberen (slorpen) weinig licht: kijk naar lichtmeter B opzij.'
            : 'Zet de stof in de lichtstraal en vergelijk meter A en meter B.',
        },
        bewijzen: { ...t.bewijzen, '6-stoffen': { juist: false, fout: verwar ? 'verwart reflecteren met absorberen' : 'sorteert een stof verkeerd' } },
      };
    }
    default:
      return t;
  }
}

/** Is de zaklamp aan voor de stof in de houder (er is gemeten of getoond)? */
export function isGemeten(t: StoffenToestand): boolean {
  return !!t.gemeten[t.stof];
}

export function stoffenBewijzen(t: StoffenToestand): BewijsMelding[] {
  return Object.keys(t.bewijzen).map((id) => ({ id, juist: (t.bewijzen[id] as BewijsGeheugen).juist, fout: (t.bewijzen[id] as BewijsGeheugen).fout }));
}

export function stoffenScene(t: StoffenToestand): StoffenScene {
  return { scene: 'stoffen', stof: t.stof, gemeten: isGemeten(t) };
}

/** De zin voor wie het beeld niet ziet; zolang er niet gemeten is, verraadt ze niets. */
export function stoffenBeschrijving(t: StoffenToestand): string {
  return beschrijfStof(t.stof, isGemeten(t));
}

/** De lichtbolletjes zoals de meters ze tonen, voor de stof in de houder (de balkjes onder 'Lichtmeters'); null zolang er niet gemeten is. */
export function metersVan(t: StoffenToestand): Verdeling | null {
  return isGemeten(t) ? bolletjes(STOFFEN.find((s) => s.id === t.stof) as (typeof STOFFEN)[number]) : null;
}

const opsomming = (l: readonly string[]): string => (l.length > 1 ? `${l.slice(0, -1).join(', ')} of ${l[l.length - 1]}` : (l[0] ?? ''));

/** De klasvraag op het bord bij de stof in de houder: de keuzes zijn lang, dus de klas toont 1, 2 of 3. */
export function klasvraagStoffen(stof: StofId): Klasvraag {
  const opties = ['Doorlaten', 'Reflecteren (terugkaatsen)', 'Absorberen (opslorpen)'];
  const kort = opties.every((o) => o.length <= 8);
  const keuzes = opties.map((o, i) => (kort ? `${i + 1} (${o.toLowerCase()})` : String(i + 1)));
  return {
    tekst: 'Wat doet deze stof vooral met het licht?',
    opties,
    keuzes,
    uitleg: `Iedereen kiest eerst: ${opsomming(keuzes)}. Tik dan aan wat de klas het meest koos.`,
    juist: Object.keys(GEDRAG).indexOf(JUIST6[stof]),
    metVolgende: false,
  };
}

// ─── Onderzoek: welk gordijn houdt het meeste licht tegen? ───────────────────

export type PlanVerander = 'stof' | 'afstand' | 'lamp';
export type PlanGelijk = PlanVerander | 'meter';
export const PLAN_VERANDER: readonly PlanVerander[] = ['stof', 'afstand', 'lamp'];
export const PLAN_GELIJK: readonly PlanGelijk[] = ['stof', 'afstand', 'lamp', 'meter'];
const GORDIJN_IDS = Object.keys(GORDIJNEN) as GordijnId[];
/** Elk gordijn wordt zo vaak gemeten. */
export const METINGEN_PER_GORDIJN = 2;

export type GordijnToestand = {
  /** 0 Verkennen, 1 Onderzoek opzetten, 2 Onderzoek uitvoeren, 3 Concluderen, 4 Presenteren. */
  fase: 0 | 1 | 2 | 3 | 4;
  verander: PlanVerander | null;
  gelijk: Readonly<Record<PlanGelijk, boolean>>;
  /** Het gordijn voor de lamp; de proef staat altijd op 30 cm met de sterke lamp (zoals in het prototype). */
  gordijn: GordijnId;
  afstandCm: number;
  lamp: LampSterkte;
  /** De metingen in de volgorde van meten: wat lichtmeter M aanwees. */
  metingen: readonly { g: GordijnId; v: number }[];
  terugkoppeling: Terugkoppeling | null;
  /** '6-plan' (het laatste telt), '6-herhaal' (bij 'Verder: concluderen') en '6-cyclus' (bij de fase Presenteren). */
  bewijzen: Readonly<Record<string, BewijsGeheugen>>;
};

export type GordijnActie =
  /** 'Verder: onderzoek opzetten' (uit Verkennen) en 'Verder: concluderen' (uit Onderzoek uitvoeren, als elk gordijn twee keer gemeten is). */
  | { type: 'verder' }
  | { type: 'verander'; keuze: PlanVerander }
  | { type: 'gelijk'; keuze: PlanGelijk; aan: boolean }
  /** 'Mijn plan nakijken'. */
  | { type: 'nakijkenPlan' }
  /** 'Meet' of 'Herhaal' bij een gordijn. */
  | { type: 'meet'; gordijn: GordijnId }
  /** Het gordijn dat volgens het kind het meeste licht tegenhoudt. */
  | { type: 'kiesConclusie'; gordijn: GordijnId };

export function beginGordijn(): GordijnToestand {
  return {
    fase: 0,
    verander: null,
    gelijk: { stof: false, afstand: false, lamp: false, meter: false },
    gordijn: 'vitrage',
    afstandCm: 30,
    lamp: 'sterk',
    metingen: [],
    terugkoppeling: null,
    bewijzen: {},
  };
}

export const metingenVan = (t: GordijnToestand, g: GordijnId): readonly { g: GordijnId; v: number }[] => t.metingen.filter((m) => m.g === g);
/** Elk gordijn is twee keer gemeten: 'Verder: concluderen' kan en de proef is herhaalbaar. */
export const gordijnKlaar = (t: GordijnToestand): boolean => GORDIJN_IDS.every((g) => metingenVan(t, g).length >= METINGEN_PER_GORDIJN);

export function gordijnReducer(t: GordijnToestand, a: GordijnActie): GordijnToestand {
  switch (a.type) {
    case 'verder':
      if (t.fase === 0) return { ...t, fase: 1 };
      if (t.fase === 2 && gordijnKlaar(t)) return { ...t, fase: 3, bewijzen: { ...t.bewijzen, '6-herhaal': { juist: true, fout: null } } };
      return t;
    case 'verander':
      if (t.fase !== 1 || !PLAN_VERANDER.includes(a.keuze) || t.verander === a.keuze) return t;
      return { ...t, verander: a.keuze };
    case 'gelijk':
      if (t.fase !== 1 || !PLAN_GELIJK.includes(a.keuze) || typeof a.aan !== 'boolean' || t.gelijk[a.keuze] === a.aan) return t;
      return { ...t, gelijk: { ...t.gelijk, [a.keuze]: a.aan } };
    case 'nakijkenPlan': {
      if (t.fase !== 1) return t;
      if (t.verander !== 'stof') {
        return { ...t, terugkoppeling: { soort: 'warn', titel: 'Wat wil je te weten komen?', uitleg: 'De vraag gaat over de gordijnen. Dan verander je de stof, en niets anders.' } };
      }
      if (t.gelijk.stof) {
        return { ...t, terugkoppeling: { soort: 'warn', titel: 'Je kan de stof niet gelijk houden.', uitleg: 'De stof is net wat je verandert.' } };
      }
      if (!(t.gelijk.afstand && t.gelijk.lamp)) {
        return {
          ...t,
          terugkoppeling: {
            soort: 'warn',
            titel: 'Het is nog geen eerlijk onderzoek.',
            uitleg: 'Als de afstand of de zaklamp verandert, weet je niet of het verschil van de stof komt. Hou ze gelijk.',
          },
          bewijzen: { ...t.bewijzen, '6-plan': { juist: false, fout: 'verandert meer dan één ding' } },
        };
      }
      return {
        ...t,
        fase: 2,
        terugkoppeling: { soort: 'ok', titel: 'Een eerlijk onderzoek.', uitleg: 'Je verandert alleen de stof. De afstand en de zaklamp blijven gelijk.' },
        bewijzen: { ...t.bewijzen, '6-plan': { juist: true, fout: null } },
      };
    }
    case 'meet': {
      if (t.fase !== 2 || !GORDIJN_IDS.includes(a.gordijn) || metingenVan(t, a.gordijn).length >= METINGEN_PER_GORDIJN) return t;
      // Elke meting zet de proef terug op 30 cm met de sterke lamp, voor dit gordijn.
      return { ...t, gordijn: a.gordijn, afstandCm: 30, lamp: 'sterk', metingen: [...t.metingen, { g: a.gordijn, v: gordijnMeting(a.gordijn) }] };
    }
    case 'kiesConclusie': {
      if (t.fase !== 3 || !GORDIJN_IDS.includes(a.gordijn)) return t;
      if (a.gordijn !== 'verduister') {
        return {
          ...t,
          terugkoppeling: {
            soort: 'warn',
            titel: 'Kijk naar je metingen.',
            uitleg: 'Het beste gordijn laat het minst licht door: welke meting is het laagst?',
          },
        };
      }
      return {
        ...t,
        fase: 4,
        terugkoppeling: { soort: 'ok', titel: 'Juist besloten.', uitleg: 'Bij verduisteringsstof meet je bijna geen licht meer.' },
        bewijzen: { ...t.bewijzen, '6-cyclus': { juist: true, fout: null } },
      };
    }
    default:
      return t;
  }
}

export function gordijnBewijzen(t: GordijnToestand): BewijsMelding[] {
  return Object.keys(t.bewijzen).map((id) => ({ id, juist: (t.bewijzen[id] as BewijsGeheugen).juist, fout: (t.bewijzen[id] as BewijsGeheugen).fout }));
}

export function gordijnScene(t: GordijnToestand): GordijnScene {
  return { scene: 'gordijn', gordijn: t.gordijn };
}

/** De zin voor wie het beeld niet ziet: welk gordijn, welke lamp, en wat lichtmeter M wijst. */
export function gordijnBeschrijving(t: GordijnToestand): string {
  return beschrijfGordijn(t.gordijn, t.afstandCm, t.lamp);
}
