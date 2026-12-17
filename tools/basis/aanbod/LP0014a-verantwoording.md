# Verantwoording: bordles LP0014a 'Van mijn hoofd tot mijn tenen'

Lesplan: `public/basis/go/lesplannen/LP0014a.json` (De lichaamsdelen en hun bijhorende functie(s), 2,5-4 jaar, sha256
`f998145f…2856249`). Manifest: `public/basis/aanbod/LP0014a.json`. Bordles:
`public/basis/aanbod/LP0014a/van-hoofd-tot-tenen.json` (26 stappen in vier fases: 9, 6, 7 en 4). Prenten:
`tools/basis/aanbod/LP0014a-beelden.md`. Geschreven op 17 december 2026, op dezelfde manier als de pakketten bij LP0065,
LP0074, LP0087 en LP0094; de keuzes hieronder zijn eigen beslissingen.

De les volgt het wasritueel van het lesplan ("Stappenplan wasritueel: van kop tot teen", vastlegging): eerst het gezicht,
dan wat we met de delen van het gezicht doen, dan het hele lichaam, bewegen en ademen, en op het einde het spel "Wijs aan!".

## Leerplandoelen (deel 2) en dekking

| Doel | Tekst in het lesplan | Gedekt in de bordles |
|---|---|---|
| WT.176 [begrijpen] | Herkennen lichaamsdelen. MIA: de 22 lichaamsdelen van de lijst. Ik-doel: "Ik herken volgende delen van mijn lichaam: ..." | k1 tot k5, k7 tot k9, d6, b1 tot b3, w1, w4 |
| WT.177 [begrijpen] | Herkennen de functie van lichaamsdelen. MIA: mond (eten, drinken, proeven, bijten, praten), ogen (kijken, slapen), oren (horen), neus (ruiken) | k2, k6 tot k9, d1 tot d6, b7, w2 |
| WT.184 [engageren] | Tonen hun kennis van lichaamsdelen in verschillende contexten. Ik-doel: "Ik toon overal mijn kennis van mijn lichaamsdelen." | d1 tot d5, w1 |
| WT.190 [begrijpen] | Herkennen hoe het lichaam beweegt. MIA: buigen en strekken, draaien | b4 tot b6, w3 |
| WT.205 [begrijpen] | Herkennen de ademhaling. Ik-doel: "Ik weet dat ik kan ademen." | b7, w3 |

Alle vijf leerplandoelen van het lesplan staan in het manifest en in minstens één stap. De test `aanbodBestanden.test.ts`
bevestigt dat elke doelcode van het onderdeel in een stap staat en omgekeerd.

**Welke lichaamsdelen de les noemt.** Alle 22 van de lijst: het hoofd en het haar (k3), de wang en de lip (k4), de tand en
de tong (k5), de mond (k6), het oog (k7), het oor (k8), de neus (k9), de hand (k2, b3), de arm, het been (als "de benen"),
de voet, de buik, de rug en de teen (b1), de schouder en de knie (b2), de vinger, de pink en de duim (b3). De rug staat niet
op de tekening (die toont het kind van voren); b1 zegt dat ook en laat de kinderen hun hand op hun rug leggen. De tenen
staan niet apart op de tekening; ze komen in b1 ("van het hoofd tot de tenen") en w3 ("raak je tenen aan").

**WT.184 (engageren).** De bordles kan geen houding over vele dagen tonen; ze doet wat deel 2 (Didactiek) vraagt: "Laat
leerlingen dezelfde lichaamsdelen herkennen in verschillende contexten ... op een prent, op een foto, op een lichaamsschema".
Elk lichaamsdeel uit de keuzes staat eerst op het krijtschema (fase 1), dan op een foto-achtige prent op de knop (d1 tot
d5), en het klasmoment laat de kinderen het bij zichzelf aanwijzen. In w1 wijzen ze bij zichzelf aan wat op de prenten
staat. Alleen die stappen dragen WT.184.

