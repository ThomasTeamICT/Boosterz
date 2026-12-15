// Later een doel toevoegen aan het onzichtbare leerplan van een cursus (pakket NC-5, eis 5 in docs/NIEUWE-CURSUS.md § 2.5).
//
// De ingang "Nieuwe cursus" maakt een leerplan met alleen de doelen die de leerkracht aanvinkte. Wie later een doel van
// hetzelfde vak of beroep wil, mag niet op "onbekende code" botsen: dan komt het doel in het leerplan, zonder dat er iets
// anders verschuift. Dit bestand is de zuivere kern; het venster in de editor gebruikt het.
//
// Invarianten (de tests bewaken ze):
// - Elk bestaand doel houdt exact zijn code, tekst en verwijzing (`refs` of `bkRefs`), en zijn interne id. Secties van
//   cursussen, scores en de dekking gaan op code: geen enkele bestaande code verschuift, ook niet als de officiële volgorde
//   anders is dan de volgorde waarin doelen erbij kwamen, en ook niet na meer keer uitbreiden.
// - Een nieuw doel krijgt een code die met geen bestaande en geen eerder weggelaten code botst, gevormd zoals de codes die
//   het van bij het begin had gekregen, met dezelfde herkomstvelden: de dekking telt het mee.
// - Het resultaat is opnieuw nagekeken door de officiële bron (`gecontroleerd`), met hetzelfde id. Daarom vindt
//   `vindLeerplanMetSelectie` (of `vindBkLeerplan`) het met de uitgebreide keuze, en met de oude keuze niet meer.
// - Lukt een van die dingen niet, dan een probleem en geen leerplan: de aanroeper bewaart niets.
//
// Aanpak: het leerplan wordt opnieuw opgebouwd met de officiële bouwers (`leerplanUitSelectie` met `bestaand`, en
// `leerplanUitBk` voor competenties), en daarna wordt elk bestaand doel tegen het oude nagekeken. `leerplanUitSelectie` met
// `bestaand` houdt de codes al vast (`kenCodesToe`, `weggelatenCodes`) en houdt het id; `leerplanUitBk` kent geen
// `bestaand` met een andere keuze, dus daar zetten we de oude codes terug en laten we de nakijkpoort opnieuw lopen.
// Zelf doelen bijplakken zou de codevorming, rubrieken en nakijkregels van die bouwers moeten nadoen: meer kans op een
// code die net anders is dan wat de rest van de app verwacht.
//
// Puur: geen opslag, geen React, geen netwerk; op `Date.now()` en `uid()` na. Gooit nooit.

import { COMPETENTIE_CODE, doelcodesVanBestand, valideerBkBestand, type BkBestand } from './beroepskwalificaties';
import { controleerBkLeerplan, leerplanUitBk, tekstVanCompetentie, type BkKeuze } from './bkLeerplan';
import type { Course } from './courseTypes';
import { MAX_DOELEN, bevestigLeerplan, isVeiligDoelId, normalizeGoalCode, sanitizeCurriculum } from './curriculum';
import type { Curriculum, CurriculumGoal } from './curriculumTypes';
import { leerplanUitSelectie } from './doelenSamenstellen';
import type { Doelgroep } from './doelgroep';
import { effectieveStatus } from './leerplanStatus';
import type { MinimumdoelenSetBestand } from './minimumdoelen';
import { NAGEKEKEN_DOOR_BRON } from './minimumdoelenLeerplan';
import {
  ALLE_DOELEN_AL_IN_CURSUS,
  FOUT_DOELEN_NIET_VEILIG,
  UITBREIDEN_AANGEPAST,
  UITBREIDEN_GEEN_DOELEN,
  UITBREIDEN_NIET_OFFICIEEL,
  UITBREIDEN_ONLEESBAAR,
} from './nieuweCursusTeksten';
import { naarSetKeuzes, type RichtingKader } from './richtingKader';
import { kiesbareDoelen } from './samenstelKeuze';
import { uid } from './utils';

// ── Types ───────────────────────────────────────────────────────────────────

/** Wat voor leerplan het is: officiële doelen (minimumdoelen) of competenties van een beroepskwalificatie. */
export type UitbreidSoort = 'minimumdoelen' | 'competenties';

export type Uitbreidbaar = { soort: UitbreidSoort } | { soort: 'niet'; reden: string };

/** De geladen officiële gegevens. Alleen wat bij de soort van het leerplan hoort, wordt gebruikt. */
export interface UitbreidGegevens {
  /** Minimumdoelen: de setbestanden per set-id (zoals `doelenVoorWizard` ze krijgt). */
  bestanden?: ReadonlyMap<string, MinimumdoelenSetBestand>;
  /**
   * Minimumdoelen: de kaders van de klassen van de cursus. Met kaders komen alleen doelen in aanmerking die in de koppeling
   * van een kader staan (een volledige set: alle doelen), zoals in de wizard; een set die in geen enkel kader staat, geeft
   * dan niets. Zonder (`undefined`): alle doelen van de sets van het leerplan.
   */
  kaders?: readonly RichtingKader[];
  /** Competenties: de BK-bestanden per versie en de versiemerken uit de index (zoals `leerplanVoorKeuze` ze krijgt). */
  bk?: { bestanden: ReadonlyMap<string, BkBestand>; merken: ReadonlyMap<string, string> };
}

