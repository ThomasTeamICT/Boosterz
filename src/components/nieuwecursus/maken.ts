// De laatste stap van "Nieuwe cursus": wat de knop op het overzicht doet (docs/NIEUWE-CURSUS.md § 6.1 punt 6 en 9).
//
// Per startvorm:
// - lege opbouw of eigen oefeningen: het leerplan (als het nieuw is) en de cursus bewaren via de bewaarkern, en dan openen;
// - Word of pdf: alleen het leerplan bewaren; de importpagina krijgt klas, doelen en titel via de routerstate;
// - AI: alleen het leerplan bewaren en de overdracht klaarzetten voor de cursusbouwer.
//
// Dit bestand raakt de opslag van de app; alle beslissingen zitten in `src/lib` (nieuweCursus.ts, cursusMaken.ts).

import type { Course } from '../../lib/courseTypes';
import { saveCourse } from '../../lib/courses';
import { deleteCurriculum, getCurricula, saveCurriculum } from '../../lib/curriculum';
import { bewaarLeerplan, bewaarLeerplanEnCursus, overdrachtNaarAI, type BewaarProbleem, type Opslag } from '../../lib/cursusMaken';
import type { Doelgroep } from '../../lib/doelgroep';
import { setHandoff } from '../../lib/handoff';
import type { MinimumdoelenSetBestand } from '../../lib/minimumdoelen';
import {
  cursusTitel, cursusVoorWizard, doelgroepVoorWizard, leerplanVoorWizard, type WizardStand,
} from '../../lib/nieuweCursus';
import {
  cursusGemaakt, FOUT_ONVERWACHT, FOUT_OPSLAG_VOL, FOUT_OVERDRACHT_AI,
} from '../../lib/nieuweCursusTeksten';
import type { RichtingInfo, RichtingKader } from '../../lib/richtingKader';
import { getPrefs, getWidgets } from '../../lib/storage';

const OPSLAG: Opslag = { saveCurriculum, deleteCurriculum, saveCourse };

export type Uitkomst =
  | { soort: 'klaar'; cursusId: string; melding: string }
  | { soort: 'import'; state?: { nieuweCursus: { curriculumId: string; doelgroep?: Doelgroep; titel: string } } }
  | { soort: 'ai' }
  | { soort: 'probleem'; tekst: string };

function probleemTekst(p: BewaarProbleem): string {
  return p === 'onverwacht' ? FOUT_ONVERWACHT : FOUT_OPSLAG_VOL;
}

/** Het aantal verschillende doelcodes dat op de secties van de cursus staat. */
function aantalCodes(cursus: Course): number {
  const codes = new Set<string>();
  for (const h of cursus.chapters) for (const s of h.sections) for (const c of s.goalCodes ?? []) codes.add(c);
  return codes.size;
}

/** Voert de gekozen startvorm uit. Gooit nooit; wat misgaat komt terug als `probleem`. */
export function voerUit(
  stand: WizardStand,
  g: { infos: readonly RichtingInfo[]; kaders: readonly RichtingKader[]; bestanden: ReadonlyMap<string, MinimumdoelenSetBestand> },
): Uitkomst {
  try {
    const titel = cursusTitel(stand);
    const lp = leerplanVoorWizard({ stand, infos: g.infos, kaders: g.kaders, bestanden: g.bestanden, curricula: getCurricula() });
    if ('probleem' in lp) return { soort: 'probleem', tekst: lp.probleem };
    const leerplan = 'leerplan' in lp ? lp.leerplan : undefined;
    const nieuw = 'leerplan' in lp ? lp.nieuw : false;

    if (stand.begin === 'geraamte' || stand.begin === 'oefeningen') {
      const uitkomst = bewaarLeerplanEnCursus({
        leerplan,
        leerplanNieuw: nieuw,
        bouwCursus: () => cursusVoorWizard({ stand, leerplan, infos: g.infos, auteur: getPrefs().teacherName, oefeningen: getWidgets() }),
      }, OPSLAG);
      if ('probleem' in uitkomst) return { soort: 'probleem', tekst: probleemTekst(uitkomst.probleem) };
      const doelen = leerplan?.goals.length ?? 0;
      const gepland = Math.min(doelen, aantalCodes(uitkomst.cursus));
      return {
        soort: 'klaar',
        cursusId: uitkomst.cursus.id,
        melding: cursusGemaakt({ doelen, uitgewerkt: 0, gepland, nogNiet: doelen - gepland }),
      };
    }

    // Word, pdf of de AI: eerst het leerplan bewaren (als het nieuw is); de cursus komt in het volgende scherm.
    const bewaard = bewaarLeerplan({ leerplan, leerplanNieuw: nieuw }, OPSLAG);
    if ('probleem' in bewaard) return { soort: 'probleem', tekst: probleemTekst(bewaard.probleem) };
    const doelgroep = doelgroepVoorWizard(stand, g.infos);
    if (stand.begin === 'import') {
      return leerplan
        ? { soort: 'import', state: { nieuweCursus: { curriculumId: leerplan.id, ...(doelgroep ? { doelgroep } : {}), titel } } }
        : { soort: 'import' };
    }
    if (!setHandoff(overdrachtNaarAI({ titel, leerplan, doelgroep }))) {
      // Geen overdracht, dus geen cursusbouwer: een leerplan dat net nieuw bewaard werd, blijft niet achter.
      if (leerplan && nieuw) deleteCurriculum(leerplan.id);
      return { soort: 'probleem', tekst: FOUT_OVERDRACHT_AI };
    }
    return { soort: 'ai' };
  } catch {
    return { soort: 'probleem', tekst: FOUT_ONVERWACHT };
  }
}
