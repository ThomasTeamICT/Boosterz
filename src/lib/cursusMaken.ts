// Eén bewaarkern voor een nieuwe cursus met (eventueel) een nieuw leerplan (docs/NIEUWE-CURSUS.md § 6.1 punt 9).
//
// De volgorde is altijd dezelfde: eerst het leerplan bewaren (alleen als het nieuw is), dan de cursus bouwen en bewaren. Lukt
// de cursus niet, dan wordt het leerplan dat net nieuw bewaard werd weer gewist: er blijft nooit een los leerplan achter van
// een cursus die er niet kwam. Een leerplan dat er al stond, wordt nooit aangeraakt. Gebruikt door de wizard "Nieuwe cursus"
// en door de vensters "Nieuwe cursus voor een studierichting" en "Nieuwe cursus met deze doelen".
//
// Puur: de opslag komt van de aanroeper (in de app `saveCurriculum`, `deleteCurriculum` en `saveCourse`; in een test een
// nagebootste). Gooit nooit: een fout van de opslag of van `bouwCursus` wordt `onverwacht`.

import type { Course } from './courseTypes';
import type { Curriculum } from './curriculumTypes';
import { doelgroepVoorCursus, type Doelgroep } from './doelgroep';
import type { Handoff } from './handoff';

export interface Opslag {
  saveCurriculum(c: Curriculum): boolean;
  deleteCurriculum(id: string): void;
  saveCourse(c: Course): boolean;
}

/** Waarom bewaren niet lukte: het leerplan of de cursus kon niet bewaard worden (opslag vol), of iets onverwachts gooide. */
export type BewaarProbleem = 'leerplan' | 'cursus' | 'onverwacht';

/** Wist een leerplan dat net nieuw bewaard werd; een fout daarbij verandert niets aan de uitkomst. */
function draaiTerug(opslag: Opslag, id: string): void {
  try {
    opslag.deleteCurriculum(id);
  } catch {
    // Niets meer aan te doen: de aanroeper meldt al dat het niet lukte.
  }
}

/**
 * Bewaart alleen het leerplan, als het nieuw is (voor een start met Word, pdf of de AI: de cursus komt later). Een leerplan
 * dat al bestond, wordt niet opnieuw bewaard. Lukt het niet, dan staat er niets: een leerplan dat bij het gooien misschien
 * toch geschreven raakte, wordt weer gewist. Gooit nooit. (Een aanvulling op § 6.3.)
 */
export function bewaarLeerplan(
  o: { leerplan?: Curriculum; leerplanNieuw: boolean },
  opslag: Opslag,
): { ok: true } | { probleem: 'leerplan' | 'onverwacht' } {
  if (!o.leerplan || !o.leerplanNieuw) return { ok: true };
  try {
    return opslag.saveCurriculum(o.leerplan) ? { ok: true } : { probleem: 'leerplan' };
  } catch {
    draaiTerug(opslag, o.leerplan.id);
    return { probleem: 'onverwacht' };
  }
}

/**
 * Bewaart het leerplan (alleen als `leerplanNieuw`), bouwt dan de cursus (`bouwCursus`, pas nadat het leerplan bewaard is) en
 * bewaart ze. Uitkomsten:
 * - `{ cursus }`: alles bewaard; `cursus` is wat `bouwCursus` gaf.
 * - `leerplan`: het nieuwe leerplan kon niet bewaard worden; er is niets bewaard en `bouwCursus` is niet opgeroepen.
 * - `cursus`: de cursus kon niet bewaard worden; een nieuw leerplan is weer gewist.
 * - `onverwacht`: de opslag of `bouwCursus` gooide; een nieuw leerplan is weer gewist (ook als het gooien bij het bewaren van
 *   het leerplan zelf gebeurde).
 * Zonder leerplan, of met een leerplan dat al bestond, wordt er nooit een leerplan bewaard of gewist.
 */
export function bewaarLeerplanEnCursus(
  o: { leerplan?: Curriculum; leerplanNieuw: boolean; bouwCursus: () => Course },
  opslag: Opslag,
): { cursus: Course } | { probleem: BewaarProbleem } {
  const nieuwId = o.leerplan && o.leerplanNieuw ? o.leerplan.id : undefined;
  let geprobeerd = false;
  try {
    if (o.leerplan && o.leerplanNieuw) {
      geprobeerd = true;
      if (!opslag.saveCurriculum(o.leerplan)) return { probleem: 'leerplan' };
    }
    const cursus = o.bouwCursus();
    if (!opslag.saveCourse(cursus)) {
      if (nieuwId !== undefined) draaiTerug(opslag, nieuwId);
      return { probleem: 'cursus' };
    }
    return { cursus };
  } catch {
    if (nieuwId !== undefined && geprobeerd) draaiTerug(opslag, nieuwId);
    return { probleem: 'onverwacht' };
  }
}

/**
 * De overdracht naar de AI-cursusbouwer: geen bronmateriaal, de titel (getrimd), het leerplan met al zijn doelcodes en de
 * doelgroep van de cursus (`doelgroepVoorCursus`: zonder de velden van een leerplan; een ongeldige valt weg). `codes` geeft
 * andere doelcodes mee (het venster "Nieuwe cursus met deze doelen" geeft er geen: daar kiest de leerkracht in de
 * cursusbouwer; een aanvulling op § 6.3). Zonder leerplan geen `curriculumId` en geen `goalCodes`. Bewaren (`setHandoff`) doet
 * de aanroeper.
 */
export function overdrachtNaarAI(o: { titel: string; leerplan?: Curriculum; doelgroep?: Doelgroep; codes?: readonly string[] }): Handoff {
  const doelgroep = doelgroepVoorCursus(o.doelgroep);
  const goals = o.leerplan && Array.isArray(o.leerplan.goals) ? o.leerplan.goals : [];
  return {
    source: '',
    title: (typeof o.titel === 'string' ? o.titel : '').trim(),
    ...(o.leerplan ? { curriculumId: o.leerplan.id, goalCodes: o.codes ? [...o.codes] : goals.map((g) => g.code) } : {}),
    ...(doelgroep ? { doelgroep } : {}),
  };
}
