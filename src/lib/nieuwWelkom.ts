// De welkomstvlag van de ingang "Nieuwe cursus" (docs/NIEUWE-CURSUS.md § 6.1 punt 8). De wizard zet ze na het maken van
// een cursus (`zetWelkom`); de editor leest ze één keer (`neemWelkom`) en toont dan de welkomstbalk. Sessieopslag, want de
// balk hoort bij dit bezoek: een herlading of een nieuw tabblad toont ze niet opnieuw.
//
// Licht (geen imports) en gooit nooit: zonder sessieopslag (privévenster, geblokkeerd) is er gewoon geen balk.

export const WELKOM_SLEUTEL = 'wf.nieuwecursus.welkom.v1';

/** Onthoudt dat de editor van deze cursus de welkomstbalk mag tonen. */
export function zetWelkom(cursusId: string): void {
  try {
    if (typeof cursusId !== 'string' || cursusId === '') return;
    sessionStorage.setItem(WELKOM_SLEUTEL, cursusId);
  } catch {
    /* geen sessieopslag: dan geen balk */
  }
}

/** Waar als de vlag voor precies deze cursus stond; ze wordt dan gewist. Een vlag voor een andere cursus blijft staan. */
export function neemWelkom(cursusId: string): boolean {
  try {
    if (typeof cursusId !== 'string' || cursusId === '') return false;
    if (sessionStorage.getItem(WELKOM_SLEUTEL) !== cursusId) return false;
    sessionStorage.removeItem(WELKOM_SLEUTEL);
    return true;
  } catch {
    return false;
  }
}
