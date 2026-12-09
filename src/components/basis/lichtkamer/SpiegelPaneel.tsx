// Het paneel van 'Breng licht bij de beer' (poppenhuis, einde kleuter): twee grote draaiknoppen, de knop 'Verder: de beer
// verhuist' in de prikkelarme stand, en de kaart "Voor de leerkracht" (nooit op het bord). Dun: elke tik is een actie van
// spiegelReducer. De pijltjes links en rechts doet het les-onderdeel zelf op de kijkdoos (Z12).

import type { Dispatch, RefObject } from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import {
  BEER_VERDER_KNOP,
  KRING_KAART,
  kringKaartTonen,
  wachtOpVerhuis,
  type SpiegelActie,
  type SpiegelLesToestand,
} from '../../../lib/basis/lichtkamer/les';
import { Terugkoppeling } from './LesOnderdelen';

export function SpiegelPaneel({
  t,
  dispatch,
  prikkelarm,
  bord,
  verderRef,
  linksRef,
}: {
  t: SpiegelLesToestand;
  dispatch: Dispatch<SpiegelActie>;
  prikkelarm: boolean;
  /** Op het bord staat de kaart voor de leerkracht niet. */
  bord: boolean;
  /** Voor de focus: de ouder zet ze op 'Verder' als die knop verschijnt en terug op 'Draai links' als ze weggaat. */
  verderRef?: RefObject<HTMLButtonElement>;
  linksRef?: RefObject<HTMLButtonElement>;
}) {
  const fb = t.terugkoppeling;
  const verder = prikkelarm && wachtOpVerhuis(t);
  return (
    <div className="b-lk-paneel">
      <div className="b-lk-acties">
        <button ref={linksRef} type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={() => dispatch({ type: 'draai', d: 15, prikkelarm })}>
          <RotateCw size={22} aria-hidden="true" />
          Draai links
        </button>
        <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={() => dispatch({ type: 'draai', d: -15, prikkelarm })}>
          <RotateCcw size={22} aria-hidden="true" />
          Draai rechts
        </button>
      </div>
      {verder ? (
        <div className="b-lk-acties">
          <button ref={verderRef} type="button" className="b-knop b-lk-hoofd b-lk-groot b-lkm-groot" onClick={() => dispatch({ type: 'verhuis' })}>
            {BEER_VERDER_KNOP}
          </button>
        </div>
      ) : null}
      {fb ? <Terugkoppeling soort={fb.soort} titel={fb.titel} uitleg={fb.uitleg} /> : <Terugkoppeling soort={null} />}
      {!bord && kringKaartTonen(t) ? (
        <div className="b-lk-kaart b-lkm-kaart">
          <h3>{KRING_KAART.titel}</h3>
          <p>{KRING_KAART.tekst}</p>
          <button type="button" className="b-knop b-lk-groot b-lkm-groot" onClick={() => dispatch({ type: 'kring' })}>
            {KRING_KAART.knop}
          </button>
          <p role="status" className="b-lkm-kringmelding">
            {t.kringMelding}
          </p>
        </div>
      ) : null}
    </div>
  );
}
