// Spiekkaart voor de leerkracht bij de Lichtkamer, poppenhuis van Beer, einde 3de kleuterklas (LM-5 in
// docs/basisonderwijs/LICHTKAMER-MOMENTEN.md). Zelfde formaat als SPIEKKAART van het 4de (lesmateriaal.ts).
//
// Bronnen:
// - het lesverloop, het materiaal en de tips: het goedgekeurde prototype (tools/prototypes/lichtkamer/lichtkamer.html,
//   LESSEN.k, het materiaal bij 'Lesverloop', de stappen en `zeg` van TAKEN.k, de tip bij 'Wat de fouten vertellen');
// - wie wat bedient: "Wat erbij komt per moment" in LICHTKAMER-MOMENTEN.md (kring, bord, hoek, check, terugblik);
// - de antwoorden: de lichtlogica van LM-1 (kleuter.ts, checks.ts); lesmateriaalMomenten.test.ts rekent ze na;
// - oefeningen, bewijzen en foutpatronen: hun id in manifest v1, pakket LKK (src/lib/basis/bewijs/lichtkamerManifest.ts);
// - de doelen: DOELKAART_K (de zin in kindertaal en 'zo zie je het'); de tekst van een doel komt via vulSpiekkaart uit de set.
//
// Zoals Z14 beslist: geen meetblad en geen observatieblad voor dit moment, alleen een spiekkaart.
// Zuiver: alleen gegevens, geen import van buiten deze map.

import { DOELKAART_K } from './kleuter';
import type { Antwoord, DoelVerwijzing, Fase, FoutRij, GoVerwijzing, KleuterLesOefening, PlanBRij, Spiekkaart } from './lesmateriaal';

/** De namen van de oefeningen zoals op de tegels van het kindscherm (lk.html, TAKEN.k). */
export const OEFENING_TITEL_K: Readonly<Record<KleuterLesOefening, string>> = {
  'wie-maakt-licht': 'Wie maakt licht?',
  'licht-bij-de-beer': 'Breng licht bij de beer',
  'grote-en-kleine-schaduw': 'Grote en kleine schaduw',
};

const SET = 'ODS_3410';

/** Leerplandoelen van het GO! die het GO! zelf aan elk minimumdoel koppelt (public/basis/go/bij-minimumdoel/3.json), voor 4 tot 6 jaar. */
const GO_K: Readonly<Record<(typeof DOELKAART_K)[number]['id'], readonly GoVerwijzing[]>> = {
  '92730': [{ code: 'WT.334' }, { code: 'WT.335' }],
  '92729': [{ code: 'WT.342' }, { code: 'WT.344' }],
  '92734': [{ code: 'WT.400' }, { code: 'WT.401' }],
  '92735': [{ code: 'WT.398' }, { code: 'WT.399' }],
};

const DOELEN: readonly DoelVerwijzing[] = DOELKAART_K.map((d) => ({ set: SET, id: d.id, kind: d.kind, zie: d.zie, go: GO_K[d.id] }));

const FASEN: readonly Fase[] = [
  {
    van: 0,
    tot: 5,
    titel: 'Kring met echt materiaal',
    plek: 'klas',
    oefeningen: [],
    doe: ['Maak het donker. Richt een zaklamp op een spiegel en doe ze uit. Maakt de spiegel zelf licht?'],
    zeg: 'Wat geeft licht? Wijs maar.',
  },
  {
    van: 5,
    tot: 15,
    titel: 'Samen op het bord',
    plek: 'bord',
    oefeningen: ['wie-maakt-licht', 'licht-bij-de-beer'],
    doe: [
      'Wie maakt licht?: duim omhoog of omlaag. Eén kind tikt, of jij.',
      'Bij de beer: de klas wijst waar het licht heen moet. Eén kind draait de spiegel.',
      'PageDown opent de volgende oefening.',
    ],
    zeg: 'Duim omhoog: dat maakt licht. Duim omlaag: dat maakt geen licht.',
  },
  {
    van: 15,
    tot: 30,
    titel: 'In de hoek, één kind of een duo tegelijk',
    plek: 'chromebook',
    oefeningen: ['grote-en-kleine-schaduw'],
    doe: [
      'Open de kindlink op het toestel. Geen naam. Voorlezen staat aan.',
      'Een kind mag daar ook de beer doen. Na Weer gelukt!: laat het vertellen hoe het licht bij de beer komt. Hoor je licht, spiegel en terugkaatsen? Tik op Het kind zei het met licht, spiegel, terugkaatsen.',
      'De anderen spelen in de ontdekhoek met echte zaklampen en spiegels.',
    ],
    zeg: 'Maak de schaduw heel groot. Maak ze nu heel klein. Wat deed je met de zaklamp?',
  },
  {
    van: 30,
    tot: 35,
    titel: 'Check in de hoek',
    plek: 'chromebook',
    oefeningen: [],
    doe: [
      'Elk kind alleen: drie prentvragen, voorgelezen. Het eerste antwoord telt: help niet.',
      'Kijk mee bij Wat ik al kan. Tik dan op Opnieuw (ander kind).',
      'Niet iedereen geweest? De hoek blijft een paar dagen open.',
    ],
  },
  {
    van: 35,
    tot: 40,
    titel: 'Terugblik in de kring',
    plek: 'klas',
    oefeningen: [],
    doe: ['Goed antwoord: de spiegel kaatst het licht van de zaklamp naar de beer.', 'Luister naar de woorden licht, spiegel en terugkaatsen.'],
    zeg: 'Hoe kwam het licht bij de beer?',
  },
];

