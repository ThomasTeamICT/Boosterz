# Bordles "Omtrek en oppervlakte van een rechthoek": verantwoording

Les: `public/basis/bordlessen/omtrek-en-oppervlakte.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver, les 8 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`, RP-4).
Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/omtrek-en-oppervlakte.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON.

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`, rubriek "Meten en
metend rekenen", subthema "Lengte - oppervlakte - inhoud/volume".

| id | code | tekst (letterlijk, met `extra.uitbreiding_op_doelzin`) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93223 | 2.3.12 | De leerlingen kennen in woorden de formules van (afleiden en paraat kennen) [I/F]: de omtrek van een veelhoek als de som van de lengtes van de zijden; de oppervlakte van een vierkant en een rechthoek. < oppervlakte vierkant/rechthoek = basis x hoogte > | **Afleiden**: de omtrek als de weg rond de figuur op een rooster (r2, r3), de oppervlakte als het aantal hokjes van 1 cm² (r4 tot r6), dan basis × hoogte zonder rooster (m4) met de waaromvraag (m5). Omtrek van een vierkant als 4 × de zijde (d1). Het verschil tussen omtrek en oppervlakte (r7, f2). **Paraat kennen**: de terugblik (t1). De omtrek van een veelhoek die geen rechthoek is: de L-vorm met zes zijden (d8). | Andere veelhoeken (driehoek, vijfhoek, schuine zijden): de les blijft bij rechthoeken en figuren uit rechthoeken. Dat de formule "paraat" zit, kan één les niet aantonen. |
| 93229 | 2.3.18 | De leerlingen kunnen de omtrek en de oppervlakte berekenen van: een vierkant; een rechthoek; samengestelde figuren (bestaande uit vierkanten/rechthoeken) via omstructureren. | Rechthoek (instap, m3, m4, f3, a1, a4), vierkant (d1 tot d3, a2, met de eenheid in d2), samengestelde figuur: een L-vorm opdelen in twee rechthoeken voor de oppervlakte en de zes zijden optellen voor de omtrek (d4 tot d8), en alleen een tweede L-vorm (a3). In cm en m, met cm² en m². | Samengestelde figuren uit meer dan twee stukken, en "omstructureren" in de zin van verschuiven (een stuk afknippen en elders aanleggen): de les deelt alleen op. In de L-vormen staan alle zes maten: een ontbrekende maat zelf afleiden (9 − 4 = 5) komt alleen in een gekende fout van d6 voor. Het woord "omstructureren" staat niet in de les (zie keuzes). |

Doelcodes per stap (elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| r1 tot r7, m1 tot m5, d1, f2, t1 | 2.3.12 (de formules in woorden afleiden en kennen) |
| instap, m3, m4, d1 tot d8, f1, f3, a1 tot a4, t1 | 2.3.18 (berekenen) |

## Opbouw (28 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | Omtrek van een rechthoek van 8 cm bij 3 cm (twee maten): 22. Geen hints: zo werkt de speler bij de instap (net als in de andere lessen; het controlescript meldt het als aandachtspunt). |
| Kijk mee: op een rooster (`kijk`) | `rooster` | 7 | Een rechthoek van 6 cm bij 4 cm op een rooster van hokjes van 1 cm. De rand volgen (geel) en de zijden tellen: 6 + 4 + 6 + 4 = 20 cm. Eén geel hokje: 1 cm lang en 1 cm breed, een vierkante centimeter, 1 cm² (r4). De hokjes van de eerste rij tellen (1 tot 6, r5), de rijen tellen (1 tot 4): 4 × 6 = 24 cm². Keuzevraag over het verschil tussen omtrek en oppervlakte, met klasmoment. |
| Kijk mee: alleen de maten (`kijk`) | `kijk` | 5 | Dezelfde rechthoek zonder rooster, met maar twee maten (basis 6 cm, hoogte 4 cm). Overstaande zijden zijn even lang; omtrek 20 cm; oppervlakte basis × hoogte: 6 × 4 = 24 cm², met de zin dat 6 × 4 en 4 × 6 allebei 24 geven. Open waaromvraag: waarom mag je basis × hoogte rekenen? |
| Doe mee (`doe`) | `doe` | 8 | Vierkant met zijde 7 cm: de leerkracht doet de omtrek (7 + 7 + 7 + 7 = 28, korter 4 × 7 = 28, allebei op het bord); de leerling kiest de eenheid van de oppervlakte (keuze) en rekent ze (49). Dan een speelplaats in de vorm van een L (in m): de leerkracht deelt ze op in A en B met een gele lijn; de leerling leest de maten van A en B zelf af op de figuur en rekent A (24), B (15), samen (39) en de omtrek van de L (30). |
| Zoek de fout (`fout`) | `fout` | 3 | Jonas: de omtrek van een moestuin van 9 m bij 5 m, hij schreef 9 + 5 = 14 m (maar twee zijden). Keuze met vier opties en klasmoment, daarna zelf verbeteren (28). |
| Alleen (`alleen`) | `alleen` | 5 | Oppervlakte rechthoek 9 cm bij 6 cm (54), omtrek vierkant met zijde 6 m (24), oppervlakte van een L op haar kop (23), omtrek sportveld 25 m bij 12 m (74), elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij het vierkant doet de leerkracht de omtrek en de leerling de eenheid en de oppervlakte. Bij de L doet de leerkracht
alleen nog het nieuwe (opdelen), de leerling rekent alle vier de uitkomsten. In Alleen staat geen opdeellijn meer: de leerling
kiest zelf waar.

Terugblik (t1): op het bord 1. Omtrek: de weg rond de figuur. Tel alle zijden op. Schrijf cm of m. 2. Oppervlakte: de plaats
binnenin. Reken basis × hoogte: cm² of m². 3. Een vierkant: omtrek is 4 × de zijde. 4. Een L-vorm? Deel ze op in rechthoeken.
Tel de stukken op.

## Variatie tussen de opgaven

| Opgave | Vraag | Uitkomst | Bijzonder |
|---|---|---|---|
| Rechthoek 8 cm × 3 cm (instap) | omtrek | 22 cm | twee maten |
| Rechthoek 6 cm × 4 cm (kijk, rooster en maten) | omtrek en oppervlakte | 20 cm en 24 cm² | van hokjes tellen naar basis × hoogte; omtrek en oppervlakte na elkaar; de oppervlakte is groter dan de omtrek maar dat zegt niets (andere eenheid) |
| Vierkant met zijde 7 cm (doe) | omtrek, eenheid, oppervlakte | 28 cm, cm², 49 cm² | één maat; omtrek als 4 × de zijde; de eenheid als keuze |
| L-vorm in m (doe) | oppervlakte A, B, samen; omtrek | 24, 15, 39 m²; 30 m | opdelen; de opdeellijn telt niet mee in de omtrek |
| Rechthoek 9 m × 5 m (fout) | omtrek | 28 m (Jonas: 14 m) | maar twee zijden opgeteld |
| Rechthoek 9 cm × 6 cm (alleen) | oppervlakte | 54 cm² | twee maten; maal de grootste tafel van de les |
| Vierkant met zijde 6 m (alleen) | omtrek | 24 m | één maat; context (rand rond een grasveld) |
| L op haar kop in cm (alleen) | oppervlakte | 23 cm² | andere stand van de L; geen lijn getekend; twee manieren van opdelen (7 × 2 + 3 × 3, of 3 × 5 + 4 × 2) |
| Rechthoek 25 m × 12 m (alleen) | omtrek | 74 m | grotere getallen; context (omheining) |

Gekende fouten (de typische fouten uit de opdracht): omtrek en oppervlakte verwisseld (d3 28, d5 20, d8 39, f3 45, a1 30, a2 36,
a3 24, a4 300), maar twee zijden opgeteld (a2 12, f3 14, a4 37), bij de oppervlakte opgeteld in plaats van vermenigvuldigd (d3 14,
d5 10, d6 8, a1 15). Bij de L: de opdeellijn meegeteld in de omtrek (d8 33), de hele rechthoek rond de L (d7 54, a3 35), een stuk
twee keer geteld (a3 29), de hele onderkant van 9 m als basis van A of B (d5 54, d6 27), B van A afgetrokken (d7 9). Cm waar cm² hoort: de keuze in d2
en de afleider "m²" in f2 (de eenheid wordt nooit getypt).

## Rekencontrole

Elke figuur staat in de generator één keer, met haar hoekpunten in cm of m. Daaruit rekent hij de zijden (alleen horizontaal en
verticaal), de omtrek als som van de zijden en de oppervlakte met de formule van de schoenveter, los van elke opdeling. De
opdelingen van de L worden daartegen nagerekend (24 + 15 = 39; 54 − 15 = 39; 14 + 9 = 23; 15 + 8 = 23; 35 − 12 = 23), en de
tekening komt uit dezelfde punten op schaal: elke maat bij een zijde is de echte lengte, en de lengte in pixels is lengte × schaal
(geassert). Elke rekenzin in de uitleg, de hints en op het bord wordt gebouwd uit de getallen (`som_zin`, `maal_zin`), elke
antwoordsleutel vergeleken met de berekening, elke gekende fout nagerekend volgens de fout die haar uitleg noemt (twee zijden,
opgeteld in plaats van vermenigvuldigd, de omtrek of de oppervlakte in plaats van de andere, de opdeellijn erbij, de hele
rechthoek, het hoekje dubbel). Daarna leest de generator elke rekenregel en elke maat terug van het bord (via de element-id's) en
vergelijkt ze, en kijkt hij na dat elk punt in de veilige zone ligt. Slotregel:

> Nagerekend: 55 sommen (omtrek, oppervlakte en rekenzinnen), 11 antwoordsleutels, 22 gekende fouten en 12 figuren op schaal;
> 111 bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven: public/basis/bordlessen/omtrek-en-oppervlakte.json

De rekencontrole van de app (`rekenfouten`) vindt 43 rekenzinnen in de les en geen enkele foute: er is geen
`omtrek-en-oppervlakte.bewust-fout.json`. Het werk van Jonas (9 + 5 = 14 m) is juist gerekend; zijn fout is dat hij maar twee zijden
optelt, niet een rekenfout. `valideerBordles`: 0 fouten. Het controlescript: in orde, met één aandachtspunt (de instapvraag heeft
geen hint, zoals in de andere lessen). De bordkijker: 29 stappen, 45 beelden, 0 fouten, 0 waarschuwingen.

## Het bord

- **Figuren op schaal**, als veelhoek in wit krijt, de maten in blauw (grootte 26) buiten de figuur naast het midden van de zijde.
  Schaal: 40 per cm voor de rechthoek op het rooster (een hokje is 40 op 40), 30 voor de meeste figuren, 34 voor de L in Alleen
  en 12 voor het sportveld van 25 m. De schalen verschillen tussen de opgaven; binnen een figuur kloppen ze.
- **Het rooster**: 5 + 3 dunne witte lijnen (dikte 1) binnen de rechthoek, zodat de hand niet te veel moet tekenen.
- **Kleur per begrip** (§ 2): wit de opgave en het woord voor de rekenregel ("Omtrek:", "Oppervlakte:"), blauw de maten en in de
  terugblik de tweede regels, groen de rekenzin met de uitkomst, geel waar je naar kijkt (de rand die je volgt, de eerste rij
  hokjes met 1 tot 6, de rijnummers 1 tot 4, de overstaande zijden, de opdeellijn en de letters A en B), roze de streep door het
  werk van Jonas. Oranje (onthouden, lenen) komt in deze les niet voor.
- **Rekenregels** staan onder de figuur, links op x 40, met de rekenzin in groen erachter. Wat de leerling zoekt, is de groene
  rekenzin, verborgen tot de invulstap (plaatshouder `?`); het woord ervoor staat er al. Zo verklapt het bord niet of je optelt
  of vermenigvuldigt.
- Bij de oppervlakte op het rooster verdwijnen de gele rand en de vier maten (r4 `vervangt` ze; daarna vervangt de gele eerste rij in r5 het gele hokje): het kind kijkt dan naar de
  binnenkant. De omtrekregel blijft staan.
- Elke nieuwe opgave begint met een leeg bord (d4, a2, a3, a4, t1), via `Bord.leeg` uit `bord.py`.

**Eigen bouwstenen in de generator** (niet in `bord.py`, dat ik niet mocht wijzigen): `figuur` (een veelhoek op schaal uit
hoekpunten in cm of m, met de maten bij de gekozen zijden; de plaats van een maat volgt uit de richting van de zijde, zodat ook
de binnenzijden van een L hun maat in de lege hoek krijgen) en `rooster` (dunne lijnen binnen een rechthoek). Ook `regel` (woord
plus verborgen rekenzin) en `zijden`/`schoenveter` om te rekenen. Ze kunnen naar `bord.py` als andere meetlessen ze nodig hebben.

## Keuzes (zelf beslist)

1. **Twee Kijk-mee-fases met dezelfde rechthoek** (6 cm bij 4 cm), zoals de opdracht vraagt: eerst op het rooster (de weg
   rond de figuur, de hokjes), dan alleen met twee maten. Zo is basis × hoogte een kortere manier van hokjes tellen, geen nieuwe
   regel.
2. **"4 rijen van 6: 4 × 6"** op het rooster en **"basis × hoogte: 6 × 4"** zonder rooster, met in m4 de zin "Dat is hetzelfde."
   Zo staan beide vormen uit de opdracht in de les zonder dat de volgorde verwart.
3. **De eenheid wordt nooit getypt.** Ze staat in het label ("Oppervlakte (in cm²):") en één keer als keuzevraag (d2), vóór de
   invulvraag, want het label van d3 en de rekenregel op het bord verklappen cm² daarna.
4. **In de L-vormen staan alle zes maten.** Een ontbrekende maat zelf zoeken (9 − 4 = 5) is een tweede moeilijkheid bovenop
   het opdelen; ze komt alleen voor in de gekende fout van d6. De "figuur met maar twee maten" uit de opdracht is de rechthoek
   (m1, instap, a1, a4, Jonas).
5. **"Opdelen" in plaats van "omstructureren".** Het doel zegt "via omstructureren"; voor 8- tot 10-jarigen staat in de les en
   in de woordenlijst "opdelen". Verschuiven (een stuk elders aanleggen) zit niet in de les.
6. **De omtrek van de L** wordt in Doe mee gevraagd (d8), niet in Alleen: in Alleen vraagt de L de oppervlakte. De bekende fout
   (de opdeellijn meetellen) staat als gekende fout en in de tekst na een juist antwoord.
7. **Eén foutvoorbeeld**: maar twee zijden optellen. Het is een juiste rekenzin met een foute aanpak, dus geen bewust foute
   rekenzin. De andere typische fouten zitten als gekende fouten en als afleiders in f2 en r7.
8. **De L in Alleen staat op haar kop** (de lange balk bovenaan), zodat het niet dezelfde figuur is als in Doe mee; de uitleg
   zegt het.
9. **Klasmomenten** bij r7, d2, d3, d5, d8 en f2, alleen bij stappen met een vraag.
10. **De instapvraag** heeft geen hints, zoals in de andere lessen.

## Wat een nakijker zeker moet nakijken

- Of "basis" en "hoogte" voor de zijde onderaan en de zijde links duidelijk genoeg zijn, ook waar de uitleg "lang en breed"
  zegt (f1, a4) of "breed en hoog" (d5, d6).
- De L op haar kop in a3: herkent een kind ze als L, en vindt het zonder lijn de twee rechthoeken? De maat "3 cm" van de binnenzijde
  staat iets lager dan het midden, om niet tegen "4 cm" te staan.
- De gekende fout "9" in d7 (B van A afgetrokken): komt die echt voor, of is ze overbodig?
- De verschillende schalen tussen de opgaven (de L in m oogt kleiner dan het vierkant in cm): kan dat een kind in de war brengen?
- Het rooster heeft maar 8 dunne lijnen: zijn de hokjes op een tablet goed te zien, en leest een kind de gele cijfers 1 tot 6 in de
  hokjes van de eerste rij?

## Na de nakijkronde (17 december 2026)

De nakijker vond geen foute som, sleutel of afleider en gaf zeven kleinere punten. Per punt besliste de hoofdsessie; zo is het
verwerkt:

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | m5 schreef 4 × 6 waar m4 en het bord basis × hoogte = 6 × 4 tonen | m4 zegt nu uitdrukkelijk: "6 × 4 en 4 × 6 geven allebei 24: de volgorde maakt niet uit." Het modelantwoord van m5 gebruikt de volgorde basis × hoogte (6 × 4 = 24). |
| 2 | d5 en d6 gaven de maten al in woorden | De uitleg zegt nu "Lees de maten af op de figuur"; de maten staan alleen nog in hint 2. Hint 1 van d6 wijst naar de zijde bovenaan B, zonder de maat. De gekende fout 27 in d6 (de onderkant van 9 m als basis van B) past nu echt en blijft; d5 kreeg dezelfde fout erbij: 54 (9 × 6). |
| 3 | Een eenheid in het invulveld | Niets in de les: de hoofdsessie lost dat op in de speler. |
| 4 | r4 deed te veel | Gesplitst: r4 markeert één hokje in geel met "1 cm²" ernaast (het woord vierkante centimeter en de notatie), r5 kleurt de eerste rij en telt 1 tot 6 (de rij vervangt het gele hokje). De oude r5 en r6 heten nu r6 en r7. De les heeft nu 28 stappen. |
| 5 | d1: de optelling stond niet op het bord | Op het bord nu twee regels: "Omtrek: 7 + 7 + 7 + 7 = 28 cm" en "Korter: 4 × 7 = 28 cm". De regel van d3 schoof naar onder (y 450). |
| 6 | d2 droeg doel 2.3.12 | d2 draagt nu 2.3.18 (de oppervlakte van een vierkant berekenen, met de juiste eenheid). Beide doelen blijven gedekt (2.3.12 in 15 stappen, 2.3.18 in 18). |
| 7 | De juiste optie was telkens de langste (r7, f2) | De opties zijn nu ongeveer even lang: in r7 werden de twee afleiders langer, in f2 werd de juiste optie korter ("Hij telde maar twee van de vier zijden op.") en de afleiders langer. |

Controles daarna: de generator (slotregel hierboven, 0 fouten), het controlescript "in orde" (met hetzelfde ene aandachtspunt
over de instapvraag), de bordkijker 29 stappen, 45 beelden, 0 fouten, 0 waarschuwingen; de gewijzigde bordstanden (r4, r5, d1,
d3) zijn bekeken.
