// De gegevens voor het venster "Een doel toevoegen" (docs/NIEUWE-CURSUS.md § 6.1 punt 3): wat de zuivere kern
// (`leerplanUitbreiden.ts`) nodig heeft om de kandidaten te tonen en later het leerplan uit te breiden. Alles wordt hier
// pas geladen, bij het openen van het venster, en met dezelfde laders als de wizard "Nieuwe cursus" en het scherm voor
// beroepskwalificaties. Niets hiervan zit in de editor of de hoofdbundel.

import { laadBk, laadBkIndex } from '../../lib/beroepskwalificatiesBron';
import type { BkBestand } from '../../lib/beroepskwalificaties';
import { bkMerkenVanIndex } from '../../lib/bkLeerplan';
import type { Curriculum } from '../../lib/curriculumTypes';
import { doelgroepenVan, type Doelgroep } from '../../lib/doelgroep';
import {
  kandidatenVoorUitbreiden, kanUitbreiden, type UitbreidGegevens, type UitbreidKandidaat, type UitbreidSoort,
} from '../../lib/leerplanUitbreiden';
import type { MinimumdoelenSetBestand } from '../../lib/minimumdoelen';
import { laadSet } from '../../lib/minimumdoelenBron';
import { FOUT_DOELEN_LADEN } from '../../lib/nieuweCursusTeksten';
import { bouwKader, richtingInfo, type RichtingKader } from '../../lib/richtingKader';
import { laadKaderGegevens, laadMatrix } from '../../lib/studierichtingenBron';

export type Geladen =
  | { soort: 'niet'; reden: string }
  | { soort: UitbreidSoort; gegevens: UitbreidGegevens; kandidaten: UitbreidKandidaat[] };

/** Vandaag als JJJJ-MM-DD op het toestel van de leerkracht (niet in UTC). */
function vandaagLokaal(): string {
  const nu = new Date();
  return `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, '0')}-${String(nu.getDate()).padStart(2, '0')}`;
}

/**
 * De kaders van de klassen van de cursus. Heeft de cursus geen doelgroep, of staat een klas niet (meer) in de matrix, dan
 * `undefined`: de kern toont dan alle doelen van de sets van het leerplan.
 */
async function laadKaders(doelgroep: Doelgroep | undefined): Promise<RichtingKader[] | undefined> {
  const klassen = doelgroepenVan(doelgroep);
  if (klassen.length === 0) return undefined;
  const matrix = await laadMatrix();
  const vandaag = vandaagLokaal();
  const infos = klassen.map((k) => richtingInfo(matrix, k.groep, vandaag));
  if (infos.some((i) => i === undefined)) return undefined;
  return Promise.all(klassen.map(async (k, i) => {
    const { regel, bestand, index } = await laadKaderGegevens(k.groep);
    const info = infos[i];
    if (!info) throw new Error(FOUT_DOELEN_LADEN);
    return bouwKader(bestand, regel, index.sets, { groep: k.groep, jaar: k.jaar, soort: k.soort, onderdeel: k.onderdeel }, info);
  }));
}

/** Laadt wat nodig is en geeft de kandidaten. Gooit bij een laadfout (het venster toont dan "Opnieuw proberen"). */
export async function laadUitbreiding(leerplan: Curriculum, doelgroep: Doelgroep | undefined): Promise<Geladen> {
  const kan = kanUitbreiden(leerplan);
  if (kan.soort === 'niet') return { soort: 'niet', reden: kan.reden };

  if (kan.soort === 'minimumdoelen') {
    const kaders = await laadKaders(doelgroep);
    let gegevens: UitbreidGegevens = kaders ? { kaders } : {};
    let k = kandidatenVoorUitbreiden(leerplan, gegevens);
    if (k.soort === 'niet') return { soort: 'niet', reden: k.reden };
    if (k.setsNodig.length > 0) {
      const lijst = await Promise.all(k.setsNodig.map((id) => laadSet(id)));
      const bestanden = new Map<string, MinimumdoelenSetBestand>(k.setsNodig.map((id, i) => [id, lijst[i]]));
      gegevens = { ...gegevens, bestanden };
      k = kandidatenVoorUitbreiden(leerplan, gegevens);
      if (k.soort === 'niet') return { soort: 'niet', reden: k.reden };
      if (k.setsNodig.length > 0) throw new Error(FOUT_DOELEN_LADEN);
    }
    return { soort: 'minimumdoelen', gegevens, kandidaten: k.kandidaten };
  }

  let k = kandidatenVoorUitbreiden(leerplan, {});
  if (k.soort === 'niet') return { soort: 'niet', reden: k.reden };
  const versies = k.bkNodig;
  const [lijst, index] = await Promise.all([Promise.all(versies.map((v) => laadBk(v))), laadBkIndex()]);
  const bestanden = new Map<string, BkBestand>();
  versies.forEach((v, i) => {
    const b = lijst[i];
    if (b) bestanden.set(v, b);
  });
  const gegevens: UitbreidGegevens = { bk: { bestanden, merken: bkMerkenVanIndex(index) } };
  k = kandidatenVoorUitbreiden(leerplan, gegevens);
  if (k.soort === 'niet') return { soort: 'niet', reden: k.reden };
  if (k.bkNodig.length > 0) throw new Error(FOUT_DOELEN_LADEN);
  return { soort: 'competenties', gegevens, kandidaten: k.kandidaten };
}
