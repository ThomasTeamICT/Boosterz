// De lesmachine van het poppenhuis (LM-4): elke oefening van begin tot eind gespeeld met alleen acties, en elke zin
// teruggevonden in het prototype (tools/prototypes/lichtkamer/lichtkamer.html, hierna lk.html).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { controleerMoment, lichtkamerMoment } from '../../bewijs/lichtkamerManifest';
import { GROOT_KLEIN, KLEUTER_VOORWERPEN, SPIEGEL, beschrijfBronnen, beschrijfSpiegel, spiegelStraal } from '../kleuter';
import { NAAM_VOORWERP, VOORWERPEN, beschrijfSchaduw, LAMP_HOOGTE, type Voorwerp } from '../schaduw';
import {
  VERHUIS_NA_MS,
  beginBronnen,
  beginGrootKlein,
  beginSpiegel,
  bronnenBeschrijving,
  bronnenBewijzen,
  bronnenReducer,
  bronnenScene,
  grootKleinBeschrijving,
  grootKleinBewijzen,
  grootKleinHoogte,
  grootKleinReducer,
  grootKleinScene,
  kringKaartTonen,
  spiegelBeschrijving,
  spiegelBewijzen,
  spiegelReducer,
  spiegelScene,
  verhuisNaMs,
  wachtOpVerhuis,
  type BronnenActie,
  type GrootKleinActie,
  type GrootKleinLesToestand,
  type SpiegelActie,
  type SpiegelLesToestand,
} from './kleuterLes';
import { zegTerugkoppeling } from './tekstenMomenten';

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const HTML = readFileSync(join(REPO, 'tools', 'prototypes', 'lichtkamer', 'lichtkamer.html'), 'utf8');

/** Een zin met `${…}` staat zo in lk.html; ingevuld geeft ze de zin van de app. */
function sjabloon(snippet: string, waarden: Record<string, string>): string {
  expect(HTML.includes(snippet), snippet).toBe(true);
  return snippet.replace(/\$\{([^}]+)\}/g, (_, k: string) => waarden[k] ?? `\${${k}}`);
}
const staat = (tekst: string): void => expect(HTML.includes(`'${tekst}'`) || HTML.includes(`\`${tekst}\``), tekst).toBe(true);

const manifest = lichtkamerMoment('einde-kleuter')!;
const bewijsIdsVan = (oefening: string): string[] => [...manifest.oefeningen.find((o) => o.id === oefening)!.bewijzen];
/** Alle acties van alle spelletjes hieronder, om te bewijzen dat er nergens getypt wordt. */
const GESPEELD: object[] = [];
const speel = <T, A extends object>(red: (t: T, a: A) => T, begin: T, acties: A[]): T => {
  GESPEELD.push(...acties);
  return acties.reduce(red, begin);
};

const manifestKlopt = (id: string): void => {
  it('het manifest van het moment is in orde (controleerMoment geeft een lege lijst)', () => {
    expect(controleerMoment(manifest)).toEqual([]);
    expect(id).toBeTruthy();
  });
};

// ─── Wie maakt licht? ────────────────────────────────────────────────────────