export interface UitbreidKandidaat {
  /** "ODS_9201|w3" (set + vast nummer) of "BK-0390-2|bkc0039200" (versie + competentie). Nooit op het scherm. */
  sleutel: string;
  tekst: string;
  /** De rubriek van het doel, of het soort competentie. */
  rubriek?: string;
  /** De naam van het vak (de korte naam van de set) of van het beroep, voor een kop boven een groep. */
  groep: string;
  /** Een optioneel minimumdoel. */
  optioneel?: boolean;
}

export type Kandidaten =
  | {
    soort: 'ok';
    /** In de volgorde van het leerplan (sets of versies), daarbinnen in de officiële volgorde. */
    kandidaten: UitbreidKandidaat[];
    /** Sets van het leerplan zonder geladen bestand: laden en opnieuw oproepen. Uitbreiden kan pas als dit leeg is. */
    setsNodig: string[];
    /** BK-versies van het leerplan zonder (bruikbaar) bestand: laden en opnieuw oproepen. */
    bkNodig: string[];
  }
  | { soort: 'niet'; reden: string };

export type Uitbreiding =
  /** Nieuw object met hetzelfde id, nagekeken; nog niet bewaard. */
  | { soort: 'uitgebreid'; leerplan: Curriculum; toegevoegd: number }
  /** Er is niets te doen: geen keuze, of alles wat gekozen is, stond er al in. */
  | { soort: 'ongewijzigd'; reden: 'geen-keuze' | 'al-aanwezig' }
  /** Niet veilig: niets bewaren. `tekst` is een zin voor het scherm. */
  | { soort: 'probleem'; tekst: string };

export type UitbreidPlan =
  /** Alleen deze cursus gebruikt het leerplan: het leerplan zelf uitbreiden. */
  | { soort: 'ter-plaatse' }
  /** Ook andere cursussen (`anderen`, hun ids) gebruiken het: eerst `kopieVoorCursus`, de cursus krijgt het nieuwe id. */
  | { soort: 'kopie'; anderen: string[] }
  | { soort: 'niet'; reden: string };

// ── Kleine hulp ─────────────────────────────────────────────────────────────

const SET_ID = /^ODS_\d{1,9}$/;
const BK_VERSIE = /^BK-\d{4}-\d{1,3}$/;
/** Hoeveel sleutels één keuze hoogstens heeft (zoals het aantal doelen van een leerplan). */
const MAX_SLEUTELS = MAX_DOELEN;

