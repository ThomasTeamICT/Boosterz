// De presenter en 'Wat ik al kan' per moment (LM-4), en een hele les van kleuter en 6de door de lesmachine tot in
// 'Wat ik al kan'. De bestaande tests van het 4de (presenter.test.ts, watIkKan.test.ts) staan er ongewijzigd naast.
import { describe, expect, it } from 'vitest';
import { STATUS_TEKST } from '../../bewijs/bewijs';
import { lichtkamerMoment, type LichtkamerMomentNaam } from '../../bewijs/lichtkamerManifest';
import { CHECKS_6, CHECKS_K, juisteIndex } from '../checks';
import { DOELKAART_K, SPIEGEL } from '../kleuter';
import { JUIST6, STOFFEN, DOELKAART_6, bolletjes, grootste, type StofId, type Verdeling } from '../zesde';
import {
  LEGE_STAND,
  eersteTeltVoor,
  leesStand,
  maakGeheugenOntvanger,
  serialiseerStand,
  voegBewijsToe,
  type BewijsMelding,
  type BewijsStand,
} from './bewijsOntvanger';
import { maakCheckMachine } from './checkMachine';
import { beginBronnen, beginGrootKlein, beginSpiegel, bronnenBewijzen, bronnenReducer, grootKleinBewijzen, grootKleinReducer, spiegelBewijzen, spiegelReducer, type SpiegelLesToestand } from './kleuterLes';
import { focusSoort, naastOefening, presenterActie, type FocusSoort, type PresenterContext } from './presenter';
import { OEFENING_VOLGORDE_6, OEFENING_VOLGORDE_K, VERDEEL_RIJEN } from './tekstenMomenten';
import { OEFENING_VOLGORDE } from './teksten';
import { STATUS_KINDWOORD, rijVoorlezen, watIkKan } from './watIkKan';
import { beginGordijn, beginStoffen, gordijnBewijzen, gordijnReducer, stoffenBewijzen, stoffenReducer, type StoffenActie } from './zesdeLes';

const SOORTEN: FocusSoort[] = ['geen', 'knop', 'link', 'invoer', 'tab', 'overig'];
const bord = (o: Partial<PresenterContext> = {}): PresenterContext => ({ stand: 'bord', oefening: 'waar-valt-de-schaduw', uitkomstGetoond: false, ...o });

describe('presenter: kanTonen beslist over de spatie als het er staat', () => {
  it('zonder kanTonen geldt de regel van het 4de, ongewijzigd', () => {
    expect(presenterActie(' ', 'geen', bord())).toEqual({ type: 'toon-uitkomst' });
    expect(presenterActie(' ', 'geen', bord({ uitkomstGetoond: true }))).toBeNull();
    expect(presenterActie(' ', 'geen', bord({ oefening: 'drie-kaartjes' }))).toBeNull();
  });

  it('kleuters: kanTonen false, dus spatie doet niets, ook als de uitkomst nog niet getoond is', () => {
    for (const oefening of OEFENING_VOLGORDE_K) {
      for (const f of SOORTEN) expect(presenterActie(' ', f, bord({ oefening, kanTonen: false })), `${oefening} ${f}`).toBeNull();
    }
  });

  it('6de: de stoffen kunnen de uitkomst tonen (spatie meet de stof in de houder), het gordijnonderzoek niet', () => {
    const stoffen = bord({ oefening: 'stoffen-in-de-lichtstraal', kanTonen: true });
    expect(presenterActie(' ', 'geen', stoffen)).toEqual({ type: 'toon-uitkomst' });
    expect(presenterActie(' ', 'overig', stoffen)).toEqual({ type: 'toon-uitkomst' });
    for (const f of ['knop', 'link', 'tab', 'invoer'] as FocusSoort[]) expect(presenterActie(' ', f, stoffen), f).toBeNull();
    expect(presenterActie(' ', 'geen', bord({ oefening: 'onderzoek-gordijn', kanTonen: false }))).toBeNull();
  });

  it('kanTonen wint van de regel van het 4de, in beide richtingen', () => {
    expect(presenterActie(' ', 'geen', bord({ kanTonen: false }))).toBeNull();
    expect(presenterActie(' ', 'geen', bord({ oefening: 'drie-kaartjes', kanTonen: true }))).toEqual({ type: 'toon-uitkomst' });
    expect(presenterActie(' ', 'geen', bord({ oefening: null, kanTonen: true }))).toEqual({ type: 'toon-uitkomst' });
  });

  it('PageDown en PageUp werken op elk moment, en alleen op het bord', () => {
    for (const oefening of [...OEFENING_VOLGORDE_K, ...OEFENING_VOLGORDE_6]) {
      expect(presenterActie('PageDown', 'knop', bord({ oefening, kanTonen: false }))).toEqual({ type: 'volgende-oefening' });
      expect(presenterActie('PageUp', 'knop', bord({ oefening }))).toEqual({ type: 'vorige-oefening' });
      expect(presenterActie('PageDown', 'invoer', bord({ oefening }))).toBeNull();
      for (const stand of ['kind', 'uitproberen'] as const) expect(presenterActie('PageDown', 'geen', bord({ oefening, stand }))).toBeNull();
    }
    expect(focusSoort('button', null, false)).toBe('knop');
  });
});

