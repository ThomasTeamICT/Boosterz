// De zuivere logica van de ingang "Nieuwe cursus" (voorstel B, stap voor stap; docs/NIEUWE-CURSUS.md § 6.1 en § 6.3).
//
// De stap staat in de url, de antwoorden in sessionStorage onder `STAND_SLEUTEL`. Wat daar staat is onbetrouwbaar:
// `leesStand` saneert alles en gooit nooit. Geladen gegevens (matrix, kaders, setbestanden) worden nooit bewaard: die komen
// telkens als argument binnen.
//
// - Klassen: de eerste klas is de doelgroep van de cursus, de andere komen in `Doelgroep.ook` (`doelgroepVoorWizard`).
// - Doelen: `doelenVoorWizard` geeft de officiële doelen van het vak voor alle gekozen klassen samen, met per doel voor welke
//   klassen het geldt (een etiket als het niet voor alle klassen geldt) en een score voor het onderwerp (`onderwerpDoelen.ts`).
//   Zonder onderwerp is geen enkel doel vooraf aangevinkt (`voorstelKeuze`); STEM-sets nooit.
// - Leerplan: `leerplanVoorWizard` maakt een samengestelde lijst met precies de gekozen doelen (`leerplanUitSelectie`), of
//   hergebruikt er een met exact dezelfde keuze (`vindLeerplanMetSelectie`). Niet nagekeken: een probleem, niets bewaard.
// - Cursus: `cursusVoorWizard` (een geraamte met de doelen, of zonder doelen de lege cursus van `createCourse`), met de
//   oefeningen van de leerkracht in een eerste hoofdstuk zonder doelcodes.
//
// Puur: geen React, geen netwerk. Bewaren doet `cursusMaken.ts`; alleen `laadStand`, `bewaarStand` en `wisStand` raken een
// opslag, en die krijgen ze mee.

import { createCourse } from './courses';
import type { Course, CourseChapter } from './courseTypes';
import { MAX_DOELEN, MAX_SETS } from './curriculum';
import type { Curriculum } from './curriculumTypes';
import { leerplanUitSelectie } from './doelenSamenstellen';
import { doelgroepTekst, doelgroepVoorCursus, MAX_DOELGROEP_TITEL, MAX_DOELGROEP_VAK, MAX_OOK, type Doelgroep, type KlasVerwijzing } from './doelgroep';
import { klasLabel } from './klasZoek';
import type { MinimumdoelenSetBestand } from './minimumdoelen';
import { doelScore, onderwerpStammen } from './onderwerpDoelen';
import { cursusVoorRichting, samenTitel, selectieVanKeuzes, titelVoorRichtingLeerplan, vakVoorstel, vindLeerplanMetSelectie } from './richtingCursus';
import { doelgroepVan, naarSetKeuzes, type RichtingInfo, type RichtingKader, type SoortKeuze } from './richtingKader';
import { doelgroepBijRichting } from './richtingLink';
import { zonderSetId } from './richtingVenster';
import { kiesbareDoelen, setNaam } from './samenstelKeuze';
import { FOUT_DOELEN_NIET_VEILIG, HOOFDSTUK_OEFENINGEN } from './nieuweCursusTeksten';
import type { Widget } from './types';
import { uid } from './utils';

// ── Types ───────────────────────────────────────────────────────────────────

export type Stap = 'klas' | 'vak' | 'doelen' | 'begin' | 'klopt';
export type Begin = 'geraamte' | 'import' | 'oefeningen' | 'ai';

/** De stappen in hun volgorde. */
export const STAPPEN: readonly Stap[] = ['klas', 'vak', 'doelen', 'begin', 'klopt'];
const BEGINS: readonly Begin[] = ['geraamte', 'import', 'oefeningen', 'ai'];

/** De sleutel in sessionStorage. */
export const STAND_SLEUTEL = 'wf.nieuwecursus.v1';

/** Een gekozen klas. `onderdeel` is het nummer van een variant (zoals `Doelgroep.onderdeel`). */
export interface KlasKeuze {
  groep: string;
  titel: string;
  graad?: 1 | 2 | 3;
  jaar?: number;
  soort: SoortKeuze;
  onderdeel?: number;
}

