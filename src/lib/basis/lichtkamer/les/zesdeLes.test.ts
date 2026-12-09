// De lesmachine van het lichtlabo (LM-4): elke oefening van begin tot eind gespeeld met alleen acties, en elke zin
// teruggevonden in het prototype (tools/prototypes/lichtkamer/lichtkamer.html, hierna lk.html).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { controleerMoment, lichtkamerMoment } from '../../bewijs/lichtkamerManifest';
import { GEDRAG, GORDIJNEN, JUIST6, STOFFEN, beschrijfGordijn, beschrijfStof, bolletjes, gordijnMeting, grootste, type Gedrag, type GordijnId, type StofId, type Verdeling } from '../zesde';
import {
  METINGEN_PER_GORDIJN,
  PLAN_GELIJK,
  PLAN_VERANDER,
  beginGordijn,
  beginStoffen,
  gordijnBeschrijving,
  gordijnBewijzen,
  gordijnKlaar,
  gordijnReducer,
  gordijnScene,
  isGemeten,
  klasvraagStoffen,
  metersVan,
  metingenVan,
  nogTeVerdelen,
  stoffenBeschrijving,
  stoffenBewijzen,
  stoffenReducer,
  stoffenScene,
  type GordijnActie,
  type GordijnToestand,
  type StoffenActie,
  type StoffenToestand,
} from './zesdeLes';
import { VERDEEL_RIJEN } from './tekstenMomenten';

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

function sjabloon(snippet: string, waarden: Record<string, string>): string {
  expect(HTML.includes(snippet), snippet).toBe(true);
  return snippet.replace(/\$\{([^}]+)\}/g, (_, k: string) => waarden[k] ?? `\${${k}}`);
}
const staat = (tekst: string): void => expect(HTML.includes(`'${tekst}'`) || HTML.includes(`\`${tekst}\``), tekst).toBe(true);

const manifest = lichtkamerMoment('einde-6de')!;
const bewijsIdsVan = (oefening: string): string[] => [...manifest.oefeningen.find((o) => o.id === oefening)!.bewijzen];
const GESPEELD: object[] = [];
const speel = <T, A extends object>(red: (t: T, a: A) => T, begin: T, acties: A[]): T => {
  GESPEELD.push(...acties);
  return acties.reduce(red, begin);
};

const STOF_IDS = STOFFEN.map((s) => s.id);
const RIJEN = VERDEEL_RIJEN.map((r) => r.sleutel);

/** De acties die de verdeling van een stof op `v` zetten (met meer en minder, vanaf wat er nu staat). */
function verdeel(t: StoffenToestand, v: Verdeling): StoffenActie[] {
  const acties: StoffenActie[] = [];
  let nu = { ...t.verdeling };
  for (const k of RIJEN) while (nu[k] > v[k]) { acties.push({ type: 'minder', rij: k }); nu = { ...nu, [k]: nu[k] - 1 }; }
  for (const k of RIJEN) while (nu[k] < v[k]) { acties.push({ type: 'meer', rij: k }); nu = { ...nu, [k]: nu[k] + 1 }; }
  return acties;
}
/** Alle 10 bolletjes in één bakje. */
const alleenIn = (k: keyof Verdeling): Verdeling => ({ terug: 0, door: 0, blijft: 0, [k]: 10 });
const juisteSleutel = (stof: StofId): keyof Verdeling => grootste(bolletjes(STOFFEN.find((s) => s.id === stof)!));
const andereSleutel = (stof: StofId): keyof Verdeling => (RIJEN.find((k) => k !== juisteSleutel(stof)) as keyof Verdeling);
/** Kies de stof, verdeel alle bolletjes in het juiste (of het verkeerde) bakje en meet. */
function voorspel(t: StoffenToestand, stof: StofId, goed: boolean): StoffenToestand {
  const k = goed ? juisteSleutel(stof) : andereSleutel(stof);
  const kies = speel(stoffenReducer, t, [{ type: 'kies', stof }]);
  return speel(stoffenReducer, kies, [...verdeel(kies, alleenIn(k)), { type: 'meet' }]);
}

const manifestKlopt = (): void => {
  it('het manifest van het moment is in orde (controleerMoment geeft een lege lijst)', () => {
    expect(controleerMoment(manifest)).toEqual([]);
  });
};

// ─── Stoffen in de lichtstraal ───────────────────────────────────────────────

