# Rekenpakket voor het lager onderwijs: twaalf bordlessen wiskunde

Ontwerp van 17 december 2026. De eigenaar vroeg ("Werk nog iets groot uit") om zelfstandig een groot stuk uit te werken; de
hoofdsessie koos nummer 2 uit haar eerdere lijst: een rekenpakket van bordlessen voor het lager, bij de minimumdoelen wiskunde.
Er zijn geen prenten nodig en niets van de eigenaar. De eerste les ("Cijferend optellen: onthouden") staat al online sinds
9 december 2026 (`docs/basisonderwijs/DEMOS.md`, demo 2) en is het voorbeeld voor de rest.

## Stand van zaken

| Wat | Stand | Op wie |
|---|---|---|
| Ontwerp (dit document): lessenlijst, lesrecept, controles | **Klaar** (17 december 2026) | hoofdsessie |
| RP-1: formaat en controles (codes van minimumdoelen per stap, tekst na een juist antwoord, dekking per doel, rekencontrole) | **Klaar** (17 december 2026): `src/lib/basis/rekencontrole.ts` leest 45 rekenzinnen in de bestaande les en alle 45 kloppen; `invul.naJuist`; de registertest rekent niet meer op één les | bouwer |
| RP-2: bordkijker `tools/basis/bordlessen/toon.mjs` (elke bordstand als beeld, met controle op overlap en op de rand) | **Klaar** (17 december 2026); uitleg in `tools/basis/bordlessen/LEESMIJ.md`. Werkt ook voor de kleuterlessen in `public/basis/aanbod/` | bouwer |
| RP-3: proefles "Cijferend aftrekken: lenen", met de gedeelde bouwstenen `tools/basis/bordlessen/bord.py` | bezig | inhoudschrijver, nakijker |
| RP-4: de tien andere lessen | wacht op RP-3 | inhoudschrijvers, nakijkers, rechter |
| RP-5: overzichtspagina `#/basis/bordlessen`, één tegel op de startpagina, "Bordles bij dit doel" op de doelpagina, browsertest `tests/basis/bordlessen.mjs` | wacht | bouwer |
| RP-6: eindcontrole, kwaliteitspoort, uitrol, documenten | wacht | hoofdsessie |

## 1. De lessen

Elke les hangt aan minimumdoelen uit de officiële set; de tekst van een doel komt altijd letterlijk uit de set
(`public/leerplannen/minimumdoelen/`). Een les claimt een doel alleen als ze het echt behandelt; wat ze van een doel niet dekt,
staat in haar verantwoording.

**3de en 4de leerjaar** (set `ODS_3406`, Lager Onderwijs 4de leerjaar, Wiskunde):

| Nr. | id | Titel | Doelen (vast nummer, code) |
|---|---|---|---|
| 1 | `cijferend-optellen` | Cijferend optellen: onthouden | 93207 (2.2.25), 93209 (2.2.27). **Bestaat.** |
| 2 | `cijferend-aftrekken` | Cijferend aftrekken: lenen | 93207 (2.2.25), 93209 (2.2.27), 93211 (2.2.29, controleren met de omgekeerde bewerking) |
| 3 | `delen-met-rest` | Delen met rest | 93185 (2.2.3), 93194 (2.2.12) |
| 4 | `maal-en-gedeeld-door-10` | Maal en gedeeld door 10, 100 en 1 000 | 93203 (2.2.21) |
| 5 | `afronden-en-schatten` | Afronden en schatten | 93208 (2.2.26), 93210 (2.2.28) |
| 6 | `breuk-van-een-getal` | Een breuk van een getal nemen | 93175 (2.1.12), 93206 (2.2.24, het deel "een breuk van een getal nemen") |
| 7 | `gelijknamige-breuken` | Gelijknamige breuken optellen en aftrekken | 93205 (2.2.23), 93206 (2.2.24, het deel "gelijknamige breuken optellen en aftrekken") |
| 8 | `omtrek-en-oppervlakte` | Omtrek en oppervlakte van een rechthoek | 93223 (2.3.12), 93229 (2.3.18) |

**5de en 6de leerjaar** (set `ODS_3407`, Lager Onderwijs 6de leerjaar, Wiskunde):

| Nr. | id | Titel | Doelen (vast nummer, code) |
|---|---|---|---|
| 9 | `cijferend-vermenigvuldigen` | Cijferend vermenigvuldigen | 93322 (2.2.19), 93323 (2.2.20) |
| 10 | `cijferend-delen` | Cijferend delen | 93322 (2.2.19), 93323 (2.2.20), 93326 (2.2.23, controleren met de omgekeerde bewerking) |
| 11 | `ongelijknamige-breuken` | Ongelijknamige breuken optellen en aftrekken | 93317 (2.2.14), 93318 (2.2.15) |
| 12 | `procent-van-een-getal` | Een procent van een getal nemen | 93316 (2.2.13), 93321 (2.2.18) |

