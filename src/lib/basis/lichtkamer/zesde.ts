// Lichtkamer, lichtlabo (einde 6de leerjaar): de zuivere lichtlogica van de twee oefeningen van het 6de (LM-1).
//
// Zuivere code: geen three.js, geen DOM, geen klok. De kijkdoos (LM-3) en de lesmachine (LM-4) rekenen hiermee;
// de gegevens en de zinnen komen uit het prototype (tools/prototypes/lichtkamer/lichtkamer.html, hierna lk.html)
// en worden door zesde.test.ts nagerekend: letterlijk en in `node:vm` met de functies van het prototype zelf.

// ─── De doelkaart (lk.html r. 318-322) ───────────────────────────────────────

/** De doelen van het 6de in de volgorde van de doelkaart, met de zin in kindertaal en wat je ziet. */
export const DOELKAART_6: readonly { id: '92833' | '92836' | '92849'; code: string; kind: string; zie: string }[] = [
  {
    id: '92833',
    code: '3.5.4',
    kind: 'Ik weet welke stoffen licht doorlaten, reflecteren (terugkaatsen) of absorberen (opslorpen).',
    zie: 'Het kind test stoffen in de lichtstraal en sorteert ze juist.',
  },
  {
    id: '92836',
    code: '3.5.7',
    kind: 'Ik onderzoek licht stap voor stap: verkennen, opzetten, uitvoeren, concluderen, presenteren.',
    zie: 'Het kind doorloopt de vijf fasen bij de vraag welk gordijn het meeste licht tegenhoudt.',
  },
  {
    id: '92849',
    code: '3.6.4',
    kind: 'Ik verander maar één ding en ik herhaal mijn proef.',
    zie: 'Het kind houdt de afstand en de zaklamp gelijk en herhaalt de meting.',
  },
];

// ─── Stoffen in de lichtstraal (lk.html r. 722-775) ──────────────────────────

export type StofId = 'glas' | 'calque' | 'wit' | 'zwart' | 'alu' | 'spiegel';
export type Gedrag = 'doorlaten' | 'terugkaatsen' | 'opslorpen';

/**
 * De zes stoffen. `T` is het deel licht dat erdoor gaat, `R` het deel dat terugkaatst; de rest wordt geabsorbeerd.
 * `wijd`: het licht waaiert uit (kartons, folie en calqueerpapier verstrooien); `kleur` en `opac` zijn voor de kijkdoos.
 */
export const STOFFEN: readonly { id: StofId; naam: string; T: number; R: number; wijd: boolean; kleur: number; opac: number; metaal?: true }[] = [
  { id: 'glas', naam: 'glas', T: 0.9, R: 0.1, wijd: false, kleur: 0xbfe6ff, opac: 0.25 },
  { id: 'calque', naam: 'calqueerpapier', T: 0.5, R: 0.4, wijd: true, kleur: 0xf5f5ef, opac: 0.7 },
  { id: 'wit', naam: 'wit karton', T: 0, R: 0.8, wijd: true, kleur: 0xffffff, opac: 1 },
  { id: 'zwart', naam: 'zwart karton', T: 0, R: 0.1, wijd: true, kleur: 0x1a1a1a, opac: 1 },
  { id: 'alu', naam: 'aluminiumfolie', T: 0, R: 0.8, wijd: true, kleur: 0xd9dde3, opac: 1, metaal: true },
  { id: 'spiegel', naam: 'spiegel', T: 0, R: 0.9, wijd: false, kleur: 0xffffff, opac: 1, metaal: true },
];

/** Het vakwoord naast de kindertaal, zoals het in de keuzelijsten van de sortering staat. */
export const GEDRAG: Readonly<Record<Gedrag, string>> = {
  doorlaten: 'doorlaten (laat licht door)',
  terugkaatsen: 'reflecteren (kaatst licht terug)',
  opslorpen: 'absorberen (slorpt licht op)',
};

/** Wat elke stof vooral doet: het juiste antwoord bij het sorteren, en bij de klasvraag. */
export const JUIST6: Readonly<Record<StofId, Gedrag>> = {
  glas: 'doorlaten',
  calque: 'doorlaten',
  wit: 'terugkaatsen',
  zwart: 'opslorpen',
  alu: 'terugkaatsen',
  spiegel: 'terugkaatsen',
};

