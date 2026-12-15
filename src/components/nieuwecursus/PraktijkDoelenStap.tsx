// Stap 3 van "Nieuwe cursus" bij praktijk (NC-4): welke competenties behandel je? (docs/NIEUWE-CURSUS.md § 6.2)
//
// Dit bestand is licht: het wacht op de klas (de matrix) en laadt dan pas het deel met de competenties (`CompetentiesStap`, dat
// het zware onderdeel `BkKeuze` meebrengt) in een eigen chunk. Zo komt er niets van de beroepskwalificaties in de pagina zelf,
// en vraagt een leerkracht met een algemeen vak er nooit om. Lukt het laden van dat deel niet, dan staat er een melding met
// "Herlaad de pagina" (de keuzes staan in sessionStorage en blijven bewaard).

import { lazy, Suspense } from 'react';
import { FoutBericht, LaadBericht } from '../curriculum/LaadStatus';
import {
  COMPETENTIES_LADEN, FOUT_COMPETENTIES_DEEL, FOUT_COMPETENTIES_LADEN, GEEN_BEROEPSKWALIFICATIES, KNOP_HERLAAD, KNOP_VERDER_ZONDER_DOELEN,
  ZONDER_DOELEN_GEEN_TELLING,
} from '../../lib/nieuweCursusTeksten';
import { LuiGrens } from './LuiGrens';
import type { StapProps } from './stapProps';
import { StapKnoppen } from './StapKnoppen';

const CompetentiesStap = lazy(() => import('./CompetentiesStap').then((m) => ({ default: m.CompetentiesStap })));

export function PraktijkDoelenStap({ stand, zet, gegevens, terug, verder }: StapProps) {
  const info = gegevens.infos?.[0];

  /** Zonder competenties verder: een bewuste lege keuze (er komt dan geen leerplan). */
  const zonderDoelen = () => {
    zet({ competenties: {} });
    verder();
  };
  const uitweg = <StapKnoppen terug={terug} verder={zonderDoelen} verderLabel={KNOP_VERDER_ZONDER_DOELEN} uitleg={ZONDER_DOELEN_GEEN_TELLING} />;

  if (gegevens.matrix.status === 'fout') {
    return (
      <div className="nc-stap-inhoud">
        <FoutBericht fout={FOUT_COMPETENTIES_LADEN} onOpnieuw={gegevens.opnieuwMatrix} />
        {uitweg}
      </div>
    );
  }
  if (gegevens.klasOnbekend) {
    return (
      <div className="nc-stap-inhoud">
        <p className="nc-melding">{GEEN_BEROEPSKWALIFICATIES}</p>
        {uitweg}
      </div>
    );
  }
  if (!info) {
    return (
      <div className="nc-stap-inhoud">
        <LaadBericht tekst={COMPETENTIES_LADEN} />
        {uitweg}
      </div>
    );
  }
  const deelFout = (
    <div className="nc-stap-inhoud">
      <div className="callout err kz-fout" role="alert">
        <div className="kz-fout-tekst">
          <p>{FOUT_COMPETENTIES_DEEL}</p>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => window.location.reload()}>{KNOP_HERLAAD}</button>
        </div>
      </div>
      {uitweg}
    </div>
  );
  return (
    <LuiGrens fout={deelFout}>
      <Suspense fallback={<div className="nc-stap-inhoud"><LaadBericht tekst={COMPETENTIES_LADEN} />{uitweg}</div>}>
        <CompetentiesStap stand={stand} zet={zet} info={info} terug={terug} verder={verder} />
      </Suspense>
    </LuiGrens>
  );
}
