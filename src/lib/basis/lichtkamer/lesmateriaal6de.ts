// Spiekkaart voor de leerkracht bij de Lichtkamer, lichtlabo, 5de en 6de leerjaar (LM-5 in
// docs/basisonderwijs/LICHTKAMER-MOMENTEN.md). Zelfde formaat als SPIEKKAART van het 4de (lesmateriaal.ts).
//
// Bronnen:
// - het lesverloop, het materiaal en de tips: het goedgekeurde prototype (tools/prototypes/lichtkamer/lichtkamer.html,
//   LESSEN[6], het materiaal bij 'Lesverloop', de stappen, `zeg`, de terugkoppeling en de fasen van TAKEN[6], de tip bij
//   'Wat de fouten vertellen');
// - hoe een kind van het 6de werkt: "Wat erbij komt per moment" in LICHTKAMER-MOMENTEN.md (klasvraag bij de stoffen op
//   het bord, daarna de eigen Chromebook);
// - de antwoorden: de lichtlogica van LM-1 (zesde.ts, checks.ts); lesmateriaalMomenten.test.ts rekent ze na;
// - oefeningen, bewijzen en foutpatronen: hun id in manifest v1, pakket LK6 (src/lib/basis/bewijs/lichtkamerManifest.ts);
// - de doelen: DOELKAART_6 (de zin in kindertaal en 'zo zie je het'); de tekst van een doel komt via vulSpiekkaart uit de set.
//
// Zoals Z14 beslist: geen meetblad en geen observatieblad voor dit moment, alleen een spiekkaart.
// Zuiver: alleen gegevens, geen import van buiten deze map.

import type { Antwoord, DoelVerwijzing, Fase, FoutRij, GoVerwijzing, PlanBRij, Spiekkaart, ZesdeLesOefening } from './lesmateriaal';
import { DOELKAART_6 } from './zesde';

/** De namen van de oefeningen zoals op de tegels van het kindscherm (lk.html, TAKEN[6]). */
export const OEFENING_TITEL_6: Readonly<Record<ZesdeLesOefening, string>> = {
  'stoffen-in-de-lichtstraal': 'Stoffen in de lichtstraal',
  'onderzoek-gordijn': 'Onderzoek: welk gordijn houdt het meeste licht tegen?',
};

const SET = 'ODS_3409';

/** Leerplandoelen van het GO! die het GO! zelf aan elk minimumdoel koppelt (public/basis/go/bij-minimumdoel/3.json), voor 10 tot 12 jaar. */
const GO_6: Readonly<Record<(typeof DOELKAART_6)[number]['id'], readonly GoVerwijzing[]>> = {
  '92833': [{ code: 'WT.346' }, { code: 'WT.347' }],
  '92836': [{ code: 'WT.411' }],
  '92849': [{ code: 'WT.410' }, { code: 'WT.411' }],
};

const DOELEN: readonly DoelVerwijzing[] = DOELKAART_6.map((d) => ({ set: SET, id: d.id, kind: d.kind, zie: d.zie, go: GO_6[d.id] }));

