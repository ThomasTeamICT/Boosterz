import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BK_BRON, doelcodesVanBestand, splitsBk, valideerBkBestand, type BkBestand, type BkIndex, type Competentie } from './beroepskwalificaties';
import { leerplanUitBk, selectieVanBkLeerplan, vindBkLeerplan } from './bkLeerplan';
import { createCourse } from './courses';
import type { Course } from './courseTypes';
import { createCurriculum, doelenVingerafdruk, maakEigenKopie, sanitizeCurriculum } from './curriculum';
import type { Curriculum, CurriculumGoal } from './curriculumTypes';
import { bkKaderVanVersies, dekkingBk } from './dekkingBk';
import { dekkingMinimumdoelen, setsAlsKader } from './dekkingMinimumdoelen';
import { leerplanUitSelectie, selectieVanLeerplan } from './doelenSamenstellen';
import type { Doelgroep } from './doelgroep';
import {
  breidLeerplanUit,
  kanUitbreiden,
  kandidatenVoorUitbreiden,
  kopieVoorCursus,
  uitbreidenVoorCursus,
  uitbreidPlan,
  type UitbreidGegevens,
} from './leerplanUitbreiden';
import { effectieveStatus } from './leerplanStatus';
import type { Minimumdoel, MinimumdoelenIndexSet, MinimumdoelenSetBestand } from './minimumdoelen';
import { leerplanUitSet, NAGEKEKEN_DOOR_BRON } from './minimumdoelenLeerplan';
import { legeStand, leerplanVoorWizard, type KlasKeuze, type WizardStand } from './nieuweCursus';
import * as T from './nieuweCursusTeksten';
import { vindLeerplanMetSelectie } from './richtingCursus';
import { doelgroepVan, richtingInfo, type KaderSet, type RichtingInfo, type RichtingKader, type RichtingKeuze } from './richtingKader';
import { sha256Hex } from './sha256';
import type { MatrixBestand, StudierichtingGroep, Structuuronderdeel } from './studierichtingen';

const VANDAAG = '2026-12-15';
const FOUT = T.FOUT_DOELEN_NIET_VEILIG;

// ── Nagemaakte sets en kaders (zoals in nieuweCursus.test.ts) ───────────────

function doel(id: string, code: string, tekst: string, rubrieken: string[] = []): Minimumdoel {
  const titels: Record<string, unknown> = {};
  rubrieken.forEach((titel, i) => { titels[String(i + 1)] = { titel }; });
  return { id, code, tekst, ...(rubrieken.length > 0 ? { extra: { titels } } : {}) };
}

function maakBestand(id: string, naam: string, korteNaam: string, doelen: Minimumdoel[]): MinimumdoelenSetBestand {
  return {
    app: 'boosterz', kind: 'minimumdoelen', v: 1,
    set: {
      id, naam, korteNaam, versie: '1.0', geldigheid: 'Geldig', geldigVan: '2024-09-01', graad: '2de graad', sleutelcompetenties: [],
      bron: 'https://www.onderwijsdoelen.be/', api: 'https://onderwijs.api.vlaanderen.be/onderwijsdoelen',
      naamsvermelding: 'Bron: Vlaamse overheid, Onderwijs en Vorming (onderwijsdoelen.be)',
      licentie: 'nog te bevestigen', opgehaald: '2026-10-05T12:20:49Z', aantal: doelen.length, sha256: 'a'.repeat(64),
    },
    doelen,
  };
}

function indexVan(b: MinimumdoelenSetBestand): MinimumdoelenIndexSet {
  return {
    id: b.set.id, naam: b.set.naam, korteNaam: b.set.korteNaam, versie: '1.0', geldigheid: 'Geldig', graad: '2de graad',
    aantal: b.doelen.length, sha256: `${b.set.id.replace(/\D/g, '')}${'cd'.repeat(32)}`.slice(0, 64), opgehaald: '2026-10-05T12:20:49Z', bestand: `${b.set.id}.json`,
  };
}

function kaderSet(b: MinimumdoelenSetBestand, ids: 'alle' | string[], verplicht = true): KaderSet {
  const index = indexVan(b);
  const lijst = ids === 'alle' ? b.doelen.map((d) => d.id as string) : ids;
  return { set: index, ids: lijst, volledig: lijst.length === index.aantal, verplicht, versieGelijk: true };
}

function maakKader(sets: KaderSet[], keuze: Partial<RichtingKeuze> = {}): RichtingKader {
  const som = (lijst: KaderSet[]) => lijst.reduce((n, k) => n + k.ids.length, 0);
  return {
    keuze: { groep: 'G-0100', soort: 'so', jaar: 3, ...keuze }, herkomst: 'api', opgehaald: '2026-10-09T00:00:00Z',
    sets, aantalDoelen: som(sets), aantalVerplicht: som(sets.filter((k) => k.verplicht)),
    nietVoorDitJaar: [], verborgenOud: 0, verborgenAndereSoort: 0, onbekend: [], teGroot: false,
  };
}

const NAAM = 'Secundair onderwijs 2de graad';
const WISKUNDE = maakBestand('ODS_9201', `${NAAM} -  Wiskunde - Cesuurdoelen`, 'Wiskunde', [
  doel('w1', 'W01', 'De leerlingen rekenen met breuken in contexten.', ['Getallen']),
  doel('w2', 'W02', 'De leerlingen tekenen vlakke figuren.', ['Meetkunde']),
  doel('w3', 'W03', 'De leerlingen vereenvoudigen breukvormen.', ['Algebra']),
  doel('w4', 'W04', 'De leerlingen lezen grafieken.', ['Breuken en verhoudingen']),
  doel('w5', 'W05', 'De leerlingen schatten resultaten.', ['Getallen']),
]);
const STEM = maakBestand('ODS_9202', `${NAAM} -  STEM - Cesuurdoelen`, 'STEM', [
  doel('s1', 'S01', 'De leerlingen gebruiken breuken in een technisch probleem.'),
  doel('s2', 'S02', 'De leerlingen ontwerpen een eenvoudig systeem.'),
]);
const NEDERLANDS = maakBestand('ODS_9203', `${NAAM} -  Nederlands - Cesuurdoelen`, 'Nederlands', [
  doel('n1', 'N01', 'De leerlingen lezen een zakelijke tekst.'),
  doel('n2', 'N02', 'De leerlingen schrijven een verslag.'),
]);
// Twee sets met dezelfde codes: zo botsen codes tussen sets.
const FRANS = maakBestand('ODS_9301', `${NAAM} -  Frans - Cesuurdoelen`, 'Frans', [
  doel('f1', '01', 'De leerlingen begrijpen een gesprek in het Frans.'),
  doel('f2', '02', 'De leerlingen schrijven een korte tekst in het Frans.'),
  doel('f3', '03', 'De leerlingen lezen een folder in het Frans.'),
]);
const ENGELS = maakBestand('ODS_9302', `${NAAM} -  Engels - Cesuurdoelen`, 'Engels', [
  doel('e1', '01', 'De leerlingen begrijpen een gesprek in het Engels.'),
  doel('e2', '02', 'De leerlingen schrijven een korte tekst in het Engels.'),
  doel('e3', '03', 'De leerlingen lezen een folder in het Engels.'),
]);
const BESTANDEN = new Map([WISKUNDE, STEM, NEDERLANDS, FRANS, ENGELS].map((b) => [b.set.id, b]));