const ANTWOORDEN: readonly Antwoord[] = [
  {
    waar: 'wie-maakt-licht',
    bewijzen: ['k-bronnen'],
    regels: [
      'Licht maken: de lamp, de kaars en de zaklamp. De spiegel en de glimmende bal maken zelf geen licht.',
      'Juist als het kind niet op de spiegel of de bal tikte voordat alle drie branden.',
    ],
  },
  {
    waar: 'licht-bij-de-beer',
    bewijzen: ['k-spiegel', 'k-kring'],
    regels: [
      'Eerste beer: vier keer Draai rechts. Na de verhuis: twee keer Draai links.',
      'De knop voor de kring: zie In de hoek.',
    ],
  },
  {
    waar: 'grote-en-kleine-schaduw',
    bewijzen: ['k-schaduw'],
    regels: ['Groot: zo\'n vijf keer Dichterbij. Klein: daarna vijf à zes keer Verder weg.', 'Hoe dichter de lamp, hoe groter de schaduw.'],
  },
  {
    waar: 'check',
    bewijzen: ['kc1', 'kc2', 'kc3'],
    regels: ['Vraag 1: de kaars. Vraag 2: rechts. Vraag 3: met een spiegel.'],
  },
];

const FOUTEN: readonly FoutRij[] = [
  {
    foutpatroon: 'glimmen-is-licht',
    bewijzen: ['k-bronnen', 'kc1'],
    zieJe: 'De spiegel maakt zelf geen licht.',
    zeg: 'Een spiegel maakt zelf geen licht. Hij kaatst het licht van de lamp terug. De bal glimt alleen als er licht op valt.',
    doe: 'Maak het donker. Glimt de spiegel als de zaklamp uit is? Richt de zaklamp er dan op. Vraag: waar komt dat licht vandaan?',
  },
  {
    foutpatroon: 'schaduw-kant-lamp',
    bewijzen: ['kc2'],
    zeg: 'Het licht komt van de lamp. Het boompje houdt het licht tegen. Achter het boompje, aan de andere kant dan de lamp, is de schaduw.',
    doe: 'Zet de echte zaklamp links van het boompje. Waar komt de schaduw? Doe het daarna rechts.',
  },
  {
    foutpatroon: 'geen-spiegel',
    bewijzen: ['kc3'],
    zeg: 'Een spiegel kaatst het licht netjes één kant op, naar de beer. Een bal of een boek kaatst het alle kanten op: dan komt er te weinig licht bij de beer.',
    doe: 'Laat het kind met een echte zaklamp en een spiegel licht op de knuffelbeer brengen. Laat het ook de bal of een boek proberen en vraag: waar gaat het licht heen?',
  },
];

const PLAN_B: readonly PlanBRij[] = [
  { storing: 'De kijkdoos laadt niet', doe: 'Werk met een echte zaklamp, een spiegel, een knuffelbeer en het boompje. De check werkt wel.' },
  { storing: 'Tik om de kijkdoos opnieuw te laden', doe: 'Tik erop en wacht even.' },
  { storing: 'Het toestel leest niet voor', doe: 'Tik eerst één keer op het scherm. Lukt het nog niet: lees zelf voor, of laat een kind dat leest voorlezen.' },
  { storing: 'Het volgende kind ziet het werk van het vorige', doe: 'Tik op Opnieuw (ander kind). Dat wist alles.' },
  { storing: 'Het netwerk valt weg', doe: 'Gebruik alleen het bord. In de hoek: echte zaklampen, spiegels en het boompje.' },
  { storing: 'Het toestel in de hoek valt uit', doe: 'Werk in de hoek met echte zaklampen, spiegels en het boompje.' },
  { storing: 'Een kind zit vast', doe: 'Tik op Hoor het nog eens of Lichtstralen tonen, of doe het één keer samen voor.' },
  { storing: 'Je komt tijd tekort', doe: 'Doe zeker de terugblik in de kring. De check kan later in de hoek.' },
];

export const SPIEKKAART_K: Spiekkaart = {
  titel: 'Lichtkamer: poppenhuis',
  ondertitel: 'Spiekkaart, 3de kleuterklas, 40 minuten. Geen namen, niets bewaard.',
  noot: 'Doelen voor het einde van de 3de kleuterklas, na te streven voor de kinderen als groep.',
  doelen: DOELEN,
  materiaal: 'Zaklampen, spiegels, een knuffelbeer, een kartonnen boompje, een toestel in de hoek.',
  fasen: FASEN,
  antwoorden: ANTWOORDEN,
  fouten: FOUTEN,
  planB: PLAN_B,
  goTerInfo: {
    zin: 'Ter info: leerplandoelen die het GO! zelf aan deze doelen koppelt. Het GO! voorziet deze les niet zo. Aan 92730 koppelt het GO! geen doel over de spiegel.',
    goVak: 'WT',
  },
};