Waarom deze: het zijn procedures (het soort leerstof waar de bordles voor dient, `docs/UITLEGVORMEN.md` § 1), ze kunnen met krijt
en zonder prenten, en samen dekken ze de grote lijnen van "Bewerkingen" in beide sets, met twee uitstappen (meten, breuken).
De schrijver mag een doel uit de lijst laten vallen als de les het niet eerlijk behandelt; een doel erbij nemen mag alleen als
het in dezelfde set staat en ze het in de verantwoording aantoont.

## 2. Het lesrecept

Elke les volgt hetzelfde geraamte, zodat leerlingen en leerkrachten de vorm herkennen. Het voorbeeld is
`public/basis/bordlessen/cijferend-optellen.json` met `tools/basis/bordlessen/cijferend-optellen.md`.

| Deel | Wat | Richtwaarde |
|---|---|---|
| Leerdoel | Eén of twee zinnen in leerlingentaal, ik-vorm | |
| Instapvraag | Eén opgave zoals in "Alleen". Juist: de leerling mag meteen naar "Alleen" | 1 stap |
| Kijk mee | Van concreet (materiaal, tekening, context) naar schema naar de abstracte notatie, met hardop denken. Mag in twee fases (concreet, dan notatie) met dezelfde opgave. Eindigt met een waaromvraag | 8 tot 14 stappen |
| Doe mee | Afbouwen: eerst doet de leerkracht het meeste, daarna de leerling. Twee opgaven die verschillen | 7 tot 10 stappen |
| Zoek de fout | Eén typische fout van een verzonnen kind (alleen een voornaam): zoeken, dan zelf verbeteren | 2 tot 3 stappen |
| Alleen | Vier opgaven die echt verschillen (zie "variatie"), elk met de zekerheidsvraag; daarna een terugblik zonder vraag | 5 stappen |

- **Lengte:** 26 tot 34 stappen, 15 tot 20 minuten.
- **Variatie:** de opgaven dekken samen de moeilijkheden van het doel (bv. een nul in het getal, ongelijke lengte, de grens van
  het getalbereik). De verantwoording heeft een tabel met elke opgave en wat ze bijzonder maakt.
- **Eén ding per stap:** een stap vraagt één antwoord. Een invulstap heeft twee of drie hints (eerst een vraag, dan één stap,
  dan de uitwerking) en gekende fouten met een gerichte uitleg die zegt wat het kind waarschijnlijk deed.
- **Klasmomenten** (wisbordje, duim, overleggen) alleen bij stappen met een vraag.
- **Taal:** Vlaams Nederlands, korte zinnen. 3de en 4de leerjaar: 8 tot 10 jaar; 5de en 6de: 10 tot 12 jaar. Vakwoorden zoals in
  de doelen en zoals op school (zie "notatie"), elk vakwoord in `woorden` met een uitleg in kindertaal.
- **Contexten:** herkenbaar en neutraal (klas, sport, winkel, bakken). Geen echte personen, geen merken.
- **Niets verklappen:** wat de leerling zoekt, staat als `?` met `verborgenTot`. De hand of een hulpcijfer mag niet tonen waar
  iets te onthouden of te lenen valt voor de leerling het zelf vond.
- **Doelen per stap:** elke stap die een doel behandelt, draagt de code van dat doel in `doelen` (bv. `"2.2.27"`). Elk doel van
  de les staat in minstens één stap; een stap noemt geen doel dat niet bij de les hoort.
- **Na een juist antwoord:** `invul.naJuist` is een korte zin die na "Juist!" komt (bv. "Je onthoudt niet in elke kolom.").
  Alleen gebruiken waar het iets toevoegt.

### Het bord

- Het bord is 600 breed en 500 hoog. Alles blijft tussen x 20 en 580 en tussen y 30 en 480.
- **Kleur per begrip, in elke les hetzelfde:** wit is de opgave, blauw zijn koppen en hulplijnen (D H T E, maateenheden), oranje
  is wat je onthoudt, leent of inwisselt, groen is de uitkomst, roze is de schatting of de controle en het kader rond wat je
  ruilt, geel is waar je naar kijkt.
- **Cijfers in kolommen:** elk cijfer is een eigen tekstelement, midden uitgelijnd op een vaste kolom (60 uit elkaar), want het
  krijtlettertype heeft geen cijfers van vaste breedte. Getallen in grootte 46, koppen 28, hulpcijfers 30.
- **Breuken:** teller en noemer als eigen tekstelementen boven en onder een korte lijn (de breukstreep), nooit als "3/4" in een
  rekenstap. In lopende uitleg mag "drie vierde" of 3/4.
