// De schermteksten van de ingang "Nieuwe cursus" (docs/NIEUWE-CURSUS.md § 6.2), zodat het scherm (NC-2) ze alleen moet
// gebruiken. Letterlijk zoals in het ontwerp; zinnen met een getal of een naam zijn kleine functies.
//
// Puur en licht: geen React, geen opslag, geen netwerk en geen imports. Nooit een set-id, een groepnummer of een doelcode in
// deze teksten; "oefening", "leerplan" en "bewaren"; geen gedachtestreepjes.

/** "1 doel", "5 doelen". */
function aantal(n: number, enkel: string, meer: string): string {
  return `${n} ${n === 1 ? enkel : meer}`;
}

/** "a", "a en b", "a, b en c". */
function som(delen: readonly string[]): string {
  return delen.length <= 1 ? (delen[0] ?? '') : `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`;
}

// ── Algemeen ────────────────────────────────────────────────────────────────

export const TITEL = 'Nieuwe cursus';
export const KNOP_TERUG = 'Terug';
export const KNOP_VERDER = 'Verder';
export const KNOP_OPNIEUW_PROBEREN = 'Opnieuw proberen';

/** "Stap 1 van 4". */
export function stapTekst(nummer: number, totaal: number): string {
  return `Stap ${nummer} van ${totaal}`;
}

// ── Begin: een onafgewerkte keuze ───────────────────────────────────────────

/** "Je was bezig met 'Wiskunde · 1ste leerjaar B'." */
export function bezigMet(titel: string): string {
  return `Je was bezig met '${titel}'.`;
}
export const KNOP_VERDER_GAAN = 'Verder gaan';
export const KNOP_OPNIEUW_BEGINNEN = 'Opnieuw beginnen';

// ── Stap 1: klas ────────────────────────────────────────────────────────────

export const KLAS_KOP = 'Voor welke klas?';
export const KLAS_VELD = 'Typ je klas';
export const KLAS_VOORBEELD = 'bv. 1B, 5 Onthaal, 3 Economische wetenschappen';
export const KLAS_HULP = 'Het jaar en de richting volstaan. Geef je deze cursus aan meer klassen? Voeg ze een voor een toe.';
/** "Onthaal en recreatie: kies het jaar". */
export function kiesHetJaar(titel: string): string {
  return `${titel}: kies het jaar`;
}
/** De toegankelijke naam van de knop op een etiket: "Verwijder 1B". */
export function verwijderKlas(label: string): string {
  return `Verwijder ${label}`;
}
export const KNOP_NOG_EEN_KLAS = 'Nog een klas toevoegen';
export const MEER_KEUZES = 'Meer keuzes (basisoptie, duaal, 7de jaar)';
export const LINK_ALLE_RICHTINGEN = 'Zoek in alle richtingen';

export const PRAKTIJK_VRAAG = 'Geef je een algemeen vak of praktijk?';
export const PRAKTIJK_ALGEMEEN_TITEL = 'Een algemeen vak';
export const PRAKTIJK_ALGEMEEN_ZIN = 'Nederlands, wiskunde, PAV, Frans …';
export const PRAKTIJK_BEROEP_TITEL = 'Praktijk of een beroepsgericht vak';
export const PRAKTIJK_BEROEP_ZIN = 'Je kiest zo meteen uit de competenties van het beroep.';
export const PRAKTIJK_EEN_KLAS = 'Praktijk kan voor één klas tegelijk.';

/** "We vonden geen klas bij '…'. Probeer het jaar en een woord van de richting, bv. '5 onthaal'." */
export function geenKlasGevonden(tekst: string): string {
  return `We vonden geen klas bij '${tekst}'. Probeer het jaar en een woord van de richting, bv. '5 onthaal'.`;
}
export const FOUT_KLASSEN_LADEN = 'De lijst met klassen kon niet geladen worden. Controleer je verbinding.';
export const VERDER_ZONDER_KLAS = 'Verder zonder klas (je cursus krijgt dan geen officiële doelen)';
export const FOUT_KIES_KLAS = 'Kies eerst een klas.';

// ── Stap 2: vak en onderwerp ────────────────────────────────────────────────