/** Klas 1: wiskunde (deel: w1, w2, w3, w4), STEM en Nederlands. */
const KADER_1 = maakKader([kaderSet(WISKUNDE, ['w1', 'w2', 'w3', 'w4']), kaderSet(STEM, 'alle'), kaderSet(NEDERLANDS, 'alle')], { groep: 'G-0100', jaar: 3 });

function onderdeel(nummer: number, groep: string, extra: Partial<Structuuronderdeel> = {}): Structuuronderdeel {
  return { nummer, groep, titel: `Onderdeel ${nummer}`, onderwijsvorm: 'ASO', begindatum: '2021-09-01', leerjaren: [{ code: '1' }, { code: '2' }], hoofdstructuren: ['311'], ...extra };
}
function groepVan(nummer: string, titel: string, onderdelen: number[], extra: Partial<StudierichtingGroep> = {}): StudierichtingGroep {
  return { nummer, titel, graad: '2', finaliteit: 'DO', onderdelen, ...extra };
}
const MATRIX: MatrixBestand = {
  app: 'boosterz', kind: 'studierichtingen', v: 1, bron: 'x', api: 'x', naamsvermelding: 'x', licentie: 'x', opgehaald: '2026-10-09T00:00:00Z',
  aantalGroepen: 1, aantalOnderdelen: 1, sha256: 'f'.repeat(64),
  groepen: [groepVan('G-0100', 'Economische wetenschappen', [100])],
  onderdelen: [onderdeel(100, 'G-0100', { titel: 'Economische wetenschappen' })],
};
const INFO_1 = richtingInfo(MATRIX, 'G-0100', VANDAAG) as RichtingInfo;
const KLAS_1: KlasKeuze = { groep: 'G-0100', titel: 'Economische wetenschappen', graad: 2, jaar: 3, soort: 'so' };

function stand(doelen: string[]): WizardStand {
  return { ...legeStand(), klassen: [KLAS_1], vak: 'wiskunde', bereikt: 'klopt', doelen };
}

/** Een leerplan zoals de ingang "Nieuwe cursus" het maakt (nagekeken, met de doelgroep van de klas). */
function wizardLeerplan(doelen: string[]): Curriculum {
  const r = leerplanVoorWizard({ stand: stand(doelen), infos: [INFO_1], kaders: [KADER_1], bestanden: BESTANDEN, curricula: [] });
  if (!('leerplan' in r)) throw new Error(JSON.stringify(r));
  expect(r.leerplan.controle?.status).toBe('gecontroleerd');
  return r.leerplan;
}

/** Een samengestelde lijst rechtstreeks (zonder kader), bv. Frans en Engels samen. */
function samengesteld(keuzes: { bestand: MinimumdoelenSetBestand; doelen: string[] }[], bestaand?: Curriculum): Curriculum {
  const r = leerplanUitSelectie(keuzes, { titel: 'Talen', bestaand });
  expect(r.bevestigd, r.waarschuwingen.join(' | ')).toBe(true);
  return r.leerplan;
}

const GEG: UitbreidGegevens = { bestanden: BESTANDEN };

/** Per minimumdoel (set|id) of competentie (bk|id) de code. */
function codesPerSleutel(l: Curriculum): Map<string, string> {
  return new Map(l.goals.map((g) => [g.refs?.[0] ? `${g.refs[0].set}|${g.refs[0].id}` : `${g.bkRefs?.[0]?.bk}|${g.bkRefs?.[0]?.id}`, g.code]));
}

function uitgebreid(l: Curriculum, sleutels: string[], gegevens: UitbreidGegevens = GEG): Curriculum {
  const r = breidLeerplanUit(l, sleutels, gegevens);
  if (r.soort !== 'uitgebreid') throw new Error(JSON.stringify(r));
  return r.leerplan;
}

/** Elk bestaand doel staat er nog, met dezelfde code, tekst, verwijzing en id. */
function verwachtOngewijzigd(oud: Curriculum, nieuw: Curriculum) {
  const perId = new Map(nieuw.goals.map((g) => [g.id, g]));
  for (const g of oud.goals) {
    const n = perId.get(g.id) as CurriculumGoal;
    expect(n, `doel ${g.code}`).toBeDefined();
    expect(n.code).toBe(g.code);
    expect(n.text).toBe(g.text);
    expect(n.refs).toStrictEqual(g.refs);
    expect(n.bkRefs).toStrictEqual(g.bkRefs);
  }
}

function geenDubbeleCodes(l: Curriculum) {
  const codes = l.goals.map((g) => g.code.toUpperCase());
  expect(new Set(codes).size).toBe(codes.length);
  expect(new Set(l.goals.map((g) => g.id)).size).toBe(l.goals.length);
}

function diepBevroren<X>(v: X): X {
  if (v && typeof v === 'object') {
    for (const x of Object.values(v as Record<string, unknown>)) diepBevroren(x);
    Object.freeze(v);
  }
  return v;
}

/** Een cursus met één sectie die aan deze codes werkt (leeg, dus "gepland"). */
function cursusMet(leerplan: Curriculum, codes: string[], id = 'cursus-a'): Course {
  const c = createCourse('Cursus', 'Test');
  return {
    ...c, id, curriculumId: leerplan.id,
    chapters: [{ id: 'h1', title: 'Hoofdstuk', sections: [{ id: 's1', title: 'Sectie', blocks: [], goalCodes: codes }] }],
  };
}

// ── kanUitbreiden ───────────────────────────────────────────────────────────

