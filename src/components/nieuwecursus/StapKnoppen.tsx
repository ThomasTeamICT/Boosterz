import { KNOP_TERUG, KNOP_VERDER } from '../../lib/nieuweCursusTeksten';

/** "Terug" en "Verder" onderaan elke stap. Een submitknop als de stap een formulier is (Enter in een veld gaat dan verder). */
export function StapKnoppen({
  terug, verder, verderLabel = KNOP_VERDER, submit = false, uitgeschakeld = false, uitleg,
}: {
  terug?: () => void;
  verder: () => void;
  verderLabel?: string;
  submit?: boolean;
  uitgeschakeld?: boolean;
  /** Een korte zin naast de knop, bv. "Zonder doelen is er geen telling." */
  uitleg?: string;
}) {
  return (
    <div className="nc-knoppen">
      {terug ? <button type="button" className="btn btn-ghost" onClick={terug}>{KNOP_TERUG}</button> : <span />}
      <div className="nc-verder">
        {uitleg && <span className="nc-verder-uitleg">{uitleg}</span>}
        <button
          type={submit ? 'submit' : 'button'}
          className="btn btn-primary"
          disabled={uitgeschakeld}
          onClick={submit ? undefined : verder}
        >
          {verderLabel}
        </button>
      </div>
    </div>
  );
}
