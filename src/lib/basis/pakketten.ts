// Het register van de pakketten van het deel basisonderwijs: de Lichtkamer op drie momenten (einde kleuter: poppenhuis, einde
// 4de leerjaar: schaduwtheater, einde 6de leerjaar: lichtlabo; docs/basisonderwijs/LICHTKAMER-MOMENTEN.md).
//
// Een pakket is een les met drie schermen: de lespagina voor de leerkracht (#/basis/pakket/…), het bord (#/basis/bord/…)
// en het kind (#/basis/oefen/…). Het register legt per pakket vast voor welk moment het geldt, in welke leerjaren het
// loopt en welke minimumdoelen het dekt. De doelen staan hier met hun set en hun vaste nummer, niet met hun tekst: de
// tekst komt letterlijk uit de officiële set. pakketten.test.ts bewaakt dat dit register en het manifest van het
// bewijsmodel (src/lib/basis/bewijs/lichtkamerManifest.ts) dezelfde doelen noemen.
//
// Zuiver en klein: dit bestand zit in de padlezer (basisRoutes.ts) en dus in het chunk van BasisDeel. Het importeert alleen
// types. Geen React, geen opslag, nergens de klok.

import type { Eindmoment, LeerjaarBasis, SoortBasis } from './kalender';

export type PakketNaam = 'lichtkamer';

/** Het adresdeel van een moment, zoals in #/basis/pakket/lichtkamer/einde-4de. */
export type PakketMoment = 'einde-kleuter' | 'einde-4de' | 'einde-6de';

/** De oefeningen waarmee het kind- of het bordscherm kan openen (?scherm=…), naast de keuze, de check en 'Wat ik al kan'. */
export type PakketBeginScherm =
  | 'keuze'
  | 'waar-valt-de-schaduw'
  | 'drie-kaartjes'
  | 'onderzoek-schaduw'
  | 'wie-maakt-licht'
  | 'licht-bij-de-beer'
  | 'grote-en-kleine-schaduw'
  | 'stoffen-in-de-lichtstraal'
  | 'onderzoek-gordijn'
  | 'check'
  | 'kan';

/** De beginschermen van het 4de leerjaar (het moment dat er eerst was). */
export const PAKKET_BEGINSCHERMEN: readonly PakketBeginScherm[] = ['keuze', 'waar-valt-de-schaduw', 'drie-kaartjes', 'onderzoek-schaduw', 'check', 'kan'];

/** De beginschermen per moment: een ?scherm= van een ander moment valt weg, zoals een onbekende waarde. */
export const BEGINSCHERMEN: Readonly<Record<PakketMoment, readonly PakketBeginScherm[]>> = {
  'einde-kleuter': ['keuze', 'wie-maakt-licht', 'licht-bij-de-beer', 'grote-en-kleine-schaduw', 'check', 'kan'],
  'einde-4de': PAKKET_BEGINSCHERMEN,
  'einde-6de': ['keuze', 'stoffen-in-de-lichtstraal', 'onderzoek-gordijn', 'check', 'kan'],
};

export interface PakketDoel {
  /** De set waaruit de tekst komt. */
  set: string;
  /** Het vaste nummer van het doel in de API, als tekst. */
  id: string;
}

export interface Pakket {
  naam: PakketNaam;
  /** De naam van het pakket, als kop en als tegel. */
  titel: string;
  moment: PakketMoment;
  eind: Eindmoment;
  /** De leerjaren waarvoor de lespagina een stand heeft; het laatste is het leerjaar van het eindmoment. */
  leerjaren: readonly LeerjaarBasis[];
  doelen: readonly PakketDoel[];
  /** De regel onder de titel van de tegel. */
  tegelSub: string;
}

/** De Lichtkamer van het 4de leerjaar, het schaduwtheater: wat bestaande code onder de naam 'lichtkamer' kent. */
export const PAKKETTEN: Readonly<Record<PakketNaam, Pakket>> = {
  lichtkamer: {
    naam: 'lichtkamer',
    titel: 'Lichtkamer: schaduwtheater',
    moment: 'einde-4de',
    eind: 'L4',
    leerjaren: ['L3', 'L4'],
    doelen: [
      { set: 'ODS_3408', id: '92767' },
      { set: 'ODS_3408', id: '92775' },
      { set: 'ODS_3408', id: '92777' },
    ],
    tegelSub: 'wetenschap en techniek, licht en schaduw, 3de en 4de leerjaar',
  },
};