describe('kanUitbreiden', () => {
  it('een leerplan van de ingang "Nieuwe cursus": minimumdoelen', () => {
    expect(kanUitbreiden(wizardLeerplan(['ODS_9201|w3']))).toStrictEqual({ soort: 'minimumdoelen' });
  });

  it('een hele officiële set: alle doelen staan er al in', () => {
    const l = leerplanUitSet(WISKUNDE).leerplan;
    expect(l.herkomst?.methode).toBe('officieel');
    expect(kanUitbreiden(l)).toStrictEqual({ soort: 'niet', reden: T.ALLE_DOELEN_AL_IN_CURSUS });
  });

  it('een eigen kopie, een eigen of ingelezen leerplan, of geen herkomst: niet', () => {
    const l = wizardLeerplan(['ODS_9201|w3']);
    expect(kanUitbreiden(maakEigenKopie(l))).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_NIET_OFFICIEEL });
    const eigen = createCurriculum({ title: 'Eigen', net: 'eigen', subject: 'Wiskunde', level: '', goals: [{ id: 'a', code: 'A1', text: 'Iets' }] });
    expect(kanUitbreiden(eigen)).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_NIET_OFFICIEEL });
    expect(kanUitbreiden({ ...eigen, herkomst: { methode: 'pdf', ingelezenOp: 1 } })).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_NIET_OFFICIEEL });
    expect(kanUitbreiden({ ...eigen, herkomst: { methode: 'ai', ingelezenOp: 1 } })).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_NIET_OFFICIEEL });
  });

  it('met de hand aangepast (niet meer nagekeken): niet', () => {
    const l = wizardLeerplan(['ODS_9201|w3', 'ODS_9201|w1']);
    const aangepast: Curriculum = { ...l, goals: l.goals.map((g, i) => (i === 0 ? { ...g, text: `${g.text} (aangepast)` } : g)) };
    expect(effectieveStatus(aangepast)).toBe('gewijzigd');
    expect(kanUitbreiden(aangepast)).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_AANGEPAST });
    const zonderStatus = { ...l };
    delete zonderStatus.controle;
    expect(kanUitbreiden(zonderStatus)).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_AANGEPAST });
  });

  it('kapotte of kwaadaardige invoer: niet, en gooit nooit', () => {
    for (const x of [null, undefined, 0, 'leerplan', [], {}, { herkomst: null }, { herkomst: { methode: 'samengesteld' } }]) {
      expect(kanUitbreiden(x).soort).toBe('niet');
    }
    expect(kanUitbreiden(null)).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_GEEN_DOELEN });
    const l = wizardLeerplan(['ODS_9201|w3']);
    expect(kanUitbreiden(JSON.parse(`{"__proto__": ${JSON.stringify(l)}}`)).soort).toBe('niet');
    expect(kanUitbreiden({ ...l, goals: [null] }).soort).toBe('niet');
    expect(kanUitbreiden({ ...l, goals: 'x' }).soort).toBe('niet');
    expect(kanUitbreiden({ ...l, minimumdoelenSets: undefined }).soort).toBe('niet');
  });

  /** Een samengesteld leerplan met eigen doelen dat toch als nagekeken doorgaat (de vingerafdruk past). */
  function nep(goals: CurriculumGoal[], extra: Partial<Curriculum> = {}): Curriculum {
    const l = wizardLeerplan(['ODS_9201|w3']);
    return { ...l, ...extra, goals, controle: { status: 'gecontroleerd', door: NAGEKEKEN_DOOR_BRON, op: 1, doelenSha256: doelenVingerafdruk(goals) } };
  }

  it('streng: elk doel precies één verwijzing naar een set van het leerplan, elke verwijzing en code één keer', () => {
    const ref = (id: string, set = 'ODS_9201') => ({ set, id, code: 'X' });
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't', refs: [ref('w3')] }])).soort).toBe('minimumdoelen');
    // Twee verwijzingen, geen verwijzing, een set buiten het leerplan, dubbele verwijzing, dubbele code, lege code.
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't', refs: [ref('w3'), ref('w1')] }]))).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_ONLEESBAAR });
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't' }])).soort).toBe('niet');
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't', refs: [ref('n1', 'ODS_9203')] }])).soort).toBe('niet');
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't', refs: [ref('w3')] }, { id: 'b', code: 'W04', text: 'u', refs: [ref('w3')] }])).soort).toBe('niet');
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't', refs: [ref('w3')] }, { id: 'b', code: 'w03', text: 'u', refs: [ref('w1')] }])).soort).toBe('niet');
    expect(kanUitbreiden(nep([{ id: 'a', code: '', text: 't', refs: [ref('w3')] }])).soort).toBe('niet');
    // Een verwijzing met "|" in het nummer, of een set van het leerplan zonder doel.
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't', refs: [ref('w|3')] }])).soort).toBe('niet');
    expect(kanUitbreiden(nep([{ id: 'a', code: 'W03', text: 't', refs: [ref('w3')] }], { minimumdoelenSets: ['ODS_9201', 'ODS_9203'] })).soort).toBe('niet');
  });
});

// ── kandidatenVoorUitbreiden ────────────────────────────────────────────────

describe('kandidatenVoorUitbreiden', () => {
  it('de andere doelen van dezelfde sets, in de officiële volgorde, met tekst, rubriek en groep', () => {
    const l = wizardLeerplan(['ODS_9201|w3', 'ODS_9203|n2']);
    const k = kandidatenVoorUitbreiden(l, GEG);
    if (k.soort !== 'ok') throw new Error(k.reden);
    expect(k.kandidaten.map((x) => x.sleutel)).toStrictEqual(['ODS_9201|w1', 'ODS_9201|w2', 'ODS_9201|w4', 'ODS_9201|w5', 'ODS_9203|n1']);
    expect(k.kandidaten[0]).toStrictEqual({ sleutel: 'ODS_9201|w1', tekst: 'De leerlingen rekenen met breuken in contexten.', rubriek: 'Getallen', groep: 'Wiskunde' });
    expect(k.kandidaten[4].groep).toBe('Nederlands');
    expect(k.setsNodig).toStrictEqual([]);
    // STEM zat niet in het leerplan: daar komt niets van.
    expect(k.kandidaten.some((x) => x.sleutel.startsWith('ODS_9202'))).toBe(false);
  });

  it('met de kaders van de klas: alleen wat in de koppeling staat', () => {
    const l = wizardLeerplan(['ODS_9201|w3']);
    const k = kandidatenVoorUitbreiden(l, { ...GEG, kaders: [KADER_1] });
    if (k.soort !== 'ok') throw new Error(k.reden);
    expect(k.kandidaten.map((x) => x.sleutel)).toStrictEqual(['ODS_9201|w1', 'ODS_9201|w2', 'ODS_9201|w4']);
    // Een set in geen enkel kader: niets.
    const leeg = kandidatenVoorUitbreiden(l, { ...GEG, kaders: [] });
    expect(leeg.soort === 'ok' && leeg.kandidaten).toStrictEqual([]);
  });

  it('noemt de sets die nog geladen moeten worden', () => {
    const l = wizardLeerplan(['ODS_9201|w3', 'ODS_9203|n2']);
    const k = kandidatenVoorUitbreiden(l, { bestanden: new Map([[WISKUNDE.set.id, WISKUNDE]]) });
    if (k.soort !== 'ok') throw new Error(k.reden);
    expect(k.setsNodig).toStrictEqual(['ODS_9203']);
    expect(k.kandidaten.map((x) => x.sleutel)).toStrictEqual(['ODS_9201|w1', 'ODS_9201|w2', 'ODS_9201|w4', 'ODS_9201|w5']);
    // Een bestand onder de verkeerde sleutel telt niet.
    const fout = kandidatenVoorUitbreiden(l, { bestanden: new Map([['ODS_9201', NEDERLANDS], ['ODS_9203', NEDERLANDS]]) });
    expect(fout.soort === 'ok' && fout.setsNodig).toStrictEqual(['ODS_9201']);
    expect(kandidatenVoorUitbreiden(l).soort === 'ok' && (kandidatenVoorUitbreiden(l) as { setsNodig: string[] }).setsNodig).toStrictEqual(['ODS_9201', 'ODS_9203']);
  });

  it('alles staat er al in: een lege lijst; niet uitbreidbaar: de reden', () => {
    const l = wizardLeerplan(['ODS_9203|n1', 'ODS_9203|n2']);
    const k = kandidatenVoorUitbreiden(l, GEG);
    expect(k.soort === 'ok' && k.kandidaten).toStrictEqual([]);
    expect(kandidatenVoorUitbreiden(maakEigenKopie(l), GEG)).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_NIET_OFFICIEEL });
  });
});

