# Bordles "Cijferend optellen: onthouden": verantwoording

Les: `public/basis/bordlessen/cijferend-optellen.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 9 december 2026 door de inhoudschrijver, zonder de eigenaar (die was niet bereikbaar); dezelfde dag herwerkt na
de nakijker (negen punten, zie onderaan). Wat zelf beslist is, staat onder "Keuzes". Het kladwerk (generator, rekencontrole,
bordtekeningen) stond in de kladmap van de sessie en zit niet in de repo: de JSON is de bron.

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`. Beide doelen hebben
geen onderdelen of uitbreiding op de doelzin.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93207 | 2.2.25 | De leerlingen kennen procedures om te cijferen voor optellen en aftrekken op basis van inzicht in de tientalligheid en het plaatswaardesysteem van ons talstelsel [I]. | De procedure voor **optellen**, opgebouwd vanuit inzicht: de blokjesfase (plaat, staaf, blokje in een tabel H T E) toont waarom 10 eenheden 1 tiental zijn en 10 tientallen 1 honderdtal; de stappen onder elkaar verwijzen daar telkens naar (k3, k4, k7). | **Aftrekken** (ook het inwisselen bij aftrekken): niet behandeld, daar is een aparte les voor nodig. |
| 93209 | 2.2.27 | De leerlingen kunnen cijferalgoritmes voor optellen en aftrekken gebruiken voor natuurlijke getallen tot en met 10 000. | Het algoritme voor **optellen** met onthouden, met drie en vier cijfers, tot vlak onder 10 000 (grootste uitkomst 8 241), ook wanneer de uitkomst een duizendtal bijkrijgt (678 + 457 = 1 135). | **Aftrekken.** Ook sommen met drie termen en een uitkomst van precies 10 000 komen niet voor. |

Schatten en controleren met de schatting komen in de les voor (k1, k6, d1, d4, d5, d9, t1), maar de les claimt daarmee geen
apart doel (2.2.26 en 2.2.28 gaan over de notatie ≈ en afrondingsregels; de les gebruikt het teken ≈ niet).

### Doelcodes per stap: niet in de JSON

Het formaat laat in `doelen` alleen codes van leerplandoelen van het GO! toe (`^[A-Z]{1,4}\.\d{3}[a-z]?$`, bv. `WT.028`, zie
`src/lib/bordles/formaat.ts`). De codes 2.2.25 en 2.2.27 geven daar een fout. Daarom staat `doelen` nergens in de les; de
koppeling staat hieronder. Wie later de controle uitbreidt naar codes van minimumdoelen, kan ze zo overnemen.

| Stappen | Doel |
|---|---|
| b1 tot b7 (blokjes), k3, k4, k7, f2 | 2.2.25 (inzicht: inwisselen, plaatswaarde) |
| instap, k1 tot k6, d1 tot d9, f1, f3, a1 tot a4, t1 | 2.2.27 (het algoritme gebruiken) |

## Opbouw (32 stappen)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 256 + 178 = 434 (onthouden bij E en T). Juist meteen: knop "Meteen naar Alleen". Geen hints (zo werkt de speler bij de instap). Geen schatting. |
| Kijk mee: blokjes (`kijk`) | `blokjes` | 7 | 347 + 285 met platen, staven en blokjes in een tabel H T E: eenheden samenleggen (12), in één kolom passen hoogstens 9, dus 10 blokjes ruilen voor 1 staaf; tientallen (13), 10 staven ruilen voor 1 plaat; honderdtallen (6). Waaromvraag (keuze) met klasmoment. |
| Kijk mee: onder elkaar (`kijk`) | `kijk` | 7 | Dezelfde som met cijfers: schatten (350 + 290 = 640), onder elkaar, E, T, H met hardop denken, controle met de schatting, waaromvraag over de kleine 1. |
| Doe mee (`doe`) | `doe` | 9 | 468 + 57 = 525: de leerkracht schrijft op en doet de eenheden, de leerling doet T en H. Daarna 2 736 + 1 582 = 4 318: de leerling schat (4 300), de leerkracht doet de eenheden (niets te onthouden), de leerling doet T, H en D. |
| Zoek de fout (`fout`) | `fout` | 3 | Mila: 405 + 238 = 633 (onthouden vergeten). Keuze met vier opties, klasmoment, daarna zelf verbeteren (643). |
| Alleen (`alleen`) | `alleen` | 5 | 4 785 + 3 456 = 8 241, 237 + 456 = 693, 678 + 457 = 1 135, 3 508 + 96 = 3 604, elk met de zekerheidsvraag; daarna de terugblik t1 (stap zonder vraag). |

Afbouwen: in Doe mee doet de leerkracht eerst opschrijven en eenheden en de leerling twee kolommen; bij de tweede som doet de
leerling ook de schatting en drie kolommen. Het onthouden cijfer van een kolom die de leerling net deed, schrijft de leerkracht
in de volgende stap op (d4, d8, d9), zodat de leerling ziet wat hij moest onthouden.