export const VAK_KOP = 'Welk vak, en waarover?';
export const VAK_VELD = 'Vak';
export const VAK_VOORBEELD = 'bv. wiskunde, LO, aardrijkskunde';
export const ONDERWERP_VELD = 'Onderwerp (mag leeg blijven)';
export const ONDERWERP_VOORBEELD = 'bv. breuken, het broeikaseffect';
export const VAK_HULP = 'Het onderwerp wordt de titel van je cursus. Doelen die erbij passen zetten we bovenaan.';
/** "We vonden 47 doelen voor wiskunde." */
export function doelenGevonden(n: number, vak: string): string {
  return `We vonden ${aantal(n, 'doel', 'doelen')} voor ${vak}.`;
}
/** "We vonden geen doelen die 'x' noemen. Pas je vak aan, of ga verder zonder doelen." */
export function geenDoelenVoorVak(vak: string): string {
  return `We vonden geen doelen die '${vak}' noemen. Pas je vak aan, of ga verder zonder doelen.`;
}
export const FOUT_VAK_LEEG = 'Vul eerst je vak in.';

// ── Stap 3: doelen ──────────────────────────────────────────────────────────

export const DOELEN_KOP = 'Welke doelen behandel je?';
/** "Dit zijn de officiële doelen voor wiskunde in 1B. Vink aan wat je in deze cursus behandelt." */
export function doelenInleiding(vak: string, klassen: readonly string[]): string {
  const klas = som(klassen);
  return `Dit zijn de officiële doelen voor ${vak}${klas ? ` in ${klas}` : ''}. Vink aan wat je in deze cursus behandelt.`;
}
/**
 * "3 doelen noemen 'breuken': die staan bovenaan en zijn aangevinkt." Heeft de leerkracht zelf al aan- of uitgevinkt
 * (`aangevinkt` onwaar), dan valt "en zijn aangevinkt" weg: dat klopt dan niet meer voor elk doel.
 */
export function doelenPassenBijOnderwerp(n: number, onderwerp: string, aangevinkt = true): string {
  if (n === 1) return `1 doel noemt '${onderwerp}': dat staat bovenaan${aangevinkt ? ' en is aangevinkt' : ''}.`;
  return `${n} doelen noemen '${onderwerp}': die staan bovenaan${aangevinkt ? ' en zijn aangevinkt' : ''}.`;
}
/** "Geen doel noemt 'x'. Vink zelf aan wat past." */
export function geenDoelBijOnderwerp(onderwerp: string): string {
  return `Geen doel noemt '${onderwerp}'. Vink zelf aan wat past.`;
}
export const KNOP_ALLES_AANVINKEN = 'Alles aanvinken';
export const KNOP_NIETS_AANVINKEN = 'Niets aanvinken';
/** De teller, voorgelezen: "12 van 47 doelen gekozen". */
export function doelenTeller(gekozen: number, totaal: number): string {
  return `${gekozen} van ${aantal(totaal, 'doel', 'doelen')} gekozen`;
}
export const ZOEK_IN_DOELEN = 'Zoek in de doelen';
export const GROEP_PAST_BIJ_ONDERWERP = 'Past bij je onderwerp';
/** "Andere doelen van wiskunde". */
export function groepAndereDoelen(vak: string): string {
  return `Andere doelen van ${vak}`;
}
export const GROEP_STEM = 'Doelen van wetenschap en techniek samen (STEM)';
/** Het etiket bij een doel dat niet voor alle gekozen klassen geldt: "alleen 5de jaar · Onthaal". */
export function alleenVoor(klassen: readonly string[]): string {
  return `alleen ${som(klassen)}`;
}
export const LINK_ANDER_VAK = 'Doelen van een ander vak erbij';
export const KNOP_VERDER_ZONDER_DOELEN = 'Verder zonder doelen';
export const ZONDER_DOELEN_GEEN_TELLING = 'Zonder doelen is er geen telling.';
export const COMPETENTIES_KOP = 'Welke competenties behandel je?';
export const FOUT_DOELEN_LADEN = 'De doelen konden niet geladen worden. Controleer je verbinding.';
export const GEEN_OFFICIELE_DOELEN = 'Voor deze klas hebben we geen officiële doelen. Je kan verder zonder doelen.';
/** Op het overzicht, als een gekozen klas niet (meer) in de lijst met klassen staat. */
export const KLAS_NIET_GEVONDEN = "We vinden je klas niet meer in de lijst met klassen. Klik op 'Wijzig' bij Klas en kies ze opnieuw.";

// ── Stap 4: hoe begin je? ───────────────────────────────────────────────────