describe('presenter: de volgorde per moment', () => {
  it('zonder volgorde is het die van het 4de, zoals altijd', () => {
    expect(naastOefening('waar-valt-de-schaduw', 'volgende')).toBe('drie-kaartjes');
    expect(naastOefening(null, 'vorige')).toBe(OEFENING_VOLGORDE[2]);
  });

  it('de kleuters bladeren rond door de drie oefeningen (PageDown en PageUp)', () => {
    const v = OEFENING_VOLGORDE_K;
    expect(naastOefening('wie-maakt-licht', 'volgende', v)).toBe('licht-bij-de-beer');
    expect(naastOefening('licht-bij-de-beer', 'volgende', v)).toBe('grote-en-kleine-schaduw');
    expect(naastOefening('grote-en-kleine-schaduw', 'volgende', v)).toBe('wie-maakt-licht');
    expect(naastOefening('wie-maakt-licht', 'vorige', v)).toBe('grote-en-kleine-schaduw');
    expect(naastOefening(null, 'volgende', v)).toBe('wie-maakt-licht');
    expect(naastOefening(null, 'vorige', v)).toBe('grote-en-kleine-schaduw');
  });

  it('het 6de bladert rond door twee oefeningen', () => {
    const v = OEFENING_VOLGORDE_6;
    expect(naastOefening('stoffen-in-de-lichtstraal', 'volgende', v)).toBe('onderzoek-gordijn');
    expect(naastOefening('onderzoek-gordijn', 'volgende', v)).toBe('stoffen-in-de-lichtstraal');
    expect(naastOefening('stoffen-in-de-lichtstraal', 'vorige', v)).toBe('onderzoek-gordijn');
    expect(naastOefening(null, 'volgende', v)).toBe('stoffen-in-de-lichtstraal');
    expect(naastOefening(null, 'vorige', v)).toBe('onderzoek-gordijn');
  });
});

const j = (juist: boolean) => ({ juist, fout: juist ? null : 'fout' });

