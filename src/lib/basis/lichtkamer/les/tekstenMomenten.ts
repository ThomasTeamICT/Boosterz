// De teksten van de oefeningen van het poppenhuis (einde kleuter) en het lichtlabo (einde 6de leerjaar), letterlijk uit het
// prototype (tools/prototypes/lichtkamer/lichtkamer.html, TAKEN.k en TAKEN[6]). Zuiver: alleen gegevens en kleine tekstfuncties.
// De teksten van het schaduwtheater (einde 4de) staan in ./teksten.

import { NAAM_VOORWERP, type Voorwerp } from '../schaduw';
import type { OefeningTekst } from './teksten';

export type KleuterOefening = 'wie-maakt-licht' | 'licht-bij-de-beer' | 'grote-en-kleine-schaduw';
export type ZesdeOefening = 'stoffen-in-de-lichtstraal' | 'onderzoek-gordijn';

/** De volgorde van de oefeningen van de kleuters, ook voor PageDown en PageUp op het bord (zoals TAKEN.k). */
export const OEFENING_VOLGORDE_K: readonly KleuterOefening[] = ['wie-maakt-licht', 'licht-bij-de-beer', 'grote-en-kleine-schaduw'];
/** De volgorde van de oefeningen van het 6de leerjaar (zoals TAKEN[6]). */
export const OEFENING_VOLGORDE_6: readonly ZesdeOefening[] = ['stoffen-in-de-lichtstraal', 'onderzoek-gordijn'];

/** Een oefeningtekst met ook het label van het canvas (voor de schermlezer), zoals `canvasLabel` in het prototype. */
export type OefeningTekstMoment = OefeningTekst & { canvasLabel: string };

/** Wat een oefening na een handeling zegt: een kop en een uitleg, in een kleur (groen, oranje of neutraal). Zoals `fb()` in het prototype. */
export type Terugkoppeling = { soort: 'ok' | 'warn' | 'info'; titel: string; uitleg: string | null };

export const hoofdletter = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Wat de voorleesstem zegt bij een terugkoppeling: de kop en de uitleg (het prototype zegt `titel + '. ' + uitleg`). Eindigt de
 * kop al op een leesteken, dan komt er geen punt achter (anders leest de stem 'schaduw!.').
 */
export function zegTerugkoppeling(tk: Terugkoppeling): string {
  const kop = /[.!?]$/.test(tk.titel) ? tk.titel : `${tk.titel}.`;
  return tk.uitleg ? `${kop} ${tk.uitleg}` : kop;
}

/** `voorwerp`: het voorwerp van de schaduwoefening, voor het label van het canvas (het poppenhuis kent alleen 'Grote en kleine schaduw' ermee). */
export function oefeningTekstKleuter(oefening: KleuterOefening, voorwerp: Voorwerp = 'boom'): OefeningTekstMoment {
  switch (oefening) {
    case 'wie-maakt-licht':
      return {
        titel: 'Wie maakt licht?',
        hint: 'Tik op wat licht maakt',
        stappen: ['Het is donker in de kamer.', 'Tik op de dingen die licht maken.', 'Kijk naar de spiegel en de bal als de lampen branden.'],
        zeg: 'Het is donker. Tik op de dingen die licht maken.',
        canvasLabel: 'Lichtkamer. Op de tafel staan een lamp, een kaars, een spiegel, een zaklamp en een glimmende bal. Tik op een voorwerp, of gebruik de knoppen bij de oefening.',
      };
    case 'licht-bij-de-beer':
      return {
        titel: 'Breng licht bij de beer',
        hint: 'Draai de spiegel',
        stappen: ['De beer zit in het donker.', 'Draai de spiegel tot het licht bij de beer komt.', 'Vertel: hoe komt het licht bij de beer?'],
        zeg: 'De beer zit in het donker. Draai de spiegel, tot het licht bij de beer komt.',
        canvasLabel: 'Lichtkamer. Een zaklamp schijnt op een spiegel. De beer zit in het donker. Pijltje links en rechts draaien de spiegel.',
      };
    case 'grote-en-kleine-schaduw':
      return {
        titel: 'Grote en kleine schaduw',
        hint: 'Zet de zaklamp dichterbij of verder',
        stappen: ['Maak de schaduw heel groot.', 'Maak de schaduw nu heel klein.', 'Vertel: wat deed je met de zaklamp?'],
        zeg: 'Maak de schaduw heel groot.',
        canvasLabel: `Lichtkamer. Een zaklamp schijnt op het ${NAAM_VOORWERP[voorwerp]} voor een scherm. Pijltje omhoog zet de zaklamp dichterbij, pijltje omlaag verder weg.`,
      };
  }
}