export const BEGIN_KOP = 'Hoe begin je?';
export const BEGIN_GERAAMTE_TITEL = 'Met een lege opbouw';
export const BEGIN_GERAAMTE_ZIN = 'Hoofdstukken en secties staan klaar, met je doelen erbij; jij vult ze in.';
/** Na "Verder zonder klas" zijn er geen doelen. */
export const BEGIN_GERAAMTE_ZIN_ZONDER_KLAS = 'Hoofdstukken en secties staan klaar; jij vult ze in.';
export const BEGIN_IMPORT_TITEL = 'Vanuit Word of pdf';
export const BEGIN_IMPORT_ZIN = 'Je kiest zo meteen je bestand; je klas en je doelen gaan mee.';
/** Na "Verder zonder klas" gaat er niets mee. */
export const BEGIN_IMPORT_ZIN_ZONDER_KLAS = 'Je kiest zo meteen je bestand.';
export const BEGIN_OEFENINGEN_TITEL = 'Met oefeningen die je al hebt';
export const BEGIN_OEFENINGEN_ZIN = 'Kies ze hier; ze komen in een eerste hoofdstuk.';
export const BEGIN_OEFENINGEN_GEEN = 'Je hebt nog geen oefeningen. Maak er een via Nieuw, Oefening.';
export const BEGIN_AI_TITEL = 'Met de AI-cursusbouwer';
export const BEGIN_AI_ZIN = 'De AI stelt een opbouw voor met jouw doelen; jij keurt ze goed.';
/** De naam van het eerste hoofdstuk bij "Met oefeningen die je al hebt". */
export const HOOFDSTUK_OEFENINGEN = 'Oefeningen om mee te starten';

// ── Stap 5: klopt dit? ──────────────────────────────────────────────────────

export const KLOPT_KOP = 'Klopt dit?';
export const REGEL_KLAS = 'Klas';
export const REGEL_VAK = 'Vak';
export const REGEL_TITEL = 'Titel';
export const REGEL_DOELEN = 'Doelen';
export const REGEL_BEGIN = 'Begin';
export const KNOP_WIJZIG = 'Wijzig';
/** De toegankelijke naam van "Wijzig" op een regel: "Wijzig de klas", "Wijzig het vak", … */
export const WIJZIG_NAAM = {
  klas: 'Wijzig de klas',
  vak: 'Wijzig het vak',
  titel: 'Wijzig de titel',
  doelen: 'Wijzig de doelen',
  competenties: 'Wijzig de competenties',
  begin: 'Wijzig hoe je begint',
} as const;
/** "12 doelen gekozen". */
export function doelenGekozen(n: number): string {
  return `${aantal(n, 'doel', 'doelen')} gekozen`;
}
export const TOON_DE_DOELEN = 'Toon de doelen';
export const KNOP_MAAK_DE_CURSUS = 'Maak de cursus';
export const KNOP_KIES_BESTAND = 'Kies je bestand';
export const KNOP_NAAR_AI = 'Ga naar de AI-cursusbouwer';
export const NA_HET_MAKEN = "Daarna kom je in je cursus. Bovenaan staat 'Geef aan je klas'.";
export const FOUT_OPSLAG_VOL = 'Niet gemaakt: de opslag van dit toestel is vol. Maak ruimte en probeer opnieuw.';
export const FOUT_DOELEN_NIET_VEILIG = 'De doelen konden niet veilig overgenomen worden. Er is niets bewaard.';
export const FOUT_TITEL_LEEG = 'Geef je cursus een titel.';

// ── Na het maken ────────────────────────────────────────────────────────────

/** "Cursus gemaakt. 12 doelen: 0 uitgewerkt, 12 gepland, 0 nog niet." Zonder doelen: "Cursus gemaakt." */
export function cursusGemaakt(t: { doelen: number; uitgewerkt: number; gepland: number; nogNiet: number }): string {
  if (t.doelen <= 0) return 'Cursus gemaakt.';
  return `Cursus gemaakt. ${aantal(t.doelen, 'doel', 'doelen')}: ${t.uitgewerkt} uitgewerkt, ${t.gepland} gepland, ${t.nogNiet} nog niet.`;
}
export const WELKOM_BALK = "Je cursus staat klaar. Vul de secties in; je doelen staan er al bij. Klaar? Klik op 'Geef aan je klas'.";
/** Voor een cursus zonder leerplan (zonder klas of zonder doelen). */
export const WELKOM_BALK_ZONDER_DOELEN = "Je cursus staat klaar. Vul de secties in. Klaar? Klik op 'Geef aan je klas'.";
export const KNOP_SLUITEN = 'Sluiten';
export const KNOP_GEEF_AAN_JE_KLAS = 'Geef aan je klas';

