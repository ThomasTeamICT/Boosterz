// Stap 3 van "Nieuwe cursus": welke doelen behandel je? (docs/NIEUWE-CURSUS.md § 6.2)
//
// Een aanvinklijst met de officiële doelen van het vak voor alle gekozen klassen samen: eerst wat bij het onderwerp past,
// dan de andere doelen, en de doelen van wetenschap en techniek (STEM) in een uitklapper. Niet aangeraakt = het voorstel bij
// het onderwerp volgt. De link "Doelen van een ander vak erbij" ontbreekt nog (`extraSets` heeft geen eenvoudige ingang).

import { useId, useMemo, useState } from 'react';
import { FoutBericht, LaadBericht } from '../curriculum/LaadStatus';
import { klasKort } from '../../lib/klasZoek';
import { doelPastBijZoek, zoekTermen } from '../../lib/minimumdoelenBron';
import { voorstelKeuze, type WizardDoel } from '../../lib/nieuweCursus';
import {
  alleenVoor, DOELEN_LADEN, doelenInleiding, doelenPassenBijOnderwerp, doelenTeller, FOUT_DOELEN_LADEN, geenDoelBijOnderwerp,
  geenDoelenBijZoek, geenDoelenVoorVakHier, GEEN_OFFICIELE_DOELEN, groepAndereDoelen, GROEP_PAST_BIJ_ONDERWERP, GROEP_STEM, KNOP_ALLES_AANVINKEN,
  KNOP_NIETS_AANVINKEN, KNOP_VERDER, KNOP_VERDER_ZONDER_DOELEN, ZONDER_DOELEN_GEEN_TELLING, ZOEK_IN_DOELEN,
} from '../../lib/nieuweCursusTeksten';
import type { StapProps } from './stapProps';
import { StapKnoppen } from './StapKnoppen';

function DoelRij({
  doel, aan, wissel, etiket,
}: { doel: WizardDoel; aan: boolean; wissel: () => void; etiket: string }) {
  return (
    <li>
      <label className="nc-doel">
        <input type="checkbox" checked={aan} onChange={wissel} />
        <span className="nc-doel-tekst">
          {doel.rubriek && <small className="nc-doel-rubriek">{doel.rubriek}</small>}
          <span>{doel.tekst}</span>
          {etiket && <span className="badge badge-warn nc-doel-etiket">{etiket}</span>}
        </span>
      </label>
    </li>
  );
}