- **Een nieuwe opgave:** het eerste element `vervangt` alle elementen van de vorige, zodat het bord leeg begint.
- **Gedeelde bouwstenen:** `tools/basis/bordlessen/bord.py` (kolommen, getallen, breuken, een leeg bord, de kleuren). Elke les
  heeft haar generator in `tools/basis/bordlessen/maak/<id>.py`; die rekent ook elke opgave na en schrijft het lesbestand. Het
  lesbestand in `public/basis/bordlessen/` blijft de bron die de app leest.

### Notatie (zelf beslist, zie § 5)

- Duizendtallen met een spatie (4 318), kommagetallen met een komma (3,75).
- Maal is `×`, gedeeld door is `:`, ongeveer is `≈`. In antwoorden typt de leerling alleen getallen.
- Cijferend aftrekken: lenen bij de buur (het cijfer doorstrepen, één minder erboven, 10 erbij), zoals in de meeste Vlaamse
  methodes. Cijferend delen: het deeltal links, de deler rechts van een verticale streep, het quotiënt onder de deler.
- Rest: "23 : 4 = 5 rest 3".

## 3. De controles

Een model controleert niet wat een script kan controleren. Vóór een nakijker een les leest, moet dit groen zijn:

| Controle | Waar | Wat |
|---|---|---|
| Lesformaat | `valideerBordles` (`src/lib/bordles/formaat.ts`), in `src/lib/basis/bordlessen.test.ts` | Elk bestand in de map staat in het register en doorstaat de controle |
| Dekking | `src/lib/basis/bordlessen.test.ts` | Elke doelcode in een stap hoort bij de les; elk doel van de les staat in minstens één stap; de les heeft een leerdoel, een instapvraag, de vier soorten fases en een woordenlijst |
| Rekencontrole | `src/lib/basis/rekencontrole.ts`, in dezelfde test | Elke rekenzin in de les (uitleg, hints, gekende fouten, keuzes, modelantwoorden, het bord) wordt nagerekend: `a + b = c`, `a − b = c`, `a × b = c`, `a : b = c`, `a : b = c rest r`, ook met drie termen en met kommagetallen. Een bewust foute rekenzin (het werk van het kind in "Zoek de fout", een afleider) staat in `tools/basis/bordlessen/<id>.bewust-fout.json` |
| Generator | `tools/basis/bordlessen/maak/<id>.py` | Rekent elke opgave kolom per kolom na, vergelijkt elke antwoordsleutel, en rekent elke gekende fout na volgens de fout die haar uitleg noemt |
| Het bord | `node tools/basis/bordlessen/toon.mjs <id> <map>` | Tekent elke bordstand als beeld en meldt tekst die buiten het bord valt of over andere tekst staat. De schrijver bekijkt elk beeld |
| In de app | `tests/basis/bordlessen.mjs` (RP-5) | Elke les wordt als leerling doorlopen tot het einde, zonder console- of paginafouten |

Daarna: de `nakijker` rekent en leest onafhankelijk na (elke sleutel, elke volgorde, elke uitleg naast het bord), twijfelgevallen
gaan naar de `rechter`, de hoofdsessie verwerkt de bevestigde punten.

## 4. In de app

- Register: `src/lib/basis/bordlessen.ts` (bestaat). De tegels onder "Klaar om te geven" op de pagina van een leerjaar bestaan.
- RP-5: een overzichtspagina `#/basis/bordlessen` ("Bordlessen wiskunde"), per groep van leerjaren, met per les de titel en de
  codes van haar doelen; op de startpagina één tegel naar dat overzicht in plaats van een tegel per les; op de pagina van een
  minimumdoel een blok "Bordles bij dit doel"; op de pagina van een bordles een link naar het overzicht.
- Er wordt niets bewaard: geen naam, geen antwoorden (zoals nu).
- De lesbestanden (ongeveer 100 kB per stuk) komen niet in de voorcache van de service worker.

## 5. Zelf beslist door de hoofdsessie (de eigenaar kan elk punt terugdraaien)

| Keuze | Waarom | Terugdraaien |
|---|---|---|
| De elf nieuwe lessen van § 1 | Procedures, zonder prenten, bij de grote lijnen van "Bewerkingen" | Een les uit het register en de map halen |
| De lessen van het 4de leerjaar staan ook bij het 3de, die van het 6de ook bij het 5de | De sets beschrijven het einde van het 4de en het 6de; de leerstof wordt in de twee jaren ervoor opgebouwd. Zo deed de eerste les het ook | `leerjaren` in het register |
| Notatie voor lenen en voor de staartdeling (§ 2) | De meest gebruikte vorm in Vlaamse methodes; scholen verschillen | De generator van de les aanpassen en opnieuw draaien |
| Eerst vier kleuterlessen, dan het rekenpakket | Antwoord op de vraag van de eigenaar "eerst alles voor de kleuters of per thema?": per doelgroep afwerken. De kleuterlessen wachten op prenten, het rekenpakket op niets | n.v.t. |
