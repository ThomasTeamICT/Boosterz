// De vraag "Geef je een algemeen vak of praktijk?" in stap 1 (NC-4). Dit bestand zit in een eigen lui chunk, omdat het weet welke
// richtingen beroepskwalificaties kunnen hebben (`kanBkHebben`); de pagina zelf haalt dat niet binnen.
//
// - Precies één klas die het kan: twee keuzerondjes, standaard "Een algemeen vak". Een andere keuze zet de doelen en de
//   competenties terug.
// - Meer klassen waarvan er een praktijk kan hebben: alleen de zin "Praktijk kan voor één klas tegelijk."
// - Anders niets.

import { useId } from 'react';
import { isPraktijk, praktijkKeuze, praktijkVraag } from '../../lib/nieuweCursusPraktijk';
import type { RichtingInfo } from '../../lib/richtingKader';
import { kanBkHebben } from '../../lib/richtingOverzicht';
import {
  PRAKTIJK_ALGEMEEN_TITEL, PRAKTIJK_ALGEMEEN_ZIN, PRAKTIJK_BEROEP_TITEL, PRAKTIJK_BEROEP_ZIN, PRAKTIJK_EEN_KLAS, PRAKTIJK_VRAAG,
} from '../../lib/nieuweCursusTeksten';
import type { StapProps } from './stapProps';

export function PraktijkVraag({ stand, zet, infos }: Pick<StapProps, 'stand' | 'zet'> & { infos: readonly RichtingInfo[] }) {
  const id = useId();
  const toon = praktijkVraag(stand.klassen.length, infos.map((info) => kanBkHebben(info)));
  const praktijk = isPraktijk(stand);

  if (toon === 'een-klas') return <p className="nc-melding nc-praktijk-een-klas" role="status">{PRAKTIJK_EEN_KLAS}</p>;
  if (toon !== 'vraag') return null;

  const opties = [
    { waarde: false, sleutel: 'algemeen', titel: PRAKTIJK_ALGEMEEN_TITEL, zin: PRAKTIJK_ALGEMEEN_ZIN },
    { waarde: true, sleutel: 'beroep', titel: PRAKTIJK_BEROEP_TITEL, zin: PRAKTIJK_BEROEP_ZIN },
  ];
  return (
    <fieldset className="nc-groep nc-keuzes nc-praktijk">
      <legend>{PRAKTIJK_VRAAG}</legend>
      {opties.map((o) => (
        <div key={o.sleutel} className={`nc-keuze${praktijk === o.waarde ? ' is-gekozen' : ''}`}>
          <label className="nc-keuze-rij">
            <input
              type="radio"
              name={`${id}-praktijk`}
              checked={praktijk === o.waarde}
              aria-describedby={`${id}-${o.sleutel}`}
              onChange={() => {
                const patch = praktijkKeuze(stand, o.waarde);
                if (patch) zet(patch);
              }}
            />
            <span className="nc-keuze-titel">{o.titel}</span>
          </label>
          <p className="nc-keuze-zin" id={`${id}-${o.sleutel}`}>{o.zin}</p>
        </div>
      ))}
    </fieldset>
  );
}
