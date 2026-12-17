# Bordles "Een procent van een getal nemen": verantwoording

Les: `public/basis/bordlessen/procent-van-een-getal.json` (soort `bordles`, 5de en 6de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver als les 12 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-4). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/procent-van-een-getal.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON. In het register
(`src/lib/basis/bordlessen.ts`): leerjaren L5 en L6, ondertitel "wiskunde, 5de en 6de leerjaar" (de hoofdsessie zet de les erin).

## Doelen

Set `ODS_3407` (Lager Onderwijs 6de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3407.json`, subthema
"Bewerkingen met breuken en procenten". Geen van de twee doelen heeft onderdelen of een `extra.uitbreiding_op_doelzin`.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93316 | 2.2.13 | De leerling kent een procent van een getal als een vermenigvuldigingsfactor [I]. | Procent als "per honderd", als breuk met noemer 100 en als kommagetal (25 % = 25/100 = 0,25); "van" wordt "maal": 25 % van 80 = 0,25 × 80 = 20, met 0,25 als vermenigvuldigingsfactor (g5, g6). De leerling zet zelf een procent om in de vermenigvuldigingsfactor (d4: 0,75) en rekent ermee (d7: 0,12 × 300). Open waaromvraag (g8) en de terugblik (t1). Procent als "per honderd" (honderdveld, v1 tot v5) is voorkennis en staat bij 2.2.18. | Procenten boven 100 % of een factor groter dan 1, en een procent als factor bij een toename of afname (bv. × 0,75 voor de nieuwe prijs na 25 % korting). |
| 93321 | 2.2.18 | De leerling kan een procent van een getal nemen. | Een procent van een natuurlijk getal nemen langs drie wegen: met de handige procenten (50, 25, 10, 1 %, en 75 % als 3 keer 25 %), via 1 % (deel door 100, dan maal het procent) en met de vermenigvuldigingsfactor. Ook 100 % (alles), een uitkomst met een komma (15 % van 50 = 7,5) en twee contexten (korting in een winkel, een deel van de klas). | Een procent van een kommagetal of van een breuk, procenten met een komma (bv. 2,5 %), en het omgekeerde (welk procent is 20 van 80? of: 20 is 25 %, hoeveel is alles?). De nieuwe prijs na korting wordt alleen getoond (naJuist van a3), niet gevraagd. |

Doelcodes per stap (in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| g5, g6, g8, d4, d7, t1 | 2.2.13 (het procent als vermenigvuldigingsfactor) |
| instap, v1 tot v5, g1 tot g4, g6, g7, d1 tot d3, d5 tot d7, f1 tot f3, a1 tot a4, t1 | 2.2.18 (een procent van een getal nemen) |

g5 draagt alleen 2.2.13 (het procent omzetten in de factor 0,25, nog zonder een procent van een getal te nemen). De tabel van de
handige procenten (g7) draagt alleen 2.2.18: daar deel je door 2, 4, 10 of 100, het procent wordt er geen factor.

## Opbouw (28 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 30 % van 90 = 27. Geen hints: zo werkt de speler bij de instap (zie keuzes). |
| Kijk mee: honderd hokjes (`kijk`) | `veld` | 5 | Concreet. Een honderdveld van 100 hokjes: alles is 100 %; 25 hokjes kleuren is 25 % = 25/100; het hele veld wordt de klaskas van 80 euro, 1 hokje is 1 %: 80 : 100 = 0,8; 25 hokjes: 25 × 0,8 = 20, dus 25 % van 80 = 20. Keuzevraag "waarom deel je door 100, en niet door 25?" met klasmoment. |
| Kijk mee: getallenlijn en rekenzin (`kijk`) | `lijn` | 8 | Dezelfde opgave als schema en als notatie: een dubbele getallenlijn (0 % en 100 % boven 0 en 80; 50 % is de helft: 40; 25 % is een vierde: 20), dan de twee wegen in rekenzinnen: weg 1 via 1 % (g4), weg 2 in twee stappen: eerst 25 % = 25/100 = 0,25 (g5), dan "van" wordt "maal": 25 % van 80 = 0,25 × 80 = 20 met de vermenigvuldigingsfactor 0,25 (g6). Daarna de tabel van de handige procenten (g7, ook waarom 10 % een tiende is) en een open waaromvraag (g8). |
| Doe mee (`doe`) | `doe` | 7 | 75 % van 40 met de getallenlijn: de leerling zegt wat bij 100 % hoort (40), de leerkracht doet 25 % (10), de leerling doet 75 % (30) en zet 75 % om in de factor 0,75. Dan 12 % van 300 via 1 %: de leerkracht zegt alleen de aanpak, de leerling rekent 1 % (3), 12 % (36) en controleert met de factor (0,12 × 300 = 36). |
| Zoek de fout (`fout`) | `fout` | 3 | Sem rekende 20 % van 60 als 60 : 20 = 3 (delen door het procent). Keuze met vier opties en klasmoment, daarna zelf verbeteren (12). |
| Alleen (`alleen`) | `alleen` | 5 | 10 % van 450 = 45, 15 % van 50 = 7,5, de korting op een trui van 40 euro bij 25 % korting (10), 35 % van 20 kinderen met de fiets (7), elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij 75 % van 40 doet de leerkracht nog de handige stap (25 %) en tekent de getallenlijn; de leerling doet 100 %, 75 %
en de factor. Bij 12 % van 300 zegt de leerkracht alleen nog "eerst 1 %" en schrijft de factor 0,12 op; de leerling doet alle
rekenwerk. Van concreet naar notatie: honderdveld (veld), dubbele getallenlijn (g1 tot g3, d1 tot d3), rekenzinnen (g4 en
verder).

Terugblik (t1): 1. Procent betekent per honderd. 2. 50 % is de helft, 25 % een vierde, 10 % een tiende, 1 % een honderdste.
3. Anders: zoek eerst 1 % (deel door 100). Neem dan het procent keer 1 %. 4. Of: zet het procent om in een kommagetal en
vermenigvuldig: 25 % van 80 = 0,25 × 80 = 20. 5. De korting is niet de nieuwe prijs.

## Variatie tussen de opgaven

| Opgave | Uitkomst | Weg | Bijzonder |
|---|---|---|---|
| 30 % van 90 (instap) | 27 | vrij | geen handig procent |
| 25 % van 80 (kijk, honderdveld en getallenlijn) | 20 | via 1 %, handig (een vierde) en de factor 0,25 | de tussenstap 1 % = 0,8 is een kommagetal, de uitkomst niet |
| 75 % van 40 (doe) | 30 | handig: 3 keer 25 %; dan de factor 0,75 | 100 % is alles (40) |
| 12 % van 300 (doe) | 36 | via 1 % (3), controle met de factor 0,12 | geen handig procent |
| 20 % van 60 (fout) | 12 (Sem: 3) | 2 keer 10 % | delen door het procent |
| 10 % van 450 (alleen) | 45 | handig: een tiende | de fout "10 % is 10" |
| 15 % van 50 (alleen) | 7,5 | via 1 % (0,5) of 10 % + 5 % | de enige uitkomst met een komma |
| 25 % korting op 40 euro (alleen) | 10 | handig: een vierde | context winkel; gevraagd is de korting, de nieuwe prijs (30) is een gekende fout |
| 35 % van 20 kinderen (alleen) | 7 | 3 keer 10 % plus 5 % | context klas; het deel dat niet fietst (13) is een gekende fout |

## Rekencontrole

De generator rekent exact met breuken (`fractions.Fraction`). Elke rekenzin in de tekst en op het bord wordt gemaakt met
`gelijk(...)`, die elke kant van de zin narekent (bv. `25 % van 80`, `0,25 × 80` en `20`) en faalt als één kant niet klopt; een
getal in een rekenzin is dus altijd uitgerekend, nooit getypt. Elke antwoordsleutel wordt vergeleken met de berekening (ook in de
vorm zoals de leerling typt: 7,5 met een komma, zonder spatie). Elke gekende fout wordt nagerekend volgens de fout die haar uitleg
noemt: delen door het procent (300 : 12 = 25, 40 : 25 = 1,6, 60 : 20 = 3), het procent als getal (10, 100), aftrekken in plaats
van een procent nemen (440, 35, 15, 40), niet delen door 100 (700, 1 200, 3 600), 1 % als een tiende (15 × 5 = 75), wat
overblijft in plaats van het deel (de nieuwe prijs 30, de 13 kinderen die niet fietsen), en de gemengde fouten van de doe-fase
(0,4, 10, 120, 30, 15, 360, 7,5, 6). Daarna leest de generator de getallen terug van het bord (de getallenlijnen: elk getal staat
onder zijn procent en is dat procent van het geheel; de opgaven en uitkomsten in Alleen; de breuken; de tabel), controleert dat
elke verborgen tekst bij de eigen invulstap hoort, en dat elk punt in de veilige zone ligt. Slotregel:

> Nagerekend: 9 opgaven, 55 rekenzinnen (elke kant exact), 12 antwoordsleutels, 28 gekende fouten en 17 getallen en zinnen op het
> bord; 139 bordelementen in de veilige zone; 28 stappen en de instapvraag. Alles klopt (0 fouten). Geschreven:
> public/basis/bordlessen/procent-van-een-getal.json

De rekencontrole van de app (`rekenfouten`) vindt geen enkele foute rekenzin: er is geen `procent-van-een-getal.bewust-fout.json`.
Het werk van Sem staat als "20 % van 60", "60 : 20 = 3" (een deling die klopt) en "Antwoord: 3" op het bord, nooit als foute
rekenzin. `valideerBordles`: 0 fouten. De bordkijker: 29 stappen (met de instapvraag), 46 beelden, 0 fouten, 0 waarschuwingen.

## Het bord

- **Eigen bouwstenen** (in de generator, niet in `bord.py`): een honderdveld (10 op 10 hokjes van 26, wit krijt, links op het
  bord), een gekleurd deel als één gevulde gele veelhoek (twee rijen en nog 5 hokjes), een dubbele getallenlijn (van x 60 voor
  0 % tot x 540 voor 100 %, procenten boven in blauw, getallen onder), en een rekenzin met het antwoord apart: het stuk tot en met
  "=" rechts uitgelijnd, het antwoord groen en links uitgelijnd erachter, zodat het als `?` kan staan zonder dat de generator de
  breedte van de tekst moet kennen.
- Kleur per begrip zoals in § 2: wit de opgave, blauw de procenten op de getallenlijn en de koppen (Weg 1, Weg 2, de tabel), groen
  de uitkomst, geel waar je naar kijkt (de 25 gekleurde hokjes, het procent in een context, "De vermenigvuldigingsfactor is
  0,25", de rekenzin in de terugblik), roze de controle (d7), de strepen door het werk van Sem en de regel over korting. Oranje
  (wat je onthoudt, leent of inwisselt) komt in deze les niet voor. Het kader rond 1 hokje in v3 is geel (waar je naar kijkt);
  het staat rechtsonder, buiten de gele hokjes van 25 %, en valt daar goed op.
- Breuken (25/100, 75/100, 12/100) staan op het bord als teller, breukstreep en noemer (`breuk` uit `bord.py`); in de lopende
  uitleg staat 25/100.
- Elke nieuwe opgave begint met een leeg bord (g4, g7, d5, a2, a3, a4, t1); in g5 en g6 blijft weg 1 staan boven weg 2.
- Niets verklappen: wat de leerling zoekt, staat als `?` (of als de rekenzin met `?` op het einde) met `verborgenTot`. In Alleen
  staat alleen de opgave met een `?`, geen tussenstap.

## Keuzes (zelf beslist)

1. **Twee Kijk-mee-fases met dezelfde opgave** (25 % van 80), zoals de optel- en aftrekles: eerst concreet (honderdveld), dan
   schema (dubbele getallenlijn) en notatie (twee wegen). Het honderdveld in plaats van een strook van 100 hokjes: 100 hokjes op
   één rij worden op het bord te smal (5 eenheden per hokje).
2. **Geld als context in Kijk mee** (de klaskas van 80 euro): 1 hokje is dan 0,8 euro, en dat kan een kind zich voorstellen
   (80 cent). Bij knikkers of kinderen zou 1 hokje 0,8 knikker zijn.
3. **Weg 1 en weg 2 allebei**, met dezelfde uitkomst, en in Doe mee de ene weg als controle van de andere (d4, d7). De opdracht
   vraagt de factor uitdrukkelijk (2.2.13).
4. **Eén foutvoorbeeld**: delen door het procent (60 : 20 = 3), want dat is de fout waar een kind een juiste rekenzin opschrijft
   en toch fout uitkomt. De andere typische fouten zitten als gekende fouten: 10 % van een getal is 10 (a1), delen door 25 bij
   25 % (a3: 40 : 25 = 1,6; d5 en d6: 300 : 12), de korting en de nieuwe prijs (a3: 30), en verwant: het deel en de rest (a4: 13).
5. **De korting wordt gevraagd, niet de nieuwe prijs**, zoals de opdracht voorstelt; de uitleg zegt het, het label is "De korting
   in €:", en de nieuwe prijs staat in de tekst na een juist antwoord en in de terugblik.
6. **Antwoorden zijn getallen.** Het teken € staat in het label (a3), "kinderen" ook (a4). Typt een kind 7.5 met een punt, dan
   telt de speler dat als 7,5 (juist), dus daar is geen gekende fout voor nodig. Een kommagetal komt maar één keer als uitkomst
   voor (7,5); als factor of tussenstap vaker (0,8, 0,75, 0,12, 0,5).
7. **75 % als 3 keer 25 %** (g7, d3) in plaats van "100 % min 25 %"; de derde hint van d3 noemt die tweede weg.
8. **Klasmomenten** bij v5, d3, d5 en f2 (overleggen, wisbordje), alleen bij stappen met een vraag.
9. **De instapvraag** heeft geen hints (zo werkt de speler bij de instap, net als in de aftrekles); het controlescript meldt dat
   als aandachtspunt.
10. **Wat de les niet vraagt**: het omgekeerde (welk procent?), procenten boven 100 % en de factor voor de nieuwe prijs (× 0,75).
    Dat past niet in één les van 15 tot 20 minuten en hoort bij een vervolg.

## Na de nakijkronde (17 december 2026)

De nakijker vond geen rekenfout en geen foute sleutel. De hoofdsessie besliste over negen punten; zo zijn ze verwerkt:

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | Een uitleg bij een gekende fout gaf soms het antwoord | d1 ("100", "0,4": geen 40 meer), d3 ("120": geen 10 meer), d4 ("75": geen 0,75), f3 ("1200": geen 12), a3 ("30": geen 10), a4 ("13": geen 7; "700": geen 7). Alle andere gekende fouten nagelopen: ze noemen hoogstens een tussenstap of de volgende bewerking. |
| 2 | Alleen de laatste hint mag het antwoord geven | d1 hint 2 is nu "100 % is alles. Kijk naar de titel van het bord." De andere hints nagelopen: in orde. |
| 3 | g5 was te dicht | Gesplitst in g5 (25 % = 25/100 = 0,25) en g6 ("van" wordt "maal": 25 % van 80 = 0,25 × 80 = 20, en "De vermenigvuldigingsfactor is 0,25"). De rij 25/100 × 80 = 20 is weg. De uitleg volgt het bord en zegt "25 % is hier de vermenigvuldigingsfactor 0,25". |
| 4 | Terugblik | Regel 3 eindigt met "Neem dan het procent keer 1 %."; regel 4 is "Of: zet het procent om in een kommagetal en vermenigvuldig:" met de rekenzin eronder. Negen regels, binnen het bord. |
| 5 | Een eenheid in het invulveld | De hoofdsessie lost dat op in de speler; niets veranderd in de les. |
| 6 | Doelcodes | 2.2.13 weg bij v1, v2, v5 en f2 (nu 2.2.18), en bij de tabel van de handige procenten (g7: delen, geen factor). 2.2.13 staat nu bij g5, g6, g8, d4, d7 en t1. |
| 7 | 10 % afleiden | g7 zegt nu "10 hokjes van de 100 is een tiende; 10 keer 10 % is 100 %." |
| 8 | Keuzeopties | v5 en f2: alle opties ongeveer even lang en elk met een reden; de afleiders blijven ondubbelzinnig fout (v5: "altijd door 100 delen", "door het grootste getal delen"; f2: "60 : 20 fout", "60 − 20", "een komma vergeten"). |
| 9 | Het oranje kader in v3 | Nu geel (waar je naar kijkt). Het hokje rechtsonder ligt buiten de gele 25 % en valt goed op (bekeken in de bordkijker). |
| 10 | f1 eindigt met een vraag | "Klopt zijn som? Of is het de verkeerde som?" |

## Wat een nakijker zeker moet nakijken

- De taal voor 10- tot 12-jarigen in de langere uitleg van v3, g3, g6 en g7 (veel getallen in één stap).
- Of "het woordje van wordt maal" (g5 tot g8, t1) wiskundig netjes genoeg is voor 2.2.13.
- d1 vraagt "100 % van 40" terwijl de 40 al in de titel staat: bedoeld als eenvoudige eerste stap (100 % is alles).
- a2 (15 % van 50 = 7,5): de eerste hint stuurt naar 1 %; de derde hint geeft ook de weg 10 % + 5 %.
- De gekende fout "1,6" in a3 (40 : 25): typt een kind dat echt, of eerder "16"?
- f2, de afleider "Hij vergat een komma: het moest 0,3 zijn": aannemelijk genoeg, en ondubbelzinnig fout?
