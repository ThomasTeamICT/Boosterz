# Verantwoording: bordles LP0094 'Van zaadje tot plant'

Lesplan: `public/basis/go/lesplannen/LP0094.json` (De levenscyclus van planten, 2,5-4 jaar, sha256 `4ed5b079…c24bf`).
Manifest: `public/basis/aanbod/LP0094.json`. Bordles: `public/basis/aanbod/LP0094/van-zaadje-tot-plant.json` (25 stappen in
vier fases). Prenten: `tools/basis/aanbod/LP0094-beelden.md`. Geschreven op 10 december 2026, op dezelfde manier als de
pakketten bij LP0065 en LP0074; de keuzes hieronder zijn eigen beslissingen. De les volgt in de lessenlijn op 'Plant of dier?
En wat heeft een plant nodig?' (LP0074) en gebruikt dezelfde woorden (plant, groeien, water, licht, aarde) en, waar het past,
dezelfde prenten (`bonenplant`, `gieter`, `steen`, `plantentuin`; `zaadjes` uit LP0065).

## Leerplandoelen (deel 2) en dekking

| Doel | Tekst in het lesplan | Gedekt in de bordles |
|---|---|---|
| WT.101 [begrijpen] | Herkennen de levenscyclus van planten. MIA: een plant begint als zaad dat ontkiemt, groeit en een hele plant wordt; uiteindelijk kunnen er nieuwe zaden uit de plant komen. Ik-doelen (diploma 'De groeigoeroe plant'): "Ik herken zaad van een plant." "Ik weet dat uit zaad een plant kan groeien." | k1 tot k10, d1, d2, d4 tot d7, r1 tot r4, w1 tot w4 (alle stappen behalve d3) |

Het lesplan heeft één leerplandoel; het is gedekt. d3 (de twee hoepels klaarleggen) krijgt geen doelcode: die stap legt
alleen het spel uit. De test `aanbodBestanden.test.ts` bevestigt dat elke doelcode van het onderdeel in een stap staat en
omgekeerd.

**Wat de bordles eerlijk niet doet, en het lesplan dus zelf houdt.** Het lesplan vraagt uitdrukkelijk om echte zaden en een
echte ontkieming die "over meerdere dagen gevolgd kan worden, zodat groei niet alleen via losse afbeeldingen wordt
voorgesteld" (deel 1, Didactiek). Dat kan een bord niet. Daarom steunt het onderdeel niet:

- stap 1 Verkennen (maïskorrels voelen, rollen en met de loep bekijken, vochtige watten);
- stap 6 Zelfstandige verwerking (stoel-sorteeropdracht met echte zaden en een nepplantje, het voelboekje met klei en
  papier, het groeimagneet-bord: allemaal handelend en zelfstandig);