Terugblik (t1): vijf regels op het bord: schat eerst; begin rechts, bij de eenheden; onder elke kolom één cijfer; 10 of meer:
schrijf het laatste cijfer en onthoud 1 klein boven de volgende kolom; controleer met je schatting.

## Variatie tussen de voorbeelden

| Som | Uitkomst | Onthouden bij | Bijzonder |
|---|---|---|---|
| 256 + 178 (instap) | 434 | E, T | |
| 347 + 285 (kijk, blokjes en cijfers) | 632 | E, T | |
| 468 + 57 (doe) | 525 | E, T | ongelijke lengte |
| 2 736 + 1 582 (doe) | 4 318 | T, H | vier cijfers, bij de eenheden niets te onthouden |
| 405 + 238 (fout) | 643 (Mila: 633) | E | nul in een getal |
| 4 785 + 3 456 (alleen) | 8 241 | E, T, H | vier cijfers, dicht bij 10 000, drie keer onthouden |
| 237 + 456 (alleen) | 693 | alleen E | de uitleg van a3 zegt daarna: je onthoudt niet in elke kolom |
| 678 + 457 (alleen) | 1 135 | E, T, H | de uitkomst krijgt een duizendtal bij |
| 3 508 + 96 (alleen) | 3 604 | E, T | ongelijke lengte, nul, een kolom komt op precies 10 |

## Rekencontrole

