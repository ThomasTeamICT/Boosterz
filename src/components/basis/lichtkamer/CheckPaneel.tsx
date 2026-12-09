// De check: drie vragen, het eerste antwoord telt. Daarna mag het kind de check nog eens proberen (een oefenronde);
// het bewijs verandert dan niet meer. Dun: elke keuze is een actie van de machine van de check. Standaard is dat de check van
// het 4de (drie prentvragen); kleuter en 6de geven hun eigen machine mee (maakCheckMachine(CHECKS_K) en (CHECKS_6)).

import { useEffect, useRef, type Dispatch } from 'react';
import { Volume2 } from 'lucide-react';
import {
  HOOR_NOG_EENS,
  OPNIEUW_ANDER_KIND,
  eersteAntwoordBij,
  huidigeVraag,
  isKlaar,
  uitkomstBij,
  AANTAL_VRAGEN,
  type CheckLesActie,
  type CheckLesToestand,
  type CheckMachine,
} from '../../../lib/basis/lichtkamer/les';
import { RetryIcon } from '../../icons';
import { CheckPrent } from './CheckPrent';
import { Markering, Terugkoppeling } from './LesOnderdelen';

/** De check van het 4de, in de vorm van een machine: de standaard van CheckPaneel. */
const CHECK_4: Pick<CheckMachine, 'aantal' | 'huidigeVraag' | 'isKlaar' | 'uitkomstBij' | 'eersteAntwoordBij'> = {
  aantal: AANTAL_VRAGEN,
  huidigeVraag,
  isKlaar,
  uitkomstBij,
  eersteAntwoordBij,
};

export function CheckPaneel({
  t,
  dispatch,
  naarWatIkKan,
  machine = CHECK_4,
  hoorNogEens,
  opnieuwAnderKind,
  groteKnoppen = false,
}: {
  t: CheckLesToestand;
  dispatch: Dispatch<CheckLesActie>;
  /** Na de laatste vraag (of vanuit het eindscherm) naar 'Wat ik al kan'. */
  naarWatIkKan: () => void;
  /** De machine van de check van dit moment; standaard die van het 4de. */
  machine?: Pick<CheckMachine, 'aantal' | 'huidigeVraag' | 'isKlaar' | 'uitkomstBij' | 'eersteAntwoordBij'>;
  /** De kleuters: een grote knop 'Hoor het nog eens' bij elke vraag, die de vraag met de keuzes voorleest. */
  hoorNogEens?: () => void;
  /** De kleuters: na de check een knop 'Opnieuw (ander kind)' die alles wist. */
  opnieuwAnderKind?: () => void;
  /** De kleuters: elke keuze is minstens 64 px hoog (de klasse b-lkm-groot uit basis-lichtkamer-momenten.css). */
  groteKnoppen?: boolean;
}) {
  const { aantal, huidigeVraag: vraagVan, isKlaar: klaarVan, uitkomstBij: uitkomstVan, eersteAntwoordBij: eersteVan } = machine;
  const vraag = vraagVan(t);
  const kop = useRef<HTMLHeadingElement>(null);
  const volgende = useRef<HTMLButtonElement>(null);
  const eerderVraag = useRef(-1);
  const antwoord = t.antwoorden[t.vraag] ?? null;

  // Een nieuwe vraag: de focus naar de vraag. Een antwoord: de focus naar 'Volgende vraag'.
  useEffect(() => {
    if (t.vraag !== eerderVraag.current && eerderVraag.current !== -1) kop.current?.focus();
    eerderVraag.current = t.vraag;
  }, [t.vraag]);
  useEffect(() => {
    if (antwoord !== null) volgende.current?.focus();
  }, [antwoord]);

  if (!vraag || klaarVan(t)) {
    return (
      <div className="b-lk-paneel">
        <Terugkoppeling soort="ok" titel="Klaar met de check." uitleg="Kijk bij Wat ik al kan wat al lukt. Je eerste antwoord telt altijd." />
        <div className="b-lk-acties">
          <button type="button" className="b-knop b-lk-hoofd b-lk-groot" onClick={naarWatIkKan}>
            Wat ik al kan
          </button>
          <button type="button" className="b-knop b-lk-groot" onClick={() => dispatch({ type: 'opnieuw' })}>
            Probeer de check nog eens
          </button>
          {opnieuwAnderKind ? (
            <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={opnieuwAnderKind}>
              <RetryIcon size={20} aria-hidden="true" />
              {OPNIEUW_ANDER_KIND}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  const u = uitkomstVan(t, t.vraag);
  const eerst = eersteVan(t, t.vraag);
  const laatste = t.vraag === aantal - 1;
  return (
    <div className="b-lk-paneel">
      <p className="b-lk-ronde">
        Vraag {t.vraag + 1} van {aantal}
        {t.oefenronde ? ' (oefenen: je eerste antwoord telt)' : ''}
      </p>
      <h3 className="b-lk-vraagkop" id="lk-check-vraag" tabIndex={-1} ref={kop}>
        {vraag.vraag}
      </h3>
      {vraag.uitleg ? <p className="b-lk-uitleg">{vraag.uitleg}</p> : null}
      {hoorNogEens ? (
        <div className="b-lk-acties">
          <button type="button" className="b-knop b-lk-groot b-lkm-groot b-lkm-hoor" onClick={hoorNogEens}>
            <Volume2 size={24} aria-hidden="true" />
            {HOOR_NOG_EENS}
          </button>
        </div>
      ) : null}
      <div className="b-lk-opts b-lk-opts-prent" role="group" aria-labelledby="lk-check-vraag">
        {vraag.opties.map((o, i) => {
          const gekozen = antwoord === i;
          const juist = !!o.juist;
          return (
            <button
              key={`${t.vraag}-${i}`}
              type="button"
              className={`b-lk-opt b-lk-opt-prent${groteKnoppen ? ' b-lkm-groot' : ''}${antwoord !== null && juist ? ' b-lk-juist' : ''}${gekozen && !juist ? ' b-lk-fout' : ''}`}
              disabled={antwoord !== null}
              onClick={() => dispatch({ type: 'kies', keuze: i })}
            >
              <CheckPrent vraagId={vraag.id} i={i} />
              <span className="b-lk-opt-tekst" aria-hidden={o.label ? true : undefined}>
                {o.t}
              </span>
              {o.label ? <span className="sr-only">{o.label}</span> : null}
              {antwoord !== null && (gekozen || juist) ? <Markering juist={juist} /> : null}
            </button>
          );
        })}
      </div>
      {u ? (
        <Terugkoppeling
          soort={u.soort}
          titel={u.titel}
          uitleg={u.uitleg}
          extra={eerst ? <p>{eerst.titel}</p> : null}
        />
      ) : (
        <Terugkoppeling soort={null} />
      )}
      {antwoord !== null ? (
        <div className="b-lk-acties">
          <button
            ref={volgende}
            type="button"
            className="b-knop b-lk-hoofd b-lk-groot"
            onClick={() => {
              dispatch({ type: 'volgende' });
              if (laatste) naarWatIkKan();
            }}
          >
            {laatste ? 'Klaar' : 'Volgende vraag'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