describe("'Wat ik al kan' per moment", () => {
  it('kleuters: vier rijen in de volgorde van de doelkaart, met de zin in kindertaal uit DOELKAART_K', () => {
    const rijen = watIkKan(LEGE_STAND, 'einde-kleuter');
    expect(rijen.map((r) => r.id)).toEqual(['92730', '92729', '92734', '92735']);
    expect(rijen.map((r) => r.id)).toEqual(DOELKAART_K.map((d) => d.id));
    expect(rijen.map((r) => r.kind)).toEqual(DOELKAART_K.map((d) => d.kind));
    for (const r of rijen) expect(r).toMatchObject({ status: 'nog-geen-bewijs', woord: 'dat komt nog', vorm: 'leeg' });
  });

  it('6de: drie rijen met de zin in kindertaal uit DOELKAART_6', () => {
    const rijen = watIkKan(LEGE_STAND, 'einde-6de');
    expect(rijen.map((r) => r.id)).toEqual(DOELKAART_6.map((d) => d.id));
    expect(rijen.map((r) => r.kind)).toEqual(DOELKAART_6.map((d) => d.kind));
  });

  it('het 4de verandert niet: zonder moment of met einde-4de dezelfde rijen uit de spiekkaart', () => {
    expect(watIkKan(LEGE_STAND)).toEqual(watIkKan(LEGE_STAND, 'einde-4de'));
    expect(watIkKan(LEGE_STAND).map((r) => r.id)).toEqual(['92767', '92775', '92777']);
    for (const r of watIkKan(LEGE_STAND)) expect(r.kind.length).toBeGreaterThan(10);
  });

  it('kleuters: 92735 komt alleen uit de observatie van de leerkracht (k-kring), niet uit een klik', () => {
    const zonderKring = watIkKan({ 'k-bronnen': j(true), 'k-spiegel': j(true), kc1: j(true), kc2: j(true), kc3: j(true), 'k-schaduw': j(true) }, 'einde-kleuter');
    expect(zonderKring.map((r) => r.woord)).toEqual(['ik kan het', 'ik kan het', 'ik kan het', 'dat komt nog']);
    expect(watIkKan({ 'k-kring': j(true) }, 'einde-kleuter')[3]!.woord).toBe('ik kan het');
  });

  it('de woorden zijn die van STATUS_TEKST in het 4de en het 6de, en kindwoorden bij de kleuters', () => {
    for (const moment of ['einde-4de', 'einde-6de'] as LichtkamerMomentNaam[]) {
      for (const r of watIkKan(LEGE_STAND, moment)) expect(r.woord).toBe(STATUS_TEKST[r.status]);
    }
    for (const r of watIkKan(LEGE_STAND, 'einde-kleuter')) expect(r.woord).toBe(STATUS_KINDWOORD[r.status]);
  });

  it('de kindwoorden: vier verschillende, in de ik-vorm of als belofte, en zonder de woorden van het bewijsmodel', () => {
    expect(STATUS_KINDWOORD).toEqual({
      'toont-het': 'ik kan het',
      'nog-wankel': 'ik ben er bijna',
      'nog-niet': 'ik oefen nog',
      'nog-geen-bewijs': 'dat komt nog',
    });
    expect(new Set(Object.values(STATUS_KINDWOORD)).size).toBe(4);
    for (const w of Object.values(STATUS_KINDWOORD)) expect(w).not.toMatch(/bewijs|wankel|toont/);
  });

  it('de voorleeszin van een rij (kleuters): de zin, een dubbele punt en het woord', () => {
    const rijen = watIkKan({ 'k-bronnen': j(true), 'k-spiegel': j(true), kc1: j(true), kc3: j(true) }, 'einde-kleuter');
    expect(rijVoorlezen(rijen[0]!)).toBe('Ik weet welke dingen licht maken. Ik weet dat een spiegel licht terugkaatst: ik kan het.');
    expect(rijVoorlezen(rijen[3]!)).toBe('Ik vertel met de woorden licht, schaduw en spiegel hoe het komt: dat komt nog.');
  });
});

// ─── Een hele les, tot in 'Wat ik al kan' ────────────────────────────────────

/** Geeft meldingen door aan een bewijsstand zoals het kindscherm: een checkvraag telt het eerste antwoord, een oefening het laatste. */
function naarStand(moment: LichtkamerMomentNaam, meldingen: BewijsMelding[]): BewijsStand {
  const eersteTelt = eersteTeltVoor(moment);
  return meldingen.reduce<BewijsStand>((s, m) => voegBewijsToe(s, m, eersteTelt(m.id)), LEGE_STAND);
}