export function oefeningTekst6(oefening: ZesdeOefening): OefeningTekstMoment {
  switch (oefening) {
    case 'stoffen-in-de-lichtstraal':
      return {
        titel: 'Stoffen in de lichtstraal',
        hint: 'Kies een stof in het paneel',
        stappen: [
          'Kies een stof. Voorspel: verdeel 10 lichtbolletjes over reflecteren (terugkaatsen), doorlaten en absorberen (opslorpen).',
          'Druk op Meet: de zaklamp gaat aan. Vergelijk met de lichtmeters achter en opzij.',
          'Sorteer elke stof: wat doet ze vooral?',
        ],
        zeg: 'Kies een stof en zet ze in de lichtstraal. Kijk naar de lichtmeters.',
        canvasLabel: 'Lichtkamer. Een zaklamp schijnt op een stof in een houder. Lichtmeter A staat erachter, lichtmeter B opzij. Kies de stof met de knoppen bij de oefening.',
      };
    case 'onderzoek-gordijn':
      return {
        titel: 'Onderzoek: welk gordijn houdt het meeste licht tegen?',
        hint: 'Volg de stappen in het paneel',
        stappen: [
          'Verkennen: wat wil je weten?',
          'Opzetten: wat verander je, wat hou je gelijk?',
          'Uitvoeren: meet en herhaal.',
          'Concluderen en presenteren.',
        ],
        zeg: 'Welk gordijn houdt het meeste licht tegen? Zet je onderzoek op.',
        canvasLabel: 'Lichtkamer. Een zaklamp schijnt op een gordijnstaal. Achter het gordijn hangt lichtmeter M. Volg de stappen bij de oefening.',
      };
  }
}

// ─── Kleine teksten van het paneel, letterlijk uit het prototype, zodat de panelen ze niet overtikken ──────────────────

/** De grote knop bij elke oefening en elke checkvraag van de kleuters: ze leest altijd voor, ook als Voorlezen uit staat. */
export const HOOR_NOG_EENS = 'Hoor het nog eens';
/** De knop die op het gedeelde toestel in de hoek alles wist (lk.html, paneelCheck). */
export const OPNIEUW_ANDER_KIND = 'Opnieuw (ander kind)';
/** 'Breng licht bij de beer': de knop in de prikkelarme stand, in plaats van de verhuis na 2,4 seconden. */
export const BEER_VERDER_KNOP = 'Verder: de beer verhuist';
/** De kaart "Voor de leerkracht" bij 'Breng licht bij de beer' (niet op het bord): wat de leerkracht in de kring beluistert. */
export const KRING_KAART = {
  titel: 'Voor de leerkracht',
  tekst: 'Luister in het kringgesprek. Gebruikt het kind de woorden licht, spiegel en terugkaatsen om uit te leggen hoe het licht bij de beer komt?',
  knop: 'Het kind zei het met licht, spiegel, terugkaatsen',
} as const;

/** De drie rijen van de verdeling van 'Stoffen in de lichtstraal' (de lichtbolletjes): wat de rij zegt en bij welke meter ze hoort. */
export const VERDEEL_RIJEN = [
  { sleutel: 'terug', tekst: 'reflecteren (kaatst terug)', meter: 'Gereflecteerd (meter B)' },
  { sleutel: 'door', tekst: 'doorlaten (gaat erdoor)', meter: 'Doorgelaten (meter A)' },
  { sleutel: 'blijft', tekst: 'absorberen (blijft in de stof)', meter: 'Geabsorbeerd (rest)' },
] as const;

/** De teksten van de vijf fasen van 'Onderzoek: welk gordijn houdt het meeste licht tegen?'. */
export const GORDIJN_FASEN = ['Verkennen', 'Onderzoek opzetten', 'Onderzoek uitvoeren', 'Concluderen', 'Presenteren'] as const;
export const GORDIJN_PANEEL = {
  verkennen: {
    kop: 'Verkennen',
    verhaal: 'Juf Lies wil een gordijn voor de klas dat het zonlicht goed tegenhoudt. Er zijn drie stoffen: vitrage, katoen en verduisteringsstof.',
    vraagKop: 'Onderzoeksvraag: ',
    vraag: 'Welk gordijn houdt het meeste licht tegen?',
    verder: 'Verder: onderzoek opzetten',
  },
  opzetten: {
    veranderKop: 'Wat verander je?',
    verander: [
      { sleutel: 'stof', tekst: 'De stof van het gordijn' },
      { sleutel: 'afstand', tekst: 'De afstand van de zaklamp' },
      { sleutel: 'lamp', tekst: 'De sterkte van de zaklamp' },
    ],
    gelijkKop: 'Wat hou je gelijk?',
    gelijk: [
      { sleutel: 'stof', tekst: 'de stof' },
      { sleutel: 'afstand', tekst: 'de afstand (30 cm)' },
      { sleutel: 'lamp', tekst: 'dezelfde zaklamp, even sterk' },
      { sleutel: 'meter', tekst: 'de plaats van de lichtmeter' },
    ],
    nakijken: 'Mijn plan nakijken',
  },
  uitvoeren: {
    kop: 'Meten en herhalen',
    uitleg: 'De lichtmeter M hangt achter het gordijn. Hoe minder licht hij meet, hoe beter het gordijn licht tegenhoudt. Meet elk gordijn twee keer.',
    herhaalbaar: 'Je kreeg twee keer hetzelfde: je proef is herhaalbaar.',
    verder: 'Verder: concluderen',
  },
  concluderen: { kop: 'Welk gordijn houdt het meeste licht tegen?' },
  presenteren: {
    kop: 'Presenteren',
    intro: 'Zeg het in één zin aan de klas, bijvoorbeeld:',
    zin: '"Verduisteringsstof houdt het meeste licht tegen. We veranderden alleen de stof en we maten twee keer."',
    nabespreking: 'Vraag in de nabespreking: wat zou er gebeuren als je bij het tweede gordijn de zaklamp dichterbij zet?',
  },
} as const;