/** Van de 10 lichtbolletjes: hoeveel kaatsen terug (meter B), gaan erdoor (meter A) en blijven in de stof. */
export type Verdeling = { terug: number; door: number; blijft: number };

export function bolletjes(s: { T: number; R: number }): Verdeling {
  return { terug: Math.round(s.R * 10), door: Math.round(s.T * 10), blijft: 10 - Math.round(s.R * 10) - Math.round(s.T * 10) };
}

/** Een deel licht in woorden, voor wie de meters niet ziet. */
export function niveau(v: number): 'veel' | 'wat' | 'een beetje' | 'bijna geen' {
  return v > 0.6 ? 'veel' : v > 0.25 ? 'wat' : v > 0.05 ? 'een beetje' : 'bijna geen';
}

/** Waar de meeste bolletjes zitten. Bij gelijke waarden de eerste in de volgorde terug, door, blijft (zoals `sort` in V8 in het prototype). */
export function grootste(v: Verdeling): keyof Verdeling {
  let k: keyof Verdeling = 'terug';
  if (v.door > v[k]) k = 'door';
  if (v.blijft > v[k]) k = 'blijft';
  return k;
}

/** De zin voor wie het beeld niet ziet. Zolang er niet gemeten is, blijft de zaklamp uit en verraadt de zin niets. */
export function beschrijfStof(stof: StofId, gemeten: boolean): string {
  const s = STOFFEN.find((x) => x.id === stof);
  if (!s) throw new RangeError(`Stof '${stof}' bestaat niet.`);
  return gemeten
    ? `In de lichtstraal staat ${s.naam}. Achter de stof komt ${niveau(s.T)} licht. Opzij komt ${niveau(s.R)} licht. Geabsorbeerd (opgeslorpt): ${niveau(Math.max(0, 1 - s.T - s.R))} licht.`
    : `In de houder staat ${s.naam}. De zaklamp is nog uit. Verdeel eerst je 10 lichtbolletjes en druk dan op Meet.`;
}

// ─── Onderzoek: welk gordijn houdt het meeste licht tegen? (lk.html r. 799-848) ──

export type GordijnId = 'vitrage' | 'katoen' | 'verduister';
export type LampSterkte = 'sterk' | 'zwak';

/** De drie gordijnstalen: `T` is het deel licht dat erdoor gaat; `kleur` en `op` (dekking) zijn voor de kijkdoos. */
export const GORDIJNEN: Readonly<Record<GordijnId, { naam: string; T: number; kleur: number; op: number }>> = {
  vitrage: { naam: 'vitrage', T: 0.7, kleur: 0xf3f0e6, op: 0.45 },
  katoen: { naam: 'katoen', T: 0.32, kleur: 0x7fa7d9, op: 0.85 },
  verduister: { naam: 'verduisteringsstof', T: 0.02, kleur: 0x2f3447, op: 1 },
};

/** Wat lichtmeter M aanwijst: 100 x doorlating x sterkte van de zaklamp x (30 / afstand)^2, afgerond. De proef staat op 30 cm met de sterke lamp. */
export function gordijnMeting(g: GordijnId, afstandCm = 30, lamp: LampSterkte = 'sterk'): number {
  const sterk = lamp === 'sterk' ? 1 : 0.5;
  const af = 30 / afstandCm;
  return Math.round(100 * GORDIJNEN[g].T * sterk * af * af);
}

export function beschrijfGordijn(g: GordijnId, afstandCm = 30, lamp: LampSterkte = 'sterk'): string {
  return `Gordijn: ${GORDIJNEN[g].naam}. Zaklamp ${lamp}, op ${afstandCm} cm. De lichtmeter achter het gordijn wijst ${gordijnMeting(g, afstandCm, lamp)} aan.`;
}

// ─── De types van de nieuwe scènes (LM-3 voegt ze toe aan SceneToestand) ─────

export type StoffenScene = { scene: 'stoffen'; stof: StofId; gemeten: boolean };
export type GordijnScene = { scene: 'gordijn'; gordijn: GordijnId };
