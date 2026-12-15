// Stap 2 van "Nieuwe cursus": welk vak, en waarover? (docs/NIEUWE-CURSUS.md § 6.2)
//
// Onder het vak staat hoeveel officiële doelen we vonden; het onderwerp wordt de titel van de cursus. Bij praktijk (NC-4) komen
// de doelen uit het beroep van de klas, niet uit het vak: dan staat er geen telling en blijft het vak de titel.

import { useId, useState } from 'react';
import { FoutBericht } from '../curriculum/LaadStatus';
import { isPraktijk } from '../../lib/nieuweCursusPraktijk';
import {
  doelenGevonden, DOELEN_ZOEKEN, FOUT_DOELEN_LADEN, FOUT_VAK_LEEG, geenDoelenVoorVak, GEEN_OFFICIELE_DOELEN, ONDERWERP_VELD,
  ONDERWERP_VOORBEELD, VAK_HULP, VAK_VELD, VAK_VOORBEELD,
} from '../../lib/nieuweCursusTeksten';
import type { StapProps } from './stapProps';
import { StapKnoppen } from './StapKnoppen';

/** `vakGezocht`: het vak waarvoor de gegevens geladen zijn (vertraagd tijdens het typen). */
export function VakStap({ stand, zet, gegevens, terug, verder, vakGezocht }: StapProps & { vakGezocht: string }) {
  const id = useId();
  const [fout, setFout] = useState('');
  const vak = stand.vak.trim();
  const klaarVoorDitVak = vak !== '' && vakGezocht === vak;

  let telling: React.ReactNode = null;
  const praktijk = isPraktijk(stand);
  if (!stand.zonderKlas && !praktijk && vak !== '') {
    if (gegevens.klasOnbekend || (gegevens.status === 'klaar' && gegevens.geenOfficieleDoelen)) {
      telling = <p className="nc-melding">{GEEN_OFFICIELE_DOELEN}</p>;
    } else if (gegevens.matrix.status === 'fout') {
      telling = <FoutBericht fout={FOUT_DOELEN_LADEN} onOpnieuw={gegevens.opnieuwMatrix} />;
    } else if (gegevens.status === 'fout' && klaarVoorDitVak) {
      telling = <FoutBericht fout={FOUT_DOELEN_LADEN} onOpnieuw={gegevens.opnieuw} />;
    } else if (!klaarVoorDitVak || gegevens.status !== 'klaar' || !gegevens.doelen) {
      telling = <p className="nc-melding">{DOELEN_ZOEKEN}</p>;
    } else {
      const n = gegevens.doelen.doelen.filter((d) => !d.stem).length;
      telling = <p className="nc-melding">{gegevens.doelen.geenVak || n === 0 ? geenDoelenVoorVak(vak) : doelenGevonden(n, vak)}</p>;
    }
  }

  const gaVerder = () => {
    if (vak === '') {
      setFout(FOUT_VAK_LEEG);
      document.getElementById(`${id}-vak`)?.focus();
      return;
    }
    verder();
  };

  return (
    <form
      className="nc-stap-inhoud"
      noValidate
      onSubmit={(e) => { e.preventDefault(); gaVerder(); }}
    >
      <div className="field">
        <label htmlFor={`${id}-vak`}>{VAK_VELD}</label>
        <input
          id={`${id}-vak`}
          className="input"
          type="text"
          autoComplete="off"
          maxLength={80}
          value={stand.vak}
          aria-describedby={`${id}-vak-voorbeeld${fout ? ` ${id}-fout` : ''}`}
          aria-invalid={fout ? true : undefined}
          onChange={(e) => { setFout(''); zet({ vak: e.target.value, doelen: null, ...(praktijk ? {} : { competenties: null }) }); }}
        />
        <span className="hint" id={`${id}-vak-voorbeeld`}>{VAK_VOORBEELD}</span>
        {fout && <p className="nc-fout" id={`${id}-fout`} role="alert">{fout}</p>}
      </div>
      <div className="nc-telling" role="status" aria-live="polite">{telling}</div>

      <div className="field">
        <label htmlFor={`${id}-onderwerp`}>{ONDERWERP_VELD}</label>
        <input
          id={`${id}-onderwerp`}
          className="input"
          type="text"
          autoComplete="off"
          maxLength={120}
          value={stand.onderwerp}
          aria-describedby={`${id}-onderwerp-voorbeeld ${id}-onderwerp-hulp`}
          onChange={(e) => zet({ onderwerp: e.target.value })}
        />
        <span className="hint" id={`${id}-onderwerp-voorbeeld`}>{ONDERWERP_VOORBEELD}</span>
        <span className="hint" id={`${id}-onderwerp-hulp`}>{VAK_HULP}</span>
      </div>

      <StapKnoppen terug={terug} verder={gaVerder} submit />
    </form>
  );
}
