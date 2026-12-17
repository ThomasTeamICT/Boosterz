# Bordles "Maal en gedeeld door 10, 100 en 1 000": verantwoording

Les: `public/basis/bordlessen/maal-en-gedeeld-door-10.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver als les 4 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-4). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/maal-en-gedeeld-door-10.py`, die de gedeelde
bouwstenen `tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON.
Zusterles van "Cijferend optellen" en "Cijferend aftrekken": dezelfde woorden (eenheden, tientallen, honderdtallen), dezelfde
blokjes (plaat, staaf, blokje in een tabel H T E), dezelfde kolommen (D 250, H 310, T 370, E 430) en kleuren.

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`. Het doel heeft
geen onderdelen en geen `extra.uitbreiding_op_doelzin`; het hangt onder "Bewerkingen", subthema "Hoofdrekenen: handig rekenen".

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93203 | 2.2.21 | De leerlingen kennen een werkwijze voor het vermenigvuldigen met en delen door 10, 100, 1 000 [I]. | De werkwijze met inzicht ([I]): in de positietabel schuift elk cijfer bij × 10 één plaats naar links (het wordt 10 keer meer waard), bij × 100 twee en bij × 1 000 drie; bij gedeeld door evenveel plaatsen naar rechts; een lege plaats krijgt een 0. Opgebouwd vanuit blokjes (elk blokje wordt een staaf, elke staaf een plaat). Alle zes de bewerkingen komen voor (× 10, × 100, × 1 000, : 10, : 100, : 1 000), met natuurlijke getallen tot 10 000 en delingen die opgaan. | Getallen boven 10 000 (de tabel heeft geen kolom TD; 10 000 zelf komt niet voor). Delingen die niet opgaan en kommagetallen (bv. 34 : 10 = 3,4): het doel noemt geen getalbereik, maar de les blijft bij natuurlijke getallen, zoals de opdracht vraagt. Vermenigvuldigen met of delen door andere ronde getallen (20, 300, ...). |

Alle 29 stappen (de instapvraag meegerekend) dragen `2.2.21` in `doelen`: elke stap gaat over die werkwijze.

## Opbouw (28 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 52 × 100 = 5 200 in de positietabel (vier vraagtekens). Geen hints: zo werkt de speler bij de instap. |
| Kijk mee: blokjes (`kijk`) | `blokjes` | 4 | 34 × 10 met staven en blokjes in een tabel H T E: 34 leggen; × 10 is 10 keer zoveel, 10 blokjes naast elkaar (op het bord getekend, in een kader) vormen 1 staaf, dus elk blokje wordt een staaf (4 staven naar de T); elke staaf wordt een plaat (3 platen naar de H; ook hier staan de 10 staven die samen 1 plaat vormen op het bord); er ligt 340, bij de E niets meer, daarom een 0. |
| Kijk mee: de positietabel (`kijk`) | `kijk` | 9 | Dezelfde opgave met cijfers: 34 in de tabel; × 10 met pijlen één plaats naar links; de lege E krijgt een 0 ("Ik plak dus geen 0 achteraan. De 0 komt er omdat de E leeg is."); 34 × 100 = 3 400 (100 is 10 × 10, twee plaatsen, twee lege plaatsen); 5 × 1 000 = 5 000 (drie plaatsen); 3 400 : 100 = 34 (naar rechts, de twee nullen schuiven uit de tabel, en dat mag omdat het nullen zijn; omgekeerd van daarnet); open waaromvraag met klasmoment: waarom staat er bij 34 × 10 een 0 achteraan? |
| Doe mee (`doe`) | `doe` | 7 | 40 × 100 = 4 000: de leerkracht schrijft 40 in de tabel, de leerling zegt hoeveel plaatsen (2); de leerkracht tekent de pijlen en schuift (ook de 0 van 40 schuift mee), de leerling vult de lege plaatsen (0) en leest het getal (4 000). Dan 3 060 : 10 = 306: de leerkracht schrijft het getal, de leerling zegt hoeveel plaatsen (1); de leerkracht schuift alleen de 3, de leerling zegt welk cijfer bij de T komt (de 0 uit het midden) en leest het getal (306); daarna tekent de leerkracht de pijlen en controleert de leerling met maal (306 × 10 = 3 060). |
| Zoek de fout (`fout`) | `fout` | 3 | Lien: 6 000 : 100, zij kwam 6 uit (drie plaatsen geschoven, alle nullen weg). Keuze met vier opties en klasmoment, daarna zelf verbeteren (60). |
| Alleen (`alleen`) | `alleen` | 5 | 260 × 10 = 2 600, 9 000 : 1 000 = 9, ? × 100 = 2 500 (25), 7 × 1 000 = 7 000, elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij de eerste opgave in Doe mee doet de leerkracht het schrijven, de pijlen en het schuiven; de leerling geeft het
aantal plaatsen, het cijfer voor de lege plaatsen en de uitkomst. Bij de tweede opgave schuift de leerkracht nog één cijfer
voor (de 3), de rest doet de leerling zonder pijlen; de pijlen komen pas na het antwoord (d7), samen met de controle.

