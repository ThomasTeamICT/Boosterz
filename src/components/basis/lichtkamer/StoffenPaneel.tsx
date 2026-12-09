// Het paneel van 'Stoffen in de lichtstraal' (lichtlabo, einde 6de): een stof kiezen, 10 lichtbolletjes verdelen (knoppen,
// niets typen), meten, de lichtmeters, de stoffen sorteren (keuzelijsten) en nakijken. Dun: elke tik is een actie van
// stoffenReducer. Eén vaste live-regio voor de teller: de rest van het paneel verandert niet van plaats, dus de focus blijft
// op dezelfde knop.

import type { Dispatch } from 'react';
import { GEDRAG, STOFFEN, type Gedrag } from '../../../lib/basis/lichtkamer';
import { VERDEEL_RIJEN, hoofdletter, metersVan, nogTeVerdelen, type StoffenActie, type StoffenToestand } from '../../../lib/basis/lichtkamer/les';
import { MoveDownIcon, MoveUpIcon } from '../../icons';
import { Terugkoppeling } from './LesOnderdelen';

export function StoffenPaneel({ t, dispatch }: { t: StoffenToestand; dispatch: Dispatch<StoffenActie> }) {
  const stof = STOFFEN.find((s) => s.id === t.stof) ?? STOFFEN[0]!;
  const meters = metersVan(t);
  const fb = t.terugkoppeling;
  return (
    <div className="b-lk-paneel">
      <h3 id="lk-stof-kop">Kies een stof</h3>
      <div className="b-lk-opts b-lkm-stoffen" role="group" aria-labelledby="lk-stof-kop">
        {STOFFEN.map((s) => (
          <button key={s.id} type="button" className="b-lk-opt" aria-pressed={s.id === t.stof} onClick={() => dispatch({ type: 'kies', stof: s.id })}>
            {hoofdletter(s.naam)}
          </button>
        ))}
      </div>

      <div className="b-lk-kaart">
        <h3>{`Voorspel bij ${stof.naam}: verdeel 10 lichtbolletjes`}</h3>
        {VERDEEL_RIJEN.map((r) => (
          <div key={r.sleutel} className="b-lk-rij b-lkm-verdeel">
            <span className="b-lkm-verdeel-tekst">{r.tekst}</span>
            <button type="button" className="b-knop b-lk-pijl" aria-label={`Minder bij ${r.tekst}`} onClick={() => dispatch({ type: 'minder', rij: r.sleutel })}>
              <MoveDownIcon size={18} aria-hidden="true" />
            </button>
            <strong className="b-lkm-aantal">{t.verdeling[r.sleutel]}</strong>
            <button type="button" className="b-knop b-lk-pijl" aria-label={`Meer bij ${r.tekst}`} onClick={() => dispatch({ type: 'meer', rij: r.sleutel })}>
              <MoveUpIcon size={18} aria-hidden="true" />
            </button>
            <span className="b-lkm-bolletjes" aria-hidden="true">
              {'●'.repeat(t.verdeling[r.sleutel])}
            </span>
          </div>
        ))}
        <p className="b-lk-uitleg" id="lk-nog-te-verdelen">
          Nog te verdelen: {nogTeVerdelen(t)}
        </p>
        <div className="b-lk-acties">
          <button type="button" className="b-knop b-lk-hoofd b-lk-groot" aria-describedby="lk-nog-te-verdelen" onClick={() => dispatch({ type: 'meet' })}>
            Meet
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {t.melding}
        </p>
      </div>
      {fb ? <Terugkoppeling soort={fb.soort} titel={fb.titel} uitleg={fb.uitleg} /> : <Terugkoppeling soort={null} />}

      <h3>Lichtmeters</h3>
      {meters ? (
        <div className="b-lkm-meters">
          {VERDEEL_RIJEN.map((r) => (
            <div key={r.sleutel} className="b-lkm-meter">
              <span>{r.meter}</span>
              <div className="b-lkm-balk" role="img" aria-label={`${r.meter}: ongeveer ${meters[r.sleutel]} van de 10 bolletjes`}>
                <i style={{ width: `${meters[r.sleutel] * 10}%` }} />
              </div>
              <span className="b-lkm-meterwaarde">± {meters[r.sleutel]}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="b-lk-uitleg">Verdeel eerst je 10 lichtbolletjes en druk dan op Meet.</p>
      )}
      <p className="b-lk-uitleg">De meters tonen het ongeveer, in lichtbolletjes van de 10.</p>

      <h3>Sorteer</h3>
      <div className="b-lk-tabel">
        <table>
          <caption className="sr-only">Wat doet elke stof vooral met het licht?</caption>
          <thead>
            <tr>
              <th scope="col">Stof</th>
              <th scope="col">Wat doet ze vooral?</th>
            </tr>
          </thead>
          <tbody>
            {STOFFEN.map((s) => (
              <tr key={s.id}>
                <th scope="row">{hoofdletter(s.naam)}</th>
                <td>
                  <select
                    className="b-lkm-keuzelijst"
                    aria-label={`Wat doet ${s.naam} vooral?`}
                    value={t.sortering[s.id] ?? ''}
                    onChange={(e) => dispatch({ type: 'sorteer', stof: s.id, gedrag: e.target.value === '' ? null : (e.target.value as Gedrag) })}
                  >
                    <option value="">kies</option>
                    {(Object.keys(GEDRAG) as Gedrag[]).map((g) => (
                      <option key={g} value={g}>
                        {GEDRAG[g]}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="b-lk-acties">
        <button type="button" className="b-knop b-lk-hoofd b-lk-groot" onClick={() => dispatch({ type: 'nakijken' })}>
          Nakijken
        </button>
      </div>
    </div>
  );
}
