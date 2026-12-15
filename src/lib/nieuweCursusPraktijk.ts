// De zuivere beslissingen van "praktijk" in de ingang "Nieuwe cursus" (docs/NIEUWE-CURSUS.md § 6.1 punt 5, pakket NC-4):
// geeft de leerkracht een algemeen vak of praktijk, welke competenties van het beroep zijn gekozen, en wat daaruit volgt voor
// het leerplan. Het zware deel (de bestanden van de beroepskwalificaties, `leerplanVoorKeuze`, `cursusVoorBk`) zit in het lui
// chunk `bk` en wordt door `components/nieuwecursus/maken.ts` pas geladen als de leerkracht echt een cursus maakt; dit bestand
// blijft daarom licht en kent die code niet.
//
// De keuze staat in `WizardStand.competenties`: per versie van een beroepskwalificatie een lijst competentiecodes. Een
// competentiecode staat nooit op het scherm. `null` is "nog niet gekozen"; `{}` of lege lijsten is een bewuste keuze voor "verder
// zonder doelen" (dan komt er geen leerplan, net als bij een algemeen vak zonder doelen).
//
// Puur: geen React, geen opslag, geen netwerk.

import type { Curriculum } from './curriculumTypes';
import type { WizardStand } from './nieuweCursus';
import type { RichtingKeuze } from './richtingKader';

/** De versies van een beroepskwalificatie bij een richting en of er een bestand van is (een deel van `RichtingBk`). */
export interface PraktijkBkRegel {
  bk: string;
  zonderBestand?: boolean;
}

/** Wat `leerplanVoorKeuze` (bk/BkKeuze.tsx) teruggeeft; hier alleen de vorm, zodat dit bestand licht blijft. */
export type LeerplanUitkomst =
  | { soort: 'probleem'; tekst: string }
  | { soort: 'hergebruik'; leerplan: Curriculum }
  | { soort: 'nieuw'; leerplan: Curriculum; waarschuwingen: string[] };

/** Geldt praktijk voor deze stand? Alleen met precies één klas (en niet "verder zonder klas"). */
export function isPraktijk(stand: Pick<WizardStand, 'praktijk' | 'klassen' | 'zonderKlas'>): boolean {
  return stand.praktijk === true && !stand.zonderKlas && stand.klassen.length === 1;
}

/**
 * Wat er verandert als de leerkracht kiest tussen "een algemeen vak" en "praktijk": de keuze zelf, en de doelen en de
 * competenties beginnen opnieuw (een andere soort vak geeft andere keuzes). Dezelfde keuze nog eens: niets verandert.
 */
export function praktijkKeuze(stand: Pick<WizardStand, 'praktijk'>, praktijk: boolean): Pick<WizardStand, 'praktijk' | 'doelen' | 'competenties'> | undefined {
  if (stand.praktijk === praktijk) return undefined;
  return { praktijk, doelen: null, competenties: null };
}

/**
 * De klassen na het toevoegen of weghalen van een klas: praktijk geldt voor één klas tegelijk, dus ze vervalt bij elke
 * wijziging van de klassen. De doelen en de competenties beginnen dan opnieuw.
 */
export function naKlasWijziging(klassen: WizardStand['klassen']): Pick<WizardStand, 'klassen' | 'praktijk' | 'doelen' | 'competenties'> {
  return { klassen, praktijk: false, doelen: null, competenties: null };
}

/** De richting waarvoor de BK's gezocht worden: de enige klas van de stand. `undefined` als praktijk niet geldt. */
export function praktijkRichting(stand: Pick<WizardStand, 'praktijk' | 'klassen' | 'zonderKlas'>): RichtingKeuze | undefined {
  if (!isPraktijk(stand)) return undefined;
  const k = stand.klassen[0];
  return { groep: k.groep, soort: k.soort, ...(k.jaar !== undefined ? { jaar: k.jaar } : {}), ...(k.onderdeel !== undefined ? { onderdeel: k.onderdeel } : {}) };
}

/** De versies van beroepskwalificaties waaruit de leerkracht kan kiezen: die met een bestand. */
export function kiesbareVersies(bks: readonly PraktijkBkRegel[]): string[] {
  return bks.filter((r) => r.zonderBestand !== true).map((r) => r.bk);
}

/** De gekozen competenties per versie als `Map`, zoals `BkKeuze` en `leerplanVoorKeuze` ze vragen: alleen versies met een keuze. */
export function competentieSelectie(competenties: WizardStand['competenties']): Map<string, string[]> {
  const uit = new Map<string, string[]>();
  if (!competenties) return uit;
  for (const versie of Object.keys(competenties)) {
    const ids = [...new Set(competenties[versie] ?? [])];
    if (ids.length > 0) uit.set(versie, ids);
  }
  return uit;
}

/** Het aantal gekozen competenties, over alle beroepskwalificaties samen. */
export function aantalCompetenties(competenties: WizardStand['competenties']): number {
  let n = 0;
  for (const ids of competentieSelectie(competenties).values()) n += ids.length;
  return n;
}

/** Een nieuwe keuze van één versie (leeg: alles van die versie uit). De rest blijft. */
export function zetCompetenties(huidig: WizardStand['competenties'], versie: string, ids: readonly string[]): Record<string, string[]> {
  const uit: Record<string, string[]> = {};
  for (const [v, lijst] of Object.entries(huidig ?? {})) if (v !== versie) uit[v] = [...lijst];
  uit[versie] = [...new Set(ids)];
  return uit;
}

/**
 * Wat "Maak de cursus" doet met de uitkomst van `leerplanVoorKeuze`: een hergebruikt leerplan is niet nieuw (niets bewaren),
 * een nieuw nagekeken leerplan wel, een probleem betekent dat er niets bewaard wordt en de melding naar de leerkracht gaat.
 */
export function leerplanUitKeuze(u: LeerplanUitkomst): { leerplan: Curriculum; nieuw: boolean } | { probleem: string } {
  if (u.soort === 'probleem') return { probleem: u.tekst };
  return { leerplan: u.leerplan, nieuw: u.soort === 'nieuw' };
}

/**
 * Wat stap 1 over praktijk toont, bij de gekozen klassen (`kanBk[i]`: kan de richting van klas i beroepskwalificaties hebben,
 * `kanBkHebben`):
 * - `vraag`: precies één klas die het kan: "Geef je een algemeen vak of praktijk?";
 * - `een-klas`: meer klassen waarvan er een praktijk kan hebben: "Praktijk kan voor één klas tegelijk.";
 * - `geen`: anders niets (een klas zonder beroepskwalificaties, of nog geen klas).
 */
export function praktijkVraag(aantalKlassen: number, kanBk: readonly boolean[]): 'vraag' | 'een-klas' | 'geen' {
  if (aantalKlassen === 1) return kanBk[0] === true ? 'vraag' : 'geen';
  if (aantalKlassen > 1) return kanBk.some((k) => k) ? 'een-klas' : 'geen';
  return 'geen';
}
