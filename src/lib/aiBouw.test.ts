import { beforeEach, describe, expect, it } from 'vitest';
import { AIError } from './ai';
import {
  BOUWSTAND_SLEUTEL, bewaarBouwStand, bouwCursus, bouwHoofdstuk, bouwSamenvatting, bouwStanden, bronAlineas,
  bronFragment, bronZonderHoofdstuk, buildHoofdstukInhoudPrompt, buildKaderPrompt, cursusUitKader, genummerdeBron,
  haalDoelUitSectie, HOOFDSTUK_MAX_TOKENS, hoofdstukQuizId, isTijdelijkeFout, KADER_MAX_TOKENS, kaderDekking,
  kaderTelling, kaderUitCursus, kaderUitGeraamte, legeSecties, leesBouwStand, maakBouwOmgeving, MAX_ALINEAS,
  nieuweBouwStand,
  QUIZ_NOTITIE, ruimBouwStandenOp, sanitizeHoofdstukInhoud, sanitizeKader, schrapHoofdstuk, schrapSectie, vraagKader,
  vulHoofdstuk, wachtMs, wijzigHoofdstukTitel, wijzigKaderTitel, wijzigSectieTitel, wisBouwStand, zetDoelBijSectie,
  type BouwOmgeving, type BouwStand, type BouwVraag, type BouwVoortgang, type CursusKader,
} from './aiBouw';
import { MAX_SOURCE_CHARS } from './aiCourse';
import { createCurriculum } from './curriculum';
import type { Course, CourseBlock } from './courseTypes';
import type { CurriculumGoal } from './curriculumTypes';
import type { Doelgroep } from './doelgroep';
import type { Widget } from './types';

// ── Opslag in het geheugen (vitest draait zonder DOM) ───────────────────────

function geheugenOpslag(): Storage & { vol: boolean } {
  const data = new Map<string, string>();
  const opslag = {
    vol: false,
    get length() { return data.size; },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (opslag.vol) throw new DOMException('vol', 'QuotaExceededError');
      data.set(k, String(v));
    },
    removeItem: (k: string) => { data.delete(k); },
    clear: () => { data.clear(); },
  };
  return opslag;
}

let opslag: ReturnType<typeof geheugenOpslag>;
beforeEach(() => {
  opslag = geheugenOpslag();
  (globalThis as unknown as { localStorage: Storage }).localStorage = opslag;
});

// ── Vaste gegevens ──────────────────────────────────────────────────────────

const DOELEN: CurriculumGoal[] = [
  { id: 'g1', code: 'NW 1.1', text: 'De leerlingen beschrijven de waterkringloop.', theme: 'Water' },
  { id: 'g2', code: 'NW 1.2', text: 'De leerlingen verklaren verdampen en condenseren.', theme: 'Water' },
  { id: 'g3', code: 'NW 2.1', text: 'De leerlingen onderscheiden stoffen en mengsels.', theme: 'Stoffen' },
];

function vraagMet(deel: Partial<BouwVraag> = {}): BouwVraag {
  return {
    titel: 'Water en stoffen',
    vak: 'Natuurwetenschappen',
    doelgroepTekst: '1ste jaar A-stroom',
    wensen: 'Veel voorbeelden uit de keuken.',
    vrijeDoelen: '',
    leerplanId: 'lp1',
    doelen: DOELEN,
    bronAlineas: [],
    hoofdstukken: 0,
    metQuiz: true,
    ...deel,
  };
}

/** Een kader-antwoord van de AI: drie hoofdstukken met 2, 4 en 1 secties. */
const KADER_ANTWOORD = {
  course: {
    title: 'Water en stoffen',
    subtitle: 'Voor het eerste jaar',
    coverEmoji: '💧',
    chapters: [
      {
        title: 'De waterkringloop', emoji: '🌧️', bron: [1, 2],
        sections: [
          { title: 'Water onderweg', goalCodes: ['NW 1.1'] },
          { title: 'Samenvatting van dit hoofdstuk', goalCodes: [] },
        ],
      },
      {
        title: 'Verdampen en condenseren', bron: [3, 4],
        sections: [
          { title: 'Verdampen', goalCodes: ['NW1.2'] },
          { title: 'Condenseren', goalCodes: ['nw 1.2'] },
          { title: 'Verdieping: wolken', goalCodes: ['NW 1.2'], optional: true },
          { title: 'Samenvatting van dit hoofdstuk' },
        ],
      },
      { title: 'Stoffen', bron: [5, 5], sections: [{ title: 'Stof of mengsel?', goalCodes: ['NW 2.1'] }] },
    ],
  },
};

function maakKader(): CursusKader {
  const { kader } = sanitizeKader(KADER_ANTWOORD, { toegelatenCodes: DOELEN.map((d) => d.code), aantalAlineas: 5 });
  return kader!;
}

const BRON = ['Water verdampt uit de zee en vormt wolken.', 'Het regent en het water stroomt terug.', 'Verdampen kost warmte.', 'Condenseren geeft warmte af.', 'Een mengsel bestaat uit meer dan één stof.'];

// ── Een nagebootste AI ──────────────────────────────────────────────────────

const ID_REGEX = /- id: "([^"]+)"/g;

function idsUit(prompt: string): string[] {
  return [...prompt.matchAll(ID_REGEX)].map((m) => m[1]);
}

function hoofdstukUit(prompt: string): string {
  const m = /=== HOOFDSTUK: (.*) ===/.exec(prompt);
  return m ? m[1] : '';
}

function vraagtQuiz(prompt: string): boolean {
  return prompt.includes('Maak ook één oefenquiz');
}

const QUIZ = {
  title: 'Oefenquiz',
  config: {
    questions: [
      { type: 'mc', prompt: 'Wat verdampt?', options: ['water', 'steen'], correctIndex: 0, goalCode: 'NW 1.1' },
      { type: 'tf', prompt: 'Condenseren geeft warmte af.', answer: true },
    ],
  },
};

/** Een goed antwoord voor de gevraagde secties (met quiz als die gevraagd is). */
function goedAntwoord(prompt: string, ids = idsUit(prompt)): string {
  return JSON.stringify({
    secties: ids.map((id) => ({
      id,
      goals: [`Ik kan ${id} uitleggen.`],
      blocks: [
        { type: 'callout', kind: 'goal', text: `Je leert ${id}.` },
        { type: 'text', markdown: `Uitleg bij ${id}.` },
      ],
    })),
    ...(vraagtQuiz(prompt) ? { quiz: QUIZ } : {}),
  });
}

interface AIVraag { prompt: string; taak: string; maxTokens: number; hoofdstuk: string; ids: string[]; quiz: boolean }
type Antwoorder = (v: AIVraag & { signal: AbortSignal; nr: number }) => Promise<string> | string;

interface Proef {
  omg: BouwOmgeving;
  cursussen: Map<string, Course>;
  oefeningen: Widget[];
  vragen: AIVraag[];
  gewacht: number[];
  standen: BouwStand[];
  gewist: string[];
  bewaard: number;
  maxTegelijk: number;
}

function maakProef(antwoord: Antwoorder = (v) => goedAntwoord(v.prompt)): Proef {
  let tegelijk = 0;
  const p: Proef = {
    cursussen: new Map(),
    oefeningen: [],
    vragen: [],
    gewacht: [],
    standen: [],
    gewist: [],
    bewaard: 0,
    maxTegelijk: 0,
    omg: {
      vraagAI: async ({ prompt, taak, maxTokens, signal, onTekens }) => {
        const v: AIVraag = { prompt, taak, maxTokens, hoofdstuk: hoofdstukUit(prompt), ids: idsUit(prompt), quiz: vraagtQuiz(prompt) };
        p.vragen.push(v);
        tegelijk++;
        p.maxTegelijk = Math.max(p.maxTegelijk, tegelijk);
        try {
          await Promise.resolve();
          if (signal.aborted) throw new DOMException('gestopt', 'AbortError');
          const tekst = await antwoord({ ...v, signal, nr: p.vragen.length });
          onTekens?.(Math.floor(tekst.length / 2));
          onTekens?.(tekst.length);
          return tekst;
        } finally {
          tegelijk--;
        }
      },
      leesCursus: (id) => {
        const c = p.cursussen.get(id);
        return c ? JSON.parse(JSON.stringify(c)) : undefined;
      },
      bewaarCursus: (c) => {
        p.bewaard++;
        p.cursussen.set(c.id, JSON.parse(JSON.stringify(c)));
        return true;
      },
      bewaarOefening: (w) => { p.oefeningen.push(w); },
      wacht: async (ms) => { p.gewacht.push(ms); },
      bewaarStand: (s) => { p.standen.push(s); },
      wisStand: (id) => { p.gewist.push(id); },
    },
  };
  return p;
}

/** Een proef met een bewaarde cursus uit het vaste kader en de bijbehorende stand. */
function metCursus(antwoord?: Antwoorder, vraag = vraagMet({ bronAlineas: BRON })) {
  const proef = maakProef(antwoord);
  const kader = maakKader();
  const cursus = cursusUitKader(kader, { auteur: 'Juf Test', leerplanId: 'lp1' });
  proef.cursussen.set(cursus.id, cursus);
  const stand = nieuweBouwStand(cursus.id, vraag, kader, 1000);
  const ids = kader.hoofdstukken.map((h) => h.id);
  const lees = () => proef.cursussen.get(cursus.id)!;
  return { proef, kader, cursus, stand, ids, lees };
}

function quizBlokken(c: Course, hoofdstukId: string): CourseBlock[] {
  return c.chapters.find((ch) => ch.id === hoofdstukId)!.sections.flatMap((s) => s.blocks)
    .filter((b) => b.type === 'widget' && b.note === QUIZ_NOTITIE);
}

/** Het laatste element (Array.prototype.at valt buiten de lib van het project). */
function laatste<T>(lijst: readonly T[]): T | undefined {
  return lijst[lijst.length - 1];
}

function signaal(): AbortSignal {
  return new AbortController().signal;
}

// ── 1. Bron in alinea's ─────────────────────────────────────────────────────