describe("'Wie maakt licht?' (lesmachine)", () => {
  manifestKlopt('wie-maakt-licht');
  const tik = (id: string): BronnenActie => ({ type: 'tik', id });
  const bronnen = ['lamp', 'kaars', 'zaklamp'];

  it('begint donker: niets brandt, geen terugkoppeling, geen bewijs', () => {
    const t = beginBronnen();
    expect(t.aan).toEqual({ lamp: false, kaars: false, zaklamp: false });
    expect(t.terugkoppeling).toBeNull();
    expect(bronnenBewijzen(t)).toEqual([]);
    expect(bronnenScene(t)).toEqual({ scene: 'bronnen', aan: { lamp: false, kaars: false, zaklamp: false } });
    expect(bronnenBeschrijving(t)).toBe('Er branden 0 van de 3 lichtbronnen.');
  });

  it('alleen de lichtbronnen aantikken: de afronding, één keer, met het bewijs juist', () => {
    let t = beginBronnen();
    t = speel(bronnenReducer, t, [tik('lamp')]);
    expect(t.terugkoppeling).toEqual({ soort: 'ok', titel: 'Ja, de lamp maakt licht.', uitleg: 'De lamp is een lichtbron.' });
    expect(bronnenBeschrijving(t)).toBe('Er branden 1 van de 3 lichtbronnen.');
    t = speel(bronnenReducer, t, [tik('kaars')]);
    expect(t.terugkoppeling?.titel).toBe('Ja, de kaars maakt licht.');
    expect(t.klaar).toBe(false);
    expect(bronnenBewijzen(t)).toEqual([]);
    t = speel(bronnenReducer, t, [tik('zaklamp')]);
    expect(t.klaar).toBe(true);
    expect(t.terugkoppeling).toEqual({
      soort: 'ok',
      titel: 'Alle lichtbronnen branden.',
      uitleg: 'Kijk naar de spiegel en de bal. Maken die nu licht? Nee: ze kaatsen het licht van de lampen terug.',
    });
    expect(bronnenBewijzen(t)).toEqual([{ id: 'k-bronnen', juist: true, fout: null }]);
    expect(bronnenScene(t)).toEqual({ scene: 'bronnen', aan: { lamp: true, kaars: true, zaklamp: true } });
    expect(bronnenBeschrijving(t)).toBe('Er branden 3 van de 3 lichtbronnen.');
  });

  it("eerst op de spiegel of de bal tikken: de afronding is fout met 'verwart glimmen met zelf licht maken'", () => {
    let t = speel(bronnenReducer, beginBronnen(), [tik('spiegel')]);
    expect(t.terugkoppeling).toEqual({ soort: 'warn', titel: 'De spiegel maakt zelf geen licht.', uitleg: 'Een spiegel kaatst licht terug, als er een lamp brandt.' });
    t = speel(bronnenReducer, t, [tik('bal')]);
    expect(t.terugkoppeling).toEqual({ soort: 'warn', titel: 'De glimmende bal maakt zelf geen licht.', uitleg: 'De bal glimt, maar alleen als er licht op valt.' });
    expect(t.aan).toEqual({ lamp: false, kaars: false, zaklamp: false });
    t = speel(bronnenReducer, t, bronnen.map(tik));
    expect(bronnenBewijzen(t)).toEqual([{ id: 'k-bronnen', juist: false, fout: 'verwart glimmen met zelf licht maken' }]);
  });

  it('het bewijs wordt één keer vastgelegd en verandert daarna niet meer, ook niet na tikken op spiegel of bal', () => {
    let t = speel(bronnenReducer, beginBronnen(), bronnen.map(tik));
    const bewijs = bronnenBewijzen(t);
    expect(bewijs[0]!.juist).toBe(true);
    t = speel(bronnenReducer, t, [tik('spiegel'), tik('bal'), tik('spiegel')]);
    // na de afronding toont een tik op de spiegel alleen de uitleg, en telt niet meer als fout
    expect(t.terugkoppeling?.titel).toBe('De spiegel maakt zelf geen licht.');
    expect(t.fout).toBe(0);
    expect(bronnenBewijzen(t)).toEqual(bewijs);
    // een lamp uit en weer aan: de afronding komt niet opnieuw
    t = speel(bronnenReducer, t, [tik('lamp')]);
    expect(t.aan.lamp).toBe(false);
    expect(t.terugkoppeling?.titel).toBe('De spiegel maakt zelf geen licht.');
    t = speel(bronnenReducer, t, [tik('lamp')]);
    expect(t.terugkoppeling?.titel).toBe('Ja, de lamp maakt licht.');
    expect(t.klaar).toBe(true);
    expect(bronnenBewijzen(t)).toEqual(bewijs);
  });

  it('dubbel tikken op een lichtbron zet haar weer uit; de terugkoppeling van de eerste tik blijft staan', () => {
    const t1 = speel(bronnenReducer, beginBronnen(), [tik('kaars')]);
    const t2 = speel(bronnenReducer, t1, [tik('kaars')]);
    expect(t2.aan.kaars).toBe(false);
    expect(t2.terugkoppeling).toBe(t1.terugkoppeling);
    expect(bronnenBeschrijving(t2)).toBe('Er branden 0 van de 3 lichtbronnen.');
  });

  it('een onbekend voorwerp of een vreemde actie doet niets', () => {
    const t = beginBronnen();
    expect(bronnenReducer(t, tik('boek'))).toBe(t);
    expect(bronnenReducer(t, tik('' as string))).toBe(t);
    expect(bronnenReducer(t, { type: 'tik', id: 3 as unknown as string })).toBe(t);
    expect(bronnenReducer(t, { type: 'nee' } as unknown as BronnenActie)).toBe(t);
  });

  it('elke bewijs-id die de machine meldt, staat bij deze oefening in het manifest', () => {
    const ids = [...bronnenBewijzen(speel(bronnenReducer, beginBronnen(), bronnen.map(tik))), ...bronnenBewijzen(speel(bronnenReducer, beginBronnen(), ['bal', ...bronnen].map(tik)))].map((b) => b.id);
    for (const id of ids) expect(bewijsIdsVan('wie-maakt-licht')).toContain(id);
  });

  it('de zinnen staan letterlijk in lk.html', () => {
    expect(sjabloon('Ja, ${it.naam} maakt licht.', { 'it.naam': 'de kaars' })).toBe('Ja, de kaars maakt licht.');
    expect(sjabloon('${cap(it.naam)} is een lichtbron.', { 'cap(it.naam)': 'De kaars' })).toBe('De kaars is een lichtbron.');
    expect(sjabloon('${cap(it.naam)} maakt zelf geen licht.', { 'cap(it.naam)': 'De bal' })).toBe('De bal maakt zelf geen licht.');
    for (const z of ['Een spiegel kaatst licht terug, als er een lamp brandt.', 'De bal glimt, maar alleen als er licht op valt.', 'Alle lichtbronnen branden.', 'Kijk naar de spiegel en de bal. Maken die nu licht? Nee: ze kaatsen het licht van de lampen terug.', 'verwart glimmen met zelf licht maken']) staat(z);
    expect(sjabloon('`Er branden ${aantal} van de 3 lichtbronnen.`', { aantal: '2' })).toBe('`Er branden 2 van de 3 lichtbronnen.`');
    expect(beschrijfBronnen(2)).toBe('Er branden 2 van de 3 lichtbronnen.');
  });

  it('de namen van de voorwerpen komen uit de lijst van het poppenhuis', () => {
    for (const v of KLEUTER_VOORWERPEN) expect(bronnenReducer(beginBronnen(), tik(v.id))).not.toBe(beginBronnen());
  });
});

