// De les van het poppenhuis (einde kleuter), LM-6: de keuze tussen de drie oefeningen en de check, per oefening een paneel naast
// de 3D-kijkdoos, 'Wat ik al kan', voorlezen (standaard aan) en prikkelarm, en op het bord de presentertoetsen.
//
// Het toestel van de kleuters is een gedeeld toestel in een hoek: geen naam, geen invoerveld, niets om te lezen als opdracht (alles
// wordt voorgelezen) en niets bewaard. Het bewijs leeft alleen in het geheugen van `bewijs` (zie useKindBewijs: voor de kleuters
// zonder spiegel naar de opslag). 'Opnieuw (ander kind)' laat het hele onderdeel opnieuw beginnen en maakt de ontvanger leeg.
//
// Dun, zoals het 4de: tikken en toetsen worden acties van de lesmachine (src/lib/basis/lichtkamer/les), en de toestand van de
// lesmachine gaat naar de kijkdoos (doos.toon). Geen eigen main of h1: dat doet het scherm (LM-7), dat ook html[data-bord] zet.
// De pijltjes op de kijkdoos vangt dit onderdeel op (Z12): alleen de lesmachine weet of een draai mag.

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { FlipHorizontal, Lightbulb, ListChecks, Moon, Sun, Volume2 } from 'lucide-react';
import { CHECKS_K } from '../../../lib/basis/lichtkamer';
import {
  HOOR_NOG_EENS,
  LEGE_STAND,
  OEFENING_VOLGORDE_K,
  OPNIEUW_ANDER_KIND,
  beginBronnen,
  beginGrootKlein,
  beginSpiegel,
  bronnenBewijzen,
  bronnenReducer,
  bronnenScene,
  eersteTeltVoor,
  focusSoort,
  grootKleinBewijzen,
  grootKleinReducer,
  grootKleinScene,
  maakCheckMachine,
  naastOefening,
  nieuweMeldingen,
  oefeningTekstKleuter,
  presenterActie,
  rijVoorlezen,
  spiegelBewijzen,
  spiegelReducer,
  spiegelScene,
  spreekCheck,
  verhuisNaMs,
  voegBewijsToe,
  wachtOpVerhuis,
  watIkKan,
  zegTerugkoppeling,
  type BewijsMelding,
  type BewijsOntvanger,
  type BewijsStand,
  type CheckLesActie,
  type CheckLesToestand,
  type KleuterOefening,
} from '../../../lib/basis/lichtkamer/les';
import '../../../styles/basis-lichtkamer-momenten.css';
import { BackIcon, CheckIcon, RetryIcon } from '../../icons';
import type { Kijkdoos, KijkdoosStatus, SceneToestand, Zicht } from '../kijkdoos';
import { BronnenPaneel } from './BronnenPaneel';
import { CheckPaneel } from './CheckPaneel';
import { GrootKleinPaneel } from './GrootKleinPaneel';
import type { LesStand } from './LichtkamerLes';
import { Terugkoppeling } from './LesOnderdelen';
import { Kijkvak } from './Kijkvak';
import { SpiegelPaneel } from './SpiegelPaneel';
import { useVoorlezen } from './useVoorlezen';
import { WatIkKan } from './WatIkKan';

export type KleuterScherm = 'keuze' | KleuterOefening | 'check' | 'kan';

export interface LichtkamerLesKleuterProps {
  /** 'kind': het toestel in de hoek. 'bord': het digibord (presentertoetsen). 'uitproberen': de leerkracht op de laptop. */
  stand: LesStand;
  /**
   * Waar het bewijs heen gaat; null op het bord en bij uitproberen. Heeft de ontvanger een `opnieuw()` (zoals useKindBewijs voor de
   * kleuters), dan wist 'Opnieuw (ander kind)' hem.
   */
  bewijs: (BewijsOntvanger & { opnieuw?: () => void }) | null;
  /** Waarmee het onderdeel opent (voor de ontwikkelpagina en de tests). Standaard het bord: de eerste oefening; anders de keuze. */
  beginScherm?: KleuterScherm;
}

