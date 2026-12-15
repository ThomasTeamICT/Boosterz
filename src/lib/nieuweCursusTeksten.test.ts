import { describe, expect, it } from 'vitest';
import * as T from './nieuweCursusTeksten';

/** Alle teksten: de constanten, en de functies met een voorbeeld. */
function alleTeksten(): string[] {
  const uit: string[] = [];
  for (const [, waarde] of Object.entries(T)) {
    if (typeof waarde === 'string') uit.push(waarde);
    else if (typeof waarde === 'object' && waarde !== null) uit.push(...Object.values(waarde as Record<string, string>));
  }
  uit.push(
    T.stapTekst(1, 4), T.bezigMet('Wiskunde · 1ste leerjaar B'), T.kiesHetJaar('Onthaal en recreatie'), T.verwijderKlas('1B'),
    T.geenKlasGevonden('xyz'), T.doelenGevonden(47, 'wiskunde'), T.geenDoelenVoorVak('x'), T.doelenInleiding('wiskunde', ['1B']),
    T.doelenPassenBijOnderwerp(3, 'breuken'), T.geenDoelBijOnderwerp('x'), T.doelenTeller(12, 47), T.groepAndereDoelen('wiskunde'),
    T.alleenVoor(['5de jaar · Onthaal']), T.doelenGekozen(12), T.aantalVoorstellen(3), T.geenDoelenBijZoek('x'), T.geenDoelenVoorVakHier('x'), T.cursusGemaakt({ doelen: 12, uitgewerkt: 0, gepland: 12, nogNiet: 0 }),
    T.importMelding(12), T.importMelding(1), T.importMelding(0),
    T.competentiesInleiding('5de jaar · Onthaal'), T.competentiesGekozen(12), T.cursusGemaaktPraktijk({ competenties: 12, uitgewerkt: 0, gepland: 12, nogNiet: 0 }),
  );
  return uit;
}