describe('bronAlineas', () => {
  it('een lege bron geeft geen alinea\'s', () => {
    expect(bronAlineas('')).toEqual([]);
    expect(bronAlineas('  \n\n \t\n')).toEqual([]);
    expect(bronAlineas(undefined as unknown as string)).toEqual([]);
  });

  it('knipt op witregels en voegt korte stukjes samen met het volgende', () => {
    const lang = 'Een lange alinea over water die ruim genoeg is om op zichzelf te staan, met heel wat uitleg erbij. '.repeat(2);
    const al = bronAlineas(`Hoofdstuk 1\r\n\r\n${lang}\n\n   \n${lang}`);
    expect(al).toHaveLength(2);
    expect(al[0].startsWith('Hoofdstuk 1\n')).toBe(true);
    expect(al[1]).toBe(lang.trim());
  });

  it('een kort staartje gaat bij de vorige alinea', () => {
    const lang = 'x'.repeat(300);
    expect(bronAlineas(`${lang}\n\nEinde.`)).toEqual([`${lang}\nEinde.`]);
  });

  it('knipt een lange tekst zonder witregels verder (pdf-tekst)', () => {
    const regels = Array.from({ length: 200 }, (_, i) => `Regel ${i} met wat tekst over stoffen en mengsels.`).join('\n');
    const al = bronAlineas(regels);
    expect(al.length).toBeGreaterThan(5);
    for (const a of al) expect(a.length).toBeLessThanOrEqual(2000);
    // Eén lange regel zonder regeleinde: op spaties.
    const zin = 'woord '.repeat(1500);
    const al2 = bronAlineas(zin);
    expect(al2.length).toBeGreaterThan(3);
    for (const a of al2) expect(a.length).toBeLessThanOrEqual(2000);
  });

  it(`hoogstens ${MAX_ALINEAS} alinea's, en samen nooit meer dan MAX_SOURCE_CHARS tekens`, () => {
    const bron = Array.from({ length: 900 }, (_, i) => `Alinea ${i}: ${'tekst '.repeat(30)}`).join('\n\n');
    expect(bron.length).toBeGreaterThan(MAX_SOURCE_CHARS);
    const al = bronAlineas(bron);
    expect(al.length).toBeLessThanOrEqual(MAX_ALINEAS);
    expect(al.length).toBeGreaterThan(100);
    expect(al.reduce((n, a) => n + a.length, 0)).toBeLessThanOrEqual(MAX_SOURCE_CHARS);
    // Precies op de grens van 300: niets samengevoegd.
    const driehonderd = Array.from({ length: 300 }, (_, i) => `${i} ${'y'.repeat(170)}`).join('\n\n');
    expect(bronAlineas(driehonderd)).toHaveLength(300);
    const driehonderdEen = Array.from({ length: 301 }, (_, i) => `${i} ${'y'.repeat(170)}`).join('\n\n');
    expect(bronAlineas(driehonderdEen).length).toBeLessThanOrEqual(300);
  });

  it('genummerdeBron en bronFragment', () => {
    const al = ['a', 'b', 'c', 'd'];
    expect(genummerdeBron(al)).toBe('[1] a\n\n[2] b\n\n[3] c\n\n[4] d');
    expect(bronFragment(al, [2, 3])).toBe('[2] b\n\n[3] c');
    expect(bronFragment(al, [4, 4])).toBe('[4] d');
    // Ongeldig bereik: de hele bron.
    for (const b of [[0, 2], [3, 2], [2, 9], [1.5, 2]] as [number, number][]) expect(bronFragment(al, b)).toBe(genummerdeBron(al));
    expect(bronFragment(al)).toBe(genummerdeBron(al));
    expect(bronFragment([], [1, 1])).toBe('');
  });
});

// ── 3. Etappe 1: het kader ──────────────────────────────────────────────────

describe('buildKaderPrompt', () => {
  it('met leerplan: markering, doelen met tekst, codes-regels, samenvatting, geen blokschema, geen "goals"', () => {
    const { system, prompt } = buildKaderPrompt(vraagMet());
    expect(prompt).toContain('=== OPBOUW (alleen het kader) ===');
    expect(prompt).toContain('NW 1.1 — De leerlingen beschrijven de waterkringloop.');
    expect(prompt).toContain('"goalCodes"');
    expect(prompt).toContain('Samenvatting van dit hoofdstuk');
    expect(prompt).toContain('Hoogstens zes secties per hoofdstuk');
    expect(prompt).toContain('NIET "optional"');
    expect(prompt).not.toContain('"blocks"');
    expect(prompt).not.toContain('"type":"heading"');
    expect(prompt).not.toContain('"goals"');
    expect(prompt).not.toContain('"bron"');
    expect(prompt).not.toContain('<<<BRON');
    expect(system).toMatch(/ALLEEN de opbouw/);
    expect(KADER_MAX_TOKENS).toBe(8000);
  });

  it('zonder leerplan: "goals" en geen "goalCodes"; vrije doelen gaan mee', () => {
    const { prompt } = buildKaderPrompt(vraagMet({ doelen: [], vrijeDoelen: 'Ik kan de kringloop tekenen.' }));
    expect(prompt).toContain('"goals"');
    expect(prompt).not.toContain('"goalCodes"');
    expect(prompt).toContain('Ik kan de kringloop tekenen.');
    expect(prompt).not.toContain('Samenvatting van dit hoofdstuk');
  });

  it('"bron" alleen met een bron, genummerd', () => {
    const { prompt } = buildKaderPrompt(vraagMet({ bronAlineas: BRON, hoofdstukken: 4 }));
    expect(prompt).toContain('"bron":[1,12]');
    expect(prompt).toContain('[1] Water verdampt');
    expect(prompt).toContain('[5] Een mengsel');
    expect(prompt).toContain('Richtaantal hoofdstukken: 4.');
  });
});