const MOMENT = 'einde-kleuter' as const;
const VOORWERP = 'boom' as const;
const CHECK_K = maakCheckMachine(CHECKS_K);
const beginCheck = (): CheckLesToestand => CHECK_K.begin();
const checkReducerK = (t: CheckLesToestand, a: CheckLesActie): CheckLesToestand => CHECK_K.reducer(t, a);
const KEUZE_ZEG = 'Kies een oefening.';

const ZICHTEN: readonly { zicht: Zicht; naam: string }[] = [
  { zicht: 'voor', naam: 'Van voor' },
  { zicht: 'schuin', naam: 'Schuin' },
  { zicht: 'opzij', naam: 'Van opzij' },
  { zicht: 'boven', naam: 'Van boven' },
];
const TEGELS = [
  { scherm: 'wie-maakt-licht', Icoon: Lightbulb },
  { scherm: 'licht-bij-de-beer', Icoon: FlipHorizontal },
  { scherm: 'grote-en-kleine-schaduw', Icoon: Sun },
  { scherm: 'check', Icoon: ListChecks },
] as const;

const isOefening = (s: KleuterScherm): s is KleuterOefening => (OEFENING_VOLGORDE_K as readonly string[]).includes(s);
const titelVan = (o: KleuterOefening): string => oefeningTekstKleuter(o, VOORWERP).titel;

export function LichtkamerLesKleuter(props: LichtkamerLesKleuterProps) {
  // 'Opnieuw (ander kind)': een nieuwe sleutel zet alle machines terug op hun begin, en de ontvanger wordt leeggemaakt.
  const [ronde, setRonde] = useState(0);
  const { bewijs } = props;
  const opnieuw = useCallback(() => {
    bewijs?.opnieuw?.();
    setRonde((n) => n + 1);
  }, [bewijs]);
  return <KleuterBinnen key={ronde} {...props} beginScherm={ronde > 0 ? 'keuze' : props.beginScherm} focusBijStart={ronde > 0} opnieuw={opnieuw} />;
}

