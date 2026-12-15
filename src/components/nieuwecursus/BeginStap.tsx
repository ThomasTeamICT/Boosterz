// Stap 4 van "Nieuwe cursus": hoe begin je? (docs/NIEUWE-CURSUS.md § 6.2)
//
// Vier startvormen. De AI-keuze bestaat alleen met een AI-sleutel; "Met oefeningen die je al hebt" heeft een aanvinklijst van de
// eigen oefeningen (de voorbeelden van de app niet) en is uitgeschakeld zonder eigen oefeningen.

import { useId, useMemo, useState } from 'react';
import { hasAIKey } from '../../lib/ai';
import type { Begin } from '../../lib/nieuweCursus';
import {
  BEGIN_AI_TITEL, BEGIN_AI_ZIN, BEGIN_GERAAMTE_TITEL, BEGIN_GERAAMTE_ZIN, BEGIN_GERAAMTE_ZIN_ZONDER_KLAS, BEGIN_IMPORT_TITEL, BEGIN_IMPORT_ZIN,
  BEGIN_IMPORT_ZIN_ZONDER_KLAS, BEGIN_KOP,
  BEGIN_OEFENINGEN_GEEN, BEGIN_OEFENINGEN_TITEL, BEGIN_OEFENINGEN_ZIN, FOUT_KIES_OEFENING, KIES_OEFENINGEN,
} from '../../lib/nieuweCursusTeksten';
import { isExampleWidgetEntry } from '../../lib/startData';
import { getWidgets } from '../../lib/storage';
import { getTypeDef } from '../../widgets/registry';
import type { StapProps } from './stapProps';
import { StapKnoppen } from './StapKnoppen';

export function BeginStap({ stand, zet, terug, verder }: StapProps) {
  const id = useId();
  const [fout, setFout] = useState('');
  const metSleutel = hasAIKey();
  const eigen = useMemo(() => getWidgets().filter((w) => !isExampleWidgetEntry(w)), []);
  const geenOefeningen = eigen.length === 0;

  const opties: { waarde: Begin; titel: string; zin: string; uit?: boolean }[] = [
    { waarde: 'geraamte', titel: BEGIN_GERAAMTE_TITEL, zin: stand.zonderKlas ? BEGIN_GERAAMTE_ZIN_ZONDER_KLAS : BEGIN_GERAAMTE_ZIN },
    { waarde: 'import', titel: BEGIN_IMPORT_TITEL, zin: stand.zonderKlas ? BEGIN_IMPORT_ZIN_ZONDER_KLAS : BEGIN_IMPORT_ZIN },
    { waarde: 'oefeningen', titel: BEGIN_OEFENINGEN_TITEL, zin: geenOefeningen ? BEGIN_OEFENINGEN_GEEN : BEGIN_OEFENINGEN_ZIN, uit: geenOefeningen },
    ...(metSleutel ? [{ waarde: 'ai' as const, titel: BEGIN_AI_TITEL, zin: BEGIN_AI_ZIN }] : []),
  ];
  const gekozen: Begin = opties.some((o) => o.waarde === stand.begin && !o.uit) ? stand.begin : 'geraamte';

  const wisselOefening = (wid: string) => {
    setFout('');
    zet({ oefeningen: stand.oefeningen.includes(wid) ? stand.oefeningen.filter((x) => x !== wid) : [...stand.oefeningen, wid] });
  };

  const gaVerder = () => {
    if (gekozen !== stand.begin) zet({ begin: gekozen });
    if (gekozen === 'oefeningen' && stand.oefeningen.filter((w) => eigen.some((e) => e.id === w)).length === 0) {
      setFout(FOUT_KIES_OEFENING);
      document.getElementById(`${id}-oef-eerste`)?.focus();
      return;
    }
    verder();
  };

  return (
    <div className="nc-stap-inhoud">
      <fieldset className="nc-groep nc-keuzes">
        <legend className="sr-only">{BEGIN_KOP}</legend>
        {opties.map((o) => (
          <div key={o.waarde} className={`nc-keuze${gekozen === o.waarde ? ' is-gekozen' : ''}`}>
            <label className="nc-keuze-rij">
              <input
                type="radio"
                name={`${id}-begin`}
                value={o.waarde}
                checked={gekozen === o.waarde}
                disabled={o.uit}
                aria-describedby={`${id}-${o.waarde}-zin`}
                onChange={() => { setFout(''); zet({ begin: o.waarde }); }}
              />
              <span className="nc-keuze-titel">{o.titel}</span>
            </label>
            <p className="nc-keuze-zin" id={`${id}-${o.waarde}-zin`}>{o.zin}</p>
            {o.waarde === 'oefeningen' && gekozen === 'oefeningen' && (
              <fieldset className="nc-groep nc-oefeningen">
                <legend>{KIES_OEFENINGEN}</legend>
                <ul className="nc-doelen">
                  {eigen.map((w, i) => (
                    <li key={w.id}>
                      <label className="nc-doel">
                        <input
                          id={i === 0 ? `${id}-oef-eerste` : undefined}
                          type="checkbox"
                          checked={stand.oefeningen.includes(w.id)}
                          aria-describedby={fout ? `${id}-fout` : undefined}
                          onChange={() => wisselOefening(w.id)}
                        />
                        <span className="nc-doel-tekst">
                          <span>{w.title}</span>
                          <small className="nc-doel-rubriek">{getTypeDef(w.type).name}</small>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            )}
          </div>
        ))}
      </fieldset>
      {fout && <p className="nc-fout" id={`${id}-fout`} role="alert">{fout}</p>}
      <StapKnoppen terug={terug} verder={gaVerder} />
    </div>
  );
}