// ── breidLeerplanUit: minimumdoelen ─────────────────────────────────────────

describe('breidLeerplanUit (minimumdoelen)', () => {
  it('hetzelfde id, de bestaande doelen ongewijzigd, het nieuwe doel erbij met zijn eigen code en herkomst, nagekeken', () => {
    const oud = diepBevroren(wizardLeerplan(['ODS_9201|w3', 'ODS_9203|n2']));
    const voor = JSON.stringify(oud);
    const r = breidLeerplanUit(oud, ['ODS_9201|w1'], GEG);
    if (r.soort !== 'uitgebreid') throw new Error(JSON.stringify(r));
    expect(JSON.stringify(oud)).toBe(voor);
    expect(r.toegevoegd).toBe(1);
    const nieuw = r.leerplan;
    expect(nieuw.id).toBe(oud.id);
    expect(nieuw.createdAt).toBe(oud.createdAt);
    expect(nieuw.title).toBe(oud.title);
    expect(nieuw.subject).toBe(oud.subject);
    expect(nieuw.doelgroep).toStrictEqual(oud.doelgroep);
    expect(nieuw.herkomst?.methode).toBe('samengesteld');
    expect(nieuw.minimumdoelenSets).toStrictEqual(oud.minimumdoelenSets);
    expect(nieuw.controle?.status).toBe('gecontroleerd');
    expect(nieuw.controle?.door).toBe(NAGEKEKEN_DOOR_BRON);
    expect(effectieveStatus(nieuw)).toBe('gecontroleerd');
    verwachtOngewijzigd(oud, nieuw);
    geenDubbeleCodes(nieuw);
    // In de officiële volgorde, en het nieuwe doel zoals het van bij het begin gekozen was.
    expect(nieuw.goals.map((g) => g.refs?.[0]?.id)).toStrictEqual(['w1', 'w3', 'n2']);
    const vers = wizardLeerplan(['ODS_9201|w1', 'ODS_9201|w3', 'ODS_9203|n2']);
    const w1 = nieuw.goals[0];
    const versW1 = vers.goals[0];
    expect({ code: w1.code, text: w1.text, theme: w1.theme, refs: w1.refs, note: w1.note })
      .toStrictEqual({ code: versW1.code, text: versW1.text, theme: versW1.theme, refs: versW1.refs, note: versW1.note });
    // Zoals bewaren en importeren het zien: precies hetzelfde.
    const gesaneerd = sanitizeCurriculum(nieuw) as Curriculum;
    expect(gesaneerd.goals).toStrictEqual(nieuw.goals);
    expect(effectieveStatus(gesaneerd)).toBe('gecontroleerd');
  });

  it('codes blijven stabiel na twee keer uitbreiden, in een andere volgorde dan de officiële', () => {
    const oud = wizardLeerplan(['ODS_9201|w4']);
    const een = uitgebreid(oud, ['ODS_9201|w2']);
    // Een set die nog niet in het leerplan zat, kan niet (n1).
    expect(breidLeerplanUit(een, ['ODS_9203|n1'], GEG)).toStrictEqual({ soort: 'probleem', tekst: FOUT });
    const drie = uitgebreid(een, ['ODS_9201|w5', 'ODS_9201|w1']);
    for (const [a, b] of [[oud, een], [een, drie]] as const) {
      verwachtOngewijzigd(a, b);
      geenDubbeleCodes(b);
      expect(b.id).toBe(oud.id);
    }
    expect([...codesPerSleutel(drie)]).toStrictEqual([
      ['ODS_9201|w1', 'W01'], ['ODS_9201|w2', 'W02'], ['ODS_9201|w4', 'W04'], ['ODS_9201|w5', 'W05'],
    ]);
  });

  it('een code die tussen sets botst: de bestaande houdt de gewone code, de nieuwe krijgt een onderscheid', () => {
    // f1 heeft "01" en e2 heeft "02": in deze keuze botst niets, dus geen onderscheid.
    const oud = samengesteld([{ bestand: FRANS, doelen: ['f1'] }, { bestand: ENGELS, doelen: ['e2'] }]);
    expect([...codesPerSleutel(oud).values()]).toStrictEqual(['01', '02']);
    const nieuw = uitgebreid(oud, ['ODS_9302|e1', 'ODS_9301|f2']);
    verwachtOngewijzigd(oud, nieuw);
    geenDubbeleCodes(nieuw);
    const codes = codesPerSleutel(nieuw);
    expect(codes.get('ODS_9301|f1')).toBe('01');
    expect(codes.get('ODS_9302|e2')).toBe('02');
    expect(codes.get('ODS_9302|e1')).toBe('01 (ENGELS)');
    expect(codes.get('ODS_9301|f2')).toBe('02 (FRANS)');
    expect(effectieveStatus(nieuw)).toBe('gecontroleerd');
  });

  it('een weggelaten code gaat nooit naar een ander doel; het eigen doel krijgt ze terug', () => {
    const begin = samengesteld([{ bestand: FRANS, doelen: ['f1', 'f2'] }, { bestand: ENGELS, doelen: ['e3'] }]);
    // f2 valt weg: "02" blijft van f2 (weggelatenCodes).
    const zonderF2 = samengesteld([{ bestand: FRANS, doelen: ['f1'] }, { bestand: ENGELS, doelen: ['e3'] }], begin);
    expect(zonderF2.weggelatenCodes?.map((w) => w.code)).toContain('02');
    const metE2 = uitgebreid(zonderF2, ['ODS_9302|e2']);
    expect(codesPerSleutel(metE2).get('ODS_9302|e2')).not.toBe('02');
    // Zoals `leerplanUitSelectie` een gereserveerde code altijd onderscheidt: met de graad van de eigen set.
    expect(codesPerSleutel(metE2).get('ODS_9302|e2')).toBe('02 (2DE GRAAD)');
    geenDubbeleCodes(metE2);
    const metF2 = uitgebreid(zonderF2, ['ODS_9301|f2']);
    expect(codesPerSleutel(metF2).get('ODS_9301|f2')).toBe('02');
    expect(metF2.weggelatenCodes ?? []).toStrictEqual([]);
    verwachtOngewijzigd(zonderF2, metE2);
    verwachtOngewijzigd(zonderF2, metF2);
  });

  it('vindLeerplanMetSelectie vindt het uitgebreide leerplan met de nieuwe keuze, en met de oude niet meer', () => {
    const oud = wizardLeerplan(['ODS_9201|w3']);
    const nieuw = uitgebreid(oud, ['ODS_9201|w1']);
    const dg = oud.doelgroep as Doelgroep;
    expect(vindLeerplanMetSelectie([nieuw], new Map([['ODS_9201', ['w3', 'w1']]]), dg)).toBe(nieuw);
    expect(vindLeerplanMetSelectie([nieuw], new Map([['ODS_9201', ['w3']]]), dg)).toBeUndefined();
    expect(selectieVanLeerplan(nieuw)).toStrictEqual(new Map([['ODS_9201', ['w1', 'w3']]]));
    // En de wizard hergebruikt het bij exact die keuze.
    const r = leerplanVoorWizard({ stand: stand(['ODS_9201|w1', 'ODS_9201|w3']), infos: [INFO_1], kaders: [KADER_1], bestanden: BESTANDEN, curricula: [nieuw] });
    expect(r).toStrictEqual({ leerplan: nieuw, nieuw: false });
  });

  it('de dekking op minimumdoelen telt het nieuwe doel mee', () => {
    const oud = wizardLeerplan(['ODS_9201|w3']);
    const nieuw = uitgebreid(oud, ['ODS_9201|w1']);
    const kader = setsAlsKader(['ODS_9201'], BESTANDEN);
    const rij = (l: Curriculum, codes: string[]) => dekkingMinimumdoelen(kader, [{ course: cursusMet(l, codes), leerplan: l }], []).rijen.find((x) => x.doel.id === 'w1')?.status;
    // Vóór: de code W01 is onbekend in het leerplan, dus telt niet.
    expect(rij(oud, ['W03', 'W01'])).toBe('open');
    // Erna: nog niet aan een sectie: open ("nog niet"); aan een sectie: gepland.
    expect(rij(nieuw, ['W03'])).toBe('open');
    expect(rij(nieuw, ['W03', 'W01'])).toBe('gepland');
    // Het bestaande doel telt zoals voordien.
    const w3 = (l: Curriculum) => dekkingMinimumdoelen(kader, [{ course: cursusMet(l, ['W03']), leerplan: l }], []).rijen.find((x) => x.doel.id === 'w3')?.status;
    expect(w3(nieuw)).toBe(w3(oud));
  });

  it('lege keuze, alles er al in, of een mengeling', () => {
    const oud = wizardLeerplan(['ODS_9201|w3', 'ODS_9201|w1']);
    expect(breidLeerplanUit(oud, [], GEG)).toStrictEqual({ soort: 'ongewijzigd', reden: 'geen-keuze' });
    expect(breidLeerplanUit(oud, ['ODS_9201|w3'], GEG)).toStrictEqual({ soort: 'ongewijzigd', reden: 'al-aanwezig' });
    const r = breidLeerplanUit(oud, ['ODS_9201|w3', 'ODS_9201|w2', 'ODS_9201|w2'], GEG);
    expect(r.soort === 'uitgebreid' && r.toegevoegd).toBe(1);
  });

  it('een onbekende, kapotte of kwaadaardige sleutel: een probleem, nooit stil kleiner', () => {
    const oud = wizardLeerplan(['ODS_9201|w3']);
    const p = { soort: 'probleem', tekst: FOUT };
    for (const s of [
      ['ODS_9201|w9'], ['ODS_9202|s1'], ['ODS_9201|w1', 'ODS_9201|w9'], ['__proto__|w1'], ['ODS_9201|__proto__'], ['constructor'],
      ['ODS_9201|w1|x'], ['|w1'], ['ODS_9201|'], ['ODS_9201| w1'], [42 as unknown as string], [null as unknown as string],
    ]) {
      expect(breidLeerplanUit(oud, s, GEG), JSON.stringify(s)).toStrictEqual(p);
    }
    expect(breidLeerplanUit(oud, 'ODS_9201|w1' as unknown as string[], GEG)).toStrictEqual(p);
    expect(breidLeerplanUit(oud, new Array(6000).fill('ODS_9201|w1'), GEG)).toStrictEqual(p);
    // Buiten het kader van de klas (w5 niet in de koppeling).
    expect(breidLeerplanUit(oud, ['ODS_9201|w5'], { ...GEG, kaders: [KADER_1] })).toStrictEqual(p);
    expect(breidLeerplanUit(oud, ['ODS_9201|w5'], GEG).soort).toBe('uitgebreid');
  });

  it('een set die niet geladen is, of een officiële tekst die intussen veranderde: een probleem', () => {
    const oud = wizardLeerplan(['ODS_9201|w3', 'ODS_9203|n2']);
    const p = { soort: 'probleem', tekst: FOUT };
    expect(breidLeerplanUit(oud, ['ODS_9201|w1'], { bestanden: new Map([[WISKUNDE.set.id, WISKUNDE]]) })).toStrictEqual(p);
    expect(breidLeerplanUit(oud, ['ODS_9201|w1'])).toStrictEqual(p);
    const gewijzigd = maakBestand('ODS_9201', WISKUNDE.set.naam, 'Wiskunde', WISKUNDE.doelen.map((d) => (d.id === 'w3' ? { ...d, tekst: 'Een nieuwe tekst.' } : d)));
    expect(breidLeerplanUit(oud, ['ODS_9201|w1'], { bestanden: new Map([...BESTANDEN, ['ODS_9201', gewijzigd]]) })).toStrictEqual(p);
    // Een bestaand doel dat uit de set verdween.
    const zonderW3 = maakBestand('ODS_9201', WISKUNDE.set.naam, 'Wiskunde', WISKUNDE.doelen.filter((d) => d.id !== 'w3'));
    expect(breidLeerplanUit(oud, ['ODS_9201|w1'], { bestanden: new Map([...BESTANDEN, ['ODS_9201', zonderW3]]) })).toStrictEqual(p);
  });

  it('niet uitbreidbaar: een probleem met de reden', () => {
    const oud = wizardLeerplan(['ODS_9201|w3']);
    expect(breidLeerplanUit(maakEigenKopie(oud), ['ODS_9201|w1'], GEG)).toStrictEqual({ soort: 'probleem', tekst: T.UITBREIDEN_NIET_OFFICIEEL });
    expect(breidLeerplanUit(null as unknown as Curriculum, ['ODS_9201|w1'], GEG)).toStrictEqual({ soort: 'probleem', tekst: T.UITBREIDEN_GEEN_DOELEN });
  });

  it('kwaadaardige gegevens gooien nooit', () => {
    const oud = wizardLeerplan(['ODS_9201|w3']);
    const raar = [null, undefined, 1, 'x', {}, { bestanden: {} }, { bestanden: new Map([['ODS_9201', null]]) }, { bestanden: new Map([['ODS_9201', { set: { id: 'ODS_9201' }, doelen: 'x' }]]) }];
    for (const g of raar) {
      expect(breidLeerplanUit(oud, ['ODS_9201|w1'], g as unknown as UitbreidGegevens).soort).toBe('probleem');
      expect(['ok', 'niet']).toContain(kandidatenVoorUitbreiden(oud, g as unknown as UitbreidGegevens).soort);
    }
  });
});