**Wat de bordles eerlijk niet doet, en het lesplan dus zelf houdt.** Het lesplan vraagt uitdrukkelijk om te vertrekken
"vanuit het eigen lichaam" en functies "vooral [te] ervaren en uit[te]voeren". Een bord kan niet wassen, voelen of in de
spiegel kijken. Daarom steunt het onderdeel niet:

- stap 1 Verkennen (de leerkracht komt zelf met vuile handen en een vuil gezicht binnen, spiegel, washandje, pop); k1 neemt
  alleen de leervraag over ("Welke lichaamsdelen wassen we elke dag?") als begin van de les op het bord;
- stap 4 Begeleid inoefenen (de kinderen wassen zelf zichzelf of een pop in de badkamerhoek);
- stap 6 Zelfstandige verwerking (de badkamerhoek, opdrachtkaartjes);
- de vastlegging (fotokaartjes, lichaamsschema, mindmap, lichaamspuzzel, kennisboek);
- geen enkele activiteit uit Trainen. 'Hoofd-schouders-knie-en-teen XL' en 'Lichaamsdelenliedjes' zijn liedjes,
  'Levensgrote lichaamsomtrek', 'Lichaamsdelen-dobbelsteen', 'Spiegelspel', 'Bewegingsparcours' en '"Simon zegt" –
  lichaamseditie' zijn handelend, en 'Bingo van het lichaam' vraagt een eigen bingokaart per kind. De keuzes van fase 2
  lijken op de bingo (de leerkracht noemt een functie, de kinderen zoeken het plaatje), maar het is geen bingo; daarom
  claimt het manifest die activiteit niet.

De bewegingen en het ademen (b4 tot b7, w3) doen de kinderen wel zelf, op vraag van de voorgelezen uitleg en in de
klasmomenten; de bordles vervangt het bewegen in de turnzaal en de badkamerhoek niet.

## Welke stap van het lesplan elke fase steunt

| Fase van de bordles | Stappen | Steunt in het lesplan | Wat er letterlijk uit het lesplan komt |
|---|---|---|---|
| Kijk en luister | k1 | stap 1 (alleen de leervraag) | "Wek de nieuwsgierigheid met een leervraag: 'Welke lichaamsdelen wassen we elke dag?'"; "Heb ik vuile handen ... Wat moet ik nu doen?" (k1: "Wat moeten we nu doen? Wassen!") |
| | k2 tot k9 | stap 2 Voorkeursinstructie | "Ik neem het washandje vast met mijn hand." (k2); "Met mijn hand neem ik iets vast" (deel 1, Didactiek: modelzinnen); "We wassen onze wangen en lippen. Doe je mond eens open: zie je je tong en je tanden?" (k4, k5); "mond → ademen, eten, proeven, drinken en praten" en MIA "bijten" (k6); "ogen → kijken", "Met mijn ogen kijk ik" (k7); "oren → horen", "Draai je hoofd ... om achter je oren te wassen" (k8: "We wassen ook achter de oren"); "neus → ruiken en ademen" (k9); "Laat de kleuters telkens het lichaamsdeel bij zichzelf aanwijzen wanneer het genoemd wordt" ("Wijs je ... eens aan") |
| Waarmee doe je dat? | d1 tot d5 | stap 3 Terugkoppelen; Doeloriëntatie | "Waarmee kun je luisteren naar een belletje?", "Waarmee kun je aan een bloem ruiken?" (doeloriëntatie, d1, d2); "Waarmee kijk je?", "Waarmee eet je?" (deel 1, Didactiek, d3, d5); "Waarmee heb ik het washandje vastgehouden?" (stap 3, d4); "Gebruik hierbij de foto's van de lichaamsdelen ... Laat de kinderen antwoorden door te wijzen" (de prenten op de knoppen en de klasmomenten) |
| | d6 | deel 3, denklens Systemen en modellen; deel 1, Didactiek | "Welke lichaamsdelen gebruik je als je een appel eet?"; "Geef ruimte aan meerdere functies van één lichaamsdeel. De mond kan dienen om te eten, drinken, proeven, bijten en praten." |
| Van je hoofd tot je tenen | b1 tot b3 | stap 2 Voorkeursinstructie | "We wassen de schouders bovenaan de arm, en de knieën halfweg onze benen!" (b2); "Toon je vingers op je hand! Zie je de kleinste? Dat is de pink. En de dikke? Dat is de duim!" (b3); "We wassen ook onze buik"; "Hoe kan ik mijn rug wassen als ik er niet goed bij kan?" (b1, de rug); deel 3 ("Welke lichaamsdelen horen samen? (Bv. de arm, de hand, de duim, de pink, de vinger)") |
| | b4 tot b6 | stap 2 Voorkeursinstructie (buigen, strekken, draaien) | "Buig je knieën om bij je tenen te kunnen", "Strek je benen uit", "Draai je hoofd naar links en naar rechts"; modelzinnen "Je buigt je knie", "Je strekt je arm", "Je draait je lichaam" (deel 1) |
| | b7 | stap 2 Voorkeursinstructie (ademen) | "Leg je handen eens op je buik of borst. Adem diep in door je neus... en uit door je mond! Wat gebeurt er met je buik? Die wordt bol als een ballon en gaat weer naar beneden."; "De neus kan dienen om te ruiken en te ademen" |
| Wat weten we nu? | w1 tot w4 | stap 5 Kleine lesafsluiting | "Kort spelmoment: 'Wijs aan!'", "Wijs je neus.", "Waar zijn je knieën?" (w1); "Adem in... en laat je buik bol worden!", "Draai je hoofd en toon je wangen!", "Buig je knieën en raak je tenen aan!" (w3, letterlijk); "Sluit af met de centrale leervraag: 'Welke lichaamsdelen gebruiken we wanneer we ons wassen?' Laat enkele kinderen zelf antwoorden en aanvullen." (w4) |

