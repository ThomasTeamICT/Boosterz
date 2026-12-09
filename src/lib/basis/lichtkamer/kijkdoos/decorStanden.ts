// Wat de decors van kleuter en 6de (het poppenhuis en het lichtlabo) per stand tekenen (LM-2, Z11 in
// docs/basisonderwijs/LICHTKAMER-MOMENTEN.md, 'Decorstanden').
//
// Zuiver: geen three.js, geen DOM. standen.ts blijft ongewijzigd (standen.test.ts legt die instellingen vast); dit
// bestand komt erbij voor wat alleen de nieuwe decors kennen. 'hoog' en 'midden' tekenen zoals het prototype; 'laag' laat
// het duurste werk weg: geen spiegelbeeld (Reflector), geen CubeCamera, geen puntschaduw, en kleinere texturen.

import type { Stand } from './standen';

export type DecorInstellingen = {
  /** Een echt spiegelbeeld (THREE.Reflector, een tweede keer de scène tekenen) of een glanzend materiaal met de omgevingskaart. */
  spiegels: 'reflector' | 'glans';
  /** Zijde van het doel van een Reflector, in pixels. */
  spiegelKaart: number;
  /** Een CubeCamera voor de bal en de staande spiegel (alleen opnieuw getekend als het licht verandert). */
  kubusCamera: boolean;
  /** Zijde van één vlak van de CubeCamera, in pixels. */
  kubusKaart: number;
  /** Zijde van de puntschaduw van het lampje (6 vlakken); 0 = geen puntschaduw. */
  puntSchaduw: number;
  /** Zijde van de spotschaduw van de kleine zaklamp in 'Wie maakt licht?'. */
  spotSchaduwKlein: number;
  /** De grootste zijde van een canvastextuur van het decor, in pixels. */
  maxTextuur: number;
};

const DECOR: Readonly<Record<Stand, DecorInstellingen>> = {
  // zoals het prototype (lk-kleuter.js r. 247, 768, 828, 896)
  hoog: { spiegels: 'reflector', spiegelKaart: 256, kubusCamera: true, kubusKaart: 128, puntSchaduw: 512, spotSchaduwKlein: 1024, maxTextuur: 512 },
  midden: { spiegels: 'reflector', spiegelKaart: 256, kubusCamera: true, kubusKaart: 128, puntSchaduw: 512, spotSchaduwKlein: 1024, maxTextuur: 512 },
  // voor trage toestellen en WebGL 1 zonder grafische kaart
  laag: { spiegels: 'glans', spiegelKaart: 0, kubusCamera: false, kubusKaart: 0, puntSchaduw: 0, spotSchaduwKlein: 512, maxTextuur: 256 },
};

export function decorInstellingenVoor(stand: Stand): DecorInstellingen {
  return DECOR[stand];
}

/** De maat van een canvastextuur binnen de grens van de stand: de verhouding blijft, nooit kleiner dan 1 pixel. */
export function textuurMaat(b: number, h: number, max: number): { b: number; h: number } {
  const grootste = Math.max(b, h);
  if (!(max > 0) || grootste <= max) return { b, h };
  const f = max / grootste;
  return { b: Math.max(1, Math.round(b * f)), h: Math.max(1, Math.round(h * f)) };
}