// ── Een gedeeld leerplan ────────────────────────────────────────────────────

describe('uitbreidPlan, kopieVoorCursus en uitbreidenVoorCursus', () => {
  const L = wizardLeerplan(['ODS_9201|w3']);
  const A = { id: 'A', curriculumId: L.id };
  const B = { id: 'B', curriculumId: L.id };
  const C = { id: 'C', curriculumId: 'ander' };

  it('beslist: ter plaatse, een kopie, of niet', () => {
    expect(uitbreidPlan({ leerplan: L, cursusId: 'A', cursussen: [A, C] })).toStrictEqual({ soort: 'ter-plaatse' });
    expect(uitbreidPlan({ leerplan: L, cursusId: 'A', cursussen: [A, B, C, B] })).toStrictEqual({ soort: 'kopie', anderen: ['B'] });
    expect(uitbreidPlan({ leerplan: L, cursusId: 'C', cursussen: [A, C] }).soort).toBe('niet');
    expect(uitbreidPlan({ leerplan: L, cursusId: 'X', cursussen: [A] }).soort).toBe('niet');
    expect(uitbreidPlan({ leerplan: { id: '' }, cursusId: 'A', cursussen: [A] }).soort).toBe('niet');
    expect(uitbreidPlan({ leerplan: L, cursusId: 'A', cursussen: [null, 1, A] as unknown as Course[] })).toStrictEqual({ soort: 'ter-plaatse' });
    expect(uitbreidPlan(null as unknown as Parameters<typeof uitbreidPlan>[0]).soort).toBe('niet');
  });

  it('de kopie: een nieuw id, verder alles gelijk, nog altijd nagekeken en los van het origineel', () => {
    const k = kopieVoorCursus(L, { nu: 123 });
    expect(k.id).not.toBe(L.id);
    expect(k.createdAt).toBe(123);
    expect(k.goals).toEqual(L.goals);
    expect(k.doelgroep).toStrictEqual(L.doelgroep);
    expect(k.title).toBe(L.title);
    expect(k.kind).toBe(L.kind);
    expect(doelenVingerafdruk(k.goals)).toBe(doelenVingerafdruk(L.goals));
    expect(effectieveStatus(k)).toBe('gecontroleerd');
    k.goals[0].text = 'veranderd';
    expect(L.goals[0].text).not.toBe('veranderd');
    expect(kopieVoorCursus(L, { titel: '  Mijn titel ' }).title).toBe('Mijn titel');
  });

  it('gedeeld: een kopie met dezelfde codes; het origineel en de telling van de andere cursus blijven', () => {
    const voor = JSON.stringify(L);
    const r = uitbreidenVoorCursus({ leerplan: L, cursusId: 'A', cursussen: [A, B], sleutels: ['ODS_9201|w1'], gegevens: GEG });
    if (r.soort !== 'uitgebreid') throw new Error(JSON.stringify(r));
    expect(r.kopie).toBe(true);
    expect(JSON.stringify(L)).toBe(voor);
    expect(r.leerplan.id).not.toBe(L.id);
    verwachtOngewijzigd(L, r.leerplan);
    expect(effectieveStatus(r.leerplan)).toBe('gecontroleerd');
    const dg = L.doelgroep as Doelgroep;
    expect(vindLeerplanMetSelectie([r.leerplan, L], new Map([['ODS_9201', ['w3']]]), dg)).toBe(L);
    expect(vindLeerplanMetSelectie([L, r.leerplan], new Map([['ODS_9201', ['w1', 'w3']]]), dg)).toBe(r.leerplan);
    // De telling van cursus B (op het oude leerplan) blijft.
    const kader = setsAlsKader(['ODS_9201'], BESTANDEN);
    const telB = dekkingMinimumdoelen(kader, [{ course: cursusMet(L, ['W03'], 'B'), leerplan: L }], []);
    expect(telB.rijen.filter((x) => x.status !== 'open').map((x) => x.doel.id)).toStrictEqual(['w3']);
  });

  it('alleen deze cursus: ter plaatse, hetzelfde id', () => {
    const r = uitbreidenVoorCursus({ leerplan: L, cursusId: 'A', cursussen: [A, C], sleutels: ['ODS_9201|w1'], gegevens: GEG });
    expect(r.soort === 'uitgebreid' && r.kopie).toBe(false);
    expect(r.soort === 'uitgebreid' && r.leerplan.id).toBe(L.id);
  });

  it('niets te doen of niet mogelijk: geen kopie, geen leerplan', () => {
    expect(uitbreidenVoorCursus({ leerplan: L, cursusId: 'A', cursussen: [A, B], sleutels: [], gegevens: GEG })).toStrictEqual({ soort: 'ongewijzigd', reden: 'geen-keuze' });
    expect(uitbreidenVoorCursus({ leerplan: L, cursusId: 'A', cursussen: [A, B], sleutels: ['ODS_9201|w3'], gegevens: GEG })).toStrictEqual({ soort: 'ongewijzigd', reden: 'al-aanwezig' });
    expect(uitbreidenVoorCursus({ leerplan: L, cursusId: 'C', cursussen: [A, C], sleutels: ['ODS_9201|w1'], gegevens: GEG }).soort).toBe('probleem');
    expect(uitbreidenVoorCursus({ leerplan: L, cursusId: 'A', cursussen: [A], sleutels: ['ODS_9201|w9'], gegevens: GEG })).toStrictEqual({ soort: 'probleem', tekst: FOUT });
    const eigen = maakEigenKopie(L);
    expect(uitbreidenVoorCursus({ leerplan: eigen, cursusId: 'E', cursussen: [{ id: 'E', curriculumId: eigen.id }], sleutels: ['ODS_9201|w1'], gegevens: GEG }))
      .toStrictEqual({ soort: 'probleem', tekst: T.UITBREIDEN_NIET_OFFICIEEL });
  });
});

