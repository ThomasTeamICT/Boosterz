// Onderwerp naar doelen: welke officiële doelen passen bij het onderwerp dat de leerkracht typt ("breuken", "het
// broeikaseffect")? Een eenvoudige rangschikker op woordstam (docs/NIEUWE-CURSUS.md § 6.1 punt 4), geen woordenlijst per vak.
//
// - Stopwoorden en woorden korter dan 4 letters vallen weg; van elk woord gaan de uitgangen -en, -s en -e eraf (`stam`).
// - Per stam van het onderwerp: 2 als een woord van de doeltekst dezelfde stam heeft, anders 1 als de stam minstens 5 letters
//   heeft en in een woord van de tekst zit (een samenstelling: "breuk" in "breukvormen"); en 1 extra als de rubriek de stam
//   heeft of (vanaf 5 letters) bevat. De score van een doel is de som over de stammen.
// - Een doel met een score groter dan 0 past bij het onderwerp (en is in de wizard vooraf aangevinkt).
//
// Puur: geen React, geen opslag, geen netwerk. Geen lookbehind in de expressies (Safari 14).

import { zonderAccenten } from './minimumdoelenBron';

/** Woorden van minstens 4 letters die niets over het onderwerp zeggen. */
const STOPWOORDEN = new Set([
  'aan', 'alle', 'alles', 'andere', 'basis', 'bijvoorbeeld', 'boven', 'buiten', 'binnen', 'daar', 'deel', 'deze', 'door',
  'eerste', 'enkele', 'geen', 'haar', 'hoofdstuk', 'hoofdstukken', 'inleiding', 'jaar', 'klas', 'leerjaar', 'leerling',
  'leerlingen', 'les', 'lessen', 'lessenreeks', 'meer', 'naar', 'niet', 'onder', 'onze', 'ook', 'over', 'rond', 'rondom',
  'tegen', 'thema', 'tussen', 'tweede', 'veel', 'voor', 'waar', 'welk', 'welke', 'zijn', 'zonder', 'zoals',
]);

/** Kortste woord dat meetelt. */
const MIN_WOORD = 4;
/** Kortste stam die ook in een samenstelling of in een rubriek gezocht wordt. */
const MIN_SAMENSTELLING = 5;
/** Kortste stam die na het afknippen van een uitgang overblijft. */
const MIN_STAM = 3;

/** De woorden van een tekst, zonder accenten en in kleine letters. */
function woordenVan(tekst: string): string[] {
  return zonderAccenten(typeof tekst === 'string' ? tekst : '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

/**
 * De stam van een woord: zonder accenten en in kleine letters, en dan hoogstens drie keer een uitgang -en, -s of -e eraf,
 * zolang er minstens 3 letters overblijven; een dubbele medeklinker die daarna achteraan staat, wordt één ("getallen" →
 * "getall" → "getal"). Zo geven enkelvoud en meervoud meestal dezelfde stam: "breuken" en "breuk" geven "breuk",
 * "processen" en "proces" geven "proc", "functies" en "functie" geven "functi". Een ruwe regel, geen echte woordleer.
 */
export function stam(woord: string): string {
  let s = zonderAccenten(typeof woord === 'string' ? woord : '').trim();
  for (let ronde = 0; ronde < 3; ronde++) {
    const uitgang = s.endsWith('en') ? 2 : s.endsWith('s') || s.endsWith('e') ? 1 : 0;
    if (uitgang === 0 || s.length - uitgang < MIN_STAM) break;
    s = s.slice(0, -uitgang);
    const laatste = s[s.length - 1];
    if (s.length > MIN_STAM && laatste === s[s.length - 2] && !/[aeiouy]/.test(laatste)) s = s.slice(0, -1);
  }
  return s;
}

/**
 * De stammen van het onderwerp, zonder dubbels en in de volgorde van de tekst: woorden korter dan 4 letters en stopwoorden
 * vallen weg. Een leeg onderwerp geeft een lege lijst.
 */
export function onderwerpStammen(onderwerp: string): string[] {
  const uit: string[] = [];
  for (const woord of woordenVan(onderwerp)) {
    if (woord.length < MIN_WOORD || STOPWOORDEN.has(woord)) continue;
    const s = stam(woord);
    if (s !== '' && !uit.includes(s)) uit.push(s);
  }
  return uit;
}

/** Past de stam bij deze woorden? 2 voor dezelfde stam, 1 voor een lange stam in een samenstelling, anders 0. */
function treffer(woorden: readonly string[], s: string): number {
  if (woorden.some((w) => stam(w) === s)) return 2;
  if (s.length >= MIN_SAMENSTELLING && woorden.some((w) => w.includes(s))) return 1;
  return 0;
}

/**
 * De score van een doel voor de stammen van het onderwerp (`onderwerpStammen`): per stam 2 voor dezelfde stam in de tekst, of
 * 1 voor een stam van minstens 5 letters in een samenstelling, plus 1 als de rubriek de stam heeft. 0 zonder stammen.
 */
export function doelScore(tekst: string, rubriek: string | undefined, stammen: readonly string[]): number {
  if (!Array.isArray(stammen) || stammen.length === 0) return 0;
  const inTekst = woordenVan(tekst);
  const inRubriek = woordenVan(rubriek ?? '');
  let score = 0;
  for (const s of stammen) {
    if (typeof s !== 'string' || s === '') continue;
    score += treffer(inTekst, s);
    if (treffer(inRubriek, s) > 0) score += 1;
  }
  return score;
}