export interface WizardStand {
  v: 1;
  klassen: KlasKeuze[];
  zonderKlas: boolean;
  praktijk: boolean;
  vak: string;
  onderwerp: string;
  /** `null`: de titel volgt het voorstel (`cursusTitel`). */
  titel: string | null;
  /** De gekozen doelen als "set|id"; `null`: de keuze volgt het voorstel bij het onderwerp (`voorstelKeuze`). */
  doelen: string[] | null;
  /** Sets van een ander vak die de leerkracht erbij nam ("Doelen van een ander vak erbij"). */
  extraSets: string[];
  /** Praktijk (NC-4): per BK-versie de gekozen competenties; `null` = nog niet gekozen. */
  competenties: Record<string, string[]> | null;
  begin: Begin;
  /** De ids van de eigen oefeningen voor de start "Met oefeningen die je al hebt". */
  oefeningen: string[];
  /**
   * De verste stap die de leerkracht met "Verder" bereikte (een aanvulling op § 6.3): zo weet `eersteOpenStap` of de stappen
   * met een standaardantwoord (de doelen volgen het voorstel, beginnen met een lege opbouw) echt gezien zijn.
   */
  bereikt: Stap;
}

export interface WizardDoel {
  /** "set|id". */
  sleutel: string;
  set: string;
  id: string;
  tekst: string;
  rubriek?: string;
  /** De korte naam van de set ("Wiskunde"). */
  vakNaam: string;
  /** De klassen (plaats in `stand.klassen`, en dus in `kaders`) waarvoor dit doel geldt, oplopend. */
  klassen: number[];
  score: number;
  /** Uit een STEM-set: apart getoond en nooit vooraf aangevinkt. */
  stem: boolean;
}

// ── Grenzen ─────────────────────────────────────────────────────────────────

const GROEP = /^G-\d{4,6}$/;
const SET_ID = /^ODS_\d{1,9}$/;
/** Een titel of onderwerp is hoogstens zo lang (zoals een cursustitel). */
const MAX_TITEL = 120;
/** De eerste klas en hoogstens `MAX_OOK` andere. */
const MAX_KLASSEN = MAX_OOK + 1;
const MAX_OEFENINGEN = 500;
const MAX_ID = 200;
const MAX_COMPETENTIE_VERSIES = 50;
const MAX_COMPETENTIES = 2000;
const JAREN: Readonly<Record<1 | 2 | 3, readonly [number, number]>> = { 1: [1, 2], 2: [3, 4], 3: [5, 7] };
const VERBODEN_SLEUTELS = new Set(['__proto__', 'constructor', 'prototype']);

// ── Kleine hulpmiddelen ─────────────────────────────────────────────────────

function eigen(o: object, sleutel: string): unknown {
  return Object.prototype.hasOwnProperty.call(o, sleutel) ? (o as Record<string, unknown>)[sleutel] : undefined;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Eén regel tekst, getrimd, hoogstens `max` tekens, zonder een tekenpaar doormidden te knippen. */
function eenRegel(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  let t = v.replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, ' ').trim();
  if (t.length > max) {
    t = t.slice(0, max);
    const laatste = t.charCodeAt(t.length - 1);
    if (laatste >= 0xd800 && laatste <= 0xdbff) t = t.slice(0, -1);
    t = t.trim();
  }
  return t;
}

/** Een lijst korte teksten zonder dubbels, hoogstens `max`, elk één regel van hoogstens `lengte` tekens die `past`. */
function tekstLijst(v: unknown, max: number, lengte: number, past: (t: string) => boolean = () => true): string[] {
  if (!Array.isArray(v)) return [];
  const uit: string[] = [];
  for (const x of v as readonly unknown[]) {
    if (uit.length >= max) break;
    const t = eenRegel(x, lengte);
    if (t !== '' && past(t) && !uit.includes(t)) uit.push(t);
  }
  return uit;
}

function eersteHoofdletter(t: string): string {
  return t === '' ? t : t.charAt(0).toUpperCase() + t.slice(1);
}

function som(delen: readonly string[]): string {
  return delen.length <= 1 ? (delen[0] ?? '') : `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`;
}

function stapIndex(s: Stap): number {
  return STAPPEN.indexOf(s);
}

/** Is dit een sleutel "set|id" met een geldig set-id en een niet-leeg nummer? */
function isDoelSleutel(t: string): boolean {
  const i = t.indexOf('|');
  return i > 0 && SET_ID.test(t.slice(0, i)) && t.slice(i + 1).trim() !== '' && !t.slice(i + 1).includes('|');
}

