import type { WizardStand } from '../../lib/nieuweCursus';
import type { WizardGegevens } from './useWizardGegevens';

/** Wat elke stap van "Nieuwe cursus" van de pagina krijgt. */
export interface StapProps {
  stand: WizardStand;
  /** Past de antwoorden aan en bewaart ze in sessionStorage. */
  zet: (patch: Partial<WizardStand>) => void;
  gegevens: WizardGegevens;
  /** Naar de vorige stap; `undefined` bij de eerste stap. */
  terug: (() => void) | undefined;
  /** Naar de volgende stap (of terug naar het overzicht na een "Wijzig"). */
  verder: () => void;
}
