// ── Een doel toevoegen aan het leerplan van een cursus ──────────────────────
//
// Het venster achter "Doel toevoegen" in de cursuseditor (pakket NC-5, docs/NIEUWE-CURSUS.md § 6.1 punt 3). De ingang "Nieuwe
// cursus" maakt een leerplan met alleen de gekozen doelen; hier neemt de leerkracht er later een officieel doel van
// hetzelfde vak (of een competentie van hetzelfde beroep) bij. De regels zitten in `lib/leerplanUitbreiden.ts`: geen
// bestaand doel verandert van code, en een leerplan dat een andere cursus ook gebruikt, wordt eerst gekopieerd.
//
// Het venster laadt zijn eigen gegevens (`doelToevoegenLaden.ts`) en bewaart het leerplan (`doelToevoegenBewaar.ts`). De
// cursus zelf wijzigt de editor: `onKlaar` zet het nieuwe `curriculumId` via zijn eigen bewaarmotor en geeft terug of dat
// lukte. Een eigen chunk: de editor laadt het pas bij de klik.

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { getCourses } from '../../lib/courses';
import type { Course } from '../../lib/courseTypes';
import { deleteCurriculum, getCurriculum, saveCurriculum } from '../../lib/curriculum';
import type { Curriculum } from '../../lib/curriculumTypes';
import { uitbreidenVoorCursus, type UitbreidSoort } from '../../lib/leerplanUitbreiden';
import { doelPastBijZoek, zoekTermen } from '../../lib/minimumdoelenBron';
import {
  ANDERE_CURSUS_BLIJFT, ALLE_COMPETENTIES_AL_IN_CURSUS, ALLE_DOELEN_AL_IN_CURSUS, COMPETENTIE_TOEVOEGEN_INLEIDING, DOEL_TOEVOEGEN_INLEIDING,
  DOEL_TOEVOEGEN_KOP, DOELEN_LADEN, FOUT_DOELEN_LADEN, FOUT_KIES_EEN_COMPETENTIE, FOUT_KIES_EEN_DOEL, FOUT_LEERPLAN_INTUSSEN_GEWIJZIGD,
  FOUT_TOEVOEGEN_CURSUS, FOUT_TOEVOEGEN_OPSLAG,
  KNOP_ANNULEREN, KNOP_SLUITEN, KNOP_TOEVOEGEN, ZOEK_IN_DOELEN, competentiesTeller, competentiesToegevoegd, doelenToegevoegd, geenDoelenBijZoek, toevoegenTeller,
} from '../../lib/nieuweCursusTeksten';
import { useLaadstand } from '../../lib/useLaadstand';
import { FoutBericht, LaadBericht } from '../curriculum/LaadStatus';
import { Modal } from '../ui';
import { bewaarUitbreiding } from './doelToevoegenBewaar';
import { laadUitbreiding } from './doelToevoegenLaden';
import '../../styles/doeltoevoegen.css';

/** Wat de editor krijgt na het bewaren van het uitgebreide leerplan. */
export interface DoelToevoegenUitkomst {
  /** Het bewaarde leerplan (bij een kopie met een nieuw id). */
  leerplan: Curriculum;
  toegevoegd: number;
  /** Een andere cursus gebruikte hetzelfde leerplan: dit is een kopie voor deze cursus. */
  kopie: boolean;
  soort: UitbreidSoort;
  /** De zin voor de melding na het toevoegen (bij een kopie met de uitleg over de andere cursus). */
  melding: string;
}

/** Meer dan dit aantal kandidaten: er komt een zoekveld. */
const ZOEKVELD_VANAF = 12;