function splitsSleutel(t: string): { set: string; id: string } {
  const i = t.indexOf('|');
  return { set: t.slice(0, i), id: t.slice(i + 1) };
}

// ── De stand ────────────────────────────────────────────────────────────────

/** Een nieuwe, lege stand. */
export function legeStand(): WizardStand {
  return {
    v: 1, klassen: [], zonderKlas: false, praktijk: false, vak: '', onderwerp: '', titel: null, doelen: null,
    extraSets: [], competenties: null, begin: 'geraamte', oefeningen: [], bereikt: 'klas',
  };
}

function leesKlasKeuze(raw: unknown): KlasKeuze | undefined {
  if (!isObject(raw)) return undefined;
  const groep = eigen(raw, 'groep');
  if (typeof groep !== 'string' || !GROEP.test(groep)) return undefined;
  const uit: KlasKeuze = {
    groep,
    titel: eenRegel(eigen(raw, 'titel'), MAX_DOELGROEP_TITEL) || groep,
    soort: eigen(raw, 'soort') === 'buso' ? 'buso' : 'so',
  };
  const g = eigen(raw, 'graad');
  const graad = g === 1 || g === 2 || g === 3 ? g : undefined;
  if (graad !== undefined) uit.graad = graad;
  const jaar = eigen(raw, 'jaar');
  if (graad !== undefined && typeof jaar === 'number' && Number.isInteger(jaar) && jaar >= JAREN[graad][0] && jaar <= JAREN[graad][1]) {
    uit.jaar = jaar;
  }
  const onderdeel = eigen(raw, 'onderdeel');
  if (typeof onderdeel === 'number' && Number.isInteger(onderdeel) && onderdeel >= 1 && onderdeel <= 999999) uit.onderdeel = onderdeel;
  return uit;
}

function leesCompetenties(v: unknown): Record<string, string[]> | null {
  if (!isObject(v)) return null;
  const uit: Record<string, string[]> = {};
  let teller = 0;
  for (const sleutel of Object.keys(v)) {
    if (Object.keys(uit).length >= MAX_COMPETENTIE_VERSIES) break;
    const s = eenRegel(sleutel, MAX_ID);
    if (s === '' || s !== sleutel || VERBODEN_SLEUTELS.has(s)) continue;
    const ids = tekstLijst(eigen(v, sleutel), MAX_COMPETENTIES - teller, MAX_ID);
    teller += ids.length;
    uit[s] = ids;
  }
  return uit;
}

/**
 * De stand uit onbetrouwbare invoer (sessionStorage, na `JSON.parse`). Gooit nooit; wat niet klopt, wordt de standaard
 * (`legeStand`). Altijd een nieuw object.
 * - Een andere versie dan 1, of geen object: een lege stand.
 * - `klassen`: elk een geldig groepnummer, de titel één regel, een jaar dat bij de graad past; zonder dubbels (zelfde groep,
 *   soort en jaar), hoogstens 9 (de eerste en 8 andere). Met een klas is `zonderKlas` onwaar.
 * - `praktijk`: alleen met precies één klas.
 * - `vak` hoogstens 80 tekens, `onderwerp` en `titel` hoogstens 120; een lege titel wordt `null` (het voorstel).
 * - `doelen`: `null`, of sleutels "set|id" met een geldig set-id, zonder dubbels, hoogstens 5000.
 * - `extraSets`: geldige set-ids, hoogstens 50. `oefeningen`: ids, hoogstens 500.
 * - `competenties`: `null`, of per versie een lijst ids (gewone sleutels; `__proto__` en co. vallen weg).
 * - `begin` en `bereikt`: een gekende waarde, anders 'geraamte' en 'klas'.
 */
