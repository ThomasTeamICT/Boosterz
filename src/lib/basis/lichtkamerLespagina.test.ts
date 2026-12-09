// De inhoud van de lespagina per moment (LM-7): voor het 4de precies wat er altijd stond, voor kleuter en 6de wat het ontwerp zegt.

import { describe, expect, it } from 'vitest';
import { PAKKET_LIJST, pakketVoor } from './pakketten';
import { MEETBLAD, OBSERVATIEBLAD, OEFENING_TITEL, SPIEKKAART } from './lichtkamer/lesmateriaal';
import { OEFENING_TITEL_6, SPIEKKAART_6 } from './lichtkamer/lesmateriaal6de';
import { OEFENING_TITEL_K, SPIEKKAART_K } from './lichtkamer/lesmateriaalKleuter';
import { lespaginaInhoud, presenterDelen } from './lichtkamerLespagina';

describe('lespaginaInhoud voor het 4de leerjaar: dezelfde objecten en dezelfde zinnen als voor LM-7', () => {
  const l4 = lespaginaInhoud('L4');

  it('geeft de bestaande constanten terug, dezelfde verwijzingen', () => {
    expect(l4.spiekkaart).toBe(SPIEKKAART);
    expect(l4.titels).toBe(OEFENING_TITEL);
    expect(l4.meetblad).toBe(MEETBLAD);
    expect(l4.observatieblad).toBe(OBSERVATIEBLAD);
  });

  it('geeft de zinnen van de lespagina woord voor woord terug', () => {
    expect(l4.lead).toBe(
      'Een les van 50 minuten over licht en schaduw voor het 3de en 4de leerjaar (wetenschap en techniek): samen op het bord, daarna elk kind op de eigen Chromebook.',
    );
    expect(l4.doelUitleg).toBe('Drie minimumdoelen van wetenschap en techniek, einde 4de leerjaar. De tekst is letterlijk die van de officiële doelenset.');
    expect(l4.kinderenUitleg).toBe('De link bevat geen namen en geen klascode. Je mag hem op het bord tonen of in Smartschool zetten.');
    expect(l4.geen3dUitleg).toBe('Werkt de 3D niet op een toestel? Dan staat WebGL uit of blokkeert het schoolnetwerk een bestand. Vraag het de ICT-coördinator.');
    expect(l4.presenterUitleg).toBe('Met een presenter: {PageDown} opent de volgende oefening, {PageUp} de vorige en de {spatie} toont de uitkomst.');
    expect(l4.noot.L3).toEqual({
      kop: 'Werk je met een 3de leerjaar?',
      tekst:
        'Dan werk je naar deze doelen toe. Ze moeten bereikt zijn op het einde van het 4de leerjaar. De tussenstappen per leerjaar staan in het leerplan van je net. De spiekkaart hieronder is voor een 3de leerjaar geschreven.',
    });
    expect(l4.noot.L4).toEqual({
      kop: 'Je klas werkt naar het einde van het 4de leerjaar:',
      tekst: 'deze doelen gelden nu. De spiekkaart is voor een 3de leerjaar geschreven; het lesverloop en de oefeningen zijn dezelfde.',
    });
    expect(Object.keys(l4.noot)).toEqual(['L3', 'L4']);
  });
});

