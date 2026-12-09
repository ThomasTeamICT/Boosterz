// De les van het lichtlabo (einde 6de leerjaar), LM-6: de keuze tussen de twee oefeningen en de check, per oefening een paneel naast
// de 3D-kijkdoos, de klasvraag (stoffen) en de presentertoetsen op het bord, 'Wat ik al kan', voorlezen en prikkelarm.
//
// Dun, zoals het 4de: tikken en toetsen worden acties van de lesmachine (src/lib/basis/lichtkamer/les), en de toestand van de
// lesmachine gaat naar de kijkdoos (doos.toon). Het onderdeel heeft geen eigen main of h1: dat doet het scherm (LM-7), dat ook
// html[data-bord] zet voor het bord. Geen naam en geen opslag door dit onderdeel: het bewijs gaat naar `bewijs` (null op het bord
// en bij uitproberen; op het kindscherm de geheugenontvanger van useKindBewijs('einde-6de'), met een spiegel in de
// sessionStorage van het tabblad). Er wordt niets getypt: de sortering gaat met keuzelijsten, het plan met knoppen en vinkjes.

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Blinds, FlaskConical, ListChecks, Moon, Volume2 } from 'lucide-react';
import { CHECKS_6 } from '../../../lib/basis/lichtkamer';
import {
  KLASVRAAG_GESLOTEN,
  LEGE_STAND,
  OEFENING_VOLGORDE_6,
  beginGordijn,
  beginStoffen,
  eersteTeltVoor,
  focusSoort,
  gordijnBewijzen,
  gordijnReducer,
  gordijnScene,
  isGemeten,
  klasvraagReducer,
  klasvraagStoffen,
  maakCheckMachine,
  naastOefening,
  nieuweMeldingen,
  oefeningTekst6,
  presenterActie,
  sluitNaMs,
  spreekCheck,
  stoffenBewijzen,
  stoffenReducer,
  stoffenScene,
  voegBewijsToe,
  zegTerugkoppeling,
  type BewijsMelding,
  type BewijsOntvanger,
  type BewijsStand,
  type CheckLesActie,
  type CheckLesToestand,
  type StoffenActie,
  type ZesdeOefening,
} from '../../../lib/basis/lichtkamer/les';
import '../../../styles/basis-lichtkamer-momenten.css';
import { BackIcon, CheckIcon } from '../../icons';
import type { Kijkdoos, KijkdoosStatus, SceneToestand, Zicht } from '../kijkdoos';
import { CheckPaneel } from './CheckPaneel';
import { GordijnPaneel } from './GordijnPaneel';
import { Kijkvak } from './Kijkvak';
import { KlasvraagDialoog, KlasvraagKnop } from './Klasvraag';
import type { LesStand } from './LichtkamerLes';
import { Terugkoppeling } from './LesOnderdelen';
import { StoffenPaneel } from './StoffenPaneel';
import { useVoorlezen } from './useVoorlezen';
import { WatIkKan } from './WatIkKan';

export type Scherm6 = 'keuze' | ZesdeOefening | 'check' | 'kan';

export interface LichtkamerLes6deProps {
  /** 'kind': de eigen Chromebook. 'bord': het digibord (klasvraag, uitkomst, presentertoetsen). 'uitproberen': de leerkracht op de laptop. */
  stand: LesStand;
  /** Waar het bewijs heen gaat; null op het bord en bij uitproberen. */
  bewijs: BewijsOntvanger | null;
  /** Waarmee het onderdeel opent (voor de ontwikkelpagina en de tests). Standaard het bord: de eerste oefening; anders de keuze. */
  beginScherm?: Scherm6;
}

const MOMENT = 'einde-6de' as const;
const CHECK_6 = maakCheckMachine(CHECKS_6);
const beginCheck = (bewijs: BewijsOntvanger | null): CheckLesToestand => CHECK_6.beginUitStand(bewijs?.stand?.() ?? LEGE_STAND);
const checkReducer6 = (t: CheckLesToestand, a: CheckLesActie): CheckLesToestand => CHECK_6.reducer(t, a);
const KEUZE_ZEG = 'Kies een oefening.';