export function leesStand(ruw: unknown): WizardStand {
  const stand = legeStand();
  try {
    if (!isObject(ruw) || eigen(ruw, 'v') !== 1) return stand;
    const klassenRuw = eigen(ruw, 'klassen');
    const gezien = new Set<string>();
    for (const k of Array.isArray(klassenRuw) ? (klassenRuw as readonly unknown[]) : []) {
      if (stand.klassen.length >= MAX_KLASSEN) break;
      const klas = leesKlasKeuze(k);
      const sleutel = klas ? `${klas.groep}|${klas.soort}|${klas.jaar ?? ''}` : '';
      if (!klas || gezien.has(sleutel)) continue;
      gezien.add(sleutel);
      stand.klassen.push(klas);
    }
    stand.zonderKlas = stand.klassen.length === 0 && eigen(ruw, 'zonderKlas') === true;
    stand.praktijk = stand.klassen.length === 1 && eigen(ruw, 'praktijk') === true;
    stand.vak = eenRegel(eigen(ruw, 'vak'), MAX_DOELGROEP_VAK);
    stand.onderwerp = eenRegel(eigen(ruw, 'onderwerp'), MAX_TITEL);
    const titel = eenRegel(eigen(ruw, 'titel'), MAX_TITEL);
    stand.titel = titel !== '' ? titel : null;
    const doelen = eigen(ruw, 'doelen');
    stand.doelen = Array.isArray(doelen) ? tekstLijst(doelen, MAX_DOELEN, MAX_ID + 20, isDoelSleutel) : null;
    stand.extraSets = tekstLijst(eigen(ruw, 'extraSets'), MAX_SETS, 20, (t) => SET_ID.test(t));
    stand.competenties = leesCompetenties(eigen(ruw, 'competenties'));
    const begin = eigen(ruw, 'begin');
    stand.begin = BEGINS.includes(begin as Begin) ? (begin as Begin) : 'geraamte';
    stand.oefeningen = tekstLijst(eigen(ruw, 'oefeningen'), MAX_OEFENINGEN, MAX_ID);
    const bereikt = eigen(ruw, 'bereikt');
    stand.bereikt = STAPPEN.includes(bereikt as Stap) ? (bereikt as Stap) : 'klas';
    return stand;
  } catch {
    return legeStand();
  }
}

/** De stand uit de opslag (sessionStorage); een lege stand als er niets is, of als lezen of ontleden mislukt. */
export function laadStand(opslag: Pick<Storage, 'getItem'> | undefined): WizardStand {
  try {
    const ruw = opslag?.getItem(STAND_SLEUTEL);
    return ruw ? leesStand(JSON.parse(ruw)) : legeStand();
  } catch {
    return legeStand();
  }
}

/** Bewaart de stand (gesaneerd); onwaar als de opslag weigert. */
export function bewaarStand(opslag: Pick<Storage, 'setItem'> | undefined, stand: WizardStand): boolean {
  try {
    if (!opslag) return false;
    opslag.setItem(STAND_SLEUTEL, JSON.stringify(leesStand(stand)));
    return true;
  } catch {
    return false;
  }
}

/** Wist de stand (na het maken van de cursus). */
export function wisStand(opslag: Pick<Storage, 'removeItem'> | undefined): void {
  try {
    opslag?.removeItem(STAND_SLEUTEL);
  } catch {
    // Niets aan te doen: de stand blijft dan tot het venster sluit.
  }
}

/** Is er iets ingevuld (voor "Je was bezig met …")? */
export function isBegonnen(s: WizardStand): boolean {
  return s.klassen.length > 0 || s.zonderKlas || s.vak !== '' || s.onderwerp !== '';
}

/**
 * De eerste stap die nog een antwoord nodig heeft; een stap in de url na deze stap springt hierheen.
 * - `klas`: geen klas en niet "verder zonder klas";
 * - `vak`: geen vak;
 * - `doelen`: de leerkracht ging nog niet met "Verder" voorbij de doelen (`bereikt`). Zonder klas is er niets te kiezen;
 * - `begin`: nog niet voorbij de start, of "Met oefeningen" zonder gekozen oefening;
 * - anders `klopt`.
 */
export function eersteOpenStap(s: WizardStand): Stap {
  if (s.klassen.length === 0 && !s.zonderKlas) return 'klas';
  if (s.vak.trim() === '') return 'vak';
  const verst = stapIndex(s.bereikt);
  if (!s.zonderKlas && verst <= stapIndex('doelen')) return 'doelen';
  if (verst <= stapIndex('begin') || (s.begin === 'oefeningen' && s.oefeningen.length === 0)) return 'begin';
  return 'klopt';
}

/**
 * Mag de leerkracht naar deze stap (uit de url)? Ja als ze niet na de eerste open stap ligt; anders gaat het scherm naar
 * `eersteOpenStap`.
 */
export function stapToegelaten(s: WizardStand, stap: Stap): boolean {
  return STAPPEN.includes(stap) && stapIndex(stap) <= stapIndex(eersteOpenStap(s));
}