const FASEN: readonly Fase[] = [
  {
    van: 0,
    tot: 5,
    titel: 'Start met echt materiaal',
    plek: 'klas',
    oefeningen: [],
    doe: ['Houd een glasplaatje, aluminiumfolie en zwart karton voor de zaklamp.'],
    zeg: 'Wat gebeurt er met het licht?',
  },
  {
    van: 5,
    tot: 15,
    titel: 'Samen op het bord',
    plek: 'bord',
    oefeningen: ['stoffen-in-de-lichtstraal'],
    doe: [
      'Kies een stof. Open de klasvraag: iedereen toont 1, 2 of 3 met de vingers. Toon dan de uitkomst en wijs meter A (erachter) en meter B (opzij) aan.',
      'Doe zo een paar stoffen. Druk niet op PageDown: dat opent het onderzoek.',
    ],
    zeg: 'Eerst voorspellen, dan meten. Wat doet deze stof vooral met het licht?',
  },
  {
    van: 15,
    tot: 40,
    titel: 'Op de Chromebook, apart of in duo',
    plek: 'chromebook',
    oefeningen: ['onderzoek-gordijn'],
    doe: [
      'Link: Smartschool of QR-code. Geen naam nodig.',
      'Vijf stappen: verkennen, opzetten, uitvoeren, concluderen, presenteren.',
      'Na het opzetten: Mijn plan nakijken.',
      'Uitvoeren: elk gordijn twee keer meten, met Meet en Herhaal.',
      'Wie klaar is: Stoffen in de lichtstraal zelf, of met echte stoffen.',
    ],
    zeg: 'Wat wil je weten? Wat verander je, en wat hou je gelijk?',
  },
  {
    van: 40,
    tot: 45,
    titel: 'Check',
    plek: 'chromebook',
    oefeningen: [],
    doe: ['Drie vragen. Het eerste antwoord telt: help niet.', 'Daarna Wat ik al kan: kijk mee.'],
  },
  {
    van: 45,
    tot: 50,
    titel: 'Presenteren',
    plek: 'klas',
    oefeningen: [],
    doe: ['Elk kind of duo zegt zijn conclusie in één zin, met wat het gelijk hield.'],
    zeg: 'Wat zou er gebeuren als je bij het tweede gordijn de zaklamp dichterbij zet?',
  },
];

const ANTWOORDEN: readonly Antwoord[] = [
  {
    waar: 'stoffen-in-de-lichtstraal',
    bewijzen: ['6-stoffen', '6-voorspel'],
    regels: [
      'Doorlaten: glas, calqueerpapier. Reflecteren: wit karton, aluminiumfolie, spiegel. Absorberen: zwart karton. Wit karton kaatst ook terug, maar alle kanten op.',
      'Bolletjes van de 10 (B terug, A door, rest opgeslorpt): glas 1-9-0, calqueerpapier 4-5-1, wit karton 8-0-2, zwart karton 1-0-9, aluminiumfolie 8-0-2, spiegel 9-0-1.',
      'Een voorspelling klopt als het grootste bakje klopt. De eerste per stof telt; 3 goed van de eerste 4 stoffen is juist.',
    ],
  },
  {
    waar: 'onderzoek-gordijn',
    bewijzen: ['6-cyclus', '6-plan', '6-herhaal'],
    regels: [
      'Plan: verander alleen de stof. Vink aan: de afstand (30 cm) en dezelfde zaklamp, even sterk. De lichtmeter mag erbij, de stof niet.',
      'Meter M, twee keer hetzelfde: vitrage 70, katoen 32, verduisteringsstof 2.',
      'Conclusie: verduisteringsstof houdt het meeste licht tegen.',
      'Nabespreking: meer licht op de meter (katoen op 10 cm: 288 in plaats van 32). Stof en afstand veranderen dan samen: geen eerlijke proef.',
    ],
  },
  {
    waar: 'check',
    bewijzen: ['6c1', '6c2', '6c3'],
    regels: ['Vraag 1: het laat licht door. Vraag 2: zwart karton. Vraag 3: twee gordijnen, dezelfde zaklamp, allebei op 30 cm.'],
  },
];