describe("'Stoffen in de lichtstraal' (lesmachine)", () => {
  manifestKlopt();

  it('begint met glas, een lege verdeling, een zaklamp die uit is, zonder bewijs', () => {
    const t = beginStoffen();
    expect(t.stof).toBe('glas');
    expect(t.verdeling).toEqual({ terug: 0, door: 0, blijft: 0 });
    expect(nogTeVerdelen(t)).toBe(10);
    expect(isGemeten(t)).toBe(false);
    expect(metersVan(t)).toBeNull();
    expect(stoffenScene(t)).toEqual({ scene: 'stoffen', stof: 'glas', gemeten: false });
    expect(stoffenBeschrijving(t)).toBe(beschrijfStof('glas', false));
    expect(stoffenBeschrijving(t)).toBe('In de houder staat glas. De zaklamp is nog uit. Verdeel eerst je 10 lichtbolletjes en druk dan op Meet.');
    expect(stoffenBewijzen(t)).toEqual([]);
  });

  it('meer en minder: nooit meer dan 10 in totaal en nooit onder 0, met een zin voor de schermlezer', () => {
    let t = beginStoffen();
    expect(stoffenReducer(t, { type: 'minder', rij: 'door' })).toBe(t);
    t = speel(stoffenReducer, t, [{ type: 'meer', rij: 'door' }]);
    expect(t.verdeling.door).toBe(1);
    expect(t.melding).toBe('Doorlaten (gaat erdoor): 1. Nog te verdelen: 9.');
    t = speel(stoffenReducer, t, [{ type: 'meer', rij: 'terug' }]);
    expect(t.melding).toBe('Reflecteren (kaatst terug): 1. Nog te verdelen: 8.');
    t = speel(stoffenReducer, t, verdeel(t, { terug: 5, door: 5, blijft: 0 }));
    expect(nogTeVerdelen(t)).toBe(0);
    expect(stoffenReducer(t, { type: 'meer', rij: 'blijft' })).toBe(t);
    t = speel(stoffenReducer, t, [{ type: 'minder', rij: 'door' }]);
    expect(t.melding).toBe('Doorlaten (gaat erdoor): 4. Nog te verdelen: 1.');
    expect(stoffenReducer(t, { type: 'meer', rij: 'x' as 'door' })).toBe(t);
  });

  it('meten kan pas met precies 10 bolletjes: eerder een waarschuwing, en de zaklamp blijft uit', () => {
    let t = speel(stoffenReducer, beginStoffen(), [{ type: 'meer', rij: 'door' }, { type: 'meer', rij: 'door' }, { type: 'meet' }]);
    expect(t.terugkoppeling).toEqual({ soort: 'warn', titel: 'Verdeel eerst alle 10 lichtbolletjes.', uitleg: 'Nog te verdelen: 8. Pas daarna gaat de zaklamp aan.' });
    expect(isGemeten(t)).toBe(false);
    expect(t.voorspeld).toEqual({});
    expect(stoffenScene(t).gemeten).toBe(false);
    t = speel(stoffenReducer, beginStoffen(), [{ type: 'meet' }]);
    expect(t.terugkoppeling?.uitleg).toBe('Nog te verdelen: 10. Pas daarna gaat de zaklamp aan.');
  });

  it('een juiste voorspelling: de zaklamp gaat aan, de meters tonen de bolletjes en de terugkoppeling is groen', () => {
    const t = voorspel(beginStoffen(), 'glas', true);
    expect(isGemeten(t)).toBe(true);
    expect(metersVan(t)).toEqual({ terug: 1, door: 9, blijft: 0 });
    expect(stoffenScene(t)).toEqual({ scene: 'stoffen', stof: 'glas', gemeten: true });
    expect(stoffenBeschrijving(t)).toBe('In de lichtstraal staat glas. Achter de stof komt veel licht. Opzij komt een beetje licht. Geabsorbeerd (opgeslorpt): bijna geen licht.');
    expect(t.terugkoppeling).toEqual({
      soort: 'ok',
      titel: 'Je voorspelling klopte grotendeels.',
      uitleg: 'Kijk of er nog bolletjes in een ander bakje zitten: een stof doet vaak meer dan één ding.',
    });
    expect(t.voorspeld).toEqual({ glas: true });
  });

  it('een foute voorspelling: oranje, met waar het meeste licht naartoe gaat', () => {
    const t = voorspel(beginStoffen(), 'zwart', false);
    expect(t.terugkoppeling).toEqual({ soort: 'warn', titel: 'Kijk naar de meters.', uitleg: 'Bij zwart karton gaat het meeste licht naar "absorberen (in de stof)".' });
    expect(t.voorspeld).toEqual({ zwart: false });
    for (const [stof, tekst] of [['glas', 'doorlaten'], ['wit', 'reflecteren (terugkaatsen)']] as const) {
      expect(voorspel(beginStoffen(), stof, false).terugkoppeling?.uitleg).toBe(`Bij ${STOFFEN.find((s) => s.id === stof)!.naam} gaat het meeste licht naar "${tekst}".`);
    }
  });

  it("'6-voorspel': één keer, zodra er vier stoffen voorspeld zijn; drie van de vier goed is juist", () => {
    let t = beginStoffen();
    t = voorspel(t, 'glas', true);
    t = voorspel(t, 'wit', true);
    t = voorspel(t, 'zwart', false);
    expect(stoffenBewijzen(t).map((b) => b.id)).not.toContain('6-voorspel');
    t = voorspel(t, 'alu', true);
    expect(stoffenBewijzen(t)).toEqual([{ id: '6-voorspel', juist: true, fout: null }]);
    // daarna verandert het niet meer, ook niet met een vijfde en zesde stof of een nieuwe voorspelling
    t = voorspel(t, 'calque', false);
    t = voorspel(t, 'spiegel', false);
    t = voorspel(t, 'zwart', true);
    expect(stoffenBewijzen(t)).toEqual([{ id: '6-voorspel', juist: true, fout: null }]);
  });

  it("'6-voorspel' is fout bij twee van de vier goed, en de eerste voorspelling per stof telt", () => {
    let t = beginStoffen();
    t = voorspel(t, 'glas', false);
    t = voorspel(t, 'glas', true); // telt niet: de eerste voorspelling van glas was fout
    t = voorspel(t, 'wit', true);
    t = voorspel(t, 'zwart', false);
    expect(Object.keys(t.voorspeld)).toHaveLength(3);
    expect(stoffenBewijzen(t)).toEqual([]);
    t = voorspel(t, 'alu', true);
    expect(stoffenBewijzen(t)).toEqual([{ id: '6-voorspel', juist: false, fout: null }]);
  });

  it('toon: de uitkomst zonder voorspelling (klasvraag en spatie); het telt niet als voorspelling', () => {
    let t = speel(stoffenReducer, beginStoffen(), [{ type: 'kies', stof: 'alu' }, { type: 'toon' }]);
    expect(isGemeten(t)).toBe(true);
    expect(t.voorspeld).toEqual({});
    expect(stoffenScene(t)).toEqual({ scene: 'stoffen', stof: 'alu', gemeten: true });
    const dubbel = speel(stoffenReducer, t, [{ type: 'toon' }]);
    expect(dubbel).toBe(t);
    // een andere stof is nog niet gemeten
    t = speel(stoffenReducer, t, [{ type: 'kies', stof: 'zwart' }]);
    expect(isGemeten(t)).toBe(false);
    t = speel(stoffenReducer, t, [{ type: 'kies', stof: 'alu' }]);
    expect(isGemeten(t)).toBe(true);
  });

  it('een andere stof kiezen begint met een lege verdeling; een onbekende stof doet niets', () => {
    let t = speel(stoffenReducer, beginStoffen(), [{ type: 'meer', rij: 'door' }]);
    t = speel(stoffenReducer, t, [{ type: 'kies', stof: 'wit' }]);
    expect(t.stof).toBe('wit');
    expect(t.verdeling).toEqual({ terug: 0, door: 0, blijft: 0 });
    expect(stoffenReducer(t, { type: 'kies', stof: 'hout' as StofId })).toBe(t);
  });

  it('sorteren en nakijken: alles juist geeft het bewijs juist', () => {
    let t = beginStoffen();
    t = speel(stoffenReducer, t, STOF_IDS.map((stof) => ({ type: 'sorteer', stof, gedrag: JUIST6[stof] }) as StoffenActie));
    t = speel(stoffenReducer, t, [{ type: 'nakijken' }]);
    expect(t.terugkoppeling).toEqual({
      soort: 'ok',
      titel: 'Alles juist gesorteerd.',
      uitleg: 'Calqueerpapier laat een deel door en reflecteert (kaatst) een deel terug: het laat het licht verstrooid door.',
    });
    expect(stoffenBewijzen(t)).toEqual([{ id: '6-stoffen', juist: true, fout: null }]);
  });

  it("alu of spiegel als 'absorberen' sorteren is 'verwart reflecteren met absorberen'; elke andere fout 'sorteert een stof verkeerd'", () => {
    const juist = STOF_IDS.map((stof) => ({ type: 'sorteer', stof, gedrag: JUIST6[stof] }) as StoffenActie);
    const verwar = speel(stoffenReducer, beginStoffen(), [...juist, { type: 'sorteer', stof: 'alu', gedrag: 'opslorpen' }, { type: 'nakijken' }]);
    expect(verwar.terugkoppeling).toEqual({ soort: 'warn', titel: 'Kijk aluminiumfolie nog eens na.', uitleg: 'Glanzende stoffen absorberen (slorpen) weinig licht: kijk naar lichtmeter B opzij.' });
    expect(stoffenBewijzen(verwar)).toEqual([{ id: '6-stoffen', juist: false, fout: 'verwart reflecteren met absorberen' }]);
    const gewoon = speel(stoffenReducer, beginStoffen(), [...juist, { type: 'sorteer', stof: 'glas', gedrag: 'opslorpen' }, { type: 'nakijken' }]);
    expect(gewoon.terugkoppeling).toEqual({ soort: 'warn', titel: 'Kijk glas nog eens na.', uitleg: 'Zet de stof in de lichtstraal en vergelijk meter A en meter B.' });
    expect(stoffenBewijzen(gewoon)).toEqual([{ id: '6-stoffen', juist: false, fout: 'sorteert een stof verkeerd' }]);
    // niets gesorteerd: de eerste stof is fout
    const leeg = speel(stoffenReducer, beginStoffen(), [{ type: 'nakijken' }]);
    expect(leeg.terugkoppeling?.titel).toBe('Kijk glas nog eens na.');
    expect(stoffenBewijzen(leeg)[0]).toEqual({ id: '6-stoffen', juist: false, fout: 'sorteert een stof verkeerd' });
  });

  it("bij nakijken telt het laatste: eerst fout, dan juist, en nog eens nakijken verandert niets", () => {
    const juist = STOF_IDS.map((stof) => ({ type: 'sorteer', stof, gedrag: JUIST6[stof] }) as StoffenActie);
    let t = speel(stoffenReducer, beginStoffen(), [{ type: 'nakijken' }]);
    expect(stoffenBewijzen(t)[0]!.juist).toBe(false);
    t = speel(stoffenReducer, t, [...juist, { type: 'nakijken' }, { type: 'nakijken' }]);
    expect(stoffenBewijzen(t)).toEqual([{ id: '6-stoffen', juist: true, fout: null }]);
  });

  it('een keuze in de tabel kan weer op "kies" (geen keuze) en een ongeldige keuze doet niets', () => {
    let t = speel(stoffenReducer, beginStoffen(), [{ type: 'sorteer', stof: 'wit', gedrag: 'terugkaatsen' }]);
    expect(t.sortering).toEqual({ wit: 'terugkaatsen' });
    expect(stoffenReducer(t, { type: 'sorteer', stof: 'wit', gedrag: 'terugkaatsen' })).toBe(t);
    t = speel(stoffenReducer, t, [{ type: 'sorteer', stof: 'wit', gedrag: null }]);
    expect(t.sortering).toEqual({});
    expect(stoffenReducer(t, { type: 'sorteer', stof: 'wit', gedrag: 'stuiteren' as Gedrag })).toBe(t);
    expect(stoffenReducer(t, { type: 'sorteer', stof: 'hout' as StofId, gedrag: 'doorlaten' })).toBe(t);
    expect(stoffenReducer(t, { type: 'nee' } as unknown as StoffenActie)).toBe(t);
  });

  it('de klasvraag: de stof in de houder, de keuzes 1, 2 en 3 en het juiste antwoord per stof', () => {
    for (const s of STOF_IDS) {
      const k = klasvraagStoffen(s);
      expect(k.tekst).toBe('Wat doet deze stof vooral met het licht?');
      expect(k.opties).toEqual(['Doorlaten', 'Reflecteren (terugkaatsen)', 'Absorberen (opslorpen)']);
      expect(k.keuzes).toEqual(['1', '2', '3']);
      expect(k.uitleg).toBe('Iedereen kiest eerst: 1, 2 of 3. Tik dan aan wat de klas het meest koos.');
      expect(k.metVolgende).toBe(false);
      expect(k.juist).toBe(Object.keys(GEDRAG).indexOf(JUIST6[s]));
      expect(k.juist).toBe(['doorlaten', 'terugkaatsen', 'opslorpen'].indexOf(JUIST6[s]));
    }
    expect(klasvraagStoffen('glas').juist).toBe(0);
    expect(klasvraagStoffen('zwart').juist).toBe(2);
    expect(klasvraagStoffen('spiegel').juist).toBe(1);
  });

  it('elke bewijs-id die de machine meldt, staat bij deze oefening in het manifest', () => {
    let t = beginStoffen();
    for (const s of ['glas', 'wit', 'zwart', 'alu'] as const) t = voorspel(t, s, true);
    t = speel(stoffenReducer, t, [{ type: 'nakijken' }]);
    expect(stoffenBewijzen(t).map((b) => b.id).sort()).toEqual(['6-stoffen', '6-voorspel']);
    for (const b of stoffenBewijzen(t)) expect(bewijsIdsVan('stoffen-in-de-lichtstraal')).toContain(b.id);
  });

  it('de zinnen staan letterlijk in lk.html', () => {
    for (const z of ['Verdeel eerst alle 10 lichtbolletjes.', 'Je voorspelling klopte grotendeels.', 'Kijk naar de meters.', 'Kijk of er nog bolletjes in een ander bakje zitten: een stof doet vaak meer dan één ding.', 'Alles juist gesorteerd.', 'Calqueerpapier laat een deel door en reflecteert (kaatst) een deel terug: het laat het licht verstrooid door.', 'Glanzende stoffen absorberen (slorpen) weinig licht: kijk naar lichtmeter B opzij.', 'Zet de stof in de lichtstraal en vergelijk meter A en meter B.', 'verwart reflecteren met absorberen', 'sorteert een stof verkeerd', 'Wat doet deze stof vooral met het licht?', 'Doorlaten', 'Reflecteren (terugkaatsen)', 'Absorberen (opslorpen)']) staat(z);
    expect(sjabloon('`Nog te verdelen: ${10-som}. Pas daarna gaat de zaklamp aan.`', { '10-som': '8' })).toBe('`Nog te verdelen: 8. Pas daarna gaat de zaklamp aan.`');
    expect(sjabloon('`Bij ${st.stof.naam} gaat het meeste licht naar', { 'st.stof.naam': 'x' })).toBeTruthy();
    expect(HTML.includes("{terug:'reflecteren (terugkaatsen)',door:'doorlaten',blijft:'absorberen (in de stof)'}")).toBe(true);
    expect(sjabloon('`Kijk ${f.naam} nog eens na.`', { 'f.naam': 'glas' })).toBe('`Kijk glas nog eens na.`');
    expect(sjabloon('`${cap(rij[1])}: ${v[gewijzigd]}. Nog te verdelen: ${10-som}.`', { 'cap(rij[1])': 'A', 'v[gewijzigd]': '1', '10-som': '9' })).toBe('`A: 1. Nog te verdelen: 9.`');
    expect(HTML.includes("['doorlaten','terugkaatsen','opslorpen'].indexOf(JUIST6[st.stof.id])")).toBe(true);
    expect(HTML.includes('goed>=3')).toBe(true);
    expect(HTML.includes('if(n>=4)')).toBe(true);
    expect(beschrijfStof('zwart', true)).toBe('In de lichtstraal staat zwart karton. Achter de stof komt bijna geen licht. Opzij komt een beetje licht. Geabsorbeerd (opgeslorpt): veel licht.');
    expect(sjabloon('`In de lichtstraal staat ${s.naam}. Achter de stof komt ${niveau(s.T)} licht. Opzij komt ${niveau(s.R)} licht. Geabsorbeerd (opgeslorpt): ${niveau(Math.max(0,1-s.T-s.R))} licht.`', { 's.naam': 'zwart karton', 'niveau(s.T)': 'bijna geen', 'niveau(s.R)': 'een beetje', 'niveau(Math.max(0,1-s.T-s.R))': 'veel' })).toBe('`' + beschrijfStof('zwart', true) + '`');
  });
});