/**
 * De titel van de cursus (hoogstens 120 tekens): de eigen titel als die er is; anders het onderwerp (met een hoofdletter);
 * anders "Vak · klas" ("Wiskunde · 1ste leerjaar B", met meer klassen "Wiskunde · 1ste leerjaar B en 2de leerjaar B"); zonder
 * klas het vak; zonder vak "Nieuwe cursus".
 */
export function cursusTitel(s: WizardStand): string {
  const eigenTitel = (s.titel ?? '').trim();
  if (eigenTitel !== '') return samenTitel([eigenTitel], MAX_TITEL);
  const onderwerp = s.onderwerp.trim();
  if (onderwerp !== '') return samenTitel([eersteHoofdletter(onderwerp)], MAX_TITEL);
  const vak = eersteHoofdletter(s.vak.trim());
  const klassen = som(s.klassen.map((k) => klasLabel(k)));
  const titel = samenTitel([vak, klassen], MAX_TITEL);
  return titel !== '' ? titel : 'Nieuwe cursus';
}

// ── Doelen ──────────────────────────────────────────────────────────────────

/**
 * De doelen voor de wizard: voor elke klas (`kaders[i]` hoort bij `stand.klassen[i]`) de sets van het kader die bij het vak
 * passen (`vakVoorstel`: gewone sets en STEM-sets) en de `extraSets` die in het kader staan. Een doel staat er één keer in
 * (sleutel "set|id"), met de klassen waarvoor het geldt. Van een volledige set tellen alle kiesbare doelen van het bestand,
 * van een deelset alleen de nummers van de koppeling.
 *
 * - `score`: `doelScore` voor het onderwerp; de lijst staat op score (hoogste eerst), en daarbinnen in de volgorde van de
 *   eerste klas en de set.
 * - `setsNodig`: sets die nodig zijn maar nog niet in `bestanden` staan (die laadt het scherm, en roept dan opnieuw op).
 * - `geenVak`: geen enkel kader heeft een set die het vak noemt (ook bij een leeg vak).
 * - Heeft een kader voor het vak alleen STEM-sets (wiskunde in de 1ste graad), dan tellen die als de sets van het vak
 *   (`stem` onwaar): een aanvulling op § 6.1, zie het verslag van NC-1.
 */
export function doelenVoorWizard(o: {
  kaders: readonly RichtingKader[];
  bestanden: ReadonlyMap<string, MinimumdoelenSetBestand>;
  vak: string;
  onderwerp: string;
  extraSets?: readonly string[];
}): { doelen: WizardDoel[]; setsNodig: string[]; geenVak: boolean } {
  const stammen = onderwerpStammen(o.onderwerp ?? '');
  const extra = new Set(o.extraSets ?? []);
  const perSleutel = new Map<string, WizardDoel>();
  const setsNodig: string[] = [];
  let geenVak = true;
  (Array.isArray(o.kaders) ? o.kaders : []).forEach((kader, ki) => {
    if (!kader || !Array.isArray(kader.sets)) return;
    const voorstel = vakVoorstel(kader, o.vak ?? '');
    if (voorstel.sets.length + voorstel.stemSets.length > 0) geenVak = false;
    // Heeft het kader voor dit vak alleen STEM-sets (wiskunde in de 1ste graad zit alleen in de sleutelcompetentie
    // "Wiskunde, natuurwetenschappen, technologie, STEM"), dan zijn die de doelen van het vak: anders staat er niets bij
    // "Andere doelen van wiskunde" en past nooit een doel bij het onderwerp.
    const alleenStem = voorstel.sets.length === 0 && voorstel.stemSets.length > 0;
    const gewoon = new Set(alleenStem ? voorstel.stemSets : voorstel.sets);
    const stem = new Set(alleenStem ? [] : voorstel.stemSets);
    for (const k of kader.sets) {
      const id = k.set.id;
      if (!gewoon.has(id) && !stem.has(id) && !extra.has(id)) continue;
      const bestand = o.bestanden.get(id);
      if (!bestand) {
        if (!setsNodig.includes(id)) setsNodig.push(id);
        continue;
      }
      const alleen = k.volledig ? undefined : new Set(k.ids);
      for (const d of kiesbareDoelen(bestand)) {
        if (alleen && !alleen.has(d.id)) continue;
        const sleutel = `${id}|${d.id}`;
        let w = perSleutel.get(sleutel);
        if (!w) {
          w = {
            sleutel,
            set: id,
            id: d.id,
            tekst: d.tekst,
            ...(d.rubriek ? { rubriek: d.rubriek } : {}),
            vakNaam: setNaam(k.set),
            klassen: [],
            score: doelScore(d.tekst, d.rubriek, stammen),
            stem: stem.has(id) && !gewoon.has(id) && !extra.has(id),
          };
          perSleutel.set(sleutel, w);
        }
        if (!w.klassen.includes(ki)) w.klassen.push(ki);
      }
    }
  });
  const doelen = [...perSleutel.values()]
    .map((d, i) => ({ d, i }))
    .sort((a, b) => b.d.score - a.d.score || a.i - b.i)
    .map(({ d }) => d);
  return { doelen, setsNodig, geenVak };
}

