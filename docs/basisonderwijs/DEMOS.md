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
| 1 | De Lichtkamer voor de kleuters en voor het 6de leerjaar (de oefeningen van het goedgekeurde prototype, in de bestaande 3D-kijkdoos en schermen) | **Klaar en online** (9 december 2026): 'Lichtkamer: poppenhuis' (`#/basis/pakket/lichtkamer/einde-kleuter`) en 'Lichtkamer: lichtlabo' (`#/basis/pakket/lichtkamer/einde-6de`), elk met een lespagina, een bord en een kindscherm, drie tegels op de startpagina en 'Klaar om te geven' bij K3, L5 en L6. Ontwerp, stand en 17 eigen keuzes in `docs/basisonderwijs/LICHTKAMER-MOMENTEN.md` (LM-1 tot LM-9, elk nagekeken). Rooktest: `tests/basis/lichtkamer-momenten.mjs` (499 checks). Op 10 december 2026 keurde de eigenaar het uitzicht goed, kregen de kleuters kindwoorden in 'Wat ik al kan' en kwam 'Opnieuw (ander kind)' apart te staan (zie hieronder). **Bij de eigenaar:** de toestelproef en één keuze na de eindreview (zie de stand daar) | eigenaar |
| 2 | Een bordles voor het lager onderwijs: "Cijferend optellen: onthouden" (wiskunde, 3de en 4de leerjaar), met een eigen scherm `#/basis/bordles/cijferend-optellen` | **Klaar en online** (9 december 2026). De les: `public/basis/bordlessen/cijferend-optellen.json` (32 stappen: instap, blokjes, onder elkaar, doe mee, zoek de fout, vier sommen alleen, terugblik), verantwoording in `tools/basis/bordlessen/cijferend-optellen.md`; geschreven door de inhoudschrijver, nagerekend door de nakijker (geen rekenfout, negen punten van didactiek en taal verwerkt) en nog eens door de hoofdsessie. Het scherm: register `src/lib/basis/bordlessen.ts`, de doelen letterlijk uit de set, de speler zonder iets te bewaren; te vinden bij 'Klaar om te geven' op de pagina van het 3de en 4de leerjaar en op de startpagina. De les dekt alleen het optellen, niet het aftrekken uit beide doelen | klaar |
| 3 | Een tweede kleuterpakket, bij lesplan LP0074 "Planten classificeren" | **Klaar en online** (9 december 2026): `#/basis/aanbod/LP0074/plant-of-dier`, ook te vinden op de pagina van lesplan LP0074 onder 'Aanbod in Boosterz'. Geschreven door de inhoudschrijver en nagekeken tegen het lesplan (geen fouten, acht kleine punten verwerkt). Tot de prenten er zijn, schrijft het bord het woord in krijt | eigenaar (11 nieuwe prenten, lijst in `tools/basis/aanbod/LP0074-beelden.md`) |
| 4 | Een rondleiding in vijf minuten: `#/basis/rondleiding` | **Klaar en online** (9 december 2026): negen haltes (leerjaar, een minimumdoel, het leerplan van het GO!, een lesplan, de kleuterles op het bord, de Lichtkamer als lespagina, bord en kindscherm, de bordles voor het lager), elk met wat je toont en wat je zegt; te vinden via een link onderaan de startpagina en in de voet. Gegevens in `src/lib/basis/rondleiding.ts` (een test bewaakt dat elke halte bestaat). Nagekeken door een reviewer; zeven kleine punten verwerkt. Sinds demo 1 live staat, zijn het elf haltes: het poppenhuis en het lichtlabo erbij | klaar |

## Beslist door de eigenaar op 10 december 2026

"uitzicht is goed, doe de kindwoorden en zet Opnieuw verder":

- Het uitzicht van het poppenhuis en het lichtlabo is goedgekeurd.
- De kleuters zien en horen in 'Wat ik al kan' kindwoorden: 'ik kan het', 'ik ben er bijna', 'ik oefen nog' en 'dat komt nog'. Later die dag ("neem het kleine werk mee") kregen ook het 4de en het 6de deze woorden; vraag 9 in `LICHTKAMER-APP.md` is daarmee beantwoord.
- 'Opnieuw (ander kind)' staat apart onderaan, in een blok 'Voor de leerkracht', op minstens 48 pixels van elke andere knop.

"ja doe maar, en neem het kleine werk mee" (later op 10 december 2026):

