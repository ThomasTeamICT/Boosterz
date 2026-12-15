// Klas zoeken in gewone woorden: "1B", "5 onthaal", "3de jaar economische wetenschappen" (docs/NIEUWE-CURSUS.md § 6.1 punt 1).
//
// Een eigen vertaler vóór `filterRichtingen`: `leesKlas` haalt vooraan een jaar (1 tot 7, ook "3de jaar", "5e", "eerste") en,
// alleen bij het 1ste of 2de jaar, een losse letter A of B eruit; de rest zijn zoekwoorden. "3 Architectuur" is dus geen stroom
// A. Met jaar en stroom zoekt `zoekKlassen` de groep in de matrix (`stroomVanEersteGraad` op de titel en de jaren van de
// richting): geen vaste groepnummers in de code. Anders gaat het jaar naar de graad en gaan de woorden door `filterRichtingen`.
//
// Buitengewoon onderwijs, afgebouwde richtingen en "voor de hele graad" staan hier nooit bij: die blijven in Gevorderd.
// Geen lookbehind in de expressies (Safari 14, zie tekenErvoor.ts). Puur: geen React, geen opslag, geen netwerk.

import { graadTekst, jaarTekst } from './doelgroep';
import { zoekTermen, zonderAccenten } from './minimumdoelenBron';
import { filterRichtingen, geldigeOnderdelen, type RichtingInfo } from './richtingKader';
import { jaarVan, stroomVanEersteGraad, type MatrixBestand } from './studierichtingen';

/** Wat `leesKlas` uit de tekst haalt. */
export interface GelezenKlas {
  /** 1 tot 7, als de tekst ermee begint. */
  jaar?: number;
  /** Alleen bij jaar 1 of 2: een losse letter A of B (ook vast aan het jaar: "1B"). */
  stroom?: 'A' | 'B';
  /**
   * Alleen als de tekst met een graad begint ("2de graad …"): dan is er geen jaar. Een aanvulling op § 6.3, zodat "2de graad"
   * niet als het 2de jaar gelezen wordt.
   */
  graad?: 1 | 2 | 3;
  /** De zoekwoorden die overblijven, met één spatie ertussen (losse letters vallen weg: die passen op bijna elke titel). */
  woorden: string;
}

/** Eén voorstel in de lijst onder het zoekveld. */
export interface KlasVoorstel {
  /** Groepnummer uit de matrix (nooit op het scherm). */
  groep: string;
  /** De titel van de groep, of van het gekozen onderdeel (een variant: basisoptie, duaal, …). */
  titel: string;
  graad?: 1 | 2 | 3;
  /** Het jaar; ontbreekt als de leerkracht nog een jaar moet kiezen uit `jaren`. */
  jaar?: number;
  /** De jaren van de richting (de knoppen bij "kies het jaar"). */
  jaren: number[];
  /** Altijd gewoon onderwijs: buitengewoon onderwijs blijft in Gevorderd. */
  soort: 'so';
  /** Het nummer van het onderdeel, alleen bij een variant. */
  onderdeel?: number;
  /** Wat het scherm toont (`klasLabel`). */
  label: string;
}

const RANGWOORDEN: Readonly<Record<string, number>> = {
  eerste: 1, tweede: 2, derde: 3, vierde: 4, vijfde: 5, zesde: 6, zevende: 7,
};
/** Woorden die na het jaar niets zeggen over de richting. */
const VULWOORDEN = new Set(['jaar', 'leerjaar', 'lj', 'jr', 'stroom', 'a-stroom', 'b-stroom']);
/** Hoeveel voorstellen standaard. */
const MAX_VOORSTELLEN = 8;

/** Het jaar met een rangtelwoord in cijfers ervoor: "1", "1ste", "2de", "5e", met een vaste A of B erachter ("1B", "1ste B"). */
const JAAR_CIJFER = /^([1-7])(?:ste|de|e)?\.?([ab])?$/i;

function graadVanJaar(jaar: number): 1 | 2 | 3 {
  return jaar <= 2 ? 1 : jaar <= 4 ? 2 : 3;
}

/** Een geheel getal van 1 tot 3 uit een rangtelwoord ("2de", "tweede"), anders `undefined`. */
function leesGraadWoord(woord: string): 1 | 2 | 3 | undefined {
  const m = /^([1-3])(?:ste|de|e)?$/.exec(woord);
  const n = m ? Number(m[1]) : RANGWOORDEN[woord];
  return n === 1 || n === 2 || n === 3 ? n : undefined;
}

/**
 * Leest een klas zoals een leerkracht ze typt. Vooraan een jaar ("1", "1ste", "5e", "eerste", "3de jaar"); "jaar" en
 * "leerjaar" erna vallen weg. Alleen bij jaar 1 of 2 wordt een losse letter A of B de stroom ("1B", "1 b", "eerste leerjaar
 * B"). Begint de tekst met een graad ("2de graad"), dan is dat geen jaar. Al de rest zijn zoekwoorden, in de volgorde van de
 * tekst; losse letters vallen weg. Gooit nooit.
 */
