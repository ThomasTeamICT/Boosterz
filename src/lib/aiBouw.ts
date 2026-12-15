// ── AI-cursusbouwer in etappes (docs/NIEUWE-CURSUS.md § 4) ──────────────────
//
// Etappe 1 vraagt alleen het kader (hoofdstukken, secties, doelen), de leerkracht keurt het goed, en dan bestaat de
// cursus meteen (met lege secties). Etappe 2 schrijft de inhoud hoofdstuk per hoofdstuk, twee tegelijk, en bewaart na
// elk antwoord: de cursus opnieuw lezen, alleen de secties van dat hoofdstuk vullen die nog leeg zijn, bewaren. Zo
// overschrijft de bouw nooit wat de leerkracht intussen zelf schreef, en is wat klaar is altijd al bewaard.
//
// Zuiver: geen React en geen rechtstreekse fetch. De AI-vraag, het lezen en bewaren van de cursus en het wachten komen
// uit een ingespoten omgeving (`BouwOmgeving`), zodat de hele bouw zonder AI te testen is. `maakBouwOmgeving` geeft de
// echte omgeving voor de app.
//
// Vaste afspraken (invarianten):
// - Titels, id's en doelcodes van hoofdstukken en secties komen uit het kader dat de leerkracht goedkeurde; de AI vult in
//   etappe 2 alleen `blocks` (en `goals` als die nog leeg zijn).
// - Een sectie met minstens één blok wordt nooit aangeraakt.
// - De quiz van een hoofdstuk komt alleen achteraan de laatste sectie, en alleen als die sectie in hetzelfde antwoord
//   inhoud kreeg. Daarom wordt hij alleen gevraagd als de laatste sectie nog leeg is: een tweede quiz kan niet.
// - De oefening wordt bewaard vóór de cursus, zodat de cursus nooit naar een oefening wijst die er niet is.

import { AIError, askAI, extractJson } from './ai';
import { runBatch, type BatchItemStatus } from './aiBatch';
import {
  BLOCK_SCHEMA, goalCodeMatchKey, goalListText, isRealGoalCode, MAX_SOURCE_CHARS, sanitizeAIBlocks,
} from './aiCourse';
import { quizSchemaText, sanitizeGeneratedWidgets } from './aiWidgetGen';
import type { Course, CourseBlock, CourseChapter, CourseSection } from './courseTypes';
import { createCourse, getCourse, sanitizeCourse, saveCourse } from './courses';
import { normalizeGoalCode, normalizeGoalCodes } from './curriculum';
import type { Curriculum, CurriculumGoal } from './curriculumTypes';
import { doelgroepTekst, doelgroepVoorCursus, type Doelgroep } from './doelgroep';
import { geraamteHoofdstukken } from './richtingCursus';
import { saveWidget } from './storage';
import type { Widget } from './types';
import { uid } from './utils';

// ── Grenzen ─────────────────────────────────────────────────────────────────

/** Uitvoerlimiet van de vraag naar het kader (etappe 1). */
export const KADER_MAX_TOKENS = 8000;
/** Uitvoerlimiet van de vraag naar de inhoud van één hoofdstuk (etappe 2). */
export const HOOFDSTUK_MAX_TOKENS = 16000;
/** Hoogstens zoveel alinea's: de nummers blijven zo kort en het kader klein. */
export const MAX_ALINEAS = 300;
/** Korter dan dit is een stukje (een kopje, een losse regel): het gaat samen met het volgende. */
const KORTE_ALINEA = 160;
/** Langer dan dit wordt een stuk verder geknipt (een pdf-tekst zonder witregels). */
const LANGE_ALINEA = 2000;
/** Doelgrootte bij het verder knippen van een lang stuk. */
const KNIP_GROOTTE = 1000;
/** Hoe vaak een te groot hoofdstuk hoogstens gesplitst wordt (2 = in vieren). */
const MAX_SPLITSEN = 2;
/** Wachttijd vóór de nieuwe poging na een tijdelijke fout. */
export const WACHT_NA_TIJDELIJKE_FOUT = 4000;
/** Statussen van de aanbieder die tijdelijk zijn: één nieuwe poging. */
const TIJDELIJKE_STATUSSEN = new Set([429, 500, 502, 503, 529]);
/** De notitie op het blok van de oefenquiz van een hoofdstuk. Ook de herkenning bij "Verder bouwen". */
export const QUIZ_NOTITIE = 'Oefenquiz bij dit hoofdstuk';
const SAMENVATTING_TITEL = 'Samenvatting van dit hoofdstuk';

// ── Teksten voor de leerkracht ──────────────────────────────────────────────

export const FOUT_CURSUS_WEG = 'De cursus bestaat niet meer.';
const FOUT_OPSLAG_VOL = 'Dit hoofdstuk kon niet bewaard worden: de opslag van dit toestel is vol. Maak eerst wat plaats vrij.';
const FOUT_TE_LANG = 'Het antwoord van de AI was te lang of onvolledig, ook in kleinere stukken.';
const FOUT_NIETS_GESCHREVEN = 'De AI schreef niets voor de andere secties.';
const FOUT_NIETS_VOOR_HOOFDSTUK = 'De AI schreef niets voor dit hoofdstuk.';
const GEEN_QUIZ_GEMAAKT = 'De AI maakte geen oefenquiz bij dit hoofdstuk. Je kan er zelf een toevoegen.';
const NUMMERS_NIET_OVERNEMEN = 'De nummers [n] dienen alleen om te verwijzen; neem ze nooit over in je tekst.';
const KADER_ONBRUIKBAAR = 'De AI gaf geen bruikbare opbouw terug. Probeer het opnieuw.';

// ── 1. Bron in alinea's ─────────────────────────────────────────────────────

/** Knipt een te lang stuk (zonder witregels) eerst op regels en dan op spaties, in stukken van ±`KNIP_GROOTTE`. */
function knipLang(stuk: string): string[] {
  if (stuk.length <= LANGE_ALINEA) return [stuk];
  const uit: string[] = [];
  let huidig = '';
  const duw = () => {
    if (huidig.trim()) uit.push(huidig.trim());
    huidig = '';
  };
  for (const regel of stuk.split('\n')) {
    let rest = regel.trim();
    // Een regel die op zich al te lang is: op een spatie knippen (zonder spatie: hard).
    while (rest.length > LANGE_ALINEA) {
      duw();
      let knip = rest.lastIndexOf(' ', KNIP_GROOTTE);
      if (knip < KNIP_GROOTTE / 2) knip = KNIP_GROOTTE;
      uit.push(rest.slice(0, knip).trim());
      rest = rest.slice(knip).trim();
    }
    if (!rest) continue;
    if (huidig && huidig.length + 1 + rest.length > KNIP_GROOTTE) duw();
    huidig = huidig ? `${huidig}\n${rest}` : rest;
  }
  duw();
  return uit.filter(Boolean);
}

/** Voegt opeenvolgende stukken samen tot elk (behalve het laatste) minstens `min` tekens telt. */
function voegSamen(stukken: string[], min: number): string[] {
  const uit: string[] = [];
  let huidig = '';
  for (const s of stukken) {
    huidig = huidig ? `${huidig}\n${s}` : s;
    if (huidig.length >= min) {
      uit.push(huidig);
      huidig = '';
    }
  }
  if (huidig) {
    // Een kort staartje hoort bij het vorige stuk.
    if (uit.length && huidig.length < min) uit[uit.length - 1] = `${uit[uit.length - 1]}\n${huidig}`;
    else uit.push(huidig);
  }
  return uit;
}

/**
 * De bron in alinea's: geknipt op witregels, te lange stukken verder geknipt, korte stukjes samengevoegd, en hoogstens
 * `MAX_ALINEAS` alinea's. Samen nooit meer dan `MAX_SOURCE_CHARS` tekens (de bron wordt eerst daarop begrensd; knippen
 * en samenvoegen maken ze nooit langer). Een lege bron geeft een lege lijst.
 */
