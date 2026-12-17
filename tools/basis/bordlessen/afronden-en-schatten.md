# Bordles "Afronden en schatten": verantwoording

Les: `public/basis/bordlessen/afronden-en-schatten.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver als les 5 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`,
RP-4). Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/afronden-en-schatten.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON. Dezelfde
kolommen (D H T E), woorden en kleuren als "Cijferend optellen" en "Cijferend aftrekken"; de som van Kijk mee (347 + 285) en de
schatting ervan (350 + 290 = 640) zijn dezelfde als in de optelles.

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`. Geen van beide
doelen heeft onderdelen of een `extra.uitbreiding_op_doelzin`. Beide vallen onder "Bewerkingen", subthema "Andere rekenwijzen:
schattend rekenen, cijferen, rekenen met digitale rekentool".

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93208 | 2.2.26 | De leerlingen kennen de wiskundige notatie [F]: ≈ (aanduiding schatting). | Het teken ≈ wordt ingevoerd op de getallenlijn (l4: "347 ≈ 350", lees "is ongeveer", met een geheugensteun op het bord), daarna in elke afronding en elke schatting gebruikt (getal ≈ afgerond getal, som ≈ schatting), in de woordenlijst uitgelegd en in de terugblik herhaald. | De leerling typt het teken nooit zelf (antwoorden zijn getallen); hij leest het en schrijft het op papier of wisbordje. |
| 93210 | 2.2.28 | De leerlingen kunnen schatten door gebruik te maken van afrondingsregels. | De afrondingsregel (kijk naar het cijfer rechts van de plaats waarop je afrondt; 0 tot 4 naar beneden, 5 tot 9 naar boven; alles rechts ervan wordt 0), opgebouwd vanuit de getallenlijn, op een tiental, honderdtal en duizendtal, tot 10 000; daarmee een som en een verschil schatten, en een schatting gebruiken om een fout antwoord te ontmaskeren. | Afronden van kommagetallen, schatten van een vermenigvuldiging of deling, en "handig" schatten met getallen die niet volgens de regel zijn afgerond (bv. 347 + 285 als 350 + 300): de les gebruikt alleen de regel, en beide getallen telkens op dezelfde plaats. |

Doelcodes per stap (elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| instap, l4 tot l6, k3 tot k6, d1 tot d7, f1, f3, a1 tot a4, t1 (22 stappen) | 2.2.26 (de notatie ≈) |
| alle 30 stappen | 2.2.28 (schatten met afrondingsregels) |

## Opbouw (29 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | Schat 2 340 + 1 480 op honderdtallen: 2 300 + 1 500 = 3 800. Geen hints: zo werkt de speler bij de instap. |
| Kijk mee: de getallenlijn (`kijk`) | `lijn` | 7 | Context: 347 boeken in de schoolbib, "ongeveer 350". Een getallenlijn van 340 tot 350 (l1), 347 erop (l2), sprongetjes tellen: 3 naar 350, 7 naar 340 (l3), 347 ≈ 350 en het teken ≈ (l4), 342 ≈ 340 (l5), 345 precies in het midden: de afspraak is naar boven, 345 ≈ 350 (l6). Keuze met klasmoment: waarom wordt 345 dan 350? (l7). |
| Kijk mee: de regel (`kijk`) | `kijk` | 7 | 347 in de kolommen H T E; het tiental is de plaats waarop we afronden, kijk naar het cijfer rechts ervan (k1); de regel (k2); 347 ≈ 350 (k3); op een honderdtal kijk je naar een ander cijfer: 347 ≈ 300 (k4). Schatten: 347 ≈ 350, 285 ≈ 290 (de 5) (k5); 350 + 290 = 640, dus 347 + 285 ≈ 640, precies 632 (k6). Open waaromvraag: waarom kijk je naar het cijfer rechts? (k7). |
| Doe mee (`doe`) | `doe` | 7 | 4 638 op drie plaatsen: de leerkracht doet het tiental (4 640, d1), de leerling het honderdtal (4 600, d2) en het duizendtal (5 000, d3). Dan het verschil 703 − 296 schatten: de leerkracht rondt 703 af (700, d4), de leerling 296 (300, met de sprong over de 9, d5) en rekent 700 − 300 = 400 (d6); de leerkracht vergelijkt met het precieze verschil 407 en zegt hoe een schatting een fout ontmaskert (d7). |
| Zoek de fout (`fout`) | `fout` | 3 | Lien rondt 2 449 af op een honderdtal in stappen: 2 449 ≈ 2 450 ≈ 2 500. Keuze met vier opties en klasmoment, daarna zelf verbeteren (2 400). |
| Alleen (`alleen`) | `alleen` | 5 | Elke opgave als zin met één vraagteken: 996 op een tiental (1 000), 7 500 op een duizendtal (8 000), 3 400 + 2 780 schatten op honderdtallen (6 200), 8 210 − 3 870 schatten op honderdtallen om het antwoord van Sam (5 340) te ontmaskeren (4 300); elk met de zekerheidsvraag; daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij 4 638 doet de leerkracht één plaats voor met een gele kring rond het cijfer waar je naar kijkt, de leerling doet
de twee andere plaatsen zelf; bij elke stap staat de kring rond het cijfer waar die stap over gaat (de kring van de vorige stap
verdwijnt). De regel staat onderaan het bord. Bij 703 − 296 doet de leerkracht nog één afronding, de leerling de moeilijke afronding en de
berekening. In Alleen staat de regel niet meer op het bord.

Terugblik (t1): 1. Zoek de plaats waarop je afrondt. 2. Kijk naar het cijfer rechts ervan. 3. 0, 1, 2, 3, 4: naar beneden;
5, 6, 7, 8, 9: naar boven. 4. Alles rechts ervan wordt 0. 5. Rond in één keer af, niet in stappen. 6. Schatten: rond af, reken
dan. ≈ lees je als "is ongeveer".

## Variatie tussen de opgaven

| Opgave | Plaats | Uitkomst | Bijzonder |
|---|---|---|---|
| 2 340 + 1 480 (instap) | honderdtal | ≈ 3 800 (precies 3 820) | een som schatten; één getal naar beneden, één naar boven |
| 347 (lijn, kijk) | tiental | ≈ 350 | naar boven; op de getallenlijn en met de regel |
| 342 (lijn) | tiental | ≈ 340 | naar beneden |
| 345 (lijn) | tiental | ≈ 350 | precies in het midden: de afspraak |
| 347 (kijk) | honderdtal | ≈ 300 | hetzelfde getal, een andere plaats: je kijkt naar een ander cijfer |
| 347 + 285 (kijk) | tiental | ≈ 640 (precies 632) | een som schatten; 285 heeft een 5 |
| 4 638 (doe) | tiental, honderdtal, duizendtal | ≈ 4 640, 4 600, 5 000 | drie verschillende uitkomsten voor één getal |
| 703 − 296 (doe) | tiental | ≈ 400 (precies 407) | een verschil schatten; 296 springt over de 9 naar 300 |
| 2 449 (fout) | honderdtal | ≈ 2 400 (Lien: 2 500) | in stappen afronden geeft een fout |
| 996 (alleen) | tiental | ≈ 1 000 | springt over twee negens tot een duizendtal |
| 7 500 (alleen) | duizendtal | ≈ 8 000 | de 5 op een duizendtal; 7 500 is al rond op een honderdtal |
| 3 400 + 2 780 (alleen) | honderdtal | ≈ 6 200 (precies 6 180) | een som met een getal dat al rond is |
| 8 210 − 3 870 (alleen) | honderdtal | ≈ 4 300 (precies 4 340, Sam: 5 340) | een verschil schatten om een fout antwoord te ontmaskeren |

De vier typische fouten uit de opdracht zitten er alle in: in stappen afronden (Zoek de fout, en f3 "2500"), 5 naar beneden
(a2 "7000"), de nullen vergeten (d2 "46", d3 "5", d5 "30", f3 "24", a1 "100", a2 "8") en op de verkeerde plaats afronden (d2
"4640" en "5000", d3 "4600", f3 "2450" en "2000", a2 "7500", a3 "6000", a4 "4000").

## Rekencontrole

De generator rondt af met de regel (het cijfer rechts van de plaats) en controleert elke afronding langs een tweede weg (de
afstand tot het ronde getal eronder en erboven, precies in het midden naar boven). Elke antwoordsleutel wordt vergeleken met die
berekening, elke gekende fout wordt nagerekend volgens de fout die haar uitleg noemt (`verkeerde_kant`, `nullen_vergeten`,
`in_stappen`, `tien_in_een_plaats` voor "2100" en "9100", een andere plaats, de precieze uitkomst, optellen in plaats van
aftrekken). Hij controleert ook dat in geen enkele stap twee gekende fouten samenvallen, en dat geen gekende fout
als het juiste antwoord telt (zoals de speler leest: spaties weg, komma is punt, 4.600 is 4600). Omdat de rekencontrole van de app zinnen met ≈ overslaat, leest de generator zelf elke zin
met ≈ of "is ongeveer" in de hele les (uitleg, bord, labels, hints, gekende fouten, keuzes, modelantwoord, woorden) en kijkt ze
na: een getal ≈ een afronding ervan, een som of verschil ≈ de afgeronde termen of de schatting, en in een keten van losse getallen
moet elk getal een afronding van het eerste zijn (zo vangt hij het werk van Lien, dat als enige bewust fout is). Daarna leest hij
de cijfers per rij terug van het bord (via de element-id's) en controleert hij dat elke verborgen tekst bij zijn eigen invulstap
hoort en dat de plaatshouder niets verklapt. Slotregel:

> Nagerekend: 189 afrondingen met de regel (en langs de afstand), 7 schattingen, 10 antwoordsleutels, 30 gekende fouten (geen
> twee vallen samen), 40 zinnen met ≈ en 20 controles op het bord; 162 bordelementen in de veilige zone. Alles klopt (0 fouten).
> Geschreven: public/basis/bordlessen/afronden-en-schatten.json

De rekencontrole van de app (`rekenfouten`) vindt geen enkele foute rekenzin: het werk van Lien staat alleen met ≈ op het bord,
en het antwoord van Sam alleen als "Hij kwam 5 340 uit". Er is dus geen `afronden-en-schatten.bewust-fout.json`.
`valideerBordles`: 0 fouten. Het controlescript: in orde, met één aandachtspunt (de instapvraag heeft geen hints: zo werkt de
speler bij de instap, net als in "Cijferend aftrekken"). De bordkijker (met `--streng`): 30 stappen, 45 beelden, 0 fouten, 0 waarschuwingen.

## Het bord

- **De getallenlijn** (een eigen bouwsteen in de generator, niet in `bord.py`): een blauwe hulplijn van 340 tot 350, een
  streepje per getal (48 uit elkaar), 340 en 350 groot in wit (30), de getallen ertussen
  kleiner in blauw (23). Het getal waar je naar kijkt,
  staat in geel boven de lijn met een gele pijl naar zijn plaats; de sprongetjes zijn gele boogjes boven de lijn, met hun aantal
  erboven. Het ronde getal dat het dichtst bij ligt, krijgt een roze kring. Bij een nieuw getal (342, 345) verdwijnen pijl,
  boogjes en kring van het vorige; de zinnen eronder (347 ≈ 350, 342 ≈ 340, 345 ≈ 350) blijven naast elkaar staan.
- **De regel in de kolommen:** het getal cijfer per cijfer in de kolommen (D 250, H 310, T 370, E 430), koppen in blauw (28),
  getallen 46. Een gele kring rond het cijfer waar je naar kijkt. Elke afronding is een rij eronder: ≈ links (waar bij een som het
  plusteken staat), het afgeronde getal in roze in dezelfde kolommen, en rechts in blauw de plaats ("tiental", "honderdtal",
  "duizendtal"). Zo zie je de nullen staan. De regel zelf staat onderaan in blauw (in Kijk mee en Doe mee).
- **Kleur per begrip:** wit is de opgave, blauw de koppen, de getallenlijn en de regel, geel waar je naar kijkt, roze een
  afgerond getal en de schatting (ook "350 + 290 = 640"), groen de precieze uitkomst ("Precies: 347 + 285 = 632"). Oranje komt
  niet voor: er wordt niets onthouden of geleend.
- **Het teken ≈** zit niet in het krijtlettertype; het komt uit het lettertype van het systeem. In de bordkijker is het goed
  leesbaar en even groot als de cijfers (zie l4, k3, d1, f1).
- **Niets verklappen:** in Doe mee staat een afgerond getal dat de leerling zoekt als vier vraagtekens in de kolommen (4 600 en
  5 000 hebben er vier). In Alleen staat elke opgave als zin met één vraagteken ("996 ≈ ?", "3 400 + 2 780 ≈ ?"), zodat het bord
  nergens de lengte van het antwoord toont; zo ook "296 ≈ ?" en "700 − 300 = ?". In Doe mee staat de gele kring rond het cijfer
  waar de stap over gaat (d1 de 8, d2 de 3, d3 de 6): een hulp bij het afbouwen; de kring van de vorige stap verdwijnt.
- Elke nieuwe opgave begint met een leeg bord (k5, d4, a2, a3, a4, t1; elke fase begint ook leeg).

## Keuzes (zelf beslist)

1. **Twee Kijk-mee-fases:** eerst de getallenlijn (concreet: hoe ver ligt het?), dan de regel in de kolommen (de notatie), met
   hetzelfde getal 347. De waaromvraag van k7 legt het verband: het cijfer rechts zegt of je al voorbij het midden bent.
2. **Context alleen bij de instap van de getallenlijn** (boeken in de schoolbib). De rest is kaal rekenwerk; schatten in een
   winkel of met afstanden laat ik aan de leerkracht.
3. **Afgeronde getallen in roze**, niet in groen. Het ontwerp zegt "roze is de schatting"; een afgerond getal is een schatting
   van het getal. Groen blijft voor wat precies is. Zo zie je op het bord meteen het verschil tussen 640 en 632.
4. **Beide getallen op dezelfde plaats afronden** bij een schatting, en de plaats staat altijd in de opdracht (tiental,
   honderdtal). Kiezen op welke plaats je best afrondt, is een volgende stap en zit niet in de les.
5. **De sprong over de 9** (296 ≈ 300, 996 ≈ 1 000) wordt uitgelegd als "het cijfer van de tientallen is een 9; met
   één erbij wordt het 10, en 10 tientallen zijn 1 honderdtal" (d6) en in Alleen met de getallenlijn-gedachte "welk tiental komt na 990?" (hint van a1). De fout "10 in één
   plaats" (2100, 9100) is een gekende fout.
6. **Zoek de fout gaat over in stappen afronden**, de minst zichtbare fout (elke stap op zich lijkt juist). De drie andere
   typische fouten zitten als gekende fouten met een gerichte uitleg in de invulstappen en als afleiders in f2.
7. **Ontmaskeren** (a4) vraagt alleen de schatting (een getal); dat Sam fout zit, zegt de tekst na een juist antwoord. Een
   ja/nee-vraag kan niet als invul (alleen getallen), en een extra keuzestap wilde ik niet in Alleen. In d7 doet de leerkracht
   het voor ("kom je 507 uit, dan weet je dat er iets mis is").
8. **De instapvraag is een schatting** (afronden én rekenen): wie die juist heeft, kan beide delen van de les.
9. **Klasmomenten** bij l7, d2, d5 en f2, alleen bij stappen met een vraag.
10. **Een punt bij de duizendtallen** (4.600) telt in de speler als juist, net als een spatie (4 600). Er is dus geen gekende
    fout met een punt.

## Wat een nakijker zeker moet nakijken

- De taal voor 8- tot 10-jarigen, vooral de langere uitleg van l1, k4, d1 en d6, en of "het cijfer rechts van de plaats waarop
  je afrondt" voor kinderen duidelijk genoeg is (de les zegt telkens welk cijfer het is en waar het staat).
- Of de getallenlijn op een tablet leesbaar is: de kleine blauwe getallen 341 tot 349 (grootte 23) en de
  gele boogjes.
- Of het teken ≈ op een echt toestel (iPad met Safari 14, Chromebook) even goed leesbaar is als in de bordkijker: het komt uit
  een systeemlettertype.
- De rij "≈ 4 6 4 0" met het teken links: leest een kind dat als "4 638 is ongeveer 4 640"?

- De gekende fouten "2100" (d5) en "9100" (a1): komen die bij kinderen echt voor?
- Of de lijst gekende fouten per stap niet te lang is (d2 en f3 hebben er elk vijf).
- Of de terugblik met acht regels niet te vol is.

## Na de nakijkronde (17 december 2026)

De nakijker vond alle afrondingen en schattingen juist en gaf acht punten; de hoofdsessie besliste per punt.

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 | De gekende fouten met een punt ("4.600", "5.000" ...) | Alle zeven geschrapt: de speler aanvaardt de punt van de duizendtallen nu als juist ("5.000" viel bovendien samen met "5"). De generator controleert nu dat geen twee gekende fouten in één stap samenvallen en dat geen gekende fout als het juiste antwoord telt (37 gekende fouten werden 30). |
| 2 | d3: kring en hand op de 3, terwijl de stap over het duizendtal gaat | Kring en hand staan nu bij elke stap op het cijfer waar die stap over gaat: d1 de 8, d2 de 3, d3 de 6. De kring van de vorige stap verdwijnt. |
| 3 | a1: vier vraagtekens onder 996 verraden een duizendtal | Alle vier de Alleen-opgaven zijn nu een zin met één vraagteken ("996 ≈ ?", "7 500 ≈ ?", "3 400 + 2 780 ≈ ?", "8 210 − 3 870 ≈ ?"), met de opdracht erboven. |
| 4 | f2: de afleider "Ze rondde een 5 naar boven af" is verdedigbaar | Vervangen door "Ze rondde 2 449 naar beneden af." (Lien ging naar boven). De vier opties zijn nu even kort en even gebouwd; de juiste is "Ze rondde in twee stappen af." Ook de opties van l7 zijn gelijk gemaakt. |
| 5 | "9 tientallen", "4 tientallen worden 5" is onnauwkeurig | Overal "het cijfer van de tientallen (honderdtallen, eenheden)": k3, k4, k7, d1, d5, d6, f3. |
| 6 | d6 heeft ≈ in de uitleg | Doel 2.2.26 erbij: nu 22 stappen met 2.2.26. |
| 7 | "De plaats waarop je afrondt" werd nergens ingevoerd | k1: "Het tiental is de plaats waarop we afronden: de kolom T." |
| 8 | Komma als duizendtalscheiding | Geen actie (beslissing van de hoofdsessie). |
| extra | De kleine getallen 341 tot 349 | Van grootte 20 naar 23; de bordkijker meldt geen overlap. |

Ook nagelopen (hint 1 en 2 en de uitleg van een gekende fout geven het antwoord nooit weg, ook niet dat van de volgende vraag):
hint 2 van d2, d3 en f3 vraagt nu "naar boven of naar beneden?" in plaats van het te zeggen; hint 2 van d5 en d6 geeft de uitkomst
niet meer; de uitleg van "5" (d3), "30" (d5), "9100" en "100" (a1), "7000" (a2) en "410" (d6) noemt de uitkomst niet meer; de
uitleg van "5000" in d2 verklapte het antwoord van d3 en zegt nu alleen dat het kind naar het verkeerde cijfer keek.