export function leesKlas(tekst: string): GelezenKlas {
  // eslint-disable-next-line no-control-regex
  const delen = (typeof tekst === 'string' ? tekst : '').replace(/[\s\u0000-\u001f\u007f-\u009f,;:/]+/g, ' ').trim().split(' ').filter(Boolean);
  let jaar: number | undefined;
  let stroom: 'A' | 'B' | undefined;
  let graad: 1 | 2 | 3 | undefined;
  let rest = delen;

  if (delen.length > 0) {
    const eerste = delen[0].toLowerCase();
    const tweede = (delen[1] ?? '').toLowerCase();
    if (tweede === 'graad' && leesGraadWoord(eerste) !== undefined) {
      graad = leesGraadWoord(eerste);
      rest = delen.slice(2);
    } else {
      const m = JAAR_CIJFER.exec(eerste);
      const n = m ? Number(m[1]) : RANGWOORDEN[eerste];
      if (n !== undefined && n >= 1 && n <= 7) {
        jaar = n;
        rest = delen.slice(1);
        const letter = m?.[2]?.toUpperCase();
        if ((letter === 'A' || letter === 'B') && n <= 2) stroom = letter;
      }
    }
  }

  const woorden: string[] = [];
  for (const deel of rest) {
    const klein = deel.toLowerCase();
    if (jaar !== undefined && jaar <= 2 && stroom === undefined && (klein === 'a' || klein === 'b')) {
      stroom = klein === 'a' ? 'A' : 'B';
      continue;
    }
    if (jaar !== undefined && jaar <= 2 && stroom === undefined && (klein === 'a-stroom' || klein === 'b-stroom')) {
      stroom = klein === 'a-stroom' ? 'A' : 'B';
      continue;
    }
    if ((jaar !== undefined || graad !== undefined) && VULWOORDEN.has(klein)) continue;
    if ([...deel].length < 2) continue;
    woorden.push(deel);
  }
  return {
    ...(jaar !== undefined ? { jaar } : {}),
    ...(stroom !== undefined ? { stroom } : {}),
    ...(graad !== undefined ? { graad } : {}),
    woorden: woorden.join(' '),
  };
}

/**
 * Een klas in gewone woorden:
 * - 1ste graad: "1ste leerjaar B", "2de leerjaar A: Economie en organisatie" (de titel noemt het jaar al);
 * - met jaar: "5de jaar · Onthaal en recreatie";
 * - zonder jaar: "Onthaal en recreatie · 3de graad", of alleen de titel zonder graad.
 */
export function klasLabel(k: { titel: string; jaar?: number; graad?: 1 | 2 | 3 }): string {
  const titel = (typeof k.titel === 'string' ? k.titel : '').trim();
  if (k.graad === 1 && /^(eerste|tweede)\s+leerjaar/i.test(titel)) {
    return titel.replace(/^(eerste|tweede)(\s+leerjaar)/i, (_, woord: string, staart: string) => `${woord.toLowerCase() === 'eerste' ? '1ste' : '2de'}${staart}`);
  }
  if (k.jaar !== undefined && jaarTekst(k.jaar) !== '') return `${jaarTekst(k.jaar)} · ${titel}`;
  if (k.graad !== undefined && graadTekst(k.graad) !== '') return `${titel} · ${graadTekst(k.graad)}`;
  return titel;
}

/** Kort, voor een etiket: "1B" in de 1ste graad (jaar en stroom), anders `klasLabel`. */
export function klasKort(k: { titel: string; jaar?: number; graad?: 1 | 2 | 3 }): string {
  const titel = (typeof k.titel === 'string' ? k.titel : '').trim();
  const m = k.graad === 1 ? /^(eerste|tweede)\s+leerjaar\s+([ab])$/i.exec(titel) : null;
  if (m && stroomVanEersteGraad(titel)) return `${m[1].toLowerCase() === 'eerste' ? 1 : 2}${m[2].toUpperCase()}`;
  return klasLabel(k);
}

/** Heeft dit onderdeel een leerjaar voor dit jaar (in de graad van de groep)? */
function onderdeelHeeftJaar(info: RichtingInfo, leerjaren: readonly { code: string }[], jaar: number): boolean {
  return leerjaren.some((lj) => jaarVan(info.groep.graad, lj.code) === jaar);
}

function voorstelVan(info: RichtingInfo, jaar: number | undefined, onderdeel?: { nummer: number; titel: string }): KlasVoorstel {
  const j = jaar ?? (info.jaren.length === 1 ? info.jaren[0] : undefined);
  const titel = onderdeel?.titel || info.groep.titel;
  const v: KlasVoorstel = {
    groep: info.groep.nummer,
    titel,
    ...(info.graad !== undefined ? { graad: info.graad } : {}),
    ...(j !== undefined ? { jaar: j } : {}),
    jaren: [...info.jaren],
    soort: 'so',
    ...(onderdeel ? { onderdeel: onderdeel.nummer } : {}),
    label: '',
  };
  v.label = klasLabel(v);
  return v;
}

