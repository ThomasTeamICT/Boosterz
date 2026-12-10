// 'Opnieuw (ander kind)' in de kleuterhoek: de knop die alles wist voor het volgende kind. Hij staat apart, onderaan en
// rechts, onder een streep en met 'Voor de leerkracht' erbij: ver van de knoppen waar een kleuter op tikt (beslissing van de
// eigenaar, 10 december 2026). De css staat in basis-lichtkamer-momenten.css (.b-lkm-wissel).

import { OPNIEUW_ANDER_KIND } from '../../../lib/basis/lichtkamer/les';
import { RetryIcon } from '../../icons';

export function AnderKind({ opnieuw }: { opnieuw: () => void }) {
  return (
    <div className="b-lkm-wissel">
      <p className="b-lkm-wissel-tekst">Voor de leerkracht</p>
      <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={opnieuw}>
        <RetryIcon size={20} aria-hidden="true" />
        {OPNIEUW_ANDER_KIND}
      </button>
    </div>
  );
}
