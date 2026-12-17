# Verantwoording: bordles LP0017 'Eten en drinken: onze voedingsmiddelen'

Lesplan: `public/basis/go/lesplannen/LP0017.json` (Onze voedingsmiddelen, 2,5-4 jaar, sha256 `829e5f0a…3836f6eac`).
Manifest: `public/basis/aanbod/LP0017.json`. Bordles: `public/basis/aanbod/LP0017/eten-en-drinken.json` (25 stappen in
vier fases: 8, 6, 7 en 4). Prenten: `tools/basis/aanbod/LP0017-beelden.md`. Geschreven op 17 december 2026, op dezelfde
manier als de pakketten bij LP0065, LP0074, LP0087 en LP0094; de keuzes hieronder zijn eigen beslissingen. Het is de eerste
kleuterles in de lessenlijn "Biologie van de mens".

## Leerplandoelen (deel 2) en dekking

| Doel | Tekst in het lesplan | Gedekt in de bordles |
|---|---|---|
| WT.155 [begrijpen] | Herkennen verschillende voedingsmiddelen. Ik-doel (diploma 'De voedingsexpert'): "Ik herken verschillende voedingsmiddelen." | k1 tot k8, d1 tot d6, b2 tot b7, w1 tot w4 (alle stappen behalve b1) |

Het lesplan heeft één leerplandoel; het is gedekt. b1 (de winkel en het lege mandje klaarzetten) krijgt geen doelcode: die
stap legt alleen het spel uit. De test `aanbodBestanden.test.ts` bevestigt dat elke doelcode van het onderdeel in een stap
staat en omgekeerd.

**Wat de bordles eerlijk niet doet, en het lesplan dus zelf houdt.** Het lesplan wil dat herkennen "een zintuiglijke ervaring
en geen losse woordenlijst" wordt: kijken, vastnemen, voelen, ruiken en eventueel proeven, met echte voedingsmiddelen of
speelgoedvoeding. Dat kan een bord niet. Daarom steunt het onderdeel niet:

- stap 1 Verkennen (de mysterieuze mand met échte voedingsmiddelen vastnemen, voelen en eraan ruiken);
- stap 6 Zelfstandige verwerking (vrij spel in de winkelhoek, het knip-en-plakblad);
- de vastlegging (de dynamische muur of tafel met de kijkkaart, natekenen, echte materialen bijleggen);
- de voorkennis (in de kring vertellen wat je de voorbije dagen at en dronk): de bordles vraagt niet naar wat een kind thuis
  eet (zie keuze 3).