describe('een hele les van de kleuters tot in Wat ik al kan', () => {
  const m = maakCheckMachine(CHECKS_K);
  const tikken = (ids: string[]) => ids.map((id) => ({ type: 'tik', id }) as const);

  function speelLes(goed: boolean): BewijsMelding[] {
    const uit: BewijsMelding[] = [];
    let b = beginBronnen();
    b = (goed ? tikken(['lamp', 'kaars', 'zaklamp']) : tikken(['bal', 'lamp', 'kaars', 'zaklamp'])).reduce(bronnenReducer, b);
    uit.push(...bronnenBewijzen(b));
    let s: SpiegelLesToestand = beginSpiegel();
    for (let i = 0; i < 12 && !s.verhuist; i++) s = spiegelReducer(s, { type: 'draai', d: -15 });
    s = spiegelReducer(s, { type: 'verhuis' });
    for (let i = 0; i < 12 && !s.klaar; i++) s = spiegelReducer(s, { type: 'draai', d: 15 });
    s = spiegelReducer(s, { type: 'kring' });
    uit.push(...spiegelBewijzen(s));
    let g = beginGrootKlein('huis');
    for (let i = 0; i < 20 && g.doel === 'groot'; i++) g = grootKleinReducer(g, { type: 'stap', richting: 'dichter' });
    for (let i = 0; i < 20 && g.doel === 'klein'; i++) g = grootKleinReducer(g, { type: 'stap', richting: 'verder' });
    uit.push(...grootKleinBewijzen(g));
    let c = m.begin();
    for (const v of CHECKS_K) {
      c = m.reducer(c, { type: 'kies', keuze: goed ? juisteIndex(v) : v.opties.findIndex((o) => !o.juist) });
      c = m.reducer(c, { type: 'volgende' });
    }
    uit.push(...m.bewijzen(c));
    return uit;
  }

  it('alles goed: elk bewijs komt uit het manifest van het moment en elk doel toont het', () => {
    const meldingen = speelLes(true);
    const manifest = lichtkamerMoment('einde-kleuter')!;
    const ids = new Set(manifest.manifest.versies.flatMap((v) => v.bewijzen.map((b) => b.id)));
    for (const b of meldingen) expect(ids.has(b.id), b.id).toBe(true);
    // k-kring, k-bronnen, k-spiegel, k-schaduw, kc1 tot kc3: alle zeven
    expect(meldingen.map((b) => b.id).sort()).toEqual(['k-bronnen', 'k-kring', 'k-schaduw', 'k-spiegel', 'kc1', 'kc2', 'kc3']);
    expect(watIkKan(naarStand('einde-kleuter', meldingen), 'einde-kleuter').map((r) => r.status)).toEqual(['toont-het', 'toont-het', 'toont-het', 'toont-het']);
  });

  it('met fouten: de rijen zijn nog wankel of nog niet, en de foutpatronen staan in de bewijzen', () => {
    const meldingen = speelLes(false);
    expect(meldingen.find((b) => b.id === 'k-bronnen')).toEqual({ id: 'k-bronnen', juist: false, fout: 'verwart glimmen met zelf licht maken' });
    const rijen = watIkKan(naarStand('einde-kleuter', meldingen), 'einde-kleuter');
    expect(rijen[0]!.status).toBe('nog-wankel');
    expect(rijen[2]!.woord).toBe('ik ben er bijna');
  });

  it('de kleuterhoek bewaart niets: het geheugen is van de ontvanger, en het leest en schrijft geen opslag', () => {
    const o = maakGeheugenOntvanger({ eersteTelt: eersteTeltVoor('einde-kleuter') });
    for (const b of speelLes(true)) o.geef(b);
    expect(Object.keys(o.stand())).toHaveLength(7);
    // een nieuw kind: een lege ontvanger, en wat de vorige deed is weg
    expect(Object.keys(maakGeheugenOntvanger({ eersteTelt: eersteTeltVoor('einde-kleuter') }).stand())).toHaveLength(0);
    // een stand uit de tekst van het 4de heeft geen kleuter-id's
    expect(leesStand(serialiseerStand({ '4c1': j(true) }), 'einde-kleuter')).toBe(LEGE_STAND);
    expect(SPIEGEL.beginHoek).toBe(30);
  });
});

