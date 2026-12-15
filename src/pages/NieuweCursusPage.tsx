// ── Nieuwe cursus: de ingang, stap voor stap ────────────────────────────────
//
// /cursussen/nieuw?stap=klas|vak|doelen|begin|klopt       (docs/NIEUWE-CURSUS.md § 6)
//
// Eén vraag per scherm: klas, vak en onderwerp, doelen, hoe je begint, en een overzicht. De stap staat in de url (de
// browserknop Terug werkt, "Wijzig" gaat naar `?stap=vak&terug=klopt` en "Verder" komt dan terug op het overzicht); de
// antwoorden staan in sessionStorage (`laadStand`/`bewaarStand`), zodat een herlading ze niet kwijtraakt. Een stap die nog niet
// mag (`stapToegelaten`) springt naar de eerste open stap. De zuivere logica staat in lib/nieuweCursus.ts en lib/klasZoek.ts.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BeginStap } from '../components/nieuwecursus/BeginStap';
import { DoelenStap } from '../components/nieuwecursus/DoelenStap';
import { KlasStap } from '../components/nieuwecursus/KlasStap';
import { KloptStap } from '../components/nieuwecursus/KloptStap';
import { voerUit } from '../components/nieuwecursus/maken';
import { PraktijkDoelenStap } from '../components/nieuwecursus/PraktijkDoelenStap';
import { useVertraagd } from '../components/nieuwecursus/useVertraagd';
import { useWizardGegevens, vandaagLokaal } from '../components/nieuwecursus/useWizardGegevens';
import { VakStap } from '../components/nieuwecursus/VakStap';
import { useToast } from '../components/ui';
import { hasAIKey } from '../lib/ai';
import { zetWelkom } from '../lib/nieuwWelkom';
import { isPraktijk } from '../lib/nieuweCursusPraktijk';
import {
  bewaarStand, cursusTitel, eersteOpenStap, isBegonnen, laadStand, legeStand, STAPPEN, stapToegelaten, wisStand, type Stap, type WizardStand,
} from '../lib/nieuweCursus';
import {
  BEGIN_KOP, bezigMet, COMPETENTIES_KOP, DOELEN_KOP, KLAS_KOP, KLOPT_KOP, KNOP_OPNIEUW_BEGINNEN, KNOP_VERDER_GAAN, LAATSTE_CONTROLE, stapTekst, TITEL, VAK_KOP,
} from '../lib/nieuweCursusTeksten';
import '../styles/nieuwecursus.css';

const KOP: Record<Stap, string> = {
  klas: KLAS_KOP,
  vak: VAK_KOP,
  doelen: DOELEN_KOP,
  begin: BEGIN_KOP,
  klopt: KLOPT_KOP,
};

/** sessionStorage kan ontbreken of weigeren (privévenster): de wizard werkt dan zonder, maar onthoudt niets. */
function opslag(): Storage | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

function beginStand(): WizardStand {
  const stand = laadStand(opslag());
  // Zonder AI-sleutel (meer) bestaat de AI-keuze niet: een stand van vroeger valt terug op de lege opbouw.
  return stand.begin === 'ai' && !hasAIKey() ? { ...stand, begin: 'geraamte' } : stand;
}

function stapIndex(s: Stap): number {
  return STAPPEN.indexOf(s);
}