describe('sanitizeKader', () => {
  const toegelaten = DOELEN.map((d) => d.code);

  it('maakt een geldig kader met eigen id\'s en officiële codes ("NW1.2" → "NW 1.2")', () => {
    const { kader, waarschuwingen } = sanitizeKader(KADER_ANTWOORD, { toegelatenCodes: toegelaten, aantalAlineas: 5 });
    expect(waarschuwingen).toEqual([]);
    expect(kader!.titel).toBe('Water en stoffen');
    expect(kader!.ondertitel).toBe('Voor het eerste jaar');
    expect(kader!.emoji).toBe('💧');
    expect(kader!.hoofdstukken.map((h) => h.secties.length)).toEqual([2, 4, 1]);
    const h2 = kader!.hoofdstukken[1];
    expect(h2.secties.map((s) => s.doelCodes)).toEqual([['NW 1.2'], ['NW 1.2'], ['NW 1.2'], []]);
    expect(h2.secties[2].optioneel).toBe(true);
    expect(h2.bron).toEqual([3, 4]);
    const ids = kader!.hoofdstukken.flatMap((h) => [h.id, ...h.secties.map((s) => s.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('verdraagt de kale vorm en geeft nieuwe id\'s (nooit die van de AI)', () => {
    const { kader } = sanitizeKader({ chapters: [{ id: 'x', title: 'H', sections: [{ id: 'y', title: 'S' }] }] }, { aantalAlineas: 0 });
    expect(kader!.hoofdstukken[0].id).not.toBe('x');
    expect(kader!.hoofdstukken[0].secties[0].id).not.toBe('y');
    expect(kader!.titel).toBe('Nieuwe cursus');
  });

  it('vreemde codes en plaatshouders weg, met een waarschuwing voor de vreemde', () => {
    const { kader, waarschuwingen } = sanitizeKader({
      course: { title: 'T', chapters: [{ title: 'H', sections: [{ title: 'S', goalCodes: ['NW 1.1', 'ZZ 9.9', '…', '-'] }] }] },
    }, { toegelatenCodes: toegelaten, aantalAlineas: 0 });
    expect(kader!.hoofdstukken[0].secties[0].doelCodes).toEqual(['NW 1.1']);
    expect(waarschuwingen).toEqual(['1 doelcode van de AI stond niet in je leerplan en is weggelaten.']);
  });

  it('lege secties en hoofdstukken weg; een plaatshoudertitel met codes wordt "Sectie n"', () => {
    const { kader } = sanitizeKader({
      course: {
        title: '…',
        chapters: [
          { title: 'Leeg', sections: [] },
          { title: 'Ook leeg', sections: [{ title: '…' }, { title: '' }, null, 'tekst'] },
          { title: '…', sections: [{ title: '…', goalCodes: ['NW 2.1'] }, { title: 'Echt', goals: ['Ik kan iets.', '…'] }] },
        ],
      },
    }, { toegelatenCodes: toegelaten, aantalAlineas: 0 });
    expect(kader!.hoofdstukken).toHaveLength(1);
    const h = kader!.hoofdstukken[0];
    expect(h.titel).toBe('Hoofdstuk 1');
    expect(h.secties.map((s) => s.titel)).toEqual(['Sectie 1', 'Echt']);
    expect(h.secties[1].doelen).toEqual(['Ik kan iets.']);
    expect(kader!.titel).toBe('Nieuwe cursus');
  });

  it('niets bruikbaars → null met een leesbare melding', () => {
    for (const json of [null, 'tekst', {}, { course: { chapters: [] } }, { chapters: [{ title: 'H', sections: [] }] }]) {
      const r = sanitizeKader(json, { aantalAlineas: 0 });
      expect(r.kader).toBeNull();
      expect(laatste(r.waarschuwingen)).toMatch(/geen bruikbare opbouw/);
    }
  });

  it('"bron" alleen als twee gehele getallen binnen 1..aantal, eerste ≤ laatste', () => {
    const chapters = [[1, 2], [0, 1], [3, 2], [2, 6], [1.5, 2], ['1', '2'], [1], null, [5, 5]].map((bron, i) => ({
      title: `H${i}`, bron, sections: [{ title: 'S' }],
    }));
    const { kader, waarschuwingen } = sanitizeKader({ chapters }, { aantalAlineas: 5 });
    expect(kader!.hoofdstukken.map((h) => h.bron ?? null)).toEqual([[1, 2], null, null, null, null, null, null, null, [5, 5]]);
    expect(waarschuwingen.some((w) => w.includes('7 hoofdstukken') && w.includes('hele bron'))).toBe(true);
    // Zonder bron: nooit een "bron" en geen waarschuwing.
    const zonder = sanitizeKader({ chapters }, { aantalAlineas: 0 });
    expect(zonder.kader!.hoofdstukken.every((h) => h.bron === undefined)).toBe(true);
    expect(zonder.waarschuwingen).toEqual([]);
  });
});

describe('kaderDekking en bronZonderHoofdstuk', () => {
  it('telt alleen doelen in secties die niet optioneel zijn', () => {
    const kader = maakKader();
    expect(kaderDekking(kader, DOELEN)).toEqual({ totaal: 3, geplaatst: 3, ontbrekend: [] });
    const zonderStoffen = schrapHoofdstuk(kader, kader.hoofdstukken[2].id);
    expect(kaderDekking(zonderStoffen, DOELEN)).toEqual({ totaal: 3, geplaatst: 2, ontbrekend: [DOELEN[2]] });
    // NW 1.2 alleen nog in de optionele sectie: dan telt het niet.
    const h2 = kader.hoofdstukken[1];
    let k = haalDoelUitSectie(kader, h2.secties[0].id, 'NW 1.2');
    k = haalDoelUitSectie(k, h2.secties[1].id, 'nw 1.2');
    expect(kaderDekking(k, DOELEN).ontbrekend.map((d) => d.code)).toEqual(['NW 1.2']);
    // Dubbele doelen en doelen zonder code tellen niet dubbel.
    expect(kaderDekking(kader, [...DOELEN, DOELEN[0], { id: 'x', code: '…', text: 'x' }]).totaal).toBe(3);
  });

  it('bronZonderHoofdstuk geeft de gaten, en niets als geen enkel hoofdstuk een bereik heeft', () => {
    const kader = maakKader(); // [1,2], [3,4], [5,5]
    expect(bronZonderHoofdstuk(kader, 5)).toEqual([]);
    expect(bronZonderHoofdstuk(kader, 8)).toEqual([[6, 8]]);
    const gat = { ...kader, hoofdstukken: kader.hoofdstukken.filter((_, i) => i !== 1) };
    expect(bronZonderHoofdstuk(gat, 5)).toEqual([[3, 4]]);
    const zonder = { ...kader, hoofdstukken: kader.hoofdstukken.map((h) => ({ ...h, bron: undefined })) };
    expect(bronZonderHoofdstuk(zonder, 5)).toEqual([]);
  });
});

describe('bewerkingen op het kader', () => {
  it('titels wijzigen geeft een nieuw kader en laat het oude ongemoeid', () => {
    const kader = maakKader();
    const h = kader.hoofdstukken[0];
    const k1 = wijzigKaderTitel(kader, 'Nieuw');
    const k2 = wijzigHoofdstukTitel(k1, h.id, 'Kringloop');
    const k3 = wijzigSectieTitel(k2, h.secties[0].id, 'Onderweg');
    expect(k3.titel).toBe('Nieuw');
    expect(k3.hoofdstukken[0].titel).toBe('Kringloop');
    expect(k3.hoofdstukken[0].secties[0].titel).toBe('Onderweg');
    expect(kader.titel).toBe('Water en stoffen');
    expect(kader.hoofdstukken[0].titel).toBe('De waterkringloop');
    expect(kader.hoofdstukken[0].secties[0].titel).toBe('Water onderweg');
  });

  it('schrappen: een hoofdstuk zonder secties verdwijnt', () => {
    const kader = maakKader();
    const h3 = kader.hoofdstukken[2];
    const k = schrapSectie(kader, h3.secties[0].id);
    expect(k.hoofdstukken.map((h) => h.id)).toEqual([kader.hoofdstukken[0].id, kader.hoofdstukken[1].id]);
    expect(kaderTelling(k)).toEqual({ hoofdstukken: 2, secties: 6 });
    expect(kaderTelling(schrapHoofdstuk(kader, kader.hoofdstukken[1].id))).toEqual({ hoofdstukken: 2, secties: 3 });
    expect(kaderTelling(kader)).toEqual({ hoofdstukken: 3, secties: 7 });
  });

  it('een doel bijzetten (zonder dubbel) en weghalen', () => {
    const kader = maakKader();
    const s = kader.hoofdstukken[0].secties[1];
    let k = zetDoelBijSectie(kader, s.id, 'nw 2.1');
    expect(k.hoofdstukken[0].secties[1].doelCodes).toEqual(['NW 2.1']);
    k = zetDoelBijSectie(k, s.id, 'NW2.1');
    expect(k.hoofdstukken[0].secties[1].doelCodes).toEqual(['NW 2.1']);
    expect(zetDoelBijSectie(k, s.id, '…')).toBe(k);
    k = haalDoelUitSectie(k, s.id, 'NW 2.1');
    expect(k.hoofdstukken[0].secties[1].doelCodes).toEqual([]);
    expect(kaderTelling(k).secties).toBe(7);
  });
});

describe('kaderUitGeraamte', () => {
  it('maakt een kader uit het geraamte van het leerplan, zonder blokken', () => {
    const lp = createCurriculum({
      title: 'Testleerplan', net: 'minimumdoelen', subject: '', level: '',
      goals: [
        { id: 'a', code: 'B1', text: 'Een.', theme: 'Biologie › Cel' },
        { id: 'b', code: 'C1', text: 'Twee.', theme: 'Chemie' },
        { id: 'c', code: 'B2', text: 'Drie.', theme: 'Biologie › Organisme' },
      ],
    });
    const kader = kaderUitGeraamte(lp, undefined, '  Mijn cursus ')!;
    expect(kader.titel).toBe('Mijn cursus');
    expect(kader.hoofdstukken.map((h) => h.titel)).toEqual(['Biologie', 'Chemie']);
    expect(kader.hoofdstukken[0].secties.map((s) => [s.titel, s.doelCodes])).toEqual([['Cel', ['B1']], ['Organisme', ['B2']]]);
    expect(kaderUitGeraamte(lp, ['C1'], '')!.hoofdstukken.map((h) => h.titel)).toEqual(['Chemie']);
    expect(kaderUitGeraamte(lp, ['ZZ'], 'x')).toBeNull();
    // Uit het geraamte komt een cursus met lege secties.
    const c = cursusUitKader(kader, { auteur: '' });
    expect(c.chapters.every((ch) => ch.sections.every((s) => s.blocks.length === 0))).toBe(true);
  });
});

// ── 4. Cursus uit kader ─────────────────────────────────────────────────────

describe('cursusUitKader', () => {
  const doelgroep = {
    richting: { sleutel: 'G-1', titel: 'Latijn', graad: 1, finaliteit: 'doorstroom' },
  } as unknown as Doelgroep;

  it('houdt de id\'s, codes, doelen en "optioneel" van het kader; lege blokken; standaardvelden', () => {
    const kader = maakKader();
    const c = cursusUitKader(kader, { auteur: 'Juf Test', leerplanId: 'lp1' });
    expect(c.chapters.map((ch) => ch.id)).toEqual(kader.hoofdstukken.map((h) => h.id));
    expect(c.chapters.map((ch) => ch.sections.map((s) => s.id))).toEqual(kader.hoofdstukken.map((h) => h.secties.map((s) => s.id)));
    expect(c.chapters[1].sections.map((s) => s.goalCodes)).toEqual([['NW 1.2'], ['NW 1.2'], ['NW 1.2'], undefined]);
    expect(c.chapters[1].sections.map((s) => s.optional)).toEqual([false, false, true, false]);
    expect(c.chapters.every((ch) => ch.sections.every((s) => s.blocks.length === 0))).toBe(true);
    expect(c.title).toBe('Water en stoffen');
    expect(c.subtitle).toBe('Voor het eerste jaar');
    expect(c.coverEmoji).toBe('💧');
    expect(c.author).toBe('Juf Test');
    expect(c.curriculumId).toBe('lp1');
    expect(c.code).toMatch(/^[A-Z2-9]{6}$/);
    expect(c.settings).toEqual({ accentColor: '#4f46e5', requireName: true, showProgressToStudent: true });
    expect(typeof c.createdAt).toBe('number');
    expect(c.doelgroep).toBeUndefined();
  });

  it('doelen in leerlingtaal komen als goals; zonder leerplan geen curriculumId', () => {
    const { kader } = sanitizeKader({ chapters: [{ title: 'H', sections: [{ title: 'S', goals: ['Ik kan koken.'] }] }] }, { aantalAlineas: 0 });
    const c = cursusUitKader(kader!, { auteur: '' });
    expect(c.chapters[0].sections[0].goals).toEqual(['Ik kan koken.']);
    expect(c.curriculumId).toBeUndefined();
  });

  it('een ongeldige doelgroep valt weg; een lege opbouw geeft een fout', () => {
    expect(cursusUitKader(maakKader(), { auteur: '', doelgroep }).doelgroep).toBeUndefined();
    expect(() => cursusUitKader({ titel: 'x', hoofdstukken: [] }, { auteur: '' })).toThrow(/opbouw is leeg/);
  });

  it('kaderUitCursus volgt de cursus en houdt het stuk bron per hoofdstuk', () => {
    const kader = maakKader();
    const c = cursusUitKader(kader, { auteur: '' });
    c.chapters[0].title = 'Hernoemd';
    const k = kaderUitCursus(c, kader);
    expect(k.hoofdstukken[0].titel).toBe('Hernoemd');
    expect(k.hoofdstukken.map((h) => h.bron)).toEqual([[1, 2], [3, 4], [5, 5]]);
    expect(k.hoofdstukken[1].secties[2].optioneel).toBe(true);
  });
});

// ── 5. Etappe 2: inhoud per hoofdstuk ───────────────────────────────────────

describe('buildHoofdstukInhoudPrompt', () => {
  const kader = maakKader();
  const h2 = kader.hoofdstukken[1];
  const vraag = vraagMet({ bronAlineas: BRON });

  it('markering, opbouw als context, sectie-id\'s letterlijk, doelen met code en tekst', () => {
    const { prompt, system } = buildHoofdstukInhoudPrompt({
      vraag, kader, hoofdstukId: h2.id, sectieIds: h2.secties.map((s) => s.id), metQuiz: false,
    });
    expect(prompt).toContain('=== HOOFDSTUK: Verdampen en condenseren ===');
    for (const s of h2.secties) expect(prompt).toContain(`- id: "${s.id}"`);
    expect(prompt).toContain('NW 1.2 — De leerlingen verklaren verdampen en condenseren.');
    expect(prompt).toContain('1. De waterkringloop');
    expect(prompt).toContain('3. Stoffen');
    expect(prompt).toContain('   - Stof of mengsel?');
    expect(prompt).toContain('← dit hoofdstuk');
    expect(prompt).toContain('"type":"heading"'); // het blokschema
    expect(prompt).toContain('Veel voorbeelden uit de keuken.');
    expect(system).toMatch(/opbouw van de cursus ligt vast/);
    expect(HOOFDSTUK_MAX_TOKENS).toBe(16000);
  });

  it('alleen het eigen stuk bron', () => {
    const { prompt } = buildHoofdstukInhoudPrompt({ vraag, kader, hoofdstukId: h2.id, sectieIds: [h2.secties[0].id], metQuiz: false });
    expect(prompt).toContain('[3] Verdampen kost warmte.');
    expect(prompt).toContain('[4] Condenseren geeft warmte af.');
    expect(prompt).not.toContain('[1] Water verdampt');
    expect(prompt).not.toContain('Een mengsel bestaat');
    // Zonder geldig stuk: de hele bron.
    const zonder = { ...kader, hoofdstukken: kader.hoofdstukken.map((h) => ({ ...h, bron: undefined })) };
    const heel = buildHoofdstukInhoudPrompt({ vraag, kader: zonder, hoofdstukId: h2.id, sectieIds: [h2.secties[0].id], metQuiz: false }).prompt;
    expect(heel).toContain('[1] Water verdampt');
    expect(heel).toContain('[5] Een mengsel');
    // Zonder bron: geen bronblok.
    expect(buildHoofdstukInhoudPrompt({ vraag: vraagMet(), kader, hoofdstukId: h2.id, sectieIds: [], metQuiz: false }).prompt).not.toContain('<<<BRON');
  });

  it('alleen de gevraagde secties staan met id; de andere als "al inhoud"', () => {
    const { prompt } = buildHoofdstukInhoudPrompt({ vraag, kader, hoofdstukId: h2.id, sectieIds: [h2.secties[3].id], metQuiz: false });
    expect(idsUit(prompt)).toEqual([h2.secties[3].id]);
    expect(prompt).toContain('Deze secties schrijf je nu niet (ze zijn al klaar of komen apart):');
    expect(prompt).toContain('- Verdampen');
  });

  it('de quiz alleen op vraag, met een goalCode per vraag bij leerplandoelen', () => {
    const zonder = buildHoofdstukInhoudPrompt({ vraag, kader, hoofdstukId: h2.id, sectieIds: [h2.secties[0].id], metQuiz: false }).prompt;
    expect(zonder).not.toContain('"quiz"');
    const met = buildHoofdstukInhoudPrompt({ vraag, kader, hoofdstukId: h2.id, sectieIds: [h2.secties[0].id], metQuiz: true }).prompt;
    expect(met).toContain('"quiz":{');
    expect(met).toContain('"goalCode"');
    expect(met).toContain('uit deze lijst: NW 1.2');
    const vrij = buildHoofdstukInhoudPrompt({ vraag: vraagMet({ doelen: [] }), kader, hoofdstukId: h2.id, sectieIds: [h2.secties[0].id], metQuiz: true }).prompt;
    expect(vrij).toContain('"quiz":{');
    expect(vrij).not.toContain('Geef elke vraag ook een "goalCode"');
  });

  it('een onbekend hoofdstuk geeft een fout', () => {
    expect(() => buildHoofdstukInhoudPrompt({ vraag, kader, hoofdstukId: 'weg', sectieIds: [], metQuiz: false })).toThrow();
  });
});

describe('sanitizeHoofdstukInhoud', () => {
  it('koppelt op id, laat mediablokken weg, geeft nieuwe blok-id\'s en meldt lege secties', () => {
    const r = sanitizeHoofdstukInhoud({
      secties: [
        { id: 'b', goals: ['Ik kan B.', '…'], blocks: [{ id: 'dubbel', type: 'text', markdown: 'B' }, { type: 'image', url: 'https://x/y.png' }] },
        { id: 'a', blocks: [{ id: 'dubbel', type: 'heading', text: 'A' }, { type: 'text', markdown: 'A' }] },
        { id: 'c', blocks: [{ type: 'widget', widgetId: 'verzonnen' }] },
        { id: 'vreemd', blocks: [{ type: 'text', markdown: 'weg' }] },
      ],
    }, { sectieIds: ['a', 'b', 'c'] });
    expect(Object.keys(r.secties).sort()).toEqual(['a', 'b']);
    expect(r.secties.b.goals).toEqual(['Ik kan B.']);
    expect(r.secties.b.blocks.map((b) => b.type)).toEqual(['text']);
    expect(r.secties.a.goals).toBeUndefined();
    expect(r.secties.a.blocks[0].id).not.toBe('dubbel');
    expect(r.secties.b.blocks[0].id).not.toBe('dubbel');
    expect(r.leeg).toEqual(['c']);
    expect(r.waarschuwingen).toEqual(['Een mediablok van de AI is weggelaten.']);
    expect(r.quiz).toBeNull();
  });

  it('op positie als geen enkel id herkend wordt en het aantal klopt; anders niets', () => {
    const ruw = { secties: [{ blocks: [{ type: 'text', markdown: '1' }] }, { id: 'x', blocks: [{ type: 'text', markdown: '2' }] }] };
    const r = sanitizeHoofdstukInhoud(ruw, { sectieIds: ['a', 'b'] });
    expect((r.secties.a.blocks[0] as { markdown: string }).markdown).toBe('1');
    expect((r.secties.b.blocks[0] as { markdown: string }).markdown).toBe('2');
    const telt = sanitizeHoofdstukInhoud(ruw, { sectieIds: ['a', 'b', 'c'] });
    expect(telt.secties).toEqual({});
    expect(telt.leeg).toEqual(['a', 'b', 'c']);
    // Kale lijst en "sections" werken ook.
    expect(Object.keys(sanitizeHoofdstukInhoud(ruw.secties, { sectieIds: ['a', 'b'] }).secties)).toEqual(['a', 'b']);
    expect(Object.keys(sanitizeHoofdstukInhoud({ sections: ruw.secties }, { sectieIds: ['a', 'b'] }).secties)).toEqual(['a', 'b']);
  });

  it('een sectie zonder blokken komt niet in het resultaat', () => {
    const r = sanitizeHoofdstukInhoud({ secties: [{ id: 'a', blocks: [] }, { id: 'b' }, { id: 'c', blocks: [{ type: 'table', rows: [] }] }] }, { sectieIds: ['a', 'b', 'c'] });
    expect(r.secties).toEqual({});
    expect(r.leeg).toEqual(['a', 'b', 'c']);
    expect(sanitizeHoofdstukInhoud(null, { sectieIds: ['a'] }).leeg).toEqual(['a']);
  });

  it('de quiz gaat door de bestaande sanering, met alleen toegelaten codes', () => {
    const r = sanitizeHoofdstukInhoud({
      secties: [{ id: 'a', blocks: [{ type: 'text', markdown: 'x' }] }],
      quiz: { title: 'Q', config: { questions: [
        { type: 'mc', prompt: 'Wat?', options: ['a', 'b'], correctIndex: 0, goalCode: 'nw 1.1' },
        { type: 'tf', prompt: 'Waar?', answer: true, goalCode: 'ZZ 9.9' },
      ] } },
    }, { sectieIds: ['a'], toegelatenCodes: ['NW 1.1'] });
    expect(r.quiz?.type).toBe('quiz');
    const vragen = (r.quiz!.config as { questions: { goalCode?: string }[] }).questions;
    expect(vragen[0].goalCode).toBe('NW 1.1');
    expect(vragen[1].goalCode).toBeUndefined();
    const kapot = sanitizeHoofdstukInhoud({ secties: [], quiz: { title: 'Q', config: {} } }, { sectieIds: ['a'] });
    expect(kapot.quiz).toBeNull();
    expect(kapot.waarschuwingen.some((w) => w.startsWith('Oefenquiz: '))).toBe(true);
  });
});

describe('vulHoofdstuk en legeSecties', () => {
  const blok = (t: string): CourseBlock => ({ id: `b-${t}`, type: 'text', markdown: t });
  const quiz = { id: 'quiz-1', type: 'quiz' } as unknown as Widget;

  it('vult alleen lege secties van dat hoofdstuk; titel, id en codes blijven; goals alleen als er geen zijn', () => {
    const kader = maakKader();
    const c = cursusUitKader(kader, { auteur: '' });
    const h2 = c.chapters[1];
    h2.sections[1].blocks = [blok('van de leerkracht')];
    h2.sections[0].goals = ['Mijn eigen doel.'];
    const inhoud = Object.fromEntries(h2.sections.map((s) => [s.id, { goals: ['Ik kan AI.'], blocks: [blok(s.id)] }]));
    const r = vulHoofdstuk(c, h2.id, inhoud, quiz);
    expect(r.gevuld).toEqual([h2.sections[0].id, h2.sections[2].id, h2.sections[3].id]);
    expect(r.overgeslagen).toEqual([h2.sections[1].id]);
    const nieuw = r.cursus.chapters[1];
    expect(nieuw.sections[1].blocks).toEqual([blok('van de leerkracht')]);
    expect(nieuw.sections[0].goals).toEqual(['Mijn eigen doel.']);
    expect(nieuw.sections[2].goals).toEqual(['Ik kan AI.']);
    expect(nieuw.sections.map((s) => [s.id, s.title, s.goalCodes])).toEqual(h2.sections.map((s) => [s.id, s.title, s.goalCodes]));
    // De quiz achteraan de laatste sectie, die in deze aanroep gevuld werd.
    expect(r.quizGeplaatst).toBe(true);
    expect(laatste(nieuw.sections[3].blocks)).toMatchObject({ type: 'widget', widgetId: 'quiz-1', note: QUIZ_NOTITIE });
    expect(hoofdstukQuizId(r.cursus, h2.id)).toBe('quiz-1');
    // De andere hoofdstukken en de invoer bleven ongemoeid.
    expect(r.cursus.chapters[0]).toBe(c.chapters[0]);
    expect(c.chapters[1].sections[0].blocks).toEqual([]);
    expect(legeSecties(c, h2.id)).toEqual([h2.sections[0].id, h2.sections[2].id, h2.sections[3].id]);
    expect(legeSecties(r.cursus, h2.id)).toEqual([]);
    expect(legeSecties(c, 'weg')).toEqual([]);
  });

  it('de quiz komt er niet als de laatste sectie al inhoud had of niet in het antwoord zat', () => {
    const c = cursusUitKader(maakKader(), { auteur: '' });
    const h1 = c.chapters[0];
    h1.sections[1].blocks = [blok('al gevuld')];
    const r = vulHoofdstuk(c, h1.id, { [h1.sections[0].id]: { blocks: [blok('a')] }, [h1.sections[1].id]: { blocks: [blok('b')] } }, quiz);
    expect(r.quizGeplaatst).toBe(false);
    expect(r.gevuld).toEqual([h1.sections[0].id]);
    expect(quizBlokken(r.cursus, h1.id)).toEqual([]);
    const c2 = cursusUitKader(maakKader(), { auteur: '' });
    const r2 = vulHoofdstuk(c2, c2.chapters[0].id, { [c2.chapters[0].sections[0].id]: { blocks: [blok('a')] } }, quiz);
    expect(r2.quizGeplaatst).toBe(false);
  });

  it('niets te vullen: dezelfde cursus terug; een vreemd id is overgeslagen', () => {
    const c = cursusUitKader(maakKader(), { auteur: '' });
    const r = vulHoofdstuk(c, c.chapters[0].id, { vreemd: { blocks: [blok('x')] } }, quiz);
    expect(r.cursus).toBe(c);
    expect(r.overgeslagen).toEqual(['vreemd']);
    expect(r.quizGeplaatst).toBe(false);
    expect(vulHoofdstuk(c, 'weg', {}).cursus).toBe(c);
  });
});

// ── 6. De bouw met een nagebootste omgeving ─────────────────────────────────

describe('bouwCursus: alles lukt', () => {
  it('vult elk hoofdstuk, één quiz per hoofdstuk, twee tegelijk, met tekentellers en bouwstand', async () => {
    const { proef, stand, ids, lees, kader } = metCursus();
    const meldingen: BouwVoortgang[] = [];
    const r = await bouwCursus(proef.omg, stand, { hoofdstukIds: ids, signal: signaal(), opVoortgang: (v) => meldingen.push(v) });
    expect(r.geannuleerd).toBe(false);
    expect(r.cursusWeg).toBe(false);
    expect(ids.map((id) => r.hoofdstukken[id].status)).toEqual(['klaar', 'klaar', 'klaar']);
    const c = lees();
    expect(c.chapters.every((ch) => ch.sections.every((s) => s.blocks.length > 0))).toBe(true);
    expect(proef.oefeningen).toHaveLength(3);
    expect(proef.oefeningen.every((w) => w.curriculumId === 'lp1')).toBe(true);
    for (const id of ids) {
      expect(quizBlokken(c, id)).toHaveLength(1);
      expect(r.stand.quizzen[id]).toBe(hoofdstukQuizId(c, id));
    }
    // De quiz staat achteraan de laatste sectie.
    const slot = c.chapters[1].sections[3];
    expect(laatste(slot.blocks)).toMatchObject({ type: 'widget', note: QUIZ_NOTITIE });
    expect(proef.maxTegelijk).toBe(2);
    expect(proef.vragen.every((v) => v.taak === 'cursus: hoofdstuk' && v.maxTokens === HOOFDSTUK_MAX_TOKENS)).toBe(true);
    expect(r.stand.status).toEqual(Object.fromEntries(ids.map((id) => [id, 'klaar'])));
    expect(proef.standen.length).toBe(3);
    expect(proef.gewist).toEqual([stand.cursusId]);
    expect(Object.values(r.hoofdstukken).every((h) => h.tekens > 0)).toBe(true);
    expect(meldingen.some((m) => Object.values(m.hoofdstukken).some((h) => h.status === 'bezig'))).toBe(true);
    // Titels, codes en id's komen uit het kader.
    expect(c.chapters.map((ch) => ch.sections.map((s) => [s.id, s.title]))).toEqual(kader.hoofdstukken.map((h) => h.secties.map((s) => [s.id, s.titel])));
    expect(c.chapters[1].sections[0].goals).toEqual([`Ik kan ${c.chapters[1].sections[0].id} uitleggen.`]);
  });

  it('zonder quiz gevraagd: geen enkele oefening', async () => {
    const { proef, stand, ids } = metCursus(undefined, vraagMet({ metQuiz: false }));
    await bouwCursus(proef.omg, stand, { hoofdstukIds: ids, signal: signaal() });
    expect(proef.oefeningen).toEqual([]);
    expect(proef.vragen.some((v) => v.quiz)).toBe(false);
  });
});

describe('bouwHoofdstuk: te groot → splitsen', () => {
  it('afgekapt → in twee helften → lukt; de quiz alleen bij het deel met de laatste sectie', async () => {
    const { proef, stand, ids, lees } = metCursus((v) => {
      if (v.nr === 1) throw new AIError('Het antwoord van de AI werd afgekapt.', undefined, { afgekapt: true });
      return goedAntwoord(v.prompt);
    });
    const r = await bouwHoofdstuk(proef.omg, stand, ids[1], signaal());
    expect(r.klaar).toBe(true);
    expect(proef.vragen.map((v) => v.ids.length)).toEqual([4, 2, 2]);
    expect(proef.vragen.map((v) => v.quiz)).toEqual([true, false, true]);
    expect(proef.oefeningen).toHaveLength(1);
    expect(quizBlokken(lees(), ids[1])).toHaveLength(1);
    expect(r.quizId).toBe(proef.oefeningen[0].id);
    expect(proef.bewaard).toBe(2); // per helft bewaard
  });

  it('onvolledige JSON → splitsen → lukt', async () => {
    const { proef, stand, ids, lees } = metCursus((v) => (v.nr === 1 ? '{"secties":[{"id":"x","blocks":[' : goedAntwoord(v.prompt)));
    const r = await bouwHoofdstuk(proef.omg, stand, ids[1], signaal());
    expect(r.klaar).toBe(true);
    expect(proef.vragen).toHaveLength(3);
    expect(legeSecties(lees(), ids[1])).toEqual([]);
  });

  it('hoogstens twee keer splitsen; daarna mislukt met een leesbare melding', async () => {
    const { proef, stand, ids } = metCursus(() => {
      throw new AIError('afgekapt', undefined, { afgekapt: true });
    });
    const r = await bouwHoofdstuk(proef.omg, stand, ids[1], signaal());
    expect(proef.vragen.map((v) => v.ids.length)).toEqual([4, 2, 1, 1, 2, 1, 1]);
    expect(r.klaar).toBe(false);
    expect(r.fout).toMatch(/^0 van 4 secties kregen inhoud\. Het antwoord van de AI was te lang/);
    expect(proef.bewaard).toBe(0);
  });

  it('bij acht secties: na twee keer splitsen (stukken van twee) niet verder', async () => {
    const proef = maakProef(() => {
      throw new AIError('afgekapt', undefined, { afgekapt: true });
    });
    const { kader } = sanitizeKader({
      chapters: [{ title: 'Groot', sections: Array.from({ length: 8 }, (_, i) => ({ title: `S${i}` })) }],
    }, { aantalAlineas: 0 });
    const cursus = cursusUitKader(kader!, { auteur: '' });
    proef.cursussen.set(cursus.id, cursus);
    const r = await bouwHoofdstuk(proef.omg, nieuweBouwStand(cursus.id, vraagMet(), kader!), cursus.chapters[0].id, signaal());
    expect(proef.vragen.map((v) => v.ids.length)).toEqual([8, 4, 2, 2, 4, 2, 2]);
    expect(r.fout).toMatch(/^0 van 8 secties/);
  });

  it('één sectie wordt niet gesplitst: de fout van de AI komt door', async () => {
    const { proef, stand, ids } = metCursus(() => {
      throw new AIError('Het antwoord werd afgekapt.', undefined, { afgekapt: true });
    });
    const r = await bouwHoofdstuk(proef.omg, stand, ids[2], signaal());
    expect(proef.vragen).toHaveLength(1);
    expect(r.fout).toBe('0 van 1 secties kregen inhoud. Het antwoord werd afgekapt.');
  });

  it('een helft mislukt, de andere is bewaard', async () => {
    const { proef, stand, ids, lees } = metCursus((v) => {
      if (v.nr === 1) throw new AIError('afgekapt', undefined, { afgekapt: true });
      if (v.nr === 3) throw new AIError('Het model weigerde.', 400);
      return goedAntwoord(v.prompt);
    });
    const r = await bouwHoofdstuk(proef.omg, stand, ids[1], signaal());
    expect(r.klaar).toBe(false);
    expect(r.gevuld).toHaveLength(2);
    expect(r.fout).toBe('2 van 4 secties kregen inhoud. Het model weigerde.');
    expect(legeSecties(lees(), ids[1])).toHaveLength(2);
    expect(proef.oefeningen).toEqual([]); // de quiz hoorde bij de mislukte helft
  });
});

describe('bouwHoofdstuk: tijdelijke fouten', () => {
  it('503 → 4 seconden wachten → lukt', async () => {
    const { proef, stand, ids } = metCursus((v) => {
      if (v.nr === 1) throw new AIError('De AI-dienst is tijdelijk overbelast.', 503);
      return goedAntwoord(v.prompt);
    });
    const r = await bouwHoofdstuk(proef.omg, stand, ids[0], signaal());
    expect(r.klaar).toBe(true);
    expect(proef.gewacht).toEqual([4000]);
    expect(proef.vragen).toHaveLength(2);
  });

  it('verbinding weg (vlag) is ook tijdelijk; 401 en een gewone fout niet', () => {
    expect(isTijdelijkeFout(new AIError('Kon de AI-dienst niet bereiken.', undefined, { verbinding: true }))).toBe(true);
    for (const s of [429, 500, 502, 503, 529]) expect(isTijdelijkeFout(new AIError('x', s))).toBe(true);
    expect(isTijdelijkeFout(new AIError('x', 401))).toBe(false);
    expect(isTijdelijkeFout(new AIError('afgekapt', undefined, { afgekapt: true }))).toBe(false);
    expect(isTijdelijkeFout(new Error('x'))).toBe(false);
    expect(isTijdelijkeFout(null)).toBe(false);
  });

  it('401 krijgt geen nieuwe poging', async () => {
    const { proef, stand, ids } = metCursus(() => {
      throw new AIError('De API-sleutel is ongeldig.', 401);
    });
    const r = await bouwHoofdstuk(proef.omg, stand, ids[0], signaal());
    expect(proef.vragen).toHaveLength(1);
    expect(proef.gewacht).toEqual([]);
    expect(r.fout).toBe('0 van 2 secties kregen inhoud. De API-sleutel is ongeldig.');
  });

  it('503 twee keer → dat hoofdstuk mislukt, de andere lopen door', async () => {
    const { proef, stand, ids } = metCursus((v) => {
      if (v.hoofdstuk === 'Verdampen en condenseren') throw new AIError('De AI-dienst is tijdelijk overbelast.', 503);
      return goedAntwoord(v.prompt);
    });
    const r = await bouwCursus(proef.omg, stand, { hoofdstukIds: ids, signal: signaal() });
    expect(ids.map((id) => r.hoofdstukken[id].status)).toEqual(['klaar', 'mislukt', 'klaar']);
    expect(r.hoofdstukken[ids[1]].fout).toBe('0 van 4 secties kregen inhoud. De AI-dienst is tijdelijk overbelast.');
    expect(r.stand.status[ids[1]]).toBe('mislukt');
    expect(r.stand.fouten[ids[1]]).toMatch(/overbelast/);
    expect(proef.vragen.filter((v) => v.hoofdstuk === 'Verdampen en condenseren')).toHaveLength(2);
    expect(proef.gewacht).toEqual([4000]);
    expect(proef.gewist).toEqual([]); // niet alles klaar: de stand blijft
    expect(bouwSamenvatting(r.stand)).toEqual({ klaar: 2, totaal: 3, mislukt: 1 });
  });
});

describe('bouwCursus: afbreken', () => {
  it('afbreken halverwege: wat klaar is, blijft bewaard; de rest is geannuleerd en wacht in de stand', async () => {
    const ctrl = new AbortController();
    const { proef, stand, ids, lees } = metCursus((v) => {
      if (v.hoofdstuk === 'Verdampen en condenseren') {
        ctrl.abort();
        throw new DOMException('gestopt', 'AbortError');
      }
      return goedAntwoord(v.prompt);
    });
    const r = await bouwCursus(proef.omg, stand, { hoofdstukIds: ids, gelijktijdig: 1, signal: ctrl.signal });
    expect(r.geannuleerd).toBe(true);
    expect(ids.map((id) => r.hoofdstukken[id].status)).toEqual(['klaar', 'geannuleerd', 'geannuleerd']);
    expect(legeSecties(lees(), ids[0])).toEqual([]);
    expect(legeSecties(lees(), ids[1])).toHaveLength(4);
    expect(r.stand.status).toEqual({ [ids[0]]: 'klaar', [ids[1]]: 'wachten', [ids[2]]: 'wachten' });
    expect(proef.vragen.filter((v) => v.hoofdstuk === 'Stoffen')).toEqual([]);
    expect(proef.gewist).toEqual([]);
  });

  it('afbreken tussen twee helften: de eerste helft blijft bewaard', async () => {
    const ctrl = new AbortController();
    const { proef, stand, ids, lees } = metCursus((v) => {
      if (v.nr === 1) throw new AIError('afgekapt', undefined, { afgekapt: true });
      if (v.nr === 2) {
        const a = goedAntwoord(v.prompt);
        ctrl.abort();
        return a;
      }
      return goedAntwoord(v.prompt);
    });
    await expect(bouwHoofdstuk(proef.omg, stand, ids[1], ctrl.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(legeSecties(lees(), ids[1])).toHaveLength(2);
    expect(proef.vragen).toHaveLength(2);
  });

  it('een al afgebroken signaal start niets', async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    const { proef, stand, ids } = metCursus();
    const r = await bouwCursus(proef.omg, stand, { hoofdstukIds: ids, signal: ctrl.signal });
    expect(r.geannuleerd).toBe(true);
    expect(proef.vragen).toEqual([]);
    expect(Object.values(r.hoofdstukken).every((h) => h.status === 'geannuleerd')).toBe(true);
  });

  it('afbreken tijdens het wachten na een tijdelijke fout', async () => {
    const ctrl = new AbortController();
    const { proef, stand, ids } = metCursus(() => {
      throw new AIError('overbelast', 503);
    });
    proef.omg.wacht = (ms, signal) => {
      ctrl.abort();
      return wachtMs(ms, signal);
    };
    await expect(bouwHoofdstuk(proef.omg, stand, ids[0], ctrl.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(proef.vragen).toHaveLength(1);
  });
});

describe('bouwCursus: de leerkracht werkt intussen verder', () => {
  it('een sectie die de leerkracht intussen zelf vulde, blijft staan (en dan geen quiz)', async () => {
    let proefRef: Proef | null = null;
    const { proef, stand, ids, lees, cursus } = metCursus((v) => {
      if (v.hoofdstuk === 'De waterkringloop') {
        const c = proefRef!.cursussen.get(cursus.id)!;
        c.chapters[0].sections[1].blocks = [{ id: 'eigen', type: 'text', markdown: 'Mijn eigen samenvatting.' }];
      }
      return goedAntwoord(v.prompt);
    });
    proefRef = proef;
    const r = await bouwCursus(proef.omg, stand, { hoofdstukIds: [ids[0]], signal: signaal() });
    expect(r.hoofdstukken[ids[0]].status).toBe('klaar');
    expect(lees().chapters[0].sections[1].blocks).toEqual([{ id: 'eigen', type: 'text', markdown: 'Mijn eigen samenvatting.' }]);
    expect(lees().chapters[0].sections[0].blocks.length).toBeGreaterThan(0);
    expect(r.hoofdstukken[ids[0]].waarschuwingen).toContain('Een sectie die intussen al inhoud had, bleef ongewijzigd.');
    expect(proef.oefeningen).toEqual([]);
    expect(quizBlokken(lees(), ids[0])).toEqual([]);
  });

  it('had de leerkracht de laatste sectie al gevuld vóór de bouw, dan wordt geen quiz gevraagd', async () => {
    const { proef, stand, ids, cursus, lees } = metCursus();
    proef.cursussen.get(cursus.id)!.chapters[1].sections[3].blocks = [{ id: 'eigen', type: 'divider' }];
    const r = await bouwHoofdstuk(proef.omg, stand, ids[1], signaal());
    expect(r.klaar).toBe(true);
    expect(proef.vragen).toHaveLength(1);
    expect(proef.vragen[0].quiz).toBe(false);
    expect(proef.vragen[0].ids).toHaveLength(3);
    expect(proef.oefeningen).toEqual([]);
    expect(lees().chapters[1].sections[3].blocks).toEqual([{ id: 'eigen', type: 'divider' }]);
  });

  it('de cursus verdwijnt tijdens de bouw: alles stopt, niets wordt bewaard', async () => {
    let proefRef: Proef | null = null;
    const { proef, stand, ids, cursus } = metCursus((v) => {
      proefRef!.cursussen.delete(cursus.id);
      return goedAntwoord(v.prompt);
    });
    proefRef = proef;
    const r = await bouwCursus(proef.omg, stand, { hoofdstukIds: ids, signal: signaal() });
    expect(r.cursusWeg).toBe(true);
    expect(r.geannuleerd).toBe(false);
    expect(ids.map((id) => r.hoofdstukken[id].status)).toEqual(['mislukt', 'mislukt', 'mislukt']);
    expect(ids.every((id) => r.hoofdstukken[id].fout === 'De cursus bestaat niet meer.')).toBe(true);
    expect(proef.bewaard).toBe(0);
    expect(proef.oefeningen).toEqual([]);
    expect(proef.standen).toEqual([]);
    expect(proef.gewist).toEqual([cursus.id]);
    expect(proef.cursussen.has(cursus.id)).toBe(false);
  });

  it('bestaat de cursus al niet meer bij de start, dan gooit bouwHoofdstuk een duidelijke fout', async () => {
    const proef = maakProef();
    const stand = nieuweBouwStand('weg', vraagMet(), maakKader());
    await expect(bouwHoofdstuk(proef.omg, stand, stand.kader.hoofdstukken[0].id, signaal())).rejects.toThrow('De cursus bestaat niet meer.');
    expect(proef.vragen).toEqual([]);
  });

  it('een hoofdstuk dat de leerkracht schrapte, is klaar zonder AI', async () => {
    const { proef, stand, ids, cursus } = metCursus();
    proef.cursussen.get(cursus.id)!.chapters.splice(2, 1);
    const r = await bouwHoofdstuk(proef.omg, stand, ids[2], signaal());
    expect(r.klaar).toBe(true);
    expect(proef.vragen).toEqual([]);
  });

  it('volle opslag bij het bewaren: het hoofdstuk mislukt met een leesbare melding', async () => {
    const { proef, stand, ids } = metCursus();
    proef.omg.bewaarCursus = () => false;
    const r = await bouwHoofdstuk(proef.omg, stand, ids[0], signaal());
    expect(r.klaar).toBe(false);
    expect(r.fout).toMatch(/^0 van 2 secties kregen inhoud\. .*opslag van dit toestel is vol/);
  });

  it('de oefening kan niet bewaard worden: de sectie wordt toch gevuld, zonder quizblok', async () => {
    const { proef, stand, ids, lees } = metCursus();
    proef.omg.bewaarOefening = () => false;
    const r = await bouwHoofdstuk(proef.omg, stand, ids[0], signaal());
    expect(r.klaar).toBe(true);
    expect(quizBlokken(lees(), ids[0])).toEqual([]);
    expect(r.waarschuwingen).toContain('De oefenquiz kon niet bewaard worden: de opslag van dit toestel is vol.');
  });
});

describe('opnieuw proberen', () => {
  it('vult alleen de lege secties en maakt geen tweede quiz', async () => {
    let ronde = 1;
    const { proef, stand, ids, lees } = metCursus((v) => {
      // Ronde 1: de AI schrijft maar twee van de vier secties (en een quiz die niet geplaatst kan worden).
      if (ronde === 1) return goedAntwoord(v.prompt, v.ids.slice(0, 2));
      return goedAntwoord(v.prompt);
    });
    const r1 = await bouwCursus(proef.omg, stand, { hoofdstukIds: [ids[1]], signal: signaal() });
    expect(r1.hoofdstukken[ids[1]].status).toBe('mislukt');
    expect(r1.hoofdstukken[ids[1]].fout).toBe('2 van 4 secties kregen inhoud. De AI schreef niets voor de andere secties.');
    expect(proef.oefeningen).toEqual([]);
    const gevuldNaRonde1 = lees().chapters[1].sections.slice(0, 2).map((s) => s.blocks);

    ronde = 2;
    const r2 = await bouwCursus(proef.omg, r1.stand, { hoofdstukIds: [ids[1]], signal: signaal() });
    expect(r2.hoofdstukken[ids[1]].status).toBe('klaar');
    const tweede = laatste(proef.vragen)!;
    expect(tweede.ids).toEqual(lees().chapters[1].sections.slice(2).map((s) => s.id));
    expect(tweede.quiz).toBe(true);
    expect(lees().chapters[1].sections.slice(0, 2).map((s) => s.blocks)).toEqual(gevuldNaRonde1);
    expect(proef.oefeningen).toHaveLength(1);
    expect(r2.stand.status[ids[1]]).toBe('klaar');
    expect(r2.stand.fouten[ids[1]]).toBeUndefined();
    expect(r2.stand.quizzen[ids[1]]).toBe(proef.oefeningen[0].id);

    // Nog eens: niets meer te doen, geen AI-vraag, geen tweede quiz.
    const aantal = proef.vragen.length;
    const r3 = await bouwCursus(proef.omg, r2.stand, { hoofdstukIds: [ids[1]], signal: signaal() });
    expect(r3.hoofdstukken[ids[1]].status).toBe('klaar');
    expect(proef.vragen).toHaveLength(aantal);
    expect(quizBlokken(lees(), ids[1])).toHaveLength(1);
  });

  it('een leeggemaakte middelste sectie wordt opnieuw gevuld, zonder nieuwe quiz', async () => {
    const { proef, stand, ids, cursus, lees } = metCursus();
    const r1 = await bouwCursus(proef.omg, stand, { hoofdstukIds: [ids[1]], signal: signaal() });
    proef.cursussen.get(cursus.id)!.chapters[1].sections[1].blocks = [];
    const r2 = await bouwCursus(proef.omg, r1.stand, { hoofdstukIds: [ids[1]], signal: signaal() });
    expect(r2.hoofdstukken[ids[1]].status).toBe('klaar');
    expect(laatste(proef.vragen)!.quiz).toBe(false);
    expect(proef.oefeningen).toHaveLength(1);
    expect(quizBlokken(lees(), ids[1])).toHaveLength(1);
  });
});

describe('vraagKader', () => {
  it('vraagt het kader met de juiste limiet en kijkt het na; 503 krijgt één nieuwe poging', async () => {
    const proef = maakProef((v) => {
      if (v.nr === 1) throw new AIError('overbelast', 503);
      expect(v.prompt).toContain('=== OPBOUW (alleen het kader) ===');
      return `Hier is het kader:\n${JSON.stringify(KADER_ANTWOORD)}`;
    });
    const r = await vraagKader(proef.omg, vraagMet({ bronAlineas: BRON }), signaal());
    expect(r.kader!.hoofdstukken).toHaveLength(3);
    expect(r.kader!.hoofdstukken[2].bron).toEqual([5, 5]);
    expect(proef.vragen.map((v) => [v.taak, v.maxTokens])).toEqual([['cursus: opbouw', 8000], ['cursus: opbouw', 8000]]);
    expect(proef.gewacht).toEqual([4000]);
  });
});

// ── 7. De bouwstand in localStorage ─────────────────────────────────────────

describe('bouwstand', () => {
  function stand(cursusId: string, begonnen = 1): BouwStand {
    return nieuweBouwStand(cursusId, vraagMet({ bronAlineas: BRON }), maakKader(), begonnen);
  }

  it('bewaren, lezen, lijst (jongste eerst) en wissen', () => {
    const a = stand('a', 1);
    const b = stand('b', 2);
    expect(bewaarBouwStand(a)).toBe(true);
    expect(bewaarBouwStand(b)).toBe(true);
    expect(leesBouwStand('a')).toEqual(a);
    expect(leesBouwStand('c')).toBeUndefined();
    expect(leesBouwStand('constructor')).toBeUndefined();
    expect(bouwStanden().map((s) => s.cursusId)).toEqual(['b', 'a']);
    wisBouwStand('a');
    expect(leesBouwStand('a')).toBeUndefined();
    wisBouwStand('b');
    expect(opslag.getItem(BOUWSTAND_SLEUTEL)).toBeNull();
    wisBouwStand('niets'); // gooit niet
  });

  it('kapotte JSON of een onbekende versie geeft niets, en gooit niet', () => {
    opslag.setItem(BOUWSTAND_SLEUTEL, '{kapot');
    expect(bouwStanden()).toEqual([]);
    expect(leesBouwStand('a')).toBeUndefined();
    expect(bewaarBouwStand(stand('a'))).toBe(true); // overschrijft de kapotte opslag
    const goed = stand('b');
    opslag.setItem(BOUWSTAND_SLEUTEL, JSON.stringify({
      a: { ...stand('a'), versie: 2 },
      b: goed,
      c: { ...stand('x') }, // id klopt niet met de sleutel
      d: 'tekst',
      e: { ...stand('e'), kader: null },
    }));
    expect(bouwStanden().map((s) => s.cursusId)).toEqual(['b']);
    opslag.setItem(BOUWSTAND_SLEUTEL, '[1,2]');
    expect(bouwStanden()).toEqual([]);
  });

  it('leest tolerant: vreemde statussen en een ongeldig stuk bron vallen weg', () => {
    const s = stand('a');
    const ruw = JSON.parse(JSON.stringify(s));
    ruw.status = { [s.kader.hoofdstukken[0].id]: 'klaar', x: 'raar' };
    ruw.kader.hoofdstukken[0].bron = [0, 99];
    ruw.fouten = { x: 1, y: 'fout' };
    opslag.setItem(BOUWSTAND_SLEUTEL, JSON.stringify({ a: ruw }));
    const terug = leesBouwStand('a')!;
    expect(terug.status).toEqual({ [s.kader.hoofdstukken[0].id]: 'klaar' });
    expect(terug.kader.hoofdstukken[0].bron).toBeUndefined();
    expect(terug.kader.hoofdstukken[1].bron).toEqual([3, 4]);
    expect(terug.fouten).toEqual({ y: 'fout' });
    expect(terug.kader.hoofdstukken.map((h) => h.id)).toEqual(s.kader.hoofdstukken.map((h) => h.id));
  });

  it('volle opslag: false, nooit gooien', () => {
    opslag.vol = true;
    expect(bewaarBouwStand(stand('a'))).toBe(false);
    expect(() => wisBouwStand('a')).not.toThrow();
    expect(() => ruimBouwStandenOp([])).not.toThrow();
  });

  it('opruimen: alleen standen van cursussen die niet meer bestaan', () => {
    bewaarBouwStand(stand('a'));
    bewaarBouwStand(stand('b'));
    bewaarBouwStand(stand('c'));
    expect(ruimBouwStandenOp(['a', 'c', 'z'])).toBe(1);
    expect(bouwStanden().map((s) => s.cursusId).sort()).toEqual(['a', 'c']);
    expect(ruimBouwStandenOp(['a', 'c'])).toBe(0);
    expect(ruimBouwStandenOp(new Set<string>())).toBe(2);
    expect(opslag.getItem(BOUWSTAND_SLEUTEL)).toBeNull();
  });

  it('bouwSamenvatting telt de hoofdstukken van het kader', () => {
    const s = stand('a');
    const [h1, h2] = s.kader.hoofdstukken.map((h) => h.id);
    expect(bouwSamenvatting(s)).toEqual({ klaar: 0, totaal: 3, mislukt: 0 });
    expect(bouwSamenvatting({ ...s, status: { ...s.status, [h1]: 'klaar', [h2]: 'mislukt', vreemd: 'klaar' } })).toEqual({ klaar: 1, totaal: 3, mislukt: 1 });
  });
});

describe('wachtMs', () => {
  it('wacht, en breekt af met een AbortError', async () => {
    await expect(wachtMs(1, signaal())).resolves.toBeUndefined();
    const ctrl = new AbortController();
    const p = wachtMs(10_000, ctrl.signal);
    ctrl.abort();
    await expect(p).rejects.toMatchObject({ name: 'AbortError' });
    await expect(wachtMs(1, ctrl.signal)).rejects.toMatchObject({ name: 'AbortError' });
  });
});

// ── Herstelronde na de review van CB-1 ──────────────────────────────────────

describe('herstelronde: de quiz', () => {
  it('raakt de cursus niet bewaard, dan wordt de quiz niet onthouden en later opnieuw gevraagd', async () => {
    const { proef, stand, ids, lees } = metCursus();
    const echtBewaren = proef.omg.bewaarCursus;
    proef.omg.bewaarCursus = () => false;
    const r1 = await bouwHoofdstuk(proef.omg, stand, ids[0], signaal());
    expect(r1.klaar).toBe(false);
    expect(r1.quizId).toBeUndefined();
    expect(stand.quizzen[ids[0]]).toBeUndefined();
    expect(quizBlokken(lees(), ids[0])).toHaveLength(0);

    proef.omg.bewaarCursus = echtBewaren;
    const r2 = await bouwHoofdstuk(proef.omg, stand, ids[0], signaal());
    expect(r2.klaar).toBe(true);
    expect(laatste(proef.vragen)!.quiz).toBe(true);
    expect(quizBlokken(lees(), ids[0])).toHaveLength(1);
    expect(r2.quizId).toBe(laatste(proef.oefeningen)!.id);
  });

  it('meldt het als de AI de gevraagde quiz niet maakte', async () => {
    const { proef, stand, ids } = metCursus((v) => JSON.stringify({ secties: JSON.parse(goedAntwoord(v.prompt)).secties }));
    const r = await bouwHoofdstuk(proef.omg, stand, ids[0], signaal());
    expect(r.klaar).toBe(true);
    expect(r.quizId).toBeUndefined();
    expect(r.waarschuwingen).toContain('De AI maakte geen oefenquiz bij dit hoofdstuk. Je kan er zelf een toevoegen.');
  });

  it('meldt niets over de quiz als er geen gevraagd was of als ze er staat', async () => {
    const zonder = metCursus(undefined, vraagMet({ metQuiz: false }));
    const r1 = await bouwHoofdstuk(zonder.proef.omg, zonder.stand, zonder.ids[0], signaal());
    expect(r1.waarschuwingen.join(' ')).not.toContain('oefenquiz');
    const met = metCursus();
    const r2 = await bouwHoofdstuk(met.proef.omg, met.stand, met.ids[0], signaal());
    expect(r2.waarschuwingen.join(' ')).not.toContain('oefenquiz');
  });
});

describe('herstelronde: de vragen aan de AI', () => {
  it('geeft doelen in eigen woorden ook mee naast leerplandoelen', () => {
    const vraag = vraagMet({ vrijeDoelen: 'Ik kan een proef veilig uitvoeren.' });
    const kader = maakKader();
    const kaderPrompt = buildKaderPrompt(vraag).prompt;
    expect(kaderPrompt).toContain('Extra doelen van de leerkracht (zonder code)');
    expect(kaderPrompt).toContain('Ik kan een proef veilig uitvoeren.');
    expect(kaderPrompt).toContain('NW 1.1');
    const h = kader.hoofdstukken[0];
    const hoofdstukPrompt = buildHoofdstukInhoudPrompt({ vraag, kader, hoofdstukId: h.id, sectieIds: h.secties.map((x) => x.id), metQuiz: false }).prompt;
    expect(hoofdstukPrompt).toContain('Extra doelen van de leerkracht (zonder code)');
    expect(hoofdstukPrompt).toContain('Ik kan een proef veilig uitvoeren.');
  });

  it('zonder leerplandoelen blijven de eigen doelen het skelet', () => {
    const prompt = buildKaderPrompt(vraagMet({ doelen: [], vrijeDoelen: 'Ik kan water zuiveren.' })).prompt;
    expect(prompt).toContain('Deze DOELEN vormen het skelet van de cursus.');
    expect(prompt).not.toContain('Extra doelen van de leerkracht');
  });

  it('zegt bij een bron dat de alineanummers niet in de tekst mogen komen, en zonder bron niet', () => {
    const zin = 'De nummers [n] dienen alleen om te verwijzen; neem ze nooit over in je tekst.';
    const kader = maakKader();
    const h = kader.hoofdstukken[0];
    const sectieIds = h.secties.map((x) => x.id);
    const met = vraagMet({ bronAlineas: BRON });
    expect(buildKaderPrompt(met).prompt).toContain(zin);
    expect(buildHoofdstukInhoudPrompt({ vraag: met, kader, hoofdstukId: h.id, sectieIds, metQuiz: false }).prompt).toContain(zin);
    expect(buildKaderPrompt(vraagMet()).prompt).not.toContain(zin);
    expect(buildHoofdstukInhoudPrompt({ vraag: vraagMet(), kader, hoofdstukId: h.id, sectieIds, metQuiz: false }).prompt).not.toContain(zin);
  });

  it('legt uit wat de samenvattingssectie moet zijn', () => {
    const kader = maakKader();
    const h = kader.hoofdstukken[0];
    const prompt = buildHoofdstukInhoudPrompt({ vraag: vraagMet(), kader, hoofdstukId: h.id, sectieIds: h.secties.map((x) => x.id), metQuiz: false }).prompt;
    const regels = prompt.split('\n').filter((r) => r.startsWith('- id: "'));
    expect(regels).toHaveLength(2);
    expect(regels[0]).not.toContain('vat de kern');
    expect(regels[1]).toContain('(vat de kern van het hoofdstuk samen in enkele zinnen of een lijstje, geen nieuwe leerstof)');
  });
});

describe('herstelronde: het antwoord nakijken', () => {
  it('een antwoord zonder JSON wordt niet in stukken opnieuw gevraagd', async () => {
    const { proef, stand, ids } = metCursus(() => 'Sorry, dat kan ik niet schrijven.');
    const r = await bouwHoofdstuk(proef.omg, stand, ids[1], signaal());
    expect(proef.vragen).toHaveLength(1);
    expect(r.klaar).toBe(false);
    expect(r.fout).toBe('0 van 4 secties kregen inhoud. De AI gaf geen bruikbare JSON terug. Probeer het opnieuw.');
  });

  it('een sectie met alleen een doelkader, een kop of een lijn telt als leeg', () => {
    const r = sanitizeHoofdstukInhoud({
      secties: [
        { id: 'a', blocks: [{ type: 'callout', kind: 'goal', text: 'Je leert A.' }, { type: 'divider' }, { type: 'heading', text: 'A' }] },
        { id: 'b', blocks: [{ type: 'callout', kind: 'goal', text: 'Je leert B.' }, { type: 'text', markdown: 'B' }] },
        { id: 'c', blocks: [{ type: 'callout', kind: 'tip', text: 'Een tip is wel inhoud.' }] },
      ],
    }, { sectieIds: ['a', 'b', 'c'] });
    expect(Object.keys(r.secties).sort()).toEqual(['b', 'c']);
    expect(r.secties.b.blocks).toHaveLength(2);
    expect(r.leeg).toEqual(['a']);
  });

  it('herkent een id met andere hoofdletters of spaties errond', () => {
    const r = sanitizeHoofdstukInhoud({
      secties: [
        { id: ' S-ABC ', blocks: [{ type: 'text', markdown: '1' }] },
        { id: 's-def', blocks: [{ type: 'text', markdown: '2' }] },
      ],
    }, { sectieIds: ['s-abc', 'S-Def', 's-ghi'] });
    expect(Object.keys(r.secties).sort()).toEqual(['S-Def', 's-abc']);
    expect(r.leeg).toEqual(['s-ghi']);
  });

  it('schreef de AI niets, dan zegt de melding dat voor het hele hoofdstuk', async () => {
    const { proef, stand, ids } = metCursus(() => '{"secties":[]}');
    const r = await bouwHoofdstuk(proef.omg, stand, ids[1], signaal());
    expect(r.klaar).toBe(false);
    expect(r.fout).toBe('0 van 4 secties kregen inhoud. De AI schreef niets voor dit hoofdstuk.');
  });
});

describe('herstelronde na de review van CB-2', () => {
  it('de echte omgeving meldt of de bouwstand bewaard raakte, ook als de opslag vol is', () => {
    const uitslagen: boolean[] = [];
    const omg = maakBouwOmgeving((gelukt) => uitslagen.push(gelukt));
    const stand = nieuweBouwStand('c1', vraagMet(), maakKader(), 1000);
    omg.bewaarStand?.(stand);
    expect(uitslagen).toEqual([true]);
    expect(leesBouwStand('c1')?.cursusId).toBe('c1');
    opslag.vol = true;
    omg.bewaarStand?.({ ...stand, begonnen: 2000 });
    expect(uitslagen).toEqual([true, false]);
    // Wat er al stond, blijft staan.
    expect(leesBouwStand('c1')?.begonnen).toBe(1000);
  });

  it('zonder terugmelding werkt de echte omgeving zoals voorheen', () => {
    const omg = maakBouwOmgeving();
    opslag.vol = true;
    expect(() => omg.bewaarStand?.(nieuweBouwStand('c2', vraagMet(), maakKader(), 1000))).not.toThrow();
  });

  it('de melding over weggelaten doelcodes klopt in enkelvoud en meervoud', () => {
    const een = sanitizeKader({ chapters: [{ title: 'H', sections: [{ title: 'S', goalCodes: ['NW 1.1', 'XX 9.9'] }] }] },
      { toegelatenCodes: ['NW 1.1'], aantalAlineas: 0 });
    expect(een.waarschuwingen).toContain('1 doelcode van de AI stond niet in je leerplan en is weggelaten.');
    const twee = sanitizeKader({ chapters: [{ title: 'H', sections: [{ title: 'S', goalCodes: ['NW 1.1', 'XX 9.9', 'YY 8.8'] }] }] },
      { toegelatenCodes: ['NW 1.1'], aantalAlineas: 0 });
    expect(twee.waarschuwingen).toContain('2 doelcodes van de AI stonden niet in je leerplan en zijn weggelaten.');
  });
});
