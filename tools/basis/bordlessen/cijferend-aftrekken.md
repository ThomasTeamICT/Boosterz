# Bordles "Cijferend aftrekken: lenen": verantwoording

Les: `public/basis/bordlessen/cijferend-aftrekken.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver als proefles van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-3). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/cijferend-aftrekken.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON. Zusterles van
"Cijferend optellen: onthouden": dezelfde woorden (kolom, eenheden, tientallen, inwisselen), dezelfde blokjes (plaat, staaf,
blokje in een tabel H T E), dezelfde kolommen en kleuren.

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`. Geen van de drie
doelen heeft onderdelen of een `extra.uitbreiding_op_doelzin`.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93207 | 2.2.25 | De leerlingen kennen procedures om te cijferen voor optellen en aftrekken op basis van inzicht in de tientalligheid en het plaatswaardesysteem van ons talstelsel [I]. | De procedure voor **aftrekken**, opgebouwd vanuit inzicht: de blokjesfase toont dat 1 staaf 10 blokjes is en 1 plaat 10 staven (inwisselen), de notatie verwijst daar telkens naar (k3, k4, de waaromvraag k7), en d5 vraagt hoeveel tientallen er staan na het lenen over een 0 (10). | **Optellen** (zie de optelles). |
| 93209 | 2.2.27 | De leerlingen kunnen cijferalgoritmes voor optellen en aftrekken gebruiken voor natuurlijke getallen tot en met 10 000. | Het algoritme voor **aftrekken** met lenen, met drie en vier cijfers, tot vlak onder 10 000 (grootste aftrektal 9 315): lenen bij E, bij T, bij H, twee en drie keer, over een 0, ongelijke lengte, een verschil met minder cijfers. | Een aftrektal van precies 10 000 (vijf cijfers, een kolom TD: dat past niet in de kolommen D H T E). Lenen over twee nullen (bv. 4 003 − 1 246) komt niet voor: zie keuzes. |
| 93211 | 2.2.29 | De leerlingen kunnen volgende controlestrategieën inzetten om het resultaat van een bewerking te controleren: de omgekeerde bewerking uitvoeren. | Voor **aftrekken**: verschil + aftrekker = aftrektal. Voorgedaan in k6 (356 + 178 = 534), twee keer door de leerling (d4: 343 + 381, d9: 367 + 238), in de uitleg bij de juiste optie van f2 (Noor had het gezien: 445 + 168 = 613), als zin na een juist antwoord bij elke som in Alleen (die stappen dragen 2.2.29 niet: de leerling doet de controle daar niet zelf), en in de terugblik. | De omgekeerde bewerking bij andere bewerkingen (optellen, vermenigvuldigen, delen). |

Schatten komt voor (k1, k5, de uitleg van a1, terugblik), maar de les claimt daarmee geen doel: 2.2.26 en 2.2.28 gaan over het teken ≈ en
afrondingsregels, en de les gebruikt ≈ niet (net als de optelles).

