// De welkomstbalk bovenaan de editor, één keer na "Nieuwe cursus" (docs/NIEUWE-CURSUS.md § 6.1 punt 8). Eigen chunk:
// de editor laadt ze lui, zodat zijn budget niet groeit.

import { InfoIcon } from '../icons';
import { KNOP_SLUITEN, WELKOM_BALK, WELKOM_BALK_ZONDER_DOELEN } from '../../lib/nieuweCursusTeksten';

/** `metDoelen`: de cursus heeft een leerplan; alleen dan klopt "je doelen staan er al bij". */
export function NieuwWelkom({ onSluit, metDoelen }: { onSluit: () => void; metDoelen: boolean }) {
  return (
    <div className="callout course-editor-welkom" role="status">
      <InfoIcon size={20} aria-hidden style={{ flex: 'none', marginTop: 1 }} />
      <div className="course-editor-alert-body">
        <p style={{ margin: '0 0 8px' }}>{metDoelen ? WELKOM_BALK : WELKOM_BALK_ZONDER_DOELEN}</p>
        <button type="button" className="btn btn-sm btn-ghost" onClick={onSluit}>{KNOP_SLUITEN}</button>
      </div>
    </div>
  );
}
