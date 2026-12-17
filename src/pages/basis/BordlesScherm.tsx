// #/basis/bordles/cijferend-optellen: een losse, kant-en-klare bordles die aan een minimumdoel hangt (niet aan een lesplan van
// het GO!, zie src/lib/basis/bordlessen.ts). Bovenaan het doel, letterlijk uit de officiële set; daaronder de bordles in de
// speler. Op het bord wordt niets bewaard: de speler draait in de voorbeeldmodus en onComplete doet niets.
//
// Laadt de set niet (geen verbinding), dan staat er een melding met 'Opnieuw proberen' en blijft de les bruikbaar: de les en
// de doelen laden los van elkaar. De speler laadt lui (eigen chunk, dezelfde als in de registry en in AanbodScherm), zodat hij
// nooit in de hoofdbundel of in het chunk van BasisDeel komt. Het laden en controleren van het lesbestand is dat van het
// aanbod (aanbodBron.ts). Dit scherm laadt lui (BasisDeel).

import { lazy, Suspense, useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DoeltekstWeergave } from '../../components/basis/DoeltekstWeergave';
import { useLosseBordles } from '../../components/basis/useAanbod';
import { FoutBericht, LaadBericht } from '../../components/curriculum/LaadStatus';
import { useSetBestanden } from '../../components/curriculum/samenstellen/useSetBestanden';
import { basisPad, doelPad } from '../../lib/basis/basisRoutes';
import { bordlesVan, setsVan, type LosseBordles } from '../../lib/basis/bordlessen';
import type { GoAanbodBordles } from '../../lib/basis/go/aanbod';
import { FOUT_BORDLES_ONTBREEKT } from '../../lib/basis/go/aanbodBron';
import type { BordlesConfig, Widget } from '../../lib/types';
import type { Laadstand } from '../../lib/useLaadstand';
import { defaultSettings } from '../../widgets/registry';
import '../../styles/basis-aanbod.css';
import '../../styles/basis-bordles.css';

const BordlesPlayer = lazy(() => import('../../widgets/bordles').then((m) => ({ default: m.BordlesPlayer })));

const nietsBewaren = () => {};

/** De nep-oefening voor de speler: niets ervan wordt ergens bewaard. */
export function losseBordlesWidget(b: LosseBordles, les: GoAanbodBordles): Widget<BordlesConfig> {
  return {
    id: `bordles-${b.id}`,
    type: 'bordles',
    title: les.titel,
    config: les.config,
    settings: defaultSettings(),
    code: '',
    folderId: null,
    createdAt: 0,
    updatedAt: 0,
  };
}

type SetsHulp = Pick<ReturnType<typeof useSetBestanden>, 'stand' | 'opnieuw'>;