Terugblik (t1): op het bord 1. × 10: 1 plaats naar links. × 100: 2 plaatsen, × 1 000: 3 plaatsen. 2. Gedeeld door 10, 100
of 1 000: evenveel plaatsen naar rechts. 3. Je plakt geen 0 achteraan: een lege plaats krijgt een 0. 4. Een 0 van het getal
schuift mee.

## Variatie tussen de opgaven

| Opgave | Uitkomst | Plaatsen | Bijzonder |
|---|---|---|---|
| 52 × 100 (instap) | 5 200 | 2 naar links | twee cijfers worden vier |
| 34 × 10 (kijk, blokjes en tabel) | 340 | 1 naar links | de opgave van het inzicht: elk stuk wordt 10 keer meer waard |
| 34 × 100 (kijk) | 3 400 | 2 naar links | 100 is 10 × 10 |
| 5 × 1 000 (kijk) | 5 000 | 3 naar links | drie lege plaatsen |
| 3 400 : 100 (kijk) | 34 | 2 naar rechts | de omgekeerde van 34 × 100; nullen schuiven uit de tabel |
| 40 × 100 (doe) | 4 000 | 2 naar links | **de eigen 0 van het getal schuift mee** (fout: 400) |
| 3 060 : 10 (doe) | 306 | 1 naar rechts | **een 0 in het midden blijft** (fout: 36); controle met maal |
| 6 000 : 100 (fout) | 60 (Lien: 6) | 2 naar rechts | een nul te veel weg: drie plaatsen in plaats van twee |
| 260 × 10 (alleen) | 2 600 | 1 naar links | eigen 0 schuift mee; drie cijfers worden vier |
| 9 000 : 1 000 (alleen) | 9 | 3 naar rechts | drie nullen schuiven uit de tabel; uitkomst van één cijfer |
| ? × 100 = 2 500 (alleen) | 25 | 2 terug naar rechts | de omgekeerde vraag (één keer, zoals gevraagd) |
| 7 × 1 000 (alleen) | 7 000 | 3 naar links | maal 1 000 |

Samen: × 10 (2 keer), × 100 (5), × 1 000 (2), : 10 (1), : 100 (2), : 1 000 (1). De vier typische fouten uit de opdracht
zitten erin: het verkeerde aantal plaatsen (gekende fouten in d1, d3, d4, d7, f3, a1, a2, a3, a4; afleiders in f2), de eigen
nul vergeten (d3 "400", met de naJuist van d3 en a1), een nul te veel of te weinig weg bij delen (Lien, f3 "6" en "600", d6
"36", a2 "90" en "900"), maal en gedeeld door verwisselen (d6 "30 600", a1 "26", a3 "250 000", afleiders in f2).

## Rekencontrole

