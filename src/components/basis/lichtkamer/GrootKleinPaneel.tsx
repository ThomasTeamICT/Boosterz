// Het paneel van 'Grote en kleine schaduw' (poppenhuis, einde kleuter): twee grote knoppen, 'Dichterbij' en 'Verder weg'
// voor de zaklamp. Slepen in de kijkdoos en de pijltjes omhoog en omlaag doen hetzelfde. Dun: elke tik is een actie van
// grootKleinReducer.

import type { Dispatch } from 'react';
import { MoveDownIcon, MoveUpIcon } from '../../icons';
import type { GrootKleinActie, GrootKleinLesToestand } from '../../../lib/basis/lichtkamer/les';
import { Terugkoppeling } from './LesOnderdelen';

export function GrootKleinPaneel({ t, dispatch }: { t: GrootKleinLesToestand; dispatch: Dispatch<GrootKleinActie> }) {
  const fb = t.terugkoppeling;
  return (
    <div className="b-lk-paneel">
      <div className="b-lk-acties">
        <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={() => dispatch({ type: 'stap', richting: 'dichter' })}>
          <MoveUpIcon size={22} aria-hidden="true" />
          Dichterbij
        </button>
        <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={() => dispatch({ type: 'stap', richting: 'verder' })}>
          <MoveDownIcon size={22} aria-hidden="true" />
          Verder weg
        </button>
      </div>
      {fb ? <Terugkoppeling soort={fb.soort} titel={fb.titel} uitleg={fb.uitleg} /> : <Terugkoppeling soort={null} />}
    </div>
  );
}
