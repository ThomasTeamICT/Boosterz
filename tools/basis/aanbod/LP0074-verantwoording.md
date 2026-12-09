# Verantwoording: bordles LP0074 'Plant of dier? En wat heeft een plant nodig?'

Lesplan: `public/basis/go/lesplannen/LP0074.json` (Planten classificeren, 2,5-4 jaar, sha256 `fd81f511…cbcad0`).
Manifest: `public/basis/aanbod/LP0074.json`. Bordles: `public/basis/aanbod/LP0074/plant-of-dier.json` (26 stappen in vier
fases). Prenten: `tools/basis/aanbod/LP0074-beelden.md`. Geschreven op 9 december 2026, zonder de eigenaar (niet bereikbaar):
de keuzes hieronder zijn eigen beslissingen, op dezelfde manier als het eerste pakket bij LP0065.

## Leerplandoelen (deel 2) en dekking

| Doel | Tekst in het lesplan | Gedekt in de bordles |
|---|---|---|
| WT.028 [gebruiken] | Onderscheiden dieren en planten. | k1, k3, k7, d1 tot d7, w1, w2 |
| WT.039 [begrijpen] | Herkennen het organisme plant. MIA: planten zijn levende wezens. | k2, k4 tot k6, d2, d6, w1, w3, w4 |
| WT.057 [begrijpen] | Herkennen wat planten nodig hebben om te groeien. MIA: planten hebben water en licht nodig om te groeien. | k8 tot k10, p1 tot p4, w5 |

Alle drie de doelen zijn gedekt door dit ene onderdeel; de test `aanbodBestanden.test.ts` bevestigt dat elke doelcode van
het onderdeel in een stap staat en omgekeerd.

**Wat de bordles eerlijk niet doet, en het lesplan dus zelf houdt.** Het lesplan vraagt bij WT.057 om echt water te geven,
een echte plant bij het licht te zetten en verschillen waar te nemen tussen een plant die goed en een die minder goed groeit.
Dat kan alleen met echte planten, over enkele dagen. De bordles dekt WT.057 alleen voor wat het lesplan zelf ook met prenten
toelaat ("of door prenten te koppelen", deel 2): een prent van wat de plant mist koppelen aan het plantje. Ze vervangt de
proef met de klasplant niet. Hetzelfde voor WT.028 en WT.039: het voelen, ruiken en sorteren van echte planten (stap 1, 4
en 6) blijft in de klas. Daarom steunt het onderdeel stap 2, 3 en 5, en niet stap 1, 4 of 6.

## Welke stap van het lesplan elke fase steunt

| Fase van de bordles | Stappen | Steunt in het lesplan | Wat er letterlijk uit het lesplan komt |
|---|---|---|---|
| Kijk en luister | k1 tot k10 | stap 2 Voorkeursinstructie | het konijn (dier) en de plant in een pot; "kan niet weglopen", "blijft altijd op dezelfde plek staan", "een dier kan wel zelf bewegen"; de gieter en de tafellamp bij de plant; het hardop denken uit deel 1 ("Ik zie blaadjes. Dit groeit uit de aarde. Ik denk dat dit een plant is."); planten en dieren als levende wezens (stap 5, MIA) |
| | k5, k6, k7 | deel 1, Didactiek en Misconcept | "Een boom is geen plant" (k5: een boom is ook een plant, met een stam); "Een plant is iets dat groen is" (k6: de bloem is rood en toch een plant; k7: de kikker is groen en toch een dier); "vermijd dat leerlingen planten enkel herkennen op kleur" |
| Samen doen | d1 tot d7 | stap 3 Terugkoppelen | twee hoepels, "een groene voor de planten en een gele voor de dieren"; "Is dat een dier of is het een plant? In welke hoepel ga je die leggen?"; de kijkvragen uit deel 1 ("Groeit dit?", "Hoort dit bij dieren of bij planten?") |
| Wat heeft de plant nodig? | p1 tot p4 | stap 2 (basisbehoefte water en licht) en Trainen | 'De tuinman heeft hulp nodig' ("Deze plant krijgt geen water. Deze plant staat helemaal in het donker."); 'Voed de Plant (Het groeispel)' ("het plantje hangt een beetje slap", kaartjes waterdruppel, zonnetje en steen); p4 is de vergelijking uit deel 1 ("een plant die water en licht krijgt naast een plant die geen water of weinig licht krijgt") |
| Wat weten we nu? | w1 tot w5 | stap 5 Kleine lesafsluiting | "Sta stil als een plant... en beweeg je vingers eens als een dier dat rondloopt!"; "planten en dieren zijn levende wezens, een plant heeft water en licht nodig om te groeien"; de duim omhoog; de woord-beeldkaartjes plant, dier, zon en waterdruppel uit de vastlegging |

De titels van 'Trainen' in het manifest staan er letterlijk zoals in deel 5 (de controle eist dat).

## Keuzes

