import { describe, expect, it } from 'vitest';
import { doelScore, onderwerpStammen, stam } from './onderwerpDoelen';

describe('stam', () => {
  it.each([
    ['breuken', 'breuk'],
    ['breuk', 'breuk'],
    ['Breuken', 'breuk'],
    ['processen', 'proc'],
    ['proces', 'proc'],
    ['getallen', 'getal'],
    ['lessen', 'les'],
    ['energieën', 'energi'],
    ['energie', 'energi'],
    ['stoffen', 'stof'],
    ['spellen', 'spel'],
    ['functies', 'functi'],
    ['functie', 'functi'],
    ['broeikaseffect', 'broeikaseffect'],
    ['gas', 'gas'],
    ['', ''],
  ])('%s → %s', (woord, verwacht) => {
    expect(stam(woord)).toBe(verwacht);
  });

  it('enkelvoud en meervoud geven dezelfde stam', () => {
    for (const [a, b] of [['cel', 'cellen'], ['plant', 'planten'], ['getal', 'getallen'], ['mens', 'mensen']]) {
      expect(stam(a)).toBe(stam(b));
    }
  });

  it('gooit niet bij iets anders dan tekst', () => {
    expect(stam(undefined as unknown as string)).toBe('');
  });
});

describe('onderwerpStammen', () => {
  it('stopwoorden en woorden korter dan 4 letters vallen weg, zonder dubbels', () => {
    expect(onderwerpStammen('het broeikaseffect')).toStrictEqual(['broeikaseffect']);
    expect(onderwerpStammen('Breuken en breuk')).toStrictEqual(['breuk']);
    expect(onderwerpStammen('les over cellen, de cel')).toStrictEqual(['cel']);
    expect(onderwerpStammen('rekenen met breuken')).toStrictEqual(['rek', 'breuk']);
  });

  it('leeg of alleen stopwoorden: geen stammen', () => {
    expect(onderwerpStammen('')).toStrictEqual([]);
    expect(onderwerpStammen('de het een over voor')).toStrictEqual([]);
    expect(onderwerpStammen(undefined as unknown as string)).toStrictEqual([]);
  });
});

describe('doelScore', () => {
  const breuk = onderwerpStammen('breuken');

  it('2 voor dezelfde stam, 1 voor een samenstelling, 1 voor de rubriek', () => {
    expect(doelScore('De leerlingen rekenen met breuken.', undefined, breuk)).toBe(2);
    expect(doelScore('De leerlingen rekenen met een breuk.', undefined, breuk)).toBe(2);
    expect(doelScore('De leerlingen vereenvoudigen breukvormen.', undefined, breuk)).toBe(1);
    expect(doelScore('De leerlingen lezen grafieken.', 'Breuken en verhoudingen', breuk)).toBe(1);
    expect(doelScore('De leerlingen rekenen met breuken.', 'Breuken', breuk)).toBe(3);
    expect(doelScore('De leerlingen lezen grafieken.', 'Getallen', breuk)).toBe(0);
  });

  it('een korte stam (minder dan 5 letters) telt niet in een samenstelling', () => {
    const cel = onderwerpStammen('cellen');
    expect(doelScore('De leerlingen beschrijven de cel.', undefined, cel)).toBe(2);
    expect(doelScore('De leerlingen beschrijven een celdeling.', undefined, cel)).toBe(0);
    expect(doelScore('De leerlingen kennen de excellente methode.', undefined, cel)).toBe(0);
  });

  it('accenten en hoofdletters maken niet uit; de score telt per stam', () => {
    expect(doelScore('ENERGIEËN omzetten', undefined, onderwerpStammen('energie'))).toBe(2);
    expect(doelScore('Breuken en procenten', undefined, onderwerpStammen('breuken procenten'))).toBe(4);
  });

  it('zonder stammen altijd 0', () => {
    expect(doelScore('breuken', 'breuken', [])).toBe(0);
    expect(doelScore('breuken', undefined, undefined as unknown as string[])).toBe(0);
  });
});