export function NieuweCursusPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [stand, setStand] = useState<WizardStand>(beginStand);
  const standRef = useRef(stand);
  /** Bij het openen van de pagina met een onafgewerkte keuze eerst "Je was bezig met …". */
  const [toonBegin, setToonBegin] = useState(() => isBegonnen(stand));
  const [bezig, setBezig] = useState(false);
  const [probleem, setProbleem] = useState('');
  const kopRef = useRef<HTMLHeadingElement>(null);
  const eersteKeer = useRef(true);
  /** De klassen en het vak bij het openen van een stap via "Wijzig": veranderen ze, dan moet de leerkracht de doelen nog eens zien. */
  const instap = useRef<{ stap: string; klassen: string; vak: string }>({ stap: '', klassen: '', vak: '' });

  const zet = useCallback((patch: Partial<WizardStand>) => {
    const nieuw = { ...standRef.current, ...patch };
    standRef.current = nieuw;
    setStand(nieuw);
    bewaarStand(opslag(), nieuw);
  }, []);

  // ── De stap uit de url ──
  const stapParam = params.get('stap');
  const metTerug = params.get('terug') === 'klopt';
  const gevraagd: Stap = STAPPEN.includes(stapParam as Stap) ? (stapParam as Stap) : 'klas';
  const eerstOpen = eersteOpenStap(stand);
  const stap: Stap = stapToegelaten(stand, gevraagd) ? gevraagd : eerstOpen;
  /** Een url zonder stap bij een onafgewerkte keuze (bv. via het menu Nieuw) opent ook het beginscherm. */
  const begin = toonBegin || (stapParam === null && isBegonnen(stand));

  const url = useCallback((s: Stap, terug = false) => ({ pathname: '/cursussen/nieuw', search: `?stap=${s}${terug ? '&terug=klopt' : ''}` }), []);

  useEffect(() => {
    if (begin) return;
    if (stapParam !== stap) navigate(url(stap, metTerug && stap !== 'klopt'), { replace: true });
  }, [begin, stapParam, stap, metTerug, navigate, url]);

  // Na een stapwissel krijgt de vraag (h2) de focus, zodat een schermlezer meteen de nieuwe vraag voorleest.
  useEffect(() => {
    if (eersteKeer.current) {
      eersteKeer.current = false;
      return;
    }
    kopRef.current?.focus();
  }, [stap, begin]);

  // Wat de klassen en het vak waren toen deze stap openging.
  const praktijk = isPraktijk(stand);
  const klassenSleutel = stand.klassen.map((k) => `${k.groep}|${k.jaar ?? ''}|${k.onderdeel ?? ''}`).join(';') + (stand.zonderKlas ? '|zonder' : '') + (praktijk ? '|praktijk' : '');
  useEffect(() => {
    if (instap.current.stap !== stap) instap.current = { stap, klassen: klassenSleutel, vak: stand.vak.trim() };
    // Alleen bij een andere stap vastleggen, niet bij elke toets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stap]);

  // ── De stappen ──
  const volgende = (van: Stap): Stap => {
    const s = standRef.current;
    if (van === 'vak' && s.zonderKlas) return 'begin';
    return STAPPEN[Math.min(stapIndex(van) + 1, STAPPEN.length - 1)];
  };
  const vorige = (van: Stap): Stap => {
    const s = standRef.current;
    if (van === 'begin' && s.zonderKlas) return 'vak';
    return STAPPEN[Math.max(stapIndex(van) - 1, 0)];
  };

  const verder = () => {
    const s = standRef.current;
    const doel = volgende(stap);
    // De leerkracht onthoudt hoe ver ze kwam: de stappen met een standaardantwoord tellen dan als gezien.
    if (stapIndex(doel) > stapIndex(s.bereikt)) zet({ bereikt: doel });
    if (metTerug) {
      // Bij praktijk komen de competenties uit het beroep van de klas: een ander vak (de titel) verandert ze niet.
      const veranderd = instap.current.klassen !== klassenSleutel || (!isPraktijk(s) && instap.current.vak !== s.vak.trim());
      // Een andere klas of een ander vak geeft andere doelen: die moet de leerkracht eerst nog eens zien.
      if ((stap === 'klas' || stap === 'vak') && veranderd && !s.zonderKlas) {
        navigate(url('doelen', true));
        return;
      }
      navigate(url('klopt'));
      return;
    }
    navigate(url(doel));
  };
  const terug = stap === 'klas' ? undefined : () => navigate(metTerug ? url('klopt') : url(vorige(stap)));

  // ── De gegevens ──
  const vakVertraagd = useVertraagd(stand.vak.trim(), 400);
  const vakVoorDoelen = stap === 'vak' ? vakVertraagd : stand.vak.trim();
  const vandaag = useMemo(vandaagLokaal, []);
  const gegevens = useWizardGegevens({
    klassen: stand.klassen,
    vak: vakVoorDoelen,
    onderwerp: stand.onderwerp.trim(),
    extraSets: stand.extraSets,
    vandaag,
    // Bij praktijk komen de keuzes uit het beroep van de klas (lui geladen in de stap zelf): kaders en minimumdoelen zijn dan niet nodig.
    nodig: !begin && stap !== 'klas' && !stand.zonderKlas && !praktijk && stand.klassen.length > 0 && stand.vak.trim() !== '',
  });

  // ── Het beginscherm ──
  const verderGaan = () => {
    setToonBegin(false);
    navigate(url(eersteOpenStap(standRef.current)));
  };
  const opnieuwBeginnen = () => {
    wisStand(opslag());
    const leeg = legeStand();
    standRef.current = leeg;
    setStand(leeg);
    setToonBegin(false);
    navigate(url('klas'));
  };

  // ── De cursus maken ──
  // Bij praktijk laadt "Maak de cursus" eerst de bestanden van de beroepskwalificaties: daarom is het maken asynchroon, en
  // een tweede klik terwijl het loopt doet niets. Is de pagina intussen verlaten, dan blijft de cursus bewaard maar gaat het
  // scherm niet meer verder.
  const bezigRef = useRef(false);
  const weg = useRef(false);
  useEffect(() => {
    weg.current = false;
    return () => { weg.current = true; };
  }, []);
  const maak = async () => {
    if (bezigRef.current) return;
    const s = standRef.current;
    bezigRef.current = true;
    setProbleem('');
    setBezig(true);
    const uitkomst = await voerUit(s, { infos: gegevens.infos ?? [], kaders: gegevens.kaders ?? [], bestanden: gegevens.bestanden });
    if (weg.current) return;
    if (uitkomst.soort === 'probleem') {
      setProbleem(uitkomst.tekst);
      setBezig(false);
      bezigRef.current = false;
      return;
    }
    if (uitkomst.soort === 'klaar') {
      // De stand wordt gewist zodra de cursus gemaakt is; bij Word en AI blijft ze staan.
      wisStand(opslag());
      zetWelkom(uitkomst.cursusId);
      toast(uitkomst.melding, 'ok');
      navigate(`/cursus/bewerk/${uitkomst.cursusId}`);
    } else if (uitkomst.soort === 'import') {
      navigate('/importeren', uitkomst.state ? { state: uitkomst.state } : undefined);
    } else {
      navigate('/cursussen?ai=nieuw');
    }
  };

  const titelNu = cursusTitel(stand);
  const nummer = Math.min(stapIndex(stap) + 1, 4);

  return (
    <div className="page page-narrow nc-pagina">
      <div className="page-head">
        <div>
          <h1>{TITEL}</h1>
          <p className="sub nc-stapnummer">{begin ? '' : stap === 'klopt' ? LAATSTE_CONTROLE : stapTekst(nummer, 4)}</p>
        </div>
      </div>

      <h2 className="nc-vraag" ref={kopRef} tabIndex={-1}>{begin ? bezigMet(titelNu) : stap === 'doelen' && praktijk ? COMPETENTIES_KOP : KOP[stap]}</h2>

      {begin ? (
        <div className="nc-stap-inhoud">
          <div className="nc-knoppen nc-begonnen">
            <button type="button" className="btn btn-primary" onClick={verderGaan}>{KNOP_VERDER_GAAN}</button>
            <button type="button" className="btn btn-ghost" onClick={opnieuwBeginnen}>{KNOP_OPNIEUW_BEGINNEN}</button>
          </div>
        </div>
      ) : (
        <>
          {stap === 'klas' && <KlasStap stand={stand} zet={zet} gegevens={gegevens} terug={terug} verder={verder} />}
          {stap === 'vak' && <VakStap stand={stand} zet={zet} gegevens={gegevens} terug={terug} verder={verder} vakGezocht={vakVertraagd} />}
          {stap === 'doelen' && !praktijk && <DoelenStap stand={stand} zet={zet} gegevens={gegevens} terug={terug} verder={verder} />}
          {stap === 'doelen' && praktijk && <PraktijkDoelenStap stand={stand} zet={zet} gegevens={gegevens} terug={terug} verder={verder} />}
          {stap === 'begin' && <BeginStap stand={stand} zet={zet} gegevens={gegevens} terug={terug} verder={verder} />}
          {stap === 'klopt' && <KloptStap stand={stand} zet={zet} gegevens={gegevens} terug={terug} maak={maak} bezig={bezig} probleem={probleem} />}
        </>
      )}
    </div>
  );
}