- de vastlegging (echte plantjes en twee foto's in de W&T-hoek);
- uit Trainen: 'Zaadje of geen zaadje?' (echt materiaal voelen en in een mand leggen), 'De zaadjeswinkel' (rollenspel),
  'Het zaadjeslied' (een lied dat de leerkracht zelf maakt) en 'Onze eigen zaadjeshoek' (een vaste ontdekhoek).

Het zaaien zelf (k3, k4) doet de bordles alleen voor op het bord, zoals de leerkracht het in stap 2 met een echt potje
voordoet; ze vervangt het echte potje en het dagelijks kijken niet.

## Welke stap van het lesplan elke fase steunt

| Fase van de bordles | Stappen | Steunt in het lesplan | Wat er letterlijk uit het lesplan komt |
|---|---|---|---|
| Kijk en luister | k1 tot k8 | stap 2 Voorkeursinstructie | "een potje, aarde, een zaadje, een gieter"; "Ik pak een potje met zwarte aarde. Met mijn vinger duw ik een diep kuiltje. Ik leg het harde zaadje daarin en dek het toe" (k3: "Ik pak een potje met aarde. Met mijn vinger maak ik een kuiltje. Ik leg de boon in het kuiltje. Ik doe er aarde over. Zo, het zaadje zit goed verstopt"); "geef ik het een flinke slok water" (k4); "Er komt een wit slap worteltje uit en floep... daar schiet een groen plantje omhoog" en "we moeten geduld hebben en elke dag kijken" (k5, k6); "Zo groeit ons zaadje stap voor stap uit tot een mooie plant" (k7) |
| | k1, k2 | deel 1, Kennis en Misconcept; stap 1 (taal) | "het harde zaadje", "piepklein, hard zaadje" (k1); misconcept "Een zaadje leeft niet" → "Een zaad bevat een levende kiem" en de vraag uit stap 1 "Wat zou er stiekem diep vanbinnen in dat jasje slapen?" (k2: "Maar het zaadje leeft wel! Binnenin slaapt een piepklein plantje.") |
| | k5, k6 | deel 1, Kennis | "Bij veel planten verschijnt eerst een worteltje. Daarna ontwikkelen zich een stengeltje en blaadjes." |
| | k8 tot k10 | deel 1, Didactiek en Kennis; MIA | "Verbind het einde opnieuw met het begin door zichtbaar te maken dat uit een volwassen plant opnieuw zaden kunnen komen. Gebruik een eenvoudige cirkelvoorstelling"; "Uit die zaden kunnen opnieuw nieuwe planten groeien. Zo begint de levenscyclus opnieuw."; de vaste zinnen "Eerst is er een zaad.", "Het zaad begint te groeien.", "Er groeit een plant." en "De plant kan nieuwe zaden maken." (k9, k10, in de woorden van de les: zaadje) |
| Samen doen | d1, d2 | stap 3 Terugkoppelen | "twee grote, duidelijke prenten (prent 1: een zaadje in de grond, prent 2: een groen plantje)"; "We gaan onze groeikaartjes samenleggen. Wat komt er eerst? ... En wat komt er daarna als het water krijgt? Juist, het groene plantje!" |
| | d3 tot d7 | stap 4 Begeleid inoefenen | "prenten of foto's van verschillende zaadjes en van jonge, groene planten die al een stengel, bladjes en wortels heeft"; "Is dit het harde zaadje of is dit al de grote, groene plant? Leg hem maar bij de juiste stoel!" (de stoel wordt op het bord een hoepel, zie keuze 6); "Wijs eens aan waar de worteltjes in de grond zitten. Knap gedaan!" (d7) |
| Van zaadje naar plant | r1 tot r4 | Trainen 'Van zaadje naar plant'; deel 3, denklens Systemen en modellen | "drie grote foto's: zaad → klein plantje → plant"; "Je kunt bewust een fout maken: 'Eerst komt de grote plant en dan het zaadje!' De kinderen mogen roepen: 'Nee!'" (r1); "Er ontbreekt één prent in de groeireeks. Welke prent zou dat kunnen zijn en waar moet ze komen?" (r2, r3) |
| Wat weten we nu? | w1 tot w4 | stap 5 Kleine lesafsluiting; Lesdoel | "Maak je maar even heel klein net zoals ons zaadje in de grond... En nu komt er water en zonlicht... en we groeien langzaam groot en groen zoals een echte plant!" (w1, w2; zie keuze 3); "Wat hebben we vandaag geleerd?" en "Laat kleuters op het einde van de les tonen ... wat ze geleerd hebben" (w4, met de twee ik-doelen als vraag) |

De titel van 'Trainen' in het manifest staat er letterlijk zoals in deel 5 (de controle eist dat). Het manifest steunt
stap 2, 3, 4 en 5 en de activiteit 'Van zaadje naar plant'.

## Keuzes

1. **De woorden van het lesplan, steeds dezelfde.** Zaadje (het lesplan wisselt zaad en zaadje; de leerkracht zegt in
   Trainen "Zaadje. Uit het zaadje kan een plant groeien."), aarde, water, licht, groeien, worteltje, stengeltje, blaadjes,
   een klein plantje, een grote plant, nieuwe zaadjes. De vaste zin "Uit het zaadje groeit een plant" / "Uit een zaadje kan
   een plant groeien" komt terug in k6, d2, d4, w1 en w4. Het leerdoel in de les staat er letterlijk zoals de ik-doelen
   ("zaad").
2. **Geen licht om te kiemen.** Stap 2 zegt: "Als het zaadje genoeg water drinkt en licht krijgt in de klas, wordt het
   wakker!" Dat is vakinhoudelijk onnauwkeurig: een zaad heeft om te kiemen water (en warmte en lucht) nodig, geen licht; het
   ligt onder de aarde in het donker. De bordles zegt alleen dat het zaadje water nodig heeft om te beginnen groeien (k4), en
   dat het plantje water en licht krijgt om verder te groeien (k7, w2), zoals in LP0074 ("een plant heeft water en licht
   nodig om te groeien"); water en licht staan altijd samen. Om dezelfde reden zegt de les niet dat het zaadje aarde nodig heeft om te veranderen (het lesplan
   zegt dat in de Wat-kolom van stap 2, maar laat in stap 1 zelf maïs kiemen op vochtige watten): de kinderen leggen het
   zaadje in de aarde, zonder dat dat een regel wordt.
3. **De afsluiting van stap 5 anders verwoord.** "En nu komt er water en zonlicht" wordt in w2 "Het zaadje krijgt water. Het
   begint te groeien. Kijk, nu is het een grote plant. De plant krijgt water en licht." om dezelfde reden als keuze 2.
   De duim omhoog van LP0074 staat niet in stap 5 van dit lesplan; w4 laat de klas het zaadje aanwijzen en samen zeggen wat
   eruit groeit ("Laat kleuters op het einde van de les tonen, aanwijzen, voordoen en/of verwoorden wat ze geleerd hebben").
4. **Aarde, geen zand.** Stap 2 zegt "Ik pak een potje met zwarte aarde ... en dek het toe met zand". Dat is een verspreking
   in het lesplan; de bordles zegt overal aarde.
5. **Het zaadje leeft, en slaapt.** Het misconcept "Een zaadje leeft niet" komt in k2. "Binnenin slaapt een piepklein
   plantje" volgt het beeld van het lesplan zelf ("Wat zou er stiekem diep vanbinnen in dat jasje slapen?", "wordt het
   wakker") en klopt in kleutertaal: in het zaad zit een levende kiem, een heel klein begin van een plant met een worteltje en
   blaadjes. De les zegt niet "dood" en niet "wakker worden", om het beeld niet verder te trekken.
6. **De hoepels.** Stap 4 laat de prent "bij de juiste stoel" leggen. Op het bord worden dat twee hoepels, zoals in LP0074 en
   in optie 1 van stap 6 ("twee matjes of hoepels"): een oranje voor de zaadjes en een groene voor de planten (er is geen bruin
   krijt). Op de keuzeknoppen staan de prenten `zaadjes` (LP0065) en `plantentuin` (LP0065 en LP0074), zodat de knop "Een
   plant" in elk pakket dezelfde is.
7. **Een volgorde is op het bord nooit fout of dubbelzinnig.** De bewuste fout uit Trainen ("Eerst komt de grote plant en dan
   het zaadje!") zegt de leerkracht in r1 alleen; het bord toont dan drie lege plaatsen, nooit een foute volgorde. Stadia die op
   een prent op elkaar lijken (de boon in de aarde en de boon met een worteltje; het kleine en het grote maïsplantje) staan nooit
   samen als keuze. Er zijn vijf keuzes: het zaadje in de aarde of het kleine plantje (d1), een zaadje of een plant (d4, d6), het
   zaadje of de grote plant (r1), een klein plantje of een steen (r3). De steen is dezelfde afleider als in LP0074 ("Een
   steen groeit niet").
8. **Verschillende planten en zaden.** Het lesplan vraagt om de levenscyclus niet aan één soort plant te koppelen. De
   hoofdreeks is de boon (het lesplan noemt ze drie keer: "een echt maïszaadje (of boon)", "een gedroogde boon", "een grote
   boon"), omdat ze zowel het zaadje als de nieuwe zaadjes duidelijk toont: de peul met bonen. In 'Samen doen' komen een
   maïskorrel (de maïskorrel uit stap 1 en 6) en een jong zonnebloemplantje met zichtbare worteltjes; in 'Van zaadje naar
   plant' de reeks van de maïs.
9. **Nieuwe zaadjes zonder bloemen.** k8 zegt "aan de grote plant groeien peulen ... in de peul zitten bonen. Dat zijn nieuwe
   zaadjes." Dat klopt; de les zegt niets over bloemen, zodat ze het misconcept "Alle planten hebben bloemen" niet voedt. Dat
   misconcept zelf (varens en mossen met sporen) behandelt de les niet: het lesplan zegt dat dit pas in de derde graad aan bod
   komt.
10. **De worteltjes.** De vraag uit stap 4 ("Wijs eens aan waar de worteltjes in de grond zitten") staat in de voorgelezen
   uitleg van d7, met de hand op de worteltjes; daarvoor is een plantje in een doorzichtig potje nodig (`zonnebloemplantje`;
   het lesplan noemt "plastic doorzichtige potjes" in de zaadjeshoek).
11. **Klasmomenten** alleen bij de vijf keuzes (zoals LP0065 en LP0074). De opdrachten van stap 5 (klein maken, groot
   groeien) en het aanwijzen van het zaadje (w4) staan in de uitleg, die voorgelezen wordt.
12. **Eén plek voor de hand per stap.** De hand legt eerst de nieuwe prenten één voor één op het bord en wijst daarna één
   keer naar `wijsNaar`, voor ze weggaat (`src/lib/bordles/motor.ts`, `speel`); ze volgt de voorgelezen zinnen niet. Daarom
   staat de hand op het element waar de uitleg mee begint: in d2 op het zaadje, in r4 op het kleine plantje in het midden.
13. **Eén kleur, één betekenis.** Groene pijlen: groeien (het worteltje naar beneden, het plantje omhoog, van plant naar peul).
   Oranje pijl: van de nieuwe zaadjes terug naar het zaadje (het begint opnieuw). Blauw: water. Wit: de volgorde van de
   groeikaartjes.
14. **Lengte en vorm.** 25 stappen (10, 7, 4 en 4), zoals 'Dier of plant?' (25) en 'Plant of dier?' (26); vier fases (kijk,
   doe, doe, kijk). Alle keuzes in de doe-fases, zodat ze meetellen in de resultaten van de hoekstand.

## Nakijkronde van 10 december 2026

Geen fout antwoord en geen vakinhoudelijke fout; de afwijkingen van het lesplan (geen licht voor het zaadje, aarde in plaats
van zand) zijn terecht bevonden. Wat veranderde:

- w2: water en licht samen, en met verwijzing naar wat op het bord staat ("Kijk, nu is het een grote plant. De plant krijgt
  water en licht.").
- r1: "Klopt dat?" geschrapt (één vraag: "Wat denken jullie? Wat komt eerst?"); de juiste terugkoppeling begint met
  "Juist!"; het klasmoment zegt alleen "Iedereen: wijs naar wat eerst komt."
- k5: "In het echt kijken we elke dag naar het potje."
- k3: één woord in de scène: "Ik leg het zaadje in het kuiltje."
- k8: de pijl van plant naar peul is groen, zoals in k10 en w3; ook de pijl naar beneden in k5 werd groen (groeien), zodat
  oranje alleen nog "terug naar het begin" betekent.
- w4: geen duim omhoog meer (staat niet in stap 5); de klas wijst het zaadje aan en zegt samen wat eruit groeit, met de hand
  op de boon.
- Alt-tekst `bonenplant-peulen`: "een grote bonenplant met peulen" (les en beeldenlijst); `zonnebloemplantje`: "een plant met
  worteltjes".
- d6, d7: "De plant gaat in de groene hoepel" ("plantje" blijft voor het stadium klein plantje).
- Hand: d2 wijst op het zaadje, r4 op het kleine plantje in het midden (keuze 12).
- Verantwoording: de zin over water en aarde verbeterd; het aantal keuzes is vijf (d1, d4, d6, r1, r3).

Blijft zoals het was: k2 ("Binnenin slaapt een piepklein plantje"), k4, de maïskorrel als zaadje, WT.101 bij k3 en k4.

## Voor de nakijker

- Lees elke uitleg hardop naast het bord: elk "kijk" of "dit" moet slaan op wat er op dat moment staat. Let vooral op k5 en
  k6 ("kijk naar de pijl": de oranje pijl naar beneden naast de pot, daarna de groene pijl omhoog), k9 ("bovenaan is een
  zaadje": de boon bovenaan de cirkel), k10 ("kijk naar deze pijl": de hand op de oranje pijl van de peul terug naar de boon),
  r2 (het vraagteken in het midden) en w3 (twee pijlen: van de plant naar de peul, van de peul terug naar de boon).
- Kijk na of keuze 5 ("Binnenin slaapt een piepklein plantje") vakinhoudelijk goed genoeg is voor kleuters, of dat
  "binnenin zit een piepklein begin van een plant" beter is.
- Kijk na of k4 ("Het zaadje heeft water nodig. Dan kan het zaadje beginnen te groeien.") niet te veel belooft: water is
  nodig, maar niet het enige (ook warmte en lucht). Het lesplan noemt bij het zaadje water en aarde, en daarnaast licht
  (stap 2) en zonlicht (stap 5); warmte en lucht noemt het niet, en de les laat ze weg. (Nagekeken: blijft zo.)
- De pijlen naast de pot in k5 en k6 opnieuw bekijken als de prenten er zijn (zie de beeldenlijst).
- r1: de bewuste fout van de leerkracht komt uit het lesplan; daarna volgt één vraag ("Wat denken jullie? Wat komt
  eerst?"). Het bord toont geen foute volgorde.
- Klopt de doelcode per stap? Alle stappen behalve d3 hebben WT.101; k3 en k4 (zaaien en water geven) gaan over het begin van
  de levenscyclus en dragen daarom WT.101.
- `bonenplant` heet hier "een klein plantje" (in LP0065 en LP0074 "een bonenplant in een pot met aarde"). Werkt dat beeld
  ook als "klein plantje" naast `bonenplant-peulen`? Zo niet, dan is één nieuwe prent nodig.
- Een maïskorrel is botanisch een vrucht met één zaad (een graankorrel); de les noemt hem een zaadje, net als het lesplan.
  Voor deze leeftijd is dat juist genoeg.
- Het voornaamwoord: "het zaadje ... het", "het plantje ... het", "de plant ... het wordt"? In k7 staat "Het plantje krijgt
  water en licht. Het groeit ... Nu is het een grote plant." (het slaat op het plantje). Bij de maïskorrel vermijdt de les
  een voornaamwoord.