// ── Aanvullingen van het scherm (NC-2): kleine zinnen die § 6.2 niet letterlijk geeft ───────────────────────────────

export const LAATSTE_CONTROLE = 'Laatste controle';
export const VOORSTELLEN = 'Voorstellen';
export const GEKOZEN_KLASSEN = 'Gekozen klassen';
export const KLASSEN_LADEN = 'De klassen worden geladen …';
export const DOELEN_ZOEKEN = 'Doelen zoeken …';
export const DOELEN_LADEN = 'De doelen worden geladen …';
/** Voor een schermlezer, bij het typen van een klas: "3 voorstellen". */
export function aantalVoorstellen(n: number): string {
  return n === 1 ? '1 voorstel' : `${n} voorstellen`;
}
/** In de stap met de doelen, als geen enkele set het vak noemt (de zin van de stap met het vak verwijst daar naar "de volgende stap"). */
export function geenDoelenVoorVakHier(vak: string): string {
  return `We vonden geen doelen die '${vak}' noemen. Ga terug om je vak aan te passen, of ga verder zonder doelen.`;
}
export const GEEN_KLAS = 'Geen klas';
export const KIES_OEFENINGEN = 'Kies je oefeningen';
export const FOUT_KIES_OEFENING = 'Kies minstens één oefening.';
export const FOUT_ONVERWACHT = 'De cursus kon niet gemaakt worden. Probeer het opnieuw.';
export const FOUT_OVERDRACHT_AI = 'De overdracht naar de AI is niet gelukt. Kies een andere manier om te beginnen.';
/** Als het zoekveld bij de doelen niets vindt. */
export function geenDoelenBijZoek(zoek: string): string {
  return `Geen doel noemt '${zoek}'.`;
}

// ── Aankomen: de importpagina en de cursuspagina ────────────────────────────

/** "Je klas en je 12 doelen gaan mee naar de cursus die je uit dit bestand maakt." Zonder doelen: alleen de klas. */
export function importMelding(doelen: number): string {
  const mee = doelen > 0 ? `Je klas en je ${aantal(doelen, 'doel', 'doelen')} gaan mee` : 'Je klas gaat mee';
  return `${mee} naar de cursus die je uit dit bestand maakt.`;
}
/** De rij onder de kopknoppen van de cursuspagina. */
export const GEVORDERD_RIJ = 'Gevorderd:';

// ── Later een doel toevoegen (NC-5, `leerplanUitbreiden.ts`) ────────────────────────────────────────────────────────