// ── Praktijk: competenties van een beroepskwalificatie ──────────────────────

const HIER = fileURLToPath(new URL('.', import.meta.url));
const lees = (pad: string): unknown => JSON.parse(readFileSync(join(HIER, '../../tests/fixtures', pad), 'utf8'));
const BK_MATRIX = lees('structuur/uit/studierichtingen.json') as MatrixBestand;
const INDEX = lees('kwalificaties/uit/index.json') as BkIndex;
const ONTHAAL = lees('kwalificaties/uit/bk/BK-0390-2.json') as BkBestand;
const MERKEN: ReadonlyMap<string, string> = new Map(INDEX.bks.filter((r) => r.sha256).map((r) => [r.bk, (r.sha256 as string).slice(0, 16)]));
const INFO_8 = richtingInfo(BK_MATRIX, 'G-0008', '2026-10-10') as RichtingInfo;
const DG: Doelgroep = doelgroepVan(INFO_8, { groep: 'G-0008', soort: 'so', jaar: 3 });
const ids = (b: BkBestand) => b.competenties.map((c) => c.id);

function bkLeerplan(bestand: BkBestand, competenties: string[], merken: ReadonlyMap<string, string> = MERKEN): Curriculum {
  const u = leerplanUitBk([{ bestand, competenties }], { doelgroep: DG, merken });
  expect(u.bevestigd, u.waarschuwingen.join(' | ')).toBe(true);
  return u.leerplan;
}