const POPPENHUIS: Pakket = {
  naam: 'lichtkamer',
  titel: 'Lichtkamer: poppenhuis',
  moment: 'einde-kleuter',
  eind: 'K3',
  leerjaren: ['K3'],
  doelen: [
    { set: 'ODS_3410', id: '92730' },
    { set: 'ODS_3410', id: '92729' },
    { set: 'ODS_3410', id: '92734' },
    { set: 'ODS_3410', id: '92735' },
  ],
  tegelSub: 'wetenschap en techniek, licht en spiegels, 3de kleuterklas',
};

const LICHTLABO: Pakket = {
  naam: 'lichtkamer',
  titel: 'Lichtkamer: lichtlabo',
  moment: 'einde-6de',
  eind: 'L6',
  leerjaren: ['L5', 'L6'],
  doelen: [
    { set: 'ODS_3409', id: '92833' },
    { set: 'ODS_3409', id: '92836' },
    { set: 'ODS_3409', id: '92849' },
  ],
  tegelSub: 'wetenschap en techniek, licht en onderzoek, 5de en 6de leerjaar',
};

/** Alle momenten van alle pakketten, in de volgorde van de leeftijd: kleuter, 4de, 6de. */
export const PAKKET_LIJST: readonly Pakket[] = [POPPENHUIS, PAKKETTEN.lichtkamer, LICHTLABO];

/** Het pakket bij een naam uit een adres; undefined als het niet bestaat. Zoekt nooit op een gewoon object. */
export function pakketVan(naam: string | undefined): Pakket | undefined {
  return naam === undefined ? undefined : Object.values(PAKKETTEN).find((p) => p.naam === naam);
}

/** Het pakket bij een naam en een moment uit een adres; undefined als een van beide niet klopt. */
export function pakketBijMoment(naam: string | undefined, moment: string | undefined): Pakket | undefined {
  return naam === undefined || moment === undefined ? undefined : PAKKET_LIJST.find((p) => p.naam === naam && p.moment === moment);
}

/** Het pakket van een naam en een eindmoment (voor de schermen); zonder pakket op dat eindmoment het 4de leerjaar. */
export function pakketVoor(naam: PakketNaam, eind: Eindmoment): Pakket {
  return PAKKET_LIJST.find((p) => p.naam === naam && p.eind === eind) ?? PAKKETTEN[naam];
}

/** Een leerjaar dat bij dit pakket hoort, hoofdletters maken niet uit ('l3' wordt 'L3'); anders undefined. */
export function pakketLeerjaar(p: Pakket, tekst: string | null | undefined): LeerjaarBasis | undefined {
  if (typeof tekst !== 'string') return undefined;
  const hoofd = tekst.trim().toUpperCase();
  return p.leerjaren.find((l) => l === hoofd);
}

/** Een beginscherm uit ?scherm=… voor een moment (standaard het 4de); undefined als het er niet bij hoort. */
export function pakketBeginScherm(tekst: string | null | undefined, moment: PakketMoment = 'einde-4de'): PakketBeginScherm | undefined {
  return BEGINSCHERMEN[moment].find((s) => s === tekst);
}

/**
 * Het volledige adres van een pad van het deel, bv. voor de kindlink: de plaats waar de app staat (zonder zoekopdracht en
 * zonder hash), een '#' en het pad uit basisPad. Zo werkt de link ook in een Smartschool-bericht of in een QR-code.
 */
export function volledigAdres(pad: string, plaats: { origin: string; pathname: string }): string {
  return `${plaats.origin}${plaats.pathname}#${pad}`;
}

/**
 * De pakketten die een leerkracht van dit leerjaar kan geven. Voorlopig alleen in het gewoon onderwijs ('bao'): het
 * buitengewoon onderwijs komt later, na overleg met de eigenaar.
 */
export function pakkettenVoorLeerjaar(soort: SoortBasis, leerjaar: LeerjaarBasis): Pakket[] {
  return soort === 'bao' ? PAKKET_LIJST.filter((p) => p.leerjaren.includes(leerjaar)) : [];
}
