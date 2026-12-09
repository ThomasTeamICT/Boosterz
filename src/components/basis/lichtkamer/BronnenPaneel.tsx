// Het paneel van 'Wie maakt licht?' (poppenhuis, einde kleuter): vijf grote knoppen, één per voorwerp op de tafel. Een tik
// in de kijkdoos doet hetzelfde als een tik op de knop. Dun: elke tik is een actie van bronnenReducer. Geen invoerveld en niets
// om te lezen als opdracht: de opdracht komt uit de stem (LichtkamerLesKleuter). Een lichtbron staat 'aan' of 'uit': het woord staat in beeld, de schermlezer hoort aria-pressed.

import type { Dispatch, ReactElement } from 'react';
import { Circle, Flame, Flashlight, FlipHorizontal, Lightbulb } from 'lucide-react';
import { KLEUTER_VOORWERPEN, type KleuterVoorwerpId } from '../../../lib/basis/lichtkamer';
import { hoofdletter, type BronnenActie, type BronnenToestand } from '../../../lib/basis/lichtkamer/les';
import { Terugkoppeling } from './LesOnderdelen';

const ICOON: Readonly<Record<KleuterVoorwerpId, ReactElement>> = {
  lamp: <Lightbulb size={32} aria-hidden="true" />,
  kaars: <Flame size={32} aria-hidden="true" />,
  spiegel: <FlipHorizontal size={32} aria-hidden="true" />,
  zaklamp: <Flashlight size={32} aria-hidden="true" />,
  bal: <Circle size={32} aria-hidden="true" />,
};

export function BronnenPaneel({ t, dispatch }: { t: BronnenToestand; dispatch: Dispatch<BronnenActie> }) {
  const fb = t.terugkoppeling;
  return (
    <div className="b-lk-paneel">
      <p className="b-lk-uitleg">Tik in de kijkdoos, of gebruik deze knoppen:</p>
      <ul className="b-lkm-voorwerpen">
        {KLEUTER_VOORWERPEN.map((v) => {
          const aan = v.bron ? t.aan[v.id as 'lamp' | 'kaars' | 'zaklamp'] : false;
          return (
            <li key={v.id}>
              <button
                type="button"
                className="b-lk-opt b-lkm-groot b-lkm-voorwerp"
                aria-pressed={v.bron ? aan : undefined}
                onClick={() => dispatch({ type: 'tik', id: v.id })}
              >
                {ICOON[v.id]}
                <span className="b-lkm-voorwerp-naam">{hoofdletter(v.naam)}</span>
                {v.bron ? <span className={`b-lkm-stand${aan ? ' b-lkm-stand-aan' : ''}`} aria-hidden="true">
                    {aan ? 'aan' : 'uit'}
                  </span> : null}
              </button>
            </li>
          );
        })}
      </ul>
      {fb ? <Terugkoppeling soort={fb.soort} titel={fb.titel} uitleg={fb.uitleg} /> : <Terugkoppeling soort={null} />}
    </div>
  );
}