Een script rekende elke som kolom per kolom na (met het onthouden cijfer), las de getallen, de uitkomstcijfers en de kleine
onthouden cijfers per kolom van het bord (via de element-id's) en vergeleek ze, vergeleek elke antwoordsleutel, en rekende elke
gekende fout na volgens de fout die haar uitleg noemt (bv. 7 131 = 4 785 + 3 456 zonder onthouden; 135 = 1 135 zonder het
duizendtal; 1 035 = de 1 boven de honderdtallen vergeten, 6 + 4 = 10; 4 468 = 3 508 + 960, de 96 een plaats te ver naar
links). Het controleerde ook dat in Alleen elke som vier vraagtekens en de koppen D H T E heeft, met een lege kolom D bij een
uitkomst van drie cijfers; de aantallen blokjes, staven en platen in de blokjesfase; de getallen in hints en uitleg; en de
schattingen, afgerond zoals op school (vanaf 5 naar boven: 347 ≈ 350, 285 ≈ 290, 468 ≈ 470, 57 ≈ 60, 2 736 ≈ 2 700,
1 582 ≈ 1 600). Slotregel:

> Alle sommen, bordcijfers, onthouden cijfers en antwoordsleutels kloppen (0 fouten).

De controle van de app (`valideerBordles` uit `src/lib/bordles/formaat.ts`, via een tijdelijke test die daarna weer verwijderd
is): 0 fouten. Alle 32 bordstanden zijn opnieuw getekend en nagekeken (geen overlap, kolommen recht, terugblik binnen het bord).

## Het bord

- Elk cijfer is een eigen tekstelement, midden uitgelijnd op een vaste kolom (D 250, H 310, T 370, E 430; 60 eenheden uit
  elkaar), want het krijtlettertype heeft geen cijfers van vaste breedte. Koppen in blauw (grootte 28), onthouden cijfers klein
  in oranje boven de kolom (grootte 30), getallen grootte 46, uitkomst groen, plusteken links, streep eronder. Op 390 pixels
  breed is een cijfer zo ongeveer 27 pixels hoog.
- Kleur per begrip: oranje is altijd "wat je onthoudt of kreeg bij het inwisselen" (ook de staaf en de plaat die erbij komen in
  de blokjesfase), groen is de uitkomst, roze is de schatting en het kader rond wat je ruilt.
- Twee of meer sommen in één fase: het eerste element van de nieuwe som `vervangt` alle elementen van de vorige, zodat het bord
  leeg begint (d5, a2, a3, a4, t1). In de blokjesfase verdwijnen zo ook de 10 geruilde blokjes (b4) en staven (b6).
- Een uitkomstcijfer dat de leerling zoekt, staat als `?` met `verborgenTot` en verschijnt na het oplossen. Onthouden cijfers
  worden nooit verborgen getekend: de hand zou naar die plek gaan en zo verraden waar iets te onthouden valt. Ze komen in de
  volgende stap. Om dezelfde reden staan er in Alleen geen onthouden cijfers op het bord.
- In Alleen staan bij elke som de koppen D H T E en vier vraagtekens, ook als de uitkomst maar drie cijfers heeft (de kolom D
  wordt dan een spatie). Zo verraadt het bord niet hoe lang de uitkomst is, wat bij 678 + 457 = 1 135 anders het duizendtal zou
  verklappen. Het plusteken staat links van het langste getal.
- De controle met de schatting staat als vraag op het bord ("Klopt het met de schatting?") en wordt het antwoord zodra de
  kolom opgelost is (d4, d9).

## Keuzes (zelf beslist)

1. **Twee Kijk-mee-fases.** Eerst blokjes, dan cijfers, met dezelfde som 347 + 285. Elke fase begint met een leeg bord. Zo is
   de stap van concreet naar abstract één som in twee vormen.
2. **Blokjes getekend als plaat (vierkant), staaf (streep) en blokje (klein vierkantje)**, zoals MAB-materiaal; het woord MAB
   staat niet in de les.
3. **Schatten**: beide getallen worden op dezelfde manier afgerond (op tientallen bij de drie- en tweecijferige getallen, op
   honderdtallen bij de viercijferige).
4. **Wat de leerling intypt in Doe mee is het cijfer onder de streep** van één kolom, niet de kolomsom; zo vraagt elke stap één
   ding. Het onthouden cijfer schrijft de leerkracht daarna op. Typt een kind het onthouden cijfer in, dan zegt de gerichte
   uitleg dat ook (d3 "1", d8 "1"; bij d7 is het juiste cijfer zelf 1).
5. **Een punt in het antwoord.** (Achterhaald sinds 17 december 2026: de speler leest "8.241" nu als 8 241 wanneer het
   antwoord een geheel getal vanaf 1 000 is, en de vier gekende fouten met een punt zijn uit de les gehaald.) Oorspronkelijk:
   kinderen schrijven duizendtallen soms met een punt (8.241). De speler las dat als 8,241;
   daarom is het getal met punt een gekende fout met de uitleg om het zonder punt te typen. Een spatie mag wel: "8 241" telt als
   juist.
6. **Eén foutvoorbeeld** (onthouden vergeten). De twee andere typische fouten (het hele getal onder de streep schrijven,
   cijfers niet onder de juiste plaats) zitten als gekende fouten met gerichte uitleg in de invulstappen (d3, d4, d7, d8, f3,
   a2, a4) en als afleider in de keuze van f2.
7. **Klasmomenten** bij b7, d3, d7, d8 en f2 (overleggen, wisbordje, duim), alleen bij stappen met een vraag.
8. **"Je onthoudt niet in elke kolom"** staat in de uitleg van a3, de stap na 237 + 456. Het formaat heeft geen tekst na een
   juist antwoord (alleen "Juist!"), en een extra stap of vraag wilde ik niet.
9. **Hints**: de eerste hint is telkens één vraag ("hoeveel is 8 + 6?"), de tweede één stap. De speler toont na 1 en 2 foute
   pogingen hint 1 en 2; hint 3 (de rest van de som) komt alleen via de knop.
10. **Bestandsplaats.** De les staat los van het aanbod per lesplan (`public/basis/aanbod/`), want voor wiskunde in het lager is
    er geen lesplan van het GO! in de app. De test `aanbodBordlessen.test.ts` leest deze map dus niet; wie de les in de app
    hangt, moet zorgen dat ze door `valideerBordles` gaat (zie `docs/basisonderwijs/DEMOS.md`, demo 2).

## Verwerkt na de nakijker (9 december 2026)

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | Klasmoment d7 had twee lezingen | Nu: "Steek je duim op als er na de tientallen een honderdtal te onthouden is." (3 + 8 = 11: ja). |
| 2 | Gekende fout "1" in d3 | Uitleg noemt beide lezingen (het onthouden cijfer, of het laatste cijfer van 11). d8 kreeg ook "1" erbij; d8 "2" en d9 "3" zeggen nu wat het kind optelde. |
| 3 | Schatting 350 + 300 | Nu 350 + 290 = 640, ook in k6 ("632 ligt dicht bij 640"). |
| 4 | b3 legde het ruilen niet uit | "In één kolom passen hoogstens 9 blokjes. 12 is te veel. ..." |
| 5 | "vak" naast "kolom" | Overal "kolom" (b7, k3, d6). |
| 6 | Hints | a4 (3 508 + 96) begint bij de eenheden; a1 en f3: één ding per hint. |
| 7 | Bereik en variatie | 1 649 + 2 875 vervangen door 4 785 + 3 456 = 8 241; 678 + 457 = 1 135 toegevoegd; "je onthoudt niet in elke kolom" in a3. |
| 8 | Zinnen | d1 herschreven, schatting in een eigen zin; d4 begint met "Nu de honderdtallen."; a2 zonder tweede vraag. |
| 9 | Terugblik | Stap t1 met vijf regels op het bord. |

## Wat een nakijker zeker moet nakijken

- De taal voor 8- tot 10-jarigen, vooral de langere uitleg in b1, b3, k3 en k4.
- Of de lege kolom D (koppen D H T E en vier vraagtekens) bij 237 + 456 in Alleen een kind niet in de war brengt.
- De uitleg van t1 eindigt met een vraag zonder invulveld ("Kan je ze zeggen zonder te kijken?"): bedoeld als denkvraag.
- Op een echt toestel: de blokjesfase tekent in b1 37 elementen; op snelheid "normaal" duurt dat ongeveer 15 seconden (een tik
  op het bord maakt de tekening meteen af).
