// #/basis/bord/lichtkamer/einde-4de (en einde-kleuter en einde-6de): het scherm voor het digibord (LK-8, LM-7). Grote letters, de
// klasvraag (4de en 6de), 'Toon de uitkomst' en de presentertoetsen. Geen namen in beeld en niets bewaard (het bewijs is hier leeg:
// bewijs={null}). Met ?scherm=<oefening> opent het meteen op die oefening. Dit scherm laadt lui (BasisDeel) en draagt zijn eigen
// kale schil. De les van het 4de staat er statisch in; die van de kleuters en het 6de laden lui, zodat het 4de geen byte meer haalt.

import { lazy, Suspense } from 'react';
import { BordSchil } from '../../components/basis/BordSchil';
import { LichtkamerLes, type LesScherm } from '../../components/basis/lichtkamer/LichtkamerLes';
import type { KleuterScherm } from '../../components/basis/lichtkamer/LichtkamerLesKleuter';
import type { Scherm6 } from '../../components/basis/lichtkamer/LichtkamerLes6de';
import { basisPad } from '../../lib/basis/basisRoutes';
import type { Eindmoment } from '../../lib/basis/kalender';
import { BEGINSCHERMEN, pakketVoor, type PakketBeginScherm, type PakketNaam } from '../../lib/basis/pakketten';
import '../../styles/basis-lichtkamer.css';
import '../../styles/basis-lichtkamer-schermen.css';

const LichtkamerLesKleuter = lazy(() => import('../../components/basis/lichtkamer/LichtkamerLesKleuter').then((m) => ({ default: m.LichtkamerLesKleuter })));
const LichtkamerLes6de = lazy(() => import('../../components/basis/lichtkamer/LichtkamerLes6de').then((m) => ({ default: m.LichtkamerLes6de })));

const isKleuterScherm = (s?: PakketBeginScherm): s is KleuterScherm => s !== undefined && BEGINSCHERMEN['einde-kleuter'].includes(s);
const is4deScherm = (s?: PakketBeginScherm): s is LesScherm => s !== undefined && BEGINSCHERMEN['einde-4de'].includes(s);
const is6deScherm = (s?: PakketBeginScherm): s is Scherm6 => s !== undefined && BEGINSCHERMEN['einde-6de'].includes(s);

export function LichtkamerBordScherm({ pakket, scherm, eind = 'L4' }: { pakket: PakketNaam; scherm?: PakketBeginScherm; eind?: Eindmoment }) {
  const p = pakketVoor(pakket, eind);
  return (
    <BordSchil titel={p.titel} terug={basisPad({ s: 'pakket', pakket, eind: p.eind })}>
      {p.eind === 'K3' ? (
        <Suspense fallback={<p role="status">De oefeningen worden geladen.</p>}>
          <LichtkamerLesKleuter stand="bord" bewijs={null} beginScherm={isKleuterScherm(scherm) ? scherm : undefined} />
        </Suspense>
      ) : p.eind === 'L6' ? (
        <Suspense fallback={<p role="status">De oefeningen worden geladen.</p>}>
          <LichtkamerLes6de stand="bord" bewijs={null} beginScherm={is6deScherm(scherm) ? scherm : undefined} />
        </Suspense>
      ) : (
        <LichtkamerLes stand="bord" bewijs={null} beginScherm={is4deScherm(scherm) ? scherm : undefined} />
      )}
    </BordSchil>
  );
}