/** Een eigen BK-bestand; `volgorde` zegt welke competenties (per sleutel) welk nr krijgen. */
function maakBk(bk: string, comps: { id: string; nr: number; tekst: string }[]): BkBestand {
  const delen = splitsBk(bk) as { nummer: string; versie: number };
  const competenties: Competentie[] = comps.map((c) => ({ id: c.id, nr: c.nr, type: 'Vakspecifieke competentie', tekst: c.tekst, kennis: [], vaardigheden: [] }));
  const b: BkBestand = {
    app: 'boosterz', kind: 'beroepskwalificatie', v: 1, bk, nummer: delen.nummer, versie: delen.versie, titel: 'Testberoep', status: 'ERKEND',
    bron: BK_BRON, api: `https://onderwijs.api.vlaanderen.be/kwalificaties-en-curriculum/beroepskwalificaties/v2/beroepskwalificatie/${bk}`,
    naamsvermelding: 'Bron: test', licentie: 'nog te bevestigen', opgehaald: '2026-10-10T00:00:00Z', aantal: competenties.length,
    sha256: sha256Hex(`${bk}|${JSON.stringify(competenties)}`), competenties,
  };
  expect(valideerBkBestand(b, bk)).toStrictEqual([]);
  return b;
}

describe('praktijk: competenties', () => {
  const bkGeg = (bestand: BkBestand, merken: ReadonlyMap<string, string> = MERKEN): UitbreidGegevens => ({ bk: { bestanden: new Map([[bestand.bk, bestand]]), merken } });

  it('herkennen en kandidaten: de andere competenties van hetzelfde beroep', () => {
    const l = bkLeerplan(ONTHAAL, [ids(ONTHAAL)[5], ids(ONTHAAL)[2]]);
    expect(kanUitbreiden(l)).toStrictEqual({ soort: 'competenties' });
    const k = kandidatenVoorUitbreiden(l, bkGeg(ONTHAAL));
    if (k.soort !== 'ok') throw new Error(k.reden);
    expect(k.kandidaten).toHaveLength(10);
    expect(k.kandidaten.every((x) => x.groep === ONTHAAL.titel.trim() && x.sleutel.startsWith('BK-0390-2|'))).toBe(true);
    expect(k.kandidaten[0].sleutel).toBe(`BK-0390-2|${ids(ONTHAAL)[0]}`);
    expect(kandidatenVoorUitbreiden(l, {})).toStrictEqual({ soort: 'ok', kandidaten: [], setsNodig: [], bkNodig: ['BK-0390-2'] });
    expect(kanUitbreiden(maakEigenKopie(l))).toStrictEqual({ soort: 'niet', reden: T.UITBREIDEN_NIET_OFFICIEEL });
  });

  it('uitbreiden: hetzelfde id, bestaande codes stabiel, nagekeken, vindbaar en meegeteld', () => {
    const c = ids(ONTHAAL);
    const oud = diepBevroren(bkLeerplan(ONTHAAL, [c[5], c[2]]));
    const een = uitgebreid(oud, [`BK-0390-2|${c[11]}`, `BK-0390-2|${c[0]}`], bkGeg(ONTHAAL));
    const twee = uitgebreid(een, [`BK-0390-2|${c[7]}`], bkGeg(ONTHAAL));
    for (const [a, b] of [[oud, een], [een, twee]] as const) {
      expect(b.id).toBe(oud.id);
      expect(b.createdAt).toBe(oud.createdAt);
      verwachtOngewijzigd(a, b);
      geenDubbeleCodes(b);
      expect(effectieveStatus(b)).toBe('gecontroleerd');
      expect(b.herkomst?.methode).toBe('beroepskwalificatie');
      expect(b.title).toBe(oud.title);
      expect(b.doelgroep).toStrictEqual(oud.doelgroep);
    }
    const codes = doelcodesVanBestand(ONTHAAL);
    expect([...codesPerSleutel(twee)]).toStrictEqual([0, 2, 5, 7, 11].map((i) => [`BK-0390-2|${c[i]}`, codes.get(c[i])]));
    expect(selectieVanBkLeerplan(twee)).toStrictEqual(new Map([['BK-0390-2', [0, 2, 5, 7, 11].map((i) => c[i])]]));
    expect(vindBkLeerplan([twee], new Map([['BK-0390-2', [c[11], c[0], c[2], c[5], c[7]]]]), DG, MERKEN)).toBe(twee);
    expect(vindBkLeerplan([twee], new Map([['BK-0390-2', [c[2], c[5]]]]), DG, MERKEN)).toBeUndefined();
    // De dekking op competenties telt het nieuwe doel mee.
    const kader = bkKaderVanVersies(['BK-0390-2'], new Map([['BK-0390-2', ONTHAAL]]));
    const status = (l: Curriculum, codesInSectie: string[]) => dekkingBk(kader, [{ course: cursusMet(l, codesInSectie), leerplan: l }], []).rijen.find((x) => x.doel.id === c[0])?.status;
    const nieuweCode = codes.get(c[0]) as string;
    expect(status(oud, [nieuweCode])).toBe('open');
    expect(status(een, [nieuweCode])).toBe('gepland');
  });

  it('lege keuze, al aanwezig, onbekend, niet geladen of een ander merk in de index', () => {
    const c = ids(ONTHAAL);
    const oud = bkLeerplan(ONTHAAL, [c[2]]);
    expect(breidLeerplanUit(oud, [], bkGeg(ONTHAAL))).toStrictEqual({ soort: 'ongewijzigd', reden: 'geen-keuze' });
    expect(breidLeerplanUit(oud, [`BK-0390-2|${c[2]}`], bkGeg(ONTHAAL))).toStrictEqual({ soort: 'ongewijzigd', reden: 'al-aanwezig' });
    const p = { soort: 'probleem', tekst: FOUT };
    expect(breidLeerplanUit(oud, ['BK-0390-2|bkc_onbekend'], bkGeg(ONTHAAL))).toStrictEqual(p);
    expect(breidLeerplanUit(oud, [`BK-0464-1|${c[0]}`], bkGeg(ONTHAAL))).toStrictEqual(p);
    expect(breidLeerplanUit(oud, [`BK-0390-2|${c[0]}`], {})).toStrictEqual(p);
    expect(breidLeerplanUit(oud, [`BK-0390-2|${c[0]}`], bkGeg(ONTHAAL, new Map([['BK-0390-2', '0123456789abcdef']])))).toStrictEqual(p);
    // Minimumdoelen-sleutels op een leerplan met competenties.
    expect(breidLeerplanUit(oud, ['ODS_9201|w1'], { ...GEG, ...bkGeg(ONTHAAL) })).toStrictEqual(p);
  });

  it('na een update met een andere nummering houdt een bestaande competentie haar oude code; een botsing wordt geweigerd', () => {
    const bk = 'BK-9998-1';
    const tekst = (n: string) => `De beroepsbeoefenaar doet ${n}.`;
    const A = maakBk(bk, [{ id: 'bkc1', nr: 1, tekst: tekst('een') }, { id: 'bkc2', nr: 2, tekst: tekst('twee') }, { id: 'bkc3', nr: 3, tekst: tekst('drie') }]);
    const merkA = new Map([[bk, A.sha256.slice(0, 16)]]);
    const oud = bkLeerplan(A, ['bkc3'], merkA);
    expect(oud.goals.map((g) => g.code)).toStrictEqual(['BK-9998-1.03']);
    // De update: een nieuwe competentie vooraan, de rest schuift een nummer op.
    const B = maakBk(bk, [{ id: 'bkc0', nr: 1, tekst: tekst('nul') }, { id: 'bkc1', nr: 2, tekst: tekst('een') }, { id: 'bkc2', nr: 3, tekst: tekst('twee') }, { id: 'bkc3', nr: 4, tekst: tekst('drie') }]);
    const merkB = new Map([[bk, B.sha256.slice(0, 16)]]);
    const gegB: UitbreidGegevens = { bk: { bestanden: new Map([[bk, B]]), merken: merkB } };
    const een = uitgebreid(oud, [`${bk}|bkc1`], gegB);
    expect([...codesPerSleutel(een)]).toStrictEqual([[`${bk}|bkc1`, 'BK-9998-1.02'], [`${bk}|bkc3`, 'BK-9998-1.03']]);
    expect(effectieveStatus(een)).toBe('gecontroleerd');
    expect(een.bkVersies?.[0]?.sha).toBe(B.sha256.slice(0, 16));
    verwachtOngewijzigd(oud, een);
    // bkc2 zou nu ".03" krijgen, en die code is van bkc3: geweigerd, niets veranderd.
    expect(breidLeerplanUit(een, [`${bk}|bkc2`], gegB)).toStrictEqual({ soort: 'probleem', tekst: FOUT });
    // Een bestaande competentie met een andere tekst in de update: geweigerd.
    const C = maakBk(bk, [{ id: 'bkc1', nr: 1, tekst: tekst('een') }, { id: 'bkc2', nr: 2, tekst: tekst('twee') }, { id: 'bkc3', nr: 3, tekst: tekst('drie, anders') }]);
    const gegC: UitbreidGegevens = { bk: { bestanden: new Map([[bk, C]]), merken: new Map([[bk, C.sha256.slice(0, 16)]]) } };
    expect(breidLeerplanUit(oud, [`${bk}|bkc1`], gegC)).toStrictEqual({ soort: 'probleem', tekst: FOUT });
  });

  it('gedeeld BK-leerplan: een kopie met dezelfde codes', () => {
    const c = ids(ONTHAAL);
    const L = bkLeerplan(ONTHAAL, [c[2]]);
    const r = uitbreidenVoorCursus({ leerplan: L, cursusId: 'A', cursussen: [{ id: 'A', curriculumId: L.id }, { id: 'B', curriculumId: L.id }], sleutels: [`BK-0390-2|${c[3]}`], gegevens: bkGeg(ONTHAAL) });
    if (r.soort !== 'uitgebreid') throw new Error(JSON.stringify(r));
    expect(r.kopie).toBe(true);
    expect(r.leerplan.id).not.toBe(L.id);
    verwachtOngewijzigd(L, r.leerplan);
    expect(vindBkLeerplan([L, r.leerplan], new Map([['BK-0390-2', [c[2]]]]), DG, MERKEN)).toBe(L);
  });
});