// ─── Breng licht bij de beer ─────────────────────────────────────────────────

describe("'Breng licht bij de beer' (lesmachine)", () => {
  manifestKlopt('licht-bij-de-beer');
  const links: SpiegelActie = { type: 'draai', d: 15 };
  const rechts: SpiegelActie = { type: 'draai', d: -15 };

  /** Draait in één richting tot de beer geraakt is (of tot de spiegel niet verder kan). */
  function tot(t: SpiegelLesToestand, a: SpiegelActie, stop: (x: SpiegelLesToestand) => boolean): SpiegelLesToestand {
    for (let n = 0; n < 12 && !stop(t); n++) t = speel(spiegelReducer, t, [a]);
    return t;
  }

  it('begint op 30 graden, in de eerste ronde, zonder licht op de beer en zonder bewijs', () => {
    const t = beginSpiegel();
    expect(t).toMatchObject({ hoek: 30, ronde: 0, pogingen: 0, verhuist: false, klaar: false, raak: false, terugkoppeling: null, bewijs: null, kring: null, kringMelding: null });
    expect(spiegelScene(t)).toEqual({ scene: 'spiegel', hoek: 30, ronde: 0 });
    expect(spiegelBeschrijving(t)).toBe(beschrijfSpiegel(30, 0));
    expect(spiegelBewijzen(t)).toEqual([]);
    expect(kringKaartTonen(t)).toBe(false);
    expect(wachtOpVerhuis(t)).toBe(false);
  });

  it('een hele oefening: eerste treffer, de spiegel staat vast, de beer verhuist, tweede treffer, de kring', () => {
    let t = beginSpiegel();
    // links draaien is +15, rechts -15; 0 wordt overgeslagen: 30, 15, -15, -30, -45
    t = speel(spiegelReducer, t, [rechts]);
    expect(t.hoek).toBe(15);
    t = speel(spiegelReducer, t, [rechts]);
    expect(t.hoek).toBe(-15);
    t = speel(spiegelReducer, t, [rechts, rechts]);
    expect(t.hoek).toBe(-45);
    expect(t.raak).toBe(true);
    expect(t.verhuist).toBe(true);
    expect(wachtOpVerhuis(t)).toBe(true);
    expect(t.pogingen).toBe(4);
    expect(t.terugkoppeling).toEqual({
      soort: 'ok',
      titel: 'Het licht is bij de beer!',
      uitleg: 'De spiegel kaatst het licht van de zaklamp naar de beer. Zo meteen verhuist de beer naar een andere hoek.',
    });
    expect(spiegelBeschrijving(t)).toBe('De spiegel staat op -45 graden. Het licht valt op de beer.');
    expect(spiegelBewijzen(t)).toEqual([]);
    // tijdens het wachten staat de spiegel vast
    expect(spiegelReducer(t, links)).toBe(t);
    expect(spiegelReducer(t, rechts)).toBe(t);
    // de beer verhuist
    t = speel(spiegelReducer, t, [{ type: 'verhuis' }]);
    expect(t).toMatchObject({ ronde: 1, hoek: -45, raak: false, verhuist: true });
    expect(wachtOpVerhuis(t)).toBe(false);
    expect(t.terugkoppeling).toEqual({ soort: 'info', titel: 'De beer is verhuisd.', uitleg: 'Draai de spiegel opnieuw, tot het licht bij de beer komt.' });
    expect(spiegelScene(t)).toEqual({ scene: 'spiegel', hoek: -45, ronde: 1 });
    // tweede treffer: links, naar -30 en -15
    t = speel(spiegelReducer, t, [links, links]);
    expect(t).toMatchObject({ hoek: -15, klaar: true, raak: true });
    expect(t.terugkoppeling).toEqual({
      soort: 'ok',
      titel: 'Weer gelukt!',
      uitleg: 'Vraag in de kring: hoe komt het licht bij de beer? Woorden: licht, spiegel, terugkaatsen.',
    });
    expect(spiegelBewijzen(t)).toEqual([{ id: 'k-spiegel', juist: true, fout: null }]);
    expect(kringKaartTonen(t)).toBe(true);
    // na de tweede treffer staat de spiegel vast
    expect(spiegelReducer(t, links)).toBe(t);
    // de kring: eerst genoteerd, dan 'al genoteerd'
    t = speel(spiegelReducer, t, [{ type: 'kring' }]);
    expect(t.kringMelding).toBe('Genoteerd bij Wat ik al kan.');
    expect(spiegelBewijzen(t)).toEqual([
      { id: 'k-spiegel', juist: true, fout: null },
      { id: 'k-kring', juist: true, fout: null },
    ]);
    t = speel(spiegelReducer, t, [{ type: 'kring' }]);
    expect(t.kringMelding).toBe('Dat was al genoteerd.');
    expect(spiegelBewijzen(t)).toHaveLength(2);
  });

  it('de prikkelarme stand zegt dat het kind op Verder drukt, en er is geen vaste wachttijd', () => {
    const t = tot(beginSpiegel(), { type: 'draai', d: -15, prikkelarm: true }, (x) => x.verhuist);
    expect(t.terugkoppeling?.uitleg).toBe('De spiegel kaatst het licht van de zaklamp naar de beer. Druk op Verder: dan verhuist de beer.');
    expect(verhuisNaMs(true)).toBeNull();
    expect(verhuisNaMs(false)).toBe(VERHUIS_NA_MS);
    expect(VERHUIS_NA_MS).toBe(2400);
  });

  it('verhuizen kan maar één keer en alleen na de eerste treffer; de timer en de knop mogen allebei komen', () => {
    const begin = beginSpiegel();
    expect(spiegelReducer(begin, { type: 'verhuis' })).toBe(begin);
    let t = tot(begin, rechts, (x) => x.verhuist);
    t = speel(spiegelReducer, t, [{ type: 'verhuis' }]);
    expect(spiegelReducer(t, { type: 'verhuis' })).toBe(t);
  });

  it('de kring-kaart bestaat pas na de tweede treffer: eerder doet de actie niets', () => {
    const begin = beginSpiegel();
    expect(spiegelReducer(begin, { type: 'kring' })).toBe(begin);
    let t = tot(begin, rechts, (x) => x.verhuist);
    expect(spiegelReducer(t, { type: 'kring' })).toBe(t);
    t = speel(spiegelReducer, t, [{ type: 'verhuis' }]);
    expect(spiegelReducer(t, { type: 'kring' })).toBe(t);
  });

  it('de spiegel draait niet voorbij 75 graden en 0 komt niet voor', () => {
    let t = beginSpiegel();
    const hoeken = new Set<number>();
    for (let i = 0; i < 12; i++) {
      t = spiegelReducer(t, links);
      hoeken.add(t.hoek);
    }
    expect(t.hoek).toBe(75);
    expect([...hoeken]).toEqual([45, 60, 75]);
    expect(spiegelReducer(t, links)).toBe(t);
    const w = beginSpiegel();
    const alle = new Set<number>();
    let x = w;
    for (let i = 0; i < 12; i++) {
      x = spiegelReducer(x, rechts);
      alle.add(x.hoek);
      if (x.verhuist) break;
    }
    expect(alle.has(0)).toBe(false);
  });

  it('een vreemde draai doet niets', () => {
    const t = beginSpiegel();
    expect(spiegelReducer(t, { type: 'draai', d: 30 as 15 })).toBe(t);
    expect(spiegelReducer(t, { type: 'draai', d: 0 as 15 })).toBe(t);
    expect(spiegelReducer(t, { type: 'weg' } as unknown as SpiegelActie)).toBe(t);
  });

  it('na elke draai is raak wat de lichtlogica zegt, in beide richtingen en in beide rondes', () => {
    for (const a of [links, rechts]) {
      for (const ronde of [0, 1] as const) {
        let t: SpiegelLesToestand = { ...beginSpiegel(), ronde, verhuist: ronde === 1 };
        for (let i = 0; i < 12 && !t.klaar && !wachtOpVerhuis(t); i++) {
          t = spiegelReducer(t, a);
          expect(t.raak, `${a.d} ronde ${ronde} hoek ${t.hoek}`).toBe(spiegelStraal(t.hoek, ronde).raak);
        }
      }
    }
    expect(SPIEGEL.beginHoek).toBe(30);
  });

  it('elke bewijs-id die de machine meldt, staat bij deze oefening in het manifest', () => {
    let t = tot(beginSpiegel(), rechts, (x) => x.verhuist);
    t = speel(spiegelReducer, t, [{ type: 'verhuis' }]);
    t = tot(t, links, (x) => x.klaar);
    t = speel(spiegelReducer, t, [{ type: 'kring' }]);
    for (const b of spiegelBewijzen(t)) expect(bewijsIdsVan('licht-bij-de-beer')).toContain(b.id);
    expect(spiegelBewijzen(t)).toHaveLength(2);
  });

  it('de zinnen staan letterlijk in lk.html; de kring-knop zegt bewust geen naam (Z8)', () => {
    for (const z of ['Het licht is bij de beer!', 'Weer gelukt!', 'De beer is verhuisd.', 'Draai de spiegel opnieuw, tot het licht bij de beer komt.', 'Vraag in de kring: hoe komt het licht bij de beer? Woorden: licht, spiegel, terugkaatsen.', 'De spiegel kaatst het licht van de zaklamp naar de beer. Zo meteen verhuist de beer naar een andere hoek.', 'De spiegel kaatst het licht van de zaklamp naar de beer. Druk op Verder: dan verhuist de beer.']) staat(z);
    expect(sjabloon('`De spiegel staat op ${st.beta} graden. Het licht valt op de beer.`', { 'st.beta': '45' })).toBe('`De spiegel staat op 45 graden. Het licht valt op de beer.`');
    expect(HTML.includes('setTimeout(()=>{ if(actief!==st) return; st.verhuis(); }, 2400)')).toBe(true);
    // Uitzondering Z8 (docs/basisonderwijs/LICHTKAMER-MOMENTEN.md): het prototype noemt de naam van het kind, de app heeft geen naam.
    expect(HTML.includes('`Bewaard bij ${S.kind}.`')).toBe(true);
    expect(HTML.includes('`Dat was al bewaard bij ${S.kind}.`')).toBe(true);
    const t = tot(beginSpiegel(), rechts, (x) => x.verhuist);
    const k = tot(speel(spiegelReducer, t, [{ type: 'verhuis' }]), links, (x) => x.klaar);
    const m1 = speel(spiegelReducer, k, [{ type: 'kring' }]).kringMelding!;
    expect(m1).not.toMatch(/Bewaard/);
    expect(m1).toBe('Genoteerd bij Wat ik al kan.');
  });
});