Het manifest steunt stap 2, 3 en 5 en geen activiteit uit Trainen.

## Keuzes

1. **De woorden van het lesplan, steeds dezelfde.** Lichaamsdelen, het hoofd, het haar, de wang, de lip, de tand, de tong,
   de mond, de ogen, de oren, de neus, de hand, de armen, de benen, de voeten, de buik, de rug, de schouders, de knieën, de
   vingers, de pink, de duim, de tenen; kijken, horen, ruiken, eten, drinken, proeven, bijten, praten, iets vastnemen;
   buigen, strekken, draaien; ademen, inademen. Het washandje. De zinnen volgen de modelzinnen van deel 1 ("Met mijn ogen
   kijk ik", "Met mijn oren hoor ik", "Met mijn hand neem ik iets vast").
2. **"De benen", nooit "het been".** Voorgelezen kan "been" ook "bot" betekenen (in Vlaanderen zegt men "een been" voor een
   bot). De les zegt daarom altijd het meervoud "de benen". Om dezelfde reden staat "haar" alleen als "het haar", nooit als
   voornaamwoord.
3. **Ogen om te slapen.** Het ik-doel zegt "Ik weet dat mijn ogen dienen om te kijken en te slapen". Dat is vakinhoudelijk
   onnauwkeurig: we slapen niet met onze ogen. De bordles zegt wat klopt en houdt het verband met slapen: "Als ik slaap, doe
   ik mijn ogen dicht. Doe je ogen eens dicht." (k7).
4. **Geen huid.** Stap 2 koppelt "huid → voelen" en de mindmap in de vastlegging zegt "HUID: om te voelen, te ademen". De
   huid staat niet in de lijst van 22 lichaamsdelen en niet in de MIA van WT.177, en "de huid ademt" klopt niet voor een
   mens. De bordles laat de huid weg. Ook "de hand (om te knijpen)" uit de mindmap valt weg; de les houdt "Met mijn hand neem
   ik iets vast" (deel 1 en stap 2).
5. **Ademen zonder longen.** Zoals deel 1 vraagt ("Houd dit beperkt tot herkennen dat ze kunnen ademen. Ga nog niet in op
   longen"). b7 volgt stap 2: handen op de buik of op de borst, diep in en weer uit, "Je buik wordt bol, en gaat weer terug" (zonder
   "als een ballon", zie de nakijkronde).
   De les zegt niet dat de lucht in de buik gaat. In de keuze is de neus juist ("Je ademt in door je neus"), en de
   terugkoppeling voegt toe "Je kan ook ademen door je mond", zodat de neus niet aan één functie vast komt te hangen en de
   mond ook ademt (vastlegging: "mond: ... te ademen").
6. **Meer dan één functie.** Het lesplan waarschuwt: "Vermijd dat leerlingen lichaamsdelen te strikt aan één functie
   koppelen." Daarom: de mond in k6, d6 en w2 (eten, drinken, praten; bijten met de tanden, proeven met de tong), de neus in k9, b7 en w2
   (ruiken en ademen),
   en de bloem in d2 en d3 (ruiken met de neus, kijken met de ogen: hetzelfde ding, twee lichaamsdelen).
7. **Een krijttekening in plaats van foto's om naar te wijzen.** Het gezicht (fase 1) en het hele kind (fase 3) tekent de
   hand zelf in krijt: een eenvoudig lichaamsschema, zoals het lesplan voorstelt ("op een lichaamsschema"). Zo wijst de hand
   precies naar de wang, de tong of de knie; op een prent die nog gemaakt moet worden kan dat niet. Deel 1 zegt zelf dat een
   lichaamsschema "een model van het lichaam" is; de les noemt de tekening "een hoofd", "een heel kind", "een hand". Elk
   woord bij het gezicht staat buiten het hoofd met een korte, dunne lijn naar zijn deel, in de kleur van het woord.
8. **Prenten alleen waar het moet.** 14 prenten, waarvan 9 nieuw en 5 gedeeld met andere lessen: de vijf lichaamsdelen voor de knoppen en het spel "Wijs aan!" (ogen,
   oor, neus, mond, hand, als de "foto's van lichaamsdelen" uit het didactisch materiaal), de dingen uit de vragen van het
   lesplan (belletje, appel, washandje, vuile handen) en vier kinderen die iets doen (buigen, strekken, draaien, ademen). De
   bloem komt uit LP0074, het belletje, het oor en de neus uit LP0014b, de appel uit LP0017. Geen pop: de pop hoort bij het echte wassen in stap 1, 2 en 4.
9. **De bloem ruikt niet "lekker".** De doeloriëntatie spreekt van "aan een bloem ruiken". De prent `bloem` (LP0074) is een
   tulp, en tulpen ruiken nauwelijks; de les zegt daarom alleen "We ruiken eens aan de bloem. Mmm!" en beweert niets over de
   geur.
10. **Afleiders.** Elke afleider is een lichaamsdeel met een andere, duidelijke functie, en de terugkoppeling noemt die
    functie ("Met je neus ruik je. Het belletje hoor je met je oren."). Bij de bewegingen is de afleider een andere beweging
    waarvan op de prent duidelijk te zien is dat het kind ze niet doet (rechte benen, armen die naar beneden hangen).
    Bij een fout antwoord zegt de les "Kijk nog eens." als het antwoord op de prent te zien is (b5, b6), en "Denk nog
    eens." als je het antwoord niet door te kijken vindt (d1 tot d5, b7). De juiste knop staat eerst in d2, d4 en b6, en tweede in d1, d3, d5, b5 en b7; de vraag
    noemt de opties in dezelfde volgorde als de knoppen.
11. **Klasmomenten** alleen bij de acht keuzes, zoals in de andere kleuterlessen. Bij de lichaamsdelen antwoordt de klas door
    het lichaamsdeel bij zichzelf aan te wijzen ("Laat de kinderen antwoorden door te wijzen", stap 3), bij de bewegingen door
    het kind op de prent na te doen. De andere opdrachten (wijs je hoofd aan, doe je ogen dicht, leg je hand op je rug) staan
    in de voorgelezen uitleg, zoals stap 2 vraagt.
12. **Eén plek voor de hand per stap.** De hand wijst één keer, naar het element waar de uitleg mee begint (de wang in k4, de
    tanden in k5, het linkeroog in k7, het linkeroor in k8, de linkerschouder in b2, de pink in b3, de hand in d6). In w4
    wijst ze niet: daar staat niets nieuws op het bord.
13. **Eén kleur, één betekenis.** Wit krijt voor de tekening, roze voor de wangen, de lippen en de tong, geel voor het haar,
    de schouders, de knieën en de vingers die de uitleg aanwijst, en voor de woorden van de functies en bewegingen. Blauw
    alleen voor "ademen" (w3).
14. **Lengte en vorm.** 26 stappen (9, 6, 7 en 4), zoals LP0074 en LP0087; vier fases (kijk, doe, doe, kijk). Alle acht
    keuzes staan in de twee doe-fases, zodat ze meetellen in de resultaten van de hoekstand. In de doe-fase "Van je hoofd
    tot je tenen" zijn b1 tot b4 stappen zonder keuze: ze tonen het lichaam en de eerste beweging voor de keuzes volgen.

## Voor de nakijker

- Lees elke uitleg hardop naast het bord. Let vooral op k5 ("Kijk, in de mond zitten de tanden": de witte strook bovenaan in
  de mond), k8 (de oren zijn halve cirkels aan de rand van het hoofd), b1 ("Kijk: de armen, de benen en de voeten"; de
  tenen zijn drie kleine cirkels vooraan elke voet, de rug staat bewust niet op de tekening), b3 (de kleinste vinger links is de pink, de dikke schuine streep rechts de
  duim) en d6 (de pijlen van de appel naar de hand en de mond).
- Nagekeken met de bordkijker (`tools/basis/bordlessen/toon.mjs`, 0 waarschuwingen): de woorden bij het gezicht botsen
  niet met de oren of de wangen, en "pink", "knie", "vingers", "duim", "voeten" en "tenen" staan vrij. De lijn van "neus"
  loopt vlak boven het linkeroor en onder het linkeroog door naar de neus; bekijk of dat duidelijk genoeg is.
- WT.184 is een doel om te engageren ("Ik toon overal mijn kennis"). Is het eerlijk genoeg om het te claimen met
  "hetzelfde lichaamsdeel op het krijtschema, op een prent en bij jezelf" (d1 tot d5, w1)? Zo niet, dan valt het uit het
  manifest en uit die zes stappen, en blijft het bij de badkamerhoek, de liedjes en de spelletjes van het lesplan.
- Keuze 3: is "Als ik slaap, doe ik mijn ogen dicht" een goede vertaling van het ik-doel "mijn ogen dienen om ... te
  slapen"?
- b7: "Je buik wordt bol, en gaat weer terug" komt uit stap 2 (zonder "als een ballon"). De les zegt niet waar de lucht
  naartoe gaat (het lesplan wil geen longen).
- De alt-tekst van `arm-strekken` en `hoofd-draaien` op het bord is "een kind beweegt", zodat het bord zonder prent het
  antwoord niet verraadt (zie de beeldenlijst). Werkt dat als woord op het bord?
- "Een belletje" kan in Vlaanderen ook een telefoontje zijn. Met de prent en "Tingeling! Het belletje rinkelt." lijkt het
  duidelijk; het lesplan gebruikt het woord zelf.
- Bij de opties staat telkens het meervoud waar het lichaamsdeel dubbel is ("Met je oren", "Met je ogen"), op de knop van de
  oren staat één oor (zie de beeldenlijst).
- Geen intieme lichaamsdelen: het lesplan noemt er geen, en de les ook niet. Alle kinderen op de prenten zijn gekleed.

## Na de nakijkronde (17 december 2026)

De punten van de nakijker, beslist door de hoofdsessie, zijn allemaal verwerkt. Wat veranderde en waarom:

- **b6:** de afleider "De knieën buigen" was op `hoofd-draaien` niet te zien (de prent toont het kind vanaf het middel). De
  vraag is nu "Draait het kind het hoofd, of strekt het de armen?", met de afleider "De armen strekken" (`arm-strekken`) en bij
  fout "Kijk nog eens. De armen van dit kind hangen naar beneden. Het draait het hoofd opzij." De beschrijving van
  `hoofd-draaien` zegt nu dat de armen zichtbaar naar beneden hangen.
- **Woorden op het bord:** "voeten" liep onder het bord uit en "duim" stond tegen de rechterrand, onder de palm. Het kind
  staat nu iets links, "voeten" naast de rechtervoet, de hand met haar woorden schoof naar links, en "duim" staat bij de top
  van de duim.
- **Het gezicht:** groter (straal 160), en elk woord staat buiten het hoofd met een korte, dunne lijn naar zijn deel, in de
  kleur van het woord: "hoofd", "neus", "oor", "wang" en "tong" links, "oog", "lip" en "tand" rechts, "haar" erboven.
  Bekeken in de beelden van de bordkijker: niets botst, elke lijn eindigt op het juiste deel.
- **De tenen:** drie kleine cirkels vooraan elke voet, met het woord "tenen", en in b1 "Aan de voeten zitten de tenen."
- **d4:** "Hiermee kunnen we ons wassen." in plaats van "Daarmee hebben we ons gewassen": de klas waste zich niet echt.
- **w2:** de samenvatting houdt de functies breed: "Met mijn neus ruik ik en adem ik. Met mijn mond eet ik, drink ik en praat
  ik.", met op het bord "ruiken, ademen" en "eten, drinken, praten".
- **Proeven met de tong,** zoals de zusterles LP0014b: k6 "Met mijn mond eet ik, drink ik en praat ik. Met mijn tanden bijt
  ik. En met mijn tong proef ik. De tong zit in de mond."; d6 "Met je mond kan je ook drinken en praten. En met je tong proef
  je." Nergens nog "met mijn mond proef ik".
- **k4:** "Vooraan op het hoofd zit het gezicht." zegt één keer wat het gezicht is.
- **Kinderen die iets niet kunnen of niet hebben:** k3 "Voel eens bovenop je hoofd." (in plaats van "wijs je haar aan"); b4
  "Doe mee zoals het voor jou lukt."; w4 "Vertel het maar, of wijs ze aan."
- **"Denk nog eens."** bij een fout antwoord waar je het antwoord niet door te kijken vindt: d1, d4, d5 en b7, zoals
  gevraagd, en om dezelfde reden ook d2 en d3 (dat je met je ogen naar de bloem kijkt of met je mond eet, zie je niet op de
  bloem). "Kijk nog eens." blijft bij b5 en b6, waar het antwoord op de prent te zien is.
- **b4:** "En nu strek je de benen weer: ze worden recht." legt strekken uit voor b5 ernaar vraagt.
- **b7:** "Leg jij ook je handen op je buik, of op je borst." (het lesplan zegt buik of borst) en "Je buik wordt bol, en gaat
  weer terug." zonder "als een ballon".
- **b1:** "Aan de achterkant zit de rug" in plaats van "Achteraan zit de rug".
- **b3:** "Ik teken een hand." (ze is niet groot).
- **Gedeelde prenten:** `belletje`, `oor` en `neus` uit LP0014b en `appel` uit LP0017 (nog te maken), met dezelfde
  beschrijving; de alt-teksten en de uitleg passen erbij. Nu 14 prenten: 9 nieuw, 5 hergebruikt. De les houdt een eigen
  `ogen` (twee ogen) naast `oog` uit LP0014b (één oog), omdat de knop "Met je ogen" zegt.