describe('lespaginaInhoud voor de kleuters en het 6de', () => {
  it('kleuter: de spiekkaart en de titels van het poppenhuis, geen meetblad, geen observatieblad, geen noot per leerjaar (Z4, Z14)', () => {
    const k = lespaginaInhoud('K3');
    expect(k.spiekkaart).toBe(SPIEKKAART_K);
    expect(k.titels).toBe(OEFENING_TITEL_K);
    expect(k.meetblad).toBeUndefined();
    expect(k.observatieblad).toBeUndefined();
    expect(k.noot).toEqual({});
  });

  it('kleuter: zegt hoe het bij kleuters gaat: kring en bord, daarna één kind of een duo in de hoek op één toestel, geen namen, niets bewaard', () => {
    const k = lespaginaInhoud('K3');
    expect(k.lead).toMatch(/kring/);
    expect(k.lead).toMatch(/bord/);
    expect(k.lead).toMatch(/één kind of een duo in de hoek, op één toestel/);
    expect(k.lead).toMatch(/geen namen/);
    expect(k.lead).toMatch(/hoek bewaart niets/);
    expect(k.kinderenUitleg).toBe(
      'Open deze link op het toestel in de hoek. De kinderen tikken alleen: er is niets te typen, en alles wordt voorgelezen. Tik na elk kind op Opnieuw (ander kind).',
    );
  });

  it('kleuter: de presenter toont geen uitkomst (geen spatie), PageDown en PageUp bladeren', () => {
    const delen = presenterDelen(lespaginaInhoud('K3').presenterUitleg);
    expect(delen.filter((d) => d.toets).map((d) => d.tekst)).toEqual(['PageDown', 'PageUp']);
  });

  it('6de: spiekkaart, titels, geen meetblad en geen observatieblad, en de noot voor L5 uit Z4', () => {
    const z = lespaginaInhoud('L6');
    expect(z.spiekkaart).toBe(SPIEKKAART_6);
    expect(z.titels).toBe(OEFENING_TITEL_6);
    expect(z.meetblad).toBeUndefined();
    expect(z.observatieblad).toBeUndefined();
    expect(Object.keys(z.noot)).toEqual(['L5', 'L6']);
    expect(z.noot.L5?.kop).toBe('Werk je met een 5de leerjaar?');
    expect(z.noot.L5?.tekst).toBe(
      'Dan werk je naar deze doelen toe. Ze moeten bereikt zijn op het einde van het 6de leerjaar. De tussenstappen per leerjaar staan in het leerplan van je net.',
    );
    expect(z.presenterUitleg).toContain('{spatie}');
  });

  it.each(PAKKET_LIJST.map((p) => [p.moment, p] as const))('%s: de spiekkaart noemt precies de doelen van het register, en elke noot hoort bij een leerjaar van het pakket', (_n, p) => {
    const i = lespaginaInhoud(p.eind);
    expect(i.spiekkaart.doelen.map((d) => `${d.set}/${d.id}`)).toEqual(p.doelen.map((d) => `${d.set}/${d.id}`));
    for (const lj of Object.keys(i.noot)) expect(p.leerjaren as readonly string[]).toContain(lj);
    expect(pakketVoor(p.naam, p.eind)).toBe(p);
  });

  it('elk moment heeft een titel voor elke oefening die de spiekkaart noemt', () => {
    for (const p of PAKKET_LIJST) {
      const i = lespaginaInhoud(p.eind);
      const genoemd = [...i.spiekkaart.fasen.flatMap((f) => f.oefeningen), ...i.spiekkaart.antwoorden.flatMap((a) => (a.waar === 'check' ? [] : [a.waar]))];
      for (const o of genoemd) expect(i.titels[o], `${p.moment}: ${o}`).toBeTruthy();
    }
  });

  it('geen emoji en geen "widget" in de teksten', () => {
    for (const p of PAKKET_LIJST) {
      const i = lespaginaInhoud(p.eind);
      const tekst = [i.lead, i.doelUitleg, i.kinderenUitleg, i.presenterUitleg, i.geen3dUitleg, ...Object.values(i.noot).flatMap((n) => [n.kop, n.tekst])].join(' ');
      expect(tekst).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(tekst.toLowerCase()).not.toContain('widget');
    }
  });
});

describe('presenterDelen', () => {
  it('splitst gewone tekst en toetsen', () => {
    expect(presenterDelen('Met {A} en {B}.')).toEqual([
      { tekst: 'Met ', toets: false },
      { tekst: 'A', toets: true },
      { tekst: ' en ', toets: false },
      { tekst: 'B', toets: true },
      { tekst: '.', toets: false },
    ]);
    expect(presenterDelen('zonder toets')).toEqual([{ tekst: 'zonder toets', toets: false }]);
    expect(presenterDelen('')).toEqual([]);
  });
});
