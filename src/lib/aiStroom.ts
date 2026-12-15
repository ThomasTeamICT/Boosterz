// ── De meestromende tekst van de AI, begrensd (docs/NIEUWE-CURSUS.md § 4.5) ──
//
// Bij elk stukje tekst van de AI de hele tekst opnieuw in de state zetten, maakt de pagina traag bij lange antwoorden.
// Hier verzamelt de tekst buiten React; het scherm krijgt hoogstens één keer per interval het laatste stuk en het totaal
// aantal tekens. Zuiver en zonder React, zodat het met nagebootste timers te testen is. De hook `useAIStroom` in
// `components/aiCommon.tsx` zet het in een scherm.

/** Hoogstens zoveel tekens van het einde van de tekst gaan naar het scherm. */
export const STROOM_STAART = 3000;
/** Hoogstens vijf keer per seconde. */
export const STROOM_INTERVAL = 200;

export interface Begrenzer {
  /** Vraagt een oproep: meteen als de vorige lang genoeg geleden is, anders één keer aan het einde van het interval. */
  roep(): void;
  /** Roept meteen (bv. bij een statuswissel) en vergeet een oproep die nog wachtte. */
  nu(): void;
  /** Ruimt de wachtende oproep op; daarna roept de begrenzer nooit meer. */
  stop(): void;
}

/**
 * Roept `fn` hoogstens één keer per `intervalMs`: de eerste vraag meteen, vragen daarna samen één keer aan het einde van
 * het interval (zo komt het laatste stuk altijd op het scherm).
 */
export function maakBegrenzer(fn: () => void, intervalMs: number): Begrenzer {
  let vorige = -Infinity;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let gestopt = false;
  const voerUit = () => {
    timer = null;
    if (gestopt) return;
    vorige = Date.now();
    fn();
  };
  return {
    roep() {
      if (gestopt || timer !== null) return;
      const wacht = vorige + intervalMs - Date.now();
      if (wacht <= 0) voerUit();
      else timer = setTimeout(voerUit, wacht);
    },
    nu() {
      if (gestopt) return;
      if (timer !== null) clearTimeout(timer);
      voerUit();
    },
    stop() {
      gestopt = true;
      if (timer !== null) clearTimeout(timer);
      timer = null;
    },
  };
}

export interface StroomStand {
  /** Het laatste stuk van de tekst (hoogstens `staart` tekens). */
  tekst: string;
  /** Alle tekens die tot nu toe binnenkwamen. */
  tekens: number;
}

export interface StroomVerzamelaar {
  /** Een nieuw stukje tekst van de AI. */
  voegToe(stukje: string): void;
  /** Begint opnieuw: lege tekst, nul tekens, meteen naar het scherm. */
  wis(): void;
  /** Ruimt de timer op (bij unmount); daarna gaat er niets meer naar het scherm. */
  stop(): void;
}

/** Verzamelt de meestromende tekst en geeft hoogstens één keer per `interval` de stand door aan `opStand`. */
export function maakStroomVerzamelaar(
  opStand: (s: StroomStand) => void,
  o: { interval?: number; staart?: number } = {},
): StroomVerzamelaar {
  const staart = Math.max(1, Math.floor(o.staart ?? STROOM_STAART));
  let tekst = '';
  let tekens = 0;
  const begrenzer = maakBegrenzer(() => opStand({ tekst: stroomStaart(tekst, staart), tekens }), o.interval ?? STROOM_INTERVAL);
  return {
    voegToe(stukje) {
      if (typeof stukje !== 'string' || stukje.length === 0) return;
      tekens += stukje.length;
      tekst += stukje;
      // Niet bij elk stukje knippen: pas als de tekst dubbel zo lang is als nodig.
      if (tekst.length > 2 * staart) tekst = tekst.slice(-staart);
      begrenzer.roep();
    },
    wis() {
      tekst = '';
      tekens = 0;
      begrenzer.nu();
    },
    stop() {
      begrenzer.stop();
    },
  };
}

/** Het stuk dat naar het scherm gaat: hoogstens `staart` tekens van het einde. */
export function stroomStaart(tekst: string, staart = STROOM_STAART): string {
  return tekst.length > staart ? tekst.slice(-staart) : tekst;
}