Waar de bordles zegt "Ik ruik eraan" of "Ik voel eraan", doet ze het hardop denken van stap 2 na; het echte ruiken en voelen
blijft bij de leerkracht met een echt voedingsmiddel in de hand (het lesplan: "Je toont het echte product en de bijhorende
prent").

**Trainen.** Deel 5 heeft drie activiteiten zonder titel. De controle eist dat `steunt.trainen` de titel letterlijk noemt, en
die is er niet; daarom staat `trainen` niet in het manifest. Inhoudelijk doet de bordles wel iets uit de tweede activiteit
("de leraar toont een prent van een voedingsmiddel in een andere vorm (bv. banaan in schijfjes). Leerlingen wijzen het
overeenkomstige voedingsmiddel op tafel aan"): b6 en b7, met een appel in stukjes (zie keuze 7). De eerste activiteit
(sorteren met echte of speelgoedvoeding) en de derde (zoeken in reclamefolders, omcirkelen, knippen) blijven in de klas.

## Welke stap van het lesplan elke fase steunt

| Fase van de bordles | Stappen | Steunt in het lesplan | Wat er letterlijk uit het lesplan komt |
|---|---|---|---|
| Kijk en luister | k1 | Doeloriëntatie en Lesdoel; deel 1, Kennis | "Voedingsmiddelen zijn producten die mensen eten of drinken" (k1: "Alles wat we eten of drinken, noemen we voedingsmiddelen."); "het stukje fruit in je brooddoos", "in jouw handen of drinkbeker" (de brooddoos en de drinkbeker); "We gaan samen ontdekken welke voedingsmiddelen wij al herkennen" (k1: "Vandaag leren we voedingsmiddelen herkennen.") |
| | k2 tot k7 | stap 2 Voorkeursinstructie; deel 1, Didactiek | "Wat zit er allemaal in ons mandje?" (stap 1, k2); "Ik zie iets geel. Het is krom. Ik ruik eraan. Ik denk dat dit een banaan is." (k2, met "iets geels"); "Ik zie iets rond. Het is rood. Ik ruik eraan. Dit is een appel. Een appel kan je eten." (k3, letterlijk); dezelfde opbouw voor brood, ei, melk en water (k4 tot k7), met de kenmerken uit deel 1 ("kleur, vorm, grootte, geur, smaak, textuur"); de namen uit deel 1: "appel, brood, banaan, water, melk, ei of koek"; "Welke lijken op elkaar?" (k7: melk en water) |
| | k8 | stap 2 | "Het correct koppelen van de gesproken naam aan het fysieke object (en het visuele woordbeeld)": onder elke prent staat de naam |
| Samen doen | d1 | stap 3 Terugkoppelen | "Wie vindt de prent die hoort bij de melk?" (d1, letterlijk in de uitleg) |
| | d2 tot d6 | stap 3 Terugkoppelen; deel 1, Didactiek | "Samen met de kinderen leg je de producten per soort bij elkaar (bijv. ... eten bij eten en drinken bij drinken ...)" (d2: "Zo leggen we samen: eten bij eten, drinken bij drinken."); "Kan je dit eten of drinken?" (de vraag van d3 en d5) |
| Boodschappen doen | b1 tot b5 | stap 4 Begeleid inoefenen; deel 2, Didactiek | "boodschappen doen", "Wat heb jij nu gekozen voor in je mandje?" (b4: "Wat kies jij voor in ons mandje?"); "Waar nodig benoem je het product samen nog een keer" (b3, b5: "Zeg het maar samen"); "Wie vindt het brood?" (b2) en "Neem iets dat je kan drinken." (b4), letterlijk uit deel 2; "Het doel is bereikt als het mandje vol is." (b7) |
| | b6, b7 | Trainen, tweede activiteit; deel 3, denklens Dynamiek | "een prent van een voedingsmiddel in een andere vorm"; "Hoe is het voedingsmiddel veranderd nadat we het in stukken hebben gesneden? Is het nog steeds hetzelfde voedingsmiddel? Waaraan herken je het?" (b7: "Ook in stukjes is het nog een appel."; b6: "Je ziet nog de rode schil.") |
| Wat weten we nu? | w1, w2 | stap 5 Kleine lesafsluiting | "We hebben vandaag verschillende voedingsmiddelen leren herkennen en we kunnen ze nu bij hun 'echte naam' noemen." (w2: "We kennen nu hun echte naam.") |
| | w3 | stap 5 | "De leerlingen doen mee aan een snelle 'benoemronde'. Elke leerling mag om de beurt één product aanwijzen op de tafel of de prentenwand en hardop zeggen wat het is." |
| | w4 | Lesdoel | "Laat op het einde van de les het lesdoel individueel verwoorden en evalueren"; het ik-doel staat op het bord en wordt voorgelezen |

Het manifest steunt stap 2, 3, 4 en 5.

## Keuzes

1. **De woorden van het lesplan, steeds dezelfde.** Voedingsmiddelen (het woord van het ik-doel, in k1 uitgelegd als "alles
   wat we eten of drinken"), eten, drinken, mandje, en de namen banaan, appel, brood, ei, melk, water, koek. De vaste zinnen
   zijn "... kan je eten." en "... kan je drinken.", zoals in het lesplan ("Een appel kan je eten.").
2. **Brooddoos en drinkbeker, geen bord.** Eten en drinken krijgen elk een vast teken: de brooddoos (eten) en de drinkbeker
   (drinken), twee woorden uit de doeloriëntatie. Een bord (om van te eten) viel af: "het bord" is voor de klas ook het
   digibord, en dat woord zou dan twee dingen betekenen als het voorgelezen wordt. Het woord "plank" (voor de winkel) staat
   om dezelfde reden niet in de voorgelezen tekst.
3. **Geen vragen over thuis.** De doeloriëntatie vraagt "Wat hebben jullie vandaag al gegeten en gedronken?" en de voorkennis
   laat kinderen vertellen wat ze aten. Dat blijft bij de leerkracht in de kring, waar ze kan inschatten wat een kind wil
   delen. Op het bord staat geen vraag over wat een kind thuis eet of in de brooddoos heeft, en de brooddoos op de prent is
   leeg. De les zegt nergens gezond, ongezond, lekker, goed of slecht eten, of mag wel of mag niet (deel 1: "Vermijd taal
   zoals goed, slecht, gezond, ongezond, mag wel of mag niet"). Geen enkele keuze vraagt wat je moet of wil eten: elke keuze
   vraagt wat iets is, of je het kan eten of drinken, of waar het ligt.
4. **Geen voedingsgroepen.** Het lesplan zegt "Gebruik dit nog niet om vaste voedingsgroepen aan te leren" en "Werk nog niet
   met vaste voedingsgroepen". De enige indeling is eten en drinken (en, in de winkel, iets aanwijzen bij zijn naam). De les
   zegt niet "fruit" of "groente", ook al staan die woorden in de didactiek van stap 2 ("brood, fruit, ...").
5. **Welke voedingsmiddelen.** Alleen de namen die het lesplan zelf noemt: appel, brood, banaan, water, melk, ei, koek (deel 1)
   en de kijkkaart van de vastlegging ("appel, banaan, brood, melk, water, ei, wortel, koek"). De wortel valt weg: het woord
   wortel betekent voor een kleuter ook het worteltje van een plant (de les 'Van zaadje tot plant' gebruikt het zo), en dat
   is precies een woord dat twee dingen betekent als het gehoord wordt. Yoghurt (uit de doeloriëntatie) valt weg omdat je
   yoghurt zowel eet als drinkt; dan is eten of drinken geen eenduidige vraag meer.
6. **Het hardop denken.** k2 en k3 nemen de twee voorbeelden van het lesplan bijna letterlijk over ("Ik zie iets geel" wordt
   "Ik zie iets geels"). Voor brood, ei, melk en water volgt de les dezelfde opbouw, telkens met kenmerken die op de prent te
   zien zijn (kleur, vorm) of die de leerkracht met het echte voedingsmiddel kan laten voelen (zacht, glad, hard). Bij melk en
   water gaat het om de kleur: melk is wit, door water kan je kijken. Dat beantwoordt de vraag "Welke lijken op elkaar?"
7. **Een appel in stukjes in plaats van een banaan in schijfjes.** Trainen geeft "bv. banaan in schijfjes". Banaan in
   schijfjes zonder schil is lichtgeel tot wit en lijkt op de prent weinig op een gele, kromme banaan. Een appel in partjes
   houdt zijn rode schil; zo kan de les zeggen waaraan je hem herkent ("Je ziet nog de rode schil"), zoals de denklens
   Dynamiek vraagt ("Waaraan herken je het?"). De vraag "Is het nog steeds hetzelfde voedingsmiddel?" krijgt in b7 het
   antwoord "Ook in stukjes is het nog een appel."
8. **De winkel op het bord.** Stap 4 is een rollenspel in kleine groepjes in de winkelhoek; de bordles doet het klassikaal na,
   met één mandje en de vragen uit deel 2 ("Wie vindt het brood?", "Neem iets dat je kan drinken."). Ze vervangt het spel in
   de hoek niet. Het mandje is "vol" met drie voedingsmiddelen; dat is genoeg om het einddoel van stap 4 ("Het doel is
   bereikt als het mandje vol is") te tonen zonder de fase te lang te maken.
9. **Afleiders.** Elke afleider is een ander voedingsmiddel uit de les dat er duidelijk anders uitziet: water naast melk (niet
   wit), een appel naast melk (eten, geen drinken), een banaan en een ei naast brood, een banaan en een ei naast melk (eten,
   geen drinken), een banaan en een ei naast de appel in stukjes (geen rode schil). Bij eten of drinken zijn de twee knoppen
   altijd "Eten" en "Drinken" in die volgorde; de juiste staat in d3 eerst en in d5 tweede. Over de zes keuzes staat het juiste
   antwoord op plaats 2, 1, 2, 1, 3 en 2. Geen enkel voedingsmiddel in een eten-of-drinken-keuze is twijfelachtig (koek: eten;
   water: drinken). Geen afleider is iets dat geen voedingsmiddel is (een steen, speelgoed): speelgoedvoeding hoort volgens
   het lesplan juist bij het spelen, en dat zou verwarren.
10. **Kleuren met één betekenis.** Oranje: eten (het woord "eten", de oranje hoepel). Blauw: drinken (het woord "drinken", de
    blauwe hoepel). Geel: de titel en het woordbeeld dat de klas zoekt ("voedingsmiddelen", "melk", "winkel", het ik-doel).
    Wit: de namen onder de prenten en de lijnen.
11. **Klasmomenten** alleen bij de zes keuzes (d1, d3, d5, b2, b4, b6). Het samen zeggen van een naam (b3, b5, w3) en het
    aanwijzen in w4 staan in de uitleg, die voorgelezen wordt.
12. **Eén plek voor de hand per stap.** De hand wijst één keer, naar het element waar de uitleg mee begint of over gaat: in k2
    tot k7 het nieuwe voedingsmiddel, in k8 het mandje, in d2 de melk in de blauwe hoepel, in b1 het mandje, in w3 de appel
    (de klas zegt de naam), in w4 het ik-doel. In b6 wijst de hand naar de appel in stukjes, niet naar het antwoord.
13. **Lengte en vorm.** 25 stappen (8, 6, 7 en 4), zoals de vorige kleuterlessen; vier fases (kijk, doe, doe, kijk). Alle
    keuzes in de doe-fases, zodat ze meetellen in de resultaten van de hoekstand.

## Voor de nakijker

- Lees elke uitleg hardop naast het bord. Let vooral op k7 ("Het lijkt op de melk": de melk staat ernaast), k8 ("Kijk: alles
  uit ons mandje": de hand op het mandje, de zes voedingsmiddelen staan ernaast, niet erin), d3 en d5 ("Uit het mandje komt":
  het kleine mandje bovenaan staat er nog), b7 ("ons mandje is vol": drie prenten op het mandje) en w3 (de hand op de appel,
  de klas zegt de naam; de uitleg zegt het antwoord niet).
- Is "voedingsmiddelen" niet te moeilijk voor 2,5 tot 4 jaar? Het is het woord van het ik-doel en van het lesplan; de les
  legt het één keer uit en gebruikt daarna vooral "eten" en "drinken".
- Is "In een brooddoos zit iets om te eten" neutraal genoeg? De zin zegt niet wat erin hoort.
- k4 zegt dat brood zacht is; dat klopt voor een zacht casinobrood (de prent), niet voor elke korst. De beeldenlijst vraagt
  daarom een zacht brood.
- k5: "Een ei kan je eten." Een rauw ei eet je niet zomaar; het lesplan noemt het ei gewoon bij de voedingsmiddelen. De les
  gebruikt het ei nooit in een eten-of-drinken-keuze, alleen als naam en als afleider.
- k1, k8 en w2 tellen melk en water bij de voedingsmiddelen. Dat volgt de definitie van het lesplan ("producten die mensen
  eten of drinken"); in de voedingsleer is water soms een aparte groep, maar daar gaat de les niet op in.
- b6: zonder prent schrijft het bord "een appel in stukjes", en dan staat het antwoord er in krijt. Kleuters lezen niet, dus
  dat lijkt aanvaardbaar zolang de prent ontbreekt (bij de vorige lessen was het net zo).
- Keuze 5: is het weglaten van de wortel terecht, of is de wortel in deze les duidelijk genoeg als groente?
- Keuze 7: de appel in stukjes in plaats van de banaan in schijfjes. Het lesplan zegt "bv.", dus het is een voorbeeld.
- Klopt de doelcode per stap? Alle stappen behalve b1 dragen WT.155; ook k1 (wat een voedingsmiddel is) en w4 (het ik-doel).

## Na de nakijkronde (17 december 2026)

De nakijker vond geen fout antwoord en geen foute doelcode. Verwerkt door de hoofdsessie:

- **d1**: de vraag "Welke prent hoort bij de melk?" werd "Welke prent is de melk?". "Hoort bij" was dubbelzinnig: verderop
  leert de les zelf dat het water bij de melk hoort (de blauwe hoepel).
- **d6**: "bij de melk" werd "bij de drinkbeker", zoals d4 "bij de brooddoos" zegt.
- **b4**: "Wat kies jij voor in ons mandje?" werd "Welke prent kan je drinken?". De eerste zin klonk als een vraag naar
  wat het kind zelf graag drinkt.
- **b2 en b6**: de terugkoppeling beschrijft nu de prent ("dit brood is bruin", "dit ei is wit en glad", "je ziet nog de
  schil") in plaats van alle brood, alle eieren en alle appels.
- **d3 en d5**: de reden die geen reden was ("een koek is hard", "water zit in een glas") is weg.
- **k1**: "alles wat mensen eten of drinken", de woorden van het lesplan, in plaats van "wat we eten of drinken".
- **k3**: "iets ronds", zoals "iets geels" en "iets wits".
- **k8**: "dit hebben we uit ons mandje gehaald", en de hand wijst naar de voedingsmiddelen in plaats van naar het mandje.

Niet veranderd: "koek" (het woord van het lesplan), de hand op de brooddoos in k1, en de prent van de appel in stukjes
die in b7 blijft staan.
