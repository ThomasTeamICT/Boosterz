import { describe, expect, it } from 'vitest';
import type { BordlesConfig } from '../types';
import { antwoordGelijk, gekendeFout, telendeStappen, teltAlsEigenWerk, toetsenbordVoor, uitkomstVan, valideerBordles, zonderEenheid } from './formaat';
import { voorbeeldPythagoras } from './voorbeeldPythagoras';

const kopie = (c: BordlesConfig): BordlesConfig => JSON.parse(JSON.stringify(c));

describe('valideerBordles', () => {
  it('keurt de voorbeeldles goed', () => {
    expect(valideerBordles(voorbeeldPythagoras())).toEqual([]);
  });
  it('weigert een les zonder fases', () => {
    expect(valideerBordles({ fases: [] })[0].melding).toMatch(/geen fases/);
  });
  it('vindt dubbele stap-id\'s', () => {
    const c = kopie(voorbeeldPythagoras());
    c.fases[1].stappen[0].id = 'k1';
    expect(valideerBordles(c).some((f) => /twee keer/.test(f.melding))).toBe(true);
  });
  it('eist precies één juiste optie bij een keuzevraag', () => {
    const c = kopie(voorbeeldPythagoras());
    c.fases[2].stappen[1].keuze!.opties.forEach((o) => { o.juist = true; });
    expect(valideerBordles(c).some((f) => /precies één juiste/.test(f.melding))).toBe(true);
  });
  it('controleert verborgenTot en vervangt', () => {
    const c = kopie(voorbeeldPythagoras());
    const el = c.fases[1].stappen[3].teken[0];
    if (el.soort === 'tekst') el.verborgenTot = 'bestaat-niet';
    c.fases[0].stappen[6].teken[1].vervangt = 'nergens';
    const meldingen = valideerBordles(c).map((f) => f.melding).join('\n');
    expect(meldingen).toMatch(/geen invulstap/);
    expect(meldingen).toMatch(/niet eerder in deze fase/);
  });
  it('aanvaardt een lijst bij vervangt', () => {
    const c = kopie(voorbeeldPythagoras());
    c.fases[0].stappen[6].teken[1].vervangt = ['k-c', 'k-c2'];
    expect(valideerBordles(c)).toEqual([]);
  });
  it('weigert punten ver buiten het bord', () => {
    const c = kopie(voorbeeldPythagoras());
    c.fases[0].stappen[0].teken.push({ soort: 'lijn', van: [0, 0], naar: [2000, 0] });
    expect(valideerBordles(c).some((f) => /buiten het bord/.test(f.melding))).toBe(true);
  });
  it('weigert een stap die twee dingen tegelijk vraagt', () => {
    const c = kopie(voorbeeldPythagoras());
    c.fases[1].stappen[3].waarom = { vraag: 'Waarom?', modelantwoord: 'Daarom.' };
    expect(valideerBordles(c).some((f) => /maar één ding/.test(f.melding))).toBe(true);
  });
  it('weigert een gekend fout antwoord dat gelijk is aan het juiste', () => {
    const c = kopie(voorbeeldPythagoras());
    c.fases[1].stappen[3].invul!.gekendeFouten!.push({ antwoord: '100,0', uitleg: 'x' });
    expect(valideerBordles(c).some((f) => /gelijk aan het juiste/.test(f.melding))).toBe(true);
  });
  it('eist dat de instapvraag iets vraagt', () => {
    const c = kopie(voorbeeldPythagoras());
    delete c.instapvraag!.invul;
    expect(valideerBordles(c).some((f) => /instapvraag moet iets vragen/.test(f.melding))).toBe(true);
  });
});

describe('antwoordGelijk', () => {
  it('vergelijkt getallen numeriek', () => {
    expect(antwoordGelijk('10', '10')).toBe(true);
    expect(antwoordGelijk(' 10,0 ', '10')).toBe(true);
    expect(antwoordGelijk('10.5', '10,5')).toBe(true);
    expect(antwoordGelijk('100', '10')).toBe(false);
  });
  it('vergelijkt tekst zonder hoofdletters en spaties', () => {
    expect(antwoordGelijk('Schuine Zijde', 'schuine zijde')).toBe(true);
    expect(antwoordGelijk('', '0')).toBe(false);
  });
});