export function DoelToevoegen({ cursus, leerplan, onKlaar, onClose }: {
  cursus: Course;
  leerplan: Curriculum;
  /** Zet het nieuwe `curriculumId` (bij een kopie) en bewaart de cursus; geeft terug of dat gelukt is. Sluit het venster zelf. */
  onKlaar: (uitkomst: DoelToevoegenUitkomst) => boolean;
  onClose: () => void;
}) {
  const zoekId = useId();
  const lijstRef = useRef<HTMLDivElement>(null);
  const { stand, opnieuw } = useLaadstand(`doel-toevoegen|${leerplan.id}`, () => laadUitbreiding(leerplan, cursus.doelgroep));
  const [gekozen, setGekozen] = useState<ReadonlySet<string>>(() => new Set());
  const [zoek, setZoek] = useState('');
  const [melding, setMelding] = useState('');

  const geladen = stand.status === 'klaar' ? stand.waarde : undefined;
  const kandidaten = useMemo(() => (geladen && geladen.soort !== 'niet' ? geladen.kandidaten : []), [geladen]);
  const competenties = geladen?.soort === 'competenties';
  const termen = useMemo(() => zoekTermen(zoek), [zoek]);
  const zichtbaar = useMemo(
    () => kandidaten.filter((k) => doelPastBijZoek({ code: '', tekst: k.tekst, rubriek: k.rubriek }, termen)),
    [kandidaten, termen],
  );
  // Per groep (vak of beroep), in de volgorde waarin ze voorkomen.
  const groepen = useMemo(() => {
    const uit = new Map<string, typeof zichtbaar>();
    for (const k of zichtbaar) uit.set(k.groep, [...(uit.get(k.groep) ?? []), k]);
    return [...uit];
  }, [zichtbaar]);

  // Tijdens het laden staat de focus op "Sluiten"; die knop verdwijnt zodra de lijst er is. Staat de focus dan nergens meer,
  // dan gaat ze naar het zoekveld of de lijst, zodat Tab binnen het venster blijft.
  const klaar = stand.status === 'klaar';
  useEffect(() => {
    if (!klaar) return undefined;
    const beeld = requestAnimationFrame(() => {
      const actief = document.activeElement;
      if (actief && actief !== document.body && actief.isConnected) return;
      (document.getElementById(zoekId) ?? lijstRef.current)?.focus();
    });
    return () => cancelAnimationFrame(beeld);
  }, [klaar, zoekId]);

  const wissel = (sleutel: string) => {
    setMelding('');
    setGekozen((vorige) => {
      const nieuw = new Set(vorige);
      if (nieuw.has(sleutel)) nieuw.delete(sleutel);
      else nieuw.add(sleutel);
      return nieuw;
    });
  };

  const toevoegen = () => {
    if (!geladen || geladen.soort === 'niet') return;
    if (gekozen.size === 0) {
      setMelding(competenties ? FOUT_KIES_EEN_COMPETENTIE : FOUT_KIES_EEN_DOEL);
      lijstRef.current?.focus();
      return;
    }
    // Het leerplan kan sinds het openen in een ander tabblad gewijzigd of gewist zijn. Dan zou bewaren die wijziging
    // overschrijven (of een gewist leerplan terugzetten): niets doen en het zeggen.
    const nu = getCurriculum(leerplan.id);
    if (!nu || nu.updatedAt !== leerplan.updatedAt) {
      setMelding(FOUT_LEERPLAN_INTUSSEN_GEWIJZIGD);
      return;
    }
    // De cursus zoals ze nu op het scherm staat, ook als haar leerplan nog niet bewaard is.
    const cursussen = [
      ...getCourses().filter((c) => c.id !== cursus.id).map((c) => ({ id: c.id, curriculumId: c.curriculumId })),
      { id: cursus.id, curriculumId: cursus.curriculumId },
    ];
    const r = uitbreidenVoorCursus({
      leerplan,
      cursusId: cursus.id,
      cursussen,
      sleutels: kandidaten.filter((k) => gekozen.has(k.sleutel)).map((k) => k.sleutel),
      gegevens: geladen.gegevens,
      titelKopie: `${leerplan.title} · ${cursus.title.trim() || 'mijn cursus'}`,
    });
    if (r.soort === 'probleem') {
      setMelding(r.tekst);
      return;
    }
    if (r.soort === 'ongewijzigd') {
      setMelding(r.reden === 'geen-keuze' ? (competenties ? FOUT_KIES_EEN_COMPETENTIE : FOUT_KIES_EEN_DOEL)
        : (competenties ? ALLE_COMPETENTIES_AL_IN_CURSUS : ALLE_DOELEN_AL_IN_CURSUS));
      return;
    }
    const klaarMelding = () => {
      const tekst = competenties ? competentiesToegevoegd(r.toegevoegd) : doelenToegevoegd(r.toegevoegd);
      return r.kopie ? `${tekst} ${ANDERE_CURSUS_BLIJFT}` : tekst;
    };
    let cursusMislukt = false;
    const uit = bewaarUitbreiding(
      {
        leerplan: r.leerplan,
        kopie: r.kopie,
        zetCursus: (bewaard) => {
          const gelukt = onKlaar({
            leerplan: bewaard, toegevoegd: r.toegevoegd, kopie: r.kopie, soort: geladen.soort as UitbreidSoort, melding: klaarMelding(),
          });
          cursusMislukt = !gelukt;
          return gelukt;
        },
      },
      { saveCurriculum, deleteCurriculum },
    );
    // Het leerplan niet bewaard: de opslag is vol. De cursus niet bewaard: dat kan ook een wijziging in een ander tabblad zijn.
    if (uit === 'mislukt') setMelding(cursusMislukt ? FOUT_TOEVOEGEN_CURSUS : FOUT_TOEVOEGEN_OPSLAG);
  };

  const sluitenKnop = <button type="button" className="btn btn-ghost" onClick={onClose}>{KNOP_SLUITEN}</button>;
  let inhoud: React.ReactNode;
  let voet: React.ReactNode = sluitenKnop;
  if (stand.status === 'laden') {
    inhoud = <LaadBericht tekst={DOELEN_LADEN} />;
  } else if (stand.status === 'fout') {
    inhoud = <FoutBericht fout={FOUT_DOELEN_LADEN} onOpnieuw={opnieuw} />;
  } else if (!geladen || geladen.soort === 'niet') {
    inhoud = <p role="alert">{geladen?.soort === 'niet' ? geladen.reden : FOUT_DOELEN_LADEN}</p>;
  } else if (kandidaten.length === 0) {
    inhoud = <p role="status">{competenties ? ALLE_COMPETENTIES_AL_IN_CURSUS : ALLE_DOELEN_AL_IN_CURSUS}</p>;
  } else {
    const teller = competenties ? competentiesTeller : toevoegenTeller;
    inhoud = (
      <>
        <p className="dt-inleiding">{competenties ? COMPETENTIE_TOEVOEGEN_INLEIDING : DOEL_TOEVOEGEN_INLEIDING}</p>
        {kandidaten.length > ZOEKVELD_VANAF && (
          <div className="field dt-zoek">
            <label htmlFor={zoekId}>{ZOEK_IN_DOELEN}</label>
            <input id={zoekId} type="search" className="input" value={zoek} onChange={(e) => setZoek(e.target.value)} />
          </div>
        )}
        <p className="dt-teller" role="status">{teller(gekozen.size, kandidaten.length)}</p>
        <div className="dt-lijst" ref={lijstRef} tabIndex={-1}>
          {groepen.map(([groep, rijen]) => (
            <fieldset key={groep} className="dt-groep">
              <legend>{groep}</legend>
              <ul className="dt-doelen">
                {rijen.map((k) => (
                  <li key={k.sleutel}>
                    <label className="dt-doel">
                      <input type="checkbox" checked={gekozen.has(k.sleutel)} onChange={() => wissel(k.sleutel)} />
                      <span className="dt-doel-tekst">
                        {k.rubriek && <small className="dt-doel-rubriek">{k.rubriek}</small>}
                        <span>{k.tekst}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          ))}
          {groepen.length === 0 && <p role="status">{geenDoelenBijZoek(zoek.trim())}</p>}
        </div>
        {melding && <p className="callout err dt-melding" role="alert">{melding}</p>}
      </>
    );
    voet = (
      <>
        <button type="button" className="btn btn-primary" onClick={toevoegen}>{KNOP_TOEVOEGEN}</button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>{KNOP_ANNULEREN}</button>
      </>
    );
  }

  return (
    <Modal title={DOEL_TOEVOEGEN_KOP} onClose={onClose} wide footer={voet}>
      {inhoud}
    </Modal>
  );
}
