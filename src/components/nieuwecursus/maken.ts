// De laatste stap van "Nieuwe cursus": wat de knop op het overzicht doet (docs/NIEUWE-CURSUS.md § 6.1 punt 6 en 9).
//
// Per startvorm:
// - lege opbouw of eigen oefeningen: het leerplan (als het nieuw is) en de cursus bewaren via de bewaarkern, en dan openen;
// - Word of pdf: alleen het leerplan bewaren; de importpagina krijgt klas, doelen en titel via de routerstate (de klas en de
//   titel ook als er geen doelen zijn; zonder klas en zonder doelen gaat er niets mee);
// - AI: alleen het leerplan bewaren en de overdracht klaarzetten voor de cursusbouwer.
//
// Praktijk (NC-4) volgt het recept van `maakMetBk` in het venster van de studierichtingen: eerst de bestanden van de
// beroepskwalificaties laden (lui, pas nu), dan `leerplanVoorKeuze` (hergebruiken of een nieuw nagekeken leerplan) en
// `cursusVoorBk`; daarna dezelfde bewaarkern als bij een algemeen vak.
//
// Dit bestand raakt de opslag van de app; alle beslissingen zitten in `src/lib` (nieuweCursus.ts, nieuweCursusPraktijk.ts,
// cursusMaken.ts). Het zware deel van de beroepskwalificaties wordt nooit statisch geïmporteerd.

import type { Course } from '../../lib/courseTypes';
import { saveCourse } from '../../lib/courses';
import { deleteCurriculum, getCurricula, saveCurriculum } from '../../lib/curriculum';
import type { Curriculum } from '../../lib/curriculumTypes';
import { bewaarLeerplan, bewaarLeerplanEnCursus, overdrachtNaarAI, type BewaarProbleem, type Opslag } from '../../lib/cursusMaken';
import type { Doelgroep } from '../../lib/doelgroep';
import { setHandoff } from '../../lib/handoff';
import type { MinimumdoelenSetBestand } from '../../lib/minimumdoelen';
import {
  cursusAfwerken, cursusTitel, cursusVoorWizard, doelgroepVoorWizard, leerplanVoorWizard, type WizardStand,
} from '../../lib/nieuweCursus';
import { competentieSelectie, isPraktijk, leerplanUitKeuze } from '../../lib/nieuweCursusPraktijk';
import {
  cursusGemaakt, cursusGemaaktPraktijk, FOUT_COMPETENTIES_LADEN, FOUT_ONVERWACHT, FOUT_OPSLAG_VOL, FOUT_OVERDRACHT_AI,
} from '../../lib/nieuweCursusTeksten';
import type { RichtingInfo, RichtingKader } from '../../lib/richtingKader';
import { getPrefs, getWidgets } from '../../lib/storage';

const OPSLAG: Opslag = { saveCurriculum, deleteCurriculum, saveCourse };

export type Uitkomst =
  | { soort: 'klaar'; cursusId: string; melding: string }
  | { soort: 'import'; state?: { nieuweCursus: { curriculumId?: string; doelgroep?: Doelgroep; titel: string } } }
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

/** Wat de stappen samen opleveren vóór er iets bewaard wordt: het leerplan (of geen), en hoe de cursus eruit komt te zien. */
interface Voorbereid {
  leerplan?: Curriculum;
  /** Het leerplan is nog niet bewaard. */
  nieuw: boolean;
  bouwCursus: () => Course;
  /** Waarover de melding na het maken gaat. */
  eenheid: 'doelen' | 'competenties';
}

/** Een algemeen vak: de gekozen minimumdoelen worden een leerplan, de cursus komt van `cursusVoorWizard`. */
function voorbereidAlgemeen(
  stand: WizardStand,
  g: { infos: readonly RichtingInfo[]; kaders: readonly RichtingKader[]; bestanden: ReadonlyMap<string, MinimumdoelenSetBestand> },
): Voorbereid | { tekst: string } {
  const lp = leerplanVoorWizard({ stand, infos: g.infos, kaders: g.kaders, bestanden: g.bestanden, curricula: getCurricula() });
  if ('probleem' in lp) return { tekst: lp.probleem };
  const leerplan = 'leerplan' in lp ? lp.leerplan : undefined;
  return {
    leerplan,
    nieuw: 'leerplan' in lp ? lp.nieuw : false,
    eenheid: 'doelen',
    bouwCursus: () => cursusVoorWizard({ stand, leerplan, infos: g.infos, auteur: getPrefs().teacherName, oefeningen: getWidgets() }),
  };
}