/** Het voorstel: de doelen met een score groter dan 0, behalve uit een STEM-set. Zonder onderwerp dus niets. */
export function voorstelKeuze(doelen: readonly WizardDoel[]): string[] {
  return doelen.filter((d) => d.score > 0 && !d.stem).map((d) => d.sleutel);
}

// ── Doelgroep, leerplan en cursus ───────────────────────────────────────────

function klasVanInfo(k: KlasKeuze, info: RichtingInfo | undefined, vak?: string): Doelgroep | undefined {
  if (info && info.groep.nummer === k.groep) {
    return doelgroepVan(info, { groep: k.groep, jaar: k.jaar, soort: k.soort, onderdeel: k.onderdeel }, vak ? { vak } : undefined);
  }
  return doelgroepVoorCursus({ ...k, ...(vak ? { vak } : {}) });
}

/**
 * De doelgroep van de cursus: de eerste klas (via de matrix als `infos[0]` erbij hoort, met het vak), de andere klassen in
 * `ook`. `undefined` zonder klas. (Een aanvulling op § 6.3: het scherm heeft ze ook nodig voor Word, pdf en de AI.)
 */
export function doelgroepVoorWizard(stand: WizardStand, infos: readonly RichtingInfo[]): Doelgroep | undefined {
  if (stand.zonderKlas || stand.klassen.length === 0) return undefined;
  const vak = stand.vak.trim();
  const eerste = klasVanInfo(stand.klassen[0], infos[0], vak);
  if (!eerste) return undefined;
  const ook: KlasVerwijzing[] = [];
  stand.klassen.slice(1).forEach((k, i) => {
    const d = klasVanInfo(k, infos[i + 1]);
    if (d) ook.push({ groep: d.groep, titel: d.titel, soort: d.soort, ...(d.graad !== undefined ? { graad: d.graad } : {}), ...(d.jaar !== undefined ? { jaar: d.jaar } : {}), ...(d.onderdeel !== undefined ? { onderdeel: d.onderdeel } : {}) });
  });
  return doelgroepVoorCursus(ook.length > 0 ? { ...eerste, ook } : eerste);
}

/**
 * Het leerplan voor de gekozen doelen (`stand.doelen`, of het voorstel als dat `null` is). `infos[i]` en `kaders[i]` horen bij
 * `stand.klassen[i]`.
 * - Zonder klas of zonder gekozen doel: `{ geen: true }` (de cursus komt dan zonder leerplan).
 * - Een gekozen doel dat in geen enkel kader staat, of niet (meer) in een geladen set, of een set die niet geladen is: een
 *   probleem, en er is niets gemaakt (de keuze mag nooit stil kleiner worden).
 * - Een leerplan met exact dezelfde keuze op dit toestel (`vindLeerplanMetSelectie`, nagekeken, van dezelfde richting):
 *   `nieuw` onwaar.
 * - Anders een nieuwe samengestelde lijst met alleen de gekozen doelen (`leerplanUitSelectie`), met de doelgroep van de eerste
 *   klas zonder jaar en zonder `volgtKader` (`doelgroepBijRichting`). Niet bevestigd: een probleem, niets bewaren.
 * Gooit nooit.
 */
