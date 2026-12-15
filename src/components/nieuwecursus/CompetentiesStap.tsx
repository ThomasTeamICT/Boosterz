// Het deel van stap 3 met de competenties van het beroep (NC-4). Dit bestand zit in een eigen lui chunk (het brengt `BkKeuze`
// mee, het bestaande onderdeel van het venster "Nieuwe cursus voor deze richting"): laad het alleen via `PraktijkDoelenStap`.
//
// De bestanden van de beroepskwalificaties van de klas komen met `useRichtingBk` (het kader) en `laadBk` (de competenties); de
// keuze staat in `stand.competenties`, per versie een lijst codes (nooit "alle": één competentie uitvinken geeft één doel
// minder). Zonder beroepskwalificaties voor de klas: een melding en "Verder zonder doelen".

import { useEffect, useMemo, useState } from 'react';
import type { BkBestand } from '../../lib/beroepskwalificaties';
import { aantalCompetenties, competentieSelectie, kiesbareVersies, praktijkRichting, zetCompetenties } from '../../lib/nieuweCursusPraktijk';
import {
  COMPETENTIES_LADEN, competentiesGekozen, competentiesInleiding, FOUT_COMPETENTIES_LADEN, GEEN_BEROEPSKWALIFICATIES,
  KNOP_VERDER, KNOP_VERDER_ZONDER_DOELEN, ZONDER_DOELEN_GEEN_TELLING,
} from '../../lib/nieuweCursusTeksten';
import { klasKort } from '../../lib/klasZoek';
import type { RichtingInfo } from '../../lib/richtingKader';
import { bkBestandStanden, type BkBestandStand, type BkBestandUitkomst } from '../../lib/richtingVenster';
import { FoutBericht, LaadBericht } from '../curriculum/LaadStatus';
import { useRichtingBk } from '../richting/useRichtingBk';
import { BkKeuze } from '../richting/bk/BkKeuze';
import '../../styles/richtingcursus.css';
import type { StapProps } from './stapProps';
import { StapKnoppen } from './StapKnoppen';
import { vandaagLokaal } from './useWizardGegevens';

/**
 * Haalt de bestanden van deze BK-versies op: per versie laden, klaar, niet gevonden of fout. `opnieuw` probeert de mislukte
 * versies nog eens; wat al binnen is, blijft staan (`bkBestandStanden`).
 */
function useBkBestanden(versies: readonly string[]): {
  stand: ReadonlyMap<string, BkBestandStand>;
  bestanden: ReadonlyMap<string, BkBestand>;
  opnieuw: () => void;
} {
  const [uitkomsten, setUitkomsten] = useState<ReadonlyMap<string, BkBestandUitkomst>>(() => new Map());
  const [poging, setPoging] = useState(0);
  const sleutel = versies.join('|');

  useEffect(() => {
    if (sleutel === '') return;
    let weg = false;
    const lijst = sleutel.split('|');
    const zet = (versie: string, uitkomst: Omit<BkBestandUitkomst, 'poging'>) => {
      if (!weg) setUitkomsten((m) => new Map(m).set(versie, { poging, ...uitkomst }));
    };
    import('../../lib/beroepskwalificatiesBron').then(
      (bron) => {
        for (const v of lijst) {
          bron.laadBk(v).then(
            (b) => zet(v, b ? { stand: 'klaar', bestand: b } : { stand: 'ontbreekt' }),
            () => zet(v, { stand: 'fout' }),
          );
        }
      },
      () => { for (const v of lijst) zet(v, { stand: 'fout' }); },
    );
    return () => { weg = true; };
  }, [sleutel, poging]);

  const { stand, bestanden } = useMemo(
    () => bkBestandStanden(sleutel === '' ? [] : sleutel.split('|'), uitkomsten, poging),
    [sleutel, uitkomsten, poging],
  );
  return { stand, bestanden, opnieuw: () => setPoging((p) => p + 1) };
}

export function CompetentiesStap({ stand, zet, info, terug, verder }: Pick<StapProps, 'stand' | 'zet' | 'terug' | 'verder'> & { info: RichtingInfo }) {
  const vandaag = useMemo(vandaagLokaal, []);
  const richting = praktijkRichting(stand);
  const { stand: bkStand, opnieuw: opnieuwKader } = useRichtingBk(info, richting ?? { groep: info.groep.nummer, soort: 'so' }, vandaag);
  const kader = bkStand.status === 'klaar' ? bkStand.waarde : undefined;
  const versies = useMemo(() => (kader ? kiesbareVersies(kader.bks) : []), [kader]);
  const { stand: bestandStand, bestanden, opnieuw: opnieuwBestanden } = useBkBestanden(versies);

  const keuze = useMemo(() => competentieSelectie(stand.competenties), [stand.competenties]);
  const aantal = aantalCompetenties(stand.competenties);
  const standen = [...bestandStand.values()];
  const wacht = standen.includes('laden');
  const mislukt = standen.includes('fout');

  const zonderDoelen = () => {
    zet({ competenties: {} });
    verder();
  };
  const gaVerder = () => {
    // Zonder keuze is "geen competenties" een bewuste keuze: ze komt niet als nog niet gekozen terug.
    if (aantal === 0) zet({ competenties: {} });
    verder();
  };
  const uitweg = <StapKnoppen terug={terug} verder={zonderDoelen} verderLabel={KNOP_VERDER_ZONDER_DOELEN} uitleg={ZONDER_DOELEN_GEEN_TELLING} />;

  if (bkStand.status === 'fout') {
    return (
      <div className="nc-stap-inhoud">
        <FoutBericht fout={FOUT_COMPETENTIES_LADEN} onOpnieuw={opnieuwKader} />
        {uitweg}
      </div>
    );
  }
  if (bkStand.status === 'laden') {
    return (
      <div className="nc-stap-inhoud">
        <LaadBericht tekst={COMPETENTIES_LADEN} />
        {uitweg}
      </div>
    );
  }
  if (!kader || versies.length === 0) {
    // De richting heeft (nog) geen beroepskwalificaties met een bestand: dan is er niets te kiezen.
    return (
      <div className="nc-stap-inhoud">
        <p className="nc-melding">{GEEN_BEROEPSKWALIFICATIES}</p>
        {uitweg}
      </div>
    );
  }

  return (
    <div className="nc-stap-inhoud">
      <p className="nc-intro">{competentiesInleiding(klasKort(stand.klassen[0]))}</p>
      <BkKeuze
        bk={kader}
        bestanden={bestanden}
        keuze={keuze}
        stand={bestandStand}
        onKeuze={(versie, ids) => zet({ competenties: zetCompetenties(stand.competenties, versie, ids) })}
      />
      {wacht && <LaadBericht tekst={COMPETENTIES_LADEN} />}
      {mislukt && <FoutBericht fout={FOUT_COMPETENTIES_LADEN} onOpnieuw={opnieuwBestanden} />}
      <p className="nc-teller" role="status" aria-live="polite">{competentiesGekozen(aantal)}</p>
      <StapKnoppen
        terug={terug}
        verder={gaVerder}
        verderLabel={aantal === 0 ? KNOP_VERDER_ZONDER_DOELEN : KNOP_VERDER}
        uitleg={aantal === 0 ? ZONDER_DOELEN_GEEN_TELLING : undefined}
      />
    </div>
  );
}
