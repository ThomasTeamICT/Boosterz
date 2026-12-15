// Bewaren na "Een doel toevoegen" (docs/NIEUWE-CURSUS.md § 6.1 punt 3), in één vaste volgorde:
//
// - Met een kopie (een andere cursus gebruikt hetzelfde leerplan): eerst het nieuwe leerplan bewaren, dan de cursus op het
//   nieuwe id laten wijzen (`zetCursus`, door de editor, via zijn eigen bewaarmotor). Lukt de cursus niet, dan wordt het
//   nieuwe leerplan weer gewist: er blijft nooit een los leerplan achter.
// - Zonder kopie: het leerplan bewaren onder zijn eigen id (de cursus wijst er al naar); `zetCursus` laat de editor het
//   leerplan opnieuw lezen.
//
// Puur: de opslag komt van de aanroeper (in de app `saveCurriculum` en `deleteCurriculum`). Gooit nooit.

import type { Curriculum } from '../../lib/curriculumTypes';

export interface LeerplanOpslag {
  saveCurriculum(c: Curriculum): boolean;
  deleteCurriculum(id: string): void;
}

export type BewaarUitkomst = 'ok' | 'mislukt';

/**
 * `zetCursus` krijgt het bewaarde leerplan en geeft terug of de cursus bewaard is (`true`; bij een kopie wijst ze dan naar
 * het nieuwe id). Geeft ze `false`, dan wordt een nieuwe kopie weer gewist en blijft alles zoals het was. Een leerplan dat
 * al bestond (geen kopie) wordt bij een mislukte `zetCursus` niet teruggezet: er is dan niets gebeurd wat de cursus raakt.
 */
export function bewaarUitbreiding(
  o: { leerplan: Curriculum; kopie: boolean; zetCursus: (leerplan: Curriculum) => boolean },
  opslag: LeerplanOpslag,
): BewaarUitkomst {
  try {
    if (!opslag.saveCurriculum(o.leerplan)) {
      // Een kopie die half geschreven raakte, mag niet blijven staan.
      if (o.kopie) wis(opslag, o.leerplan.id);
      return 'mislukt';
    }
    if (!o.zetCursus(o.leerplan)) {
      if (o.kopie) wis(opslag, o.leerplan.id);
      return 'mislukt';
    }
    return 'ok';
  } catch {
    if (o.kopie) wis(opslag, o.leerplan.id);
    return 'mislukt';
  }
}

function wis(opslag: LeerplanOpslag, id: string): void {
  try {
    opslag.deleteCurriculum(id);
  } catch {
    // Niets meer aan te doen: de aanroeper meldt al dat het niet lukte.
  }
}
