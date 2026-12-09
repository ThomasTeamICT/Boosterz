// #/basis/rondleiding: 'Rondleiding in vijf minuten'. Voor wie het basisdeel van Boosterz wil tonen aan een collega of een
// directie: negen haltes in een vaste volgorde (src/lib/basis/rondleiding.ts), elk met wat je toont, wat je erbij zegt en een
// knop naar het scherm. De knop opent in hetzelfde tabblad; terug kom je met de terugknop van de browser.
// Geen vooruitgang, geen opslag, geen laden: het scherm is gewoon een lijst. Dit scherm laadt lui (BasisDeel).

import { Link } from 'react-router-dom';
import { basisPad } from '../../lib/basis/basisRoutes';
import { HALTES } from '../../lib/basis/rondleiding';
import '../../styles/basis-rondleiding.css';

export function RondleidingScherm() {
  return (
    <div className="b-rl">
      <h1>Rondleiding in vijf minuten</h1>
      <p className="b-rl-lead">
        Voor wie het deel basisonderwijs van Boosterz aan een collega of een directie wil tonen. Het zijn {HALTES.length} haltes, samen
        ongeveer vijf minuten. Open elke halte en kom terug met de terugknop van je browser. Deze rondleiding bewaart niets. Alleen je leerjaarkeuze blijft op dit toestel.
      </p>
      <ol className="b-rl-lijst" role="list">
        {HALTES.map((h, i) => (
          <li key={h.id} className="b-rl-halte">
            <h2 className="b-rl-titel">{h.titel}</h2>
            <p className="b-rl-regel">
              <span className="b-rl-label">Toon</span> {h.toon}
            </p>
            <p className="b-rl-regel">
              <span className="b-rl-label">Zeg</span> {h.zeg}
            </p>
            <p className="b-rl-actie">
              <Link to={basisPad(h.scherm)} className="b-knop">
                Open halte {i + 1}
                <span className="sr-only">: {h.titel}</span>
              </Link>
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
