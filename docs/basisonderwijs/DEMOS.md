# Vier demo's voor het basisdeel (december 2026)

De eigenaar (9 december 2026): "ik wil nog wat meer zaken maken als demo". De hoofdsessie stelde er vier voor; het antwoord was
"Doe alle 4 zo zelfstandig mogelijk". De eigenaar was daarna niet bereikbaar: wat de hoofdsessie zelf besliste, staat in
"Zelf beslist" onderaan, zodat hij het achteraf kan nakijken en terugdraaien.

Waarom deze vier: tot nu toonde het basisdeel twee losse lessen (de Lichtkamer voor het 3de en 4de leerjaar, en één kleuterles
zonder prenten). De demo's laten zien dat het om een werkwijze gaat: dezelfde vorm op drie leeftijden, in een ander vak, en bij een
tweede lesplan.

## Stand van zaken

| Nr. | Demo | Stand | Op wie |
|---|---|---|---|
| 1 | De Lichtkamer voor de kleuters en voor het 6de leerjaar (de oefeningen van het goedgekeurde prototype, in de bestaande 3D-kijkdoos en schermen) | **Ontwerp klaar, bouw loopt** (9 december 2026): `docs/basisonderwijs/LICHTKAMER-MOMENTEN.md` (bouwplan LM-1 tot LM-9, met 17 eigen keuzes in de tabel "Zelf beslist" daar) | hoofdsessie |
| 2 | Een bordles voor het lager onderwijs: "Cijferend optellen: onthouden" (wiskunde, 3de en 4de leerjaar), met een eigen scherm `#/basis/bordles/cijferend-optellen` | **Klaar en online** (9 december 2026). De les: `public/basis/bordlessen/cijferend-optellen.json` (32 stappen: instap, blokjes, onder elkaar, doe mee, zoek de fout, vier sommen alleen, terugblik), verantwoording in `tools/basis/bordlessen/cijferend-optellen.md`; geschreven door de inhoudschrijver, nagerekend door de nakijker (geen rekenfout, negen punten van didactiek en taal verwerkt) en nog eens door de hoofdsessie. Het scherm: register `src/lib/basis/bordlessen.ts`, de doelen letterlijk uit de set, de speler zonder iets te bewaren; te vinden bij 'Klaar om te geven' op de pagina van het 3de en 4de leerjaar en op de startpagina. De les dekt alleen het optellen, niet het aftrekken uit beide doelen | klaar |
| 3 | Een tweede kleuterpakket, bij lesplan LP0074 "Planten classificeren" | **Klaar en online** (9 december 2026): `#/basis/aanbod/LP0074/plant-of-dier`, ook te vinden op de pagina van lesplan LP0074 onder 'Aanbod in Boosterz'. Geschreven door de inhoudschrijver en nagekeken tegen het lesplan (geen fouten, acht kleine punten verwerkt). Tot de prenten er zijn, schrijft het bord het woord in krijt | eigenaar (11 nieuwe prenten, lijst in `tools/basis/aanbod/LP0074-beelden.md`) |
| 4 | Een rondleiding in vijf minuten: `#/basis/rondleiding` | **Klaar en online** (9 december 2026): negen haltes (leerjaar, een minimumdoel, het leerplan van het GO!, een lesplan, de kleuterles op het bord, de Lichtkamer als lespagina, bord en kindscherm, de bordles voor het lager), elk met wat je toont en wat je zegt; te vinden via een link onderaan de startpagina en in de voet. Gegevens in `src/lib/basis/rondleiding.ts` (een test bewaakt dat elke halte bestaat). Nagekeken door een reviewer; zeven kleine punten verwerkt. **Volgt:** haltes voor de Lichtkamer bij kleuters en 6de leerjaar zodra demo 1 live staat | hoofdsessie |

## Zelf beslist

| Keuze | Waarom | Terugdraaien |
|---|---|---|
| De bordles voor het lager gaat over cijferend optellen met onthouden, bij de minimumdoelen 2.2.25 en 2.2.27 van het 4de leerjaar (set ODS_3406) | Een procedure, dus het soort leerstof waar de bordles voor dient; ze kan zonder formules en zonder prenten op het bord | Een andere les schrijven en het register `src/lib/basis/bordlessen.ts` aanpassen |
| Een losse bordles hangt aan een minimumdoel en krijgt een eigen adres `#/basis/bordles/<id>`; ze staat bij 'Klaar om te geven' op de pagina van het leerjaar | Voor wiskunde in het lager is er geen lesplan van het GO! in de app, dus het aanbodmodel per lesplan past niet | De ingang in het register weghalen; het scherm blijft leeg staan |
| Het tweede kleuterpakket is LP0074 "Planten classificeren" | Het sluit aan op "Dier of plant?" bij LP0065 en gebruikt dezelfde woorden | De twee bestanden onder `public/basis/aanbod/` weghalen |
| De rondleiding is een gewone pagina met negen haltes, zonder opslag en zonder eigen item in de navigatie | Ze dient om te tonen, niet om les mee te geven | De link op de startpagina weghalen |
