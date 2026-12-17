# Bordles "Gelijknamige breuken optellen en aftrekken": verantwoording

Les: `public/basis/bordlessen/gelijknamige-breuken.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver als les 7 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-4). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/gelijknamige-breuken.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON.

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93205 | 2.2.23 | De leerlingen kennen een schematische voorstelling voor de oplossingsstrategie van optellen/aftrekken met breuken [I]. | De **strook** als voorstelling: een reep in 8 gelijke stukken (2 stukken en nog 3: 5 van de 8), een strook in 10 en in 15 stukken om af te trekken (doorstrepen wat je wegneemt), twee stroken van 8 voor een som groter dan 1 geheel (11/8 is 1 geheel en 3/8), en een **taart** (een cirkel in 12 stukken) in a4. De terugblik zegt: "Twijfel je? Teken een strook." | Een cirkel met halven en vierden (de taart heeft twaalfden). Ongelijknamige breuken en de voorstelling daarvan (les 11, 6de leerjaar). |
| 93206 | 2.2.24 | De leerlingen kunnen bij breuken waarbij de noemer beperkt is tot en met 20: | Alleen het deel **"gelijknamige breuken optellen en aftrekken"** uit `extra.uitbreiding_op_doelzin`: optellen en aftrekken met dezelfde noemer, noemers 5, 7, 8, 9, 10, 11, 12, 15 en 20. | Het deel **"een breuk van een getal nemen"** (les 6, `breuk-van-een-getal`). Vereenvoudigen hoort niet bij deze les (zie keuzes). |

De uitbreiding op de doelzin van 93206 (letterlijk): "gelijknamige breuken optellen en aftrekken; een breuk van een getal
nemen." 93205 heeft geen uitbreiding.

Doelcodes per stap (in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| r1 tot r5, k1, k7, k8, d1, d6, d7, a4, t1 | 2.2.23 (de strook, de taart) |
| instap, k1 tot k9, d1 tot d7, f1 tot f3, a1 tot a4, t1 | 2.2.24 (gelijknamige breuken optellen en aftrekken) |

## Opbouw (29 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 4/11 + 5/11 = 9/11 (de teller). Geen hints: zo werkt de speler bij de instap. |
| Kijk mee: de reep (`kijk`) | `reep` | 5 | Een reep in 8 gelijke stukken. Ik eet 2 stukken (geel, blauwe haak "2"), daarna nog 3 (haak "3"). De leerling telt de gele stukken (5, wisbordje) en zegt in hoeveel stukken de reep verdeeld is (8, gekende fout 16 = 8 + 8): "5 van de 8 stukken". |
| Kijk mee: met breuken (`kijk`) | `kijk` | 9 | Dezelfde som met breuken: de reep wordt een strook en 2 achtste een breuk (k1), teller en noemer met labels en pijlen (k2), plus 3/8 (k3), eerst de noemers (geel omcirkeld, de noemer blijft 8, k4), dan de tellers (2 + 3 = 5, k5), lezen als "2 achtste + 3 achtste = 5 achtste" (k6). Dan 7/10 − 3/10 met een strook in 10: 3 gele stukken doorstrepen, 4 blijven over, 4/10 (k7, k8). Waaromvraag: waarom trek je de noemers niet af? (k9). |
| Doe mee (`doe`) | `doe` | 7 | 13/15 − 5/15: de leerkracht schrijft op en tekent de strook (13 geel, 5 doorgestreept), de leerling geeft de noemer (15) en de teller (8). Dan 5/8 + 6/8 zonder strook: de leerling geeft de noemer (8) en de teller (11); de leerkracht kleurt een volle strook van 8, de leerling zegt hoeveel stukken er in een tweede strook komen (3); de leerkracht toont: 1 geheel en nog 3 stukken. |
| Zoek de fout (`fout`) | `fout` | 3 | Jonas: 2/9 + 5/9, hij kwam 7/18 uit (ook de noemers opgeteld). Keuze met vier opties en klasmoment, daarna de juiste noemer (9). |
| Alleen (`alleen`) | `alleen` | 5 | 3/5 + 1/5 = 4/5, de noemer van 13/20 − 6/20 (20), 4/7 + ?/7 = 7/7 (3), 11/12 − 5/12 = 6/12 met een taart, elk met de zekerheidsvraag; daarna de terugblik t1. |

Afbouwen: bij de eerste som in Doe mee tekent de leerkracht de strook en doet ze het wegnemen; de leerling leest noemer en
teller af en rekent. Bij de tweede som is er geen strook meer: de leerling rekent noemer en teller zonder tekening, en de strook
komt pas daarna, om te tonen wat 11/8 is. Wat de leerling zoekt, staat telkens als `?` op het bord.

Terugblik (t1): op het bord 1. Kijk naar de noemers. Zijn ze gelijk? Dan blijft de noemer. 2. Tel de tellers op of trek ze af.
3. Twijfel je? Teken een strook. 4. Alle stukken samen zijn 1 geheel. Daaronder het voorbeeld 2/8 + 3/8 = 5/8 met breukstrepen.

## Variatie tussen de opgaven

| Opgave | Uitkomst | Wat de leerling geeft | Bijzonder |
|---|---|---|---|
| 4/11 + 5/11 (instap) | 9/11 | teller | |
| 2/8 + 3/8 (kijk, reep en breuken) | 5/8 | aantal stukken (5), noemer (8) | concreet: een reep; de noemer blijft |
| 7/10 − 3/10 (kijk) | 4/10 | (voorgedaan) | aftrekken met een strook; de uitkomst is niet vereenvoudigd |
| 13/15 − 5/15 (doe) | 8/15 | noemer, teller | strook in 15, doorstrepen |
| 5/8 + 6/8 (doe) | 11/8 | noemer, teller, stukken in de tweede strook (3) | **groter dan 1 geheel** (de enige keer): 1 geheel en 3/8 |
| 2/9 + 5/9 (fout) | 7/9 (Jonas: 7/18) | noemer | de noemers opgeteld |
| 3/5 + 1/5 (alleen) | 4/5 | teller | een gewone som; de teller is niet gelijk aan de noemer |
| 13/20 − 6/20 (alleen) | 7/20 | **noemer** | de grootste noemer (20) |
| 4/7 + ?/7 = 7/7 (alleen) | 3 | de ontbrekende teller | een ontbrekende term, samen **precies 1 geheel** |
| 11/12 − 5/12 (alleen) | 6/12 | teller | een verhaal en een taart (cirkel in 12 stukken) |

Een verschil van 0 komt niet voor (de opdracht liet het vrij). Alle noemers liggen tussen 5 en 20.

## Rekencontrole

De generator rekent elke opgave na met `Fraction` (de uitkomst a/n ± b/n moet gelijk zijn aan de niet-vereenvoudigde breuk
met dezelfde noemer, de noemer hoogstens 20, de uitkomst groter dan 0), vergelijkt elke antwoordsleutel met die berekening, en
rekent elke gekende fout na volgens de fout die haar uitleg noemt: de noemers optellen of aftrekken (`noemers_samen`: 16, 0,
30, 18, 10, 40), de tellers met de andere bewerking (`andere_bewerking`: 18, 2, 16; in d5 6 − 5 = 1), teller en noemer verwisseld (de teller
als noemer: 8, 11, 7, 7; de noemer als teller: 8 in d5 en 5 in a1), en de gekende fouten die het tellen of de context noemt (3 en 8 in r4,
16 en 5 in r5, 5 in d3, 19 en 11 in d6, 11 en 7 in a3, 12 − 5 = 7 in a4). Omdat de breuken op het bord losse tekstelementen
zijn die de rekencontrole van de app niet ziet, leest de generator elke som terug van het bord (teller, noemer, teken en
uitkomst via de element-id's) en rekent ze na, telt hij per strook de gekleurde en de doorgestreepte stukken (en de gele
stukken van de taart), en controleert hij de haken van de reep (2, 3 en 5) en dat elk punt in de veilige zone ligt. Slotregel:

> Nagerekend: 12 sommen met breuken, 13 antwoordsleutels, 27 gekende fouten, 12 sommen op het bord en 10 stroken;
> 270 bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven: public/basis/bordlessen/gelijknamige-breuken.json

De rekencontrole van de app (`rekenfouten`) vindt 37 rekenzinnen in de les (zoals 2/8 + 3/8 = 5/8 en 15 − 15 = 0) en geen
enkele foute. Er is dus geen `gelijknamige-breuken.bewust-fout.json`: het werk van Jonas staat alleen als breuken met een
breukstreep op het bord en als "Hij kwam 7/18 uit" in de tekst, nooit als foute rekenzin. `valideerBordles`: 0 fouten. Het
controlescript van het pakket: in orde, met één aandachtspunt (de instapvraag heeft geen hint: zo werkt de speler bij de
instap, net als in de andere lessen). De bordkijker (met `--streng`): 30 stappen, 47 beelden, 0 fouten, 0 waarschuwingen.

## Het bord

- **Breuken:** teller en noemer zijn elk een eigen tekstelement (grootte 40) boven en onder een korte lijn, de breukstreep
  (`br` in de generator; de teller 10 boven de streep, de noemer 38 eronder). Een som staat op één rij: breuk, teken, breuk,
  =, uitkomst (x 140, 220, 300, 380, 460). De uitkomst is groen en heeft altijd een streep voor twee cijfers, zodat de streep
  niet verraadt of de verborgen teller één of twee cijfers heeft (11/8). In lopende tekst staat 3/8 of "3 achtste".
- **De strook:** een witte rechthoek met n gelijke stukken (de breedte is altijd deelbaar door n). Een gekleurd stuk is een geel
  vakje met sterke vulling (`vulling: "sterk"`, 34 % dekkend). Een stuk dat je wegneemt, krijgt een dikke witte schuine lijn.
  Wit doorstrepen zoals in de aftrekles: het hoort bij de opgave.
- **Kleur per begrip** zoals in § 2: wit de opgave, blauw de haken met het aantal stukken (hulplijnen), de labels "teller" en
  "noemer" en de kop "1 reep", groen de uitkomst (ook de haak met 5 en "1 geheel", "nog 3 stukken"), geel waar je naar kijkt
  (de gekleurde stukken, de cirkels rond de noemers in k4), roze de streep door de foute noemer van Jonas.
- **De taart** (a4): een cirkel met 6 lijnen door het midden (12 stukken); de 11 stukken die er nog liggen, hebben een geel
  vakje met sterke vulling, het stuk dat al op is, blijft leeg. Zo verraadt de taart niet hoeveel er overblijft na Sam.
- Elke nieuwe opgave begint met een leeg bord (`Bord.leeg`: k7, d4, a2, a3, a4, t1).
- **Niets verklappen:** wat de leerling zoekt, staat als `?` met `verborgenTot` (r4, r5, d2 tot d5, f3, a1 tot a4). Een vorm
  kan niet verborgen worden; daarom tekent d6 de tweede strook leeg en kleurt d7 pas de 3 stukken, na de vraag. In r5 staat
  "5 van de ? stukken"; de kop boven de reep is "1 reep" en niet "8 gelijke stukken", anders stond het antwoord van r5 op het
  bord.

### Bouwstenen die niet in `bord.py` zitten

`bord.py` heeft een `breuk`, maar daarin zijn teller en noemer samen verborgen of samen zichtbaar, en hangt de breedte van de
streep af van de cijfers. Deze les verbergt soms alleen de noemer of alleen de teller, en soms een teller van de opgave (a3).
Daarom staan in de generator: `br` (breuk met elk deel apart verborgen en een vaste streepbreedte), `teken_op` en `som_rij`
(een som van breuken op één rij), `Strook` (teken, kleur, weg, haak) en `taart`. Wie een andere breukenles maakt, kan ze
overnemen naar `bord.py`.

## Keuzes (zelf beslist)

1. **Een reep chocolade** als concreet materiaal (de opdracht noemt reep of strook): een reep heeft echte gelijke stukken en is
   dezelfde vorm als de strook die daarna komt. Geen merk.
2. **Geel = de stukken waar het over gaat** (die je at, die er zijn), niet een tweede kleur voor het tweede deel van de som. Het
   onderscheid tussen 2 en 3 stukken maken de blauwe haken erboven. Zo blijft de kleur per begrip van § 2 kloppen.
3. **Eerst de noemer, dan de teller.** Elke stap vraagt één getal. In Doe mee vraagt de les telkens eerst de noemer (dat is het
   inzicht van de les) en dan de teller; in Alleen meestal de teller (met de noemer in het label, "?/5"), één keer alleen de
   noemer (a2) en één keer een ontbrekende teller (a3).
4. **Geen vereenvoudigen.** De opgaven en de labels ("?/12") zijn zo gekozen dat het niet-vereenvoudigde antwoord het verwachte
   antwoord is: 4/10, 6/12 en 7/7 blijven zo staan. Een kind dat 1/2 denkt bij 6/12, typt toch de teller 6 bij "?/12". De les
   zegt nergens dat je mag of moet vereenvoudigen; 8/8 en 7/7 heten "1 geheel", dat is geen vereenvoudiging maar de betekenis.
5. **Groter dan 1 geheel één keer** (5/8 + 6/8 = 11/8), in Doe mee en met twee stroken, zodat een kind het niet alleen moet
   ontdekken. "1 geheel en 3/8" staat er als woorden, niet als gemengd getal.
6. **Precies 1 geheel** komt in Alleen één keer voor (a3: 4/7 + 3/7 = 7/7), na "8 achtste is 1 geheel" in Doe mee (d7).
7. **Eén foutvoorbeeld:** de noemers optellen (Jonas, 7/18), de meest gekende fout. De twee andere typische fouten zitten als
   gekende fouten: de noemers aftrekken (noemer 0: d2, a2) en teller en noemer verwisselen (d2 "8", d4 "11", f3 "7", a2 "7",
   d5 "8"), en als afleiders in f2.
8. **De waaromvraag gaat over aftrekken** (k9: waarom trek je de noemers niet af?), omdat het bord op dat moment 7/10 − 3/10
   toont. Het modelantwoord noemt ook dat een noemer 0 niet kan. Het optellen van noemers komt terug in Zoek de fout.
9. **Klasmomenten** bij r4, d2, d6 en f2 (wisbordje, overleggen), alleen bij stappen met een vraag.
10. **Lezen als "2 achtste"** (enkelvoud na een telwoord), zoals in de opdracht ("drie vierde") en zoals in veel Vlaamse
    klassen. Zonder telwoord het meervoud ("het zijn allebei achtsten", "hoeveel zevenden"), of de zin omzeild ("de stukken
    blijven even groot").
11. **Een taart in a4**, omdat het doel ook een cirkel noemt; met twaalfden in plaats van halven of vierden, omdat 11/12 − 5/12
    een opgave is die echt verschilt van de rest.

## Na de nakijkronde (17 december 2026)

Geen rekenfout, geen foute sleutel of afleider. Negen punten, beslist door de hoofdsessie:

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | Gekende fouten verklapten het antwoord van de volgende vraag (d2 "8", d4 "11", r4 "8") | Die uitleg zegt nu welke soort fout het is, zonder waarde ("Dat is de teller: dat getal hoort boven de breukstreep. Hier vraag ik de noemer"). Ook alle andere gekende fouten en hint 1 en 2 nagelopen: r5 "16", d2 "0" en "30", d4 "16" (en hint 2), f3 hint 2, a1, a2 "0", "40" en "7", a3 "11", a4 "16" en "7" noemen de uitkomst of de waarde niet meer. Alleen de laatste hint geeft het antwoord. |
| 2 | Breuknamen zonder telwoord | "de stukken blijven negende/twintigste/achtsten" is "de stukken blijven even groot"; "Hoeveel zevenden" in a3. Na een telwoord blijft het enkelvoud. |
| 3 | a1: het antwoord 5 was gelijk aan de noemer 5 | a1 is nu 3/5 + 1/5 = 4/5 (gekende fouten 2: afgetrokken, 10: de noemers opgeteld, 5: de noemer getypt). "Precies 1 geheel" staat alleen nog in a3. |
| 4 | Overgang van reep naar strook | k1: "Bovenaan teken ik de reep als een strook: een lange rechthoek in 8 gelijke stukken." |
| 5 | a4 was dubbelzinnig | "Sam eet 5/12 van de hele taart op." |
| 6 | f2 droeg 2.2.23 zonder strook | Weggehaald; 2.2.23 staat nog in 13 stappen. |
| 7 | Stijl | d5 naJuist: "Elk stuk is één achtste."; k3 (vroeger k2): "Ik wil weten hoeveel dat samen is."; de oude k1 is gesplitst in k1 (de strook en 2 achtste als breuk) en k2 (teller en noemer met labels). Kijk mee heeft nu 9 stappen en de les 29; de andere stappen van Kijk mee schoven een nummer op. |
| 8 | a3, a2, de fout "10", r5 en d6 | Ongewijzigd, zoals beslist. |
| C | Sterke vulling | De gele stukken van de stroken en de taart hebben nu `vulling: "sterk"` in plaats van arcering: op de bordkijker lezen ze duidelijker, en de witte doorstreepjes vallen niet meer samen met gele strepen. |

## Wat een nakijker zeker moet nakijken

- **a3 (4/7 + ?/7 = 7/7):** een ontbrekende term is niet geoefend in Doe mee. Is dat voor Alleen een te grote stap, of mag het
  als een opgave die "echt verschilt"? Alternatief: 9/16 + 4/16 = 13/16.
- **a2 vraagt alleen de noemer** (20). Een kind dat de noemers optelt, valt daar op; maar de teller rekent het in deze opgave
  niet zelf (die verschijnt pas na het antwoord). Is dat goed, of liever de teller vragen met "?/20" in het label?
- **r5** vraagt in hoeveel stukken de reep verdeeld is, terwijl de stukken op het bord te tellen zijn. Dat is de bedoeling
  (de hint zegt "Tel alle stukken"), maar is de vraag niet te makkelijk? Het gaat om het inzicht dat het 8 blijft (gekende fout
  16).
- **De doorgestreepte stukken op een tablet** (k8, d1): de strook van 15 heeft smalle stukken (30 breed); zijn de witte
  strepen en de gele vakjes samen nog duidelijk?
- **d6:** de leerling zegt hoeveel stukken er in de tweede strook komen (3) voor die gekleurd zijn; de eerste strook is al vol
  getekend. Is de vraag duidelijk zonder de stukken te zien?
- **De taal voor 8- tot 10-jarigen** in de langere uitleg van k1, k4 en k8.