/**
 * Voorstellen bij wat de leerkracht typt (`leesKlas`), uit de matrix van `vandaag` (JJJJ-MM-DD):
 * - jaar 1 of 2 met een stroom: de richtingen van de 1ste graad met die stroom (`stroomVanEersteGraad`) en dat jaar
 *   (`info.jaren`); zoekwoorden verfijnen, maar vinden ze niets, dan blijft de stroom ("1B wiskunde" vindt 1B);
 * - een ander jaar: de richtingen van de graad van dat jaar die dat jaar hebben en op de zoekwoorden passen;
 * - zonder jaar: de richtingen die op de zoekwoorden passen (van de graad, als die er stond), met hun jaren als keuze. Een
 *   richting met maar één jaar krijgt dat jaar meteen.
 *
 * `voorstellen` zijn de gewone richtingen (niet afgebouwd, nog in de bron, geen buitengewoon onderwijs), op titel. `meer`
 * ("Meer keuzes") heeft de varianten (een basisoptie, een duale variant: een ander onderdeel van een gevonden richting, alleen
 * als die er meer dan één heeft) en de zevende jaren en aanloopjaren die passen. Is `voorstellen` leeg, dan schuiven de
 * zevende jaren en aanloopjaren daarheen ("7 animator" vindt dan toch iets). Elk hoogstens `max`. Zonder jaar, graad en
 * woorden: twee lege lijsten.
 */
export function zoekKlassen(
  matrix: MatrixBestand,
  tekst: string,
  vandaag: string,
  max = MAX_VOORSTELLEN,
): { voorstellen: KlasVoorstel[]; meer: KlasVoorstel[] } {
  const leeg = { voorstellen: [] as KlasVoorstel[], meer: [] as KlasVoorstel[] };
  const l = leesKlas(tekst);
  if (l.jaar === undefined && l.graad === undefined && l.woorden === '') return leeg;
  const graad = l.jaar !== undefined ? graadVanJaar(l.jaar) : l.graad;
  const grens = Number.isInteger(max) && max > 0 ? max : MAX_VOORSTELLEN;

  const pastJaar = (i: RichtingInfo) => l.jaar === undefined || i.jaren.includes(l.jaar);
  const pastStroom = (i: RichtingInfo) => l.stroom === undefined || i.stroom === l.stroom;
  const zoek = (woorden: string, ookMeer: boolean) => filterRichtingen(matrix, { graad, zoek: woorden, ookMeer, afgebouwd: false }, vandaag)
    // Zonder jaren valt er geen jaar te kiezen (OKAN): het jaar is verplicht in deze ingang.
    .filter((i) => i.soort !== 'buso' && i.jaren.length > 0 && pastJaar(i) && pastStroom(i));

  let gewoon: RichtingInfo[];
  let woordenGebruikt = l.woorden;
  if (l.stroom !== undefined) {
    const metStroom = zoek('', false);
    const verfijnd = l.woorden !== '' ? zoek(l.woorden, false) : [];
    gewoon = verfijnd.length > 0 ? verfijnd : metStroom;
    if (verfijnd.length === 0) woordenGebruikt = '';
  } else {
    gewoon = zoek(l.woorden, false);
  }
  const gewoonNummers = new Set(gewoon.map((i) => i.groep.nummer));
  const extra = zoek(woordenGebruikt, true).filter((i) => !gewoonNummers.has(i.groep.nummer));

  let varianten: KlasVoorstel[] = [];
  for (const info of gewoon.slice(0, grens)) {
    const onderdelen = geldigeOnderdelen(info, vandaag).filter((o) => o.nietMeerInBron === undefined);
    if (onderdelen.length < 2) continue;
    for (const o of onderdelen) {
      // Een onderdeel met de titel van de richting zelf staat al bij de voorstellen.
      if (o.titel.trim() === info.groep.titel.trim()) continue;
      if (l.jaar !== undefined && !onderdeelHeeftJaar(info, o.leerjaren, l.jaar)) continue;
      varianten.push(voorstelVan(info, l.jaar, o));
    }
  }
  // Noemen de zoekwoorden een variant ("2A stem"), dan alleen de varianten die erop passen.
  const termen = zoekTermen(l.woorden);
  if (termen.length > 0) {
    const passend = varianten.filter((v) => termen.every((t) => zonderAccenten(v.titel).includes(t)));
    if (passend.length > 0) varianten = passend;
  }

  const voorstellen = (gewoon.length > 0 ? gewoon : extra).slice(0, grens).map((i) => voorstelVan(i, l.jaar));
  const meer = [...varianten, ...(gewoon.length > 0 ? extra.map((i) => voorstelVan(i, l.jaar)) : [])];
  const gezien = new Set(voorstellen.map((v) => `${v.groep}|`));
  const meerUniek = meer.filter((v) => {
    const sleutel = `${v.groep}|${v.onderdeel ?? ''}`;
    if (gezien.has(sleutel)) return false;
    gezien.add(sleutel);
    return true;
  });
  return { voorstellen, meer: meerUniek.slice(0, grens) };
}