1. **De begrippen van het lesplan, steeds dezelfde woorden.** Dier, plant, water, licht, groeien, leven, levende wezens;
   de vaste zinnen uit deel 1 ("Dit is een plant", "Een plant groeit", "Een plant heeft water nodig", "Een plant heeft licht
   nodig"). De kenmerken die de kinderen leren gebruiken zijn die van stap 2: een plant kan niet weglopen; een dier kan zelf
   bewegen. Het lesplan zegt ook "blijft altijd op dezelfde plek staan"; dat laat de bordles weg, want in p3 zet de klas
   het plantje zelf uit de doos in het licht (nakijkronde van 9 december 2026). De regel is overal dezelfde zin: "een plant
   kan niet weglopen" (k2, k3, k5, k6, d2, d6, w1). Geen nieuwe kenmerken (zoals poten en kop bij LP0065), om niet twee
   regels door elkaar te geven.
2. **Niet te algemeen.** "Dit is de stam. Hij is dik en bruin." met de hand op de stam van de getoonde boom (k5), "ik zie
   blaadjes" en "de blaadjes zijn groen" bij de getoonde plant, nooit
   "een plant heeft bloemen" of "een plant is groen". "Dit groeit uit de aarde" gaat altijd over de getoonde plant; als
   regel gebruikt de les alleen "een plant kan niet weglopen", wat voor elke plant klopt.
3. **Licht, geen warmte.** Stap 2 van het lesplan zegt dat de plant "warmte opvangt in het licht van de zon of de lamp" en
   "haar kracht uit de aarde haalt". De bordles volgt het MIA en het ik-doel ("planten hebben water en licht nodig om te
   groeien") en zegt niets over warmte of kracht uit de aarde: dat is vakinhoudelijk onnauwkeurig en hoort niet bij het doel.
4. **Water én licht, nooit alleen water.** Tegen het misconcept "Planten groeien omdat je ze water geeft" komen water en licht
   altijd samen terug (k10, p4, w5).
5. **Geen herstel op één stap.** Na het water geven zegt de les niet dat het plantje meteen weer rechtop staat; p4 vergelijkt
   twee plantjes naast elkaar, zoals het lesplan voorstelt, in de tegenwoordige tijd.
6. **De hoepels van het lesplan.** Op het bord een gele hoepel (dieren) links en een groene hoepel (planten) rechts, zoals in
   stap 3. Op de keuzeknoppen staan de prenten `dierenhok` en `plantentuin` van LP0065, zodat de knoppen "Een dier" en "Een
   plant" in elk pakket dezelfde zijn. Een nakijker kan vinden dat de hoepels zelf (geel en groen) beter zijn als knopbeeld;
   dan zijn er twee nieuwe prenten nodig.
7. **Afleider een steen.** Bij "Wat heeft het plantje nodig?" zijn er telkens twee opties: wat ontbreekt (water, of licht) en
   een steen, zoals het kaartje 'steen' in 'Voed de Plant'. Bewust niet water en licht samen als opties, want het plantje
   heeft beide nodig en dan is de afleider niet ondubbelzinnig fout.
8. **Voorbeelden.** Konijn (stap 2 van het lesplan), de plant in een pot (stap 2; de bonenplant van LP0065), boom, rode bloem,
   gras (de variatie uit deel 1: "een bloem, gras, een kamerplant, een tak met bladeren"), kikker als groen dier. Gras, kikker
   en bloem komen in 'Samen doen' in die volgorde: eerst een makkelijke plant, dan een groen dier, dan een plant die niet
   groen bloeit, zodat kleur nooit de regel wordt.
9. **Geen speelgoedplant.** Deel 1 stelt voor een speelgoedboom naast een echte plant te leggen. Op een prent zie je dat
   verschil niet; dat blijft voor het echte materiaal in stap 1 en 3.
10. **Klasmomenten** alleen bij de keuzes (zoals LP0065): de bordles toont bij een klasmoment zonder keuze een lege
   oplossing. De opdrachten van stap 5 (stilstaan, vingers bewegen, duim omhoog) staan daarom in de uitleg, die voorgelezen
   wordt.
11. **Lengte en vorm.** 26 stappen, zoals 'Dier of plant?' (25); vier fases (kijk, doe, doe, kijk). Alle keuzes in de
   doe-fases, zodat ze meetellen in de resultaten van de hoekstand.

## Voor de nakijker

- Lees elke uitleg hardop naast het bord: elk "kijk" of "dit" moet slaan op wat er op dat moment staat (bv. k2 "Ik zie
  blaadjes" bij de bonenplant, k3 "kijk naar de pijl" bij de oranje pijl onder het konijn, k4 de groene pijl naast de
  plant (verdwijnt in k5), k5 de hand op de stam, w3 en w4 de hand op het konijn en op de plant, p4 "het plantje in de donkere doos"
  links en "het andere plantje" rechts).
- Kijk na of elke uitspraak over planten klopt én bij het lesplan past, vooral k5 (boom), k6 ("niet alles van een plant is
  groen"), k10 ("zonder water of zonder licht groeit een plant niet goed": het lesplan zegt "zonder voldoende water of licht")
  en de keuze 3 hierboven (warmte weggelaten).
- Kijk na of de doelcodes per stap eerlijk zijn: WT.039 alleen waar een plant herkend of als levend benoemd wordt, WT.057
  alleen bij water en licht, WT.028 bij het onderscheid.
- Kijk de claim op 'Trainen' na: de fase 'Wat heeft de plant nodig?' doet op het bord wat 'De tuinman heeft hulp nodig' en
  'Voed de Plant' met kaartjes doen; ze vervangt niet het spel met de echte plant of knuffel.
- Het voornaamwoord: "de plant ... ze", "het plantje ... het", "de boom, de kikker ... hij". Kijk na of dat overal zo is.
- Een hint voor de leerkracht dat de proef met echte planten blijft (punt 9 van de nakijker) staat niet in de les: het
  formaat heeft geen veld dat alleen de leerkracht ziet (`bewijs` in het manifest is "zo zie je dat het lukt"). Dat staat
  hierboven onder "Wat de bordles eerlijk niet doet".
