// Het register van de losse bordlessen van het deel basisonderwijs: kant-en-klare uitleg op het bord die aan een
// minimumdoel hangt, niet aan een lesplan van het GO! (dat is het aanbod, src/lib/basis/go/aanbod.ts).
//
// Het lesbestand staat in public/basis/bordlessen/<bestand> en heeft dezelfde vorm als een bordles uit het aanbod
// ({ soort: 'bordles', titel, config }). De doelen staan hier met hun set en hun vaste nummer, niet met hun tekst: de tekst
// komt letterlijk uit de officiële set. bordlessen.test.ts bewaakt dat elk bestand bestaat en klopt, dat elk bestand in
// de map hier staat en dat elk doel in zijn set bestaat.
//
// Zuiver en klein (geen React, geen opslag, nergens de klok): de padlezer leest een bordles-id als losse slug en kent dit
// register niet, zodat het chunk van BasisDeel er niets van meeneemt.

import type { LeerjaarBasis, SoortBasis } from './kalender';

export interface BordlesDoel {
  /** De set waaruit de tekst komt ('ODS_3406'). */
  set: string;
  /** Het vaste nummer van het doel in de API, als tekst. */
  id: string;
  /** De code van het doel ('2.2.25'), voor de verborgen linktekst als de set niet geladen is; bordlessen.test.ts vergelijkt ze met de set. */
  code: string;
}

export interface LosseBordles {
  /** Kleine letters, cijfers en streepjes: het staat in het adres (#/basis/bordles/<id>). */
  id: string;
  titel: string;
  /** Een korte regel onder de titel op de tegel: 'wiskunde, 3de en 4de leerjaar'. */
  ondertitel: string;
  soort: SoortBasis;
  /** De leerjaren waarvoor de les bedoeld is; de tegel staat op de pagina van elk van die leerjaren. */
  leerjaren: readonly LeerjaarBasis[];
  doelen: readonly BordlesDoel[];
  /** Het bestand in public/basis/bordlessen/. */
  bestand: string;
}

export const BORDLESSEN: readonly LosseBordles[] = [
  {
    id: 'cijferend-optellen',
    titel: 'Cijferend optellen: onthouden',
    ondertitel: 'wiskunde, 3de en 4de leerjaar',
    soort: 'bao',
    leerjaren: ['L3', 'L4'],
    doelen: [
      { set: 'ODS_3406', id: '93207', code: '2.2.25' },
      { set: 'ODS_3406', id: '93209', code: '2.2.27' },
    ],
    bestand: 'cijferend-optellen.json',
  },
];

/** De bordles bij een id uit een adres; undefined als ze niet bestaat. Zoekt nooit op een gewoon object. */
export function bordlesVan(id: string | undefined): LosseBordles | undefined {
  return id === undefined ? undefined : BORDLESSEN.find((b) => b.id === id);
}

/** De losse bordlessen die een leerkracht van dit leerjaar kan geven. Zoals de pakketten: voorlopig alleen in het gewoon onderwijs. */
export function bordlessenVoorLeerjaar(soort: SoortBasis, leerjaar: LeerjaarBasis): LosseBordles[] {
  return soort === 'bao' ? BORDLESSEN.filter((b) => b.soort === soort && b.leerjaren.includes(leerjaar)) : [];
}

/** De set-id's van de doelen van een bordles, zonder dubbels, in volgorde. */
export function setsVan(b: LosseBordles): string[] {
  return [...new Set(b.doelen.map((d) => d.set))];
}
