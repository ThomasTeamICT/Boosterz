// #/basis/bordlessen: het overzicht van alle losse bordlessen wiskunde, per groep van leerjaren. Alles komt uit het register
// (src/lib/basis/bordlessen.ts): er worden geen sets geladen, dus het scherm staat meteen. Elke les is een link naar haar eigen
// scherm, en elke doelcode een link naar de pagina van dat doel. Dit scherm laadt lui (BasisDeel).

import { Link } from 'react-router-dom';
import { basisPad, doelPad } from '../../lib/basis/basisRoutes';
import { bordlessenPerGroep, type BordlessenGroep, type LosseBordles } from '../../lib/basis/bordlessen';
import '../../styles/basis-aanbod.css';
import '../../styles/basis-bordlessen.css';

/** 'Bij minimumdoel 2.2.25' of 'Bij minimumdoel 2.2.25 en 2.2.27': elke code is een link naar het doel. */
function DoelenRegel({ les }: { les: LosseBordles }) {
  const n = les.doelen.length;
  return (
    <p className="b-bl-doelen">
      {n === 1 ? 'Bij minimumdoel ' : 'Bij minimumdoelen '}
      {les.doelen.map((d, i) => (
        <span key={`${d.set}/${d.id}`}>
          {i > 0 && (i === n - 1 ? ' en ' : ', ')}
          <Link to={doelPad(d)} className="b-bl-doellink">
            {d.code}
          </Link>
        </span>
      ))}
    </p>
  );
}

export function BordlessenInhoud({ groepen }: { groepen: readonly BordlessenGroep[] }) {
  return (
    <div className="b-bordlessen">
      <p className="b-aanbod-kop-rij">
        <Link to={basisPad({ s: 'start' })} className="b-aanbod-terug">
          Terug naar de startpagina
        </Link>
      </p>
      <h1>Bordlessen wiskunde</h1>
      <p className="b-lead">
        Een bordles legt de leerstof stap voor stap uit op het bord. Eerst kijken de kinderen mee, dan doen ze samen mee, dan werken ze alleen. Er wordt
        niets bewaard: geen naam en geen antwoorden.
      </p>
      {groepen.length === 0 && <p>Er staan nog geen bordlessen klaar.</p>}
      {groepen.map((g) => (
        <section key={g.sleutel} className="b-bl-groep" aria-labelledby={`b-bl-${g.sleutel}`}>
          <h2 id={`b-bl-${g.sleutel}`}>{g.label.charAt(0).toUpperCase() + g.label.slice(1)}</h2>
          <ul className="b-bl-lijst" role="list">
            {g.lessen.map((les) => (
              <li key={les.id} className="b-bl-les">
                <Link to={basisPad({ s: 'bordles', id: les.id })} className="b-bl-titel">
                  {les.titel}
                </Link>
                <DoelenRegel les={les} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function BordlessenScherm() {
  return <BordlessenInhoud groepen={bordlessenPerGroep()} />;
}
