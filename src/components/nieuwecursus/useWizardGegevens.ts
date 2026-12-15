// De gegevens die de stappen van "Nieuwe cursus" nodig hebben, geladen met dezelfde laders als de schermen van de
// studierichtingen (docs/NIEUWE-CURSUS.md § 6.3):
//
// - de matrix van de klassen (`useRichtingGegevens`), altijd;
// - het kader van elke gekozen klas (`laadKaderGegevens` + `bouwKader`), vanaf de stap met het vak;
// - de bestanden met doelen van de sets die bij het vak passen (`useSetBestanden`).
//
// Geladen gegevens worden hier nooit bewaard (de bronmodules onthouden ze zelf). Alle logica staat in `src/lib`.

import { useMemo } from 'react';
import { useSetBestanden } from '../curriculum/samenstellen/useSetBestanden';
import type { MinimumdoelenSetBestand } from '../../lib/minimumdoelen';
import { doelenVoorWizard, type KlasKeuze, type WizardDoel } from '../../lib/nieuweCursus';
import { bouwKader, richtingInfo, type RichtingInfo, type RichtingKader } from '../../lib/richtingKader';
import { laadKaderGegevens } from '../../lib/studierichtingenBron';
import { useLaadstand, type Laadstand } from '../../lib/useLaadstand';
import { useRichtingGegevens } from '../richting/useRichtingGegevens';
import type { RichtingGegevens } from '../../lib/studierichtingenBron';

/** Een belofte die nooit klaar komt: zolang er niets te laden valt, blijft de stand "laden". */
const NOOIT = new Promise<never>(() => {});
const GEEN_BESTANDEN: ReadonlyMap<string, MinimumdoelenSetBestand> = new Map();

/** Vandaag als JJJJ-MM-DD op het toestel van de leerkracht (niet in UTC: 's avonds laat is het in België al een dag later). */
export function vandaagLokaal(): string {
  const nu = new Date();
  const maand = String(nu.getMonth() + 1).padStart(2, '0');
  const dag = String(nu.getDate()).padStart(2, '0');
  return `${nu.getFullYear()}-${maand}-${dag}`;
}

export interface WizardGegevens {
  /** De matrix van de klassen (en de index met minimumdoelen). */
  matrix: Laadstand<RichtingGegevens>;
  opnieuwMatrix: () => void;
  /** `infos[i]` hoort bij `klassen[i]`; `undefined` zolang de matrix laadt of als een klas er niet in staat. */
  infos: RichtingInfo[] | undefined;
  /** Een gekozen klas staat niet (meer) in de matrix. */
  klasOnbekend: boolean;
  /** Het geheel van kaders en doelen: laden, een fout met een melding, of klaar. */
  status: 'uit' | 'laden' | 'fout' | 'klaar';
  fout: string;
  /** Probeert opnieuw wat mislukte (de kaders en de sets). */
  opnieuw: () => void;
  kaders: RichtingKader[] | undefined;
  bestanden: ReadonlyMap<string, MinimumdoelenSetBestand>;
  /** Alleen als `status` 'klaar' is. */
  doelen: { doelen: WizardDoel[]; setsNodig: string[]; geenVak: boolean } | undefined;
  /** Geen enkel kader heeft officiële doelen (de koppeling geeft er geen voor deze klas). */
  geenOfficieleDoelen: boolean;
}

export function useWizardGegevens(o: {
  klassen: readonly KlasKeuze[];
  /** Het vak waarmee de sets gezocht worden (bij het typen vertraagd door de aanroeper). */
  vak: string;
  onderwerp: string;
  extraSets: readonly string[];
  vandaag: string;
  /** De kaders en de sets laden (vanaf de stap met het vak). */
  nodig: boolean;
}): WizardGegevens {
  const { stand: matrix, opnieuw: opnieuwMatrix } = useRichtingGegevens();
  const klassenSleutel = o.klassen.map((k) => `${k.groep}|${k.jaar ?? ''}|${k.soort}|${k.onderdeel ?? ''}`).join(';');

  const matrixBestand = matrix.status === 'klaar' ? matrix.waarde.matrix : undefined;
  const lijst = useMemo(() => {
    if (!matrixBestand) return undefined;
    return o.klassen.map((k) => richtingInfo(matrixBestand, k.groep, o.vandaag));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matrixBestand, klassenSleutel, o.vandaag]);
  const klasOnbekend = lijst !== undefined && lijst.some((i) => i === undefined);
  const infos = lijst !== undefined && !klasOnbekend ? (lijst as RichtingInfo[]) : undefined;

  const kaderNodig = o.nodig && infos !== undefined && infos.length > 0;
  const { stand: kaderStand, opnieuw: opnieuwKaders } = useLaadstand<RichtingKader[]>(
    `wizard-kaders|${kaderNodig ? '1' : '0'}|${klassenSleutel}`,
    async () => {
      if (!kaderNodig || !infos) return NOOIT;
      return Promise.all(o.klassen.map(async (k, i) => {
        const { regel, bestand, index } = await laadKaderGegevens(k.groep);
        return bouwKader(bestand, regel, index.sets, { groep: k.groep, jaar: k.jaar, soort: k.soort, onderdeel: k.onderdeel }, infos[i]);
      }));
    },
  );
  const kaders = kaderStand.status === 'klaar' && kaderNodig ? kaderStand.waarde : undefined;

  const extraSleutel = o.extraSets.join('|');
  // Alle sets die bij het vak passen, los van wat al geladen is: de lijst groeit niet en krimpt niet terwijl er geladen wordt.
  const setIds = useMemo(() => {
    if (!kaders) return [];
    return doelenVoorWizard({ kaders, bestanden: GEEN_BESTANDEN, vak: o.vak, onderwerp: '', extraSets: o.extraSets }).setsNodig;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kaders, o.vak, extraSleutel]);
  const sets = useSetBestanden(setIds);

  const doelen = useMemo(() => {
    if (!kaders) return undefined;
    return doelenVoorWizard({ kaders, bestanden: sets.bestanden, vak: o.vak, onderwerp: o.onderwerp, extraSets: o.extraSets });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kaders, sets.bestanden, o.vak, o.onderwerp, extraSleutel]);

  let status: WizardGegevens['status'] = 'uit';
  let fout = '';
  if (kaderNodig) {
    if (kaderStand.status === 'fout') {
      status = 'fout';
      fout = kaderStand.fout;
    } else if (kaderStand.status === 'laden') {
      status = 'laden';
    } else {
      const stands = setIds.map((id) => sets.stand(id));
      const mislukt = stands.find((s) => s.status === 'fout');
      if (mislukt && mislukt.status === 'fout') {
        status = 'fout';
        fout = mislukt.fout;
      } else if (stands.some((s) => s.status === 'laden')) {
        status = 'laden';
      } else {
        status = 'klaar';
      }
    }
  }

  const opnieuw = () => {
    opnieuwKaders();
    for (const id of setIds) if (sets.stand(id).status === 'fout') sets.opnieuw(id);
  };

  const geenOfficieleDoelen = status === 'klaar' && kaders !== undefined && kaders.every((k) => k.sets.length === 0);

  return {
    matrix, opnieuwMatrix, infos, klasOnbekend, status, fout, opnieuw, kaders,
    bestanden: sets.bestanden,
    doelen: status === 'klaar' ? doelen : undefined,
    geenOfficieleDoelen,
  };
}