export function leerplanVoorWizard(o: {
  stand: WizardStand;
  infos: readonly RichtingInfo[];
  kaders: readonly RichtingKader[];
  bestanden: ReadonlyMap<string, MinimumdoelenSetBestand>;
  curricula: readonly Curriculum[];
}): { leerplan: Curriculum; nieuw: boolean } | { geen: true } | { probleem: string } {
  try {
    const { stand, infos, kaders, bestanden } = o;
    if (stand.zonderKlas || stand.klassen.length === 0 || kaders.length === 0) return { geen: true };
    const info = infos[0];
    const kader = kaders[0];
    if (!info || !kader || info.groep.nummer !== stand.klassen[0].groep) return { probleem: FOUT_DOELEN_NIET_VEILIG };
    const sleutels = stand.doelen
      ?? voorstelKeuze(doelenVoorWizard({ kaders, bestanden, vak: stand.vak, onderwerp: stand.onderwerp, extraSets: stand.extraSets }).doelen);
    if (sleutels.length === 0) return { geen: true };

    // Welke doelen mogen: per set van een kader de nummers van de koppeling, of alles bij een volledige set.
    const volgorde: string[] = [];
    const toegelaten = new Map<string, { alle: boolean; ids: Set<string> }>();
    for (const k of kaders) {
      for (const ks of k?.sets ?? []) {
        const id = ks.set.id;
        let t = toegelaten.get(id);
        if (!t) {
          t = { alle: false, ids: new Set() };
          toegelaten.set(id, t);
          volgorde.push(id);
        }
        if (ks.volledig) t.alle = true;
        for (const nr of ks.ids) t.ids.add(nr);
      }
    }
    const perSet = new Map<string, string[]>();
    for (const s of sleutels) {
      if (!isDoelSleutel(s)) return { probleem: FOUT_DOELEN_NIET_VEILIG };
      const { set, id } = splitsSleutel(s);
      const t = toegelaten.get(set);
      if (!t || (!t.alle && !t.ids.has(id))) return { probleem: FOUT_DOELEN_NIET_VEILIG };
      const ids = perSet.get(set) ?? [];
      if (!ids.includes(id)) ids.push(id);
      perSet.set(set, ids);
    }
    const selectie = new Map<string, readonly string[]>();
    for (const set of volgorde) {
      const ids = perSet.get(set);
      if (ids) selectie.set(set, ids);
    }
    const { keuzes, ontbrekend } = naarSetKeuzes(selectie, bestanden);
    if (ontbrekend.length > 0 || keuzes.length !== selectie.size) return { probleem: FOUT_DOELEN_NIET_VEILIG };

    const setIds = keuzes.map((k) => k.bestand.set.id);
    const inEersteKader = setIds.filter((id) => kader.sets.some((k) => k.set.id === id));
    const vak = stand.vak.trim();
    const doelgroep = doelgroepBijRichting(info, kader, inEersteKader, vak);
    const hergebruik = vindLeerplanMetSelectie(o.curricula, selectieVanKeuzes(keuzes), doelgroep);
    if (hergebruik) return { leerplan: hergebruik, nieuw: false };

    const titel = samenTitel([eersteHoofdletter(stand.onderwerp.trim()), titelVoorRichtingLeerplan(info, kader, inEersteKader, eersteHoofdletter(vak) || undefined)]);
    const r = leerplanUitSelectie(keuzes, { titel, vak: vak || undefined, doelgroep });
    if (!r.bevestigd) return { probleem: zonderSetId(r.waarschuwingen[0] ?? FOUT_DOELEN_NIET_VEILIG) };
    return { leerplan: r.leerplan, nieuw: true };
  } catch {
    return { probleem: FOUT_DOELEN_NIET_VEILIG };
  }
}

/** Het eerste hoofdstuk met de eigen oefeningen, zonder doelcodes; `undefined` zonder oefeningen. */
function oefeningenHoofdstuk(ids: readonly string[]): CourseChapter | undefined {
  if (ids.length === 0) return undefined;
  return {
    id: uid(),
    title: HOOFDSTUK_OEFENINGEN,
    sections: [{
      id: uid(),
      title: HOOFDSTUK_OEFENINGEN,
      blocks: ids.map((widgetId) => ({ id: uid(), type: 'widget' as const, widgetId })),
    }],
  };
}

/**
 * De nieuwe cursus (nog niet bewaard). Met een leerplan: `cursusVoorRichting` met een geraamte (een hoofdstuk per set, een
 * sectie per rubriek, de doelcodes al op de secties); zonder: de lege cursus van `createCourse` met de doelgroep. De titel is
 * `cursusTitel`; de doelgroep `doelgroepVoorWizard` (met de andere klassen in `ook`). Is er maar één hoofdstuk en een
 * onderwerp, dan heet het hoofdstuk zoals het onderwerp. Bij de start "oefeningen" komt vooraan een hoofdstuk "Oefeningen om
 * mee te starten" met de gekozen oefeningen die in `oefeningen` (de eigen oefeningen op dit toestel) staan, in de volgorde van
 * de keuze en zonder doelcodes.
 */