describe('de teksten van "Nieuwe cursus"', () => {
  it('aankomen: de melding op de importpagina', () => {
    expect(T.importMelding(12)).toBe('Je klas en je 12 doelen gaan mee naar de cursus die je uit dit bestand maakt.');
    expect(T.importMelding(1)).toBe('Je klas en je 1 doel gaan mee naar de cursus die je uit dit bestand maakt.');
    expect(T.importMelding(0)).toBe('Je klas gaat mee naar de cursus die je uit dit bestand maakt.');
    expect(T.GEVORDERD_RIJ).toBe('Gevorderd:');
  });

  it('letterlijk zoals in het ontwerp (§ 6.2)', () => {
    expect(T.TITEL).toBe('Nieuwe cursus');
    expect(T.stapTekst(1, 4)).toBe('Stap 1 van 4');
    expect(T.bezigMet('Wiskunde · 1ste leerjaar B')).toBe("Je was bezig met 'Wiskunde · 1ste leerjaar B'.");
    expect(T.KLAS_KOP).toBe('Voor welke klas?');
    expect(T.KLAS_VOORBEELD).toBe('bv. 1B, 5 Onthaal, 3 Economische wetenschappen');
    expect(T.kiesHetJaar('Onthaal en recreatie')).toBe('Onthaal en recreatie: kies het jaar');
    expect(T.verwijderKlas('1B')).toBe('Verwijder 1B');
    expect(T.geenKlasGevonden('xyz')).toBe("We vonden geen klas bij 'xyz'. Probeer het jaar en een woord van de richting, bv. '5 onthaal'.");
    expect(T.doelenGevonden(47, 'wiskunde')).toBe('We vonden 47 doelen voor wiskunde.');
    expect(T.doelenGevonden(1, 'LO')).toBe('We vonden 1 doel voor LO.');
    expect(T.doelenInleiding('wiskunde', ['1B'])).toBe('Dit zijn de officiële doelen voor wiskunde in 1B. Vink aan wat je in deze cursus behandelt.');
    expect(T.doelenInleiding('wiskunde', ['1B', '2B'])).toBe('Dit zijn de officiële doelen voor wiskunde in 1B en 2B. Vink aan wat je in deze cursus behandelt.');
    expect(T.doelenPassenBijOnderwerp(3, 'breuken')).toBe("3 doelen noemen 'breuken': die staan bovenaan en zijn aangevinkt.");
    expect(T.doelenPassenBijOnderwerp(1, 'breuken')).toBe("1 doel noemt 'breuken': dat staat bovenaan en is aangevinkt.");
    expect(T.doelenPassenBijOnderwerp(3, 'breuken', false)).toBe("3 doelen noemen 'breuken': die staan bovenaan.");
    expect(T.doelenPassenBijOnderwerp(1, 'breuken', false)).toBe("1 doel noemt 'breuken': dat staat bovenaan.");
    expect(T.geenDoelenVoorVak('x')).toBe("We vonden geen doelen die 'x' noemen. Pas je vak aan, of ga verder zonder doelen.");
    expect(T.WELKOM_BALK_ZONDER_DOELEN).not.toMatch(/doelen/);
    expect(T.BEGIN_IMPORT_ZIN_ZONDER_KLAS).not.toMatch(/klas|doelen/);
    expect(T.BEGIN_GERAAMTE_ZIN_ZONDER_KLAS).not.toMatch(/doelen/);
    expect(T.doelenTeller(12, 47)).toBe('12 van 47 doelen gekozen');
    expect(T.alleenVoor(['5de jaar · Onthaal'])).toBe('alleen 5de jaar · Onthaal');
    expect(T.doelenGekozen(12)).toBe('12 doelen gekozen');
    expect(T.WIJZIG_NAAM.klas).toBe('Wijzig de klas');
    expect(T.cursusGemaakt({ doelen: 12, uitgewerkt: 0, gepland: 12, nogNiet: 0 })).toBe('Cursus gemaakt. 12 doelen: 0 uitgewerkt, 12 gepland, 0 nog niet.');
    expect(T.cursusGemaakt({ doelen: 0, uitgewerkt: 0, gepland: 0, nogNiet: 0 })).toBe('Cursus gemaakt.');
    expect(T.FOUT_OPSLAG_VOL).toBe('Niet gemaakt: de opslag van dit toestel is vol. Maak ruimte en probeer opnieuw.');
    expect(T.HOOFDSTUK_OEFENINGEN).toBe('Oefeningen om mee te starten');
    expect(T.FOUT_TOEVOEGEN_OPSLAG).toBe('Niet toegevoegd: de opslag van dit toestel is vol of geblokkeerd. Maak ruimte en probeer opnieuw.');
  });

  it('de aanvullingen van het scherm', () => {
    expect(T.aantalVoorstellen(1)).toBe('1 voorstel');
    expect(T.aantalVoorstellen(0)).toBe('0 voorstellen');
    expect(T.aantalVoorstellen(3)).toBe('3 voorstellen');
    expect(T.geenDoelenVoorVakHier('x')).toBe("We vonden geen doelen die 'x' noemen. Ga terug om je vak aan te passen, of ga verder zonder doelen.");
    expect(T.FOUT_KIES_OEFENING).toBe('Kies minstens één oefening.');
    expect(T.GEEN_KLAS).toBe('Geen klas');
    expect(T.geenDoelenBijZoek('x')).toBe("Geen doel noemt 'x'.");
  });

  it('praktijk (NC-4)', () => {
    expect(T.PRAKTIJK_VRAAG).toBe('Geef je een algemeen vak of praktijk?');
    expect(T.PRAKTIJK_EEN_KLAS).toBe('Praktijk kan voor één klas tegelijk.');
    expect(T.COMPETENTIES_KOP).toBe('Welke competenties behandel je?');
    expect(T.competentiesGekozen(1)).toBe('1 competentie gekozen');
    expect(T.competentiesGekozen(12)).toBe('12 competenties gekozen');
    expect(T.competentiesInleiding('5de jaar · Onthaal')).toBe('Dit zijn de competenties van het beroep voor 5de jaar · Onthaal. Vink aan wat je in deze cursus behandelt.');
    expect(T.cursusGemaaktPraktijk({ competenties: 12, uitgewerkt: 0, gepland: 12, nogNiet: 0 })).toBe('Cursus gemaakt. 12 competenties: 0 uitgewerkt, 12 gepland, 0 nog niet.');
    expect(T.cursusGemaaktPraktijk({ competenties: 1, uitgewerkt: 0, gepland: 1, nogNiet: 0 })).toBe('Cursus gemaakt. 1 competentie: 0 uitgewerkt, 1 gepland, 0 nog niet.');
    expect(T.cursusGemaaktPraktijk({ competenties: 0, uitgewerkt: 0, gepland: 0, nogNiet: 0 })).toBe('Cursus gemaakt.');
    expect(T.WIJZIG_NAAM.competenties).toBe('Wijzig de competenties');
  });

  it('geen gedachtestreepjes, geen "widget", geen set-id, groepnummer of dubbele spatie', () => {
    for (const t of alleTeksten()) {
      expect(t).not.toMatch(/[–—]/);
      expect(t).not.toMatch(/widget/i);
      expect(t).not.toMatch(/ODS_|G-\d/);
      expect(t).not.toMatch(/ {2}/);
      expect(t.trim()).toBe(t);
    }
  });
});
