// De teksten en bladen van de lespagina van de Lichtkamer, per moment (LM-7 in docs/basisonderwijs/LICHTKAMER-MOMENTEN.md).
// LichtkamerPakketScherm leest hier alles uit wat per moment verschilt: de uitleg bij de doelen, de spiekkaart, de bladen die er
// zijn (het meetblad en het observatieblad horen alleen bij het 4de, Z14), de noot per leerjaar, en de zinnen onder 'Op het
// bord' en 'Voor de kinderen'. Voor het 4de zijn het precies de constanten en zinnen die er altijd stonden (de test bewaakt
// dat met toBe). Zuiver: alleen gegevens, naast lichtkamerBronnen.ts; geen React, geen opslag, geen netwerk.
//
// De presenterzin schrijft een toets als {Toets}; het scherm maakt er een <kbd> van.

import type { Eindmoment, LeerjaarBasis } from './kalender';
import {
  MEETBLAD,
  OBSERVATIEBLAD,
  OEFENING_TITEL,
  SPIEKKAART,
  type Meetblad,
  type Observatieblad,
  type OefeningTitels,
  type Spiekkaart,
} from './lichtkamer/lesmateriaal';
import { OEFENING_TITEL_6, SPIEKKAART_6 } from './lichtkamer/lesmateriaal6de';
import { OEFENING_TITEL_K, SPIEKKAART_K } from './lichtkamer/lesmateriaalKleuter';

export interface LespaginaNoot {
  /** Het vette begin van de noot. */
  kop: string;
  /** De rest van de noot, na een spatie. */
  tekst: string;
}

export interface LespaginaInhoud {
  /** De zin onder de titel van de pagina. */
  lead: string;
  /** De zin onder 'Doel'. */
  doelUitleg: string;
  spiekkaart: Spiekkaart;
  /** De namen van de oefeningen op de spiekkaart. */
  titels: OefeningTitels;
  /** Alleen het 4de (Z14). */
  meetblad?: Meetblad;
  /** Alleen het 4de (Z14). */
  observatieblad?: Observatieblad;
  /** De noot onder 'Stand per leerjaar', per leerjaar; de kleuters hebben maar één leerjaar en dus geen stand. */
  noot: Partial<Record<LeerjaarBasis, LespaginaNoot>>;
  /** De zin onder 'Voor de kinderen'. */
  kinderenUitleg: string;
  /** De zin bij de QR-code: wie scant ze, en waarmee. */
  qrHint: string;
  /** De zin onder 'Op het bord' over de presenter; {Toets} wordt een toets. */
  presenterUitleg: string;
  /** De uitleg voor de leerkracht als de 3D niet werkt. */
  geen3dUitleg: string;
}

const NOOT_L3 =
  'Dan werk je naar deze doelen toe. Ze moeten bereikt zijn op het einde van het 4de leerjaar. De tussenstappen per leerjaar staan in het leerplan van je net.';

/** Z4: het 5de werkt op dezelfde manier naar het 6de toe als het 3de naar het 4de. */
const NOOT_L5 =
  'Dan werk je naar deze doelen toe. Ze moeten bereikt zijn op het einde van het 6de leerjaar. De tussenstappen per leerjaar staan in het leerplan van je net.';

const GEEN_3D_UITLEG = 'Werkt de 3D niet op een toestel? Dan staat WebGL uit of blokkeert het schoolnetwerk een bestand. Vraag het de ICT-coördinator.';

const L4: LespaginaInhoud = {
  lead: 'Een les van 50 minuten over licht en schaduw voor het 3de en 4de leerjaar (wetenschap en techniek): samen op het bord, daarna elk kind op de eigen Chromebook.',
  doelUitleg: 'Drie minimumdoelen van wetenschap en techniek, einde 4de leerjaar. De tekst is letterlijk die van de officiële doelenset.',
  spiekkaart: SPIEKKAART,
  titels: OEFENING_TITEL,
  meetblad: MEETBLAD,
  observatieblad: OBSERVATIEBLAD,
  noot: {
    L3: {
      kop: 'Werk je met een 3de leerjaar?',
      tekst: `${NOOT_L3} De spiekkaart hieronder is voor een 3de leerjaar geschreven.`,
    },
    L4: {
      kop: 'Je klas werkt naar het einde van het 4de leerjaar:',
      tekst: 'deze doelen gelden nu. De spiekkaart is voor een 3de leerjaar geschreven; het lesverloop en de oefeningen zijn dezelfde.',
    },
  },
  kinderenUitleg: 'De link bevat geen namen en geen klascode. Je mag hem op het bord tonen of in Smartschool zetten.',
  qrHint: 'Klik op de QR-code om ze groot op het bord te tonen. De kinderen scannen ze met de camera van hun toestel.',
  presenterUitleg: 'Met een presenter: {PageDown} opent de volgende oefening, {PageUp} de vorige en de {spatie} toont de uitkomst.',
  geen3dUitleg: GEEN_3D_UITLEG,
};

