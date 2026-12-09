// #/basis/oefen/lichtkamer/einde-4de (en einde-kleuter en einde-6de): het scherm van het kind (LK-8, LM-7). Op de eigen Chromebook
// (4de en 6de) of op het toestel in de hoek (kleuters): de oefeningen, de check en 'Wat ik al kan'. Geen naam en niets bewaard
// op het toestel: het bewijs leeft in het geheugen en, behalve bij de kleuters, in de sessionStorage van het tabblad
// (useKindBewijs; bij de kleuters blijft het alleen in het geheugen). Met ?scherm=<oefening> opent de les meteen op die oefening
// (voor de leerkracht en tests). Dit scherm laadt lui (BasisDeel) en draagt zijn eigen kale schil. De les van het 4de staat er
// statisch in; die van de kleuters en het 6de laden lui.

import { lazy, Suspense } from 'react';
import { KindSchil } from '../../components/basis/KindSchil';
import { LichtkamerLes, type LesScherm } from '../../components/basis/lichtkamer/LichtkamerLes';
import type { KleuterScherm } from '../../components/basis/lichtkamer/LichtkamerLesKleuter';
import type { Scherm6 } from '../../components/basis/lichtkamer/LichtkamerLes6de';
import { useKindBewijs } from '../../components/basis/lichtkamer/useKindBewijs';
import type { Eindmoment } from '../../lib/basis/kalender';
import { BEGINSCHERMEN, pakketVoor, type PakketBeginScherm, type PakketNaam } from '../../lib/basis/pakketten';
import '../../styles/basis-lichtkamer.css';
import '../../styles/basis-lichtkamer-schermen.css';

const LichtkamerLesKleuter = lazy(() => import('../../components/basis/lichtkamer/LichtkamerLesKleuter').then((m) => ({ default: m.LichtkamerLesKleuter })));
const LichtkamerLes6de = lazy(() => import('../../components/basis/lichtkamer/LichtkamerLes6de').then((m) => ({ default: m.LichtkamerLes6de })));

const isKleuterScherm = (s?: PakketBeginScherm): s is KleuterScherm => s !== undefined && BEGINSCHERMEN['einde-kleuter'].includes(s);
const is4deScherm = (s?: PakketBeginScherm): s is LesScherm => s !== undefined && BEGINSCHERMEN['einde-4de'].includes(s);
const is6deScherm = (s?: PakketBeginScherm): s is Scherm6 => s !== undefined && BEGINSCHERMEN['einde-6de'].includes(s);

export function LichtkamerKindScherm({ pakket, scherm, eind = 'L4' }: { pakket: PakketNaam; scherm?: PakketBeginScherm; eind?: Eindmoment }) {
  const p = pakketVoor(pakket, eind);
  const bewijs = useKindBewijs(p.moment);
  return (
    <KindSchil titel={p.titel}>
      {p.eind === 'K3' ? (
        <Suspense fallback={<p role="status">De oefeningen worden geladen.</p>}>
          <LichtkamerLesKleuter stand="kind" bewijs={bewijs} beginScherm={isKleuterScherm(scherm) ? scherm : undefined} />
        </Suspense>
      ) : p.eind === 'L6' ? (
        <Suspense fallback={<p role="status">De oefeningen worden geladen.</p>}>
          <LichtkamerLes6de stand="kind" bewijs={bewijs} beginScherm={is6deScherm(scherm) ? scherm : undefined} />
        </Suspense>
      ) : (
        <LichtkamerLes stand="kind" bewijs={bewijs} beginScherm={is4deScherm(scherm) ? scherm : undefined} />
      )}
    </KindSchil>
  );
}