// ─── Onderzoek: welk gordijn houdt het meeste licht tegen? ───────────────────

describe("'Onderzoek: welk gordijn houdt het meeste licht tegen?' (lesmachine)", () => {
  manifestKlopt();
  const IDS = Object.keys(GORDIJNEN) as GordijnId[];

  /** Plan: verander de stof, hou de afstand en de lamp gelijk, kijk na. */
  const goedPlan: GordijnActie[] = [{ type: 'verander', keuze: 'stof' }, { type: 'gelijk', keuze: 'afstand', aan: true }, { type: 'gelijk', keuze: 'lamp', aan: true }, { type: 'nakijkenPlan' }];
  const meetAlles: GordijnActie[] = IDS.flatMap((gordijn) => [{ type: 'meet', gordijn } as GordijnActie, { type: 'meet', gordijn } as GordijnActie]);

  it('begint bij Verkennen: de proef staat op 30 cm met de sterke lamp, zonder bewijs', () => {
    const t = beginGordijn();
    expect(t).toMatchObject({ fase: 0, verander: null, gordijn: 'vitrage', afstandCm: 30, lamp: 'sterk', metingen: [], terugkoppeling: null, bewijzen: {} });
    expect(gordijnScene(t)).toEqual({ scene: 'gordijn', gordijn: 'vitrage' });
    expect(gordijnBeschrijving(t)).toBe(beschrijfGordijn('vitrage', 30, 'sterk'));
    expect(gordijnBeschrijving(t)).toBe('Gordijn: vitrage. Zaklamp sterk, op 30 cm. De lichtmeter achter het gordijn wijst 70 aan.');
    expect(gordijnBewijzen(t)).toEqual([]);
    expect(gordijnKlaar(t)).toBe(false);
  });

  it('de vijf fasen van begin tot eind: verkennen, opzetten, uitvoeren, concluderen, presenteren', () => {
    let t = beginGordijn();
    t = speel(gordijnReducer, t, [{ type: 'verder' }]);
    expect(t.fase).toBe(1);
    t = speel(gordijnReducer, t, goedPlan);
    expect(t.fase).toBe(2);
    expect(t.terugkoppeling).toEqual({ soort: 'ok', titel: 'Een eerlijk onderzoek.', uitleg: 'Je verandert alleen de stof. De afstand en de zaklamp blijven gelijk.' });
    expect(gordijnBewijzen(t)).toEqual([{ id: '6-plan', juist: true, fout: null }]);
    // verder kan pas na twee metingen per gordijn
    expect(gordijnReducer(t, { type: 'verder' })).toBe(t);
    t = speel(gordijnReducer, t, meetAlles);
    expect(t.metingen).toHaveLength(6);
    expect(gordijnKlaar(t)).toBe(true);
    expect(metingenVan(t, 'katoen').map((m) => m.v)).toEqual([32, 32]);
    expect(t.metingen.map((m) => m.v)).toEqual([70, 70, 32, 32, 2, 2]);
    expect(gordijnScene(t)).toEqual({ scene: 'gordijn', gordijn: 'verduister' });
    t = speel(gordijnReducer, t, [{ type: 'verder' }]);
    expect(t.fase).toBe(3);
    expect(gordijnBewijzen(t).map((b) => b.id).sort()).toEqual(['6-herhaal', '6-plan']);
    // een verkeerd gordijn: nog niet, en het bewijs van de cyclus komt er niet
    t = speel(gordijnReducer, t, [{ type: 'kiesConclusie', gordijn: 'vitrage' }]);
    expect(t.fase).toBe(3);
    expect(t.terugkoppeling).toEqual({ soort: 'warn', titel: 'Kijk naar je metingen.', uitleg: 'Het beste gordijn laat het minst licht door: welke meting is het laagst?' });
    expect(gordijnBewijzen(t).map((b) => b.id)).not.toContain('6-cyclus');
    t = speel(gordijnReducer, t, [{ type: 'kiesConclusie', gordijn: 'verduister' }]);
    expect(t.fase).toBe(4);
    expect(t.terugkoppeling).toEqual({ soort: 'ok', titel: 'Juist besloten.', uitleg: 'Bij verduisteringsstof meet je bijna geen licht meer.' });
    expect(gordijnBewijzen(t)).toEqual([
      { id: '6-plan', juist: true, fout: null },
      { id: '6-herhaal', juist: true, fout: null },
      { id: '6-cyclus', juist: true, fout: null },
    ]);
    // na het einde doet niets meer iets
    for (const a of [{ type: 'verder' }, { type: 'kiesConclusie', gordijn: 'katoen' }, { type: 'meet', gordijn: 'vitrage' }, { type: 'nakijkenPlan' }, { type: 'verander', keuze: 'afstand' }] as GordijnActie[]) {
      expect(gordijnReducer(t, a), a.type).toBe(t);
    }
  });

  it('het plan: wat verander je moet de stof zijn; zonder dat blijft het bij een waarschuwing zonder bewijs', () => {
    let t = speel(gordijnReducer, beginGordijn(), [{ type: 'verder' }]);
    t = speel(gordijnReducer, t, [{ type: 'nakijkenPlan' }]);
    expect(t.fase).toBe(1);
    expect(t.terugkoppeling).toEqual({ soort: 'warn', titel: 'Wat wil je te weten komen?', uitleg: 'De vraag gaat over de gordijnen. Dan verander je de stof, en niets anders.' });
    expect(gordijnBewijzen(t)).toEqual([]);
    t = speel(gordijnReducer, t, [{ type: 'verander', keuze: 'afstand' }, { type: 'gelijk', keuze: 'afstand', aan: true }, { type: 'gelijk', keuze: 'lamp', aan: true }, { type: 'nakijkenPlan' }]);
    expect(t.terugkoppeling?.titel).toBe('Wat wil je te weten komen?');
    expect(gordijnBewijzen(t)).toEqual([]);
  });

  it('de stof niet gelijk kunnen houden: een waarschuwing zonder bewijs', () => {
    let t = speel(gordijnReducer, beginGordijn(), [{ type: 'verder' }, { type: 'verander', keuze: 'stof' }, { type: 'gelijk', keuze: 'stof', aan: true }, { type: 'gelijk', keuze: 'afstand', aan: true }, { type: 'gelijk', keuze: 'lamp', aan: true }, { type: 'nakijkenPlan' }]);
    expect(t.fase).toBe(1);
    expect(t.terugkoppeling).toEqual({ soort: 'warn', titel: 'Je kan de stof niet gelijk houden.', uitleg: 'De stof is net wat je verandert.' });
    expect(gordijnBewijzen(t)).toEqual([]);
    // het vinkje weer weg: nu mag het
    t = speel(gordijnReducer, t, [{ type: 'gelijk', keuze: 'stof', aan: false }, { type: 'nakijkenPlan' }]);
    expect(t.fase).toBe(2);
  });

  it("de afstand of de lamp niet gelijk houden: '6-plan' fout met 'verandert meer dan één ding'; daarna kan het juist worden (het laatste telt)", () => {
    let t = speel(gordijnReducer, beginGordijn(), [{ type: 'verder' }, { type: 'verander', keuze: 'stof' }, { type: 'gelijk', keuze: 'afstand', aan: true }, { type: 'nakijkenPlan' }]);
    expect(t.fase).toBe(1);
    expect(t.terugkoppeling).toEqual({
      soort: 'warn',
      titel: 'Het is nog geen eerlijk onderzoek.',
      uitleg: 'Als de afstand of de zaklamp verandert, weet je niet of het verschil van de stof komt. Hou ze gelijk.',
    });
    expect(gordijnBewijzen(t)).toEqual([{ id: '6-plan', juist: false, fout: 'verandert meer dan één ding' }]);
    t = speel(gordijnReducer, t, [{ type: 'gelijk', keuze: 'lamp', aan: true }, { type: 'gelijk', keuze: 'meter', aan: true }, { type: 'nakijkenPlan' }]);
    expect(t.fase).toBe(2);
    expect(gordijnBewijzen(t)).toEqual([{ id: '6-plan', juist: true, fout: null }]);
  });

  it('elk gordijn maar twee keer meten; dubbel tikken telt niet dubbel; meten kan alleen in de fase uitvoeren', () => {
    const opzet = speel(gordijnReducer, beginGordijn(), [{ type: 'verder' }]);
    expect(gordijnReducer(opzet, { type: 'meet', gordijn: 'katoen' })).toBe(opzet);
    let t = speel(gordijnReducer, opzet, goedPlan);
    t = speel(gordijnReducer, t, [{ type: 'meet', gordijn: 'katoen' }]);
    expect(t.metingen).toEqual([{ g: 'katoen', v: 32 }]);
    expect(t.gordijn).toBe('katoen');
    t = speel(gordijnReducer, t, [{ type: 'meet', gordijn: 'katoen' }, { type: 'meet', gordijn: 'katoen' }, { type: 'meet', gordijn: 'katoen' }]);
    expect(metingenVan(t, 'katoen')).toHaveLength(METINGEN_PER_GORDIJN);
    expect(gordijnKlaar(t)).toBe(false);
    expect(gordijnReducer(t, { type: 'verder' })).toBe(t);
    expect(gordijnReducer(t, { type: 'meet', gordijn: 'hout' as GordijnId })).toBe(t);
    for (const g of IDS) expect(gordijnMeting(g)).toBe(Math.round(100 * GORDIJNEN[g].T));
  });

  it('de keuzes van het plan: alleen in de fase opzetten, en alleen bestaande keuzes', () => {
    const begin = beginGordijn();
    expect(gordijnReducer(begin, { type: 'verander', keuze: 'stof' })).toBe(begin);
    expect(gordijnReducer(begin, { type: 'gelijk', keuze: 'lamp', aan: true })).toBe(begin);
    expect(gordijnReducer(begin, { type: 'nakijkenPlan' })).toBe(begin);
    expect(gordijnReducer(begin, { type: 'kiesConclusie', gordijn: 'verduister' })).toBe(begin);
    const opzet = speel(gordijnReducer, begin, [{ type: 'verder' }]);
    expect(gordijnReducer(opzet, { type: 'verder' })).toBe(opzet);
    expect(gordijnReducer(opzet, { type: 'verander', keuze: 'meter' as 'stof' })).toBe(opzet);
    expect(gordijnReducer(opzet, { type: 'gelijk', keuze: 'kleur' as 'stof', aan: true })).toBe(opzet);
    expect(gordijnReducer(opzet, { type: 'gelijk', keuze: 'lamp', aan: 'ja' as unknown as boolean })).toBe(opzet);
    expect(gordijnReducer(opzet, { type: 'gelijk', keuze: 'lamp', aan: false })).toBe(opzet);
    expect(gordijnReducer(opzet, { type: 'nee' } as unknown as GordijnActie)).toBe(opzet);
    expect(PLAN_VERANDER).toEqual(['stof', 'afstand', 'lamp']);
    expect(PLAN_GELIJK).toEqual(['stof', 'afstand', 'lamp', 'meter']);
  });

  it('elke bewijs-id die de machine meldt, staat bij deze oefening in het manifest', () => {
    const volledig: GordijnToestand = speel(gordijnReducer, beginGordijn(), [{ type: 'verder' }, ...goedPlan, ...meetAlles, { type: 'verder' }, { type: 'kiesConclusie', gordijn: 'verduister' }]);
    expect(gordijnBewijzen(volledig).map((b) => b.id).sort()).toEqual(['6-cyclus', '6-herhaal', '6-plan']);
    for (const b of gordijnBewijzen(volledig)) expect(bewijsIdsVan('onderzoek-gordijn')).toContain(b.id);
  });

  it('de zinnen staan letterlijk in lk.html', () => {
    for (const z of ['Wat wil je te weten komen?', 'De vraag gaat over de gordijnen. Dan verander je de stof, en niets anders.', 'Je kan de stof niet gelijk houden.', 'De stof is net wat je verandert.', 'Het is nog geen eerlijk onderzoek.', 'Als de afstand of de zaklamp verandert, weet je niet of het verschil van de stof komt. Hou ze gelijk.', 'verandert meer dan één ding', 'Een eerlijk onderzoek.', 'Je verandert alleen de stof. De afstand en de zaklamp blijven gelijk.', 'Juist besloten.', 'Bij verduisteringsstof meet je bijna geen licht meer.', 'Kijk naar je metingen.', 'Het beste gordijn laat het minst licht door: welke meting is het laagst?']) staat(z);
    expect(sjabloon('`Gordijn: ${g.naam}. Zaklamp ${st.lamp}, op ${st.afstand} cm. De lichtmeter achter het gordijn wijst ${v} aan.`', { 'g.naam': 'katoen', 'st.lamp': 'sterk', 'st.afstand': '30', v: '32' })).toBe('`' + beschrijfGordijn('katoen', 30, 'sterk') + '`');
    expect(HTML.includes("const ok = k==='verduister'")).toBe(true);
    expect(HTML.includes('st.metingen.push({g:k, v:st.meet()})')).toBe(true);
    expect(HTML.includes('st.afstand=30; st.lamp=\'sterk\'')).toBe(true);
  });
});

