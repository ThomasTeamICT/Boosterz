// De prenten bij de antwoorden van de check (4c1 en 4c3, en kc1 tot kc3 van de kleuters), uit het prototype. Ze staan er voor wie ze ziet; de keuze
// zelf heeft een tekst (en een label voor de schermlezer), dus de prent is versiering (aria-hidden).

import type { ReactElement } from 'react';

const LAMP = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-14" y="-7" width="22" height="14" rx="3" fill="#2b5bd0" />
    <path d="M8 -10 L16 -12 L16 12 L8 10 Z" fill="#22324f" />
    <circle cx="19" cy="0" r="3" fill="#ffc53d" />
  </g>
);

const KAARTEN = (
  <>
    <rect x="60" y="10" width="6" height="100" fill="#9aa4bd" />
    <rect x="100" y="10" width="6" height="100" fill="#9aa4bd" />
    <rect x="140" y="10" width="6" height="100" fill="#9aa4bd" />
    <rect x="186" y="5" width="8" height="110" fill="#c9cfdd" />
  </>
);

/** Van boven gezien: de zaklamp links voor het boompje, de schaduw op het scherm (links, recht achter of rechts). */
function boven(x: number, letter: string): ReactElement {
  return (
    <>
      <rect x="10" y="10" width="180" height="8" fill="#9aa4bd" />
      <circle cx="100" cy="60" r="7" fill="#3f9a5b" />
      {LAMP(40, 100)}
      <rect x={x} y="8" width="34" height="12" fill="#16203a" opacity=".6" />
      <text x={x + 17} y="36" fontSize="16" textAnchor="middle" fill="#16203a">
        {letter}
      </text>
    </>
  );
}

/** Van opzij gezien: drie kaartjes met een gaatje op de hoogtes y1 (bij de lamp), y2 en y3 (bij het scherm). */
function opzij(y1: number, y2: number, y3: number): ReactElement {
  return (
    <>
      {LAMP(22, 40)}
      {KAARTEN}
      <rect x="59" y={y1} width="8" height="10" fill="#fff" />
      <rect x="99" y={y2} width="8" height="10" fill="#fff" />
      <rect x="139" y={y3} width="8" height="10" fill="#fff" />
    </>
  );
}

/** De zaklamp met een straal naar rechts (kc3): de lichtbron staat in elke prent, want de spiegel maakt zelf geen licht. */
const STRAAL = (
  <>
    {LAMP(26, 62)}
    <path d="M48 62 L88 62" stroke="#ffc53d" strokeWidth="7" strokeLinecap="round" />
    <path d="M80 54 L92 62 L80 70Z" fill="#ffc53d" />
  </>
);

/** De boom met de lamp links en de schaduw op de grond (kc2): `van` en `tot` zijn het begin en het eind van het streepje. */
function boomMetSchaduw(van: number, tot: number): ReactElement {
  return (
    <>
      {LAMP(30, 80)}
      <path d="M100 104 L100 60 M86 72 L100 40 L114 72Z" stroke="#3f9a5b" strokeWidth="6" fill="#3f9a5b" />
      <path d={`M${van} 108 L${tot} 108`} stroke="#16203a" strokeWidth="10" strokeLinecap="round" opacity=".55" />
    </>
  );
}

const KC1_SPIEGEL = (
  <>
    <rect x="70" y="20" width="60" height="80" rx="6" fill="#8a6b4a" />
    <rect x="78" y="28" width="44" height="64" fill="#cfe3ff" />
    <path d="M84 40 l14 -8 M84 56 l26 -16" stroke="#fff" strokeWidth="4" />
  </>
);
const KC1_KAARS = (
  <>
    <rect x="88" y="45" width="24" height="60" rx="3" fill="#f3efe6" stroke="#c9c2b0" />
    <path d="M100 18 C110 32 108 42 100 44 C92 42 90 32 100 18Z" fill="#ffb347" />
  </>
);
const KC1_BAL = (
  <>
    <circle cx="100" cy="62" r="36" fill="#d8dde8" />
    <circle cx="88" cy="50" r="9" fill="#fff" />
  </>
);
const KC3_SPIEGEL = (
  <>
    {STRAAL}
    <rect x="104" y="26" width="40" height="70" rx="5" fill="#8a6b4a" />
    <rect x="110" y="32" width="28" height="58" fill="#cfe3ff" />
    <path d="M116 44 l10 -6 M116 58 l18 -11" stroke="#fff" strokeWidth="3" />
  </>
);
const KC3_BAL = (
  <>
    {STRAAL}
    <circle cx="126" cy="62" r="32" fill="#e35d5b" />
  </>
);
const KC3_BOEK = (
  <>
    {STRAAL}
    <rect x="94" y="36" width="72" height="54" rx="4" fill="#2b5bd0" />
    <rect x="100" y="42" width="60" height="42" fill="#e3ebff" />
  </>
);

const PRENTEN: Readonly<Record<string, readonly ReactElement[]>> = {
  '4c1': [boven(30, 'A'), boven(83, 'B'), boven(136, 'C')],
  '4c3': [opzij(45, 63, 81), opzij(81, 81, 81), opzij(35, 75, 35)],
  kc1: [KC1_SPIEGEL, KC1_KAARS, KC1_BAL],
  kc2: [boomMetSchaduw(40, 80), boomMetSchaduw(120, 180)],
  kc3: [KC3_SPIEGEL, KC3_BAL, KC3_BOEK],
};

/** De prent bij antwoord `i` van vraag `vraagId`, of niets als die vraag geen prenten heeft (4c2 en de vragen van het 6de). */
export function CheckPrent({ vraagId, i }: { vraagId: string; i: number }) {
  const inhoud = PRENTEN[vraagId]?.[i];
  if (!inhoud) return null;
  return (
    <span className="b-lk-prent">
      <svg viewBox="0 0 200 120" aria-hidden="true" focusable="false">
        {inhoud}
      </svg>
    </span>
  );
}