// ─── Grote en kleine schaduw ─────────────────────────────────────────────────

describe("'Grote en kleine schaduw' (lesmachine)", () => {
  manifestKlopt('grote-en-kleine-schaduw');
  const dichter: GrootKleinActie = { type: 'stap', richting: 'dichter' };
  const verder: GrootKleinActie = { type: 'stap', richting: 'verder' };

  function tot(t: GrootKleinLesToestand, a: GrootKleinActie, stop: (x: GrootKleinLesToestand) => boolean): GrootKleinLesToestand {
    for (let n = 0; n < 40 && !stop(t); n++) t = speel(grootKleinReducer, t, [a]);
    return t;
  }

  it('begint op 3,4, met als doel de grote schaduw, zonder terugkoppeling en zonder bewijs', () => {
    const t = beginGrootKlein();
    expect(t).toMatchObject({ voorwerp: 'boom', lampZ: 3.4, doel: 'groot', terugkoppeling: null, bewijs: null });
    expect(grootKleinScene(t)).toEqual({ scene: 'groot-klein', lampZ: 3.4 });
    expect(grootKleinBewijzen(t)).toEqual([]);
    expect(grootKleinBeschrijving(t)).toBe(beschrijfSchaduw({ x: 0, y: LAMP_HOOGTE, z: 3.4 }, 'boom'));
  });

  for (const voorwerp of VOORWERPEN) {
    it(`een hele oefening met het ${NAAM_VOORWERP[voorwerp]}: eerst groot, dan klein, dan het bewijs`, () => {
      let t = beginGrootKlein(voorwerp);
      // eerst verder weg: de schaduw wordt klein, maar dat telt nog niet (de volgorde is groot, dan klein)
      t = tot(t, verder, (x) => x.lampZ >= GROOT_KLEIN.zmax);
      expect(t.doel).toBe('groot');
      expect(t.terugkoppeling).toBeNull();
      expect(grootKleinBewijzen(t)).toEqual([]);
      // dichterbij: groot
      t = tot(t, dichter, (x) => x.doel !== 'groot');
      expect(t.doel).toBe('klein');
      expect(grootKleinHoogte(t)).toBeGreaterThan(GROOT_KLEIN.grootBoven);
      expect(t.terugkoppeling).toEqual({
        soort: 'ok',
        titel: 'Wat een grote schaduw!',
        uitleg: `De zaklamp staat dicht bij het ${NAAM_VOORWERP[voorwerp]}. Maak de schaduw nu heel klein.`,
      });
      expect(grootKleinBewijzen(t)).toEqual([]);
      // verder weg: klein
      t = tot(t, verder, (x) => x.doel === null);
      expect(t.doel).toBeNull();
      expect(grootKleinHoogte(t)).toBeLessThan(GROOT_KLEIN.kleinOnder);
      expect(t.terugkoppeling).toEqual({ soort: 'ok', titel: 'Nu is de schaduw klein.', uitleg: 'De zaklamp staat ver weg. Vraag: wat moet je doen voor een grote schaduw?' });
      expect(grootKleinBewijzen(t)).toEqual([{ id: 'k-schaduw', juist: true, fout: null }]);
      // erna verandert het bewijs niet meer
      const bewijs = grootKleinBewijzen(t);
      t = tot(t, dichter, (x) => x.lampZ <= GROOT_KLEIN.zmin);
      expect(grootKleinBewijzen(t)).toEqual(bewijs);
      expect(t.doel).toBeNull();
    });
  }

  it("de grote schaduw is vanaf het begin binnen 'een paar tikken' bereikt, en de kleine daarna ook", () => {
    for (const voorwerp of VOORWERPEN) {
      let t = beginGrootKlein(voorwerp);
      let tikken = 0;
      while (t.doel === 'groot' && tikken < 20) {
        t = grootKleinReducer(t, dichter);
        tikken += 1;
      }
      expect(t.doel, voorwerp).toBe('klein');
      while (t.doel === 'klein' && tikken < 40) {
        t = grootKleinReducer(t, verder);
        tikken += 1;
      }
      expect(t.doel, voorwerp).toBeNull();
      expect(tikken, voorwerp).toBeLessThanOrEqual(20);
    }
  });

  it('slepen: de lesmachine neemt elke plaats aan, binnen de grenzen', () => {
    let t = beginGrootKlein();
    t = speel(grootKleinReducer, t, [{ type: 'zet', lampZ: 2.0 }]);
    expect(t.lampZ).toBe(2.0);
    t = speel(grootKleinReducer, t, [{ type: 'zet', lampZ: -9 }]);
    expect(t.lampZ).toBe(GROOT_KLEIN.zmin);
    t = speel(grootKleinReducer, t, [{ type: 'zet', lampZ: 99 }]);
    expect(t.lampZ).toBe(GROOT_KLEIN.zmax);
    expect(grootKleinReducer(t, { type: 'zet', lampZ: NaN })).toBe(t);
    expect(grootKleinReducer(t, { type: 'zet', lampZ: GROOT_KLEIN.zmax })).toBe(t);
    // slepen telt ook voor het doel: eerst groot (dicht bij het voorwerp), dan klein (ver weg)
    let s = speel(grootKleinReducer, beginGrootKlein('kind'), [{ type: 'zet', lampZ: GROOT_KLEIN.zmin }]);
    expect(s.doel).toBe('klein');
    s = speel(grootKleinReducer, s, [{ type: 'zet', lampZ: GROOT_KLEIN.zmax }]);
    expect(s.doel).toBeNull();
    expect(grootKleinBewijzen(s)).toHaveLength(1);
  });

  it('de lamp blijft binnen de grenzen en een vreemde stap doet niets', () => {
    let t = beginGrootKlein();
    for (let i = 0; i < 30; i++) t = grootKleinReducer(t, dichter);
    expect(t.lampZ).toBe(GROOT_KLEIN.zmin);
    expect(grootKleinReducer(t, dichter)).toBe(t);
    for (let i = 0; i < 30; i++) t = grootKleinReducer(t, verder);
    expect(t.lampZ).toBe(GROOT_KLEIN.zmax);
    expect(grootKleinReducer(t, verder)).toBe(t);
    expect(grootKleinReducer(t, { type: 'stap', richting: 'links' as 'dichter' })).toBe(t);
    expect(grootKleinReducer(t, { type: 'nee' } as unknown as GrootKleinActie)).toBe(t);
  });

  it('elke bewijs-id die de machine meldt, staat bij deze oefening in het manifest', () => {
    const t = tot(tot(beginGrootKlein(), dichter, (x) => x.doel !== 'groot'), verder, (x) => x.doel === null);
    for (const b of grootKleinBewijzen(t)) expect(bewijsIdsVan('grote-en-kleine-schaduw')).toContain(b.id);
  });

  it('de zinnen staan letterlijk in lk.html', () => {
    staat('Wat een grote schaduw!');
    staat('Nu is de schaduw klein.');
    staat('De zaklamp staat ver weg. Vraag: wat moet je doen voor een grote schaduw?');
    expect(sjabloon('`De zaklamp staat dicht bij het ${naamVoorwerp()}. Maak de schaduw nu heel klein.`', { 'naamVoorwerp()': 'boompje' })).toBe('`De zaklamp staat dicht bij het boompje. Maak de schaduw nu heel klein.`');
    expect(HTML.includes('hcm>19')).toBe(true);
    expect(HTML.includes('hcm<12.2')).toBe(true);
  });
});