- Twee kleuterlessen erbij, elk bij een lesplan van het GO!: "Mama en jong: in de buik of in een ei?" (`#/basis/aanbod/LP0087/mama-en-jong`, 26 stappen) en "Van zaadje tot plant" (`#/basis/aanbod/LP0094/van-zaadje-tot-plant`, 25 stappen). Ze staan ook op de pagina van hun lesplan onder 'Aanbod in Boosterz'. Geschreven door de inhoudschrijver, nagekeken tegen het lesplan, alle punten verwerkt; de stand per les staat in `docs/UITLEGVORMEN.md`.
- De kindwoorden staan nu op de drie momenten van de Lichtkamer.
- Zolang een prent ontbreekt, breekt de krijttekst in het kader in regels, zodat ze binnen het bord blijft.

Nog open bij de eigenaar: of de zin 'Vraag in de kring: …' nog aan het kind voorgelezen wordt, of Prikkelarm in de kleuterhoek blijft, en de prenten voor de kleuterlessen (47 prenten; de lijsten staan in `tools/basis/aanbod/`). Alle 47 kwamen op 14 december 2026 en staan online; de eigenaar bekijkt nog de prent `buik` bij LP0087 (ze lijkt eerder op een zakje dan op een buik).

## "Werk nog iets groot uit" (17 december 2026)

De eigenaar vroeg daarna: "Is het nuttig om eerst alles voor de kleuters te maken en dan pas verder te werken of eerder per
thema?" Antwoord van de hoofdsessie: per doelgroep afwerken, niet per thema, want een kleuterjuf heeft pas iets aan het deel
als haar lesplannen er allemaal in zitten; een thema over de leeftijden heen (de Lichtkamer) is een toonstuk. Daarom eerst:

- **De vier kleuterlessen die ontbraken**, bij de lessenlijn "Biologie van de mens": "Eerst in de buik, dan geboren"
  (`#/basis/aanbod/LP0001/eerst-in-de-buik`), "Van mijn hoofd tot mijn tenen" (`#/basis/aanbod/LP0014a/van-hoofd-tot-tenen`),
  "Onderzoeken met je zintuigen" (`#/basis/aanbod/LP0014b/zintuigen-onderzoeken`) en "Eten en drinken: onze voedingsmiddelen"
  (`#/basis/aanbod/LP0017/eten-en-drinken`). Elk van de acht ingelezen lesplannen heeft nu een les. Ze werken zonder prenten
  (het bord schrijft het woord in krijt); de 44 prenten liggen bij de eigenaar. De stand per les staat in `docs/UITLEGVORMEN.md`.
- **Het rekenpakket voor het lager** (twaalf bordlessen wiskunde bij de minimumdoelen): klaar en online sinds 17 december 2026
  op `#/basis/bordlessen` (acht lessen voor het 3de en 4de leerjaar, vier voor het 5de en 6de). Er zijn geen prenten nodig.
  Ontwerp, de lessen en wat de nakijkronde opleverde in `docs/basisonderwijs/REKENPAKKET.md`. Geen enkele les is al met
  kinderen of op een echt toestel geprobeerd.

## Zelf beslist

