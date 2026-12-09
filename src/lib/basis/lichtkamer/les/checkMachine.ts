// De algemene check van de Lichtkamer: de lesmachine voor elke reeks checkvragen (kc1 tot kc3, 4c1 tot 4c3, 6c1 tot 6c3). Zuiver.
//
// Het eerste antwoord per vraag telt voor het bewijs. Daarna mag het kind de check nog eens proberen (een oefenronde):
// die antwoorden krijgen terugkoppeling, maar het bewijs verandert niet meer. `checkLes.ts` geeft de reeks van het 4de door.

import { juisteIndex, kijkCheckNa, type CheckUitkomst, type CheckVraag } from '../checks';
import type { BewijsMelding, BewijsStand } from './bewijsOntvanger';

export type CheckLesToestand = {
  /** Het eerste antwoord (index van de keuze) per vraag, voor altijd; dit is het bewijs. */
  eerste: readonly (number | null)[];
  /** De vraag die nu aan de beurt is; `aantal` betekent: klaar met deze ronde. */
  vraag: number;
  /** De antwoorden van deze ronde (in een oefenronde kunnen ze van de eerste verschillen). */
  antwoorden: readonly (number | null)[];
  oefenronde: boolean;
};

export type CheckLesActie = { type: 'kies'; keuze: number } | { type: 'volgende' } | { type: 'opnieuw' };

export interface CheckMachine {
  /** Het aantal vragen van de reeks. */
  readonly aantal: number;
  begin(): CheckLesToestand;
  /**
   * Begin na het herladen: staan alle checkvragen al in de bewijsstand, dan telt het eerste antwoord al, en begint de check
   * als oefenronde. De stand kent alleen juist of fout (met het foutpatroon), dus de keuze wordt daaruit teruggezocht: de
   * juiste optie, of de optie met dat foutpatroon.
   */
  beginUitStand(stand: BewijsStand): CheckLesToestand;
  reducer(t: CheckLesToestand, a: CheckLesActie): CheckLesToestand;
  huidigeVraag(t: CheckLesToestand): CheckVraag | null;
  isKlaar(t: CheckLesToestand): boolean;
  /** Het nakijken van het antwoord van deze ronde bij vraag `i` (null als ze nog niet beantwoord is). */
  uitkomstBij(t: CheckLesToestand, i: number): CheckUitkomst | null;
  /** In een oefenronde: wat het eerste antwoord van deze vraag was, met 'Je eerste antwoord telt: …'. Null in de eerste ronde of zonder eerder antwoord. */
  eersteAntwoordBij(t: CheckLesToestand, i: number): CheckUitkomst | null;
  /** De bewijzen: per beantwoorde vraag het eerste antwoord, ook als het kind daarna opnieuw probeert. */
  bewijzen(t: CheckLesToestand): BewijsMelding[];
}

export function maakCheckMachine(vragen: readonly CheckVraag[]): CheckMachine {
  const aantal = vragen.length;
  const leeg = (): (number | null)[] => vragen.map(() => null);
  const begin = (): CheckLesToestand => ({ eerste: leeg(), vraag: 0, antwoorden: leeg(), oefenronde: false });

  return {
    aantal,
    begin,
    beginUitStand(stand) {
      if (!vragen.every((v) => stand[v.id])) return begin();
      const eerste = vragen.map((v) => {
        const g = stand[v.id] as { juist: boolean; fout: string | null };
        if (g.juist) return juisteIndex(v);
        const i = v.opties.findIndex((o) => !o.juist && o.fout === g.fout);
        return i >= 0 ? i : v.opties.findIndex((o) => !o.juist);
      });
      return { eerste, vraag: 0, antwoorden: leeg(), oefenronde: true };
    },
    reducer(t, a) {
      switch (a.type) {
        case 'kies': {
          const v = vragen[t.vraag];
          // Klaar, al beantwoord (ook dubbel tikken) of geen bestaande keuze: niets.
          if (!v || t.antwoorden[t.vraag] !== null) return t;
          if (!Number.isInteger(a.keuze) || a.keuze < 0 || a.keuze >= v.opties.length) return t;
          const antwoorden = t.antwoorden.slice();
          antwoorden[t.vraag] = a.keuze;
          const eerste = t.eerste[t.vraag] === null ? t.eerste.map((e, i) => (i === t.vraag ? a.keuze : e)) : t.eerste;
          return { ...t, antwoorden, eerste };
        }
        case 'volgende':
          return t.vraag < aantal && t.antwoorden[t.vraag] !== null ? { ...t, vraag: t.vraag + 1 } : t;
        case 'opnieuw':
          // Alleen na de laatste vraag; het eerste antwoord blijft staan.
          return t.vraag >= aantal ? { ...t, vraag: 0, antwoorden: leeg(), oefenronde: true } : t;
        default:
          return t;
      }
    },
    huidigeVraag: (t) => vragen[t.vraag] ?? null,
    isKlaar: (t) => t.vraag >= aantal,
    uitkomstBij(t, i) {
      const v = vragen[i];
      const keuze = t.antwoorden[i];
      return v && keuze !== null && keuze !== undefined ? kijkCheckNa(v, keuze, false) : null;
    },
    eersteAntwoordBij(t, i) {
      const v = vragen[i];
      const keuze = t.eerste[i];
      return t.oefenronde && v && keuze !== null && keuze !== undefined ? kijkCheckNa(v, keuze, true) : null;
    },
    bewijzen(t) {
      const uit: BewijsMelding[] = [];
      vragen.forEach((v, i) => {
        const keuze = t.eerste[i];
        if (keuze === null || keuze === undefined) return;
        const b = kijkCheckNa(v, keuze).bewijs;
        uit.push({ id: v.id, juist: b.juist, fout: b.fout });
      });
      return uit;
    },
  };
}

/**
 * Wat de voorleesstem zegt bij een checkvraag. Bij de kleuters (`metKeuzes`) ook de keuzes: 'Welk ding maakt licht? De spiegel,
 * de kaars of de bal?' (lk.html, spreekCheck); bij de andere momenten alleen de vraag.
 */
export function spreekCheck(vraag: CheckVraag, metKeuzes: boolean): string {
  if (!metKeuzes) return vraag.vraag;
  const t = vraag.opties.map((o, i) => (i ? o.t.charAt(0).toLowerCase() + o.t.slice(1) : o.t));
  return `${vraag.vraag} ${t.length > 1 ? `${t.slice(0, -1).join(', ')} of ${t[t.length - 1]}` : t[0]}?`;
}
