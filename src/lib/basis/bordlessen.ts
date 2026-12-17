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

// Het register zelf, compact: elke rij is [id, titel, groep, doelen]. De groep is het leerjaar van de set waaruit de doelen
// komen: 4 = ODS_3406 (Lager Onderwijs 4de leerjaar, Wiskunde; de les staat bij het 3de en het 4de leerjaar), 6 = ODS_3407
// (6de leerjaar; bij het 5de en het 6de). De doelen staan als 'vast nummer:code', met een spatie ertussen. Het bestand heet
// altijd <id>.json. Zo kost een les in dit chunk (dat bij elke pagina van het basisdeel geladen wordt) één korte regel.
type Rij = readonly [id: string, titel: string, groep: 4 | 6, doelen: string];

const RIJEN: readonly Rij[] = [
  ['cijferend-optellen', 'Cijferend optellen: onthouden', 4, '93207:2.2.25 93209:2.2.27'],
  ['cijferend-aftrekken', 'Cijferend aftrekken: lenen', 4, '93207:2.2.25 93209:2.2.27 93211:2.2.29'],
  ['delen-met-rest', 'Delen met rest', 4, '93185:2.2.3 93194:2.2.12'],
  ['maal-en-gedeeld-door-10', 'Maal en gedeeld door 10, 100 en 1 000', 4, '93203:2.2.21'],
  ['afronden-en-schatten', 'Afronden en schatten', 4, '93208:2.2.26 93210:2.2.28'],
  ['breuk-van-een-getal', 'Een breuk van een getal nemen', 4, '93175:2.1.12 93206:2.2.24'],
  ['gelijknamige-breuken', 'Gelijknamige breuken optellen en aftrekken', 4, '93205:2.2.23 93206:2.2.24'],
  ['omtrek-en-oppervlakte', 'Omtrek en oppervlakte van een rechthoek', 4, '93223:2.3.12 93229:2.3.18'],
  ['cijferend-vermenigvuldigen', 'Cijferend vermenigvuldigen', 6, '93322:2.2.19 93323:2.2.20'],
  ['cijferend-delen', 'Cijferend delen', 6, '93322:2.2.19 93323:2.2.20 93326:2.2.23'],
  ['ongelijknamige-breuken', 'Ongelijknamige breuken optellen en aftrekken', 6, '93317:2.2.14 93318:2.2.15'],
  ['procent-van-een-getal', 'Een procent van een getal nemen', 6, '93316:2.2.13 93321:2.2.18'],
];

export const BORDLESSEN: readonly LosseBordles[] = RIJEN.map(([id, titel, groep, doelen]) => {
  const set = groep === 4 ? 'ODS_3406' : 'ODS_3407';
  return {
    id,
    titel,
    ondertitel: groep === 4 ? 'wiskunde, 3de en 4de leerjaar' : 'wiskunde, 5de en 6de leerjaar',
    soort: 'bao',
    leerjaren: groep === 4 ? ['L3', 'L4'] : ['L5', 'L6'],
    doelen: doelen.split(' ').map((d) => ({ set, id: d.slice(0, d.indexOf(':')), code: d.slice(d.indexOf(':') + 1) })),
    bestand: `${id}.json`,
  };
});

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

/** De bordlessen die een doel dragen (zelfde set, zelfde vaste nummer), in de volgorde van het register. */
export function bordlessenBijDoel(set: string, id: string): LosseBordles[] {
  return BORDLESSEN.filter((b) => b.doelen.some((d) => d.set === set && d.id === id));
}

const NUMMER = (lj: LeerjaarBasis): number => Number(lj.slice(1));
const VOLGORDE: Readonly<Record<string, number>> = { K: 0, L: 1 };
const rang = (lj: LeerjaarBasis): number => VOLGORDE[lj.charAt(0)] * 10 + NUMMER(lj);
const ORDINAAL = (n: number): string => `${n}${n === 1 ? 'ste' : 'de'}`;

/** 'K2' wordt '2de kleuterklas', 'L3' wordt '3de leerjaar'. */
function leerjaarNaam(lj: LeerjaarBasis): string {
  return `${ORDINAAL(NUMMER(lj))} ${lj.startsWith('K') ? 'kleuterklas' : 'leerjaar'}`;
}

/** '3de en 4de leerjaar', '3de, 4de en 5de leerjaar'; bij een mengeling van kleuter en lager de volledige namen. Leeg bij een lege lijst. */
export function leerjarenLabel(leerjaren: readonly LeerjaarBasis[]): string {
  const lijst = [...new Set(leerjaren)].sort((a, b) => rang(a) - rang(b));
  if (lijst.length === 0) return '';
  const soort = lijst[0].charAt(0);
  const zelfde = lijst.every((l) => l.startsWith(soort));
  const delen = zelfde ? lijst.map((l) => ORDINAAL(NUMMER(l))) : lijst.map(leerjaarNaam);
  const woord = zelfde ? (soort === 'K' ? ' kleuterklas' : ' leerjaar') : '';
  const tekst = delen.length === 1 ? delen[0] : `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`;
  return `${tekst}${woord}`;
}

export interface BordlessenGroep {
  /** De sleutel van de groep: de leerjaren, gesorteerd en met een streepje ertussen ('L3-L4'). */
  sleutel: string;
  /** '3de en 4de leerjaar'. */
  label: string;
  leerjaren: readonly LeerjaarBasis[];
  lessen: readonly LosseBordles[];
}

/**
 * De lessen per groep van leerjaren ('3de en 4de leerjaar'), alleen de groepen die lessen hebben. De groepen staan op
 * volgorde van hun eerste leerjaar, de lessen binnen een groep in de volgorde van het register.
 */
export function bordlessenPerGroep(lessen: readonly LosseBordles[] = BORDLESSEN): BordlessenGroep[] {
  const groepen = new Map<string, { leerjaren: LeerjaarBasis[]; lessen: LosseBordles[] }>();
  for (const b of lessen) {
    const leerjaren = [...new Set(b.leerjaren)].sort((x, y) => rang(x) - rang(y));
    const sleutel = leerjaren.join('-');
    const groep = groepen.get(sleutel) ?? { leerjaren, lessen: [] };
    groep.lessen.push(b);
    groepen.set(sleutel, groep);
  }
  return [...groepen.entries()]
    .map(([sleutel, g]) => ({ sleutel, label: leerjarenLabel(g.leerjaren), leerjaren: g.leerjaren, lessen: g.lessen }))
    .sort((a, b) => rang(a.leerjaren[0]) - rang(b.leerjaren[0]) || a.sleutel.localeCompare(b.sleutel));
}

/** De regel onder de tegel op de startpagina: '12 lessen op het bord, 3de tot 6de leerjaar'; '1 les op het bord, 3de en 4de leerjaar'. */
export function bordlessenTegelSub(lessen: readonly LosseBordles[] = BORDLESSEN): string {
  if (lessen.length === 0) return '';
  const alle = [...new Set(lessen.flatMap((b) => b.leerjaren))].sort((a, b) => rang(a) - rang(b));
  const eerste = alle[0];
  const laatste = alle[alle.length - 1];
  const zelfde = alle.every((l) => l.startsWith(eerste.charAt(0)));
  let bereik: string;
  if (alle.length <= 2 || !zelfde) bereik = leerjarenLabel(alle);
  else bereik = `${ORDINAAL(NUMMER(eerste))} tot ${ORDINAAL(NUMMER(laatste))} ${eerste.startsWith('K') ? 'kleuterklas' : 'leerjaar'}`;
  return `${lessen.length} ${lessen.length === 1 ? 'les' : 'lessen'} op het bord, ${bereik}`;
}
