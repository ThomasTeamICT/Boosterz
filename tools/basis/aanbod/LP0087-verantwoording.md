# Verantwoording: bordles LP0087 'Mama en jong: in de buik of in een ei?'

Lesplan: `public/basis/go/lesplannen/LP0087.json` (Zoogdieren en hun jong, 2,5-4 jaar, sha256 `2648e7a4…6b0087f`).
Manifest: `public/basis/aanbod/LP0087.json`. Bordles: `public/basis/aanbod/LP0087/mama-en-jong.json` (26 stappen in vier
fases: 9, 6, 8 en 3). Prenten: `tools/basis/aanbod/LP0087-beelden.md`. Geschreven op 10 december 2026, op dezelfde manier
als de pakketten bij LP0065 en LP0074.

## Leerplandoelen (deel 2) en dekking

| Doel | Tekst in het lesplan | Gedekt in de bordles |
|---|---|---|
| WT.021 [begrijpen] | Herkennen de voortplanting bij dieren. MIA: zoogdieren hebben een draagtijd; de jongen van vogels ontwikkelen zich in een ei. Ik-doelen: "Ik herken de draagtijd bij zoogdieren." en "Ik herken dat jongen van vogels in een ei zitten." | k3 tot k8, e1 tot e7, w2, w3 |
| WT.094 [begrijpen] | Herkennen het jong van zoogdieren. Ik-doel: "Ik ken dieren die melk drinken bij de moeder." | k1, k2, k9, d1 tot d6, e8, w1 |

Beide doelen zijn gedekt door dit ene onderdeel; de test `aanbodBestanden.test.ts` bevestigt dat elke doelcode van het
onderdeel in een stap staat en omgekeerd.

k5 (de kip is de mama, het kuiken is haar jong) draagt WT.021 en niet WT.094: een kuiken is geen jong van een zoogdier. De
stap zet, zoals deel 1 vraagt, "vanaf het begin een zoogdier en een vogel naast elkaar" en hoort dus bij de voortplanting.

