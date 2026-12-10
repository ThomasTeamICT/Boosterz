// 'Wat ik al kan': per doel een vorm en een woord (toont het, nog wankel, nog niet, nog geen bewijs; bij de kleuters een
// kindwoord). De vorm komt uit css (.b-lk-st-<vorm>), het woord uit watIkKan; de stand zelf staat in data-status. Werkt ook zonder 3D-kijkdoos. Per moment (kleuter, 4de, 6de) een eigen
// reeks doelen; `spreek` (de kleuters) zet bij elke rij een knop die de rij voorleest.

import type { Ref } from 'react';
import { Volume2 } from 'lucide-react';
import type { LichtkamerMomentNaam } from '../../../lib/basis/bewijs/lichtkamerManifest';
import { rijVoorlezen, watIkKan, type BewijsStand } from '../../../lib/basis/lichtkamer/les';

export function WatIkKan({
  stand,
  kop = true,
  kopRef,
  moment = 'einde-4de',
  spreek,
}: {
  stand: BewijsStand;
  kop?: boolean;
  kopRef?: Ref<HTMLHeadingElement>;
  /** Welk moment: standaard het 4de. */
  moment?: LichtkamerMomentNaam;
  /** De kleuters: een knop per rij die de rij voorleest ('Ik weet welke dingen licht maken: ik kan het.'). */
  spreek?: (tekst: string) => void;
}) {
  const rijen = watIkKan(stand, moment);
  return (
    <section className="b-lk-kan" aria-labelledby="lk-kan-kop">
      {kop ? (
        <h2 id="lk-kan-kop" ref={kopRef} tabIndex={-1}>
          Wat ik al kan
        </h2>
      ) : (
        <h3 id="lk-kan-kop">Wat ik al kan</h3>
      )}
      <ul className="b-lk-kan-lijst">
        {rijen.map((r) => (
          <li key={r.id} className="b-lk-kan-rij" data-doel={r.id} data-status={r.status}>
            <span className="b-lk-kan-doel">{r.kind}</span>
            <span className={`b-lk-st b-lk-st-${r.vorm}`}>{r.woord}</span>
            {spreek ? (
              <button type="button" className="b-knop b-lk-groot b-lkm-hoorrij" aria-label={`Hoor: ${rijVoorlezen(r)}`} onClick={() => spreek(rijVoorlezen(r))}>
                <Volume2 size={22} aria-hidden="true" />
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
