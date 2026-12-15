// Stap 5 van "Nieuwe cursus": klopt dit? (docs/NIEUWE-CURSUS.md § 6.2)
//
// Het overzicht met een "Wijzig" per regel (die gaat naar de stap en komt met "Verder" hier terug), de titel meteen
// aanpasbaar en de knop die de cursus maakt, het bestand laat kiezen of naar de AI-cursusbouwer gaat. Bij praktijk (NC-4) staat
// er "N competenties gekozen" met een uitklapper; de teksten van de competenties komen pas met het openen (lui geladen).

import { lazy, Suspense, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FoutBericht, LaadBericht } from '../curriculum/LaadStatus';
import { klasKort } from '../../lib/klasZoek';
import { cursusTitel, voorstelKeuze, type Stap } from '../../lib/nieuweCursus';
import { aantalCompetenties, isPraktijk } from '../../lib/nieuweCursusPraktijk';
import {
  BEGIN_AI_TITEL, BEGIN_GERAAMTE_TITEL, BEGIN_IMPORT_TITEL, BEGIN_OEFENINGEN_TITEL, competentiesGekozen, COMPETENTIES_LADEN, DOELEN_LADEN,
  doelenGekozen, FOUT_COMPETENTIES_TONEN, FOUT_DOELEN_LADEN, FOUT_KLASSEN_LADEN, FOUT_TITEL_LEEG, GEEN_KLAS, KLAS_NIET_GEVONDEN, KNOP_KIES_BESTAND, KNOP_MAAK_DE_CURSUS, KNOP_NAAR_AI, KNOP_TERUG, KNOP_WIJZIG, NA_HET_MAKEN,
  REGEL_BEGIN, REGEL_COMPETENTIES, REGEL_DOELEN, REGEL_KLAS, REGEL_TITEL, REGEL_VAK, TOON_DE_COMPETENTIES, TOON_DE_DOELEN, WIJZIG_NAAM, ZONDER_DOELEN_GEEN_TELLING,
} from '../../lib/nieuweCursusTeksten';
import { LuiGrens } from './LuiGrens';
import type { StapProps } from './stapProps';

const BEGIN_TITEL = {
  geraamte: BEGIN_GERAAMTE_TITEL,
  import: BEGIN_IMPORT_TITEL,
  oefeningen: BEGIN_OEFENINGEN_TITEL,
  ai: BEGIN_AI_TITEL,
} as const;

const KNOP = {
  geraamte: KNOP_MAAK_DE_CURSUS,
  oefeningen: KNOP_MAAK_DE_CURSUS,
  import: KNOP_KIES_BESTAND,
  ai: KNOP_NAAR_AI,
} as const;

/** De lijst met de gekozen competenties zit in een eigen lui chunk (ze brengt de bestanden van de beroepskwalificaties mee). */
const CompetentiesLijst = lazy(() => import('./CompetentiesLijst').then((m) => ({ default: m.CompetentiesLijst })));

function Wijzig({ stap, naam }: { stap: Stap; naam: string }) {
  return (
    <Link className="btn btn-ghost btn-sm" to={{ pathname: '/cursussen/nieuw', search: `?stap=${stap}&terug=klopt` }} aria-label={naam}>
      {KNOP_WIJZIG}
    </Link>
  );
}

