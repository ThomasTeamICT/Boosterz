// Stap 1 van "Nieuwe cursus": voor welke klas? (docs/NIEUWE-CURSUS.md § 6.2)
//
// Een zoekveld met voorstellen als gewone knoppen eronder (toetsenbord: Tab, of Enter voor het eerste voorstel), jaarknoppen
// als het jaar ontbreekt, een etiket per gekozen klas, "Nog een klas toevoegen" en de uitwegen. Bij precies één klas die
// beroepskwalificaties kan hebben komt de vraag "algemeen vak of praktijk?" (NC-4); bij meer klassen vervalt praktijk.

import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FoutBericht, LaadBericht } from '../curriculum/LaadStatus';
import { AddIcon, CloseIcon } from '../icons';
import { jaarTekst, MAX_OOK } from '../../lib/doelgroep';
import { klasKort, zoekKlassen, type KlasVoorstel } from '../../lib/klasZoek';
import type { KlasKeuze } from '../../lib/nieuweCursus';
import { naKlasWijziging } from '../../lib/nieuweCursusPraktijk';
import {
  aantalVoorstellen, FOUT_KIES_KLAS, FOUT_KLASSEN_LADEN, geenKlasGevonden, GEKOZEN_KLASSEN, KLAS_HULP, KLAS_VELD, KLAS_VOORBEELD,
  kiesHetJaar, KLASSEN_LADEN, KNOP_NOG_EEN_KLAS, LINK_ALLE_RICHTINGEN, MEER_KEUZES, VERDER_ZONDER_KLAS, verwijderKlas, VOORSTELLEN,
} from '../../lib/nieuweCursusTeksten';
import type { StapProps } from './stapProps';
import { LuiGrens } from './LuiGrens';
import { StapKnoppen } from './StapKnoppen';
import { useVertraagd } from './useVertraagd';
import { vandaagLokaal } from './useWizardGegevens';

// De vraag over praktijk weet welke richtingen beroepskwalificaties hebben: die code zit in een eigen chunk (NC-4).
const PraktijkVraag = lazy(() => import('./PraktijkVraag').then((m) => ({ default: m.PraktijkVraag })));

const MAX_KLASSEN = MAX_OOK + 1;

/**
 * Dezelfde richting, soort en jaar is dezelfde klas, ook als ze een andere variant is (gewoon en duaal): zo ontdubbelt de
 * opslag ook (`leesStand`, `leesOok` in doelgroep.ts). Een tweede variant wordt hier dus geweigerd in plaats van later stil
 * weg te vallen.
 */
function klasSleutel(k: Pick<KlasKeuze, 'groep' | 'soort' | 'jaar'>): string {
  return `${k.groep}|${k.soort}|${k.jaar ?? ''}`;
}

