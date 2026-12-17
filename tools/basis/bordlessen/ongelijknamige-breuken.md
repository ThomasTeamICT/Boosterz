# Bordles "Ongelijknamige breuken optellen en aftrekken": verantwoording

Les: `public/basis/bordlessen/ongelijknamige-breuken.json` (soort `bordles`, 5de en 6de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver, als les 11 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-4). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/ongelijknamige-breuken.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON. Het register
(`src/lib/basis/bordlessen.ts`) kent de les nog niet: de hoofdsessie zet ze erin (leerjaren L5 en L6, ondertitel "wiskunde, 5de
en 6de leerjaar", doelen 93317 en 93318 uit `ODS_3407`).

## Doelen

Set `ODS_3407` (Lager Onderwijs 6de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3407.json`.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93317 | 2.2.14 | De leerling kent een schematische voorstelling voor de oplossingsstrategie van onderstaande bewerkingen met breuken [I]: (uitbreiding op de doelzin:) natuurlijk getal x breuk; breuk x natuurlijk getal; breuk x breuk; breuk : natuurlijk getal; de drie basisregels die bovenstaande regels samenvatten [I/F]: optellen en aftrekken van (on)gelijknamige breuken; breuk x breuk; breuk : breuk. | Alleen het deel **optellen en aftrekken van (on)gelijknamige breuken**: de strook als schematische voorstelling (twee even lange stroken onder elkaar, 1/2 = 2/4, een strook in twaalfden waarop derden en vierden allebei passen: s1 tot s7), de notatie verwijst daar telkens naar (n3, de waaromvraag n6), en de basisregel staat in de terugblik (t1). | Alle andere bewerkingen uit de uitbreiding: natuurlijk getal × breuk, breuk × natuurlijk getal, breuk × breuk, breuk : natuurlijk getal, breuk : breuk. Aftrekken toont de les niet op een strook (alleen optellen), wel in de notatie. |
| 93318 | 2.2.15 | De leerling kan bij breuken waarbij de noemer beperkt is tot en met 20 of breuken die te vereenvoudigen zijn tot deze breuken ongelijknamige breuken optellen en aftrekken. | Optellen en aftrekken van ongelijknamige breuken met noemers tot en met 20: gelijknamig maken met het kleinste gemeenschappelijk veelvoud, ook als het kleiner is dan het product (4 en 6 geeft 12 in Doe mee; 6 en 9 geeft 18, door de leerling zelf gezocht in a2a), de ene noemer een veelvoud van de andere en geen van beide, aftrekken, vereenvoudigen (3/6 = 1/2, 10/12 = 5/6), een uitkomst groter dan 1 (22/15), de grens 20 (17/20). | Breuken die pas na vereenvoudigen een noemer tot 20 krijgen (bv. 6/30 + 1/4): niet geoefend. Gemengde getallen (1 7/15) schrijft de les niet; ze zegt alleen dat 22/15 meer is dan 1 geheel. |

Doelcodes per stap (in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| s1 tot s7, n3, n6, t1 | 2.2.14 (de strook als schematische voorstelling, de basisregel) |
| instap, n1 tot n6 (met n5b), d1 tot d8, f1 tot f3, a1, a2a, a2b, a3, a4, t1 | 2.2.15 (ongelijknamige breuken optellen en aftrekken) |

## Opbouw (31 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 1/2 + 2/5 = ?/10, het label zegt "Typ alleen de teller" (antwoord 9). Geen hints en geen gekende fouten, zoals in de voorbeeldles (zo werkt de speler bij de instap). |
| Kijk mee: stroken (`kijk`) | `stroken` | 7 | 1/2 + 1/4 op twee even lange stroken: de halve strook in vierden verdelen (oranje lijnen), 1/2 = 2/4, samen 3/4 op een groene strook. Dan 2/3 + 1/4: de lijnen van derden en vierden vallen niet samen, elke strook in twaalfden (oranje), 2/3 = 8/12 en 1/4 = 3/12, samen 11/12. Waaromvraag (keuze, "waarom twaalfden?") met klasmoment. |
| Kijk mee: met breuken (`kijk`) | `notatie` | 7 | Dezelfde som 2/3 + 1/4 in de notatie: ongelijknamig; de veelvouden van 3 en 4 (12 in een geel kader); 2/3 = 8/12 (× 4) en 1/4 = 3/12 (× 3) in oranje; 8 + 3 = 11, de noemer blijft, 11/12 in groen (n5); vereenvoudigen kan niet (n5b); open waaromvraag "waarom ook de teller maal 4?". |
| Doe mee (`doe`) | `doe` | 8 | 3/4 − 1/6: de leerkracht zoekt de noemer (12) en schrijft de noemers; de leerling maakt 3/4 (9) en 1/6 (2) gelijknamig en trekt de tellers af (7). Dan 1/6 + 1/3: de leerling kiest de noemer (6), maakt 1/3 gelijknamig (2), telt de tellers op (3) en vereenvoudigt 3/6 tot 1/2 (de noemer 2; het getal waardoor je deelt zoekt de leerling zelf, hint 1 en 2 helpen). |
| Zoek de fout (`fout`) | `fout` | 3 | Jonas: 1/3 + 1/2, hij kwam 2/5 uit (tellers bij tellers, noemers bij noemers). Keuze met vier opties en klasmoment, daarna zelf verbeteren (?/6: 5). |
| Alleen (`alleen`) | `alleen` | 6 | 3/5 + 1/4 = 17/20; 5/6 − 2/9 in twee stappen: eerst de kleinste gemeenschappelijke noemer (a2a: 18, op het bord ?/?), dan de teller (a2b: ?/18, 11); 3/4 + 1/12 = 5/6 (de noemer van de vereenvoudigde uitkomst), 2/3 + 4/5 = 22/15, elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij de eerste som in Doe mee doet de leerkracht het zoeken van de noemer (het nieuwe uit Kijk mee) en de leerling de
drie getallen die daarna komen. Bij de tweede som kiest de leerling ook zelf de noemer; bij het vereenvoudigen (dat in Kijk
mee enkel genoemd werd bij 11/12) zegt de leerkracht wat vereenvoudigen is, het getal zoekt de leerling zelf. Het hulpgetal (× 3, × 2) schrijft de
leerkracht pas in de stap na de vraag (d3, d4, d7), zodat het bord niets verklapt.

Terugblik (t1): op het bord 1. Verschillende noemers? Maak de breuken eerst gelijknamig. 2. Zoek een gemeenschappelijke
noemer: een getal in beide tafels, liefst het kleinste. 3. Teller en noemer maal hetzelfde getal: de breuk blijft even groot.
4. Tel de tellers op of trek ze af. De noemer blijft. 5. Vereenvoudig als het kan.

## Variatie tussen de opgaven

| Opgave | Gelijknamig | Uitkomst | Bijzonder |
|---|---|---|---|
| 1/2 + 2/5 (instap) | 5/10 + 4/10 | 9/10 | geen van beide noemers is een veelvoud van de andere |
| 1/2 + 1/4 (stroken) | 2/4 + 1/4 | 3/4 | de ene noemer is een veelvoud van de andere; alleen 1/2 verandert |
| 2/3 + 1/4 (stroken en notatie) | 8/12 + 3/12 | 11/12 | geen veelvoud: beide breuken veranderen; niet te vereenvoudigen |
| 3/4 − 1/6 (doe) | 9/12 − 2/12 | 7/12 | aftrekken; het kleinste gemeenschappelijk veelvoud (12) is kleiner dan 4 × 6 = 24 |
| 1/6 + 1/3 (doe) | 1/6 + 2/6 | 3/6 = 1/2 | veelvoud: 1/6 blijft; vereenvoudigen |
| 1/3 + 1/2 (fout) | 2/6 + 3/6 | 5/6 (Jonas: 2/5) | tellers bij tellers en noemers bij noemers |
| 3/5 + 1/4 (alleen) | 12/20 + 5/20 | 17/20 | de grootste noemer van de les (20, de grens van het doel) |
| 5/6 − 2/9 (alleen) | 15/18 − 4/18 | 11/18 | aftrekken; de leerling zoekt zelf de kleinste gemeenschappelijke noemer, en 18 is kleiner dan 6 × 9 = 54; een teller van twee cijfers |
| 3/4 + 1/12 (alleen) | 9/12 + 1/12 | 10/12 = 5/6 | veelvoud en vereenvoudigen; de leerling typt de noemer van de vereenvoudigde breuk |
| 2/3 + 4/5 (alleen) | 10/15 + 12/15 | 22/15 | de enige uitkomst groter dan 1 |

## Rekencontrole

De generator rekent elke opgave na met exacte breuken (`fractions.Fraction`): het kleinste gemeenschappelijk veelvoud (en dat het
hoogstens 20 is), elke gelijknamige breuk (even groot als de oorspronkelijke), de teller van de uitkomst, de vereenvoudigde
breuk en de waarde van de hele som. Elke antwoordsleutel wordt vergeleken met die berekening. Elke gekende fout wordt nagerekend
volgens de fout die haar uitleg noemt: tellers bij tellers (`fout_teller_bij_teller`: 2, 2, 2, 4, 3, 6), de noemer veranderen en
de teller niet (`fout_alleen_noemer`: 3, 1, 1), bij teller en noemer optellen in plaats van vermenigvuldigen
(`fout_optellen_ipv_maal`: 11, 7, 4), maar één breuk gelijknamig gemaakt (3, 4, 13, 8, 13, 1, 14), opgeteld in plaats van
afgetrokken (11, 19), de noemers opgeteld (9, 16, 15), een noemer die geen veelvoud van beide is (3 bij d5, 9 bij a2a), niet
vereenvoudigd (12), alleen de teller gedeeld (6), door het verkeerde getal gedeeld (3) of vermenigvuldigd (18), een grotere
gemeenschappelijke noemer (18 bij d5, 54 en 36 bij a2a), en de hele breuk getypt in plaats van één getal (9/12, 2/12, 7/12,
2/6, 3/6, 1/2, 5/6, 17/20, 11/18, 5/6, 22/15). De generator leest daarna elke
breuk van het bord terug (via de element-id's) en controleert opgave, gelijknamige breuken, uitkomst, vereenvoudigde breuk, de
hulpgetallen (× 4, × 3, × 2), de veelvouden in de lijsten, het werk van Jonas, de stroken (het gekleurde deel tegenover de breuk
ernaast) en dat de breukstreep in Alleen overal even breed is. Slotregel:

> Nagerekend: 12 sommen (elke tussenstap met exacte breuken), 14 antwoordsleutels, 44 gekende fouten en 9 sommen op het bord;
> 257 bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven: public/basis/bordlessen/ongelijknamige-breuken.json

De rekencontrole van de app (`rekenfouten`) vindt 95 rekenzinnen in de les (51 met breuken) en geen enkele foute: er is geen
`ongelijknamige-breuken.bewust-fout.json`. Het werk van Jonas staat alleen als losse breuken op het bord en als "hij kwam 2/5
uit" in de tekst, nooit als foute rekenzin. Labels met een vraagteken (`3/4 = ?/12`) slaat de rekencontrole over; de
generator rekent ze na. `valideerBordles`: 0 fouten. Het controlescript: in orde, met één aandachtspunt (de instapvraag heeft
geen hint, zoals in de voorbeeldles). De bordkijker (met `--streng`): 32 stappen, 51 beelden, 0 fouten, 0 waarschuwingen.

## Het bord

- **Breuken** met een horizontale breukstreep: teller, streep en noemer zijn eigen elementen (grootte 40 in een som, 30 naast een
  strook). De eigen bouwsteen `br` in de generator kan de teller en de noemer elk apart verbergen (d8: 1/? met de noemer
  verborgen; a2a en a2b: eerst de noemer, dan de teller) en kan de streep een vaste breedte geven: in Alleen is de streep van de uitkomst altijd zo breed als voor twee
  cijfers, zodat ze niet verraadt hoe lang de uitkomst is. `breuk` uit `bord.py` verbergt teller en noemer altijd samen; daarom
  de eigen bouwsteen.
- **Een som onder elkaar** (Kijk mee met breuken, Doe mee): drie rijen. Bovenaan de opgave (wit), daaronder "=" en de
  gelijknamige breuken (oranje: wat veranderde; een breuk die niet verandert, zoals 1/6 in d6, blijft wit), onderaan "=" en de
  uitkomst (groen). Tussen de eerste twee rijen staat in blauw het getal waarmee teller en noemer vermenigvuldigd worden (× 4).
  Bij het vereenvoudigen (d8) staat het getal waardoor je deelt niet op het bord: dat zoekt de leerling zelf.
- **De veelvouden** rechts bovenaan in blauw, rechts uitgelijnd zodat de gemeenschappelijke noemer in beide rijen onder elkaar
  staat, met een geel kader (waar je naar kijkt) rond die twee getallen.
- **De strook** (eigen bouwsteen `strook`): 420 breed, deelbaar door 2, 3, 4 en 12; de breuk links, het gekleurde deel duidelijk
  ingekleurd (`vulling: 'sterk'`, 34 % dekkend), zodat je de stukjes kan tellen. De nieuwe verdeling (vierden in de halve strook, twaalfden) staat in oranje lijnen, de nieuwe naam in oranje rechts
  ernaast; de strook met de uitkomst onderaan in groen.
- **Opgave op één rij** (instap, Zoek de fout, Alleen): opgave = ?, met de noemer van de uitkomst zichtbaar en de teller als `?`
  (bij a2a en a3 teller en noemer allebei als `?`). Het werk van Jonas wordt met een roze lijn doorgestreept (f3).
- Elke nieuwe opgave begint met een leeg bord (s4, d5, a2a, a3, a4, t1). Niets verklappen: wat de leerling zoekt staat als `?` met
  `verborgenTot`.
- Nieuwe bouwstenen (in de generator, niet in `bord.py`): `br`, `teken_op` (een + − = op de hoogte van de breukstreep), `hulp`
  (een blauw hulpgetal), `strook`, `fijner` (oranje lijnen die een strook fijner verdelen), `veelvouden` en `kader_rond_laatste`.
  Wie meer breukenlessen maakt (les 6 en 7 van het pakket), kan `br` en `strook` naar `bord.py` halen.

## Keuzes (zelf beslist)

1. **Eén getal per vraag, de noemer staat er al.** Een breuk is twee getallen; de speler vraagt er één. Daarom staat bij elke
   som de noemer van de uitkomst op het bord (?/12) en typt de leerling de teller. Dat verklapt de gemeenschappelijke noemer,
   maar de leerling moet nog altijd zelf gelijknamig maken. Waar het om de noemer zelf gaat, vraagt de les die apart (d5 en a2a: de
   kleinste gemeenschappelijke noemer; a3: de noemer van de vereenvoudigde uitkomst, teller en noemer allebei verborgen).
2. **De hele breuk typen** (17/20 in plaats van 17) is een gekende fout met de uitleg "Goed gerekend! Typ alleen de teller." (zonder het getal)
   Zo verliest een kind dat juist rekende geen poging zonder te weten waarom.
3. **Een grotere gemeenschappelijke noemer** is niet fout gerekend. In d5 vraagt de les uitdrukkelijk de kleinste en a2a vragen uitdrukkelijk
   de kleinste (18, 54 en 36 zijn gekende fouten met "staat in allebei de tafels, maar het is niet de kleinste").
4. **Stroken alleen bij optellen.** De schematische voorstelling toont 1/2 + 1/4 en 2/3 + 1/4; aftrekken komt pas in de notatie
   (3/4 − 1/6), met dezelfde stappen. Zo blijft Kijk mee binnen 14 stappen.
5. **Het kleinste gemeenschappelijk veelvoud met de tafels**: de veelvouden opschrijven tot je een gemeenschappelijk vindt, zoals
   in de meeste Vlaamse methodes. Ontbinden in priemfactoren staat niet in de les.
6. **Vereenvoudigen** wordt in Kijk mee alleen genoemd (11/12 kan niet), in Doe mee uitgelegd en gedaan (3/6 = 1/2) en in Alleen
   één keer gevraagd (10/12 = 5/6). De leerlingen kennen vereenvoudigen normaal al uit het 4de en 5de leerjaar.
7. **Uitkomst groter dan 1** één keer (a4, 22/15), zonder gemengd getal: de tekst na een juist antwoord zegt dat 15/15 één geheel
   is en dat er nog 7/15 bij komt.
8. **Eén foutvoorbeeld** (tellers bij tellers en noemers bij noemers, de meest gekende fout). De twee andere typische fouten
   zitten als gekende fouten met gerichte uitleg: de noemer veranderen maar de teller niet (d2, d3, d6, en "maar één breuk
   gelijknamig" in f3, a1, a2b, a4) en niet vereenvoudigen (d8, a3), en als afleider in f2.
9. **Klasmomenten** bij s7, d2, d5, d7 en f2 (overleggen, wisbordje), alleen bij stappen met een vraag.
10. **De instapvraag** heeft geen hints, zoals in de voorbeeldles; het controlescript meldt dat als aandachtspunt.
11. **Rekenzinnen in de uitleg** in de vaste vorm (2/3 + 1/4 = 8/12 + 3/12 = 11/12), zodat de rekencontrole ze narekent; in
    lopende zinnen ook "een half", "2 vierden", "11 twaalfden".

## Na de nakijkronde (17 december 2026)

De nakijker vond geen enkele rekenfout en elf punten; de hoofdsessie besliste per punt.

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | In Alleen zocht de leerling nergens zelf een gemeenschappelijke noemer | a2 is gesplitst: a2a vraagt de kleinste gemeenschappelijke noemer van 5/6 en 2/9 (18; op het bord ?/?; gekende fouten 54, 36, 15 en 9 zonder het antwoord), a2b de teller (?/18). De gekende fout "33" is weg. De les telt nu 31 stappen plus de instapvraag. De claim over het kleinste gemeenschappelijk veelvoud in de doelentabel klopt nu. |
| 2 | Inkleuring te flets | De gekleurde stukken van de stroken (s1 tot s6) hebben `vulling: 'sterk'`. Op de beelden van de bordkijker zijn 11 van 12 stukjes nu duidelijk te tellen. |
| 3 | d8 verklapte "door 3" | De uitleg zegt alleen nog wat vereenvoudigen is (door hetzelfde getal groter dan 1 delen). Hint 1 vraagt door welk getal je 3 deelt om 1 te krijgen, hint 2 noemt 3, hint 3 geeft de uitwerking. De ": 3" op het bord is weg. |
| 4 | Afleider "verkeerde gemeenschappelijke noemer" in f2 | Nu "Hij koos 12 als gemeenschappelijke noemer." |
| 5 | Label a3 | "De noemer van de vereenvoudigde uitkomst is" |
| 6 | f2 droeg 2.2.14 | Weg; 2.2.14 staat nog in s1 tot s7, n3, n6 en t1. |
| 7 | De juiste optie was de langste (s7, f2) | De opties zijn even lang en gebouwd; de juiste is niet de langste en niet de kortste. De reden staat in de uitleg na de keuze. |
| 8 | Hele breuk in d8; label van de instap | d8 kreeg "1/2" met "Goed gerekend! Typ alleen de noemer." Die uitleg zegt nu nergens meer het getal (ook bij de andere stappen). Het label van de instap zegt "Typ alleen de teller"; de instap krijgt geen gekende fouten. |
| 9 | "eerst in twaalfden" | "daarna in twaalfden" |
| 10 | "door hetzelfde getal delen" | "door hetzelfde getal groter dan 1 delen" (n5b en d8) |
| 11 | Te lange uitleg | s1, s2, s4, s5 en n2 ingekort tot hoogstens 43 woorden; n5 in twee stappen geknipt (n5: de tellers optellen; n5b: vereenvoudigen kan niet). |

Daarnaast (regel B van de nakijkronde: hints 1 en 2 en de uitleg bij een gekende fout geven het antwoord niet): de hints van d5
zeggen niet meer dat 6 de noemer is, de gekende fout 18 bij d5 en 12 bij a3 geven de uitkomst niet meer, en de uitleg bij een
hele getypte breuk noemt het getal niet meer.

## Wat een nakijker zeker moet nakijken

- De sterke inkleuring van de stroken op een echt digibord en een tablet (s3, s6) en de oranje lijnen van de twaalfden (s5).
- Hint 2 van a2a somt de veelvouden van 9 op (9, 18, 27, 36) zonder te zeggen welk het antwoord is: is dat niet te veel hulp?
- n5b is een stap zonder tekening (net als n6): de hand wijst alleen naar 11/12.
- Het teken × in "× 4" en − op het bord valt terug op een ander lettertype dan het krijtschrift; in a2 lijkt het minteken op de
  bordkijker kort. Bekijk het op een echt toestel.