export function bronAlineas(bron: string): string[] {
  if (typeof bron !== 'string') return [];
  const tekst = bron.replace(/\r\n?/g, '\n').slice(0, MAX_SOURCE_CHARS);
  if (!tekst.trim()) return [];
  const stukken = tekst
    .split(/\n[ \t]*\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .flatMap(knipLang);
  let alineas = voegSamen(stukken, KORTE_ALINEA);
  if (alineas.length > MAX_ALINEAS) {
    // Elke groep behalve de laatste telt minstens `min` tekens, dus er zijn er hoogstens totaal/min + 1 = MAX_ALINEAS.
    const totaal = alineas.reduce((n, a) => n + a.length, 0);
    alineas = voegSamen(alineas, Math.ceil(totaal / (MAX_ALINEAS - 1)));
  }
  return alineas;
}

/** De alinea's genummerd voor in een vraag: "[1] …", gescheiden door een witregel. `vanaf` is het eerste nummer. */
export function genummerdeBron(alineas: readonly string[], vanaf = 1): string {
  return alineas.map((a, i) => `[${vanaf + i}] ${a}`).join('\n\n');
}

/** Is `bereik` een geldig stuk van `aantal` alinea's (1-gebaseerd, inclusief, eerste ≤ laatste)? */
function geldigBereik(bereik: unknown, aantal: number): bereik is [number, number] {
  if (!Array.isArray(bereik) || bereik.length !== 2) return false;
  const [a, b] = bereik as unknown[];
  return Number.isInteger(a) && Number.isInteger(b) && (a as number) >= 1 && (a as number) <= (b as number) && (b as number) <= aantal;
}

/** Het stuk bron voor één hoofdstuk, genummerd met de echte nummers. Zonder geldig bereik: de hele bron. */
export function bronFragment(alineas: readonly string[], bereik?: readonly [number, number] | null): string {
  if (bereik && geldigBereik([...bereik], alineas.length)) {
    return genummerdeBron(alineas.slice(bereik[0] - 1, bereik[1]), bereik[0]);
  }
  return genummerdeBron(alineas);
}

// ── 2. Types ────────────────────────────────────────────────────────────────

/** Alles wat de leerkracht in stap 1 invulde. Reist mee in de bouwstand (met de bron in alinea's). */
export interface BouwVraag {
  titel: string;
  vak: string;
  /** De doelgroep als tekst voor in de vraag, bv. "2de jaar, Latijn". */
  doelgroepTekst: string;
  wensen: string;
  /** Doelen in eigen woorden. Gaan altijd mee in de vragen, ook naast gekozen leerplandoelen. */
  vrijeDoelen: string;
  leerplanId?: string;
  /** De gekozen leerplandoelen (met code). */
  doelen: CurriculumGoal[];
  bronAlineas: string[];
  /** Richtaantal hoofdstukken; 0 = de AI kiest. */
  hoofdstukken: number;
  /** Per hoofdstuk ook een oefenquiz. */
  metQuiz: boolean;
}

export interface KaderSectie {
  id: string;
  titel: string;
  doelCodes: string[];
  /** Doelen in leerlingtaal ("Ik kan …"). */
  doelen?: string[];
  optioneel?: boolean;
}

export interface KaderHoofdstuk {
  id: string;
  titel: string;
  emoji?: string;
  secties: KaderSectie[];
  /** De alinea's van de bron die bij dit hoofdstuk horen: [eerste, laatste], 1-gebaseerd en inclusief. */
  bron?: [number, number];
}

export interface CursusKader {
  titel: string;
  ondertitel?: string;
  emoji?: string;
  hoofdstukken: KaderHoofdstuk[];
}

// ── Hulpjes ─────────────────────────────────────────────────────────────────

function tekst(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/** Een titel of doel met minstens één letter of cijfer; "…" of "-" uit het sjabloon is een plaatshouder. */
function heeftInhoud(v: string): boolean {
  return /[\p{L}\p{N}]/u.test(v);
}

function lijst(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function object(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function abortFout(): Error {
  const e = new Error('Geannuleerd');
  e.name = 'AbortError';
  return e;
}

function isAbort(e: unknown): boolean {
  return !!e && typeof e === 'object' && (e as { name?: unknown }).name === 'AbortError';
}

function foutTekst(e: unknown): string {
  const m = e && typeof e === 'object' ? (e as { message?: unknown }).message : undefined;
  return typeof m === 'string' && m.trim() ? m.trim() : 'Er ging iets mis.';
}

/** Zet doelen in leerlingtaal om: alleen tekst met inhoud, ingekort tot een redelijk aantal. */
function doelZinnen(v: unknown): string[] {
  return lijst(v)
    .filter((g): g is string => typeof g === 'string')
    .map((g) => g.trim())
    .filter(heeftInhoud)
    .slice(0, 12);
}

/** Codes uit een AI-antwoord, gemapt op de officiële schrijfwijze van de toegelaten lijst ("NW7.1" → "NW 7.1"). */
function filterCodes(
  ruw: unknown,
  toegelaten: Map<string, string> | null,
  teller: { weg: number },
): string[] {
  const uit: string[] = [];
  for (const code of normalizeGoalCodes(ruw)) {
    if (!isRealGoalCode(code)) continue;
    let echt = code;
    if (toegelaten) {
      const gevonden = toegelaten.get(goalCodeMatchKey(code));
      if (!gevonden) {
        teller.weg++;
        continue;
      }
      echt = gevonden;
    }
    if (!uit.includes(echt)) uit.push(echt);
  }
  return uit;
}

function codeKaart(codes: readonly string[] | undefined): Map<string, string> | null {
  const genormaliseerd = normalizeGoalCodes(codes ?? []);
  if (!genormaliseerd.length) return null;
  return new Map(genormaliseerd.map((c) => [goalCodeMatchKey(c), c]));
}

// ── 3. Etappe 1: het kader ──────────────────────────────────────────────────

const KADER_SYSTEM = `Je bent een ervaren Vlaamse leerkracht en leermiddelenauteur die digitale cursussen ontwerpt voor Boosterz.
Je ontwerpt nu ALLEEN de opbouw van een cursus: hoofdstukken en secties met hun doelen. Je schrijft nog geen lestekst.
- Een logische leerlijn: van eenvoudig naar moeilijk, van kennismaken naar toepassen.
- Korte, duidelijke titels in helder Nederlands (Vlaanderen), afgestemd op de doelgroep.
- Markeer verdiepings- of keuzeleerstof met "optional": true.
Antwoord met ALLEEN geldige JSON, zonder uitleg of markdown-hekken.`;

/** De vraag naar het kader (§ 4.2). Bevat de vaste markering `=== OPBOUW (alleen het kader) ===`. */
export function buildKaderPrompt(vraag: BouwVraag): { system: string; prompt: string } {
  const doelen = vraag.doelen ?? [];
  const metLeerplan = doelen.length > 0;
  const bron = vraag.bronAlineas ?? [];
  const delen: string[] = [];
  delen.push('=== OPBOUW (alleen het kader) ===');
  delen.push('Stel de opbouw voor van een digitale cursus: hoofdstukken en secties, met per sectie de doelen. Schrijf GEEN lestekst en geen blokken: die komen later, per hoofdstuk.');
  if (vraag.titel?.trim()) delen.push(`Voorgestelde titel (mag je verfijnen): ${vraag.titel.trim()}`);
  if (vraag.vak?.trim()) delen.push(`Vak/onderwerp: ${vraag.vak.trim()}`);
  if (vraag.doelgroepTekst?.trim()) delen.push(`Doelgroep: ${vraag.doelgroepTekst.trim()}`);
  if (vraag.hoofdstukken > 0) delen.push(`Richtaantal hoofdstukken: ${vraag.hoofdstukken}.`);
  if (vraag.wensen?.trim()) delen.push(`Extra wensen van de leerkracht: ${vraag.wensen.trim()}`);

  if (metLeerplan) {
    const codes = normalizeGoalCodes(doelen.map((d) => d.code));
    delen.push(`Deze LEERPLANDOELEN (met hun officiële code) vormen het skelet van de cursus:\n${goalListText(doelen)}`);
    delen.push([
      'Elke sectie krijgt een veld "goalCodes": de codes van de leerplandoelen waaraan die sectie werkt.',
      `- Gebruik UITSLUITEND codes uit de lijst hierboven, exact zoals ze er staan (${codes.slice(0, 6).join(', ')}${codes.length > 6 ? ', …' : ''}).`,
      `- Elk van de ${codes.length} doelen staat in minstens één sectie die NIET "optional" is. Een doel mag in meer dan één sectie terugkomen.`,
      `- Sluit elk hoofdstuk af met een sectie "${SAMENVATTING_TITEL}". Die sectie hoeft geen eigen code te hebben.`,
    ].join('\n'));
  }
  if (vraag.vrijeDoelen?.trim()) {
    delen.push(metLeerplan
      ? `Extra doelen van de leerkracht (zonder code). Geef ze een plaats in de opbouw, in de secties waar ze passen:\n${vraag.vrijeDoelen.trim()}`
      : `Deze DOELEN vormen het skelet van de cursus. Dek ze allemaal en verwijs ernaar in de "goals" van de secties:\n${vraag.vrijeDoelen.trim()}`);
  }

  if (bron.length) {
    delen.push([
      `BRONMATERIAAL van de leerkracht, in ${bron.length} genummerde alinea's. Volg de opbouw van het materiaal voor de hoofdstukken en secties en voeg geen leerstof toe die er niet in staat.`,
      'Geef elk hoofdstuk een veld "bron": [eerste, laatste], de nummers van de eerste en de laatste alinea die bij dat hoofdstuk horen. Elke alinea hoort bij een hoofdstuk.',
      NUMMERS_NIET_OVERNEMEN,
      `<<<BRON\n${genummerdeBron(bron)}\nBRON>>>`,
    ].join('\n'));
  }

  const regels = [
    'Regels voor de opbouw:',
    '- Hoogstens zes secties per hoofdstuk.',
    '- Geen lestekst, geen blokken, geen oefeningen: alleen titels en doelen.',
  ];
  if (!metLeerplan) regels.push('- Vul per sectie "goals" in: korte doelzinnen in leerlingtaal ("Ik kan …").');
  delen.push(regels.join('\n'));

  const sectie = `{"title":"…",${metLeerplan ? '"goalCodes":["…"],' : '"goals":["Ik kan …"],'}"optional":false}`;
  const hoofdstuk = `{"title":"…","emoji":"…",${bron.length ? '"bron":[1,12],' : ''}"sections":[${sectie}]}`;
  delen.push(`Geef terug: {"course":{"title":"…","subtitle":"…","coverEmoji":"één emoji","chapters":[${hoofdstuk}]}}`);
  return { system: KADER_SYSTEM, prompt: delen.join('\n\n') };
}

export interface SanitizeKaderOpties {
  /** De codes van de gekozen leerplandoelen. Zonder lijst blijven alle echte codes staan. */
  toegelatenCodes?: string[];
  /** Hoeveel alinea's de bron telt (0 zonder bron): een "bron" buiten 1..aantal valt weg. */
  aantalAlineas: number;
}

/**
 * Het kader van de AI → een geldig `CursusKader`, of null als er niets bruikbaars in zat. Verdraagt `{course:{…}}` en de
 * kale vorm. Elk hoofdstuk en elke sectie krijgt een nieuw id (de AI kiest nooit id's). Codes buiten de lijst vallen weg
 * (met de bestaande tolerantie: "NW7.1" is "NW 7.1"), plaatshouders ook. Een sectie zonder titel en zonder codes is leeg
 * en valt weg; een hoofdstuk zonder secties ook.
 */
export function sanitizeKader(json: unknown, opties: SanitizeKaderOpties): { kader: CursusKader | null; waarschuwingen: string[] } {
  const waarschuwingen: string[] = [];
  const envelop = object(json);
  const ruw = object(envelop.course ?? envelop.kader ?? json);
  const toegelaten = codeKaart(opties.toegelatenCodes);
  const teller = { weg: 0 };
  const aantal = Math.max(0, Math.floor(opties.aantalAlineas || 0));
  let zonderBron = 0;

  const hoofdstukken: KaderHoofdstuk[] = [];
  for (const chRuw of lijst(ruw.chapters ?? ruw.hoofdstukken)) {
    const ch = object(chRuw);
    const secties: KaderSectie[] = [];
    for (const seRuw of lijst(ch.sections ?? ch.secties)) {
      const se = object(seRuw);
      const titelRuw = tekst(se.title ?? se.titel).trim();
      const doelCodes = filterCodes(se.goalCodes ?? se.doelCodes, toegelaten, teller);
      const doelen = doelZinnen(se.goals ?? se.doelen);
      if (!heeftInhoud(titelRuw) && doelCodes.length === 0) continue;
      secties.push({
        id: uid(),
        titel: heeftInhoud(titelRuw) ? titelRuw : `Sectie ${secties.length + 1}`,
        doelCodes,
        ...(doelen.length ? { doelen } : {}),
        ...(se.optional === true || se.optioneel === true ? { optioneel: true } : {}),
      });
    }
    if (secties.length === 0) continue;
    const titelRuw = tekst(ch.title ?? ch.titel).trim();
    const emoji = tekst(ch.emoji).trim();
    const bron = ch.bron;
    const h: KaderHoofdstuk = {
      id: uid(),
      titel: heeftInhoud(titelRuw) ? titelRuw : `Hoofdstuk ${hoofdstukken.length + 1}`,
      ...(emoji && emoji.length <= 16 ? { emoji } : {}),
      secties,
    };
    if (aantal > 0) {
      if (geldigBereik(bron, aantal)) h.bron = [bron[0], bron[1]];
      else zonderBron++;
    }
    hoofdstukken.push(h);
  }

  if (teller.weg > 0) waarschuwingen.push(`${teller.weg} doelcode(s) van de AI stonden niet in je leerplan en zijn weggelaten.`);
  if (hoofdstukken.length === 0) return { kader: null, waarschuwingen: [...waarschuwingen, KADER_ONBRUIKBAAR] };
  if (zonderBron > 0) {
    waarschuwingen.push(zonderBron === 1
      ? 'Bij 1 hoofdstuk is niet duidelijk welk deel van je bron erbij hoort: het krijgt de hele bron mee.'
      : `Bij ${zonderBron} hoofdstukken is niet duidelijk welk deel van je bron erbij hoort: ze krijgen de hele bron mee.`);
  }
  const titel = tekst(ruw.title ?? ruw.titel).trim();
  const ondertitel = tekst(ruw.subtitle ?? ruw.ondertitel).trim();
  const emoji = tekst(ruw.coverEmoji ?? ruw.emoji).trim();
  return {
    kader: {
      titel: heeftInhoud(titel) ? titel : 'Nieuwe cursus',
      ...(heeftInhoud(ondertitel) ? { ondertitel } : {}),
      ...(emoji && emoji.length <= 16 ? { emoji } : {}),
      hoofdstukken,
    },
    waarschuwingen,
  };
}

/** Hoeveel hoofdstukken en secties het kader telt (voor de schatting en om een lege opbouw te weigeren). */
export function kaderTelling(kader: CursusKader): { hoofdstukken: number; secties: number } {
  return {
    hoofdstukken: kader.hoofdstukken.length,
    secties: kader.hoofdstukken.reduce((n, h) => n + h.secties.length, 0),
  };
}

/** Hoeveel van de gekozen doelen een plaats hebben in een sectie die niet optioneel is. */
export function kaderDekking(
  kader: CursusKader,
  doelen: readonly CurriculumGoal[],
): { totaal: number; geplaatst: number; ontbrekend: CurriculumGoal[] } {
  const geplaatst = new Set<string>();
  for (const h of kader.hoofdstukken) {
    for (const s of h.secties) {
      if (s.optioneel) continue;
      for (const c of s.doelCodes) geplaatst.add(goalCodeMatchKey(c));
    }
  }
  const gezien = new Set<string>();
  const ontbrekend: CurriculumGoal[] = [];
  let aantalGeplaatst = 0;
  for (const d of doelen) {
    const sleutel = goalCodeMatchKey(tekst(d?.code));
    if (!isRealGoalCode(sleutel) || gezien.has(sleutel)) continue;
    gezien.add(sleutel);
    if (geplaatst.has(sleutel)) aantalGeplaatst++;
    else ontbrekend.push(d);
  }
  return { totaal: gezien.size, geplaatst: aantalGeplaatst, ontbrekend };
}

/**
 * De stukken bron (bereiken van alinea's, 1-gebaseerd en inclusief) die bij geen enkel hoofdstuk horen. Leeg als geen
 * enkel hoofdstuk een bereik heeft: dan krijgt elk hoofdstuk de hele bron en valt er niets uit.
 */
export function bronZonderHoofdstuk(kader: CursusKader, aantalAlineas: number): [number, number][] {
  const bereiken = kader.hoofdstukken.map((h) => h.bron).filter((b): b is [number, number] => !!b && geldigBereik(b, aantalAlineas));
  if (bereiken.length === 0) return [];
  const gedekt = new Array<boolean>(aantalAlineas + 1).fill(false);
  for (const [a, b] of bereiken) for (let i = a; i <= b; i++) gedekt[i] = true;
  const uit: [number, number][] = [];
  let start = 0;
  for (let i = 1; i <= aantalAlineas + 1; i++) {
    const open = i <= aantalAlineas && !gedekt[i];
    if (open && !start) start = i;
    if (!open && start) {
      uit.push([start, i - 1]);
      start = 0;
    }
  }
  return uit;
}

/**
 * Het kader zonder AI, uit het geraamte van het leerplan (`geraamteHoofdstukken`): een hoofdstuk per thema, een sectie
 * per rubriek. Null als het leerplan (beperkt tot `codes`) geen bruikbare doelen heeft.
 */
export function kaderUitGeraamte(leerplan: Curriculum, codes: readonly string[] | undefined, titel: string): CursusKader | null {
  const hoofdstukken = geraamteHoofdstukken(leerplan, codes);
  if (hoofdstukken.length === 0) return null;
  return {
    titel: titel.trim() || 'Nieuwe cursus',
    hoofdstukken: hoofdstukken.map((h) => ({
      id: h.id,
      titel: h.title,
      ...(h.emoji ? { emoji: h.emoji } : {}),
      secties: h.sections.map((s) => ({ id: s.id, titel: s.title, doelCodes: [...(s.goalCodes ?? [])] })),
    })),
  };
}

// ── Bewerkingen op het kader (elk geeft een nieuw kader terug) ──────────────

function metHoofdstukken(kader: CursusKader, f: (h: KaderHoofdstuk) => KaderHoofdstuk | null): CursusKader {
  return {
    ...kader,
    hoofdstukken: kader.hoofdstukken.map(f).filter((h): h is KaderHoofdstuk => h !== null && h.secties.length > 0),
  };
}

function metSectie(kader: CursusKader, sectieId: string, f: (s: KaderSectie) => KaderSectie | null): CursusKader {
  return metHoofdstukken(kader, (h) => (h.secties.some((s) => s.id === sectieId)
    ? { ...h, secties: h.secties.map((s) => (s.id === sectieId ? f(s) : s)).filter((s): s is KaderSectie => s !== null) }
    : h));
}

export function wijzigKaderTitel(kader: CursusKader, titel: string): CursusKader {
  return { ...kader, titel };
}

export function wijzigHoofdstukTitel(kader: CursusKader, hoofdstukId: string, titel: string): CursusKader {
  return metHoofdstukken(kader, (h) => (h.id === hoofdstukId ? { ...h, titel } : h));
}

export function wijzigSectieTitel(kader: CursusKader, sectieId: string, titel: string): CursusKader {
  return metSectie(kader, sectieId, (s) => ({ ...s, titel }));
}

export function schrapHoofdstuk(kader: CursusKader, hoofdstukId: string): CursusKader {
  return metHoofdstukken(kader, (h) => (h.id === hoofdstukId ? null : h));
}

/** Schrapt een sectie; een hoofdstuk zonder secties verdwijnt mee. */
export function schrapSectie(kader: CursusKader, sectieId: string): CursusKader {
  return metSectie(kader, sectieId, () => null);
}

/** Zet een doel (code) bij een sectie; staat het er al, dan verandert er niets. */
export function zetDoelBijSectie(kader: CursusKader, sectieId: string, code: string): CursusKader {
  const c = normalizeGoalCode(tekst(code));
  if (!isRealGoalCode(c)) return kader;
  return metSectie(kader, sectieId, (s) => (s.doelCodes.some((x) => goalCodeMatchKey(x) === goalCodeMatchKey(c))
    ? s
    : { ...s, doelCodes: [...s.doelCodes, c] }));
}

/** Haalt een doel (code) uit een sectie. De sectie zelf blijft staan. */
export function haalDoelUitSectie(kader: CursusKader, sectieId: string, code: string): CursusKader {
  const sleutel = goalCodeMatchKey(tekst(code));
  return metSectie(kader, sectieId, (s) => ({ ...s, doelCodes: s.doelCodes.filter((x) => goalCodeMatchKey(x) !== sleutel) }));
}

// ── 4. Cursus uit kader ─────────────────────────────────────────────────────

/**
 * De cursus uit het goedgekeurde kader: hoofdstukken en secties met de id's uit het kader, de doelcodes, de doelen in
 * leerlingtaal en lege secties. Standaardvelden zoals een nieuwe cursus (`createCourse`), het leerplan en de doelgroep van
 * de leerkracht (nooit van de AI). Gooit een fout als het kader geen enkele sectie heeft: dat moet het scherm voorkomen.
 */
export function cursusUitKader(
  kader: CursusKader,
  o: { auteur: string; leerplanId?: string; doelgroep?: Doelgroep },
): Course {
  if (kaderTelling(kader).secties === 0) throw new Error('De opbouw is leeg: er is geen enkele sectie.');
  const basis = createCourse(kader.titel, o.auteur);
  const dg = doelgroepVoorCursus(o.doelgroep);
  const ondertitel = kader.ondertitel?.trim() || (dg ? doelgroepTekst(dg) : '');
  const chapters: CourseChapter[] = kader.hoofdstukken
    .filter((h) => h.secties.length > 0)
    .map((h) => ({
      id: h.id,
      title: h.titel,
      emoji: h.emoji,
      sections: h.secties.map((s): CourseSection => ({
        id: s.id,
        title: s.titel,
        blocks: [],
        ...(s.doelen?.length ? { goals: [...s.doelen] } : {}),
        ...(s.doelCodes.length ? { goalCodes: [...s.doelCodes] } : {}),
        optional: s.optioneel === true,
      })),
    }));
  const cursus = sanitizeCourse({
    ...basis,
    coverEmoji: kader.emoji || basis.coverEmoji,
    ...(ondertitel ? { subtitle: ondertitel } : {}),
    chapters,
    curriculumId: o.leerplanId || undefined,
    doelgroep: dg,
  });
  if (!cursus) throw new Error('De opbouw is leeg: er is geen enkele sectie.');
  return cursus;
}

/**
 * Het kader zoals het nu in de cursus staat: titels, secties en codes uit de cursus (de leerkracht kan intussen iets
 * veranderd hebben), het stuk bron per hoofdstuk uit het oorspronkelijke kader (op id).
 */
export function kaderUitCursus(cursus: Course, kader?: CursusKader): CursusKader {
  const bronVan = new Map((kader?.hoofdstukken ?? []).map((h) => [h.id, h.bron]));
  return {
    titel: cursus.title,
    ...(cursus.subtitle ? { ondertitel: cursus.subtitle } : {}),
    emoji: cursus.coverEmoji,
    hoofdstukken: cursus.chapters.map((ch) => {
      const bron = bronVan.get(ch.id);
      return {
        id: ch.id,
        titel: ch.title,
        ...(ch.emoji ? { emoji: ch.emoji } : {}),
        secties: ch.sections.map((s) => ({
          id: s.id,
          titel: s.title,
          doelCodes: [...(s.goalCodes ?? [])],
          ...(s.goals?.length ? { doelen: [...s.goals] } : {}),
          ...(s.optional ? { optioneel: true } : {}),
        })),
        ...(bron ? { bron } : {}),
      };
    }),
  };
}

// ── 5. Etappe 2: de inhoud per hoofdstuk ────────────────────────────────────

const HOOFDSTUK_SYSTEM = `Je bent een ervaren Vlaamse leerkracht en leermiddelenauteur die digitale cursussen schrijft voor Boosterz.
De opbouw van de cursus ligt vast: je schrijft nu de inhoud van de secties van één hoofdstuk.
Didactische eisen:
- Elke sectie begint met een callout van kind "goal" die in leerlingtaal zegt wat je er leert.
- Wissel leerstof (text/table/terms) af met verwerking (checklist, accordion met controlevragen).
- Helder Nederlands (Vlaanderen), afgestemd op de doelgroep; leg schooltaalwoorden uit in een terms-blok.
- Verzin geen feiten waar je niet zeker van bent; blijf bij algemeen aanvaarde leerstof.
Antwoord met ALLEEN geldige JSON, zonder uitleg of markdown-hekken.`;

export interface HoofdstukInhoudVraag {
  vraag: BouwVraag;
  kader: CursusKader;
  hoofdstukId: string;
  /** De secties die geschreven moeten worden (de andere van het hoofdstuk zijn context). */
  sectieIds: string[];
  metQuiz: boolean;
}

/** Een doel met code en volledige tekst, of alleen de code als het doel niet bij de gekozen doelen zit. */
function doelRegels(codes: readonly string[], doelen: readonly CurriculumGoal[]): string[] {
  const perSleutel = new Map(doelen.map((d) => [goalCodeMatchKey(tekst(d?.code)), d]));
  return codes.map((c) => {
    const d = perSleutel.get(goalCodeMatchKey(c));
    return d ? `    - ${normalizeGoalCode(d.code)} — ${tekst(d.text).trim()}` : `    - ${c}`;
  });
}

/**
 * De vraag naar de inhoud van één hoofdstuk (§ 4.3). Bevat de vaste markering `=== HOOFDSTUK: <titel> ===` en per te
 * vullen sectie het id letterlijk. Alleen het eigen stuk bron gaat mee (de hele bron als het hoofdstuk geen geldig stuk
 * heeft). Gooit als het hoofdstuk niet in het kader staat.
 */
export function buildHoofdstukInhoudPrompt(v: HoofdstukInhoudVraag): { system: string; prompt: string } {
  const { vraag, kader } = v;
  const index = kader.hoofdstukken.findIndex((h) => h.id === v.hoofdstukId);
  if (index < 0) throw new Error('Dit hoofdstuk staat niet in de opbouw.');
  const h = kader.hoofdstukken[index];
  const teVullen = new Set(v.sectieIds);
  const doelen = vraag.doelen ?? [];
  const delen: string[] = [];

  delen.push(`=== HOOFDSTUK: ${h.titel} ===`);
  delen.push(`Schrijf de inhoud van hoofdstuk ${index + 1} van ${kader.hoofdstukken.length} ("${h.titel}") van de cursus "${kader.titel}". De opbouw ligt vast: verander geen titels, geen doelen en geen volgorde.`);
  if (vraag.vak?.trim()) delen.push(`Vak/onderwerp: ${vraag.vak.trim()}`);
  if (vraag.doelgroepTekst?.trim()) delen.push(`Doelgroep: ${vraag.doelgroepTekst.trim()}`);
  if (vraag.wensen?.trim()) delen.push(`Extra wensen van de leerkracht: ${vraag.wensen.trim()}`);

  const opbouw = kader.hoofdstukken.map((k, i) => {
    const kop = `${i + 1}. ${k.titel}${k.id === h.id ? '   ← dit hoofdstuk' : ''}`;
    return [kop, ...k.secties.map((s) => `   - ${s.titel}`)].join('\n');
  });
  delen.push(`OPBOUW VAN DE HELE CURSUS (alleen als context):\n${opbouw.join('\n')}`);

  const sectieRegels: string[] = [];
  const alGevuld: string[] = [];
  for (const s of h.secties) {
    if (!teVullen.has(s.id)) {
      alGevuld.push(`- ${s.titel}`);
      continue;
    }
    const aard = s.titel.trim() === SAMENVATTING_TITEL
      ? ' (vat de kern van het hoofdstuk samen in enkele zinnen of een lijstje, geen nieuwe leerstof)'
      : s.optioneel ? ' (verdieping, niet voor elke leerling)' : '';
    const regels = [`- id: "${s.id}" — titel: "${s.titel}"${aard}`];
    if (s.doelCodes.length) regels.push('  Leerplandoelen:', ...doelRegels(s.doelCodes, doelen));
    if (s.doelen?.length) regels.push(`  Doelen in leerlingtaal: ${s.doelen.join(' · ')}`);
    sectieRegels.push(regels.join('\n'));
  }
  delen.push(`SCHRIJF DEZE SECTIES (${sectieRegels.length}), in deze volgorde:\n${sectieRegels.join('\n')}`);
  if (alGevuld.length) delen.push(`Deze secties schrijf je nu niet (ze zijn al klaar of komen apart):\n${alGevuld.join('\n')}`);
  if (vraag.vrijeDoelen?.trim()) {
    delen.push(`${doelen.length ? 'Extra doelen van de leerkracht (zonder code)' : 'Doelen van de hele cursus'} (context):\n${vraag.vrijeDoelen.trim()}`);
  }

  const bron = vraag.bronAlineas ?? [];
  if (bron.length) {
    delen.push(
      'BRONMATERIAAL van de leerkracht voor dit hoofdstuk. Baseer je UITSLUITEND hierop: herschrijf in leerlingtaal, laat niets essentieels weg en voeg géén leerstof toe die er niet in staat.'
      + ` ${NUMMERS_NIET_OVERNEMEN}`
      + `\n<<<BRON\n${bronFragment(bron, h.bron)}\nBRON>>>`,
    );
  }

  delen.push(BLOCK_SCHEMA);
  delen.push([
    'Regels:',
    '- Geef elke sectie terug met exact hetzelfde "id" als hierboven.',
    '- Vul per sectie "goals" in: de doelen van die sectie in leerlingtaal ("Ik kan …").',
    '- Elke sectie krijgt "blocks": begin met een "goal"-callout, wissel leerstof en verwerking af.',
  ].join('\n'));

  let envelop = '{"secties":[{"id":"…","goals":["Ik kan …"],"blocks":[blok,…]}]';
  if (v.metQuiz) {
    envelop += ',"quiz":{"title":"…","config":{"questions":[vraag,…],"layout":"single"}}';
    const quiz = [
      'Maak ook één oefenquiz van 4 à 6 vragen over dit hoofdstuk, in het veld "quiz".',
      quizSchemaText({ goalCode: doelen.length > 0 }),
    ];
    if (doelen.length) {
      const codes = normalizeGoalCodes(h.secties.flatMap((s) => s.doelCodes));
      quiz.push(`Geef elke vraag ook een "goalCode": de code van het leerplandoel dat ze toetst${codes.length ? `, uit deze lijst: ${codes.join(', ')}` : ''}.`);
    }
    delen.push(quiz.join('\n'));
  }
  envelop += '}';
  delen.push(`Geef terug: ${envelop}`);
  return { system: HOOFDSTUK_SYSTEM, prompt: delen.join('\n\n') };
}

export interface HoofdstukInhoud {
  /** Per sectie-id: de blokken (minstens één) en eventueel de doelen in leerlingtaal. */
  secties: Record<string, { goals?: string[]; blocks: CourseBlock[] }>;
  quiz: Widget | null;
  /** De gevraagde secties waarvoor de AI niets bruikbaars schreef. */
  leeg: string[];
  waarschuwingen: string[];
}

/** Blokken van de AI: alleen tekstblokken, met eigen nieuwe id's (een id van de AI zou dubbel kunnen zijn). */
function aiBlokken(ruw: unknown, waarschuwingen: string[]): CourseBlock[] {
  const zonderId = lijst(ruw).map((b) => {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return b;
    const kopie = { ...(b as Record<string, unknown>) };
    delete kopie.id;
    return kopie;
  });
  return sanitizeAIBlocks({ blocks: zonderId }, waarschuwingen);
}

const idSleutel = (id: string): string => id.trim().toLowerCase();

/** Is dit blok echte inhoud? Een doelkader, een kop of een scheidingslijn alleen is dat niet. */
function isEchteInhoud(b: CourseBlock): boolean {
  if (b.type === 'divider' || b.type === 'heading') return false;
  return !(b.type === 'callout' && b.kind === 'goal');
}

/**
 * Het antwoord voor één hoofdstuk → blokken per sectie en de quiz. Koppelt op id; herkent het geen enkel id en klopt het
 * aantal, dan op positie. Alleen tekstblokken (zoals `keepAITextBlocks`); een sectie zonder blokken komt niet in het
 * resultaat maar in `leeg`. De quiz zoals in `sanitizeAICourse`.
 */
export function sanitizeHoofdstukInhoud(
  json: unknown,
  opties: { sectieIds: string[]; toegelatenCodes?: string[] },
): HoofdstukInhoud {
  const waarschuwingen: string[] = [];
  const envelop = object(json);
  const ruweSecties = lijst(
    Array.isArray(json) ? json : (envelop.secties ?? envelop.sections ?? object(envelop.chapter ?? envelop.hoofdstuk).sections),
  ).map(object);
  // Id's vergelijken zonder spaties en hoofdletters: de AI tikt ze soms net anders over.
  const opSleutel = new Map(opties.sectieIds.map((id) => [idSleutel(id), id] as const));
  const echtId = (v: unknown): string => (typeof v === 'string' ? opSleutel.get(idSleutel(v)) ?? '' : '');
  const herkend = ruweSecties.some((s) => !!echtId(s.id));
  const opPositie = !herkend && ruweSecties.length === opties.sectieIds.length;

  const blokWaarschuwingen: string[] = [];
  const secties: HoofdstukInhoud['secties'] = {};
  ruweSecties.forEach((s, i) => {
    const id = opPositie ? opties.sectieIds[i] : echtId(s.id);
    if (!id || secties[id]) return;
    const blocks = aiBlokken(s.blocks ?? s.blokken, blokWaarschuwingen);
    // Alleen een doelkader, een kop of een lijn is geen inhoud: de sectie blijft leeg en wordt opnieuw gevraagd.
    if (!blocks.some(isEchteInhoud)) return;
    const goals = doelZinnen(s.goals ?? s.doelen);
    secties[id] = { ...(goals.length ? { goals } : {}), blocks };
  });
  // Eén melding per soort, niet per blok.
  waarschuwingen.push(...new Set(blokWaarschuwingen));

  let quiz: Widget | null = null;
  const quizRuw = envelop.quiz ?? lijst(envelop.widgets)[0];
  if (quizRuw && typeof quizRuw === 'object') {
    const q = { ...(quizRuw as Record<string, unknown>), type: 'quiz' };
    const gen = sanitizeGeneratedWidgets({ widgets: [q] }, { allowedGoalCodes: normalizeGoalCodes(opties.toegelatenCodes ?? []) });
    quiz = gen.widgets.find((w) => w.type === 'quiz') ?? null;
    waarschuwingen.push(...gen.warnings.map((m) => `Oefenquiz: ${m}`));
  }
  const leeg = opties.sectieIds.filter((id) => !secties[id]);
  return { secties, quiz, leeg, waarschuwingen };
}

/** Id's van de secties van een hoofdstuk zonder blokken (leeg als het hoofdstuk niet bestaat). */
export function legeSecties(cursus: Course, hoofdstukId: string): string[] {
  const ch = cursus.chapters.find((c) => c.id === hoofdstukId);
  return ch ? ch.sections.filter((s) => s.blocks.length === 0).map((s) => s.id) : [];
}

/** Het id van de oefenquiz die de bouwer in dit hoofdstuk zette, als die er staat. */
export function hoofdstukQuizId(cursus: Course, hoofdstukId: string): string | undefined {
  const ch = cursus.chapters.find((c) => c.id === hoofdstukId);
  for (const s of ch?.sections ?? []) {
    for (const b of s.blocks) if (b.type === 'widget' && b.note === QUIZ_NOTITIE && b.widgetId) return b.widgetId;
  }
  return undefined;
}

/**
 * Vult de secties van één hoofdstuk die in `cursus` nog leeg zijn. Een sectie met inhoud blijft onaangeroerd (ze komt in
 * `overgeslagen`). `goals` alleen als de sectie er nog geen heeft; titel, id en doelcodes blijven. De quiz komt achteraan
 * de laatste sectie van het hoofdstuk, alleen als die sectie in deze aanroep gevuld werd. Zuiver: een nieuwe cursus.
 */
export function vulHoofdstuk(
  cursus: Course,
  hoofdstukId: string,
  inhoud: Record<string, { goals?: string[]; blocks: CourseBlock[] }>,
  quiz?: Widget | null,
): { cursus: Course; gevuld: string[]; overgeslagen: string[]; quizGeplaatst: boolean } {
  const gevuld: string[] = [];
  const overgeslagen: string[] = [];
  let quizGeplaatst = false;
  const ch = cursus.chapters.find((c) => c.id === hoofdstukId);
  if (!ch) return { cursus, gevuld, overgeslagen: Object.keys(inhoud), quizGeplaatst };
  const laatste = ch.sections[ch.sections.length - 1];
  const sections = ch.sections.map((s) => {
    const nieuw = inhoud[s.id];
    if (!nieuw || nieuw.blocks.length === 0) return s;
    if (s.blocks.length > 0) {
      overgeslagen.push(s.id);
      return s;
    }
    gevuld.push(s.id);
    const blocks: CourseBlock[] = nieuw.blocks.map((b) => ({ ...b }));
    if (quiz && s === laatste) {
      blocks.push({ id: uid(), type: 'widget', widgetId: quiz.id, note: QUIZ_NOTITIE });
      quizGeplaatst = true;
    }
    return {
      ...s,
      blocks,
      ...(!s.goals?.length && nieuw.goals?.length ? { goals: [...nieuw.goals] } : {}),
    };
  });
  // Ids uit het antwoord die niet (meer) in dit hoofdstuk staan, zijn ook overgeslagen.
  for (const id of Object.keys(inhoud)) {
    if (!ch.sections.some((s) => s.id === id)) overgeslagen.push(id);
  }
  if (gevuld.length === 0) return { cursus, gevuld, overgeslagen, quizGeplaatst: false };
  return {
    cursus: { ...cursus, chapters: cursus.chapters.map((c) => (c.id === hoofdstukId ? { ...c, sections } : c)) },
    gevuld,
    overgeslagen,
    quizGeplaatst,
  };
}

// ── 6. De bouw zelf ─────────────────────────────────────────────────────────

export interface BouwOmgeving {
  /** Eén AI-vraag. `onTekens` krijgt het aantal tekens dat tot nu toe in dit antwoord binnenkwam. */
  vraagAI(v: {
    system: string;
    prompt: string;
    maxTokens: number;
    taak: string;
    signal: AbortSignal;
    onTekens?: (aantal: number) => void;
  }): Promise<string>;
  leesCursus(id: string): Course | undefined;
  /** false als er niets bewaard is (volle of geblokkeerde opslag). */
  bewaarCursus(cursus: Course): boolean;
  /** Bewaart de oefenquiz. Geeft het false terug, dan komt de quiz niet in de cursus. */
  bewaarOefening(oefening: Widget): boolean | void;
  /** Wacht `ms` milliseconden; gooit een AbortError als `signal` vuurt. */
  wacht(ms: number, signal: AbortSignal): Promise<void>;
  bewaarStand?(stand: BouwStand): void;
  /** Wist de bouwstand (alles klaar, of de cursus bestaat niet meer). */
  wisStand?(cursusId: string): void;
}

/** Een fout die de hele bouw stopt: de cursus is weg. */
class CursusWegFout extends Error {
  constructor() {
    super(FOUT_CURSUS_WEG);
    this.name = 'CursusWegFout';
  }
}

function isAIFout(e: unknown): e is AIError {
  return !!e && typeof e === 'object' && (e as { name?: unknown }).name === 'AIError';
}

/** Een tijdelijke fout van de dienst: 429, 500, 502, 503, 529, of de dienst onbereikbaar / verbinding weg. */
export function isTijdelijkeFout(e: unknown): boolean {
  if (!isAIFout(e)) return false;
  return e.verbinding === true || (typeof e.status === 'number' && TIJDELIJKE_STATUSSEN.has(e.status));
}

/** Een AI-vraag met één nieuwe poging na een tijdelijke fout. Een AbortError gaat altijd door. */
async function vraagMetPoging(
  omg: BouwOmgeving,
  v: Parameters<BouwOmgeving['vraagAI']>[0],
): Promise<string> {
  if (v.signal.aborted) throw abortFout();
  try {
    return await omg.vraagAI(v);
  } catch (e) {
    if (isAbort(e) || v.signal.aborted) throw isAbort(e) ? e : abortFout();
    if (!isTijdelijkeFout(e)) throw e;
    await omg.wacht(WACHT_NA_TIJDELIJKE_FOUT, v.signal);
    if (v.signal.aborted) throw abortFout();
    return await omg.vraagAI(v);
  }
}

/**
 * Etappe 1 in één aanroep: de vraag naar het kader, met één nieuwe poging na een tijdelijke fout, nagekeken met
 * `sanitizeKader`. Gooit de fout van de AI (leesbaar), of een AbortError.
 */
export async function vraagKader(
  omg: BouwOmgeving,
  vraag: BouwVraag,
  signal: AbortSignal,
  opTekens?: (aantal: number) => void,
): Promise<{ kader: CursusKader | null; waarschuwingen: string[] }> {
  const p = buildKaderPrompt(vraag);
  const antwoord = await vraagMetPoging(omg, {
    ...p, maxTokens: KADER_MAX_TOKENS, taak: 'cursus: opbouw', signal, onTekens: opTekens,
  });
  return sanitizeKader(extractJson(antwoord), {
    toegelatenCodes: (vraag.doelen ?? []).map((d) => d.code),
    aantalAlineas: (vraag.bronAlineas ?? []).length,
  });
}

export interface HoofdstukResultaat {
  /** Secties die in deze aanroep inhoud kregen. */
  gevuld: string[];
  /** Secties van het hoofdstuk die na de bouw nog leeg zijn. */
  leeg: string[];
  /** De oefenquiz van het hoofdstuk (ook een die er al stond). */
  quizId?: string;
  waarschuwingen: string[];
  /** Geen lege secties meer. */
  klaar: boolean;
  /** Waarom het hoofdstuk niet klaar is, in een zin voor de leerkracht. */
  fout?: string;
}

/**
 * Schrijft de nog lege secties van één hoofdstuk. Leest de bewaarde cursus opnieuw (niet de cursus van bij de start), en
 * bewaart na elk geslaagd antwoord met lees-wijzig-bewaar. Een afgekapt of onvolledig antwoord over meer dan één sectie
 * wordt in twee helften opnieuw gevraagd (hoogstens twee keer splitsen); een tijdelijke fout krijgt na 4 seconden één
 * nieuwe poging. Gooit een AbortError bij afbreken (wat al bewaard is, blijft) en een fout als de cursus niet meer
 * bestaat; elke andere fout komt in `fout` van het resultaat.
 * `opVoortgang` krijgt het aantal tekens dat de AI voor dit hoofdstuk al schreef.
 */
export async function bouwHoofdstuk(
  omg: BouwOmgeving,
  stand: BouwStand,
  hoofdstukId: string,
  signal: AbortSignal,
  opVoortgang?: (tekens: number) => void,
): Promise<HoofdstukResultaat> {
  if (signal.aborted) throw abortFout();
  const begin = omg.leesCursus(stand.cursusId);
  if (!begin) throw new CursusWegFout();
  const waarschuwingen: string[] = [];
  const hoofdstuk = begin.chapters.find((c) => c.id === hoofdstukId);
  if (!hoofdstuk) {
    return {
      gevuld: [], leeg: [], waarschuwingen: ['Dit hoofdstuk staat niet meer in de cursus: er is niets geschreven.'], klaar: true,
    };
  }
  const teVullen = legeSecties(begin, hoofdstukId);
  const bestaandeQuiz = hoofdstukQuizId(begin, hoofdstukId);
  if (teVullen.length === 0) {
    return { gevuld: [], leeg: [], quizId: bestaandeQuiz ?? stand.quizzen[hoofdstukId], waarschuwingen, klaar: true };
  }

  const kader = kaderUitCursus(begin, stand.kader);
  const laatsteSectie = hoofdstuk.sections[hoofdstuk.sections.length - 1]?.id;
  // De quiz alleen als de leerkracht ze vroeg, het hoofdstuk er nog geen heeft, en de laatste sectie nog leeg is: alleen
  // daar kan ze komen. Zo kan "opnieuw proberen" nooit een tweede quiz maken.
  const quizGevraagd = stand.vraag.metQuiz && !bestaandeQuiz && !stand.quizzen[hoofdstukId]
    && !!laatsteSectie && teVullen.includes(laatsteSectie);
  const toegelaten = normalizeGoalCodes((stand.vraag.doelen ?? []).map((d) => d.code));

  const gevuld: string[] = [];
  const fouten: string[] = [];
  let quizId: string | undefined = bestaandeQuiz;
  let quizNietBewaard = false;
  let tekensKlaar = 0;

  /** Lees-wijzig-bewaar van één geslaagd antwoord. */
  const verwerk = (inhoud: HoofdstukInhoud) => {
    const nu = omg.leesCursus(stand.cursusId);
    if (!nu) throw new CursusWegFout();
    // Eerst zonder quiz uitrekenen: alleen een quiz die echt geplaatst wordt, wordt als oefening bewaard.
    const proef = vulHoofdstuk(nu, hoofdstukId, inhoud.secties, inhoud.quiz);
    let resultaat = proef;
    let nieuweQuiz: string | undefined;
    if (proef.quizGeplaatst && inhoud.quiz) {
      const oefening: Widget = nu.curriculumId ? { ...inhoud.quiz, curriculumId: nu.curriculumId } : inhoud.quiz;
      if (omg.bewaarOefening(oefening) === false) {
        resultaat = vulHoofdstuk(nu, hoofdstukId, inhoud.secties, null);
        waarschuwingen.push('De oefenquiz kon niet bewaard worden: de opslag van dit toestel is vol.');
        quizNietBewaard = true;
      } else {
        nieuweQuiz = oefening.id;
      }
    }
    if (resultaat.overgeslagen.length) {
      waarschuwingen.push(resultaat.overgeslagen.length === 1
        ? 'Een sectie die intussen al inhoud had, bleef ongewijzigd.'
        : `${resultaat.overgeslagen.length} secties die intussen al inhoud hadden, bleven ongewijzigd.`);
    }
    if (resultaat.gevuld.length === 0) return;
    if (!omg.bewaarCursus(resultaat.cursus)) throw new Error(FOUT_OPSLAG_VOL);
    // Pas nu staat de quiz echt in de cursus. Eerder toekennen zou een quiz onthouden die nergens staat.
    if (nieuweQuiz) quizId = nieuweQuiz;
    gevuld.push(...resultaat.gevuld);
  };

  const vraagDeel = async (sectieIds: string[], metQuiz: boolean, diepte: number): Promise<void> => {
    if (signal.aborted) throw abortFout();
    const p = buildHoofdstukInhoudPrompt({ vraag: stand.vraag, kader, hoofdstukId, sectieIds, metQuiz });
    let antwoord: string;
    let json: unknown;
    let splitsbaar: unknown = null;
    try {
      antwoord = await vraagMetPoging(omg, {
        ...p,
        maxTokens: HOOFDSTUK_MAX_TOKENS,
        taak: 'cursus: hoofdstuk',
        signal,
        onTekens: (n) => opVoortgang?.(tekensKlaar + n),
      });
      tekensKlaar += antwoord.length;
      opVoortgang?.(tekensKlaar);
      try {
        json = extractJson(antwoord);
      } catch (e) {
        // Zonder één accolade of haak is er niets om in kleinere stukken te redden: meteen de fout.
        if (!/[{[]/.test(antwoord)) {
          fouten.push(foutTekst(e));
          return;
        }
        splitsbaar = e; // onvolledige of kapotte JSON
      }
    } catch (e) {
      if (isAbort(e)) throw e;
      if (isAIFout(e) && e.afgekapt) splitsbaar = e;
      else {
        fouten.push(foutTekst(e));
        return;
      }
    }
    if (splitsbaar) {
      if (sectieIds.length > 1 && diepte < MAX_SPLITSEN) {
        const midden = Math.ceil(sectieIds.length / 2);
        const eerste = sectieIds.slice(0, midden);
        const tweede = sectieIds.slice(midden);
        // De quiz hoort bij het deel met de laatste sectie.
        await vraagDeel(eerste, false, diepte + 1);
        await vraagDeel(tweede, metQuiz, diepte + 1);
        return;
      }
      fouten.push(sectieIds.length > 1 || diepte > 0 ? FOUT_TE_LANG : foutTekst(splitsbaar));
      return;
    }
    const inhoud = sanitizeHoofdstukInhoud(json, { sectieIds, toegelatenCodes: toegelaten });
    waarschuwingen.push(...inhoud.waarschuwingen);
    verwerk(metQuiz ? inhoud : { ...inhoud, quiz: null });
  };

  try {
    await vraagDeel(teVullen, quizGevraagd, 0);
  } catch (e) {
    if (isAbort(e) || e instanceof CursusWegFout) throw e;
    // Bewaren mislukte (opslag vol): wat er al stond, blijft; het hoofdstuk is niet klaar.
    fouten.push(foutTekst(e));
  }

  const eind = omg.leesCursus(stand.cursusId);
  if (!eind) throw new CursusWegFout();
  const eindHoofdstuk = eind.chapters.find((c) => c.id === hoofdstukId);
  const leeg = legeSecties(eind, hoofdstukId);
  const eindQuiz = hoofdstukQuizId(eind, hoofdstukId) ?? quizId;
  // De quiz was gevraagd en haar sectie is geschreven, maar de AI gaf er geen (of een onbruikbare) mee.
  if (quizGevraagd && !eindQuiz && !quizNietBewaard && !!laatsteSectie && gevuld.includes(laatsteSectie)) {
    waarschuwingen.push(GEEN_QUIZ_GEMAAKT);
  }
  const uniekeWaarschuwingen = [...new Set(waarschuwingen)];
  if (leeg.length === 0) {
    return { gevuld, leeg, quizId: eindQuiz, waarschuwingen: uniekeWaarschuwingen, klaar: true };
  }
  const totaal = eindHoofdstuk?.sections.length ?? 0;
  const metInhoud = totaal - leeg.length;
  const reden = fouten[0] ?? (metInhoud === 0 ? FOUT_NIETS_VOOR_HOOFDSTUK : FOUT_NIETS_GESCHREVEN);
  return {
    gevuld,
    leeg,
    quizId: eindQuiz,
    waarschuwingen: uniekeWaarschuwingen,
    klaar: false,
    fout: `${metInhoud} van ${totaal} secties kregen inhoud. ${reden}`,
  };
}

/** Wat het scherm per hoofdstuk toont tijdens de bouw. */
export interface HoofdstukVoortgang {
  status: BatchItemStatus;
  /** Tekens die de AI voor dit hoofdstuk al schreef (een teken van leven, niet de tekst zelf). */
  tekens: number;
  fout?: string;
  waarschuwingen: string[];
}

export interface BouwVoortgang {
  hoofdstukken: Record<string, HoofdstukVoortgang>;
  /** De bouwstand zoals ze nu is (na elk afgewerkt hoofdstuk bijgewerkt). */
  stand: BouwStand;
}

export interface BouwResultaat {
  hoofdstukken: Record<string, HoofdstukVoortgang>;
  stand: BouwStand;
  /** De leerkracht brak de bouw af. */
  geannuleerd: boolean;
  /** De cursus bestaat niet meer: de bouw stopte, en niets werd nog bewaard. */
  cursusWeg: boolean;
}

/**
 * Schrijft de gegeven hoofdstukken, `gelijktijdig` tegelijk (standaard 2), met `runBatch`. Na elk hoofdstuk wordt de
 * bouwstand bijgewerkt en via `omg.bewaarStand` doorgegeven; zijn alle hoofdstukken van het kader klaar, dan wist
 * `omg.wisStand` ze. Verdwijnt de cursus, dan stopt alles en wordt niets meer bewaard. "Opnieuw proberen" en "Verder
 * bouwen" zijn dezelfde aanroep: alleen de lege secties worden gevuld.
 */
export async function bouwCursus(
  omg: BouwOmgeving,
  beginStand: BouwStand,
  o: {
    hoofdstukIds: string[];
    gelijktijdig?: number;
    signal: AbortSignal;
    opVoortgang?: (v: BouwVoortgang) => void;
  },
): Promise<BouwResultaat> {
  let stand: BouwStand = beginStand;
  let cursusWeg = false;
  const intern = new AbortController();
  const stop = () => intern.abort();
  if (o.signal.aborted) intern.abort();
  else o.signal.addEventListener('abort', stop);

  const ids = [...new Set(o.hoofdstukIds)];
  const voortgang: Record<string, HoofdstukVoortgang> = {};
  for (const id of ids) voortgang[id] = { status: 'wachten', tekens: 0, waarschuwingen: [] };
  const meld = () => o.opVoortgang?.({ hoofdstukken: { ...voortgang }, stand });
  const zet = (id: string, deel: Partial<HoofdstukVoortgang>) => {
    voortgang[id] = { ...voortgang[id], ...deel };
    meld();
  };

  /** Zonder `status` blijven status en fout zoals ze waren (na afbreken: alleen de quiz bijhouden). */
  const werkStandBij = (id: string, status: BouwStatus | null, fout?: string, quizId?: string) => {
    if (cursusWeg) return;
    const fouten = { ...stand.fouten };
    if (status && fout) fouten[id] = fout;
    else if (status) delete fouten[id];
    const quizzen = { ...stand.quizzen };
    if (quizId) quizzen[id] = quizId;
    stand = { ...stand, status: status ? { ...stand.status, [id]: status } : stand.status, fouten, quizzen };
    omg.bewaarStand?.(stand);
  };

  /** Een oefenquiz die al in het hoofdstuk staat (ook na afbreken), komt in de stand. */
  const quizUitCursus = (id: string): string | undefined => {
    const c = omg.leesCursus(stand.cursusId);
    return c ? hoofdstukQuizId(c, id) : undefined;
  };

  try {
    const res = await runBatch<string, HoofdstukResultaat>({
      ids,
      concurrency: Math.max(1, Math.floor(o.gelijktijdig ?? 2)),
      signal: intern.signal,
      onProgress: (p) => {
        // De eindstatus zetten we zelf (met fout en waarschuwingen), na het hoofdstuk.
        if (p.status === 'bezig') zet(p.id, { status: 'bezig', fout: undefined });
        if (p.status === 'wachten') zet(p.id, { status: 'wachten' });
      },
      run: async (id, signal) => {
        try {
          const r = await bouwHoofdstuk(omg, stand, id, signal, (tekens) => zet(id, { tekens }));
          werkStandBij(id, r.klaar ? 'klaar' : 'mislukt', r.fout, r.quizId);
          zet(id, { status: r.klaar ? 'klaar' : 'mislukt', fout: r.fout, waarschuwingen: r.waarschuwingen });
          if (!r.klaar) throw new Error(r.fout);
          return r;
        } catch (e) {
          if (e instanceof CursusWegFout) {
            cursusWeg = true;
            intern.abort();
            zet(id, { status: 'mislukt', fout: FOUT_CURSUS_WEG });
          } else if (isAbort(e)) {
            if (cursusWeg) {
              zet(id, { status: 'mislukt', fout: FOUT_CURSUS_WEG });
            } else {
              const quizId = quizUitCursus(id);
              if (quizId && !stand.quizzen[id]) werkStandBij(id, null, undefined, quizId);
              zet(id, { status: 'geannuleerd' });
            }
          } else if (voortgang[id].status === 'bezig') {
            // Een onverwachte fout (geen resultaat): het hoofdstuk is mislukt.
            werkStandBij(id, 'mislukt', foutTekst(e), quizUitCursus(id));
            zet(id, { status: 'mislukt', fout: foutTekst(e) });
          }
          throw e;
        }
      },
    });
    // Wat nooit startte (of nog liep) toen de bouw stopte.
    for (const { id } of res.errors) {
      const st = voortgang[id].status;
      if (cursusWeg && st !== 'klaar') zet(id, { status: 'mislukt', fout: FOUT_CURSUS_WEG });
      else if (st === 'wachten' || st === 'bezig') zet(id, { status: 'geannuleerd' });
    }
  } finally {
    o.signal.removeEventListener('abort', stop);
  }

  if (cursusWeg) {
    omg.wisStand?.(stand.cursusId);
  } else {
    const alles = stand.kader.hoofdstukken.map((h) => h.id);
    if (alles.length > 0 && alles.every((id) => stand.status[id] === 'klaar')) omg.wisStand?.(stand.cursusId);
  }
  meld();
  return { hoofdstukken: { ...voortgang }, stand, geannuleerd: o.signal.aborted && !cursusWeg, cursusWeg };
}

// ── 7. De bouwstand (§ 4.4) ─────────────────────────────────────────────────

export type BouwStatus = 'wachten' | 'klaar' | 'mislukt';

export interface BouwStand {
  versie: 1;
  cursusId: string;
  vraag: BouwVraag;
  kader: CursusKader;
  status: Record<string, BouwStatus>;
  fouten: Record<string, string>;
  /** Per hoofdstuk-id het id van zijn oefenquiz. */
  quizzen: Record<string, string>;
  /** Wanneer de bouw begon (ms). */
  begonnen: number;
}

/** Eigen sleutel in localStorage: per cursus-id een bouwstand. Niet op de cursus, want de bron hoort niet bij een gedeelde cursus. */
export const BOUWSTAND_SLEUTEL = 'wf.aibouw.v1';

/** Een nieuwe bouwstand voor een cursus die net uit het kader gemaakt is: elk hoofdstuk wacht. */
export function nieuweBouwStand(cursusId: string, vraag: BouwVraag, kader: CursusKader, nu = Date.now()): BouwStand {
  return {
    versie: 1,
    cursusId,
    vraag,
    kader,
    status: Object.fromEntries(kader.hoofdstukken.map((h) => [h.id, 'wachten' as const])),
    fouten: {},
    quizzen: {},
    begonnen: nu,
  };
}

function leesVraag(v: unknown): BouwVraag | null {
  const r = object(v);
  if (!v || typeof v !== 'object') return null;
  const doelen = lijst(r.doelen)
    .map(object)
    .filter((d) => typeof d.code === 'string' && typeof d.text === 'string')
    .map((d) => d as unknown as CurriculumGoal);
  const leerplanId = tekst(r.leerplanId);
  return {
    titel: tekst(r.titel),
    vak: tekst(r.vak),
    doelgroepTekst: tekst(r.doelgroepTekst),
    wensen: tekst(r.wensen),
    vrijeDoelen: tekst(r.vrijeDoelen),
    ...(leerplanId ? { leerplanId } : {}),
    doelen,
    bronAlineas: lijst(r.bronAlineas).filter((a): a is string => typeof a === 'string'),
    hoofdstukken: typeof r.hoofdstukken === 'number' && Number.isFinite(r.hoofdstukken) ? Math.max(0, Math.floor(r.hoofdstukken)) : 0,
    metQuiz: r.metQuiz === true,
  };
}

/** Het kader uit de opslag, met zijn eigen id's (niet door `sanitizeKader`, dat nieuwe id's geeft). */
function leesKader(v: unknown, aantalAlineas: number): CursusKader | null {
  if (!v || typeof v !== 'object') return null;
  const r = object(v);
  const hoofdstukken: KaderHoofdstuk[] = [];
  for (const hRuw of lijst(r.hoofdstukken)) {
    const h = object(hRuw);
    if (typeof h.id !== 'string' || !h.id) continue;
    const secties: KaderSectie[] = [];
    for (const sRuw of lijst(h.secties)) {
      const s = object(sRuw);
      if (typeof s.id !== 'string' || !s.id) continue;
      const doelen = doelZinnen(s.doelen);
      secties.push({
        id: s.id,
        titel: tekst(s.titel),
        doelCodes: normalizeGoalCodes(s.doelCodes),
        ...(doelen.length ? { doelen } : {}),
        ...(s.optioneel === true ? { optioneel: true } : {}),
      });
    }
    const emoji = tekst(h.emoji);
    hoofdstukken.push({
      id: h.id,
      titel: tekst(h.titel),
      ...(emoji ? { emoji } : {}),
      secties,
      ...(geldigBereik(h.bron, aantalAlineas) ? { bron: [h.bron[0], h.bron[1]] as [number, number] } : {}),
    });
  }
  const ondertitel = tekst(r.ondertitel);
  const emoji = tekst(r.emoji);
  return {
    titel: tekst(r.titel),
    ...(ondertitel ? { ondertitel } : {}),
    ...(emoji ? { emoji } : {}),
    hoofdstukken,
  };
}

function tekstKaart(v: unknown): Record<string, string> {
  const uit: Record<string, string> = {};
  for (const [k, w] of Object.entries(object(v))) if (typeof w === 'string') uit[k] = w;
  return uit;
}

/** Eén bouwstand uit de opslag, of null als ze niet klopt (onbekende versie, kapotte vorm). */
function leesStand(v: unknown): BouwStand | null {
  const r = object(v);
  if (r.versie !== 1 || typeof r.cursusId !== 'string' || !r.cursusId) return null;
  const vraag = leesVraag(r.vraag);
  if (!vraag) return null;
  const kader = leesKader(r.kader, vraag.bronAlineas.length);
  if (!kader) return null;
  const status: Record<string, BouwStatus> = {};
  for (const [k, w] of Object.entries(object(r.status))) {
    if (w === 'wachten' || w === 'klaar' || w === 'mislukt') status[k] = w;
  }
  return {
    versie: 1,
    cursusId: r.cursusId,
    vraag,
    kader,
    status,
    fouten: tekstKaart(r.fouten),
    quizzen: tekstKaart(r.quizzen),
    begonnen: typeof r.begonnen === 'number' && Number.isFinite(r.begonnen) ? r.begonnen : 0,
  };
}

/** Alle standen uit de opslag, per cursus-id. Kapotte JSON of een onbekende vorm: leeg. Gooit nooit. */
function leesAlles(): Record<string, BouwStand> {
  const uit: Record<string, BouwStand> = {};
  try {
    const ruw = localStorage.getItem(BOUWSTAND_SLEUTEL);
    if (!ruw) return uit;
    const data = JSON.parse(ruw) as unknown;
    for (const [id, v] of Object.entries(object(data))) {
      const stand = leesStand(v);
      if (stand && stand.cursusId === id) uit[id] = stand;
    }
  } catch {
    /* kapotte opslag: leeg */
  }
  return uit;
}

function schrijfAlles(alles: Record<string, BouwStand>): boolean {
  try {
    if (Object.keys(alles).length === 0) localStorage.removeItem(BOUWSTAND_SLEUTEL);
    else localStorage.setItem(BOUWSTAND_SLEUTEL, JSON.stringify(alles));
    return true;
  } catch {
    return false;
  }
}

export function leesBouwStand(cursusId: string): BouwStand | undefined {
  const alles = leesAlles();
  return Object.prototype.hasOwnProperty.call(alles, cursusId) ? alles[cursusId] : undefined;
}

/** Bewaart de stand van één cursus. false als het niet lukt (opslag vol); gooit nooit. */
export function bewaarBouwStand(stand: BouwStand): boolean {
  try {
    const alles = leesAlles();
    alles[stand.cursusId] = stand;
    return schrijfAlles(alles);
  } catch {
    return false;
  }
}

export function wisBouwStand(cursusId: string): void {
  const alles = leesAlles();
  if (!Object.prototype.hasOwnProperty.call(alles, cursusId)) return;
  delete alles[cursusId];
  schrijfAlles(alles);
}

/** Alle bouwstanden, de jongste eerst. */
export function bouwStanden(): BouwStand[] {
  return Object.values(leesAlles()).sort((a, b) => b.begonnen - a.begonnen);
}

/** Wist de standen van cursussen die niet meer bestaan. Geeft het aantal gewiste standen. */
export function ruimBouwStandenOp(bestaandeCursusIds: Iterable<string>): number {
  const bestaand = new Set(bestaandeCursusIds);
  const alles = leesAlles();
  let weg = 0;
  for (const id of Object.keys(alles)) {
    if (!bestaand.has(id)) {
      delete alles[id];
      weg++;
    }
  }
  if (weg > 0) schrijfAlles(alles);
  return weg;
}

// ── 8. Voor het kaartje ─────────────────────────────────────────────────────

/** "AI-bouw niet af: 5 van 8 hoofdstukken": hoeveel hoofdstukken van het kader klaar en mislukt zijn. */
export function bouwSamenvatting(stand: BouwStand): { klaar: number; totaal: number; mislukt: number } {
  const ids = stand.kader.hoofdstukken.map((h) => h.id);
  return {
    klaar: ids.filter((id) => stand.status[id] === 'klaar').length,
    totaal: ids.length,
    mislukt: ids.filter((id) => stand.status[id] === 'mislukt').length,
  };
}

// ── De echte omgeving voor de app ───────────────────────────────────────────

/** Wacht `ms` milliseconden; een AbortError zodra `signal` vuurt. */
export function wachtMs(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(abortFout());
      return;
    }
    const klaar = () => {
      signal.removeEventListener('abort', af);
      resolve();
    };
    const timer = setTimeout(klaar, ms);
    function af() {
      clearTimeout(timer);
      reject(abortFout());
    }
    signal.addEventListener('abort', af, { once: true });
  });
}

/** De omgeving met de echte AI (de sleutel van de leerkracht), de cursusopslag en de bouwstand in localStorage. */
export function maakBouwOmgeving(): BouwOmgeving {
  return {
    vraagAI: ({ system, prompt, maxTokens, taak, signal, onTekens }) => {
      let tekens = 0;
      return askAI({
        system, prompt, maxTokens, task: taak, signal,
        onDelta: onTekens ? (t) => { tekens += t.length; onTekens(tekens); } : undefined,
      });
    },
    leesCursus: (id) => getCourse(id),
    bewaarCursus: (cursus) => saveCourse(cursus),
    bewaarOefening: (oefening) => saveWidget(oefening),
    wacht: wachtMs,
    bewaarStand: (stand) => { bewaarBouwStand(stand); },
    wisStand: (cursusId) => wisBouwStand(cursusId),
  };
}
