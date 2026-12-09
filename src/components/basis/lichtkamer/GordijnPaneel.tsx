// Het paneel van 'Onderzoek: welk gordijn houdt het meeste licht tegen?' (lichtlabo, einde 6de): de onderzoekscyclus in vijf
// fasen: Verkennen, Onderzoek opzetten, Onderzoek uitvoeren, Concluderen, Presenteren. Niets typen: het plan met knoppen en
// vinkjes, de metingen met een knop per gordijn. Dun: elke tik is een actie van gordijnReducer. Het blok onder de cyclus wordt per
// fase vervangen; de focus gaat dan naar de kop van de nieuwe fase, of na een meting naar de volgende knop 'Meet'.

import { useEffect, useRef, useState, type Dispatch } from 'react';
import { GORDIJNEN, type GordijnId } from '../../../lib/basis/lichtkamer';
import {
  GORDIJN_FASEN,
  GORDIJN_PANEEL,
  METINGEN_PER_GORDIJN,
  gordijnKlaar,
  hoofdletter,
  metingenVan,
  type GordijnActie,
  type GordijnToestand,
} from '../../../lib/basis/lichtkamer/les';
import { CheckIcon } from '../../icons';
import { Terugkoppeling } from './LesOnderdelen';

const GORDIJN_IDS = Object.keys(GORDIJNEN) as GordijnId[];