function eigen(o: object, sleutel: string): unknown {
  return Object.prototype.hasOwnProperty.call(o, sleutel) ? (o as Record<string, unknown>)[sleutel] : undefined;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function tekstOfLeeg(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function sleutelVan(groep: string, id: string): string {
  return `${groep}|${id}`;
}

/** "groep|id" → beide delen; `undefined` als het geen geldige sleutel is (precies één "|", niets leeg). */
function splits(sleutel: unknown): { groep: string; id: string } | undefined {
  if (typeof sleutel !== 'string' || sleutel.length > 200) return undefined;
  const i = sleutel.indexOf('|');
  if (i <= 0) return undefined;
  const groep = sleutel.slice(0, i);
  const id = sleutel.slice(i + 1);
  if (id === '' || id.includes('|') || id.trim() !== id) return undefined;
  return { groep, id };
}

function probleem(tekst = FOUT_DOELEN_NIET_VEILIG): { soort: 'probleem'; tekst: string } {
  return { soort: 'probleem', tekst };
}

// ── Herkennen ───────────────────────────────────────────────────────────────

/** Wat we uit een uitbreidbaar leerplan lezen. */
interface Gelezen {
  soort: UitbreidSoort;
  id: string;
  /** Per set (of BK-versie), in de volgorde van het leerplan, de vaste nummers (of competentiecodes) in doelvolgorde. */
  selectie: Map<string, string[]>;
  /** Per sleutel "groep|id" het bestaande doel. */
  doelen: Map<string, CurriculumGoal>;
  /**
   * Alle codes van het leerplan (genormaliseerd), ook de weggelaten codes, met de sleutel van hun minimumdoel (`null` als
   * dat niet te zeggen is). Een nieuw doel krijgt nooit de code van een ander doel; een weggelaten doel dat terugkomt, mag
   * zijn eigen code terugkrijgen (zoals `leerplanUitSelectie` dat doet).
   */
  bezet: Map<string, string | null>;
}

/** De enige verwijzing van een doel naar een minimumdoel (`refs`) of een competentie (`bkRefs`); anders `undefined`. */
function enigeVerwijzing(goal: Record<string, unknown>, veld: 'refs' | 'bkRefs', groepVeld: 'set' | 'bk'): { groep: string; id: string } | undefined {
  const lijst = eigen(goal, veld);
  if (!Array.isArray(lijst) || lijst.length !== 1 || !isObject(lijst[0])) return undefined;
  const groep = eigen(lijst[0], groepVeld);
  const id = eigen(lijst[0], 'id');
  if (typeof groep !== 'string' || typeof id !== 'string' || id === '' || id.trim() !== id || id.includes('|')) return undefined;
  return { groep, id };
}

function leegOfGeen(v: unknown): boolean {
  return v === undefined || (Array.isArray(v) && v.length === 0);
}

/**
 * Leest een leerplan dat uitgebreid mag worden, of geeft de reden waarom niet. Streng: elk doel precies één verwijzing
 * naar een set (of versie) van het leerplan, elke verwijzing en elke code één keer, elke set (of versie) minstens één doel.
 */
function lees(leerplan: unknown): Gelezen | { reden: string } {
  try {
    if (!isObject(leerplan)) return { reden: UITBREIDEN_GEEN_DOELEN };
    const herkomst = eigen(leerplan, 'herkomst');
    const methode = isObject(herkomst) ? eigen(herkomst, 'methode') : undefined;
    // Een hele officiële set ("Gebruik als leerplan"): er valt niets bij te zetten.
    if (methode === 'officieel') return { reden: ALLE_DOELEN_AL_IN_CURSUS };
    if (methode !== 'samengesteld' && methode !== 'beroepskwalificatie') return { reden: UITBREIDEN_NIET_OFFICIEEL };
    if (eigen(leerplan, 'kind') === 'eigen') return { reden: UITBREIDEN_NIET_OFFICIEEL };
    const id = eigen(leerplan, 'id');
    const goals = eigen(leerplan, 'goals');
    if (typeof id !== 'string' || id === '' || !Array.isArray(goals) || goals.length === 0) return { reden: UITBREIDEN_ONLEESBAAR };
    if (effectieveStatus(leerplan as unknown as Curriculum) !== 'gecontroleerd') return { reden: UITBREIDEN_AANGEPAST };

    const soort: UitbreidSoort = methode === 'samengesteld' ? 'minimumdoelen' : 'competenties';
    // De groepen van het leerplan, in volgorde: de sets, of de BK-versies.
    const groepen: string[] = [];
    if (soort === 'minimumdoelen') {
      const sets = eigen(leerplan, 'minimumdoelenSets');
      if (!Array.isArray(sets)) return { reden: UITBREIDEN_ONLEESBAAR };
      for (const s of sets as unknown[]) {
        if (typeof s !== 'string' || !SET_ID.test(s) || groepen.includes(s)) return { reden: UITBREIDEN_ONLEESBAAR };
        groepen.push(s);
      }
    } else {
      if (!leegOfGeen(eigen(leerplan, 'minimumdoelenSets'))) return { reden: UITBREIDEN_ONLEESBAAR };
      const versies = eigen(leerplan, 'bkVersies');
      if (!Array.isArray(versies)) return { reden: UITBREIDEN_ONLEESBAAR };
      for (const m of versies as unknown[]) {
        const bk = isObject(m) ? eigen(m, 'bk') : undefined;
        if (typeof bk !== 'string' || !BK_VERSIE.test(bk) || groepen.includes(bk)) return { reden: UITBREIDEN_ONLEESBAAR };
        groepen.push(bk);
      }
    }
    if (groepen.length === 0) return { reden: UITBREIDEN_ONLEESBAAR };

    const selectie = new Map<string, string[]>(groepen.map((g) => [g, []]));
    const doelen = new Map<string, CurriculumGoal>();
    const bezet = new Map<string, string | null>();
    for (const goal of goals as unknown[]) {
      if (!isObject(goal)) return { reden: UITBREIDEN_ONLEESBAAR };
      const ruweCode = eigen(goal, 'code');
      const code = typeof ruweCode === 'string' ? normalizeGoalCode(ruweCode) : '';
      if (code === '' || bezet.has(code)) return { reden: UITBREIDEN_ONLEESBAAR };
      const ref = soort === 'minimumdoelen' ? enigeVerwijzing(goal, 'refs', 'set') : enigeVerwijzing(goal, 'bkRefs', 'bk');
      const ander = soort === 'minimumdoelen' ? eigen(goal, 'bkRefs') : eigen(goal, 'refs');
      if (!ref || !leegOfGeen(ander)) return { reden: UITBREIDEN_ONLEESBAAR };
      if (soort === 'competenties' && !COMPETENTIE_CODE.test(ref.id)) return { reden: UITBREIDEN_ONLEESBAAR };
      const ids = selectie.get(ref.groep);
      const sleutel = sleutelVan(ref.groep, ref.id);
      if (!ids || doelen.has(sleutel)) return { reden: UITBREIDEN_ONLEESBAAR };
      ids.push(ref.id);
      doelen.set(sleutel, goal as unknown as CurriculumGoal);
      bezet.set(code, sleutel);
    }
    // Een set (of versie) zonder doel zou bij het opnieuw opbouwen stil verdwijnen.
    if ([...selectie.values()].some((ids) => ids.length === 0)) return { reden: UITBREIDEN_ONLEESBAAR };
    const weggelaten = eigen(leerplan, 'weggelatenCodes');
    for (const w of Array.isArray(weggelaten) ? (weggelaten as unknown[]) : []) {
      if (!isObject(w)) continue;
      const c = eigen(w, 'code');
      const set = tekstOfLeeg(eigen(w, 'set'));
      const nr = tekstOfLeeg(eigen(w, 'id'));
      if (typeof c !== 'string' || c.trim() === '') continue;
      const code = normalizeGoalCode(c);
      // De eerste eigenaar telt, en een doel in het leerplan gaat voor (zoals `codesVanBestand` in doelenSamenstellen.ts).
      if (!bezet.has(code)) bezet.set(code, set !== '' && nr !== '' ? sleutelVan(set, nr) : null);
    }
    return { soort, id, selectie, doelen, bezet };
  } catch {
    return { reden: UITBREIDEN_ONLEESBAAR };
  }
}

/**
 * Mag er een doel bij dit leerplan? Ja (`soort` 'minimumdoelen' of 'competenties') voor een leerplan dat de app uit
 * officiële gegevens maakte en dat nog nagekeken is: een samengestelde lijst minimumdoelen, of competenties van een
 * beroepskwalificatie; geen eigen kopie; elk doel precies één verwijzing naar een set (of versie) van het leerplan, elke
 * verwijzing en elke code één keer. Anders `{ soort: 'niet', reden }` met een zin voor het scherm: een hele officiële set
 * (alles staat er al in), een eigen leerplan of een leerplan van een net, een leerplan dat met de hand aangepast is
 * (niet meer nagekeken), of kapotte gegevens. Daar blijft de gewone pagina Leerplannen de weg. Gooit nooit.
 */
export function kanUitbreiden(leerplan: unknown): Uitbreidbaar {
  const g = lees(leerplan);
  return 'reden' in g ? { soort: 'niet', reden: g.reden } : { soort: g.soort };
}

// ── Kandidaten ──────────────────────────────────────────────────────────────

/** Een BK-bestand dat door de validator komt en bij zijn versie hoort. */
function bruikbaarBk(b: unknown, bk: string): b is BkBestand {
  try {
    return isObject(b) && eigen(b, 'bk') === bk && valideerBkBestand(b, bk).length === 0;
  } catch {
    return false;
  }
}

function setNaamVan(set: unknown, id: string): string {
  if (!isObject(set)) return id;
  return tekstOfLeeg(eigen(set, 'korteNaam')) || tekstOfLeeg(eigen(set, 'naam')) || id;
}

/** Per set: welke vaste nummers de kaders toelaten (`alle` bij een volledige set); `undefined` = geen beperking. */
function toegelatenDoorKaders(kaders: readonly RichtingKader[] | undefined): Map<string, { alle: boolean; ids: Set<string> }> | undefined {
  if (kaders === undefined) return undefined;
  const uit = new Map<string, { alle: boolean; ids: Set<string> }>();
  for (const k of Array.isArray(kaders) ? kaders : []) {
    for (const ks of Array.isArray(k?.sets) ? k.sets : []) {
      const id = typeof ks?.set?.id === 'string' ? ks.set.id : '';
      if (id === '') continue;
      const t = uit.get(id) ?? { alle: false, ids: new Set<string>() };
      uit.set(id, t);
      if (ks.volledig === true) t.alle = true;
      for (const nr of Array.isArray(ks.ids) ? ks.ids : []) if (typeof nr === 'string') t.ids.add(nr.trim());
    }
  }
  return uit;
}

function kandidatenMinimumdoelen(g: Gelezen, gegevens: UitbreidGegevens): Extract<Kandidaten, { soort: 'ok' }> {
  const kandidaten: UitbreidKandidaat[] = [];
  const setsNodig: string[] = [];
  const toegelaten = toegelatenDoorKaders(gegevens?.kaders);
  const bestanden = gegevens?.bestanden instanceof Map ? gegevens.bestanden : undefined;
  for (const set of g.selectie.keys()) {
    const bestand = bestanden?.get(set);
    if (!bestand || typeof bestand !== 'object' || !isObject(bestand.set) || bestand.set.id !== set || !Array.isArray(bestand.doelen)) {
      setsNodig.push(set);
      continue;
    }
    const mag = toegelaten?.get(set);
    if (toegelaten && !mag) continue;
    const groep = setNaamVan(bestand.set, set);
    for (const d of kiesbareDoelen(bestand)) {
      if (d.id.includes('|') || g.doelen.has(sleutelVan(set, d.id))) continue;
      if (mag && !mag.alle && !mag.ids.has(d.id)) continue;
      kandidaten.push({
        sleutel: sleutelVan(set, d.id),
        tekst: d.tekst,
        ...(d.rubriek ? { rubriek: d.rubriek } : {}),
        groep,
        ...(d.optioneel ? { optioneel: true } : {}),
      });
    }
  }
  return { soort: 'ok', kandidaten, setsNodig, bkNodig: [] };
}

/** De competenties van een bestand die een doel kunnen worden (met code en tekst), zoals de keuze in het venster. */
function competentiesMetTekst(bestand: BkBestand): { id: string; tekst: string; type?: string }[] {
  const codes = doelcodesVanBestand(bestand);
  const gezien = new Set<string>();
  const uit: { id: string; tekst: string; type?: string }[] = [];
  for (const c of Array.isArray(bestand.competenties) ? bestand.competenties : []) {
    if (!isObject(c) || typeof c.id !== 'string' || gezien.has(c.id)) continue;
    gezien.add(c.id);
    const tekst = tekstVanCompetentie(c);
    if (tekst === '' || !codes.has(c.id) || !COMPETENTIE_CODE.test(c.id)) continue;
    const type = tekstOfLeeg(c.type);
    uit.push({ id: c.id, tekst, ...(type ? { type } : {}) });
  }
  return uit;
}

function kandidatenCompetenties(g: Gelezen, gegevens: UitbreidGegevens): Extract<Kandidaten, { soort: 'ok' }> {
  const kandidaten: UitbreidKandidaat[] = [];
  const bkNodig: string[] = [];
  const bestanden = gegevens?.bk?.bestanden instanceof Map ? gegevens.bk.bestanden : undefined;
  for (const bk of g.selectie.keys()) {
    const bestand = bestanden?.get(bk);
    if (!bruikbaarBk(bestand, bk)) {
      bkNodig.push(bk);
      continue;
    }
    const groep = tekstOfLeeg(bestand.titel) || bk;
    for (const c of competentiesMetTekst(bestand)) {
      if (g.doelen.has(sleutelVan(bk, c.id))) continue;
      kandidaten.push({ sleutel: sleutelVan(bk, c.id), tekst: c.tekst, ...(c.type ? { rubriek: c.type } : {}), groep });
    }
  }
  return { soort: 'ok', kandidaten, setsNodig: [], bkNodig };
}

/**
 * De doelen (of competenties) die er nog bij kunnen: van dezelfde sets (of dezelfde beroepskwalificaties) als het
 * leerplan, en nog niet in het leerplan. Minimumdoelen: wat `kiesbareDoelen` geeft (een vast nummer en een tekst), met
 * `gegevens.kaders` alleen wat in de koppeling van een kader staat. Competenties: elke competentie met een tekst van de
 * versie van het leerplan. `setsNodig` en `bkNodig` noemen wat de aanroeper nog moet laden (daarna opnieuw oproepen);
 * de kandidaten van wat al geladen is, staan er al in. Niet uitbreidbaar: `{ soort: 'niet', reden }`. Gooit nooit.
 */
export function kandidatenVoorUitbreiden(leerplan: unknown, gegevens: UitbreidGegevens = {}): Kandidaten {
  const g = lees(leerplan);
  if ('reden' in g) return { soort: 'niet', reden: g.reden };
  try {
    return g.soort === 'minimumdoelen' ? kandidatenMinimumdoelen(g, gegevens) : kandidatenCompetenties(g, gegevens);
  } catch {
    return { soort: 'niet', reden: UITBREIDEN_ONLEESBAAR };
  }
}

// ── Uitbreiden ──────────────────────────────────────────────────────────────

/** De sleutel van een doel in het nieuwe leerplan, of `undefined`. */
function sleutelVanDoel(goal: CurriculumGoal, soort: UitbreidSoort): string | undefined {
  const ref = soort === 'minimumdoelen'
    ? enigeVerwijzing(goal as unknown as Record<string, unknown>, 'refs', 'set')
    : enigeVerwijzing(goal as unknown as Record<string, unknown>, 'bkRefs', 'bk');
  return ref ? sleutelVan(ref.groep, ref.id) : undefined;
}

function zelfdeVerwijzing(a: CurriculumGoal, b: CurriculumGoal, soort: UitbreidSoort): boolean {
  if (soort === 'minimumdoelen') {
    const x = a.refs?.[0];
    const y = b.refs?.[0];
    return !!x && !!y && a.refs?.length === 1 && b.refs?.length === 1 && x.set === y.set && x.id === y.id && x.code === y.code;
  }
  const x = a.bkRefs?.[0];
  const y = b.bkRefs?.[0];
  return !!x && !!y && a.bkRefs?.length === 1 && b.bkRefs?.length === 1 && x.bk === y.bk && x.id === y.id;
}

/**
 * Kijkt het opgebouwde leerplan na tegen het oude, en zet de interne id's van de bestaande doelen terug (ze tellen niet
 * mee in de vingerafdruk). Elk oud doel staat erin met exact dezelfde code, tekst en verwijzing; er zijn precies de nieuwe
 * doelen bij, met een code die niet bezet was; elke code en elk id één keer; nagekeken; hetzelfde id. Anders `undefined`.
 */
function nagaan(g: Gelezen, nieuw: Curriculum, toegevoegd: ReadonlySet<string>): Curriculum | undefined {
  if (!nieuw || nieuw.id !== g.id || !Array.isArray(nieuw.goals)) return undefined;
  if (nieuw.goals.length !== g.doelen.size + toegevoegd.size) return undefined;
  const gezienSleutels = new Set<string>();
  const codes = new Set<string>();
  const oudeIds = new Set([...g.doelen.values()].map((d) => d.id).filter(isVeiligDoelId));
  const goals: CurriculumGoal[] = [];
  for (const goal of nieuw.goals) {
    const sleutel = sleutelVanDoel(goal, g.soort);
    if (!sleutel || gezienSleutels.has(sleutel)) return undefined;
    gezienSleutels.add(sleutel);
    const code = normalizeGoalCode(goal.code);
    if (code === '' || codes.has(code)) return undefined;
    codes.add(code);
    const oud = g.doelen.get(sleutel);
    if (oud) {
      if (goal.code !== oud.code || goal.text !== oud.text || !zelfdeVerwijzing(goal, oud, g.soort)) return undefined;
      goals.push(isVeiligDoelId(oud.id) ? { ...goal, id: oud.id } : goal);
    } else {
      if (!toegevoegd.has(sleutel) || (g.bezet.has(code) && g.bezet.get(code) !== sleutel)) return undefined;
      // Een nieuw doel krijgt nooit het id van een bestaand doel.
      let id = goal.id;
      while (oudeIds.has(id)) id = uid();
      goals.push({ ...goal, id });
    }
  }
  const uit: Curriculum = { ...nieuw, goals };
  // Zoals bewaren en importeren het zien: nog altijd nagekeken, en niets valt weg.
  const gesaneerd = sanitizeCurriculum(uit);
  if (!gesaneerd || gesaneerd.goals.length !== goals.length || gesaneerd.goals.some((x, i) => x.code !== goals[i].code || x.id !== goals[i].id)) return undefined;
  if (effectieveStatus(uit) !== 'gecontroleerd') return undefined;
  return uit;
}

function uitbreidenMinimumdoelen(leerplan: Curriculum, g: Gelezen, nieuw: Map<string, string[]>, gegevens: UitbreidGegevens, toegevoegd: Set<string>): Uitbreiding {
  const bestanden = gegevens?.bestanden instanceof Map ? gegevens.bestanden : new Map<string, MinimumdoelenSetBestand>();
  const selectie = new Map<string, string[]>();
  for (const [set, ids] of g.selectie) selectie.set(set, [...ids, ...(nieuw.get(set) ?? [])]);
  const { keuzes, ontbrekend } = naarSetKeuzes(selectie, bestanden);
  if (ontbrekend.length > 0 || keuzes.length !== selectie.size) return probleem();
  const r = leerplanUitSelectie(keuzes, { titel: tekstOfLeeg(leerplan.title), vak: tekstOfLeeg(leerplan.subject), bestaand: leerplan });
  if (!r.bevestigd) return probleem();
  const uit = nagaan(g, r.leerplan, toegevoegd);
  return uit ? { soort: 'uitgebreid', leerplan: uit, toegevoegd: toegevoegd.size } : probleem();
}

function uitbreidenCompetenties(leerplan: Curriculum, g: Gelezen, nieuw: Map<string, string[]>, gegevens: UitbreidGegevens, toegevoegd: Set<string>): Uitbreiding {
  const bk = gegevens?.bk;
  if (!bk || !(bk.bestanden instanceof Map) || !(bk.merken instanceof Map)) return probleem();
  const keuzes: BkKeuze[] = [];
  for (const [versie, ids] of g.selectie) {
    const bestand = bk.bestanden.get(versie);
    if (!bruikbaarBk(bestand, versie)) return probleem();
    keuzes.push({ bestand, competenties: [...ids, ...(nieuw.get(versie) ?? [])] });
  }
  // Zonder `bestaand`: dat aanvaardt `leerplanUitBk` alleen bij exact dezelfde competenties.
  const u = leerplanUitBk(keuzes, {
    doelgroep: leerplan.doelgroep as Doelgroep,
    merken: bk.merken,
    titel: tekstOfLeeg(leerplan.title),
    vak: tekstOfLeeg(leerplan.subject),
  });
  if (!u.bevestigd) return probleem();
  // De bestaande competenties houden hun code (die van het oude leerplan, ook als het bestand nu een andere code zou geven).
  const goals = u.leerplan.goals.map((goal) => {
    const sleutel = sleutelVanDoel(goal, 'competenties');
    const oud = sleutel ? g.doelen.get(sleutel) : undefined;
    return oud ? { ...goal, code: oud.code } : goal;
  });
  const kandidaat: Curriculum = { ...u.leerplan, id: leerplan.id, createdAt: leerplan.createdAt, goals };
  delete kandidaat.controle;
  const rapport = controleerBkLeerplan(kandidaat, keuzes.map((k) => k.bestand));
  if (!rapport.kanBevestigen) return probleem();
  const bevestigd = bevestigLeerplan(kandidaat, { door: NAGEKEKEN_DOOR_BRON, rapport, samenvatting: u.leerplan.controle?.samenvatting });
  const uit = nagaan(g, bevestigd, toegevoegd);
  return uit ? { soort: 'uitgebreid', leerplan: uit, toegevoegd: toegevoegd.size } : probleem();
}

/**
 * Zet de gekozen doelen (sleutels uit `kandidatenVoorUitbreiden`) in het leerplan. Geeft een nieuw object met hetzelfde id
 * (nog niet bewaard): de bestaande doelen ongewijzigd (code, tekst, verwijzing, id), de nieuwe erbij in de officiële
 * volgorde, opnieuw nagekeken door de officiële bron.
 * - Geen keuze: `ongewijzigd` 'geen-keuze'. Alles wat gekozen is, staat er al in: `ongewijzigd` 'al-aanwezig'. Een sleutel
 *   die er al in staat, wordt naast nieuwe sleutels gewoon overgeslagen.
 * - Een sleutel die geen kandidaat is (een ander vak, buiten het kader, onbekend, kapot), een set of versie die niet geladen
 *   is, een bestaand doel waarvan de officiële tekst intussen veranderde, of een resultaat dat niet nagekeken kan worden:
 *   `probleem`, met `FOUT_DOELEN_NIET_VEILIG`. De keuze wordt nooit stil kleiner.
 * - Niet uitbreidbaar (`kanUitbreiden`): `probleem` met de reden.
 * Gooit nooit.
 */
export function breidLeerplanUit(leerplan: Curriculum, sleutels: readonly string[], gegevens: UitbreidGegevens = {}): Uitbreiding {
  try {
    const g = lees(leerplan);
    if ('reden' in g) return probleem(g.reden);
    if (!Array.isArray(sleutels) || sleutels.length > MAX_SLEUTELS) return probleem();
    if (sleutels.length === 0) return { soort: 'ongewijzigd', reden: 'geen-keuze' };
    const k = kandidatenVoorUitbreiden(leerplan, gegevens);
    if (k.soort !== 'ok' || k.setsNodig.length > 0 || k.bkNodig.length > 0) return probleem();
    const kandidaat = new Set(k.kandidaten.map((x) => x.sleutel));
    const nieuw = new Map<string, string[]>();
    const toegevoegd = new Set<string>();
    for (const s of sleutels as readonly unknown[]) {
      const delen = splits(s);
      if (!delen || !g.selectie.has(delen.groep)) return probleem();
      const sleutel = sleutelVan(delen.groep, delen.id);
      if (g.doelen.has(sleutel) || toegevoegd.has(sleutel)) continue;
      if (!kandidaat.has(sleutel)) return probleem();
      toegevoegd.add(sleutel);
      const ids = nieuw.get(delen.groep) ?? [];
      ids.push(delen.id);
      nieuw.set(delen.groep, ids);
    }
    if (toegevoegd.size === 0) return { soort: 'ongewijzigd', reden: 'al-aanwezig' };
    return g.soort === 'minimumdoelen'
      ? uitbreidenMinimumdoelen(leerplan, g, nieuw, gegevens, toegevoegd)
      : uitbreidenCompetenties(leerplan, g, nieuw, gegevens, toegevoegd);
  } catch {
    return probleem();
  }
}

// ── Een leerplan dat meer cursussen delen ───────────────────────────────────

/**
 * Uitbreiden ter plaatse, of eerst een kopie? `vindLeerplanMetSelectie` hergebruikt een leerplan bij exact dezelfde keuze,
 * dus meer cursussen kunnen één leerplan delen. Een doel toevoegen voor deze cursus mag de telling van een andere cursus
 * niet veranderen: dan `kopie`, met de ids van de andere cursussen (`curriculumId` gelijk aan het id van het leerplan).
 * Gebruikt deze cursus (`cursusId`) het leerplan zelf niet, of ontbreekt ze: `niet`. Gooit nooit.
 *
 * Alleen cursussen hangen hier op het id: oefeningen dragen ook een `curriculumId` (voor de scores per doel), maar die
 * tellen geen leerplan; ze blijven op het oude leerplan wijzen, met dezelfde codes.
 */
export function uitbreidPlan(o: {
  leerplan: Pick<Curriculum, 'id'>;
  cursusId: string;
  cursussen: readonly Pick<Course, 'id' | 'curriculumId'>[];
}): UitbreidPlan {
  try {
    const id = o?.leerplan?.id;
    if (typeof id !== 'string' || id === '') return { soort: 'niet', reden: UITBREIDEN_GEEN_DOELEN };
    const lijst = Array.isArray(o.cursussen) ? o.cursussen : [];
    const deze = lijst.find((c) => isObject(c) && c.id === o.cursusId);
    if (!deze || deze.curriculumId !== id) return { soort: 'niet', reden: UITBREIDEN_GEEN_DOELEN };
    const anderen: string[] = [];
    for (const c of lijst) {
      if (!isObject(c) || c.curriculumId !== id || typeof c.id !== 'string' || c.id === o.cursusId || anderen.includes(c.id)) continue;
      anderen.push(c.id);
    }
    return anderen.length > 0 ? { soort: 'kopie', anderen } : { soort: 'ter-plaatse' };
  } catch {
    return { soort: 'niet', reden: UITBREIDEN_ONLEESBAAR };
  }
}

/**
 * Een kopie van het leerplan voor één cursus: een nieuw id, verder alles gelijk (titel, herkomst, doelgroep, sets of
 * versies, weggelaten codes, en elk doel met dezelfde code, tekst, verwijzing en id). De vingerafdruk van de doelen blijft
 * dus dezelfde en de kopie blijft nagekeken. Geen eigen kopie (`kind` blijft): zo blijft ze uitbreidbaar en vindbaar met
 * `vindLeerplanMetSelectie`. `titel` vervangt de titel (getrimd; leeg: de oude). Nog niet bewaard; de cursus krijgt het
 * nieuwe id als `curriculumId`.
 */
export function kopieVoorCursus(leerplan: Curriculum, opties: { titel?: string; nu?: number } = {}): Curriculum {
  const kopie = JSON.parse(JSON.stringify(leerplan)) as Curriculum;
  let id = uid();
  while (id === leerplan.id) id = uid();
  const nu = typeof opties.nu === 'number' && Number.isFinite(opties.nu) ? opties.nu : Date.now();
  const titel = tekstOfLeeg(opties.titel);
  return { ...kopie, id, ...(titel ? { title: titel } : {}), createdAt: nu, updatedAt: nu };
}

/**
 * Alles samen voor het venster: beslist (`uitbreidPlan`), maakt zo nodig eerst de kopie (`kopieVoorCursus`) en breidt die
 * uit (`breidLeerplanUit`). Bij `uitgebreid` met `kopie` waar: bewaar het nieuwe leerplan, zet `curriculumId` van de cursus
 * op `leerplan.id` en bewaar de cursus (lukt dat niet, het nieuwe leerplan weer wissen). Zonder kopie: het leerplan bewaren
 * (zelfde id). Het oorspronkelijke leerplan verandert nooit als er een kopie komt. Gooit nooit.
 */
export function uitbreidenVoorCursus(o: {
  leerplan: Curriculum;
  cursusId: string;
  cursussen: readonly Pick<Course, 'id' | 'curriculumId'>[];
  sleutels: readonly string[];
  gegevens?: UitbreidGegevens;
  /** De titel van een kopie; leeg: de titel van het leerplan. */
  titelKopie?: string;
}): (Extract<Uitbreiding, { soort: 'uitgebreid' }> & { kopie: boolean }) | Exclude<Uitbreiding, { soort: 'uitgebreid' }> {
  try {
    const plan = uitbreidPlan(o);
    if (plan.soort === 'niet') return probleem(plan.reden);
    const kanNiet = kanUitbreiden(o.leerplan);
    if (kanNiet.soort === 'niet') return probleem(kanNiet.reden);
    if (!Array.isArray(o.sleutels) || o.sleutels.length === 0) return { soort: 'ongewijzigd', reden: 'geen-keuze' };
    const basis = plan.soort === 'kopie' ? kopieVoorCursus(o.leerplan, { titel: o.titelKopie }) : o.leerplan;
    const r = breidLeerplanUit(basis, o.sleutels, o.gegevens ?? {});
    return r.soort === 'uitgebreid' ? { ...r, kopie: plan.soort === 'kopie' } : r;
  } catch {
    return probleem();
  }
}