// ── De teksten ──────────────────────────────────────────────────────────────

describe('de teksten van "Doel toevoegen"', () => {
  it('letterlijk zoals gevraagd', () => {
    expect(T.KNOP_DOEL_TOEVOEGEN).toBe('Doel toevoegen');
    expect(T.DOEL_TOEVOEGEN_KOP).toBe('Een doel toevoegen');
    expect(T.DOEL_TOEVOEGEN_INLEIDING).toBe('Dit zijn de andere officiële doelen voor dit vak en deze klas. Vink aan wat je er later bij neemt.');
    expect(T.KNOP_TOEVOEGEN).toBe('Toevoegen');
    expect(T.KNOP_ANNULEREN).toBe('Annuleren');
    expect(T.toevoegenTeller(2, 14)).toBe('2 van 14 doelen gekozen');
    expect(T.competentiesTeller(1, 1)).toBe('1 van 1 competentie gekozen');
    expect(T.doelenToegevoegd(3)).toBe("3 doelen toegevoegd. Ze staan bij 'nog niet' tot je ze aan een sectie hangt.");
    expect(T.doelenToegevoegd(1)).toBe("1 doel toegevoegd. Het staat bij 'nog niet' tot je het aan een sectie hangt.");
    expect(T.competentiesToegevoegd(2)).toBe("2 competenties toegevoegd. Ze staan bij 'nog niet' tot je ze aan een sectie hangt.");
    expect(T.ALLE_DOELEN_AL_IN_CURSUS).toBe('Alle doelen van dit vak staan al in je cursus.');
  });

  it('geen jargon op het scherm: geen set, minimumdoel, widget, code of gedachtestreepje', () => {
    const teksten = [
      T.KNOP_DOEL_TOEVOEGEN, T.DOEL_TOEVOEGEN_KOP, T.DOEL_TOEVOEGEN_INLEIDING, T.COMPETENTIE_TOEVOEGEN_INLEIDING, T.toevoegenTeller(2, 14),
      T.competentiesTeller(2, 14), T.KNOP_TOEVOEGEN, T.KNOP_ANNULEREN, T.doelenToegevoegd(1), T.doelenToegevoegd(4), T.competentiesToegevoegd(1),
      T.competentiesToegevoegd(4), T.ALLE_DOELEN_AL_IN_CURSUS, T.ALLE_COMPETENTIES_AL_IN_CURSUS, T.FOUT_KIES_EEN_DOEL, T.FOUT_KIES_EEN_COMPETENTIE,
      T.ANDERE_CURSUS_BLIJFT, T.UITBREIDEN_GEEN_DOELEN, T.UITBREIDEN_NIET_OFFICIEEL, T.UITBREIDEN_AANGEPAST, T.UITBREIDEN_ONLEESBAAR,
    ];
    for (const t of teksten) {
      expect(t).not.toMatch(/\bsets?\b|minimumdoel|widget|ODS_|G-\d|BK-\d|[–—]| {2}/i);
      expect(t.trim()).toBe(t);
    }
  });
});
