// De bewijsontvanger voor het kindscherm: het geheugen van dit tabblad, gespiegeld naar de sessionStorage van het tabblad
// zodat herladen tijdens de les niets kost. Nooit de localStorage. De toegang staat in een try/catch (een privévenster of
// geblokkeerde opslag mag de les niet breken) en de stand blijft dan alleen in het geheugen.
//
// Per moment een eigen sleutel: het 4de houdt `wf.basis.lichtkamer.les.v1`, het 6de krijgt er '.einde-6de' achter. De kleuterhoek
// (een gedeeld toestel zonder naam) bewaart niets: geen spiegel naar de opslag, en `opnieuw()` maakt het geheugen leeg zodat het
// volgende kind niets van het vorige ziet (Z5 in docs/basisonderwijs/LICHTKAMER-MOMENTEN.md).
//
// De zuivere kant (samenvoegen, de tekst schrijven en lezen) staat in src/lib/basis/lichtkamer/les/bewijsOntvanger.ts.

import { useState } from 'react';
import type { LichtkamerMomentNaam } from '../../../lib/basis/bewijs/lichtkamerManifest';
import {
  LEGE_STAND,
  eersteTeltVoor,
  leesStand,
  maakGeheugenOntvanger,
  serialiseerStand,
  type BewijsStand,
  type GeheugenOntvanger,
} from '../../../lib/basis/lichtkamer/les';

/** De ene sleutel waaronder het kindscherm van het 4de zijn bewijs spiegelt. */
export const SESSIE_SLEUTEL = 'wf.basis.lichtkamer.les.v1';

/** De sleutel van een moment, of null voor de kleuterhoek: die bewaart niets. */
export function sessieSleutel(moment: LichtkamerMomentNaam = 'einde-4de'): string | null {
  if (moment === 'einde-kleuter') return null;
  return moment === 'einde-4de' ? SESSIE_SLEUTEL : `${SESSIE_SLEUTEL}.${moment}`;
}

export function leesSessie(moment: LichtkamerMomentNaam = 'einde-4de'): BewijsStand {
  const sleutel = sessieSleutel(moment);
  if (sleutel === null) return LEGE_STAND;
  try {
    return leesStand(window.sessionStorage.getItem(sleutel), moment);
  } catch {
    return LEGE_STAND;
  }
}

export function schrijfSessie(stand: BewijsStand, moment: LichtkamerMomentNaam = 'einde-4de'): void {
  const sleutel = sessieSleutel(moment);
  if (sleutel === null) return;
  try {
    window.sessionStorage.setItem(sleutel, serialiseerStand(stand));
  } catch {
    // Geen opslag of vol: de stand blijft in het geheugen.
  }
}

function wisSessie(moment: LichtkamerMomentNaam): void {
  const sleutel = sessieSleutel(moment);
  if (sleutel === null) return;
  try {
    window.sessionStorage.removeItem(sleutel);
  } catch {
    // niets
  }
}

/** Een ontvanger met geheugen die ook helemaal opnieuw kan beginnen. */
export interface KindBewijs extends GeheugenOntvanger {
  /** Wist alles wat ontvangen is (en de kopie in de opslag, als het moment er een heeft): het volgende kind begint leeg. */
  opnieuw(): void;
}

/**
 * Maakt de ontvanger van een moment. De aanroeper houdt hem vast (useKindBewijs doet dat per bezoek aan het scherm). De
 * ontvanger blijft dezelfde verwijzing na `opnieuw()`: alleen het geheugen erachter is nieuw.
 */
export function maakKindBewijs(moment: LichtkamerMomentNaam = 'einde-4de'): KindBewijs {
  const eersteTelt = eersteTeltVoor(moment);
  const bewaart = sessieSleutel(moment) !== null;
  const maak = (begin: BewijsStand): GeheugenOntvanger =>
    maakGeheugenOntvanger({ begin, eersteTelt, opWijziging: bewaart ? (s) => schrijfSessie(s, moment) : undefined });
  let binnen = maak(bewaart ? leesSessie(moment) : LEGE_STAND);
  return {
    geef: (melding) => binnen.geef(melding),
    stand: () => binnen.stand(),
    opnieuw() {
      wisSessie(moment);
      binnen = maak(LEGE_STAND);
    },
  };
}

/** Eén geheugenontvanger per bezoek aan het kindscherm; hij begint met wat het tabblad al bewaarde (niet bij de kleuters). */
export function useKindBewijs(moment: LichtkamerMomentNaam = 'einde-4de'): KindBewijs {
  const [ontvanger] = useState<KindBewijs>(() => maakKindBewijs(moment));
  return ontvanger;
}