**Wat de bordles eerlijk niet doet, en het lesplan dus zelf houdt.** Het voelen in het mandje met stro, het rondwandelen
met een knuffel en "Zoek je maatje!" (stap 1), het zelfstandig sorteren per duo met dozen, hoepels of een praatplaat
(stap 4) en de sorteerplank met stro en kussen (stap 6) gaan met echt materiaal en blijven in de klas. De bordles steunt
daarom stap 2, 3 en 5, en niet stap 1, 4 of 6. Stap 4 doet ze wel na op het bord (buik of ei), maar klassikaal: de "Wat?" van
stap 4 vraagt "zelfstandig sorteren", en dat doet het bord niet. Van 'Trainen' laat ze alles weg wat met speelgoed, knuffels,
plastic eieren of beweging door de klas gaat ('Wie zit er in de dikke buik?', 'Wat zit er in het ei?', 'Het
baby-dierenrestaurant', 'Van ei naar kuiken', 'Knuffeldieren verzorgen', 'Dierenlied: buik, ei, melk!', 'Mama roept haar
jong'). Sommige gebaren en zinnen uit die activiteiten komen wel terug (zie hieronder), maar de activiteit zelf vervangt het
bord niet.

## Welke stap van het lesplan elke fase steunt

| Fase van de bordles | Stappen | Steunt in het lesplan | Wat er letterlijk uit het lesplan komt |
|---|---|---|---|
| Kijk en luister | k1 tot k9 | stap 2 Voorkeursinstructie | het varken en het biggetje, daarna de kip en het kuiken; "Dit biggetje hoort bij het varken, want dat is haar jong"; "Dat biggetje heeft een tijdje veilig in de buik van de moeder gegroeid. Dat noemen we de draagtijd. Mama-varken had toen een lekkere dikke buik"; "Komt dat kuiken ook uit een dikke buik? Nee hoor, dat werkt bij vogels helemaal anders! Een vogel zoals de kip legt eerst een ei in een nest, en daar broedt ze op. Na een poosje breekt de schaal open en kruipt het kuiken naar buiten."; de gebaren "een ronde buik maken of een ei nabootsen" |
| | k2, k3, k6 | deel 1, Didactiek | de modelzin "Ik zie dat dit jong kleiner is, maar dat het al lijkt op het volwassen dier."; de vaste zinnen "Het jong groeit eerst in de buik." en "Het jonge vogeltje groeit in een ei."; de "eenvoudige en veilige visuele voorstelling van een volwassen zoogdier met een jong in de buik" (prent `varken-dik`); zoogdier en vogel naast elkaar, buik en ei als "terugkerende visuele kapstok" (links buik, rechts ei, tot en met k8) |
| | k8 | deel 1, Misconcept | "Alle dieren worden geboren zoals zoogdieren." → k8: "Niet elk jong groeit in een buik." |
| | k9 | deel 1, Kennis, en het ik-doel van WT.094 | "Zoogdieren voeden hun jongen met melk"; "Ik ken dieren die melk drinken bij de moeder"; "Het kalfje is klein. Het drinkt melk bij mama." (Trainen) |
| Zoek de mama | d1 tot d6 | stap 3 Terugkoppelen en Trainen 'Zoek de mama!' | de paren koe – kalf, schaap – lam, hond – puppy (precies die uit 'Zoek de mama!' en uit deel 1); "Dit is de mama. Dit is haar jong."; "Samen leggen ze het grote dier bovenaan en het jong er net onder" (elke mama boven, haar jong eronder); de vraag "Bij welk volwassen dier hoort dit jong?" (deel 1) |
| Buik of ei? | e1 tot e8 | stap 3 Terugkoppelen en Trainen 'Ei of buik?' en 'Het grote ei of buik-spel' | de vraag "Groeide dit biggetje in een ei of veilig in de buik van de mama?" (stap 3) en "Groeide dit diertje in een ei of in een buik?" (stap 4); de twee hoepels van stap 4, optie 2; op de knoppen een buik en een ei, zoals de dozen in stap 4, optie 1 (de buik is een neutrale prent, zie keuze 8); de dieren van 'Ei of buik?' (eend, koe, kat); het klasmoment is 'Het grote ei of buik-spel' ("De leerlingen maken met hun armen een ei" of "een grote buik"); e8 komt uit 'Het baby-dierenrestaurant' ("een kuiken → geen melk bij de mama") |
| Wat weten we nu? | w1 tot w3 | stap 5 Kleine lesafsluiting | "We sluiten onze les af als echte dierenkenners!"; "De mama-koe en het varken krijgen een jong via een dikke buik (draagtijd), en de kip legt een ei. Wie weet er nog één dier en zijn baby?"; de fotokaarten varken – biggetje en kip – kuiken uit de vastlegging; de gebaren buik, ei en melk uit 'Dierenlied: buik, ei, melk!' |

De titels van 'Trainen' in het manifest staan er letterlijk zoals in deel 5 (de controle eist dat).

## Keuzes

1. **De woorden van het lesplan, steeds dezelfde.** De mama, het jong, de buik, een ei, groeien, de draagtijd, geboren, melk
   drinken bij de mama, vogel. De jongen heten zoals in deel 1 en 'Trainen': het biggetje, het kuiken, het kalfje, het
   lammetje, de puppy, het kitten, het eendje. Het lesplan wisselt tussen "kalf" en "kalfje", "lam" en "lammetje", "moeder",
   "mama" en "volwassen dier"; de bordles kiest telkens het woord uit de zinnen voor de kinderen ("kalfje", "lammetje",
   "mama") en houdt dat vast. "Volwassen dier" valt weg: "mama" is wat het lesplan tegen de kinderen zegt.
2. **Geen "zoogdier" tegen de kinderen.** Het lesplan gebruikt het woord zoogdier alleen in de tekst voor de leerkracht; in
   alle zinnen voor de kinderen staat "de buik van de mama". De bordles doet hetzelfde. "Vogel" gebruikt ze wel, want het
   lesplan zegt het tegen de kinderen ("dat werkt bij vogels helemaal anders").
3. **"Bij de meeste zoogdieren."** Deel 1 zegt zorgvuldig dat het jong "bij de meeste zoogdieren" in de buik groeit. De
   bordles zegt nooit "alle zoogdieren" of "alle dieren"; de zin "Het jong groeit eerst in de buik" (de vaste zin
   van het lesplan) staat altijd bij een getoond dier (het varken in k3, k4 en w2). Wat wel als regel klinkt, klopt zonder
   uitzondering: "niet elk jong groeit in een buik" (k8) en "de kip is een vogel, het kuiken groeit in een ei".
4. **Weggelaten omdat het niet klopt of verwarrend is.**
   - 'Het baby-dierenrestaurant' zegt "een kuiken → geen melk bij de mama, maar uit het ei". Een kuiken krijgt na het
     uitkomen niets "uit het ei"; de bordles houdt alleen het eerste deel: "Het kuiken drinkt geen melk bij de mama" (k9) en
     "Het eendje drinkt geen melk bij de mama" (e8).
   - Stap 5 zegt "Elk groot dier heeft een lief jong." Dat klopt niet (niet elk dier heeft een jong); de bordles laat het weg.
   - Stap 4 zegt "Voel maar aan je buik, dat zat in de buik van de mama!" bij het kalf. Dat kan lezen alsof het kalf in de
     buik van het kind zat. Om dezelfde reden legt de klas nooit de handen op de eigen buik na "het jong groeit in de buik";
     het gebaar is dat van stap 2 ("een ronde buik maken"): "Maak met je handen een ronde buik, zoals de mama." (k4, w2).
   - "Mama-varken had toen een lekkere dikke buik" staat in de verleden tijd, zoals in het lesplan: "Kijk, de mama had een
     dikke buik. In de buik groeide een jong. Zo groeide ook het biggetje eerst in de buik van de mama." (k3). Het biggetje
     blijft daarbij naast de mama staan.
5. **Geen bevruchting, geen embryo.** Zoals deel 1 vraagt: geen uitleg over hoe het jong in de buik of in het ei komt. Het
   broeden staat er alleen in de woorden van stap 2 ("Ze broedt op het ei").
6. **Van bekend naar minder bekend.** Kijk en luister gebruikt de paren van het lesplan zelf (varken – biggetje, kip –
   kuiken). Zoek de mama gaat van kalfje naar lammetje naar puppy, telkens met een andere mama, zodat "niet één bekend dier
   het model voor alle zoogdieren wordt" (deel 1). Buik of ei begint met een vogel die nog niet op het bord stond (het
   eendje), dan het bekende kalfje en daarna het kitten.