/** Het deel Doel zonder laden: voor de stand van de sets (zo is het te testen met elke stand). */
export function DoelenDeel({ bordles, sets }: { bordles: LosseBordles; sets: SetsHulp }) {
  const fouten = setsVan(bordles).flatMap((id) => {
    const s = sets.stand(id);
    return s.status === 'fout' ? [{ id, fout: s.fout }] : [];
  });
  const laden = fouten.length === 0 && setsVan(bordles).some((id) => sets.stand(id).status === 'laden');
  return (
    <section className="b-bordles-deel" aria-labelledby="bl-doel">
      <h2 id="bl-doel">Doel</h2>
      <p className="b-bordles-uitleg">De tekst van de doelen is letterlijk die van de officiële doelenset.</p>
      {fouten.map((f) => (
        <FoutBericht key={f.id} fout={`De doelen konden niet geladen worden. ${f.fout}`} onOpnieuw={() => sets.opnieuw(f.id)} naam="de doelen" />
      ))}
      {laden && <LaadBericht tekst="De doelen worden geladen" />}
      <ul className="b-bordles-doelen" role="list">
        {bordles.doelen.map((d) => {
          const s = sets.stand(d.set);
          const doel = s.status === 'klaar' ? s.bestand.doelen.find((x) => String(x.id) === d.id) : undefined;
          return (
            <li key={`${d.set}/${d.id}`} className="b-bordles-doel">
              {doel ? (
                <>
                  <p>
                    <span className="b-bordles-code">{doel.code}</span>
                  </p>
                  <DoeltekstWeergave html={doel.tekst} className="b-bordles-doeltekst" />
                </>
              ) : (
                s.status === 'klaar' && <p>Dit doel staat niet in de geladen set.</p>
              )}
              <p>
                <Link to={doelPad(d)} className="b-bordles-link">
                  Bekijk het doel<span className="sr-only"> {doel?.code ?? d.code}</span>
                </Link>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Het deel Op het bord zonder laden: voor de stand van het lesbestand. */
export function SpelerDeel({ bordles, stand, opnieuw }: { bordles: LosseBordles; stand: Laadstand<GoAanbodBordles>; opnieuw: () => void }) {
  const widget = useMemo(() => (stand.status === 'klaar' ? losseBordlesWidget(bordles, stand.waarde) : undefined), [stand, bordles]);

  let inhoud: ReactNode;
  if (stand.status === 'laden') inhoud = <LaadBericht tekst="De bordles wordt geladen" />;
  else if (stand.status === 'fout') {
    inhoud =
      stand.fout === FOUT_BORDLES_ONTBREEKT ? <p className="b-aanbod-melding">{stand.fout}</p> : <FoutBericht fout={stand.fout} onOpnieuw={opnieuw} />;
  } else if (widget) {
    inhoud = (
      <Suspense fallback={<LaadBericht tekst="Het bord wordt klaargezet" />}>
        <BordlesPlayer widget={widget} preview studentName="" onComplete={nietsBewaren} />
      </Suspense>
    );
  }
  return (
    <section className="b-bordles-deel" aria-labelledby="bl-les">
      <h2 id="bl-les">Op het bord</h2>
      <p className="b-bordles-uitleg">Er wordt niets bewaard: geen naam, geen antwoorden.</p>
      <div className="b-aanbod-speler">{inhoud}</div>
    </section>
  );
}

function Doelen({ bordles }: { bordles: LosseBordles }) {
  const sets = useSetBestanden(useMemo(() => setsVan(bordles), [bordles]));
  return <DoelenDeel bordles={bordles} sets={sets} />;
}

function Speler({ bordles }: { bordles: LosseBordles }) {
  const { stand, opnieuw } = useLosseBordles(bordles.bestand);
  return <SpelerDeel bordles={bordles} stand={stand} opnieuw={opnieuw} />;
}

function TerugNaarLeerjaar() {
  return (
    <Link to={basisPad({ s: 'start' })} className="b-aanbod-terug">
      Terug naar de startpagina
    </Link>
  );
}

function AlleBordlessen() {
  return (
    <Link to={basisPad({ s: 'bordlessen' })} className="b-aanbod-terug">
      Alle bordlessen wiskunde
    </Link>
  );
}

export function BordlesScherm({ id }: { id: string }) {
  const bordles = bordlesVan(id);
  if (!bordles) {
    return (
      <div className="b-aanbod">
        <h1>Deze bordles vonden we niet</h1>
        <p>In Boosterz bestaat geen bordles met deze naam. Het adres klopt niet of de bordles is verplaatst.</p>
        <p>
          <TerugNaarLeerjaar />
        </p>
      </div>
    );
  }
  return (
    <div className="b-aanbod b-bordles">
      <p className="b-aanbod-kop-rij">
        <TerugNaarLeerjaar />
        <AlleBordlessen />
      </p>
      <h1>{bordles.titel}</h1>
      <p className="b-onderregel">Een bordles bij het minimumdoel: {bordles.ondertitel}.</p>
      <Doelen bordles={bordles} />
      <Speler bordles={bordles} />
    </div>
  );
}