export function GordijnPaneel({ t, dispatch }: { t: GordijnToestand; dispatch: Dispatch<GordijnActie> }) {
  const paneel = useRef<HTMLDivElement>(null);
  const kop = useRef<HTMLHeadingElement>(null);
  // Na een meting: bij welk gordijn stond de focus? Een knop die uitgaat (twee metingen) mag de focus niet meenemen.
  const [naMeting, setNaMeting] = useState<GordijnId | null>(null);
  const eerdereFase = useRef(t.fase);
  const klaar = gordijnKlaar(t);
  const fb = t.terugkoppeling;

  useEffect(() => {
    const el = paneel.current;
    if (!el) return;
    const focusZit = !document.activeElement || document.activeElement === document.body || el.contains(document.activeElement);
    if (eerdereFase.current !== t.fase) {
      eerdereFase.current = t.fase;
      if (focusZit) kop.current?.focus();
    }
  }, [t.fase]);
  useEffect(() => {
    if (naMeting === null) return;
    const el = paneel.current;
    const knoppen = Array.from(el?.querySelectorAll<HTMLButtonElement>('button[data-rij]') ?? []);
    const i = knoppen.findIndex((b) => b.dataset.rij === naMeting);
    let doel: HTMLElement | null = null;
    for (let n = 0; n < knoppen.length && !doel; n++) {
      const b = knoppen[(i + n + knoppen.length) % knoppen.length] as HTMLButtonElement;
      if (!b.disabled) doel = b;
    }
    (doel ?? el?.querySelector<HTMLButtonElement>('button[data-verder]:not([disabled])') ?? kop.current)?.focus();
    setNaMeting(null);
  }, [naMeting, t.metingen.length]);

  return (
    <div className="b-lk-paneel" ref={paneel}>
      <ol className="b-lkm-cyclus" aria-label="Onderzoekscyclus">
        {GORDIJN_FASEN.map((f, i) => {
          const stand = i < t.fase ? 'klaar' : i === t.fase ? 'nu' : 'straks';
          return (
            <li key={f} className={`b-lkm-fase b-lkm-fase-${stand}`} aria-current={stand === 'nu' ? 'step' : undefined}>
              {stand === 'klaar' ? <CheckIcon size={16} aria-hidden="true" /> : null}
              {f}
              {stand === 'klaar' ? <span className="sr-only"> (klaar)</span> : stand === 'nu' ? <span className="sr-only"> (nu bezig)</span> : null}
            </li>
          );
        })}
      </ol>

      <div className="b-lk-kaart">
        {t.fase === 0 ? (
          <>
            <h3 ref={kop} tabIndex={-1}>
              {GORDIJN_PANEEL.verkennen.kop}
            </h3>
            <p>{GORDIJN_PANEEL.verkennen.verhaal}</p>
            <p>
              <strong>{GORDIJN_PANEEL.verkennen.vraagKop}</strong>
              {GORDIJN_PANEEL.verkennen.vraag}
            </p>
            <div className="b-lk-acties">
              <button type="button" className="b-knop b-lk-hoofd b-lk-groot" onClick={() => dispatch({ type: 'verder' })}>
                {GORDIJN_PANEEL.verkennen.verder}
              </button>
            </div>
          </>
        ) : null}

        {t.fase === 1 ? (
          <>
            <h3 id="lk-verander-kop" ref={kop} tabIndex={-1}>
              {GORDIJN_PANEEL.opzetten.veranderKop}
            </h3>
            <div className="b-lk-opts" role="group" aria-labelledby="lk-verander-kop">
              {GORDIJN_PANEEL.opzetten.verander.map((v) => (
                <button key={v.sleutel} type="button" className="b-lk-opt" aria-pressed={t.verander === v.sleutel} onClick={() => dispatch({ type: 'verander', keuze: v.sleutel })}>
                  {v.tekst}
                </button>
              ))}
            </div>
            <h3 id="lk-gelijk-kop">{GORDIJN_PANEEL.opzetten.gelijkKop}</h3>
            <div className="b-lkm-vinkjes" role="group" aria-labelledby="lk-gelijk-kop">
              {GORDIJN_PANEEL.opzetten.gelijk.map((g) => (
                <label key={g.sleutel} className="b-lkm-vink" htmlFor={`lk-gelijk-${g.sleutel}`}>
                  <input
                    id={`lk-gelijk-${g.sleutel}`}
                    type="checkbox"
                    checked={t.gelijk[g.sleutel]}
                    onChange={(e) => dispatch({ type: 'gelijk', keuze: g.sleutel, aan: e.target.checked })}
                  />
                  <span>{g.tekst}</span>
                </label>
              ))}
            </div>
            <div className="b-lk-acties">
              <button type="button" className="b-knop b-lk-hoofd b-lk-groot" onClick={() => dispatch({ type: 'nakijkenPlan' })}>
                {GORDIJN_PANEEL.opzetten.nakijken}
              </button>
            </div>
          </>
        ) : null}

        {t.fase === 2 ? (
          <>
            <h3 ref={kop} tabIndex={-1}>
              {GORDIJN_PANEEL.uitvoeren.kop}
            </h3>
            <p className="b-lk-uitleg">{GORDIJN_PANEEL.uitvoeren.uitleg}</p>
            <div className="b-lk-tabel">
              <table>
                <caption className="sr-only">De metingen van lichtmeter M per gordijn</caption>
                <thead>
                  <tr>
                    <th scope="col">Gordijn</th>
                    <th scope="col">Meting 1</th>
                    <th scope="col">Meting 2</th>
                    <th scope="col">
                      <span className="sr-only">Meten</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {GORDIJN_IDS.map((g) => {
                    const m = metingenVan(t, g);
                    return (
                      <tr key={g}>
                        <th scope="row">{hoofdletter(GORDIJNEN[g].naam)}</th>
                        <td>{m[0] ? String(m[0].v) : '–'}</td>
                        <td>{m[1] ? String(m[1].v) : '–'}</td>
                        <td>
                          <button
                            type="button"
                            className="b-knop"
                            data-rij={g}
                            disabled={m.length >= METINGEN_PER_GORDIJN}
                            aria-label={`${m.length ? 'Herhaal' : 'Meet'} ${GORDIJNEN[g].naam}`}
                            onClick={() => {
                              dispatch({ type: 'meet', gordijn: g });
                              setNaMeting(g);
                            }}
                          >
                            {m.length ? 'Herhaal' : 'Meet'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {klaar ? <p className="b-lk-uitleg">{GORDIJN_PANEEL.uitvoeren.herhaalbaar}</p> : null}
            <div className="b-lk-acties">
              <button type="button" className="b-knop b-lk-hoofd b-lk-groot" data-verder="" disabled={!klaar} onClick={() => dispatch({ type: 'verder' })}>
                {GORDIJN_PANEEL.uitvoeren.verder}
              </button>
            </div>
          </>
        ) : null}

        {t.fase === 3 ? (
          <>
            <h3 id="lk-conclusie-kop" ref={kop} tabIndex={-1}>
              {GORDIJN_PANEEL.concluderen.kop}
            </h3>
            <div className="b-lk-opts" role="group" aria-labelledby="lk-conclusie-kop">
              {GORDIJN_IDS.map((g) => (
                <button key={g} type="button" className="b-lk-opt" onClick={() => dispatch({ type: 'kiesConclusie', gordijn: g })}>
                  {hoofdletter(GORDIJNEN[g].naam)}
                </button>
              ))}
            </div>
          </>
        ) : null}

        {t.fase === 4 ? (
          <>
            <h3 ref={kop} tabIndex={-1}>
              {GORDIJN_PANEEL.presenteren.kop}
            </h3>
            <p>{GORDIJN_PANEEL.presenteren.intro}</p>
            <p className="b-lkm-zin">{GORDIJN_PANEEL.presenteren.zin}</p>
            <p className="b-lk-uitleg">{GORDIJN_PANEEL.presenteren.nabespreking}</p>
          </>
        ) : null}
      </div>
      {fb ? <Terugkoppeling soort={fb.soort} titel={fb.titel} uitleg={fb.uitleg} /> : <Terugkoppeling soort={null} />}
    </div>
  );
}