const K3: LespaginaInhoud = {
  lead:
    'Een les van 40 minuten over licht en spiegels voor de 3de kleuterklas (wetenschap en techniek). Eerst de kring met echt materiaal ' +
    'en het bord met de hele klas. Daarna speelt één kind of een duo in de hoek, op één toestel. Er staan geen namen op het scherm en de ' +
    'hoek bewaart niets.',
  doelUitleg: 'Vier minimumdoelen van wetenschap en techniek, einde 3de kleuterklas. De tekst is letterlijk die van de officiële doelenset.',
  spiekkaart: SPIEKKAART_K,
  titels: OEFENING_TITEL_K,
  noot: {},
  kinderenUitleg:
    'Open deze link op het toestel in de hoek. De kinderen tikken alleen: er is niets te typen, en alles wordt voorgelezen. Tik na elk kind op Opnieuw (ander kind).',
  qrHint: 'Klik op de QR-code om ze groot te tonen. Scan ze met het toestel in de hoek, of typ de link daar zelf in.',
  presenterUitleg: 'Met een presenter: {PageDown} opent de volgende oefening en {PageUp} de vorige.',
  geen3dUitleg: 'Werkt de 3D niet op het toestel in de hoek? Dan staat WebGL uit of blokkeert het schoolnetwerk een bestand. Vraag het de ICT-coördinator.',
};

const L6: LespaginaInhoud = {
  lead:
    'Een les van 50 minuten over licht en onderzoek voor het 5de en 6de leerjaar (wetenschap en techniek): samen op het bord, daarna elk kind ' +
    'op de eigen Chromebook. Er wordt niets getypt.',
  doelUitleg: 'Drie minimumdoelen van wetenschap en techniek, einde 6de leerjaar. De tekst is letterlijk die van de officiële doelenset.',
  spiekkaart: SPIEKKAART_6,
  titels: OEFENING_TITEL_6,
  noot: {
    L5: { kop: 'Werk je met een 5de leerjaar?', tekst: NOOT_L5 },
    L6: {
      kop: 'Je klas werkt naar het einde van het 6de leerjaar:',
      tekst: 'deze doelen gelden nu. Het lesverloop en de oefeningen zijn dezelfde voor het 5de en het 6de leerjaar.',
    },
  },
  kinderenUitleg:
    'De link bevat geen namen en geen klascode. Je mag hem op het bord tonen of in Smartschool zetten. Elk kind opent hem op de eigen Chromebook, alleen of in duo.',
  qrHint: 'Klik op de QR-code om ze groot op het bord te tonen. De kinderen scannen ze met de camera van hun toestel.',
  presenterUitleg: 'Met een presenter: {PageDown} opent de volgende oefening, {PageUp} de vorige en de {spatie} toont de uitkomst.',
  geen3dUitleg: GEEN_3D_UITLEG,
};

/** De inhoud van de lespagina voor een eindmoment (K3: poppenhuis, L4: schaduwtheater, L6: lichtlabo). */
export function lespaginaInhoud(eind: Eindmoment): LespaginaInhoud {
  return eind === 'K3' ? K3 : eind === 'L6' ? L6 : L4;
}

/** De tekst van een presenterzin als stukken: gewone tekst en toetsen (uit {Toets}). */
export function presenterDelen(tekst: string): { tekst: string; toets: boolean }[] {
  return tekst
    .split(/\{([^}]+)\}/)
    .map((deel, i) => ({ tekst: deel, toets: i % 2 === 1 }))
    .filter((d) => d.tekst !== '');
}