Doelcodes per stap (ze staan in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| b1 tot b7, k3, k4, k7, d5 | 2.2.25 (inzicht: inwisselen, plaatswaarde) |
| instap, k1 tot k5, d1 tot d3, d5 tot d8, f1 tot f3, a1 tot a4, t1 | 2.2.27 (het algoritme gebruiken) |
| k6, d4, d9, f2, t1 | 2.2.29 (controleren met de omgekeerde bewerking). In f2 zit de controle alleen in de uitleg bij de juiste optie. |

## Opbouw (31 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 352 − 127 = 225 (lenen bij E). Geen hints: zo werkt de speler bij de instap. |
| Kijk mee: blokjes (`kijk`) | `blokjes` | 7 | 534 − 178 met platen, staven en blokjes in een tabel H T E: 534 leggen; bij E te weinig (4, er moeten 8 weg), 1 staaf inwisselen voor 10 blokjes, 8 doorstrepen (6); bij T te weinig (2, er moeten 7 weg), 1 plaat inwisselen voor 10 staven, 7 doorstrepen (5); H: 4 − 1 = 3. Waaromvraag (keuze) met klasmoment. |
| Kijk mee: onder elkaar (`kijk`) | `kijk` | 7 | Dezelfde som met cijfers: schatten (530 − 180 = 350), onder elkaar, E en T met lenen (hardop), H, vergelijken met de schatting, controle met optellen (356 + 178 = 534), open waaromvraag over de doorgestreepte 3. |
| Doe mee (`doe`) | `doe` | 9 | 724 − 381 = 343: de leerkracht doet E (niet lenen), de leerling T (met lenen), de leerkracht schrijft het lenen op, de leerling H en daarna zelf de controle 343 + 381. Dan 605 − 238 = 367 (lenen over een 0): de leerkracht leent bij H, de leerling zegt hoeveel tientallen er nu staan (10), de leerkracht leent verder, de leerling doet E, T, H en de controle 367 + 238. |
| Zoek de fout (`fout`) | `fout` | 3 | Noor: 523 − 168, zij kwam 445 uit (in elke kolom het kleinste van het grootste). Keuze met vier opties en klasmoment, daarna zelf verbeteren (355). |
| Alleen (`alleen`) | `alleen` | 5 | 8 461 − 3 857 = 4 604, 2 516 − 1 372 = 1 144, 1 032 − 87 = 945, 9 315 − 4 678 = 4 637, elk met de zekerheidsvraag en na een juist antwoord de controlezin (verschil + aftrekker = aftrektal); a1 vraagt eerst in je hoofd te schatten. Daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij de eerste som in Doe mee doet de leerkracht het opschrijven, de kolom zonder lenen en het opschrijven van het
lenen; de leerling rekent twee kolommen en de controle. Bij de tweede som doet de leerkracht alleen nog het lenen over de 0 (het
nieuwe), de leerling het inzicht (10 tientallen: "Dat honderdtal geef ik aan de tientallen."), alle drie de kolommen en de controle. Wat de leerling net leende, schrijft de
leerkracht pas in de volgende stap op (d3), zodat het bord niets verklapt.

Terugblik (t1): op het bord 1. Schat eerst. 2. Begin rechts, bij de eenheden. 3. Bovenaan te weinig? Leen bij de buur. Streep de
buur door en schrijf één minder erboven. Jouw cijfer krijgt er 10 bij: een kleine 1 ervoor. 4. Staat er een 0? Leen eerst verder links. 5. Controleer met optellen: verschil +
aftrekker = aftrektal.

## Variatie tussen de opgaven

| Som | Verschil | Lenen bij | Bijzonder |
|---|---|---|---|
| 352 − 127 (instap) | 225 | E | lenen bij de eenheden |
| 534 − 178 (kijk, blokjes en cijfers) | 356 | E, T | twee keer lenen na elkaar: de tientallen lenen eerst uit en krijgen daarna zelf 10 (kleine 2 wordt 12) |
| 724 − 381 (doe) | 343 | T | lenen bij de tientallen; bij de eenheden genoeg |
| 605 − 238 (doe) | 367 | E, over de 0 bij T | lenen over een nul: eerst bij H, dan bij T |
| 523 − 168 (fout) | 355 (Noor: 445) | E, T | het kleinste van het grootste |
| 8 461 − 3 857 (alleen) | 4 604 | E, H | vier cijfers; twee keer lenen, niet naast elkaar; bij T **net niet** lenen (5 − 5 = 0); een 0 in het verschil |
| 2 516 − 1 372 (alleen) | 1 144 | T | alleen bij de tientallen |
| 1 032 − 87 (alleen) | 945 | E, T over de 0 bij H | ongelijke lengte, lenen over een nul, verschil met minder cijfers dan het aftrektal |
| 9 315 − 4 678 (alleen) | 4 637 | E, T, H | drie keer lenen na elkaar, dicht bij 10 000; de 1 bij T wordt 0 en leent dan zelf |

## Rekencontrole

De generator rekent elke aftrekking kolom per kolom na met hetzelfde algoritme dat het lenen tekent (de oranje cijfers op het bord
komen uit die berekening), controleert dat elk kolomcijfer tussen 0 en 9 ligt en dat het verschil gelijk is aan a − b. Elke
antwoordsleutel wordt vergeleken met die berekening. Elke gekende fout wordt nagerekend volgens de fout die haar uitleg noemt:
het kleinste van het grootste (`fout_kleinste_van_grootste`: 5 416, 1 264, 1 055, 5 363, 445, en per kolom 6 en 3), de buur
niet verminderen (`fout_buur_vergeten`: 5 614, 1 244, 5 747, 465; per kolom met `aftrekken(..., vergeet=k)`: 4, 7, 4 en 1 945),
cijfers niet onder de juiste plaats (1 032 − 870 = 162), onthouden vergeten bij de controle (624, 595), aftrektal en aftrekker
opgeteld (1 105) en afgetrokken in plaats van opgeteld (129). De generator leest
daarna de getallen, de uitkomsten en de leencijfers per som terug van het bord (via de element-id's) en vergelijkt ze, telt de
blokjes die doorgestreept worden, en controleert dat elk punt in de veilige zone ligt. Slotregel:

> Nagerekend: 17 sommen (kolom per kolom), 14 antwoordsleutels, 26 gekende fouten en 9 sommen op het bord; 238 bordelementen in
> de veilige zone. Alles klopt (0 fouten). Geschreven: public/basis/bordlessen/cijferend-aftrekken.json

De rekencontrole van de app (`rekenfouten`) vindt 58 rekenzinnen in de les en geen enkele foute: de lijst
`cijferend-aftrekken.bewust-fout.json` is leeg (`[]`). Het werk van Noor staat alleen als losse cijfers op het bord en als "zij
kwam 445 uit" in de tekst, nooit als foute rekenzin. `valideerBordles`: 0 fouten. De bordkijker: 32 stappen, 51 beelden,
0 fouten, 0 waarschuwingen.

## Het bord

- Dezelfde kolommen als de optelles: elk cijfer een eigen tekstelement op D 250, H 310, T 370, E 430 (60 uit elkaar), koppen in
  blauw (28), getallen 46, hulpcijfers 30, het minteken links (72 links van de meest linkse kolom), streep eronder, uitkomst
  groen. Het aftrektal staat op de bovenste rij, de aftrekker eronder.
- **Notatie voor lenen (één vorm, de hele les):** het cijfer van de buur wordt doorgestreept met een schuine oranje lijn, één
  minder staat klein in oranje erboven (y 110), en het cijfer dat 10 krijgt, krijgt een kleine oranje 1 ervoor (links ervan,
  iets hoger dan de basislijn, 18 links van het midden van het cijfer, zodat er ruimte blijft naar het doorgestreepte cijfer van
  de buur), zodat 4 als 14 te lezen is. Krijgt een klein cijfer de 10 (de kleine 2 in 534 − 178), dan staat de
  kleine 1 ervoor op dezelfde hoogte: "12" klein boven de kolom. **Over een 0:** de 0 krijgt eerst een kleine 1 ervoor (10
  tientallen), daarna wordt die 10 doorgestreept en komt er 9 boven. Het cijfer dat de 10 krijgt, wordt nooit doorgestreept.
- Kleur per begrip zoals in § 2: oranje is wat je leent of inwisselt (ook de staaf en de blokjes die erbij komen in de
  blokjesfase), groen de uitkomst, roze de schatting, de controle en het kader rond wat je ruilt. De blokjes die je wegneemt,
  worden met wit krijt doorgestreept (dikte 3): ze horen bij de opgave (de aftrekker).
- Elke nieuwe som begint met een leeg bord: het eerste element `vervangt` alle id's die op het bord staan (d5, a2, a3, a4, t1);
  `Bord` in `bord.py` houdt dat per fase bij. In de blokjesfase verdwijnen zo ook de ingewisselde staaf en plaat (b3, b5).
- Niets verklappen: wat de leerling zoekt, staat als `?` met `verborgenTot`. Het lenen wordt nooit verborgen getekend (de hand
  zou naar die plek gaan): het staat er pas in de stap erna (d3), of de leerkracht doet het voor de vraag (d5, d6) als de vraag
  over iets anders gaat. In Alleen staan geen leencijfers, en bij elke som de koppen D H T E met vier vraagtekens, zodat het bord
  niet verraadt dat 1 032 − 87 maar drie cijfers geeft.

## Keuzes (zelf beslist)

1. **Notatie "1 ervoor"** in plaats van "het nieuwe getal klein erboven": bij twee keer lenen na elkaar (534 − 178) zou het
   nieuwe getal dan boven het kleine cijfer moeten komen, tegen de koppen aan. Met "1 ervoor" blijft alles op twee hoogtes.
2. **Lenen over een 0 in twee stappen** (eerst 10, dan 9), zoals de opdracht vraagt: zo ziet het kind waarom er 9 komt. Veel
   methodes schrijven meteen 9; dat staat niet in de les.
3. **Eén som voor de blokjes en de cijfers** (534 − 178), zoals in de optelles. Ik koos een som waar de cijfers die je noemt
   verschillen ("streep de 3 door", "de kleine 2", "de 5 wordt 4"): bij 342 − 168 zouden er twee drieën in de uitleg staan.
4. **Blokjes wegnemen door ze door te strepen**, niet door ze te laten verdwijnen: zo ziet het kind wat overblijft. De
   ingewisselde staaf en plaat verdwijnen wel (ze zijn geruild).
5. **Lenen over één nul, niet over twee.** 605 − 238 (doe) en 1 032 − 87 (alleen) lenen over één 0. Twee nullen na elkaar (4 003
   − 1 246) leek me te veel voor de eerste les; het kan in een vervolgles of als extra opgave.
6. **Eén foutvoorbeeld** (het kleinste van het grootste, de meest gekende fout). De drie andere typische fouten zitten als gekende
   fouten met een gerichte uitleg: de buur vergeten (d3, d7, d8, f3, a1, a2, a3, a4), lenen over een 0 fout (d5 "1", "9" en
   "100", d7 "7" en "3", a3 1 945) en de cijfers niet onder de juiste plaats (a3 162), en als afleiders in f2.
7. **De controle door de leerling in Doe mee** (d4, d9), elk als een eigen invulstap met de optelling als label. In Alleen staat de
   controle bij elke som als tekst na een juist antwoord (de generator rekent ze na), want daar vraagt elke stap één som.
8. **"Net niet lenen"** is 5 − 5 = 0 bij de tientallen van 8 461 − 3 857 (na het lenen staan er 5). De tekst na een juist
   antwoord zegt het (naJuist).
9. **Klasmomenten** bij b7, d2, d5, d7 en f2 (overleggen, wisbordje), alleen bij stappen met een vraag.
10. **De instapvraag** heeft geen hints (zo werkt de speler bij de instap); het controlescript meldt dat als aandachtspunt.

## Wat een nakijker zeker moet nakijken

- De notatie op een echt bord en toestel: leest een kind de kleine oranje 1 voor het grote cijfer als "14" (k3, d3, d6)? En de
  doorgestreepte "10" met 9 erboven bij 605 − 238 (d6)?
- De taal voor 8- tot 10-jarigen in de langere uitleg van k3, k4, d5 en d6 (lenen en hardop denken in één stap).
- d5 vraagt "Hoeveel tientallen staan er nu in de kolom T? Typ het getal." (10) terwijl de 1 voor de 0 er nog niet staat; de uitleg
  zegt wel "Dat honderdtal geef ik aan de tientallen." Is dat voor een kind duidelijk genoeg?
- De leerling schat alleen in a1 zelf, in het hoofd en zonder vraag; de terugblik herhaalt dat.
- De gekende fouten "9" en "100" in d5 en "2" in d6 (10 − 8): komen die bij kinderen echt voor, of zijn het er te veel?
- Of de witte doorstreepjes over de blokjes en staven in de blokjesfase op een tablet goed te zien zijn (b3, b5).

## Na de nakijkronde (17 december 2026)

De nakijker vond geen rekenfout en geen foute sleutel. De hoofdsessie besliste over zes kleine punten (eerste ronde):

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | De terugblik had maar de helft van de notatie | Nieuwe regel na "Streep de buur door ...": "Jouw cijfer krijgt er 10 bij: een kleine 1 ervoor." (acht regels, 58 uit elkaar). |
| 2 | "Schat eerst" in de terugblik, maar de leerling schatte nergens zelf | De uitleg van a1 zegt nu: "Schat eerst in je hoofd hoeveel het ongeveer wordt." (geen extra vraag; "Duid ook aan hoe zeker je bent."). |
| 3 | f2 droeg 2.2.25 | f2 draagt nu 2.2.27 en 2.2.29; 2.2.29 zit daar alleen in de uitleg bij de juiste optie. |
| 4 | Alleen een controlezin na a4 | Elke som in Alleen krijgt na een juist antwoord "Controle: verschil + aftrekker = aftrektal" (8 461, 2 516, 1 032, 9 315), door de generator nagerekend; a1 en a3 houden hun eerste zin ervoor. a1 tot a4 dragen 2.2.29 niet. |
| 5 | d5: een kind typt "10 tientallen" | Label "Hoeveel tientallen staan er nu in de kolom T? Typ het getal."; de uitleg zegt "Dat honderdtal geef ik aan de tientallen." |
| 6 | "3̸ ¹4" leek op 314 | De kleine 1 voor een groot cijfer staat 18 links van het midden (was 22), verder van de buur; de witte doorstreepjes over blokjes en staven zijn dikte 3 (was 2). Bekeken in de bordkijker (k3, k4, d3, d6, b3, b5). |

Controles daarna: de generator (slotregel hierboven), `controleer.ts`: in orde (één aandachtspunt: de instapvraag zonder hints,
zie keuze 10), de bordkijker: 32 stappen, 0 fouten, 0 waarschuwingen. `bord.py` is niet veranderd.

Tweede ronde (dezelfde dag, na de aanpassing van de speler en de regels voor elke rekenles):

| Punt | Wat er veranderde |
|---|---|
| A. De speler aanvaardt nu de punt bij de duizendtallen (4.604 telt als 4604) | De drie gekende fouten met een punt (a1 "4.604", a2 "1.144", a4 "4.637") en hun uitleg zijn weg, met de hulpfunctie `punt` in de generator. Er blijven 26 gekende fouten. Een eenheid erbij komt in deze les niet voor als gekende fout. |
| B. Hint 1 en 2 en de uitleg bij een gekende fout geven het antwoord niet weg | Alles nagelopen. Alleen d5 gaf het antwoord (10) weg: hint 2 is nu "Er stonden 0 tientallen. Tel er de tientallen van 1 honderdtal bij.", de uitleg bij "1" vraagt nu "hoeveel tientallen zitten er in 1 honderdtal?", en de uitleg bij "9" zegt dat het lenen aan de eenheden pas straks komt, zonder het getal 10. De andere hints geven hoogstens één of twee cijfers van een uitkomst met drie of vier cijfers (bv. a2, d4, d9), nooit de uitkomst zelf en nooit het antwoord van de volgende vraag. |
| C. `vulling: 'sterk'` | Niet gebruikt: de les heeft geen vlakken die een kind moet tellen (de platen blijven zoals in de optelles). |
| D. Opties even lang en even gebouwd | b7: de juiste optie was de langste en de enige met een tweede zin; nu "Omdat 1 staaf even veel is als 10 blokjes." tussen "Omdat je bij aftrekken altijd eerst een staaf inwisselt." en "Omdat 4 − 8 even veel is als 8 − 4.". f2: de juiste optie was de langste, "Ze rekende 5 − 1 fout." de kortste; nu vier zinnen van 41 tot 51 tekens: "Ze vergat dat de buur na het lenen één minder werd.", "Ze zette 168 niet onder de juiste plaats.", "Ze trok het kleinste cijfer van het grootste af." (juist), "Ze rekende bij de honderdtallen 5 − 1 fout.". De uitleg bij elke optie bleef. |

Controles: de generator (slotregel hierboven, 0 fouten), `controleer.ts`: in orde (één aandachtspunt: de instapvraag zonder hints),
de bordkijker met `--streng`: 32 stappen, 0 fouten, 0 waarschuwingen. Het bord zelf veranderde in deze ronde niet.