function KleuterBinnen({
  stand,
  bewijs,
  beginScherm,
  focusBijStart,
  opnieuw,
}: LichtkamerLesKleuterProps & { focusBijStart: boolean; opnieuw: () => void }) {
  const bord = stand === 'bord';
  const [scherm, setScherm] = useState<KleuterScherm>(beginScherm ?? (bord ? 'wie-maakt-licht' : 'keuze'));
  const [bronnen, dBronnen] = useReducer(bronnenReducer, undefined, beginBronnen);
  const [spiegel, dSpiegel] = useReducer(spiegelReducer, undefined, beginSpiegel);
  const [groot, dGroot] = useReducer(grootKleinReducer, VOORWERP, beginGrootKlein);
  const [check, dCheck] = useReducer(checkReducerK, undefined, beginCheck);
  const [prikkelarm, setPrikkelarm] = useState(false);
  const [stralen, setStralen] = useState(false);
  const [status, setStatus] = useState<KijkdoosStatus>('laden');
  const [beschrijving, setBeschrijving] = useState('');
  // Een browser leest pas voor na een tik van het kind: het keuzescherm leest zichzelf niet voor tot dan (Z6). Een ref, geen
  // state: de tik zelf mag geen eigen weergave (en dus geen eigen voorlezing van de keuze) veroorzaken, want de tik opent een oefening.
  // Na 'Opnieuw (ander kind)' was die tik er al (de tik op de knop zelf): de keuze leest zich dan meteen voor aan het volgende kind.
  const getikt = useRef(focusBijStart);
  const doosRef = useRef<Kijkdoos | null>(null);
  const kopRef = useRef<HTMLHeadingElement>(null);
  const verderRef = useRef<HTMLButtonElement>(null);
  const linksRef = useRef<HTMLButtonElement>(null);

  // ── Bewijs: wat de oefeningen opleveren gaat naar de ontvanger (met het eerste antwoord van de check), 'Wat ik al kan' leest hetzelfde.
  const [bewijsStand, setBewijsStand] = useState<BewijsStand>(() => bewijs?.stand?.() ?? LEGE_STAND);
  const verzonden = useRef<ReadonlyMap<string, string>>(new Map());
  const eersteTelt = useMemo(() => eersteTeltVoor(MOMENT), []);
  const meldingen = useMemo<BewijsMelding[]>(
    () => [...bronnenBewijzen(bronnen), ...spiegelBewijzen(spiegel), ...grootKleinBewijzen(groot), ...CHECK_K.bewijzen(check)],
    [bronnen, spiegel, groot, check],
  );
  useEffect(() => {
    const { nieuw, verzonden: volgende } = nieuweMeldingen(verzonden.current, meldingen);
    verzonden.current = volgende;
    if (nieuw.length === 0) return;
    setBewijsStand((s) => nieuw.reduce((a, m) => voegBewijsToe(a, m, eersteTelt(m.id)), s));
    for (const m of nieuw) bewijs?.geef(m);
  }, [meldingen, bewijs, eersteTelt]);

  // ── Wat in beeld is, en wat de voorleesstem erover zegt.
  const oefening = isOefening(scherm) ? scherm : null;
  const tekst = oefening ? oefeningTekstKleuter(oefening, VOORWERP) : null;
  const rijen = useMemo(() => watIkKan(bewijsStand, MOMENT), [bewijsStand]);
  const vraagNu = CHECK_K.huidigeVraag(check);
  /** Wat 'Hoor het nog eens' leest (en wat Voorlezen leest als het net aan gaat): altijd de opdracht, of de vraag met de keuzes. */
  const hoorTekst = useMemo(() => {
    switch (scherm) {
      case 'check':
        return vraagNu ? spreekCheck(vraagNu, true) : 'Klaar met de check.';
      case 'kan':
        return `Wat ik al kan. ${rijen.map(rijVoorlezen).join(' ')}`;
      case 'keuze':
        return KEUZE_ZEG;
      default:
        return oefeningTekstKleuter(scherm, VOORWERP).zeg;
    }
  }, [scherm, vraagNu, rijen]);
  const voorlezen = useVoorlezen(prikkelarm, hoorTekst, true);
  const { leesVoor, hoorNogEens } = voorlezen;

  // Wat vanzelf voorgelezen wordt: de opdracht als een scherm opent, daarna elke nieuwe terugkoppeling.
  const tk = scherm === 'wie-maakt-licht' ? bronnen.terugkoppeling : scherm === 'licht-bij-de-beer' ? spiegel.terugkoppeling : scherm === 'grote-en-kleine-schaduw' ? groot.terugkoppeling : null;
  const uitkomst = useMemo(() => (scherm === 'check' ? CHECK_K.uitkomstBij(check, check.vraag) : null), [scherm, check]);
  const volg = useMemo<{ sleutel: object; zeg: string } | null>(() => {
    if (uitkomst) return { sleutel: uitkomst, zeg: uitkomst.spreek };
    return tk ? { sleutel: tk, zeg: zegTerugkoppeling(tk) } : null;
  }, [tk, uitkomst]);
  const vorigeLezing = useRef<{ scherm: KleuterScherm } | null>(null);
  useEffect(() => {
    const nieuwScherm = vorigeLezing.current?.scherm !== scherm;
    vorigeLezing.current = { scherm };
    const opening = scherm === 'keuze' && !getikt.current ? '' : hoorTekst;
    const zeg = !nieuwScherm && volg ? volg.zeg : opening;
    if (zeg) leesVoor(zeg);
  }, [scherm, volg, hoorTekst, leesVoor]);

  const scene = useMemo<SceneToestand>(() => {
    if (scherm === 'licht-bij-de-beer') return spiegelScene(spiegel);
    if (scherm === 'grote-en-kleine-schaduw') return grootKleinScene(groot);
    return bronnenScene(bronnen);
  }, [scherm, bronnen, spiegel, groot]);

  // ── Navigatie: de focus gaat naar de kop van het nieuwe scherm (en na 'Opnieuw (ander kind)' naar de kop van de keuze).
  const eerderScherm = useRef(scherm);
  const gaNaar = useCallback((s: KleuterScherm) => setScherm(s), []);
  useEffect(() => {
    if (eerderScherm.current !== scherm) kopRef.current?.focus();
    eerderScherm.current = scherm;
    // Een oefening begint bovenaan in beeld: op een Chromebook (1366 op 768, met de adresbalk nog minder) vielen de knoppen
    // onder de kijkdoos en de tweede rij voorwerpen anders onder de rand, en een kleuter scrolt niet uit zichzelf.
    if (scherm !== 'keuze' && scherm !== 'check' && scherm !== 'kan') kopRef.current?.closest('.b-lk-oefen')?.scrollIntoView({ block: 'start' });
  }, [scherm]);
  useEffect(() => {
    if (focusBijStart) kopRef.current?.focus();
  }, [focusBijStart]);

  // ── 'Breng licht bij de beer': na de eerste treffer verhuist de beer na 2,4 seconden, of in de prikkelarme stand met een knop.
  const wacht = wachtOpVerhuis(spiegel);
  useEffect(() => {
    if (!wacht) return;
    const ms = verhuisNaMs(prikkelarm);
    if (ms === null) return;
    const id = window.setTimeout(() => dSpiegel({ type: 'verhuis' }), ms);
    return () => window.clearTimeout(id);
  }, [wacht, prikkelarm]);
  const toonVerder = prikkelarm && wacht;
  const wasVerder = useRef(false);
  useEffect(() => {
    if (toonVerder) verderRef.current?.focus();
    else if (wasVerder.current) {
      // De knop ging weg terwijl de focus erop stond: terug naar 'Draai links'.
      const a = document.activeElement;
      if (!a || a === document.body) linksRef.current?.focus();
    }
    wasVerder.current = toonVerder;
  }, [toonVerder]);

  // ── Presentertoetsen (op het bord): PageDown en PageUp bladeren door de drie oefeningen. Er is geen uitkomst om te tonen.
  const laatste = useRef({ stand, oefening, gaNaar });
  laatste.current = { stand, oefening, gaNaar };
  useEffect(() => {
    if (!bord) return;
    const onKey = (e: KeyboardEvent) => {
      const n = laatste.current;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target instanceof HTMLElement ? e.target : null;
      const soort = focusSoort(el?.tagName, el?.getAttribute('role'), !!el?.isContentEditable);
      if (e.repeat && soort !== 'invoer' && (e.key === 'PageDown' || e.key === 'PageUp')) {
        // Een ingedrukt gehouden toets bladert niet door alle oefeningen.
        e.preventDefault();
        return;
      }
      const actie = presenterActie(e.key, soort, { stand: n.stand, oefening: n.oefening, uitkomstGetoond: false, kanTonen: false });
      if (!actie || actie.type === 'toon-uitkomst') return;
      e.preventDefault();
      n.gaNaar(naastOefening(n.oefening, actie.type === 'volgende-oefening' ? 'volgende' : 'vorige', OEFENING_VOLGORDE_K));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [bord]);

  // ── De pijltjes op de kijkdoos (Z12): links en rechts draaien de spiegel, omhoog en omlaag verzetten de zaklamp.
  const opPijl = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (!(e.target instanceof HTMLElement) || !e.target.closest('.b-lk-kijk')) return;
    if (oefening === 'licht-bij-de-beer' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      dSpiegel({ type: 'draai', d: e.key === 'ArrowLeft' ? 15 : -15, prikkelarm });
    } else if (oefening === 'grote-en-kleine-schaduw' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      dGroot({ type: 'stap', richting: e.key === 'ArrowUp' ? 'dichter' : 'verder' });
    }
  };

  const zetZicht = (z: Zicht) => doosRef.current?.zetZicht(z);

  const klaarMet: Record<string, boolean> = {
    'wie-maakt-licht': bronnen.bewijs !== null,
    'licht-bij-de-beer': spiegel.bewijs !== null,
    'grote-en-kleine-schaduw': groot.bewijs !== null,
    check: check.eerste.every((e) => e !== null) || CHECKS_K.every((v) => bewijsStand[v.id] !== undefined),
  };
  const heeftBewijs = Object.keys(bewijsStand).length > 0;
  const zonder3d = status === 'geen3d';
  const hoorKnop = voorlezen.beschikbaar ? (
    <button type="button" className="b-knop b-lk-groot b-lkm-groot b-lkm-hoor" onClick={() => hoorNogEens(hoorTekst)}>
      <Volume2 size={24} aria-hidden="true" />
      {HOOR_NOG_EENS}
    </button>
  ) : null;
  const opnieuwKnop = bord ? null : (
    <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={opnieuw}>
      <RetryIcon size={20} aria-hidden="true" />
      {OPNIEUW_ANDER_KIND}
    </button>
  );

  const terug = bord ? null : (
    <button type="button" className="b-knop b-lk-groot b-lkm-groot b-lk-terug" onClick={() => gaNaar('keuze')}>
      <BackIcon size={18} aria-hidden="true" />
      Terug naar de oefeningen
    </button>
  );

  return (
    // De eerste tik van het kind: vanaf dan mag het keuzescherm voorlezen (een browser staat het eerder niet toe).
    <div className="b-lk-les b-lkm-les" data-stand={stand} data-moment="kleuter" data-prikkelarm={prikkelarm ? '' : undefined} onClickCapture={() => {
        getikt.current = true;
      }}>
      <div className="b-lk-gereedschap" role="group" aria-label="Hulp bij het kijken en luisteren">
        {voorlezen.beschikbaar ? (
          <button type="button" className="b-knop b-lk-groot b-lkm-groot" aria-pressed={voorlezen.aan} onClick={() => voorlezen.zetAan(!voorlezen.aan)}>
            <Volume2 size={18} aria-hidden="true" />
            Voorlezen
          </button>
        ) : null}
        <button type="button" className="b-knop b-lk-groot b-lkm-groot" aria-pressed={prikkelarm} onClick={() => setPrikkelarm(!prikkelarm)}>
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
            {OEFENING_VOLGORDE_K.map((o) => (
              <li key={o}>
                <button type="button" className="b-knop b-lk-groot" aria-current={scherm === o ? 'true' : undefined} onClick={() => gaNaar(o)}>
                  {titelVan(o)}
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
                <button type="button" className="b-lk-tegel b-lkm-tegel" onClick={() => gaNaar(s)}>
                  <Icoon size={44} aria-hidden="true" />
                  <span className="b-lk-tegel-tekst">
                    <span className="b-lk-tegel-naam">{s === 'check' ? 'De check' : titelVan(s)}</span>
                    <span className="b-lk-tegel-hint">{s === 'check' ? 'Drie vragen' : oefeningTekstKleuter(s, VOORWERP).hint}</span>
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
          <div className="b-lk-acties">
            {hoorKnop}
            {opnieuwKnop}
          </div>
          {heeftBewijs ? <WatIkKan stand={bewijsStand} moment={MOMENT} kop={false} spreek={hoorNogEens} /> : null}
        </section>
      ) : null}

      {oefening && tekst ? (
        <div className="b-lk-oefen">
          {terug}
          <div className="b-lk-links">
            <div className="b-lk-doos" onKeyDown={opPijl}>
              <Kijkvak
                doosRef={doosRef}
                scene={scene}
                bord={bord}
                voorwerp={VOORWERP}
                stralen={stralen}
                prikkelarm={prikkelarm}
                opWijziging={(t) => {
                  if (t.scene === 'groot-klein') dGroot({ type: 'zet', lampZ: t.lampZ });
                }}
                opTik={(id) => dBronnen({ type: 'tik', id })}
                opBeschrijving={(t) => setBeschrijving((v) => (v === t ? v : t))}
                opStatus={setStatus}
              />
              {/* Zonder kijkdoos (geen 3D, of de context ging verloren) doen deze knoppen niets: dan staan ze er niet. */}
              {status === 'geen3d' || status === 'contextverlies' ? null : (
                <div className="b-lk-balk">
                  <div className="b-lk-balk-groep" role="group" aria-label="Kijken">
                    {ZICHTEN.map((z) => (
                      <button key={z.zicht} type="button" className="b-lk-knop b-lkm-groot" onClick={() => zetZicht(z.zicht)}>
                        {z.naam}
                      </button>
                    ))}
                  </div>
                  {oefening === 'grote-en-kleine-schaduw' ? (
                    <div className="b-lk-balk-groep" role="group" aria-label="Licht">
                      <button type="button" className="b-lk-knop b-lkm-groot" aria-pressed={stralen} onClick={() => setStralen(!stralen)}>
                        Lichtstralen tonen
                      </button>
                    </div>
                  ) : null}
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
            <div className="b-lk-acties">{hoorKnop}</div>
            {zonder3d ? (
              <div className="b-lk-paneel">
                <Terugkoppeling
                  soort="info"
                  titel="Deze oefening heeft de kijkdoos nodig."
                  uitleg={bord ? 'Werk met een echte zaklamp, een spiegel en een knuffelbeer.' : 'De check en Wat ik al kan werken wel. Werk anders met een echte zaklamp, een spiegel en een knuffelbeer.'}
                />
                {bord ? null : (
                  <div className="b-lk-acties">
                    <button type="button" className="b-knop b-lk-hoofd b-lk-groot b-lkm-groot" onClick={() => gaNaar('check')}>
                      Naar de check
                    </button>
                    <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={() => gaNaar('kan')}>
                      Wat ik al kan
                    </button>
                  </div>
                )}
              </div>
            ) : oefening === 'wie-maakt-licht' ? (
              <BronnenPaneel t={bronnen} dispatch={dBronnen} />
            ) : oefening === 'licht-bij-de-beer' ? (
              <SpiegelPaneel t={spiegel} dispatch={dSpiegel} prikkelarm={prikkelarm} bord={bord} verderRef={verderRef} linksRef={linksRef} />
            ) : (
              <GrootKleinPaneel t={groot} dispatch={dGroot} />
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
          <CheckPaneel
            t={check}
            dispatch={dCheck}
            naarWatIkKan={() => gaNaar('kan')}
            machine={CHECK_K}
            hoorNogEens={voorlezen.beschikbaar ? () => hoorNogEens(hoorTekst) : undefined}
            opnieuwAnderKind={bord ? undefined : opnieuw}
            groteKnoppen
          />
        </section>
      ) : null}

      {scherm === 'kan' ? (
        <div className="b-lk-kan-scherm">
          {terug}
          <WatIkKan stand={bewijsStand} moment={MOMENT} kopRef={kopRef} spreek={voorlezen.beschikbaar ? hoorNogEens : undefined} />
          <div className="b-lk-acties">
            {hoorKnop}
            <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={() => gaNaar('keuze')}>
              Kies een oefening
            </button>
            {opnieuwKnop}
          </div>
        </div>
      ) : null}
    </div>
  );
}
