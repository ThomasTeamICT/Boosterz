// ── De bouwstand van de AI-cursusbouwer (docs/NIEUWE-CURSUS.md § 4.4) ────────
//
// Het lichte deel van de bouwer: de types van de vraag en het kader, en de bouwstand in localStorage (voor "Verder bouwen").
// Bewust een eigen bestand zonder de AI-code: de cursuspagina toont hiermee het kaartje "AI-bouw niet af" zonder de hele
// bouwlogica (`aiBouw.ts`, met de vragen aan de AI) te laden. `aiBouw.ts` geeft alles van hier opnieuw door.

import { normalizeGoalCodes } from './curriculum';
import type { CurriculumGoal } from './curriculumTypes';

// ── Types ───────────────────────────────────────────────────────────────────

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

// ── Hulpjes (ook voor aiBouw.ts) ────────────────────────────────────────────

export function tekst(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/** Een titel of doel met minstens één letter of cijfer; "…" of "-" uit het sjabloon is een plaatshouder. */
export function heeftInhoud(v: string): boolean {
  return /[\p{L}\p{N}]/u.test(v);
}

export function lijst(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

export function object(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

/** Zet doelen in leerlingtaal om: alleen tekst met inhoud, ingekort tot een redelijk aantal. */
export function doelZinnen(v: unknown): string[] {
  return lijst(v)
    .filter((g): g is string => typeof g === 'string')
    .map((g) => g.trim())
    .filter(heeftInhoud)
    .slice(0, 12);
}

/** Is `bereik` een geldig stuk van `aantal` alinea's (1-gebaseerd, inclusief, eerste ≤ laatste)? */
export function geldigBereik(bereik: unknown, aantal: number): bereik is [number, number] {
  if (!Array.isArray(bereik) || bereik.length !== 2) return false;
  const [a, b] = bereik as unknown[];
  return Number.isInteger(a) && Number.isInteger(b) && (a as number) >= 1 && (a as number) <= (b as number) && (b as number) <= aantal;
}

// ── De bouwstand ────────────────────────────────────────────────────────────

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

// ── Voor het kaartje ─────────────────────────────────────────────────────

/** "AI-bouw niet af: 5 van 8 hoofdstukken": hoeveel hoofdstukken van het kader klaar en mislukt zijn. */
export function bouwSamenvatting(stand: BouwStand): { klaar: number; totaal: number; mislukt: number } {
  const ids = stand.kader.hoofdstukken.map((h) => h.id);
  return {
    klaar: ids.filter((id) => stand.status[id] === 'klaar').length,
    totaal: ids.length,
    mislukt: ids.filter((id) => stand.status[id] === 'mislukt').length,
  };
}