export function DoelenStap({ stand, zet, gegevens, terug, verder }: StapProps) {
  const id = useId();
  const [zoek, setZoek] = useState('');
  const vak = stand.vak.trim();
  const lijst = gegevens.doelen?.doelen;
  const klassenKort = useMemo(() => stand.klassen.map((k) => klasKort(k)), [stand.klassen]);

  const gekozenSet = useMemo(() => {
    if (!lijst) return new Set<string>();
    const sleutels = stand.doelen ?? voorstelKeuze(lijst);
    return new Set(sleutels);
  }, [lijst, stand.doelen]);
  const gekozen = lijst ? lijst.filter((d) => gekozenSet.has(d.sleutel)).length : 0;

  const termen = useMemo(() => zoekTermen(zoek), [zoek]);
  const zichtbaar = useMemo(
    () => (lijst ?? []).filter((d) => doelPastBijZoek({ code: '', tekst: d.tekst, rubriek: d.rubriek }, termen)),
    [lijst, termen],
  );
  const past = zichtbaar.filter((d) => !d.stem && d.score > 0);
  const andere = zichtbaar.filter((d) => !d.stem && d.score <= 0);
  const stem = zichtbaar.filter((d) => d.stem);
  const passendAantal = (lijst ?? []).filter((d) => !d.stem && d.score > 0).length;
  const onderwerp = stand.onderwerp.trim();

  const bewaarKeuze = (set: ReadonlySet<string>) => {
    zet({ doelen: (lijst ?? []).filter((d) => set.has(d.sleutel)).map((d) => d.sleutel) });
  };
  const wissel = (d: WizardDoel) => {
    const nieuw = new Set(gekozenSet);
    if (nieuw.has(d.sleutel)) nieuw.delete(d.sleutel);
    else nieuw.add(d.sleutel);
    bewaarKeuze(nieuw);
  };
  const allesAan = () => {
    const nieuw = new Set(gekozenSet);
    for (const d of zichtbaar) if (!d.stem) nieuw.add(d.sleutel);
    bewaarKeuze(nieuw);
  };
  const nietsAan = () => zet({ doelen: [] });

  const etiketVan = (d: WizardDoel) => (d.klassen.length < stand.klassen.length
    ? alleenVoor(d.klassen.map((i) => klassenKort[i] ?? ''))
    : '');

  const gaVerder = () => {
    // Zonder keuze is "geen doelen" een bewuste keuze: het voorstel komt dan niet terug.
    if (gekozen === 0) zet({ doelen: [] });
    else if (stand.doelen !== null) zet({ doelen: (lijst ?? []).filter((d) => gekozenSet.has(d.sleutel)).map((d) => d.sleutel) });
    verder();
  };
  const zonderDoelen = () => {
    zet({ doelen: [] });
    verder();
  };

  // Geen doelen om uit te kiezen: laden, een fout, of niets gevonden.
  if (gegevens.klasOnbekend || gegevens.geenOfficieleDoelen) {
    return (
      <div className="nc-stap-inhoud">
        <p className="nc-melding">{GEEN_OFFICIELE_DOELEN}</p>
        <StapKnoppen terug={terug} verder={zonderDoelen} verderLabel={KNOP_VERDER_ZONDER_DOELEN} />
      </div>
    );
  }
  if (gegevens.matrix.status === 'fout' || gegevens.status === 'fout') {
    return (
      <div className="nc-stap-inhoud">
        <FoutBericht fout={FOUT_DOELEN_LADEN} onOpnieuw={gegevens.matrix.status === 'fout' ? gegevens.opnieuwMatrix : gegevens.opnieuw} />
        <StapKnoppen terug={terug} verder={zonderDoelen} verderLabel={KNOP_VERDER_ZONDER_DOELEN} />
      </div>
    );
  }
  if (gegevens.status !== 'klaar' || !gegevens.doelen || !lijst) {
    return (
      <div className="nc-stap-inhoud">
        <LaadBericht tekst={DOELEN_LADEN} />
        <StapKnoppen terug={terug} verder={zonderDoelen} verderLabel={KNOP_VERDER_ZONDER_DOELEN} />
      </div>
    );
  }
  if (gegevens.doelen.geenVak || lijst.length === 0) {
    return (
      <div className="nc-stap-inhoud">
        <p className="nc-melding">{geenDoelenVoorVakHier(vak)}</p>
        <StapKnoppen terug={terug} verder={zonderDoelen} verderLabel={KNOP_VERDER_ZONDER_DOELEN} />
      </div>
    );
  }

  const rijen = (doelen: readonly WizardDoel[]) => (
    <ul className="nc-doelen">
      {doelen.map((d) => <DoelRij key={d.sleutel} doel={d} aan={gekozenSet.has(d.sleutel)} wissel={() => wissel(d)} etiket={etiketVan(d)} />)}
    </ul>
  );

  return (
    <div className="nc-stap-inhoud">
      <p className="nc-intro">{doelenInleiding(vak, klassenKort)}</p>
      {onderwerp !== '' && (
        <p className="nc-intro">{passendAantal > 0 ? doelenPassenBijOnderwerp(passendAantal, onderwerp, stand.doelen === null) : geenDoelBijOnderwerp(onderwerp)}</p>
      )}

      <div className="nc-gereedschap">
        <div className="nc-knoprij">
          <button type="button" className="btn btn-ghost btn-sm" onClick={allesAan}>{KNOP_ALLES_AANVINKEN}</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={nietsAan}>{KNOP_NIETS_AANVINKEN}</button>
        </div>
        <p className="nc-teller" role="status" aria-live="polite">{doelenTeller(gekozen, lijst.length)}</p>
      </div>

      <div className="field">
        <label htmlFor={`${id}-zoek`}>{ZOEK_IN_DOELEN}</label>
        <input id={`${id}-zoek`} className="input" type="search" autoComplete="off" value={zoek} onChange={(e) => setZoek(e.target.value)} />
      </div>

      {past.length > 0 && (
        <fieldset className="nc-groep">
          <legend>{GROEP_PAST_BIJ_ONDERWERP}</legend>
          {rijen(past)}
        </fieldset>
      )}
      {andere.length > 0 && (
        <fieldset className="nc-groep">
          <legend className={past.length === 0 ? 'sr-only' : undefined}>{groepAndereDoelen(vak)}</legend>
          {rijen(andere)}
        </fieldset>
      )}
      {stem.length > 0 && (
        <details className="nc-meer">
          <summary>{GROEP_STEM}</summary>
          <div className="nc-meer-inhoud">{rijen(stem)}</div>
        </details>
      )}
      {zichtbaar.length === 0 && <p className="nc-melding">{geenDoelenBijZoek(zoek.trim())}</p>}

      <StapKnoppen
        terug={terug}
        verder={gaVerder}
        verderLabel={gekozen === 0 ? KNOP_VERDER_ZONDER_DOELEN : KNOP_VERDER}
        uitleg={gekozen === 0 ? ZONDER_DOELEN_GEEN_TELLING : undefined}
      />
    </div>
  );
}