export function cursusVoorWizard(o: {
  stand: WizardStand;
  leerplan?: Curriculum;
  infos: readonly RichtingInfo[];
  auteur: string;
  oefeningen?: readonly Pick<Widget, 'id'>[];
}): Course {
  const { stand } = o;
  const titel = cursusTitel(stand);
  const doelgroep = doelgroepVoorWizard(stand, o.infos);
  let cursus: Course;
  if (o.leerplan) {
    cursus = cursusVoorRichting({ titel, auteur: o.auteur, doelgroep, leerplan: o.leerplan, start: 'geraamte' });
  } else {
    cursus = createCourse(titel, o.auteur);
    const dg = doelgroepVoorCursus(doelgroep);
    if (dg) {
      cursus.subtitle = doelgroepTekst(dg);
      cursus.doelgroep = dg;
    }
  }
  return cursusAfwerken(cursus, stand, o.oefeningen);
}

/**
 * Wat elke nieuwe cursus van de wizard na het geraamte krijgt, voor een algemeen vak en voor praktijk (NC-4): is er maar één
 * hoofdstuk en een onderwerp, dan heet het hoofdstuk zoals het onderwerp; bij de start "oefeningen" komt vooraan het hoofdstuk
 * "Oefeningen om mee te starten" met de gekozen oefeningen die in `oefeningen` (de eigen oefeningen op dit toestel) staan, in
 * de volgorde van de keuze en zonder doelcodes. Past de cursus aan en geeft ze terug.
 */
export function cursusAfwerken(cursus: Course, stand: WizardStand, oefeningen?: readonly Pick<Widget, 'id'>[]): Course {
  const onderwerp = stand.onderwerp.trim();
  if (cursus.chapters.length === 1 && onderwerp !== '') {
    cursus.chapters[0] = { ...cursus.chapters[0], title: samenTitel([eersteHoofdletter(onderwerp)], MAX_TITEL) };
  }
  if (stand.begin === 'oefeningen') {
    const bestaand = new Set((oefeningen ?? []).map((w) => w?.id).filter((id): id is string => typeof id === 'string'));
    const hoofdstuk = oefeningenHoofdstuk(stand.oefeningen.filter((id) => bestaand.has(id)));
    if (hoofdstuk) cursus.chapters = [hoofdstuk, ...cursus.chapters];
  }
  return cursus;
}

/**
 * Wat de importpagina uit de routerstate haalt (`state: { nieuweCursus: { curriculumId, doelgroep, titel } }`, § 6.1 punt 6).
 * Met een leerplan: alleen als het op dit toestel staat. Zonder leerplan (een klas waarvoor geen doelen gekozen zijn): alleen
 * als er een geldige klas meekomt, want dan is er iets om mee te nemen. De doelgroep wordt die van een cursus
 * (`doelgroepVoorCursus`, een ongeldige valt weg), de titel één regel van hoogstens 120 tekens (leeg valt weg). Anders
 * `undefined`. Gooit nooit.
 */
export function importStartUitState(
  state: unknown,
  curricula: readonly Curriculum[],
): { curriculumId?: string; doelgroep?: Doelgroep; titel?: string } | undefined {
  try {
    if (!isObject(state)) return undefined;
    const nc = eigen(state, 'nieuweCursus');
    if (!isObject(nc)) return undefined;
    const id = eigen(nc, 'curriculumId');
    const zonderLeerplan = id === undefined;
    if (!zonderLeerplan && (typeof id !== 'string' || id === '' || !curricula.some((c) => c?.id === id))) return undefined;
    const doelgroep = doelgroepVoorCursus(eigen(nc, 'doelgroep'));
    if (zonderLeerplan && !doelgroep) return undefined;
    const titel = eenRegel(eigen(nc, 'titel'), MAX_TITEL);
    return { ...(typeof id === 'string' ? { curriculumId: id } : {}), ...(doelgroep ? { doelgroep } : {}), ...(titel ? { titel } : {}) };
  } catch {
    return undefined;
  }
}
