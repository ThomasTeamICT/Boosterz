// De check van het einde van het 4de leerjaar (drie prentvragen): de lesmachine. Zuiver.
//
// Dunne doorgeefluiken naar de algemene check (./checkMachine) met de reeks CHECKS_4, met dezelfde namen en hetzelfde gedrag
// als voor LM-4. Het eerste antwoord per vraag telt voor het bewijs; daarna volgt een oefenronde. Kleuter en 6de maken hun eigen
// machine met `maakCheckMachine(CHECKS_K)` en `maakCheckMachine(CHECKS_6)`.

import { CHECKS_4, type CheckUitkomst, type CheckVraag } from '../checks';
import type { BewijsMelding, BewijsStand } from './bewijsOntvanger';
import { maakCheckMachine, type CheckLesActie, type CheckLesToestand } from './checkMachine';

export type { CheckLesActie, CheckLesToestand } from './checkMachine';

const MACHINE = maakCheckMachine(CHECKS_4);

export const AANTAL_VRAGEN = MACHINE.aantal;

export const beginCheckLes = (): CheckLesToestand => MACHINE.begin();
export const beginCheckLesUitStand = (stand: BewijsStand): CheckLesToestand => MACHINE.beginUitStand(stand);
export const checkReducer = (t: CheckLesToestand, a: CheckLesActie): CheckLesToestand => MACHINE.reducer(t, a);
export const huidigeVraag = (t: CheckLesToestand): CheckVraag | null => MACHINE.huidigeVraag(t);
export const isKlaar = (t: CheckLesToestand): boolean => MACHINE.isKlaar(t);
/** Het nakijken van het antwoord van deze ronde bij vraag `i` (null als ze nog niet beantwoord is). */
export const uitkomstBij = (t: CheckLesToestand, i: number): CheckUitkomst | null => MACHINE.uitkomstBij(t, i);
/** In een oefenronde: wat het eerste antwoord van deze vraag was, met de zin 'Je eerste antwoord telt: …'. */
export const eersteAntwoordBij = (t: CheckLesToestand, i: number): CheckUitkomst | null => MACHINE.eersteAntwoordBij(t, i);
/** De bewijzen van de check: per beantwoorde vraag het eerste antwoord, ook als het kind daarna opnieuw probeert. */
export const checkBewijzen = (t: CheckLesToestand): BewijsMelding[] => MACHINE.bewijzen(t);