describe('een hele les van het 6de tot in Wat ik al kan', () => {
  const m = maakCheckMachine(CHECKS_6);
  const opSleutel = (stof: StofId, goed: boolean): keyof Verdeling => {
    const echt = grootste(bolletjes(STOFFEN.find((s) => s.id === stof)!));
    return goed ? echt : (VERDEEL_RIJEN.map((r) => r.sleutel).find((k) => k !== echt) as keyof Verdeling);
  };

  function speelLes(goed: boolean): BewijsMelding[] {
    const uit: BewijsMelding[] = [];
    let t = beginStoffen();
    for (const stof of ['glas', 'calque', 'wit', 'zwart'] as const) {
      t = stoffenReducer(t, { type: 'kies', stof });
      const k = opSleutel(stof, goed);
      for (let i = 0; i < 10; i++) t = stoffenReducer(t, { type: 'meer', rij: k });
      t = stoffenReducer(t, { type: 'meet' });
    }
    const sorteer: StoffenActie[] = STOFFEN.map((s) => ({ type: 'sorteer', stof: s.id, gedrag: goed ? JUIST6[s.id] : 'doorlaten' }));
    t = [...sorteer, { type: 'nakijken' } as StoffenActie].reduce(stoffenReducer, t);
    uit.push(...stoffenBewijzen(t));
    let g = beginGordijn();
    g = gordijnReducer(g, { type: 'verder' });
    g = gordijnReducer(g, { type: 'verander', keuze: 'stof' });
    g = gordijnReducer(g, { type: 'gelijk', keuze: 'afstand', aan: true });
    if (goed) g = gordijnReducer(g, { type: 'gelijk', keuze: 'lamp', aan: true });
    g = gordijnReducer(g, { type: 'nakijkenPlan' });
    if (!goed) {
      uit.push(...gordijnBewijzen(g));
    } else {
      for (const gordijn of ['vitrage', 'katoen', 'verduister'] as const) for (let i = 0; i < 2; i++) g = gordijnReducer(g, { type: 'meet', gordijn });
      g = gordijnReducer(g, { type: 'verder' });
      g = gordijnReducer(g, { type: 'kiesConclusie', gordijn: 'verduister' });
      uit.push(...gordijnBewijzen(g));
    }
    let c = m.begin();
    for (const v of CHECKS_6) {
      c = m.reducer(c, { type: 'kies', keuze: goed ? juisteIndex(v) : v.opties.findIndex((o) => !o.juist) });
      c = m.reducer(c, { type: 'volgende' });
    }
    uit.push(...m.bewijzen(c));
    return uit;
  }

  it('alles goed: elk bewijs komt uit het manifest en elk doel toont het', () => {
    const meldingen = speelLes(true);
    const manifest = lichtkamerMoment('einde-6de')!;
    const ids = new Set(manifest.manifest.versies.flatMap((v) => v.bewijzen.map((b) => b.id)));
    for (const b of meldingen) expect(ids.has(b.id), b.id).toBe(true);
    expect(meldingen.map((b) => b.id).sort()).toEqual(['6-cyclus', '6-herhaal', '6-plan', '6-stoffen', '6-voorspel', '6c1', '6c2', '6c3']);
    expect(watIkKan(naarStand('einde-6de', meldingen), 'einde-6de').map((r) => r.woord)).toEqual(['toont het', 'toont het', 'toont het']);
  });

  it('met fouten: de foutpatronen van het manifest en rijen die nog niet of nog wankel zijn', () => {
    const meldingen = speelLes(false);
    expect(meldingen.find((b) => b.id === '6-plan')).toEqual({ id: '6-plan', juist: false, fout: 'verandert meer dan één ding' });
    expect(meldingen.find((b) => b.id === '6-stoffen')).toEqual({ id: '6-stoffen', juist: false, fout: 'sorteert een stof verkeerd' });
    const rijen = watIkKan(naarStand('einde-6de', meldingen), 'einde-6de');
    expect(rijen.map((r) => r.status)).not.toContain('toont-het');
    expect(rijen[2]!.status).toBe('nog-niet');
  });

  it('een bewijs van het 6de wordt door de ontvanger van het 6de bewaard en van het 4de niet', () => {
    const o = maakGeheugenOntvanger({ eersteTelt: eersteTeltVoor('einde-6de') });
    for (const b of speelLes(true)) o.geef(b);
    expect(Object.keys(o.stand()).sort()).toEqual(['6-cyclus', '6-herhaal', '6-plan', '6-stoffen', '6-voorspel', '6c1', '6c2', '6c3']);
    expect(leesStand(serialiseerStand(o.stand()), 'einde-6de')).toEqual(o.stand());
    expect(leesStand(serialiseerStand(o.stand()), 'einde-4de')).toBe(LEGE_STAND);
  });
});