const FOUTEN: readonly FoutRij[] = [
  {
    foutpatroon: 'reflecteren-absorberen',
    bewijzen: ['6-stoffen', '6c2'],
    zieJe: 'Glanzende stoffen absorberen (slorpen) weinig licht: kijk naar lichtmeter B opzij.',
    zeg: 'Aluminiumfolie en een spiegel kaatsen het meeste licht terug. Ze slorpen weinig op. Zwart karton slorpt het meeste op.',
    doe: 'Meet aluminiumfolie en zwart karton na elkaar. Vergelijk meter B.',
  },
  {
    foutpatroon: 'stof-verkeerd',
    bewijzen: ['6-stoffen'],
    zieJe: 'Zet de stof in de lichtstraal en vergelijk meter A en meter B.',
    zeg: 'Meter A staat achter de stof: dat licht gaat erdoor. Meter B staat opzij: dat licht kaatst terug. De rest slorpt de stof op.',
    doe: 'Laat de stof meten en wijs de meters aan.',
  },
  {
    foutpatroon: 'meer-dan-een-ding',
    bewijzen: ['6-plan', '6c3'],
    zieJe: 'Het is nog geen eerlijk onderzoek.',
    zeg: 'Verandert de zaklamp mee, dan weet je niet of het verschil van de stof komt.',
    doe: 'Laat het in duo een plan maken: wat verander je, wat hou je gelijk?',
  },
  {
    foutpatroon: 'glas-reflecteert',
    bewijzen: ['6c1'],
    zeg: 'Glas kaatst een beetje licht terug, maar het meeste gaat erdoor. Daarom komt er veel licht achter het glas. Calqueerpapier laat ook licht door, maar verstrooid: je kijkt er niet door.',
    doe: 'Meet glas en kijk naar meter A, erachter.',
  },
  {
    foutpatroon: 'glas-absorbeert',
    bewijzen: ['6c1'],
    zeg: 'Glas slorpt bijna geen licht op. Het meeste licht gaat erdoor.',
    doe: 'Houd het glasplaatje voor de zaklamp: erachter is het bijna even licht.',
  },
  {
    foutpatroon: 'doorlaten-absorberen',
    bewijzen: ['6c2'],
    zeg: 'Calqueerpapier laat een deel van het licht door: meter A wijst iets aan. Zwart karton laat niets door en kaatst bijna niets terug: het licht blijft in het karton.',
    doe: 'Meet beide en kijk naar meter A én meter B.',
  },
  {
    foutpatroon: 'andere-vraag',
    bewijzen: ['6c3'],
    zeg: 'De vraag gaat over gordijnen: vergelijk gordijnen, niet afstanden.',
    doe: 'Lees samen de vraag van Lotte nog eens.',
  },
];

const PLAN_B: readonly PlanBRij[] = [
  { storing: 'De kijkdoos laadt niet', doe: 'Echte stoffen, een zaklamp en gordijnstof. De check werkt wel.' },
  { storing: 'Tik om de kijkdoos opnieuw te laden', doe: 'Tik erop en wacht even.' },
  { storing: 'De link opent niet', doe: 'QR-code op het bord, of de link in Smartschool. Anders: echt materiaal.' },
  { storing: 'Het netwerk valt weg', doe: 'Gebruik alleen het bord en echt materiaal. Werkt de app nog op de Chromebooks: doe de check.' },
  { storing: 'Een Chromebook valt uit', doe: 'In duo werken.' },
  { storing: 'Een kind zit vast', doe: 'Stoffen: Meet en vergelijk de meters. Onderzoek: wat verander je, wat hou je gelijk?' },
  { storing: 'Je komt tijd tekort', doe: 'Doe zeker de check en het presenteren.' },
];

export const SPIEKKAART_6: Spiekkaart = {
  titel: 'Lichtkamer: lichtlabo',
  ondertitel: 'Spiekkaart, 5de en 6de leerjaar, 50 minuten. Geen namen, niets bewaard.',
  noot: 'Met een 5de leerjaar werk je naar deze doelen toe. Ze gelden voor het einde van het 6de leerjaar.',
  doelen: DOELEN,
  materiaal: 'Zaklampen, een glasplaatje, calqueerpapier, wit en zwart karton, aluminiumfolie, een spiegeltje, drie stukjes gordijnstof.',
  fasen: FASEN,
  antwoorden: ANTWOORDEN,
  fouten: FOUTEN,
  planB: PLAN_B,
  goTerInfo: {
    zin: 'Ter info: leerplandoelen die het GO! zelf aan deze doelen koppelt. Het GO! voorziet deze les niet zo. Aan 92833 koppelt het GO! alleen doelen over reflecteren, niet over doorlaten of absorberen.',
    goVak: 'WT',
  },
};