const ZICHTEN: readonly { zicht: Zicht; naam: string }[] = [
  { zicht: 'voor', naam: 'Van voor' },
  { zicht: 'schuin', naam: 'Schuin' },
  { zicht: 'opzij', naam: 'Van opzij' },
  { zicht: 'boven', naam: 'Van boven' },
];
const TEGELS = [
  { scherm: 'stoffen-in-de-lichtstraal', Icoon: FlaskConical },
  { scherm: 'onderzoek-gordijn', Icoon: Blinds },
  { scherm: 'check', Icoon: ListChecks },
] as const;

const isOefening = (s: Scherm6): s is ZesdeOefening => (OEFENING_VOLGORDE_6 as readonly string[]).includes(s);

export function LichtkamerLes6de({ stand, bewijs, beginScherm }: LichtkamerLes6deProps) {
  const bord = stand === 'bord';
  const [scherm, setScherm] = useState<Scherm6>(beginScherm ?? (bord ? 'stoffen-in-de-lichtstraal' : 'keuze'));
  const [stoffen, dStoffen] = useReducer(stoffenReducer, undefined, beginStoffen);
  const [gordijn, dGordijn] = useReducer(gordijnReducer, undefined, beginGordijn);
  const [check, dCheck] = useReducer(checkReducer6, bewijs, beginCheck);
  const [vraag, dVraag] = useReducer(klasvraagReducer, KLASVRAAG_GESLOTEN);
  const [prikkelarm, setPrikkelarm] = useState(false);
  const [status, setStatus] = useState<KijkdoosStatus>('laden');
  const [beschrijving, setBeschrijving] = useState('');
  const doosRef = useRef<Kijkdoos | null>(null);
  const kopRef = useRef<HTMLHeadingElement>(null);
  const vraagKnop = useRef<HTMLButtonElement>(null);
  const focusTerug = useRef(false);

  // ── Bewijs: wat de oefeningen opleveren gaat naar de ontvanger (met het eerste antwoord van de check), 'Wat ik al kan' leest hetzelfde.
  const [bewijsStand, setBewijsStand] = useState<BewijsStand>(() => bewijs?.stand?.() ?? LEGE_STAND);
  const verzonden = useRef<ReadonlyMap<string, string>>(new Map());
  const eersteTelt = useMemo(() => eersteTeltVoor(MOMENT), []);
  const meldingen = useMemo<BewijsMelding[]>(() => [...stoffenBewijzen(stoffen), ...gordijnBewijzen(gordijn), ...CHECK_6.bewijzen(check)], [stoffen, gordijn, check]);
  useEffect(() => {
    const { nieuw, verzonden: volgende } = nieuweMeldingen(verzonden.current, meldingen);
    verzonden.current = volgende;
    if (nieuw.length === 0) return;
    setBewijsStand((s) => nieuw.reduce((a, m) => voegBewijsToe(a, m, eersteTelt(m.id)), s));
    for (const m of nieuw) bewijs?.geef(m);
  }, [meldingen, bewijs, eersteTelt]);

  // ── Wat in beeld is, en wat de voorleesstem erover zegt.
  const oefening = isOefening(scherm) ? scherm : null;
  const tekst = oefening ? oefeningTekst6(oefening) : null;
  const vraagNu = CHECK_6.huidigeVraag(check);
  const hoorTekst = useMemo(() => {
    switch (scherm) {
      case 'check':
        return vraagNu ? spreekCheck(vraagNu, false) : 'Klaar met de check.';
      case 'kan':
        return 'Wat ik al kan.';
      case 'keuze':
        return KEUZE_ZEG;
      default:
        return oefeningTekst6(scherm).zeg;
    }
  }, [scherm, vraagNu]);
  const voorlezen = useVoorlezen(prikkelarm, hoorTekst);
  const { leesVoor } = voorlezen;
  // Wat vanzelf voorgelezen wordt: de opdracht als een scherm opent, daarna elke nieuwe terugkoppeling (een nieuw object).
  const tk = scherm === 'stoffen-in-de-lichtstraal' ? stoffen.terugkoppeling : scherm === 'onderzoek-gordijn' ? gordijn.terugkoppeling : null;
  const uitkomst = useMemo(() => (scherm === 'check' ? CHECK_6.uitkomstBij(check, check.vraag) : null), [scherm, check]);
  const volg = useMemo<{ zeg: string } | null>(() => {
    if (uitkomst) return { zeg: uitkomst.spreek };
    return tk ? { zeg: zegTerugkoppeling(tk) } : null;
  }, [tk, uitkomst]);
  const vorigeLezing = useRef<Scherm6 | null>(null);
  useEffect(() => {
    const nieuwScherm = vorigeLezing.current !== scherm;
    vorigeLezing.current = scherm;
    leesVoor(!nieuwScherm && volg ? volg.zeg : hoorTekst);
  }, [scherm, volg, hoorTekst, leesVoor]);

  const scene = useMemo<SceneToestand>(() => (scherm === 'onderzoek-gordijn' ? gordijnScene(gordijn) : stoffenScene(stoffen)), [scherm, stoffen, gordijn]);

  // ── Navigatie: de focus gaat naar de kop van het nieuwe scherm.
  const eerderScherm = useRef(scherm);
  const sluitVraag = useCallback((metFocus: boolean) => {
    focusTerug.current = metFocus;
    dVraag({ type: 'sluit' });
  }, []);
  // Op het bord loopt de klasvraag mee met het paneel van de stoffen zolang ze openstaat: een andere stof zet ze terug, een meting toont de uitkomst.
  const vraagOpen = useRef(false);
  vraagOpen.current = vraag.open;
  const stoffenNu = useRef(stoffen);
  stoffenNu.current = stoffen;
  const dStoffenMetVraag = useCallback((a: StoffenActie) => {
    const voor = stoffenNu.current;
    dStoffen(a);
    if (!vraagOpen.current) return;
    if (a.type === 'kies') dVraag({ type: 'reset' });
    else if (a.type === 'toon') dVraag({ type: 'toon' });
    else if (a.type === 'meet' && !isGemeten(voor) && isGemeten(stoffenReducer(voor, a))) dVraag({ type: 'toon' });
  }, []);
  const gaNaar = useCallback(
    (s: Scherm6) => {
      setScherm(s);
      sluitVraag(false);
    },
    [sluitVraag],
  );
  useEffect(() => {
    if (eerderScherm.current !== scherm) kopRef.current?.focus();
    eerderScherm.current = scherm;
  }, [scherm]);
  useEffect(() => {
    if (!vraag.open && focusTerug.current) {
      focusTerug.current = false;
      vraagKnop.current?.focus();
    }
  }, [vraag.open]);

  // ── De klasvraag (alleen op het bord, bij de stoffen): sluit vanzelf na 4,5 s, behalve in de prikkelarme stand.
  const stofNu = stoffen.stof;
  const kv = useMemo(() => {
    if (!bord || oefening !== 'stoffen-in-de-lichtstraal') return null;
    const k = klasvraagStoffen(stofNu);
    // De keuzes zijn lang: de knoppen tonen het nummer én het woord, anders weet niemand wat 1, 2 of 3 is (zoals in het prototype).
    return { ...k, keuzes: k.opties.map((o, i) => `${i + 1}. ${o}`) };
  }, [bord, oefening, stofNu]);
  useEffect(() => {
    if (!vraag.open || !vraag.getoond) return;
    const ms = sluitNaMs(prikkelarm);
    if (ms === null) return;
    const id = window.setTimeout(() => sluitVraag(true), ms);
    return () => window.clearTimeout(id);
  }, [vraag.open, vraag.getoond, prikkelarm, sluitVraag]);
  useEffect(() => {
    if (!kv && vraag.open) sluitVraag(false);
  }, [kv, vraag.open, sluitVraag]);

  // ── Presentertoetsen en Escape (op het bord): PageDown en PageUp bladeren, spatie toont de uitkomst van de stoffen.
  const laatste = useRef({ stand, oefening, vraag, gaNaar, sluitVraag, dStoffenMetVraag });
  laatste.current = { stand, oefening, vraag, gaNaar, sluitVraag, dStoffenMetVraag };
  useEffect(() => {
    if (!bord) return;
    const onKey = (e: KeyboardEvent) => {
      const n = laatste.current;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && n.vraag.open) {
        e.preventDefault();
        n.sluitVraag(true);
        return;
      }
      const el = e.target instanceof HTMLElement ? e.target : null;
      const soort = focusSoort(el?.tagName, el?.getAttribute('role'), !!el?.isContentEditable);
      if (e.repeat && soort !== 'invoer' && (e.key === 'PageDown' || e.key === 'PageUp')) {
        // Een ingedrukt gehouden toets bladert niet door alle oefeningen.
        e.preventDefault();
        return;
      }
      const actie = presenterActie(e.key, soort, { stand: n.stand, oefening: n.oefening, uitkomstGetoond: false, kanTonen: n.oefening === 'stoffen-in-de-lichtstraal' });
      if (!actie) return;
      e.preventDefault();
      if (actie.type === 'toon-uitkomst') n.dStoffenMetVraag({ type: 'toon' });
      else n.gaNaar(naastOefening(n.oefening, actie.type === 'volgende-oefening' ? 'volgende' : 'vorige', OEFENING_VOLGORDE_6));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [bord]);

  // ── De knoppen onder de kijkdoos.
  const zetZicht = (z: Zicht) => doosRef.current?.zetZicht(z);

  const klaarMet: Record<string, boolean> = {
    // Ook na het herladen van het tabblad: het bewijs komt dan uit de ontvanger.
    'stoffen-in-de-lichtstraal': stoffen.bewijzen['6-stoffen']?.juist === true || bewijsStand['6-stoffen']?.juist === true,
    'onderzoek-gordijn': gordijn.bewijzen['6-cyclus'] !== undefined || bewijsStand['6-cyclus'] !== undefined,
    check: check.eerste.every((e) => e !== null) || CHECKS_6.every((v) => bewijsStand[v.id] !== undefined),
  };
  const heeftBewijs = Object.keys(bewijsStand).length > 0;
  const zonder3d = status === 'geen3d';

  const terug = bord ? null : (
    <button type="button" className="b-knop b-lk-terug" onClick={() => gaNaar('keuze')}>
      <BackIcon size={18} aria-hidden="true" />
      Terug naar de oefeningen
    </button>
  );

  return (
    <div className="b-lk-les" data-stand={stand} data-moment="6de" data-prikkelarm={prikkelarm ? '' : undefined} data-vraag-open={kv && vraag.open ? '' : undefined}>
      <div className="b-lk-gereedschap" role="group" aria-label="Hulp bij het kijken en luisteren">
        {voorlezen.beschikbaar ? (
          <>
            <button type="button" className="b-knop" aria-pressed={voorlezen.aan} onClick={() => voorlezen.zetAan(!voorlezen.aan)}>
              <Volume2 size={18} aria-hidden="true" />
              Voorlezen
            </button>
            <button type="button" className="b-knop" onClick={() => voorlezen.hoorNogEens(hoorTekst)}>
              <Volume2 size={18} aria-hidden="true" />
              Hoor het nog eens
            </button>
          </>
        ) : null}
        <button type="button" className="b-knop" aria-pressed={prikkelarm} onClick={() => setPrikkelarm(!prikkelarm)}>
          <Moon size={18} aria-hidden="true" />
          Prikkelarm
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {beschrijving}
      </p>

      {bord ? (
        <nav aria-label="Oefeningen" className="b-lk-nav">
          <ul>
            {OEFENING_VOLGORDE_6.map((o) => (
              <li key={o}>
                <button type="button" className="b-knop b-lk-groot" aria-current={scherm === o ? 'true' : undefined} onClick={() => gaNaar(o)}>
                  {oefeningTekst6(o).titel}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {scherm === 'keuze' ? (
        <section className="b-lk-keuze-scherm">
          <h2 ref={kopRef} tabIndex={-1}>
            Kies een oefening
          </h2>
          <ul className="b-lk-tegels">
            {TEGELS.map(({ scherm: s, Icoon }) => (
              <li key={s}>
                <button type="button" className="b-lk-tegel" onClick={() => gaNaar(s)}>
                  <Icoon size={36} aria-hidden="true" />
                  <span className="b-lk-tegel-tekst">
                    <span className="b-lk-tegel-naam">{s === 'check' ? 'De check' : oefeningTekst6(s).titel}</span>
                    <span className="b-lk-tegel-hint">{s === 'check' ? 'Drie vragen' : oefeningTekst6(s).hint}</span>
                  </span>
                  {klaarMet[s] ? (
                    <span className="b-lk-gedaan">
                      <CheckIcon size={18} aria-hidden="true" />
                      gedaan
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
          {heeftBewijs ? <WatIkKan stand={bewijsStand} moment={MOMENT} kop={false} /> : null}
        </section>
      ) : null}

      {oefening && tekst ? (
        <div className="b-lk-oefen">
          {terug}
          <div className="b-lk-links">
            <div className="b-lk-doos">
              <Kijkvak
                doosRef={doosRef}
                scene={scene}
                bord={bord}
                voorwerp="boom"
                stralen={false}
                prikkelarm={prikkelarm}
                opWijziging={() => undefined}
                opBeschrijving={(t) => setBeschrijving((v) => (v === t ? v : t))}
                opStatus={setStatus}
              />
              {kv && vraag.open ? (
                <KlasvraagDialoog
                  vraag={kv}
                  toestand={vraag}
                  dispatch={dVraag}
                  sluit={() => sluitVraag(true)}
                  toonUitkomst={() => {
                    dVraag({ type: 'toon' });
                    dStoffen({ type: 'toon' });
                  }}
                  volgende={() => undefined}
                />
              ) : null}
              {/* Zonder kijkdoos (geen 3D, of de context ging verloren) doen deze knoppen niets: dan staan ze er niet. */}
              {status === 'geen3d' || status === 'contextverlies' ? null : (
                <div className="b-lk-balk">
                  <div className="b-lk-balk-groep" role="group" aria-label="Kijken">
                    {ZICHTEN.map((z) => (
                      <button key={z.zicht} type="button" className="b-lk-knop" onClick={() => zetZicht(z.zicht)}>
                        {z.naam}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="b-lk-rechts">
            <h2 ref={kopRef} tabIndex={-1}>
              {tekst.titel}
            </h2>
            <p className="b-lk-hint">{tekst.hint}</p>
            <ol className="b-lk-stappen">
              {tekst.stappen.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            {kv ? (
              <div className="b-lk-acties">
                <KlasvraagKnop open={vraag.open} knopRef={vraagKnop} onClick={() => dVraag({ type: 'open', aantal: kv.opties.length })} />
              </div>
            ) : null}
            {zonder3d ? (
              <div className="b-lk-paneel">
                <Terugkoppeling
                  soort="info"
                  titel="Deze oefening heeft de kijkdoos nodig."
                  uitleg={bord ? 'Werk met echte stoffen, een zaklamp en een stuk gordijnstof.' : 'De check en Wat ik al kan werken wel. Werk anders met echte stoffen, een zaklamp en een stuk gordijnstof.'}
                />
                {bord ? null : (
                  <div className="b-lk-acties">
                    <button type="button" className="b-knop b-lk-hoofd b-lk-groot" onClick={() => gaNaar('check')}>
                      Naar de check
                    </button>
                    <button type="button" className="b-knop b-lk-groot" onClick={() => gaNaar('kan')}>
                      Wat ik al kan
                    </button>
                  </div>
                )}
              </div>
            ) : oefening === 'stoffen-in-de-lichtstraal' ? (
              <StoffenPaneel t={stoffen} dispatch={bord ? dStoffenMetVraag : dStoffen} />
            ) : (
              <GordijnPaneel t={gordijn} dispatch={dGordijn} />
            )}
          </div>
        </div>
      ) : null}

      {scherm === 'check' ? (
        <section className="b-lk-check">
          {terug}
          <h2 ref={kopRef} tabIndex={-1}>
            De check
          </h2>
          <p className="b-lk-uitleg">Drie vragen. Je eerste antwoord telt.</p>
          <CheckPaneel t={check} dispatch={dCheck} naarWatIkKan={() => gaNaar('kan')} machine={CHECK_6} />
        </section>
      ) : null}

      {scherm === 'kan' ? (
        <div className="b-lk-kan-scherm">
          {terug}
          <WatIkKan stand={bewijsStand} moment={MOMENT} kopRef={kopRef} />
          <div className="b-lk-acties">
            <button type="button" className="b-knop b-lk-groot" onClick={() => gaNaar('keuze')}>
              Kies een oefening
            </button>
            {CHECK_6.isKlaar(check) ? (
              <button
                type="button"
                className="b-knop b-lk-groot"
                onClick={() => {
                  dCheck({ type: 'opnieuw' });
                  gaNaar('check');
                }}
              >
                Probeer de check nog eens
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
