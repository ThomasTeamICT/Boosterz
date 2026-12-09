// De decorstanden van poppenhuis en labo (LM-2): 'hoog' en 'midden' zoals het prototype, 'laag' zonder het duurste werk.
import { describe, expect, it } from 'vitest';
import { decorInstellingenVoor, textuurMaat } from './decorStanden';
import { STANDEN, instellingenVoor } from './standen';

describe('decorstanden', () => {
  it('hoog en midden tekenen zoals het prototype', () => {
    for (const s of ['hoog', 'midden'] as const) {
      expect(decorInstellingenVoor(s)).toEqual({
        spiegels: 'reflector',
        spiegelKaart: 256,
        kubusCamera: true,
        kubusKaart: 128,
        puntSchaduw: 512,
        spotSchaduwKlein: 1024,
        maxTextuur: 512,
      });
    }
  });

  it('laag: geen spiegelbeeld, geen CubeCamera, geen puntschaduw, texturen van 256 px', () => {
    const l = decorInstellingenVoor('laag');
    expect(l.spiegels).toBe('glans');
    expect(l.kubusCamera).toBe(false);
    expect(l.puntSchaduw).toBe(0);
    expect(l.spotSchaduwKlein).toBe(512);
    expect(l.maxTextuur).toBe(256);
  });

  it('elke stand heeft decorinstellingen, en de gewone standen blijven zoals ze waren', () => {
    for (const s of STANDEN) expect(decorInstellingenVoor(s)).toBeDefined();
    // standen.ts verandert niet: de schaduwkaart van de grote zaklamp blijft die van standen.ts
    expect(instellingenVoor('laag').schaduwKaart).toBe(1024);
    expect(instellingenVoor('midden').schaduwKaart).toBe(2048);
  });

  it('nooit groter dan de grens, nooit groter dan het origineel, de verhouding blijft', () => {
    expect(textuurMaat(512, 512, 512)).toEqual({ b: 512, h: 512 });
    expect(textuurMaat(512, 320, 256)).toEqual({ b: 256, h: 160 });
    expect(textuurMaat(256, 192, 256)).toEqual({ b: 256, h: 192 });
    expect(textuurMaat(128, 128, 256)).toEqual({ b: 128, h: 128 });
    expect(textuurMaat(256, 64, 256)).toEqual({ b: 256, h: 64 });
    expect(textuurMaat(512, 1, 256)).toEqual({ b: 256, h: 1 });
    expect(textuurMaat(300, 200, 0)).toEqual({ b: 300, h: 200 });
    expect(textuurMaat(300, 200, NaN)).toEqual({ b: 300, h: 200 });
  });
});