export function KloptStap({
  stand, zet, gegevens, terug, maak, bezig, probleem,
}: Omit<StapProps, 'verder'> & { maak: () => void | Promise<void>; bezig: boolean; probleem: string }) {
  const id = useId();
  const [draft, setDraft] = useState(() => cursusTitel(stand));
  const [titelFout, setTitelFout] = useState('');
  const praktijk = isPraktijk(stand);
  const aantalComp = aantalCompetenties(stand.competenties);
  const [lijstOpen, setLijstOpen] = useState(false);

  const lijst = gegevens.doelen?.doelen;
  const gekozenDoelen = useMemo(() => {
    if (stand.zonderKlas || !lijst) return [];
    const sleutels = new Set(stand.doelen ?? voorstelKeuze(lijst));
    return lijst.filter((d) => sleutels.has(d.sleutel));
  }, [stand.zonderKlas, stand.doelen, lijst]);

  // Bij praktijk komen de keuzes uit het beroep van de klas: het maken wacht dan alleen op de klas zelf (de bestanden van de
  // beroepskwalificaties laadt "Maak de cursus" zelf).
  const bewustZonderDoelen = stand.zonderKlas || (praktijk ? aantalComp === 0 : stand.doelen !== null && stand.doelen.length === 0);
  // De lijst met klassen laadde niet, of een gekozen klas staat er niet (meer) in: dan komt er nooit een antwoord. Dat
  // geldt ook voor praktijk, die op de klas wacht. Geen eeuwig "laden", maar een fout met "Opnieuw proberen" of uitleg.
  const matrixFout = !bewustZonderDoelen && gegevens.matrix.status === 'fout';
  const klasOnbekend = !bewustZonderDoelen && !matrixFout && gegevens.klasOnbekend;
  const vast = matrixFout || klasOnbekend;
  const laden = !praktijk && !bewustZonderDoelen && !vast && gegevens.status !== 'klaar' && gegevens.status !== 'fout';
  const mislukt = !praktijk && !bewustZonderDoelen && !vast && gegevens.status === 'fout';
  const klaarOmTeMaken = praktijk ? gegevens.infos !== undefined : bewustZonderDoelen || gegevens.status === 'klaar';
  const klassen = stand.klassen.map((k) => klasKort(k));

  const klik = () => {
    if (draft.trim() === '') {
      setTitelFout(FOUT_TITEL_LEEG);
      document.getElementById(`${id}-titel`)?.focus();
      return;
    }
    void maak();
  };

  return (
    <div className="nc-stap-inhoud">
      <dl className="nc-overzicht">
        <div className="nc-regel">
          <dt>{REGEL_KLAS}</dt>
          <dd>{klassen.length > 0 ? klassen.join(', ') : GEEN_KLAS}</dd>
          <Wijzig stap="klas" naam={WIJZIG_NAAM.klas} />
        </div>
        <div className="nc-regel">
          <dt>{REGEL_VAK}</dt>
          <dd>{stand.vak.trim()}</dd>
          <Wijzig stap="vak" naam={WIJZIG_NAAM.vak} />
        </div>
        <div className="nc-regel nc-regel-titel">
          <dt><label htmlFor={`${id}-titel`}>{REGEL_TITEL}</label></dt>
          <dd>
            <input
              id={`${id}-titel`}
              className="input"
              type="text"
              maxLength={120}
              value={draft}
              aria-invalid={titelFout ? true : undefined}
              aria-describedby={titelFout ? `${id}-titel-fout` : undefined}
              onChange={(e) => { setDraft(e.target.value); setTitelFout(''); zet({ titel: e.target.value }); }}
            />
            {titelFout && <p className="nc-fout" id={`${id}-titel-fout`} role="alert">{titelFout}</p>}
          </dd>
        </div>
        <div className="nc-regel">
          <dt>{praktijk ? REGEL_COMPETENTIES : REGEL_DOELEN}</dt>
          <dd>
            {praktijk && (
              <>
                {aantalComp === 0 && ZONDER_DOELEN_GEEN_TELLING}
                {aantalComp > 0 && (
                  <>
                    <span>{competentiesGekozen(aantalComp)}</span>
                    <details className="nc-meer nc-toon" onToggle={(e) => setLijstOpen(e.currentTarget.open)}>
                      <summary>{TOON_DE_COMPETENTIES}</summary>
                      {lijstOpen && (
                        <LuiGrens fout={<p className="nc-melding">{FOUT_COMPETENTIES_TONEN}</p>}>
                          <Suspense fallback={<LaadBericht tekst={COMPETENTIES_LADEN} />}>
                            <CompetentiesLijst competenties={stand.competenties} />
                          </Suspense>
                        </LuiGrens>
                      )}
                    </details>
                  </>
                )}
              </>
            )}
            {!praktijk && laden && <LaadBericht tekst={DOELEN_LADEN} />}
            {!praktijk && !laden && !mislukt && !vast && gekozenDoelen.length === 0 && ZONDER_DOELEN_GEEN_TELLING}
            {!praktijk && !laden && !mislukt && !vast && gekozenDoelen.length > 0 && (
              <>
                <span>{doelenGekozen(gekozenDoelen.length)}</span>
                <details className="nc-meer nc-toon">
                  <summary>{TOON_DE_DOELEN}</summary>
                  <ul className="nc-doellijst">
                    {gekozenDoelen.map((d) => <li key={d.sleutel}>{d.tekst}</li>)}
                  </ul>
                </details>
              </>
            )}
          </dd>
          {!stand.zonderKlas && <Wijzig stap="doelen" naam={praktijk ? WIJZIG_NAAM.competenties : WIJZIG_NAAM.doelen} />}
        </div>
        <div className="nc-regel">
          <dt>{REGEL_BEGIN}</dt>
          <dd>{BEGIN_TITEL[stand.begin]}</dd>
          <Wijzig stap="begin" naam={WIJZIG_NAAM.begin} />
        </div>
      </dl>

      {mislukt && <FoutBericht fout={FOUT_DOELEN_LADEN} onOpnieuw={gegevens.opnieuw} />}
      {matrixFout && <FoutBericht fout={FOUT_KLASSEN_LADEN} onOpnieuw={gegevens.opnieuwMatrix} />}
      {klasOnbekend && <p className="nc-melding" role="status">{KLAS_NIET_GEVONDEN}</p>}
      {probleem && <p className="nc-fout" role="alert">{probleem}</p>}

      <div className="nc-knoppen">
        <button type="button" className="btn btn-ghost" onClick={terug}>{KNOP_TERUG}</button>
        <div className="nc-verder">
          <button type="button" className="btn btn-primary btn-lg" disabled={!klaarOmTeMaken || bezig} onClick={klik}>
            {KNOP[stand.begin]}
          </button>
        </div>
      </div>
      {(stand.begin === 'geraamte' || stand.begin === 'oefeningen') && <p className="nc-uitleg">{NA_HET_MAKEN}</p>}
    </div>
  );
}