// ─── Samen ───────────────────────────────────────────────────────────────────

describe('de oefeningen van het 6de: nergens tekst typen', () => {
  it('geen enkele gespeelde actie draagt vrije tekst: alleen vaste woorden, id\'s en getallen', () => {
    expect(GESPEELD.length).toBeGreaterThan(80);
    const vast = new Set<string>([
      'kies', 'meer', 'minder', 'meet', 'toon', 'sorteer', 'nakijken', 'verder', 'verander', 'gelijk', 'nakijkenPlan', 'kiesConclusie',
      ...STOF_IDS, ...RIJEN, ...Object.keys(GEDRAG), ...Object.keys(GORDIJNEN), ...PLAN_GELIJK,
    ]);
    for (const a of GESPEELD) {
      for (const [sleutel, waarde] of Object.entries(a)) {
        if (typeof waarde === 'string') expect(vast.has(waarde), `${sleutel}: ${waarde}`).toBe(true);
        else expect(waarde === null || ['number', 'boolean'].includes(typeof waarde), `${sleutel}`).toBe(true);
      }
    }
  });

  it('de oefeningen van het moment zijn precies die van het manifest', () => {
    expect(manifest.oefeningen.map((o) => o.id)).toEqual(['stoffen-in-de-lichtstraal', 'onderzoek-gordijn']);
  });
});

// De toestand is onveranderlijk: een gespeelde reeks laat de begintoestand ongemoeid.
describe('onveranderlijkheid', () => {
  it('een reducer verandert de toestand van vóór de actie niet', () => {
    const a: StoffenToestand = beginStoffen();
    const kopie = JSON.stringify(a);
    stoffenReducer(a, { type: 'meer', rij: 'door' });
    stoffenReducer(a, { type: 'toon' });
    expect(JSON.stringify(a)).toBe(kopie);
    const g = beginGordijn();
    const gk = JSON.stringify(g);
    gordijnReducer(g, { type: 'verder' });
    expect(JSON.stringify(g)).toBe(gk);
  });
});