7. **Afleiders.** Bij "Wie is de mama?" is de afleider een dier waarvan de kinderen het jong al kennen of zo meteen leren
   (de kip met haar kuiken, het varken met zijn biggetje, de kat met haar kitten), en de uitleg bij de foute knop noemt dat
   jong. Zo is de afleider ondubbelzinnig fout en leert de foute keuze toch iets. Bij "Wie drinkt melk bij de mama?" staat
   het kitten tegenover het eendje: een eendje drinkt nooit melk bij de mama. Bewust geen water als afleider bij melk, want
   jonge dieren drinken ook water.
8. **Een neutrale buik op de knop "In de buik".** Stap 4, optie 1 van het lesplan zet een foto van een dikke varkensbuik op
   de doos voor alle jongen uit de buik. De bordles wijkt daarvan af (beslissing van de hoofdsessie, nakijkronde van
   10 december 2026): de knop "In de buik" toont de nieuwe prent `buik`, een ronde buik met een klein jong erin zonder
   herkenbare diersoort. De knop staat bij het kalfje en het kitten; met een varken erop kan een kleuter denken dat het
   kalfje in een varken groeide. `varken-dik` staat alleen nog op het bord in de kijk-fase en de terugblik.
9. **Mama boven, jong eronder.** In Zoek de mama legt de hand elke mama boven en haar jong eronder, zoals stap 3 vraagt.
   Daardoor blijven de drie paren op het bord staan voor de samenvatting in d6.
10. **Klasmomenten** alleen bij de keuzes. Bij buik of ei is het klasmoment het gebaar uit 'Het grote ei of buik-spel'
    (dikke buik of een ei met de armen), zodat de hele klas antwoordt zonder te wijzen. De andere gebaren (met de handen een
    ronde buik maken zoals de mama, doen alsof je drinkt, een ei met je armen) staan in de uitleg, die voorgelezen wordt.