export const KNOP_DOEL_TOEVOEGEN = 'Doel toevoegen';
export const DOEL_TOEVOEGEN_KOP = 'Een doel toevoegen';
export const DOEL_TOEVOEGEN_INLEIDING = 'Dit zijn de andere officiële doelen voor dit vak en deze klas. Vink aan wat je er later bij neemt.';
export const COMPETENTIE_TOEVOEGEN_INLEIDING = 'Dit zijn de andere competenties van dit beroep. Vink aan wat je er later bij neemt.';
/** De teller, voorgelezen: "2 van 14 doelen gekozen" (zoals `doelenTeller`). */
export function toevoegenTeller(gekozen: number, totaal: number): string {
  return doelenTeller(gekozen, totaal);
}
/** De teller bij praktijk: "2 van 14 competenties gekozen". */
export function competentiesTeller(gekozen: number, totaal: number): string {
  return `${gekozen} van ${aantal(totaal, 'competentie', 'competenties')} gekozen`;
}
export const KNOP_TOEVOEGEN = 'Toevoegen';
export const KNOP_ANNULEREN = 'Annuleren';
/** "3 doelen toegevoegd. Ze staan bij 'nog niet' tot je ze aan een sectie hangt." */
export function doelenToegevoegd(n: number): string {
  return n === 1
    ? "1 doel toegevoegd. Het staat bij 'nog niet' tot je het aan een sectie hangt."
    : `${n} doelen toegevoegd. Ze staan bij 'nog niet' tot je ze aan een sectie hangt.`;
}
/** "3 competenties toegevoegd. Ze staan bij 'nog niet' tot je ze aan een sectie hangt." */
export function competentiesToegevoegd(n: number): string {
  return n === 1
    ? "1 competentie toegevoegd. Ze staat bij 'nog niet' tot je ze aan een sectie hangt."
    : `${n} competenties toegevoegd. Ze staan bij 'nog niet' tot je ze aan een sectie hangt.`;
}
export const ALLE_DOELEN_AL_IN_CURSUS = 'Alle doelen van dit vak staan al in je cursus.';
export const ALLE_COMPETENTIES_AL_IN_CURSUS = 'Alle competenties van dit beroep staan al in je cursus.';
export const FOUT_KIES_EEN_DOEL = 'Vink eerst een doel aan.';
export const FOUT_KIES_EEN_COMPETENTIE = 'Vink eerst een competentie aan.';
/** Na een kopie omdat een andere cursus dezelfde doelen gebruikte. */
export const ANDERE_CURSUS_BLIJFT = 'Een andere cursus gebruikte dezelfde doelen. Die cursus blijft zoals ze was.';
// Waarom de knop er niet is (`kanUitbreiden`). Daar is de gewone pagina Leerplannen de weg.
export const UITBREIDEN_GEEN_DOELEN = 'Deze cursus heeft nog geen officiële doelen.';
export const UITBREIDEN_NIET_OFFICIEEL = 'De doelen van deze cursus komen niet rechtstreeks uit de officiële doelen. Pas ze aan op de pagina Leerplannen.';
export const UITBREIDEN_AANGEPAST = 'De doelen van deze cursus zijn met de hand aangepast. Pas ze aan op de pagina Leerplannen.';
export const UITBREIDEN_ONLEESBAAR = 'De doelen van deze cursus konden niet veilig gelezen worden. Er is niets veranderd.';
/** Als bewaren van de uitbreiding mislukt (opslag vol of geblokkeerd); er is dan niets veranderd. */
export const FOUT_TOEVOEGEN_OPSLAG = 'Niet toegevoegd: de opslag van dit toestel is vol of geblokkeerd. Maak ruimte en probeer opnieuw.';
/** De cursus zelf raakte niet bewaard (bv. omdat ze intussen in een ander tabblad gewijzigd is). */
export const FOUT_TOEVOEGEN_CURSUS = 'Niet toegevoegd: je cursus kon niet bewaard worden. Sluit dit venster, kijk of je cursus bewaard is en probeer opnieuw.';
/** Het leerplan is sinds het openen van het venster ergens anders gewijzigd of gewist (een ander tabblad). */
export const FOUT_LEERPLAN_INTUSSEN_GEWIJZIGD = 'Niet toegevoegd: dit leerplan is intussen op een andere plaats gewijzigd. Sluit dit venster en open het opnieuw.';

// ── Praktijk (NC-4): de competenties van het beroep ─────────────────────────

/** "Dit zijn de competenties van het beroep voor 5de jaar · Onthaal. Vink aan wat je in deze cursus behandelt." */
export function competentiesInleiding(klas: string): string {
  return `Dit zijn de competenties van het beroep voor ${klas}. Vink aan wat je in deze cursus behandelt.`;
}
export const COMPETENTIES_LADEN = 'De competenties worden geladen …';
export const FOUT_COMPETENTIES_LADEN = 'De competenties konden niet geladen worden. Controleer je verbinding.';
export const FOUT_COMPETENTIES_DEEL = 'Het deel met de competenties kon niet geladen worden. Controleer je verbinding en herlaad de pagina. Je keuzes blijven bewaard.';
export const KNOP_HERLAAD = 'Herlaad de pagina';
export const GEEN_BEROEPSKWALIFICATIES = 'Voor deze klas hebben we geen beroepskwalificaties. Je kan verder zonder doelen, of teruggaan en een algemeen vak kiezen.';
/** De teller, voorgelezen: "12 competenties gekozen". */
export function competentiesGekozen(n: number): string {
  return `${aantal(n, 'competentie', 'competenties')} gekozen`;
}
export const REGEL_COMPETENTIES = 'Competenties';
export const TOON_DE_COMPETENTIES = 'Toon de competenties';
export const FOUT_COMPETENTIES_TONEN = 'De competenties konden niet getoond worden.';
/** "Cursus gemaakt. 12 competenties: 0 uitgewerkt, 12 gepland, 0 nog niet." Zonder competenties: "Cursus gemaakt." */
export function cursusGemaaktPraktijk(t: { competenties: number; uitgewerkt: number; gepland: number; nogNiet: number }): string {
  if (t.competenties <= 0) return 'Cursus gemaakt.';
  return `Cursus gemaakt. ${aantal(t.competenties, 'competentie', 'competenties')}: ${t.uitgewerkt} uitgewerkt, ${t.gepland} gepland, ${t.nogNiet} nog niet.`;
}
