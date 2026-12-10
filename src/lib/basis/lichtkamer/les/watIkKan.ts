// 'Wat ik al kan': per doel van het manifest een status uit de bewijzen van het kind. Zuiver.
// De vier standen (toont het, nog wankel, nog niet, nog geen bewijs) komen uit statusVoor van het bewijsmodel; op het
// scherm staan ze met een vorm én een woord, nooit alleen met een kleur. Het kind ziet (en bij de kleuters: hoort) op elk
// moment kindwoorden (STATUS_KINDWOORD); de stand zelf blijft dezelfde, en de leerkracht houdt elders de woorden van het
// bewijsmodel (STATUS_TEKST).

import { statusVoor, type BewijsStatus } from '../../bewijs/bewijs';
import { lichtkamerMoment, type LichtkamerMomentNaam } from '../../bewijs/lichtkamerManifest';
import { bewijsSleutel, maakBewijsIndex, type BewijsIndex } from '../../bewijs/pakket';
import { DOELKAART_K } from '../kleuter';
import { SPIEKKAART } from '../lesmateriaal';
import { DOELKAART_6 } from '../zesde';
import type { BewijsStand } from './bewijsOntvanger';

export type StatusVorm = 'toont' | 'wankel' | 'niet' | 'leeg';

/** De naam van de css-vorm (.b-lk-st-<vorm>) bij elke stand. */
export const STATUS_VORM: Readonly<Record<BewijsStatus, StatusVorm>> = {
  'toont-het': 'toont',
  'nog-wankel': 'wankel',
  'nog-niet': 'niet',
  'nog-geen-bewijs': 'leeg',
};

/**
 * De kindwoorden van 'Wat ik al kan' (beslissing van de eigenaar, 10 december 2026; het voorstel van vraag 9 in
 * docs/basisonderwijs/LICHTKAMER-APP.md): wat het kind ziet in plaats van de woorden van het bewijsmodel, op de drie
 * momenten dezelfde. Bij de kleuters sluit elk woord een voorgelezen zin af ("Ik weet welke dingen licht maken: ik kan
 * het."). Zonder bewijs staat er 'dat komt nog' en niet 'nog niet geprobeerd': het doel van de kring krijgt bij de kleuters
 * zijn bewijs alleen van de leerkracht, ook als het kind de oefening al deed.
 */
export const STATUS_KINDWOORD: Readonly<Record<BewijsStatus, string>> = {
  'toont-het': 'ik kan het',
  'nog-wankel': 'ik ben er bijna',
  'nog-niet': 'ik oefen nog',
  'nog-geen-bewijs': 'dat komt nog',
};

export type DoelRij = {
  /** Het nummer van het minimumdoel in de set. */
  id: string;
  /** De zin in kindertaal. */
  kind: string;
  status: BewijsStatus;
  /** Het kindwoord bij de status: 'ik kan het', 'ik ben er bijna', 'ik oefen nog' of 'dat komt nog'. */
  woord: string;
  vorm: StatusVorm;
};

/** De zin in kindertaal bij een doel, per moment: het 4de uit de spiekkaart, de kleuters en het 6de uit hun doelkaart. */
function kindZin(moment: LichtkamerMomentNaam, id: string): string {
  const kaart = moment === 'einde-kleuter' ? DOELKAART_K : moment === 'einde-6de' ? DOELKAART_6 : SPIEKKAART.doelen;
  return kaart.find((d) => d.id === id)?.kind ?? '';
}

const indexen = new Map<string, BewijsIndex>();
function indexVoor(moment: LichtkamerMomentNaam): BewijsIndex | null {
  const m = lichtkamerMoment(moment);
  if (!m) return null;
  let i = indexen.get(moment);
  if (!i) {
    i = maakBewijsIndex([m.manifest]);
    indexen.set(moment, i);
  }
  return i;
}

/** De rijen van 'Wat ik al kan' voor een moment, in de volgorde van de doelkaart. */
export function watIkKan(stand: BewijsStand, moment: LichtkamerMomentNaam = 'einde-4de'): DoelRij[] {
  const m = lichtkamerMoment(moment);
  const index = indexVoor(moment);
  if (!m || !index) return [];
  const geldend = new Map<string, { juist: boolean }>();
  for (const id of Object.keys(stand)) geldend.set(bewijsSleutel(m.manifest.pakket, id), { juist: (stand[id] as { juist: boolean }).juist });
  return m.doelen.map((doel) => {
    const status = statusVoor(doel, geldend, index);
    return {
      id: doel.id,
      kind: kindZin(moment, doel.id),
      status,
      woord: STATUS_KINDWOORD[status],
      vorm: STATUS_VORM[status],
    };
  });
}

/**
 * Wat de voorleesstem zegt bij een rij (kleuters, Z7): de zin in kindertaal, een dubbele punt en het woord bij de status,
 * bv. 'Ik weet welke dingen licht maken. Ik weet dat een spiegel licht terugkaatst: ik kan het.'
 */
export function rijVoorlezen(rij: DoelRij): string {
  return `${rij.kind.replace(/[.!?]\s*$/, '')}: ${rij.woord}.`;
}
