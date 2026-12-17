# Bordles "Cijferend vermenigvuldigen": verantwoording

Les: `public/basis/bordlessen/cijferend-vermenigvuldigen.json` (soort `bordles`, 5de en 6de leerjaar, ongeveer 15 tot 20
minuten). Geschreven op 17 december 2026 door de inhoudschrijver, als les 9 van het rekenpakket
(`docs/basisonderwijs/REKENPAKKET.md`, RP-4). Het lesbestand komt uit de generator
`tools/basis/bordlessen/maak/cijferend-vermenigvuldigen.py`, die de gedeelde bouwstenen `tools/basis/bordlessen/bord.py` gebruikt;
pas de les daar aan en draai de generator opnieuw, niet in de JSON. Dezelfde kolommen, kleuren en woorden (kolom, eenheden,
tientallen, onthouden) als "Cijferend optellen: onthouden".

## Doelen

Set `ODS_3407` (Lager Onderwijs 6de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3407.json`. Geen van beide
doelen heeft onderdelen of een `extra.uitbreiding_op_doelzin`.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93322 | 2.2.19 | De leerling kent procedures om te cijferen voor vermenigvuldigen en delen op basis van inzicht in de tientalligheid en het plaatswaardesysteem van ons talstelsel [I]. | De procedure voor **vermenigvuldigen**, opgebouwd vanuit inzicht: 236 splitsen in 200 + 30 + 6 en elk stuk maal 4 (k2, k3), met de korte vorm onder elkaar ernaast, waarbij elke kolom naar de splitsing verwijst (k5, k6: 4 × 30 = 120, en 120 + 24 = 144, 14 tientallen en 4 eenheden); waarom je het onthouden cijfer erbij telt en niet mee vermenigvuldigt (keuze k8, gekende fouten); waarom je bij de tientallen van de vermenigvuldiger eerst een 0 schrijft (m1: 23 = 20 + 3; m3: 20 × 146 is 10 keer zoveel als 2 × 146; waaromvraag m6; d6; Zoek de fout). | **Delen** (zie de les "Cijferend delen"). |
| 93323 | 2.2.20 | De leerling kan cijferalgoritmes voor vermenigvuldigen en delen gebruiken voor natuurlijke getallen tot en met 10 000 en waarbij vermenigvuldiger en deler van de vorm (T)E zijn. | Het algoritme voor **vermenigvuldigen** met een vermenigvuldiger van de vorm E (4 × 236, 4 × 306, 6 × 487, 5 × 1 608) en TE (13 × 152, 23 × 146, 34 × 152, 31 × 246, 21 × 312, 27 × 358), met en zonder onthouden, met een 0 in het vermenigvuldigtal, een product dat een plaats meer krijgt, tot vlak onder 10 000 (grootste product 9 666). | **Delen.** Een product van precies 10 000 komt niet voor (dat zou een kolom TD vragen). Een 0 als cijfer van de vermenigvuldiger (bv. 30 × 214) komt niet voor: zie keuzes. |

Schatten komt voor (k1, d1, de uitleg van f2, de terugblik), maar de les claimt daarmee geen apart doel: 2.2.21 gaat over
schattend rekenen "wanneer een bepaalde context hierom vraagt", en dat oefent de les niet; de schatting dient hier als controle.
De omgekeerde bewerking (2.2.23) komt niet voor: delen is pas de volgende les. De twee stappen die vooral schatten (k1, d1)
dragen toch 2.2.20: de schatting is hier de eerste stap van het algoritme dat de les aanleert en dient om het product van dat
algoritme te controleren; k1 zet bovendien de opgave 4 × 236 neer.

Doelcodes per stap (ze staan in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| k2, k3, k5, k6, k8, m1, m3, m6, d3, d6, f2, t1 | 2.2.19 (inzicht: splitsen, plaatswaarde, onthouden, de 0) |
| instap, k1, k4 tot k7, m1, m2, m4, m5, d1 tot d5, d7, d8, f1 tot f3, a1 tot a4, t1 | 2.2.20 (het algoritme gebruiken) |

## Opbouw (30 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 13 × 152 = 1 976 (twee cijfers, onthouden). Op het bord drie rijen van vier vraagtekens. Geen hints: zo werkt de speler bij de instap (een peiling, één poging). |
| Kijk mee: splitsen en onder elkaar (`kijk`) | `kijk` | 8 | 4 × 236 met een context (4 dozen met elk 236 knikkers, getekend als vier dozen): schatten (4 × 236 ≈ 4 × 250 = 1 000), splitsen 236 = 200 + 30 + 6 en elk stuk maal 4 (24, 120, 800), optellen (944). Daarna rechts de korte vorm ernaast: E, T, H met hardop denken en het onthouden cijfer, telkens met de verwijzing naar links. Vergelijken met de schatting. Waaromvraag (keuze, klasmoment): waarom tel je de kleine 2 erbij en vermenigvuldig je ze niet? |
| Kijk mee: twee cijfers (`kijk`) | `twee` | 6 | 23 × 146: schatten (20 × 150 = 3 000), 23 = 20 + 3; eerst maal de eenheden (3 × 146 = 438, met onthouden); dan maal de tientallen: de kleine cijfers uitvegen, eerst een 0 (geel omcirkeld), dan 2 × 146 ervoor (2 920); de kleine 1 boven 146 uitvegen en de deelproducten optellen (3 358, met onthouden), vergelijken met de schatting. Open waaromvraag over de 0. |
| Doe mee (`doe`) | `doe` | 8 | 4 × 306 = 1 224: de leerling schat (4 × 300 = 1 200), de leerkracht doet de eenheden, de leerling de tientallen (de 0 met het onthouden cijfer) en wat vooraan komt (12). Dan 34 × 152 = 5 168: de leerkracht schrijft op, de leerling doet het eerste deelproduct (608), de 0, het tweede deelproduct (4 560) en de som. |
| Zoek de fout (`fout`) | `fout` | 3 | Lien: 31 × 246, zij kwam 984 uit (de 0 vergeten: 246 + 738). Keuze met vier opties en klasmoment, daarna zelf verbeteren (7 626). |
| Alleen (`alleen`) | `alleen` | 5 | 6 × 487 = 2 922, 5 × 1 608 = 8 040, 21 × 312 = 6 552, 27 × 358 = 9 666, elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: in de eerste som van Doe mee doet de leerling de schatting en twee kolommen; de leerkracht doet het opschrijven en de
eenheden. In de tweede som doet de leerkracht alleen nog het opschrijven; de leerling maakt elk deelproduct als één getal, de 0
als apart inzicht, en de som. Wat de leerling op papier deed, schrijft de leerkracht niet als hulpcijfers op het bord.

Terugblik (t1), op het bord: 1. Schat eerst. 2. Begin rechts, bij de eenheden. 3. 10 of meer? Schrijf het laatste cijfer.
Onthoud het andere cijfer boven de kolom links. 4. Tel het onthouden cijfer erbij. Vermenigvuldig het niet mee. 5. Helemaal
links schrijf je het hele getal. 6. Twee cijfers, zoals 23? Eerst maal de 3. Dan maal de 2, dat is 20: eerst een 0. 7. Tel de
deelproducten op.

## Variatie tussen de opgaven

| Opgave | Product | Onthouden | Bijzonder |
|---|---|---|---|
| 13 × 152 (instap) | 1 976 | bij 3 × 152 één keer; bij het optellen niet | twee cijfers |
| 4 × 236 (kijk) | 944 | twee keer (2, dan 1) | splitsen en korte vorm naast elkaar; schatten met 4 × 250 |
| 23 × 146 (kijk, schatting 20 × 150 = 3 000) | 3 358 | twee keer bij 3 × 146, één keer bij 2 × 146, één keer bij het optellen | de 0 bij de tientallen; de kleine cijfers van de eerste rij worden uitgeveegd |
| 4 × 306 (doe) | 1 224 | één keer | een 0 in het vermenigvuldigtal (0 + 2 = 2); het product krijgt een plaats meer (4 × 3 = 12 vooraan); schatting 4 × 300 |
| 34 × 152 (doe) | 5 168 | bij 4 × 152 en 3 × 152 één keer, bij het optellen één keer | een 0 in het eerste deelproduct (608) |
| 31 × 246 (fout) | 7 626 (Lien: 984) | bij 3 × 246 twee keer, bij het optellen één keer | de 0 vergeten |
| 6 × 487 (alleen) | 2 922 | twee keer (4, dan 5), grote onthouden cijfers | een plaats meer |
| 5 × 1 608 (alleen) | 8 040 | bij E en H, en het onthouden cijfer gaat naar de kolom met de 0 | vier cijfers, een 0 in het vermenigvuldigtal, twee nullen in het product |
| 21 × 312 (alleen) | 6 552 | nergens | twee cijfers zonder onthouden (ook niet bij het optellen) |
| 27 × 358 (alleen) | 9 666 | bij 7 × 358 twee keer, bij 2 × 358 twee keer | twee cijfers, dicht bij 10 000 |

## Rekencontrole

De generator rekent elke vermenigvuldiging kolom per kolom na met hetzelfde algoritme dat het bord tekent (`maal`: per kolom
het cijfer, m × cijfer, het onthouden cijfer erbij, wat je schrijft en wat je onthoudt; `maal2`: de twee deelproducten en
`optel` voor hun som, met het onthouden cijfer per kolom). Hij controleert dat elk geschreven cijfer één cijfer is (behalve
helemaal links), dat het product gelijk is aan m × a en hoogstens 10 000. Elke antwoordsleutel wordt met die berekening
vergeleken. Elke gekende fout wordt nagerekend volgens de fout die haar uitleg noemt: het onthouden cijfer vergeten
(`maal(..., 'vergeten')`: 408, 3 560, 2 482, 8 116, 6 526, en 7 526 en 4 168 bij het optellen), het onthouden cijfer mee
vermenigvuldigen (`'mee'`: 8, 1 208, 6 622), bij een 0 het onthouden cijfer vergeten (`'nul'`: 0, 8 000), de kolom met de 0
overslaan (`'overslaan'`: 840), de 0 bij de tientallen vergeten (`maal2(..., 'nul')`: 984, 1 064, 936, 3 222, en 456), 20 heel
Daarna leest de generator de getallen, de deelproducten, de producten en de
kleine onthouden cijfers terug van het bord (via de element-id's), ook het werk van Lien, en vergelijkt ze. Slotregel:

> Nagerekend: 40 verschillende sommen (de cijferende kolom per kolom), 13 antwoordsleutels, 24 gekende fouten en 11 opgaven op
> het bord; 274 bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven:
> public/basis/bordlessen/cijferend-vermenigvuldigen.json

De rekencontrole van de app (`rekenfouten`) vindt geen enkele foute rekenzin: er is geen `bewust-fout.json`. Het werk van Lien
staat alleen als losse cijfers op het bord en als "Zij kwam 984 uit" in de tekst, nooit als foute rekenzin; haar optelling
246 + 738 = 984 klopt op zich. Het controlescript: in orde, met één aandachtspunt (de instapvraag heeft geen hint: zie hierboven).
`valideerBordles`: 0 fouten. De bordkijker (`--streng`): 31 stappen, 50 beelden, 0 fouten, 0 waarschuwingen.

## Het bord

- **Eén cijfer als vermenigvuldiger:** de kolommen van de optelles (D 250, H 310, T 370, E 430; koppen 62, hulpcijfers 110,
  getallen 168 en 230, streep 252, product 312). Het vermenigvuldigtal staat bovenaan, de vermenigvuldiger eronder rechts tegen de
  eenheden, het maalteken links (72 links van D), het product in groen.
- **Kijk mee, eerste fase:** de splitsing staat links (x 24, grootte 30), de korte vorm ernaast rechts, op eigen kolommen
  H 420, T 480, E 540 (dezelfde afstand van 60). `bord.py` kent alleen de vaste kolommen, dus de generator heeft er een eigen
  bouwsteen voor (`getal_op`).
- **Twee cijfers als vermenigvuldiger:** vijf rijen getallen passen niet op de hoogtes van `bord.py`. De generator gebruikt eigen
  hoogtes: koppen 52, onthouden 94, vermenigvuldigtal 146, vermenigvuldiger 202, streep 218, eerste deelproduct 266, onthouden
  van de optelling 300, tweede deelproduct 350, tweede streep 366, product 420. Het plusteken staat links van het tweede
  deelproduct, de som is groen. Een tweede teken en een tweede streep met eigen id's zitten niet in `bord.py`; de generator heeft
  er `plus_en_streep2` voor. Links van de rijen staat in het blauw wat de rij is ("3 × 146", "20 × 146"), in Kijk mee, Doe mee
  en bij het verbeteren in Zoek de fout; in Alleen niet. In d6 is het label verborgen ("? × 152") tot de leerling de 0 vond.
- **Kleur per begrip** zoals in § 2: wit de opgave en de deelproducten, oranje wat je onthoudt, groen het product, roze de
  schatting en de vergelijking ermee, geel de cirkel rond de 0 (waar je naar kijkt), blauw de koppen en de namen van de rijen.
- **Onthouden cijfers** staan klein boven de kolom die je daarna vermenigvuldigt. Bij twee cijfers veegt de leerkracht de
  onthouden cijfers van de eerste rij uit voor ze met de 2 van 23 begint (m3), en de kleine 1 van de tweede rij voor de optelling
  (m5), zodat er nooit twee soorten kleine cijfers tegelijk op het bord staan. Het onthouden cijfer van de optelling staat klein tussen de twee deelproducten (m5).
- **Niets verklappen:** wat de leerling zoekt, staat als `?` met `verborgenTot`. In Alleen en bij de instap staan bij twee
  cijfers drie rijen van vier vraagtekens (D H T E), bij één cijfer één rij van vier, zodat het bord de lengte niet verraadt; na
  het oplossen verschijnt de hele uitwerking. Onthouden cijfers die de leerling zelf vindt, worden nooit verborgen getekend.
- Elke nieuwe opgave in een fase begint met een leeg bord (d5, f3, a2 tot a4, t1).

## Keuzes (zelf beslist)

1. **"4 × 236" is 4 keer 236.** De vermenigvuldiger staat voor het maalteken, het vermenigvuldigtal erachter; onder elkaar staat
   het vermenigvuldigtal bovenaan. Zo staat het in de opdracht en zo zeggen de woorden het in de les.
2. **De splitsing en de korte vorm op één bord, naast elkaar**, in één fase (8 stappen). Elke kolom van de korte vorm verwijst
   naar een regel van de splitsing. De tweede Kijk-mee-fase (twee cijfers) heeft een eigen opgave, omdat de 0 nieuw is.
3. **Schatten met een handig getal** (4 × 236 ≈ 4 × 250), zoals de opdracht vraagt, en niet met afronden op tientallen of
   honderdtallen. In Doe mee schat de leerling 4 × 306 met 4 × 300; bij twee cijfers schat de leerkracht 23 × 146 ≈ 20 × 150.
4. **De onthouden cijfers uitvegen** voor de tweede rij (m3; "Op papier streep je ze door."). Sommige methodes laten ze staan en
   schrijven de nieuwe erboven, of onthouden in het hoofd. Uitvegen houdt het bord leesbaar.
5. **Wat de leerling typt:** één cijfer onder een kolom (d3, d6), één getal vooraan (d4: 12, "Typ het hele getal"), een heel
   deelproduct (d5, d7: met de 0), of het product. Het label zegt telkens wat. Een punt bij de duizendtallen (8.040) aanvaardt de
   speler nu als juist; daar is geen gekende fout meer voor.
6. **Eén foutvoorbeeld** (de 0 vergeten, een plaats te ver naar rechts). De andere typische fouten zitten als gekende fouten met
   gerichte uitleg: het onthouden cijfer vergeten (d3, d5, d7, d8, f3, a1, a2, a4), het mee vermenigvuldigen (k8 als afleider, d3,
   d5, a1), bij een 0 de kolom overslaan of het onthouden cijfer vergeten (d3, a2), en als afleiders in f2.
7. **Geen 0 in de vermenigvuldiger** (zoals 30 × 214): de les toont de 0 bij de tientallen al; een vermenigvuldiger met een 0
   leek me te veel erbij voor de eerste les.
8. **Klasmomenten** bij k8, d3, d6 en f2 (overleggen, wisbordje, duim), alleen bij stappen met een vraag.
9. **De instapvraag** heeft geen hints: de speler toont ze daar niet (één poging). Het controlescript meldt dat als aandachtspunt.
10. **Twee betekenissen van "tientallen"**: "de tientallen" is in de les altijd een kolom (of de plaats van een cijfer). Voor de
   cijfers van de vermenigvuldiger zegt de les "maal de 3 van 23", "maal 20" en "de 0 op de tweede rij".

## Wat een nakijker zeker moet nakijken

- **De notatie bij twee cijfers:** is "eerst maal de 3 van 23, dan maal de 2 (20) met eerst een 0" de vorm die Vlaamse
  scholen gebruiken (sommige methodes schrijven geen 0 maar een stip, of laten het vak leeg)? En het uitvegen van de onthouden
  cijfers (m3)?
- **Het onthouden cijfer van de optelling** (m5) staat klein tussen de twee deelproducten, boven de 2 van 2 920. Kan een kind het
  verwarren met een onthouden cijfer van de vermenigvuldiging?
- **"Dicht bij"** in k7: 944 tegenover de schatting 1 000. Klopt dat voor een kind?
- De taal in de langere uitleg van k6, m2, m3 en m4 (hardop denken met drie of vier sommen in één stap).
- De gekende fouten "14" en "1224" in d4: komen die echt voor?
- d3 hint 2 en de schatting bij 23 × 146 (3 358 tegenover 3 000, "in de buurt").

## Na de nakijkronde (17 december 2026)

| # | Punt | Wat er veranderde |
|---|---|---|
| 0 | De speler aanvaardt de punt bij de duizendtallen | De acht gekende fouten met een punt zijn weg (33 → 25 gekende fouten; met "4208" erbij weg: 24). |
| 1 | d4 "geen kolom meer" spreekt het bord tegen | Uitleg, hint 3 en de gekende fout "2": "Links van de 3 staat geen cijfer meer." |
| 2 | d6: het label "30 × 152" verklapte hint 2 | Het label staat er als "? × 152" (verborgen tot d6) en verschijnt na het antwoord. |
| 3 | d4: inzicht en label | Label: "Welk getal schrijf je onder de H en de D? Typ het hele getal." naJuist: "12 honderdtallen is 1 duizendtal en 2 honderdtallen. Het product 1 224 ligt dicht bij je schatting." |
| 4 | k8: afleider en lengte | Opties: "Omdat de 2 een klein getal is, kleiner dan 10." / "Omdat de 2 bij de 3 hoort: je rekent 4 × 5." / juist "Omdat de 2 tientallen al uit 4 × 6 = 24 komen." / "Omdat je bij maal altijd ook iets optelt." De juiste is niet de langste. |
| 5 | "tientallen" met twee betekenissen | "De tientallen" is nu alleen een kolom of de plaats van een cijfer. Voor de vermenigvuldiger: "maal ik met de 3 van 23" (m2), "met de 2 van 23" (m3), "maal je met de 4 van 34" (d5), "Nu de 3 van 34. Wat is die 3 waard?" (d6), "de 0 op de tweede rij" (f2, f3, a3, a4), deeldoelen "Maal 3", "Maal 20", "Maal 4", "Maal 30"; t1: "6. Twee cijfers, zoals 23? Eerst maal de 3. Dan maal de 2, dat is 20: eerst een 0." Leerdoel: "op de tweede rij". |
| 6 | m5: twee kleine 1'en | Het plusteken veegt de kleine 1 boven 146 uit; de uitleg zegt het en zegt waar de onthouden 1 komt ("klein boven de 2 van 2 920"). |
| 7 | m3: uitvegen op papier | "Op papier streep je ze door." toegevoegd. |
| 8 | k1 en d1 dragen 2.2.20 | Behouden, met de uitleg onder "Doelen". |
| 9 | Geen schatting bij twee cijfers | m1 schat 23 × 146 ≈ 20 × 150 = 3 000 (roze op het bord), m5 vergelijkt 3 358 ermee. |
| 10 | Hints en uitleg die het antwoord geven | d4 hint 2 zonder 12; d1 hint 2 en de fout "120" zonder 1 200; d3 hint 2 en de fout "0" zonder 0 + 2 = 2; d5 de fout "1208" zonder de 6; d6 de fout "6" zonder "schrijf een 0"; d7 hint 2 zonder de cijfers van 456 en de fout "456" zonder 4 560; d4 de fout "1224" zonder "het klopt". Een script zocht daarna in hint 1, hint 2 en elke gekende fout naar het antwoord van die vraag en van de volgende vraag: alleen de onthouden 2 (gegeven op het bord) in d3 en de 0 van 4 × 5 = 20 in d5 (een ander cijfer dan het antwoord van d6). |
| 11 | k4-hand en de kleur in k7 | De hand wijst naar de 4 (540, 214); "944 ligt dicht bij 1 000." is roze. |
| 12 | Leerdoel dubbelzinnig | "Ik vermenigvuldig onder elkaar met een getal van één of twee cijfers, tot 10 000. Ik weet waarom ik onthoud, en waarom ik op de tweede rij eerst een 0 schrijf." |
| — | De gekende fout "4208" in d5 | Geschrapt (ook ik vond ze zwak): 24 gekende fouten. |