/**
 * Praktijk: de gekozen competenties van de beroepskwalificaties worden een nagekeken leerplan (`leerplanVoorKeuze`, dat een
 * leerplan met precies deze competenties hergebruikt), de cursus komt van `cursusVoorBk` met een geraamte. Zonder gekozen
 * competentie is er geen leerplan (dan laadt er niets) en komt de cursus van `cursusVoorWizard` met alleen de doelgroep. Lukt het
 * laden niet, dan is er niets bewaard.
 */
async function voorbereidPraktijk(
  stand: WizardStand,
  g: { infos: readonly RichtingInfo[] },
  titel: string,
): Promise<Voorbereid | { tekst: string }> {
  const selectie = competentieSelectie(stand.competenties);
  const auteur = getPrefs().teacherName;
  if (selectie.size === 0) {
    return {
      nieuw: false,
      eenheid: 'competenties',
      bouwCursus: () => cursusVoorWizard({ stand, infos: g.infos, auteur, oefeningen: getWidgets() }),
    };
  }
  const info = g.infos[0];
  const doelgroep = doelgroepVoorWizard(stand, g.infos);
  if (!info || !doelgroep) return { tekst: FOUT_ONVERWACHT };

  let deel: typeof import('../richting/bk/BkKeuze');
  let gegevens: Awaited<ReturnType<typeof import('../richting/bk/BkKeuze').laadBkGegevens>>;
  try {
    deel = await import('../richting/bk/BkKeuze');
    gegevens = await deel.laadBkGegevens([...selectie.keys()]);
  } catch {
    return { tekst: FOUT_COMPETENTIES_LADEN };
  }
  if (gegevens.ontbreekt.length > 0) return { tekst: FOUT_COMPETENTIES_LADEN };

  const r = leerplanUitKeuze(deel.leerplanVoorKeuze({
    info, doelgroep, vak: stand.vak.trim(), selectie, gegevens, curricula: getCurricula(),
  }));
  if ('probleem' in r) return { tekst: r.probleem };
  const { leerplan } = r;
  return {
    leerplan,
    nieuw: r.nieuw,
    eenheid: 'competenties',
    bouwCursus: () => cursusAfwerken(
      deel.cursusVoorBk({ titel, auteur, doelgroep, leerplan, bestanden: gegevens.bestanden, start: 'geraamte' }),
      stand,
      getWidgets(),
    ),
  };
}

/**
 * Voert de gekozen startvorm uit. Gooit nooit; wat misgaat komt terug als `probleem`. Asynchroon omdat praktijk eerst de
 * bestanden van de beroepskwalificaties laadt; een algemeen vak is meteen klaar.
 */
export async function voerUit(
  stand: WizardStand,
  g: { infos: readonly RichtingInfo[]; kaders: readonly RichtingKader[]; bestanden: ReadonlyMap<string, MinimumdoelenSetBestand> },
): Promise<Uitkomst> {
  try {
    const titel = cursusTitel(stand);
    const v = isPraktijk(stand) ? await voorbereidPraktijk(stand, g, titel) : voorbereidAlgemeen(stand, g);
    if ('tekst' in v) return { soort: 'probleem', tekst: v.tekst };
    const { leerplan, nieuw, bouwCursus } = v;

    if (stand.begin === 'geraamte' || stand.begin === 'oefeningen') {
      const uitkomst = bewaarLeerplanEnCursus({ leerplan, leerplanNieuw: nieuw, bouwCursus }, OPSLAG);
      if ('probleem' in uitkomst) return { soort: 'probleem', tekst: probleemTekst(uitkomst.probleem) };
      const aantal = leerplan?.goals.length ?? 0;
      const gepland = Math.min(aantal, aantalCodes(uitkomst.cursus));
      const t = { uitgewerkt: 0, gepland, nogNiet: aantal - gepland };
      return {
        soort: 'klaar',
        cursusId: uitkomst.cursus.id,
        melding: v.eenheid === 'competenties' ? cursusGemaaktPraktijk({ competenties: aantal, ...t }) : cursusGemaakt({ doelen: aantal, ...t }),
      };
    }

    // Word, pdf of de AI: eerst het leerplan bewaren (als het nieuw is); de cursus komt in het volgende scherm.
    const bewaard = bewaarLeerplan({ leerplan, leerplanNieuw: nieuw }, OPSLAG);
    if ('probleem' in bewaard) return { soort: 'probleem', tekst: probleemTekst(bewaard.probleem) };
    const doelgroep = doelgroepVoorWizard(stand, g.infos);
    if (stand.begin === 'import') {
      // Ook zonder doelen gaan de klas en de titel mee: de beginstap belooft dat de klas meegaat.
      if (!leerplan && !doelgroep) return { soort: 'import' };
      return {
        soort: 'import',
        state: { nieuweCursus: { ...(leerplan ? { curriculumId: leerplan.id } : {}), ...(doelgroep ? { doelgroep } : {}), titel } },
      };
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
