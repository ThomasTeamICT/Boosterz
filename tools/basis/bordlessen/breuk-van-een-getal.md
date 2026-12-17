# Bordles "Een breuk van een getal nemen": verantwoording

Les: `public/basis/bordlessen/breuk-van-een-getal.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver als les 6 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-4). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/breuk-van-een-getal.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON.

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`.

| id | code | tekst (letterlijk) | uitbreiding op de doelzin (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|---|
| 93175 | 2.1.12 | De leerlingen kennen een breuk als operator en als deel van een geheel, hierbij is het geheel [I]: | continu; een aantal; een getal. | De breuk als **operator** (t/n van g: deel door de noemer, doe maal de teller) en als **deel van een geheel** (gelijke delen, er een aantal van nemen). Het geheel komt in de drie vormen: een **aantal** (30 en 20 knikkers in c1 tot c7, 35 bolletjes in d1 tot d3, 42 stiften in a1), **continu** (een strook van 20 cm in k1 tot k3, twee stroken in d4, een lint van 100 cm in a2) en een **getal** (20 in k4 tot k6, en de opgaven zonder tekening). Ook dat een grotere noemer een kleiner deel geeft (d4) en dat t/t het hele geheel is (a4). | Een breuk als deel van een geheel zonder getal (bv. 3/4 van een taart kleuren zonder maat) staat er alleen onrechtstreeks in (de strook). Breuken groter dan 1, gelijkwaardige breuken en breuken vergelijken in het algemeen horen niet bij deze les. |
| 93206 | 2.2.24 | De leerlingen kunnen bij breuken waarbij de noemer beperkt is tot en met 20: | gelijknamige breuken optellen en aftrekken; een breuk van een getal nemen. | Alleen het deel **een breuk van een getal nemen**, met noemers 3, 4, 5, 6, 8 en 20 (de grens van het doel), stambreuken en breuken met een teller groter dan 1, met getallen waarbij de deling opgaat. | **Gelijknamige breuken optellen en aftrekken**: dat is les 7 (`gelijknamige-breuken`). Een deling met rest (3/4 van 30) komt niet voor. |

Doelcodes per stap (ze staan in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| c1 tot c7, k1 tot k6, d1, d4, f2, a1, a2, a4, t1 | 2.1.12 (de breuk als operator en als deel van een geheel; continu, aantal, getal) |
| instap, c4, c6, c7, k2 tot k6, d2, d3, d5, d6, d7, f1, f2, f3, a1 tot a4, t1 | 2.2.24 (een breuk van een getal nemen) |

c1 tot c3, c5, k1 en d1 dragen alleen 2.1.12: daar wordt nog niet gerekend, alleen het geheel getoond, verdeeld en een deel
genomen. d4 (wat is meer, 1/4 of 1/5?) gaat over het deel van een geheel, niet over de procedure. a3 draagt alleen 2.2.24: daar
is het geheel een kaal getal en gaat het om de grens van de noemer.

## Opbouw (28 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | 2/3 van 18 = 12. Geen hints: zo werkt de speler bij de instap. |
| Kijk mee: knikkers (`kijk`) | `knikkers` | 7 | Een stambreuk: 1/5 van 30 met 30 knikkers (3 rijen van 10). De noemer: verdeel in 5 gelijke delen (een kader rond telkens twee kolommen); de teller: neem 1 deel, tel 6; dan zonder tellen: 30 : 5 = 6, en het woord stambreuk. Daarna 3/4 van 20 met 20 knikkers: 4 gelijke delen (halve rijen van 5), 20 : 4 = 5, 3 delen nemen, 3 × 5 = 15. |
| Kijk mee: strook en getal (`kijk`) | `kijk` | 6 | Dezelfde breuk, maar het geheel is een strook van 20 cm: 4 gelijke delen van 5 cm, 3 delen kleuren, 3/4 van 20 cm = 15 cm. Dan het kale getal 20 in twee stappen op het bord ("1. Deel door de noemer: 20 : 4 = 5", "2. Doe maal de teller: 3 × 5 = 15") met de controle "15 is minder dan 20". Open waaromvraag: waarom door de noemer en niet door de teller? |
| Doe mee (`doe`) | `doe` | 7 | 2/5 van 35 met 35 bolletjes: de leerkracht tekent, de leerling zegt in hoeveel delen (5), de leerkracht verdeelt, de leerling rekent 35 : 5 (7), de leerkracht kleurt 2 delen, de leerling geeft 2/5 van 35 (14). Dan een denkvraag: wat is meer, 1/4 of 1/5 van 20 cm (twee stroken)? Dan 3/8 van 48 euro zonder tekening: de leerling kiest door welk getal hij deelt (8), rekent 48 : 8 (6) en dan 3/8 van 48 euro (18). |
| Zoek de fout (`fout`) | `fout` | 3 | Jonas: 3/4 van 36, hij rekende 36 : 3 = 12 en 12 × 4 = 48 (door de teller gedeeld, maal de noemer). Keuze met vier opties en klasmoment, daarna zelf verbeteren (27). |
| Alleen (`alleen`) | `alleen` | 5 | 1/6 van 42 = 7, 2/5 van 100 cm = 40 cm, 3/20 van 80 = 12, 5/5 van 45 = 45, elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: in Kijk mee doet de leerkracht alles en denkt hardop. Bij de eerste opgave van Doe mee tekent en verdeelt de leerkracht
nog, en kleurt ze de delen; de leerling zegt de noemer, rekent één deel en dan de uitkomst. Bij de tweede opgave is er geen
tekening en geen tekst "deel door de noemer" meer op het bord (alleen "Stap 1:" en "Stap 2:"): de leerling kiest zelf door welk
getal hij deelt, rekent de deling en de vermenigvuldiging. In Alleen staat alleen de opgave op het bord.

Terugblik (t1): "Zo neem je een breuk van een getal: 1. Deel door de noemer. 2. Doe maal de teller. 3. Controle: de uitkomst is
niet meer dan het geheel." met het voorbeeld 3/4 van 20 (20 : 4 = 5, 3 × 5 = 15).

## Variatie tussen de opgaven

| Opgave | Uitkomst | Breuk | Geheel | Bijzonder |
|---|---|---|---|---|
| 2/3 van 18 (instap) | 12 | teller > 1, noemer 3 | getal | |
| 1/5 van 30 (kijk) | 6 | stambreuk | aantal (30 knikkers) | eerst tellen, dan delen |
| 3/4 van 20 (kijk) | 15 | teller > 1 | aantal (20 knikkers), continu (strook van 20 cm), getal (20) | dezelfde breuk in de drie vormen van het geheel |
| 2/5 van 35 (doe) | 14 | teller > 1 | aantal (35 bolletjes) | de leerling geeft eerst de noemer als aantal delen |
| 1/4 of 1/5 van 20 cm (doe) | 5 cm tegenover 4 cm | twee stambreuken | continu (twee stroken) | de misvatting "1/5 is meer, want 5 is meer dan 4" |
| 3/8 van 48 euro (doe) | 18 | teller > 1, grotere noemer | maat (geld) | zonder tekening; de leerling kiest door welk getal hij deelt |
| 3/4 van 36 (fout) | 27 (Jonas: 48) | teller > 1 | getal | de fout van Jonas geeft meer dan het geheel |
| 1/6 van 42 (alleen) | 7 | stambreuk | aantal (42 stiften) | de uitkomst is één deel |
| 2/5 van 100 cm (alleen) | 40 | teller > 1 | maat (een lint van 100 cm) | het antwoord heeft een eenheid; de leerling typt alleen het getal |
| 3/20 van 80 (alleen) | 12 | teller > 1, noemer 20 | getal | de grens van het doel (noemer tot en met 20) |
| 5/5 van 45 (alleen) | 45 | teller gelijk aan de noemer (één keer) | getal | het hele geheel; de tekst na een juist antwoord zegt het |

## Rekencontrole

De generator rekent elke opgave in de twee stappen van de les na (`breuk_van`: de noemer tussen 1 en 20, de deling gaat op, de
teller niet groter dan de noemer, en t × (g : n) is gelijk aan t/n × g, exact met `Fraction`). Elke antwoordsleutel wordt met
die berekening vergeleken. Elke gekende fout wordt nagerekend volgens de fout die haar uitleg noemt: alleen gedeeld en de
teller vergeten (`alleen_gedeeld`: 7, 6, 9, 20, 4, 9), door de teller gedeeld en maal de noemer (`omgewisseld`: 128, 48 van
Jonas, 250), de teller afgetrokken (`teller_af`: 33, 45, 33, 41, 98, 77, 40), de noemer afgetrokken (`noemer_af`: 30, 40, 36, 60),
maal de noemer (`maal_noemer`: 252), de teller opgeteld (50), het aantal delen of de teller in plaats van de noemer (5, 2, 35,
3, 48), de uitkomst van de deling in plaats van de deler (6) en door de teller gedeeld in stap 1 (16). Op het bord telt de
generator de bolletjes en controleert dat de kaders alle bolletjes in n even grote groepen verdelen zonder te overlappen, en dat
de strook in n even lange delen valt (een vierde ook echt groter dan een vijfde in d4). Daarna leest hij elke opgave terug van
het bord (teller, noemer, het geheel en de uitkomst, via de element-id's), zoekt hij elke rekenzin in alle tekst van de les
("a : b = c", "a × b = c", "t/n van g = u", ook met cm of euro) en rekent die na, en controleert hij dat er op het bord nergens
een breuk als "3/4" in een tekst staat. Slotregel:

> Nagerekend: 14 opgaven (delen door de noemer, maal de teller), 12 antwoordsleutels, 29 gekende fouten, 63 rekenzinnen in de
> tekst en op het bord, 16 opgaven en verdelingen op het bord; 244 bordelementen in de veilige zone. Alles klopt (0 fouten).
> Geschreven: public/basis/bordlessen/breuk-van-een-getal.json

De rekencontrole van de app (`rekenzinnen` uit `src/lib/basis/rekencontrole.ts`) vindt dezelfde 63 rekenzinnen en geen enkele
foute. Er is dus geen `breuk-van-een-getal.bewust-fout.json`: het werk van Jonas bestaat uit twee juiste rekenzinnen (36 : 3 = 12
en 12 × 4 = 48); de fout zit in de keuze van de deler, en zijn uitkomst "= 48" staat als apart element achter de breuk, nooit in
één tekst met de opgave. `valideerBordles`: 0 fouten. De bordkijker: 29 stappen, 45 beelden, 0 fouten, 0 waarschuwingen.

Het controlescript meldt één aandachtspunt: de instapvraag heeft geen hint. Dat is zo bedoeld: de speler toont bij de instap
geen hints (de instap is een peiling), net als in de twee andere lessen.

## Het bord

- **De breuk** staat altijd als teller, breukstreep en noemer apart (`breuk` uit `bord.py`, grootte 40), met "van 20" ernaast
  (ook 40) en, als het antwoord er is, "= 15" in groen erachter. Zo is "3/4 van 20" op het bord één zin die je leest zoals je
  hem zegt.
- **Kleur per begrip** zoals in § 2: wit is de opgave (de breuk, het geheel, de bolletjes, de strook, de rekenzinnen), blauw zijn
  de hulplijnen (de kaders van de gelijke delen, de verdeellijnen van de strook, de maat "20 cm" en "5 cm", de stappen "1. Deel
  door de noemer:"), geel is waar je naar kijkt (de cirkel rond de noemer of de teller, en de delen die je neemt: het blauwe
  kader wordt een geel kader met een lichte gele vulling; de gekleurde delen van een strook krijgen de sterke vulling, zodat het kind ze kan tellen), groen is de uitkomst, roze is de controle ("15 is minder dan 20",
  de streep door de uitkomst van Jonas). Oranje (onthouden, lenen) komt in deze les niet voor.
- **De gele cirkel** springt van de noemer (bij het verdelen) naar de teller (bij het nemen): het vorige element verdwijnt met
  `vervangt`. Zo kijkt het kind telkens naar één getal.
- **Een nieuwe opgave** begint met een leeg bord (`Bord.leeg`): c5, k4, d4, d5, a2 tot a4 en t1.
- **Niets verklappen:** wat de leerling zoekt, staat als `?` met `verborgenTot`. In d5 staat "48 : ?" (de leerling kiest de
  deler), in d6 "48 : 8 = ?", in d7 alleen "?" naast "Stap 2:" (de vermenigvuldiging zelf zou de teller verklappen), in f3 twee
  vraagtekens, in Alleen "= ?". In d3 staat "2 × 7 = ?": dat is bewust, daar doet de leerkracht nog het meeste.
- **Eigen bouwstenen in de generator** (niet in `bord.py`): `opgave` (breuk met "van ..." en de plaats voor "= ..."), `is_uit`,
  `omcirkel`, `knikkers` (een rooster van cirkels), `kader` (een kader rond een groep bolletjes), `stukken` en `gekleurd` (een
  strook in gelijke stukken, gekleurde stukken).

## Keuzes (zelf beslist)

1. **De werkwijze "eerst delen door de noemer, dan maal de teller"**, zoals de opdracht vraagt en zoals in de meeste Vlaamse
   methodes. De omgekeerde volgorde (eerst maal de teller, dan delen) staat niet in de les: ze geeft grotere tussengetallen en
   minder inzicht.
2. **"Doe maal de teller"** als vaste zin op het bord en in de uitleg, kort genoeg voor een bordregel. "Vermenigvuldig met de
   teller" kan ook; zie de twijfels.
3. **Twee Kijk-mee-fases.** Eerst knikkers (aantal, met tellen), dan een strook en het kale getal. Dezelfde breuk 3/4 van 20
   komt in de drie vormen van het geheel die het doel noemt, zodat het kind ziet dat de werkwijze telkens dezelfde is.
4. **Eerst een stambreuk** (1/5 van 30) waar de uitkomst één deel is, dan een breuk met teller 3. Het woord stambreuk staat in
   c4 en in de woordenlijst.
5. **De misvatting "1/5 is meer dan 1/4"** als keuzevraag in Doe mee (d4) met twee even lange stroken, en niet als foutvoorbeeld:
   het is geen rekenfout in een procedure maar een denkfout over de breuk. Het juiste antwoord staat op plaats 2, in f2 op plaats 3.
6. **Eén foutvoorbeeld:** door de teller delen en maal de noemer (Jonas), omdat dat de procedurefout is en omdat de controle
   "niet meer dan het geheel" hem laat zien (48 is meer dan 36). De andere typische fouten zitten als gekende fouten met gerichte
   uitleg: de teller vergeten (d3, d7, f3, a2, a3, a4), de teller of de noemer aftrekken of optellen (d2, d3, d6, d7, f3, a1 tot
   a4), en als afleiders in f2.
7. **Een getal met een eenheid** (a2: 2/5 van 100 cm, d7: 3/8 van 48 euro): het label vraagt "Hoeveel cm is ...?" en "Hoeveel
   euro is ...?", zodat het kind weet dat het een getal typt. Typt het toch "40 cm" of "18 euro", dan telt de speler dat als
   juist: hij laat de eenheid weg. Het kind verliest dus geen poging, en er is geen gekende fout voor.
8. **5/5 van 45** als vierde opgave in Alleen, één keer, zoals de opdracht toelaat. De tekst na een juist antwoord zegt dat 5/5 het
   hele geheel is.
9. **De controle "niet meer dan het geheel"** in k5, in de naJuist van d3 en d7, in de uitleg bij Jonas (f2) en in de terugblik.
   Ze staat er als "niet meer" en niet als "minder", omdat 5/5 van 45 precies het geheel is.
10. **Klasmomenten** bij k6, d2, d4, d7 en f2 (overleggen, wisbordje), alleen bij stappen met een vraag.
11. **De instapvraag** heeft geen hints (zo werkt de speler bij de instap).

## Wat een nakijker zeker moet nakijken

- **"Doe maal de teller"**: is dat de taal van de klas, of is "vermenigvuldig met de teller" of "maal de teller" gangbaarder in
  het 3de en 4de leerjaar?
- **d1** vraagt "In hoeveel gelijke delen verdeel je?" (5).
- **d4** gebruikt stroken "van 20 cm" en vraagt "Wat is meer: 1/4 van 20 cm of 1/5 van 20 cm?" met drie korte opties (na de
  nakijkronde).
- **De knikkers in c1 tot c4**: 3 rijen van 10, verdeeld in 5 groepen van telkens twee kolommen. Ziet een kind de vijf kaders als
  vijf gelijke delen, of leest het de rijen?
- **De 20 knikkers in c5 tot c7**: 2 rijen van 10, verdeeld in halve rijen. De kaders liggen dicht bij elkaar (12 eenheden
  tussenruimte); is dat op een tablet duidelijk?
- **d5** "Door welk getal deel je eerst?" met "48 : ?" op het bord: is het voor een kind duidelijk dat het alleen de deler typt?
- **a3** 3/20 van 80 (80 : 20 = 4): rekenen 9-jarigen 80 : 20 vlot, of is een hint over "hoeveel keer 20 in 80" nodig vóór de
  tweede poging? (Hint 1 vraagt dat al.)
- De taal voor 8- tot 10-jarigen in de langere uitleg van c2, c3 en k5.

## Na de nakijkronde (17 december 2026)

De nakijker vond alle sommen, sleutels en gekende fouten juist en gaf acht punten. Wat ik per punt deed (beslissing van de
hoofdsessie):

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | De gekende fouten "40 cm" (a2) en "18 euro" (d7) konden nooit afgaan: de speler aanvaardt een eenheid als juist | Beide geschrapt; keuze 7 herschreven. De les heeft nu 29 gekende fouten (30 − 2 + 1 nieuwe in d5). |
| 2 | d4: de juiste optie was de kortste en de enige zonder reden; "de teller is twee keer 1" was onduidelijk | Drie korte, gelijkvormige opties: "1/5 van 20 cm." / "1/4 van 20 cm." / "Ze zijn even groot." De reden staat in de uitleg na de keuze ("5 is wel meer dan 4, maar ...", "In allebei is de teller 1 ..."). Het juiste antwoord blijft op plaats 2. |
| 3 | d5: een kind dat de deling al uitrekent (6) kreeg geen gerichte uitleg | Gekende fout "6": "Je rekende al verder. Hier vraag ik alleen door welk getal je deelt. Kijk onder de breukstreep." Ze bevestigt de 6 niet (die is het antwoord van d6). |
| 4 | a3: 80 : 20 is een drempel voor het 3de leerjaar | Hint 1: "Deel eerst door de noemer. Hoeveel keer 20 is 80? Tel in sprongen van 20: 20, 40, 60, 80." |
| 5 | d1: het label "Aantal gelijke delen:" was kaal | Nu "In hoeveel gelijke delen verdeel je?" |
| 6 | Bij de strook stond "stukken" naast "delen" | Overal "delen": k2, k3 (ook de deeldoelen "Verdeel in gelijke delen" en "Neem delen"), d4 en de woordenlijst ("breuk: een deel van een geheel"). |
| 7 | d5 mengde twee tijden; c3 was lang | d5: "Lien heeft 48 euro gespaard. Ze koopt een boek." c3 heeft nu vier korte zinnen: "Kijk nu naar de teller: 1. De teller zegt hoeveel delen ik neem. Ik neem 1 deel. In dat deel tel ik 6 knikkers." |
| 8 | Doelcodes van a3 | Geen wijziging. |

Ook gedaan na het algemene bericht:
- **Vulling** (punt C): de gekleurde delen van de stroken (k3 en d4) hebben nu `vulling: "sterk"`. De gekozen groepen knikkers
  houden de lichte vulling: daar tel je de bolletjes, niet het vlak.
- **Hints en gekende fouten** (punt B): allemaal nagelopen. Geen enkele uitleg bij een gekende fout en geen hint 1 of 2 noemt de
  uitkomst van de vraag of van de volgende vraag. Hint 2 noemt soms wel het tussenresultaat van de deling (bv. f3 "36 : 4 = 9",
  a2 "100 cm : 5 = 20 cm"): dat is een stap op weg, niet het antwoord. Alleen bij a1 (1/6 van 42, een stambreuk) is het
  tussenresultaat ook het antwoord, en daar noemt hint 2 het niet ("hoeveel keer 6 is 42?").

Nieuwe slotregel van de generator:

> Nagerekend: 14 opgaven (delen door de noemer, maal de teller), 12 antwoordsleutels, 29 gekende fouten, 63 rekenzinnen in de
> tekst en op het bord, 16 opgaven en verdelingen op het bord; 244 bordelementen in de veilige zone. Alles klopt (0 fouten).

`controleer.ts`: in orde (één aandachtspunt: de instapvraag heeft geen hint, zoals bedoeld). Bordkijker met `--streng`:
29 stappen, 45 beelden, 0 fouten, 0 waarschuwingen; k3 en d4 opnieuw bekeken.