describe('zonderEenheid', () => {
  it('laat een eenheid weg wanneer de vraag een getal verwacht', () => {
    for (const [gegeven, juist] of [['28 m', '28'], ['49 cm²', '49'], ['49cm2', '49'], ['10 euro', '10'], ['€ 10', '10'], ['25 %', '25'], ['7 kinderen', '7'], ['7,5 l', '7,5'], ['3 600 m', '3 600']]) {
      expect(antwoordGelijk(zonderEenheid(gegeven, juist), juist), gegeven).toBe(true);
    }
  });
  it('maakt van een fout getal geen juist getal', () => {
    expect(antwoordGelijk(zonderEenheid('30 euro', '10'), '10')).toBe(false);
    expect(zonderEenheid('30 euro', '10')).toBe('30');
    expect(antwoordGelijk(zonderEenheid('17/20', '17'), '17')).toBe(false);
    expect(antwoordGelijk(zonderEenheid('5 rest 3', '5'), '5')).toBe(false);
    expect(antwoordGelijk(zonderEenheid('2 8', '28'), '28')).toBe(true); // spaties in een getal telden al niet mee
    // een 2 of 3 hoort alleen bij een eenheid op meter: "12e3" is twaalfduizend, "5 r2" is vijf rest twee
    for (const [gegeven, juist] of [['12e3', '12'], ['12e2', '12'], ['5 r2', '5'], ['3 m 2', '3'], ['4 m4', '4'], ['m', '5'], ['5 !', '5']]) {
      expect(antwoordGelijk(zonderEenheid(gegeven, juist), juist), gegeven).toBe(false);
    }
    for (const [gegeven, juist] of [['12 m2', '12'], ['8 dm³', '8'], ['28 m.', '28'], ['-5 m', '-5'], ['  28 m  ', '28']]) {
      expect(antwoordGelijk(zonderEenheid(gegeven, juist), juist), gegeven).toBe(true);
    }
  });
  it('blijft snel bij lange geplakte invoer', () => {
    const lang = `5${' '.repeat(20000)}!`;
    const start = Date.now();
    expect(zonderEenheid(lang, '5')).toBe(lang);
    expect(zonderEenheid(`5${' 1'.repeat(15)} m`, '5')).toBe('5 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1');
    expect(Date.now() - start).toBeLessThan(200);
  });
  it('leest een punt per drie cijfers als de punt van de duizendtallen bij een geheel getal vanaf 1 000', () => {
    expect(antwoordGelijk(zonderEenheid('5.000', '5 000'), '5 000')).toBe(true);
    expect(antwoordGelijk(zonderEenheid('4.300 m', '4300'), '4300')).toBe(true);
    expect(antwoordGelijk(zonderEenheid('5.000', '5'), '5')).toBe(true); // een klein getal: de punt blijft een komma
    expect(antwoordGelijk(zonderEenheid('7.5', '7,5'), '7,5')).toBe(true);
    expect(antwoordGelijk(zonderEenheid('1.25', '1250'), '1250')).toBe(false);
    expect(antwoordGelijk(zonderEenheid('5.000', '500'), '500')).toBe(false);
  });
  it('raakt een antwoord niet aan wanneer de vraag geen getal verwacht', () => {
    expect(zonderEenheid('schuine zijde', 'schuine zijde')).toBe('schuine zijde');
    expect(zonderEenheid('3 cm', '3/4')).toBe('3 cm');
    expect(zonderEenheid('', '5')).toBe('');
  });
});