// ─── Samen ───────────────────────────────────────────────────────────────────

describe('de kleuteroefeningen: nergens tekst typen', () => {
  it('geen enkele gespeelde actie draagt vrije tekst: alleen vaste woorden, id\'s van voorwerpen en getallen', () => {
    expect(GESPEELD.length).toBeGreaterThan(50);
    const vast = new Set(['tik', 'draai', 'verhuis', 'kring', 'stap', 'zet', 'dichter', 'verder', ...KLEUTER_VOORWERPEN.map((v) => v.id)]);
    for (const a of GESPEELD) {
      for (const [sleutel, waarde] of Object.entries(a)) {
        if (typeof waarde === 'string') expect(vast.has(waarde), `${sleutel}: ${waarde}`).toBe(true);
        else expect(['number', 'boolean']).toContain(typeof waarde);
      }
    }
  });

  it('de terugkoppelingen zijn voor te lezen', () => {
    const t = speel(bronnenReducer, beginBronnen(), [{ type: 'tik', id: 'lamp' }]);
    expect(zegTerugkoppeling(t.terugkoppeling!)).toBe('Ja, de lamp maakt licht. De lamp is een lichtbron.');
  });

  it('de oefeningen van het moment zijn precies de oefeningen van het manifest', () => {
    expect(manifest.oefeningen.map((o) => o.id)).toEqual(['wie-maakt-licht', 'licht-bij-de-beer', 'grote-en-kleine-schaduw']);
    const v: Voorwerp[] = [...VOORWERPEN];
    expect(v).toHaveLength(3);
  });
});
