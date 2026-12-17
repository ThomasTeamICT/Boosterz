# Bordles "Cijferend delen": verantwoording

Les: `public/basis/bordlessen/cijferend-delen.json` (soort `bordles`, 5de en 6de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver als les 10 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-4). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/cijferend-delen.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON. Zelfde woorden
en blokjes als de optel- en aftrekles (plaat, staaf, blokje, inwisselen, H T E), dezelfde kleuren.

## Doelen

Set `ODS_3407` (Lager Onderwijs 6de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3407.json`. Alleen 93326 heeft
een `extra.uitbreiding_op_doelzin`.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93322 | 2.2.19 | De leerling kent procedures om te cijferen voor vermenigvuldigen en delen op basis van inzicht in de tientalligheid en het plaatswaardesysteem van ons talstelsel [I]. | De procedure voor **delen**, opgebouwd vanuit inzicht: de blokjesfase verdeelt 936 eerlijk over 4 kinderen van groot naar klein (platen, staven, blokjes) en wisselt wat overblijft in voor 10 van de soort rechts ervan; de notatie verwijst daar telkens naar ("laat zakken" is inwisselen, k3, k5, d3); de waaromvraag k8 en de keuze b7 vragen waarom; d2 (een 0 in het quotiënt houdt de plaats van de tientallen) en d6 (8 honderdtallen zijn 80 tientallen, dus 86 tientallen) vragen het inzicht. | **Vermenigvuldigen** (zie de les cijferend vermenigvuldigen). |
| 93323 | 2.2.20 | De leerling kan cijferalgoritmes voor vermenigvuldigen en delen gebruiken voor natuurlijke getallen tot en met 10 000 en waarbij vermenigvuldiger en deler van de vorm (T)E zijn. | Het algoritme voor **delen** met een deler van één cijfer (E) en van twee cijfers (TE), deeltal van drie en vier cijfers tot 9 456, met en zonder rest, een 0 in het quotiënt, een eerste cijfer kleiner dan de deler, een quotiënt van twee, drie en vier cijfers. | **Vermenigvuldigen.** Een deeltal van precies 10 000 (vijf cijfers past niet in het rooster D H T E). Een deler van twee cijfers met een rest of met een 0 in het quotiënt komt niet voor (zie keuzes). |
| 93326 | 2.2.23 | De leerling kan volgende controlestrategieën inzetten om het resultaat van een bewerking te controleren: (uitbreiding: de omgekeerde bewerking uitvoeren; een digitale rekentool gebruiken.) | **De omgekeerde bewerking** bij delen: quotiënt × deler (+ rest) = deeltal. Voorgedaan in k7 (234 × 4 = 936), twee keer door de leerling zelf: d5 (206 × 4 + 3 = 827, met rest) en d10 (72 × 12 = 864, deler van twee cijfers), en in de terugblik. In de uitleg van f2 en na f3, a3 en a4 staat de controle ook als tekst, maar die stappen dragen het doel niet: de leerling controleert daar niet zelf. | **Een digitale rekentool gebruiken**: hoort niet bij een bordles met krijt. De omgekeerde bewerking bij andere bewerkingen. |

Doelcodes per stap (in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| b1 tot b7, k2, k3, k5, k8, d2, d3, d6, t1 | 2.2.19 (inzicht: van groot naar klein verdelen, inwisselen, plaatswaarde) |
| instap, k1, k2, k4, k6, d1 tot d4, d6 tot d9, f1 tot f3, a1 tot a4, t1 | 2.2.20 (het algoritme gebruiken) |
| k7, d5, d10, t1 | 2.2.23 (controleren met de omgekeerde bewerking) |

## Opbouw (33 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 738 : 3 = 246 (deler van één cijfer, gaat op). Geen hints: zo werkt de speler bij de instap. |
| Kijk mee: blokjes (`kijk`) | `blokjes` | 7 | 936 : 4 eerlijk verdelen over 4 kinderen (4 vakken): 9 platen, elk 2, 1 over; die plaat inwisselen voor 10 staven (13); elk 3, 1 over; die staaf inwisselen voor 10 blokjes (16); elk 4, niets over: 234. Waaromvraag (keuze) met klasmoment. |
| Kijk mee: cijferend (`kijk`) | `kijk` | 8 | Dezelfde deling in de notatie: opschrijven; H (9 : 4 = 2 rest 1, 2 × 4 = 8, 9 − 8 = 1); de 3 laten zakken (13 tientallen, inwisselen zoals bij de plaat); T (13 : 4 = 3 rest 1); de 6 laten zakken (16 eenheden); E (16 : 4 = 4, rest 0); controle 234 × 4 = 936; open waaromvraag "waarom links beginnen?". |
| Doe mee (`doe`) | `doe` | 10 | 827 : 4 = 206 rest 3: de leerkracht doet H en laat de 2 zakken; de leerling schrijft 0 onder de T; de leerkracht laat de 7 zakken (27); de leerling doet E (6), de rest (3) en de controle 206 × 4 + 3 = 827. Daarna 864 : 12 = 72 met de tafel van 12: de leerling zegt hoeveel tientallen je eerst verdeelt (86), het cijfer onder de T (7), de leerkracht trekt af en laat zakken (24), de leerling doet E (2), de rest (0) en de controle 72 × 12 = 864. |
| Zoek de fout (`fout`) | `fout` | 3 | Jonas: 1 535 : 5, hij kwam 37 uit (de 0 in het quotiënt vergeten; zijn 37 staat als één getal onder de deler, zie het bord). Keuze met vier opties en klasmoment, daarna zelf verbeteren (307). |
| Alleen (`alleen`) | `alleen` | 5 | 9 456 : 8 = 1 182, 3 618 : 6 = 603, 975 : 15 = 65 (met de tafel van 15), 586 : 7 = 83 rest 5, elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij 827 : 4 doet de leerkracht het opschrijven, de eerste plaats en het laten zakken; de leerling doet het nieuwe (de 0),
één cijfer, de rest en de controle. Bij 864 : 12 doet de leerkracht nog het aftrekken en het laten zakken (want de deler van twee
cijfers is nieuw), de leerling het inzicht (86 tientallen), beide cijfers van het quotiënt, de rest en de controle. Wat de leerling net
vond, schrijft de leerkracht pas in de volgende stap uit (d3, d4, d8, d9).

Terugblik (t1): 1. Begin links, bij de grootste plaats. 2. Kan het niet? Neem een cijfer meer. 3. Deel. Schrijf het cijfer in het
quotiënt. 4. Vermenigvuldig en trek af. De rest is kleiner dan de deler. 5. Laat het volgende cijfer zakken. Gaat het niet?
Schrijf 0 in het quotiënt en laat het volgende cijfer zakken. 6. Controleer met vermenigvuldigen: quotiënt × deler + rest = deeltal.

## Variatie tussen de opgaven

| Deling | Uitkomst | Deler | Bijzonder |
|---|---|---|---|
| 738 : 3 (instap) | 246 | E | gaat op, elke plaats heeft een rest die zakt |
| 936 : 4 (kijk, blokjes en cijfers) | 234 | E | gaat op; bij H en T blijft 1 over (inwisselen), bij E niets |
| 827 : 4 (doe) | 206 rest 3 | E | **een 0 in het quotiënt** (2 tientallen over 4) en **een rest**; rest 0 na de honderdtallen |
| 864 : 12 (doe) | 72 | TE | **deler van twee cijfers** met de tafel; **eerste cijfer kleiner dan de deler** (86 tientallen); quotiënt van twee cijfers |
| 1 535 : 5 (fout) | 307 (Jonas: 37) | E | vier cijfers, eerste cijfer kleiner dan de deler (15 honderdtallen), een 0 in het quotiënt |
| 9 456 : 8 (alleen) | 1 182 | E | vier cijfers in het quotiënt, dicht bij 10 000, bij elke plaats een rest die zakt |
| 3 618 : 6 (alleen) | 603 | E | eerste cijfer kleiner dan de deler (36 honderdtallen) én een 0 in het quotiënt |
| 975 : 15 (alleen) | 65 | TE | deler van twee cijfers met de tafel van 15, rest 7 die zakt |
| 586 : 7 (alleen) | 83 rest 5 | E | eerste cijfer kleiner dan de deler, **met rest** |

256 : 4 uit de opdracht (eerste cijfer kleiner dan de deler) staat er niet letterlijk in: dat geval zit in 864 : 12 (d6 vraagt het
expliciet), 1 535 : 5, 3 618 : 6, 975 : 15 en 586 : 7. 824 : 4 werd 827 : 4, zodat dezelfde deling ook de rest toont.

## Rekencontrole

De generator rekent elke deling na met hetzelfde algoritme dat het bord tekent (`plan`): per cijfer van het quotiënt wat je
verdeelt, het cijfer (0 tot 9), het product, de rest (0 ≤ rest < deler), waar het volgende cijfer zakt, en aan het einde
quotiënt en rest tegenover `a // b` en `a % b`; geen rij begint met een 0. Elke antwoordsleutel wordt vergeleken met die
berekening, elke controle (quotiënt × deler + rest = deeltal) apart nagerekend. Elke gekende fout wordt nagerekend volgens de
fout die haar uitleg noemt: de 0 vergeten (`nul_vergeten`: 37, 63), de 0 achteraan (`nul_achteraan`: 370, 630), meteen 27
delen (6), alleen 72 × 10 of 72 × 2 bij de controle (720, 144), te groot cijfer (7, 8), te klein cijfer met een rest groter dan of gelijk aan de deler (5, 6, 1, 82), het volgende
cijfer niet laten zakken (0, 0, 6), de rest vergeten of afgetrokken bij de controle (824, 821), het product in plaats van de rest
(24, 24), alleen het cijfer van de H of van de T (8, 6), het hele deeltal (864), en quotiënt en rest samen getypt ("83 rest 5",
"83 r 5", 835). Daarna leest de generator elke getekende deling terug van het bord (via de element-id's): elke
rij, het quotiënt, de deler, elke aftrekrij als quotiëntcijfer × deler, wat erboven verdeeld werd; in Alleen evenveel
vraagtekens als het deeltal cijfers heeft; elke regel van de tafels; en het aantal platen, staven en blokjes in de vakken.
Slotregel:

> Nagerekend: 9 delingen (stap per stap), 7 controles, 15 antwoordsleutels, 26 gekende fouten, 2 tafels en 9 delingen op het
> bord; 342 bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven: public/basis/bordlessen/cijferend-delen.json

De rekencontrole van de app (`rekenfouten`) vindt geen enkele foute rekenzin: er is geen `cijferend-delen.bewust-fout.json`. Het
werk van Jonas staat alleen als cijfers op het bord en als "hij kwam 37 uit" in de tekst, nooit als foute rekenzin.
Delingen met een rest staan in tekst altijd als "27 : 4 = 6 rest 3", nooit als "2 : 4 = 0". `valideerBordles`: 0 fouten. Het
controlescript: in orde, met één aandachtspunt (de instapvraag heeft geen hints, zoals in de andere lessen). De bordkijker:
34 stappen, 54 beelden, 0 fouten, 0 waarschuwingen (ook met `--streng`).

## Het bord

Het drukste bord van het pakket. Daarom een eigen rooster (in de generator, niet in `bord.py`, want de kolommen van de
staartdeling liggen anders dan die van een som onder elkaar):

- **Links het deeltal**, elk cijfer een eigen tekstelement op een vaste kolom: D 90, H 150, T 210, E 270 (60 uit elkaar), met
  de koppen in blauw erboven (y 62). Daaronder vaste rijen om de 52 (y 118, 170, 222, 274, 326, 378, 430): zeven rijen, genoeg
  voor een quotiënt van drie cijfers. Getallen grootte 46, koppen 28.
- **Rechts de deler** (links uitgelijnd op x 334) achter een verticale streep (x 312), een horizontale streep onder de deler
  (y 134), en het **quotiënt** eronder op zijn eigen kolommen D 360, H 420, T 480, E 540 met eigen koppen in blauw (y 176). Zo
  ziet een kind bij elk cijfer van het quotiënt bij welke plaats het hoort; de 0 van 206 staat zichtbaar onder de T.
- **Onder het deeltal:** wat je aftrekt met een minteken links en een streep eronder, wat overblijft, en het cijfer dat zakt.
  Een rest 0 vooraan wordt niet geschreven (na 8 − 8 staat er alleen het cijfer dat zakt). Bij een 0 in het quotiënt komt er
  geen rij "− 0": het volgende cijfer zakt meteen op dezelfde rij (2, dan 27).
- **Kleur per begrip** (§ 2): wit de opgave en het rekenwerk, blauw de koppen en de tafel (een hulp), oranje wat inwisselen is:
  het cijfer dat zakt en de pijl ernaartoe (en in de blokjesfase de nieuwe staven en blokjes), groen het quotiënt en de laatste
  rest, roze de controle en het kader rond wat je inwisselt, geel een kader rond wat je nu verdeelt (en rond 7 × 12 = 84 in de
  tafel).
- **De pijl van een cijfer dat zakt** (oranje, dikte 3) loopt rechts naast de kolom, zodat ze geen cijfers van de rijen erboven raakt.
- **De tafel van de deler** (bij 864 : 12 en 975 : 15) staat rechts onder het quotiënt in twee kolommen, grootte 24.
- **De blokjesfase:** bovenaan de voorraad in drie vakken H T E, onderaan vier vakken (de 4 kinderen, genummerd 1 tot 4). Wat
  verdeeld is, verdwijnt uit de voorraad (`vervangt`) en verschijnt in de vakken; wat ingewisseld wordt, krijgt een roze kader
  en een pijl, en verdwijnt in de stap erna.
- **Niets verklappen:** wat de leerling zoekt, staat als `?` met `verborgenTot`. In Alleen staan bij elke deling evenveel
  vraagtekens als het deeltal cijfers heeft (3 618 : 6 heeft vier vraagtekens, het quotiënt 603 maar drie cijfers), zodat het
  bord niet verraadt waar het quotiënt begint. Bij de verbetering van Jonas (f3) ook vier vraagtekens, met koppen D H T E.
- **Het werk van Jonas** (f1, f2): zijn quotiënt 37 staat als één getal links onder de deler, zonder koppen, zoals een kind
  dat de 0 vergeet het op papier schrijft. Zo zit er precies één fout op het bord. In f3 wordt het doorgestreept en komt het
  juiste quotiënt eronder, met koppen.
- De controle van 864 : 12 (d10) staat links onderaan, want rechts staat de tafel.
- Elke nieuwe deling begint met een leeg bord (d6, a2, a3, a4, t1).

## Keuzes (zelf beslist)

1. **Notatie:** het deeltal links, de deler rechts van een verticale streep, het quotiënt onder de deler (§ 2 van het ontwerp),
   met koppen boven het deeltal én boven het quotiënt. Scholen verschillen; dit is de vorm uit het ontwerp.
2. **Geen rij "− 0" bij een 0 in het quotiënt**, en geen 0 vooraan na een rest 0. Zo blijft het bord rustig en past 936 : 4
   (zeven rijen) op het bord; de uitleg zegt het telkens ("Een 0 vooraan schrijf ik niet"; "onder de T komt 0 ... ik laat de 7
   zakken"). Wie liever "− 0" schrijft, kan dat in `plan` aanpassen.
3. **Eén deling voor de blokjes en de cijfers** (936 : 4), zoals in de optel- en aftrekles, met de 4 als vier kinderen. Blokjes
   (MAB) in plaats van geld: dezelfde voorstelling als in de andere lessen, en inwisselen is daar al gekend.
4. **827 : 4 in plaats van 824 : 4** in Doe mee: dezelfde 0 in het quotiënt, maar ook een rest, zodat de leerling de rest en de
   controle met rest zelf doet. De fout "de 0 vergeten" (824 : 4 = 26 uit de opdracht) zit in Zoek de fout met 1 535 : 5 = 37,
   zodat het kind het geval eerst ziet en dan herkent.
5. **De deler van twee cijfers** als tweede opgave in Doe mee (uitgewerkt voorbeeld, de leerkracht doet het aftrekken) en als
   één opgave in Alleen (975 : 15), telkens met de tafel van de deler erbij. Beide gaan op en hebben geen 0 in het quotiënt:
   één nieuwe moeilijkheid tegelijk.
6. **In Alleen vraagt elke stap het quotiënt.** Bij 586 : 7 zegt het label "Het quotiënt van 586 : 7 is (zonder de rest)" en de
   uitleg "Typ alleen het quotiënt"; de rest en de controle staan in de tekst na een juist antwoord. Wie "83 rest 5", "83 r 5"
   of "83 5" typt, krijgt "Goed gerekend! Typ alleen het quotiënt."
7. **Eén foutvoorbeeld** (de 0 vergeten, de fout die het vaakst voorkomt en die je niet ziet zonder controle). De andere
   typische fouten zitten als gekende fouten met gerichte uitleg: rest groter dan de deler (d3 "5", d7 "6", d8 "1", a4 "82"),
   het volgende cijfer niet laten zakken (d3 "0", d8 "0", a3 "6"), en als afleiders in f2 (rechts beginnen, niet laten zakken,
   rest groter dan de deler). "Rechts beginnen" staat ook in de waaromvraag k8 en in de terugblik.
8. **Inwisselen bij het laten zakken** wordt in de notatie hardop gezegd (k3, k5, d3), en het cijfer dat zakt is oranje, de
   kleur van inwisselen. Zo blijft de procedure aan het inzicht van de blokjes vast.
9. **Klasmomenten** bij b7, d2, d6, d7 en f2 (overleggen, wisbordje), alleen bij stappen met een vraag.
10. **De instapvraag** heeft geen hints (zo werkt de speler bij de instap); het controlescript meldt dat als aandachtspunt.

Bouwstenen die niet in `bord.py` zitten en in de generator staan: het rooster van de staartdeling (kolommen `L` en `Q`, rijen
`RIJ`), `plan` (het algoritme zoals het op het bord staat), `aftrekrij`, `zakpijl`, `kader`, `q_cijfer`, `opgave`, `tafel`,
`tafel_kader` en `controle_tekst`. Wie later een andere les met een staartdeling maakt (bv. "delen met rest"), kan ze naar
`bord.py` verhuizen.

## Wat een nakijker zeker moet nakijken

De eerste nakijkronde gaf een oordeel over de oorspronkelijke twijfels (zie onderaan). Wat nog openstaat:

- **Kijk mee telt nu 15 stappen** (7 blokjes, 8 cijferend), één meer dan de richtwaarde van 14, door de splitsing van k5. De les
  blijft binnen 26 tot 34 stappen (33).
- **Jonas zonder koppen boven zijn quotiënt** (f1, f2): ziet een kind nog dat de 7 bij de eenheden hoort en dat er een plaats
  ontbreekt? De koppen komen pas in f3.
- **d10** (72 × 12) is een vermenigvuldiging van twee cijfers met twee cijfers; de hints splitsen ze in 72 × 10 en 72 × 2. Is
  dat haalbaar zonder een les cijferend vermenigvuldigen ervoor?
- Op een echt toestel: de blokjesfase (b4, b6) en de oranje pijlen naast de kolommen.

## Na de nakijkronde (17 december 2026)

De nakijker vond geen rekenfout; veertien punten, beslist door de hoofdsessie. Wat er veranderde:

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | a1, gekende fout "1.182" | Geschrapt: de speler aanvaardt de punt van de duizendtallen nu als juist. De hulpfunctie `punt` is weg. |
| 2 | a4, een kind typt "83 rest 5" | Label "Het quotiënt van 586 : 7 is (zonder de rest)"; gekende fouten "83 rest 5", "83 r 5" en "835" met "Goed gerekend! Typ alleen het quotiënt."; bij "quotiënt" in de woordenlijst het voorbeeld "In 27 : 4 = 6 rest 3 is 6 het quotiënt." |
| 3 | f1 en f3, de 7 van Jonas onder de T | Zijn quotiënt 37 staat nu als één getal links onder de deler, zonder koppen van het quotiënt: zo schrijft een kind dat de 0 vergeet het op papier, en er zit precies één fout op het bord. De juiste optie van f2 ("Hij vergat een 0 in het quotiënt") zegt nu ook waar ze hoort: "tussen de 3 en de 7". In f3 komen de koppen D H T E en vier vraagtekens onder het doorgestreepte 37. |
| 4 | d6 verklapte de stap | "Dan neem ik de tientallen erbij." is weg (de uitleg eindigt op "Wat nu?"); de zin staat nu in de tekst na een juist antwoord. |
| 5 | k5 te vol | Gesplitst in k5 "Laat weer zakken" (inwisselen, de 6 zakt, kader om 16) en k6 "De eenheden" (4, − 16, rest 0). De controle is nu k7, de waaromvraag k8. |
| 6 | t1, regel 5 | "Gaat het niet? Schrijf 0 in het quotiënt / en laat het volgende cijfer zakken." (twee regels; de regels staan nu 45 uit elkaar). |
| 7 | d3, "− 0" | De uitleg zegt nu "0 × 4 = 0 en 2 − 0 = 2: die rij laat ik weg." |
| 8 en 9 | 2.2.23 alleen waar de controle echt gebeurt | Nieuwe stap d10: de leerling controleert 864 : 12 = 72 zelf (72 × 12 = 864, hints in twee stukken 72 × 10 en 72 × 2, gekende fouten 720 en 144). 2.2.23 weg bij f2, a3 en a4. Het doel staat nu bij k7, d5, d10 en t1. De les telt 33 stappen plus de instapvraag. |
| 10 | Stijl | b7: de drie opties zijn nu even lang (de juiste: "Omdat 1 plaat niet eerlijk over 4 te verdelen is."); f2: "waren er nog 3 tientallen te verdelen" in plaats van "bleven er 3 tientallen over"; zakpijlen dikte 3; de hand in d7 wijst naar de kop van de tafel van 12. |
| B | Geen antwoord in gekende fouten en hints 1 en 2 | Alles nagelopen. Aangepast: d2 "6" (zei "elk krijgt 0 tientallen"), d4 hint 2 (gaf 7 − 4 = 3), f3 en a2 "370" en "630" (noemden de cijfers van het juiste quotiënt), d5 uitleg (noemde 827). Hint 2 van d3, d7 en d8 bleef (ze noemt het antwoord niet zelf). |