| Keuze | Waarom | Terugdraaien |
|---|---|---|
| De bordles voor het lager gaat over cijferend optellen met onthouden, bij de minimumdoelen 2.2.25 en 2.2.27 van het 4de leerjaar (set ODS_3406) | Een procedure, dus het soort leerstof waar de bordles voor dient; ze kan zonder formules en zonder prenten op het bord | Een andere les schrijven en het register `src/lib/basis/bordlessen.ts` aanpassen |
| Een losse bordles hangt aan een minimumdoel en krijgt een eigen adres `#/basis/bordles/<id>`; ze staat bij 'Klaar om te geven' op de pagina van het leerjaar | Voor wiskunde in het lager is er geen lesplan van het GO! in de app, dus het aanbodmodel per lesplan past niet | De ingang in het register weghalen; het scherm blijft leeg staan |
| Het tweede kleuterpakket is LP0074 "Planten classificeren" | Het sluit aan op "Dier of plant?" bij LP0065 en gebruikt dezelfde woorden | De twee bestanden onder `public/basis/aanbod/` weghalen |
| De derde en vierde kleuterles horen bij LP0087 "Zoogdieren en hun jong" en LP0094 "De levenscyclus van planten" (10 december 2026) | Het zijn de twee andere kleuterlesplannen van de lessenlijn "Biologie van organismen" in de app; zo is die lijn volledig | De bestanden van die lesplannen onder `public/basis/aanbod/` weghalen |
| In de les bij LP0087 krijgt de knop 'In de buik' een neutrale prent van een buik met een jong, zonder dier | De doos in het lesplan toont een varkensbuik; op een knop die voor koe, kat en eend dient, zou dat het antwoord kleuren | De sleutel `buik` in de les en in `tools/basis/aanbod/LP0087-beelden.md` vervangen door `varken-dik` |
| De punten van de twee nakijkrondes zijn verwerkt zonder de rechter | Geen enkel punt was een twijfelgeval: het ging om woordkeuze, volgorde en kleur, geen fout antwoord | De verantwoording per les (`tools/basis/aanbod/LP0087-verantwoording.md`, `LP0094-verantwoording.md`) geeft wat veranderde |
| Eerst de kleuters afwerken, dan het lager (17 december 2026) | Zie hierboven: per doelgroep, niet per thema | Niets terug te draaien: het is een volgorde |
| De les bij LP0001 "Nieuw leven bij de mens" zegt altijd "de baby", nooit "jij", en gaat niet verder dan het lesplan | Een kind dat geadopteerd is, in een pleeggezin woont of twee papa's heeft, valt zo buiten geen enkele zin; over hoe een baby ontstaat of geboren wordt zegt de les niets | De zinnen aanpassen in `public/basis/aanbod/LP0001/eerst-in-de-buik.json` |
| De nieuwe lessen delen prenten waar het kan (`appel` en `banaan` van LP0017, `belletje`, `oor` en `neus` van LP0014b) | Vijf prenten minder te maken | In de beeldenlijst van de les die hergebruikt een eigen prent vragen |
| Het rekenpakket telt twaalf lessen, gekozen door de hoofdsessie (17 december 2026): procedures uit "Bewerkingen", met twee uitstappen (breuken, meten) | Het soort leerstof waar de bordles voor dient, zonder prenten | Een les uit het register (`src/lib/basis/bordlessen.ts`) en uit `public/basis/bordlessen/` halen |
| De startpagina toont één tegel "Bordlessen wiskunde" in plaats van een tegel per les | Twaalf tegels overspoelen de startpagina; het overzicht groepeert ze per leerjaar | `StartScherm.tsx`: de tegels per les terugzetten |
| De speler telt een getal met een eenheid ("28 m") en de punt van de duizendtallen ("5.000") als juist | Een kind dat juist rekent, verliest geen poging aan de schrijfwijze; geldt ook voor de bordles in het secundair | `zonderEenheid` niet meer aanroepen in `src/widgets/bordles.tsx` |
| De notatie in de rekenlessen: lenen met een doorgestreept cijfer en een kleine 1, de staartdeling met het deeltal links, "eerst een 0" op de tweede rij van een vermenigvuldiging | De meest gebruikte vorm in Vlaamse methodes; scholen verschillen | De generator van de les aanpassen en opnieuw draaien |
| De rondleiding is een gewone pagina met negen haltes, zonder opslag en zonder eigen item in de navigatie | Ze dient om te tonen, niet om les mee te geven | De link op de startpagina weghalen |
| De Lichtkamer voor kleuters heet 'Lichtkamer: poppenhuis' en die voor het 5de en 6de 'Lichtkamer: lichtlabo'; ze gingen meteen online met een tegel, vóór de eigenaar het uitzicht goedkeurde | De namen komen uit het prototype; zo ging het ook bij het 4de leerjaar | De titels in `src/lib/basis/pakketten.ts`; de tegels weghalen laat de adressen werken zonder ingang |
| De kleuterhoek bewaart niets, ook niet zolang het tabblad open is; 'Opnieuw (ander kind)' en herladen wissen alles | Een gedeeld toestel zonder naam: anders ziet het volgende kind het werk van het vorige | In `useKindBewijs` de kleuters dezelfde spiegel geven als het 6de |
| De knop 'Leesinstellingen' in de kop blijft 44 pixels op het kleuterscherm; de 64 pixels geldt voor de knoppen van het kind | De knop is van de leerkracht; een grotere knop lokt net meer kindertikken uit | De regel in `src/styles/basis-lichtkamer-schermen.css` en de opmerking in `tests/basis/lichtkamer-momenten.mjs` |
| Wat het goedgekeurde prototype ook zo deed, is na de review niet aangepast (de beer verhuist na 2,4 seconden terwijl de stem nog spreekt; Prikkelarm staat in de kleuterhoek; 'Nakijken' bij de stoffen telt een lege rij als fout) | De eigenaar keurde gedrag en teksten van het prototype goed; een rechter woog elk punt daartegen af | Per punt een kleine wijziging in de les-onderdelen; de overige 16 keuzes staan in "Zelf beslist" van `LICHTKAMER-MOMENTEN.md` |