De generator rekent elke opgave cijfer per cijfer na met dezelfde functie die de pijlen tekent (`schuif`): elk cijfer gaat
`plaatsen(m)` naar links of naar rechts, wat rechts uit de tabel valt moet 0 zijn (de deling gaat op), lege plaatsen worden 0,
en de uitkomst moet gelijk zijn aan n × m of n : m en kleiner dan 10 000. Elke antwoordsleutel wordt vergeleken met die
berekening. Elke gekende fout wordt nagerekend volgens de fout die haar uitleg noemt: het verkeerde aantal plaatsen
(`plaatsen`: 1 en 3 in d1, 2 in d4; `te_veel_of_te_weinig`: 40 000, 30 600, 600, 26 000, 90, 900, 250, 700, 70, en Lien: 6),
de eigen 0 vergeten
(`eigen_nul_vergeten`: 400), alle nullen weg (`alle_nullen_weg`: 36, en Lien: 6), maal en gedeeld door verwisseld
(`verwisseld`: 30 600, 26, 250 000), de cijfers die op een plaats stonden (d2 "4", d5 "6" en "3"), het getal waarmee je
vermenigvuldigt of deelt (100, 10). Daarna leest de generator per opgave
het getal en de uitkomst terug van het bord (via de element-id's) en het teken tussen de rijen, controleert dat elke pijl een
hele aantal kolommen opschuift, telt de blokjes en staven, en controleert dat elk punt in de veilige zone ligt. Slotregel:

> Nagerekend: 14 opgaven cijfer per cijfer geschoven en 1 losse som, 13 antwoordsleutels, 23 gekende fouten en 13 opgaven op
> het bord; 306 bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven:
> public/basis/bordlessen/maal-en-gedeeld-door-10.json

(De 14 opgaven zijn de 12 van de tabel hierboven, de controle 306 × 10 en de controle 2 500 : 100 voor de omgekeerde vraag; de
losse som is 250 × 100 = 25 000 in de gekende fout van a3, die niet in D H T E past.)

De rekencontrole van de app (`rekenfouten`) vindt één foute rekenzin, en die is bewust: het werk van Lien op het bord,
"6 000 : 100 = 6" (f1 tot f3). Ze staat in `maal-en-gedeeld-door-10.bewust-fout.json`. In de tekst naast het bord staat haar
werk alleen als "Zij kwam 6 uit". `valideerBordles`: 0 fouten. Het controlescript: in orde, met één aandachtspunt (de
instapvraag heeft geen hints, zoals in de twee andere lessen). De bordkijker: 29 stappen, 45 beelden, 0 fouten,
0 waarschuwingen.

## Het bord

- **De positietabel** (eigen bouwsteen `tabel` in de generator, niet in `bord.py`): de koppen D H T E in blauw op de vaste
  kolommen, met blauwe hulplijnen tussen de kolommen (x 220, 280, 340, 400, 460, van y 36 tot 272) en een lijn onder de koppen.
  Het getal staat op de bovenste rij (y 140), de uitkomst in groen op de onderste rij (y 250); elk cijfer een eigen
  tekstelement, midden op zijn kolom, grootte 46.
- **Het schuiven**: één oranje pijl per cijfer, van zijn plaats in de bovenste rij naar zijn nieuwe plaats in de onderste rij
  (eigen bouwsteen `pijlen`, uit dezelfde berekening als de controle). Bij delen gaat een 0 die uit de tabel schuift met een
  pijl tot voorbij de E. Het teken (× 100, : 10, ...) staat in oranje links tussen de rijen, zoals de pijlen. Oranje is in het
  pakket "wat je inwisselt": hier het 10 keer meer waard of 10 keer kleiner worden.
- **Een lege plaats die een 0 krijgt**, krijgt in Kijk mee een gele cirkel (geel is "waar je naar kijkt").
- **De notatie** staat onder de tabel (grootte 40); een controle of de omgekeerde opgave in roze eronder.
- **Blokjes**: zoals in de aftrekles (tabel H T E met twee scheidingslijnen, staven blauw, blokjes wit, wat erbij komt oranje).
  Wat er na × 10 ligt (oranje staven en platen) staat lager dan wat er lag. In b2 staan 10 oranje blokjes in een roze kader
  met "10 blokjes vormen 1 staaf", in b3 10 oranje staven met "10 staven vormen 1 plaat"; in b4 verdwijnen de oude staven en
  blokjes, de kaders, die zinnen en de pijlen.
- **Niets verklappen**: in de instapvraag, Alleen en f3 staan in de onderste rij vier vraagtekens (D H T E), zodat het bord
  niet zegt hoe lang de uitkomst is (9 000 : 1 000 = 9 heeft één cijfer). Bij de omgekeerde vraag staan de vraagtekens
  bovenaan. In Alleen staan geen pijlen: die zouden het aantal plaatsen verklappen. In Doe mee verschijnen de pijlen van de
  tweede opgave pas na het antwoord (d7).
- Elke nieuwe opgave in een fase begint met een leeg bord (eigen hulpje `nieuwe_tabel`: het eerste element `vervangt` alles).

## Keuzes (zelf beslist)

1. **"Schuiven" in de positietabel, niet "een nul erbij".** Zoals de opdracht vraagt. De les zegt in k3, in de waaromvraag k9
   en in de terugblik in kindertaal: "Je plakt geen 0 achteraan: een lege plaats krijgt een 0."
2. **Blokjes, geen briefjes van 10 euro.** Zo hoort de les bij de twee zusterlessen (zelfde tabel H T E, zelfde staven en
   platen). Het woord MAB staat niet in de les.
3. **Eén opgave voor blokjes en tabel** (34 × 10), en daarna dezelfde 34 voor × 100 en de deling 3 400 : 100 terug: zo ziet het
   kind dat delen het omgekeerde is. Voor × 1 000 gebruikt Kijk mee 5 × 1 000, want 34 × 1 000 past niet tot 10 000.
4. **"10 keer meer waard" en "10 keer kleiner" (een tiende waard)**, en "100 is 10 × 10", "1 000 is 10 × 100": zo volgt het aantal plaatsen
   uit het inzicht en niet uit "nullen tellen". De gekende fout "100" (in d1) zegt ook dat het om plaatsen gaat.
5. **Een 0 die bij delen uit de tabel schuift**, krijgt een pijl tot voorbij de E: "Het waren nullen: er gaat niets verloren."
   k8 zegt ook waarom dat mag: "Stond daar een ander cijfer, dan lukte deze deling zo niet." Kommagetallen komen niet in de les.
6. **De controle met maal** in Doe mee (d7) en als naJuist na f3 en a3: niet gevraagd door het doel, maar het toont dat delen
   en vermenigvuldigen elkaars omgekeerde zijn. De les claimt daarmee geen apart doel (2.2.29 hoort bij een andere les).
7. **Zoek de fout: een nul te veel weg bij delen** (6 000 : 100 = 6), het voorbeeld uit de opdracht. De eigen 0 vergeten (40 ×
   100 = 400) zit als gekende fout in Doe mee, waar ze het meest voorkomt; "maal en gedeeld door verwisseld" en "het verkeerde
   aantal plaatsen" als afleiders in f2 en gekende fouten.
8. **Klasmomenten** bij k9 (overleggen), d1 en d5 (wisbordje) en f2 (overleggen), alleen bij stappen met een vraag.
9. **De instapvraag** heeft geen hints (zo werkt de speler bij de instap); het controlescript meldt dat als aandachtspunt.
10. **Eigen bouwstenen** in de generator, omdat `bord.py` niet gewijzigd mocht worden: `tabel` (positietabel met lijnen),
    `nieuwe_tabel`, `rij`, `opteken`, `pijlen`, `nul_kader` en een eigen `tekst` die `verborgen_tot` en `plaatshouder` op de
    7de en 8ste plaats neemt (in `bord.py` staat daar `vervangt`). De positietabel kan later naar `bord.py` als andere lessen
    hem ook nodig hebben.

## Na de nakijkronde (17 december 2026)

De nakijker vond geen fouten en negen kleinere punten; de hoofdsessie besliste per punt.

| # | Punt | Wat er veranderde |
|---|---|---|
| 0 | Gekende fouten met een punt (4.000, 3.060, 2.600, 7.000) | Geschrapt (d3, d7, a1, a4): de speler aanvaardt de punt van de duizendtallen nu als juist. Van 27 naar 23 gekende fouten. |
| 1 | b2 en b3 tekenden de 10 blokjes en de 10 staven niet | Nu wel: 10 oranje blokjes in een roze kader met "10 blokjes vormen 1 staaf" (b2), 10 oranje staven met "10 staven vormen 1 plaat" (b3), met een pijl naar de staven en de platen die erbij komen. De uitleg zegt "Kijk: 10 blokjes naast elkaar vormen 1 staaf." In b4 verdwijnt het. |
| 2 | "10 keer minder waard" | Overal "10 keer kleiner": k7 "wordt elk cijfer 10 keer kleiner: het is nog maar een tiende waard", hints 1 en 2 van d4. |
| 3 | Waarom de nullen uit de tabel mogen | k8: "Dat mag, want het zijn nullen: er gaat niets verloren. Stond daar een ander cijfer, dan lukte deze deling zo niet." |
| 4 | k6 doet veel | Blijft zoals het is (beslissing van de hoofdsessie). |
| 5 | Stijl | b4 "één plaats naar links" (niet "kolom"); "kolom" is uit de woordenlijst, de positietabel wordt uitgelegd met "plaats". "Gevolg, niet de reden" vervangen door "Ik plak dus geen 0 achteraan. De 0 komt er omdat de E leeg is." (k3, k9) en in de terugblik "3. Je plakt geen 0 achteraan: een lege plaats krijgt een 0." Deeldoel k8: "De nullen schuiven uit de tabel". Hint 1 van d1: "100 is 10 × 10. Hoeveel keer schuift het cijfer dus één plaats?" Terugblik punt 2: "Gedeeld door 10, 100 of 1 000: evenveel plaatsen naar rechts." |
| 6 | Hints en gekende fouten geven het antwoord niet (algemene regel B) | Nagelopen en aangepast: hint 2 van d1, d3, d5, d6, d7, a1, a2, a3 en a4 vraagt nu een stap in plaats van de cijfers te noemen; de gekende fouten "1" en "3" in d1, "4" in d2 en "36" in d6 noemen het juiste antwoord niet meer. De uitleg van d7 zegt "Krijg je het getal waarmee je begon" in plaats van "Krijg je 3 060". |
| 7 | Keuze f2 (algemene regel D) | De twee korte afleiders zijn langer gemaakt ("... maar één plaats naar rechts", "... vermenigvuldigen in plaats van delen"), zodat de juiste optie niet opvalt. |

Na het herwerken: de generator klopt (slotregel hierboven), het controlescript is in orde (met het bekende aandachtspunt over
de instapvraag), de bordkijker met `--streng`: 29 stappen, 45 beelden, 0 fouten, 0 waarschuwingen.

## Wat een nakijker zeker moet nakijken

- **9 000 : 1 000 en 7 × 1 000 in Alleen** zijn eenvoudiger dan 260 × 10 en de omgekeerde vraag; ze staan erin om ook
  : 1 000 en × 1 000 zelf te laten doen (tot 10 000 kan × 1 000 alleen met één cijfer). Is dat genoeg variatie, of beter
  een andere opgave (bv. 4 800 : 100)?
- **d2 vraagt één cijfer voor twee plaatsen** ("Welk cijfer schrijf je op de lege plaatsen bij de T en de E?", 0). Een kind
  dat "00" typt, krijgt "juist" (00 is numeriek 0); dat lijkt me goed.
- **b2 en b3**: de rij van 10 blokjes en de rij van 10 staven zijn klein (blokjes van 10 eenheden). Goed te zien op een tablet?
- **De pijlen van de nullen bij delen** (k7, d7) eindigen buiten de tabel, rechts van de E. Leest een kind dat als "valt weg"?
- **k6 doet veel in één stap** (× 1 000 met 5: drie plaatsen, drie nullen, de notatie). Beter in twee stappen?
- De taal van k2, k4 en k7 ("elk cijfer wordt 10 keer meer waard. Daarom schuift het één plaats naar links") en de nieuwe zin
  in k8 ("Stond daar een ander cijfer, dan lukte deze deling zo niet.").