/** Eén lijst met voorstellen: een knop per klas, of de titel met jaarknoppen als het jaar nog ontbreekt. */
function Voorstellen({ lijst, kies }: { lijst: readonly KlasVoorstel[]; kies: (v: KlasVoorstel, jaar?: number) => void }) {
  return (
    <ul className="nc-lijst">
      {lijst.map((v) => (
        <li key={`${v.groep}|${v.onderdeel ?? ''}|${v.jaar ?? ''}`}>
          {v.jaar !== undefined || v.jaren.length === 0 ? (
            <button type="button" className="nc-voorstel" onClick={() => kies(v, v.jaar)}>{v.label}</button>
          ) : (
            <div className="nc-jaarkeuze">
              <span>{kiesHetJaar(v.titel)}</span>
              <span className="nc-jaren">
                {v.jaren.map((j) => (
                  <button key={j} type="button" className="btn btn-ghost" aria-label={`${v.titel}, ${jaarTekst(j)}`} onClick={() => kies(v, j)}>
                    {jaarTekst(j)}
                  </button>
                ))}
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function KlasStap({ stand, zet, gegevens, terug, verder }: StapProps) {
  const id = useId();
  const [tekst, setTekst] = useState('');
  const [toevoegen, setToevoegen] = useState(false);
  const [fout, setFout] = useState('');
  const vertraagd = useVertraagd(tekst, 350);
  const veldRef = useRef<HTMLInputElement>(null);
  const nogEenRef = useRef<HTMLButtonElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const vandaag = useMemo(vandaagLokaal, []);

  const matrix = gegevens.matrix.status === 'klaar' ? gegevens.matrix.waarde.matrix : undefined;
  const gevonden = useMemo(
    () => (matrix && tekst.trim() !== '' ? zoekKlassen(matrix, tekst, vandaag) : { voorstellen: [] as KlasVoorstel[], meer: [] as KlasVoorstel[] }),
    [matrix, tekst, vandaag],
  );
  const aantal = gevonden.voorstellen.length + gevonden.meer.length;
  const volledig = stand.klassen.length >= MAX_KLASSEN;
  const toonVeld = !volledig && (stand.klassen.length === 0 || toevoegen);
  /** De melding "geen klas gevonden" pas als het typen even stil is en de lijst echt leeg is. */
  const geenGevonden = matrix !== undefined && tekst.trim() !== '' && vertraagd === tekst && aantal === 0;

  // Na het toevoegen van een klas staat het veld weg: de focus gaat naar de knop "Nog een klas toevoegen", of naar "Verder"
  // als er geen klas meer bij kan.
  const [focusNaKiezen, setFocusNaKiezen] = useState(false);
  useEffect(() => {
    if (!focusNaKiezen) return;
    (nogEenRef.current ?? wrapRef.current?.querySelector<HTMLButtonElement>('.nc-verder button'))?.focus();
    setFocusNaKiezen(false);
  }, [focusNaKiezen, stand.klassen.length]);

  // Na "Verwijder …" verdwijnt de knop met de focus: ze gaat naar de knop van de klas die op die plaats komt (of de vorige).
  const [focusNaVerwijderen, setFocusNaVerwijderen] = useState<number | null>(null);
  useEffect(() => {
    if (focusNaVerwijderen === null) return;
    const knoppen = wrapRef.current?.querySelectorAll<HTMLButtonElement>('.nc-etiket-weg');
    if (knoppen && knoppen.length > 0) knoppen[Math.min(focusNaVerwijderen, knoppen.length - 1)].focus();
    else veldRef.current?.focus();
    setFocusNaVerwijderen(null);
  }, [focusNaVerwijderen, stand.klassen.length]);

  const kies = (v: KlasVoorstel, jaar?: number) => {
    const klas: KlasKeuze = {
      groep: v.groep,
      titel: v.titel,
      soort: 'so',
      ...(v.graad !== undefined ? { graad: v.graad } : {}),
      ...(jaar !== undefined ? { jaar } : {}),
      ...(v.onderdeel !== undefined ? { onderdeel: v.onderdeel } : {}),
    };
    setTekst('');
    setFout('');
    setToevoegen(false);
    setFocusNaKiezen(true);
    if (stand.klassen.some((k) => klasSleutel(k) === klasSleutel(klas)) || stand.klassen.length >= MAX_KLASSEN) return;
    zet({ ...naKlasWijziging([...stand.klassen, klas]), zonderKlas: false });
  };

  const verwijder = (i: number) => {
    const klassen = stand.klassen.filter((_, j) => j !== i);
    zet(naKlasWijziging(klassen));
    setFocusNaVerwijderen(i);
  };

  const gaVerder = () => {
    if (stand.klassen.length === 0) {
      setFout(FOUT_KIES_KLAS);
      veldRef.current?.focus();
      return;
    }
    verder();
  };

  const zonderKlas = () => {
    zet({ klassen: [], zonderKlas: true, praktijk: false, doelen: null, competenties: null });
    verder();
  };

  const beschrijving = [`${id}-hulp`, `${id}-voorbeeld`, geenGevonden ? `${id}-geen` : '', fout ? `${id}-fout` : ''].filter(Boolean).join(' ');

  return (
    <div className="nc-stap-inhoud" ref={wrapRef}>
      {gegevens.matrix.status === 'laden' && <LaadBericht tekst={KLASSEN_LADEN} />}
      {gegevens.matrix.status === 'fout' && <FoutBericht fout={FOUT_KLASSEN_LADEN} onOpnieuw={gegevens.opnieuwMatrix} />}

      {stand.klassen.length > 0 && (
        <ul className="nc-etiketten" aria-label={GEKOZEN_KLASSEN}>
          {stand.klassen.map((k, i) => (
            <li key={klasSleutel(k)} className="nc-etiket">
              <span>{klasKort(k)}</span>
              <button type="button" className="nc-etiket-weg" aria-label={verwijderKlas(klasKort(k))} onClick={() => verwijder(i)}>
                <CloseIcon size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {toonVeld && (
        <div className="field">
          <label htmlFor={`${id}-veld`}>{KLAS_VELD}</label>
          <input
            id={`${id}-veld`}
            ref={veldRef}
            className="input"
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={tekst}
            aria-describedby={beschrijving}
            aria-invalid={fout ? true : undefined}
            onChange={(e) => { setTekst(e.target.value); setFout(''); }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              const eerste = gevonden.voorstellen[0] ?? gevonden.meer[0];
              if (eerste && eerste.jaar !== undefined) kies(eerste, eerste.jaar);
            }}
          />
          <span className="hint" id={`${id}-voorbeeld`}>{KLAS_VOORBEELD}</span>
          <span className="hint" id={`${id}-hulp`}>{KLAS_HULP}</span>
          {fout && <p className="nc-fout" id={`${id}-fout`} role="alert">{fout}</p>}
        </div>
      )}

      {toonVeld && (
        <>
          {/* Bij nul voorstellen leest een schermlezer hier ook de uitleg; de zichtbare zin staat eronder. */}
          <p className="sr-only" role="status">
            {tekst.trim() !== '' && vertraagd === tekst && matrix ? (aantal === 0 ? geenKlasGevonden(tekst.trim()) : aantalVoorstellen(aantal)) : ''}
          </p>
          {geenGevonden && <p className="nc-melding" id={`${id}-geen`}>{geenKlasGevonden(tekst.trim())}</p>}
          {gevonden.voorstellen.length > 0 && (
            <div className="nc-voorstellen">
              <p className="nc-kopje">{VOORSTELLEN}</p>
              <Voorstellen lijst={gevonden.voorstellen} kies={kies} />
            </div>
          )}
        </>
      )}

      {!volledig && stand.klassen.length > 0 && !toevoegen && (
        <p>
          <button ref={nogEenRef} type="button" className="btn btn-ghost" onClick={() => { setToevoegen(true); setTimeout(() => veldRef.current?.focus(), 0); }}>
            <AddIcon size={16} aria-hidden="true" /> {KNOP_NOG_EEN_KLAS}
          </button>
        </p>
      )}

      <details className="nc-meer" key={gevonden.voorstellen.length === 0 && gevonden.meer.length > 0 ? 'open' : 'dicht'} open={gevonden.voorstellen.length === 0 && gevonden.meer.length > 0}>
        <summary>{MEER_KEUZES}</summary>
        <div className="nc-meer-inhoud">
          {gevonden.meer.length > 0 && <Voorstellen lijst={gevonden.meer} kies={kies} />}
          <p><Link to="/cursussen/richtingen">{LINK_ALLE_RICHTINGEN}</Link></p>
        </div>
      </details>

      {gegevens.infos && stand.klassen.length > 0 && (
        <LuiGrens fout={null}>
          <Suspense fallback={null}>
            <PraktijkVraag stand={stand} zet={zet} infos={gegevens.infos} />
          </Suspense>
        </LuiGrens>
      )}

      {stand.klassen.length === 0 && (
        <p>
          <button type="button" className="btn btn-quiet nc-uitweg" onClick={zonderKlas}>{VERDER_ZONDER_KLAS}</button>
        </p>
      )}

      <StapKnoppen terug={terug} verder={gaVerder} />
    </div>
  );
}