describe('resultaten', () => {
  it('telt alleen invul- en keuzestappen buiten Kijk mee', () => {
    const ids = telendeStappen(voorbeeldPythagoras()).map((s) => s.id);
    expect(ids).toEqual(['d4', 'd5', 'f2', 'a2']);
  });
  it('geeft gerichte uitleg bij een gekende fout', () => {
    const stap = voorbeeldPythagoras().fases[1].stappen[3];
    expect(gekendeFout(stap, '14')).toMatch(/6 \+ 8/);
    expect(gekendeFout(stap, '99')).toBeNull();
  });
  it('benoemt de uitkomst', () => {
    expect(uitkomstVan(undefined)).toBe('niet gemaakt');
    expect(uitkomstVan({ opgelost: true, pogingen: 0, hints: 0, getoond: false })).toBe('zonder hulp');
    expect(uitkomstVan({ opgelost: true, pogingen: 1, hints: 1, getoond: false })).toBe('met hulp');
    expect(uitkomstVan({ opgelost: true, pogingen: 3, hints: 2, getoond: true })).toBe('oplossing getoond');
    expect(uitkomstVan({ opgelost: true, pogingen: 0, hints: 0, getoond: false, klas: true })).toBe('samen in de klas');
  });
  it('telt alleen zonder of met hulp als eigen werk', () => {
    expect(teltAlsEigenWerk('met hulp')).toBe(true);
    expect(teltAlsEigenWerk('samen in de klas')).toBe(false);
    expect(teltAlsEigenWerk('oplossing getoond')).toBe(false);
  });
  it('kiest het toetsenbord: cijfers alleen voor een getal zonder teken', () => {
    expect(toetsenbordVoor('100')).toBe('decimal');
    expect(toetsenbordVoor('2,5')).toBe('decimal');
    expect(toetsenbordVoor('-3')).toBe('text');
    expect(toetsenbordVoor('12 cm')).toBe('text');
  });
});

describe('doelen per stap en tekst na een juist antwoord', () => {
  const metDoelen = (doelen: string[]): BordlesConfig => {
    const c = kopie(voorbeeldPythagoras());
    c.fases[0].stappen[0].doelen = doelen;
    return c;
  };
  it('aanvaardt een code van een leerplandoel van het GO! en een code van een minimumdoel', () => {
    expect(valideerBordles(metDoelen(['WT.028', '2.2.27', '2.2.25', '1.12.103']))).toEqual([]);
  });
  it('weigert een code die geen van beide is, met een melding die beide noemt', () => {
    for (const slecht of ['2.2', '2.2.27.1', '123.2.3', '2.2.1234', 'wt.028', '2,2,27', 'abc', '']) {
      const f = valideerBordles(metDoelen([slecht])).filter((x) => x.pad.endsWith('.doelen'));
      expect(f, slecht).toHaveLength(1);
      expect(f[0].melding).toMatch(/leerplandoel/);
      expect(f[0].melding).toMatch(/minimumdoel/);
    }
  });

  const metNaJuist = (naJuist: string): BordlesConfig => {
    const c = kopie(voorbeeldPythagoras());
    const stap = c.fases.flatMap((f) => f.stappen).find((s) => s.invul)!;
    stap.invul!.naJuist = naJuist;
    return c;
  };
  it('aanvaardt een korte tekst na een juist antwoord, ook van precies 160 tekens', () => {
    expect(valideerBordles(metNaJuist('Je onthoudt niet in elke kolom.'))).toEqual([]);
    expect(valideerBordles(metNaJuist('a'.repeat(160)))).toEqual([]);
  });
  it('weigert een lege tekst, alleen spaties en meer dan 160 tekens', () => {
    for (const slecht of ['', '   ', 'a'.repeat(161)]) {
      const f = valideerBordles(metNaJuist(slecht)).filter((x) => x.pad.endsWith('.invul'));
      expect(f, JSON.stringify(slecht.slice(0, 5))).toHaveLength(1);
      expect(f[0].melding).toMatch(/juist antwoord/);
    }
  });
  it('zonder naJuist is er geen fout', () => {
    expect(valideerBordles(voorbeeldPythagoras())).toEqual([]);
  });
});