11. **Geen meervoud "jongen" in de voorgelezen tekst.** Voorgelezen klinkt "de jongen" als jongetjes. De bordles zegt "een
    jong", "elk jong" of noemt de dieren (k8, d6, e8). In deze verantwoording staat het meervoud wel.
13. **De juiste knop niet altijd eerst.** De speler schudt de opties niet; de juiste staat eerst in d1, d5 en e6, tweede
    in d3, e2, e4 en e8.
14. **Lengte en vorm.** 26 stappen, zoals LP0074 (26); vier fases (kijk, doe, doe, kijk). Alle keuzes in de doe-fases,
    zodat ze meetellen in de resultaten van de hoekstand.
12. **Prenten.** 18 sleutels: 3 hergebruikt uit LP0065 (`kip`, `schaap`, `kat`), 15 nieuw (waarvan `buik` alleen op de knop). Elk jong wordt getekend naar de
    prent van zijn mama, zodat het op het bord zichtbaar "kleiner is, maar al lijkt op" de mama.

## Nakijkronde van 10 december 2026

Geen fout antwoord en geen vakinhoudelijke fout; elf punten en één beslissing van de hoofdsessie, allemaal verwerkt:

- k3 vervangt alleen het varken door `varken-dik`; het biggetje en het woord "jong" blijven staan, en de uitleg staat in de
  verleden tijd ("de mama had een dikke buik ... Zo groeide ook het biggetje eerst in de buik van de mama"). Daardoor staat
  het biggetje in k4 tot k8 op het bord, en klopt "Het biggetje groeide in de buik van de mama" in k8.
- k4 en w2: "Leg je handen op je buik" werd "Maak met je handen een ronde buik, zoals de mama." (keuze 4).
- Nergens nog het meervoud "jongen" in voorgelezen tekst: k8 "Niet elk jong groeit in een buik.", d6 "Een jong is kleiner
  dan de mama, maar het lijkt al op de mama.", e8 "Kijk naar de hoepels. Het kalfje is klein. Het drinkt melk bij de mama.
  En het kitten? En het eendje?" (de nakijker stelde "Het kalfje en het kitten drinken melk bij de mama" voor; dat verraadt
  het antwoord op de vraag die volgt, dus noemt de uitleg alleen het kalfje).
- De juiste optie staat nu tweede in d3, e4 en e8 (en al in e2); de terugkoppelingen en klasmomenten noemen geen plaats.
- Kortere vragen, want de speler leest de opties zelf voor: "Wie is de mama van het kalfje?" (en lammetje, puppy) en "Wie
  drinkt melk bij de mama?". "Zoek de mama!" ging uit de uitleg van d1 (het deeldoel zegt het).
- e1: "Elke keer komt er een jong. Dan kiezen we: in welke hoepel hoort het?"; de hand wijst naar de oranje hoepel (het
  formaat kent één `wijsNaar` per stap).
- e7: de hand wijst naar het midden van het kitten (188, 368).
- w1 "Doe maar alsof je drinkt."; w2 "Het jong groeit eerst een tijdje in de buik van de mama. Dat noemen we de draagtijd.";
  het leerdoel zegt "die tijd heet de draagtijd".
- Nieuwe prent `buik` voor de knop "In de buik" (keuze 8).

Goed bevonden en ongewijzigd: het woord draagtijd, "het kitten" en "de puppy", de vaste zin "Het jong groeit eerst in de
buik", e2 met "De eend is een vogel, net als de kip" en de claim op 'Trainen'.

## Voor de nakijker

- Lees na de wijziging van k3 nog eens hardop naast het bord: links staan vanaf k3 `varken-dik`, het biggetje, "mama",
  "jong", "buik" en (vanaf k4) "draagtijd" samen. Kijk na of het bord links niet te vol wordt naast de lijn van k8 (het
  biggetje eindigt op x 280, de lijn staat op x 300). Nagekeken door de hoofdsessie op 10 december 2026 in de browser, zonder
  prenten: er is plaats genoeg, niets raakt de lijn. Opnieuw bekijken zodra de prenten er zijn.
- Kijk na of de beschrijving van `buik` in de beeldenlijst een prent geeft die kleuters als "buik" herkennen zonder dier.
  Stand op 14 december 2026: de prent is er en lijkt eerder op een zakje met een slapend jong; de eigenaar beslist of ze blijft.
