# Eenvoudige ingang "Nieuwe cursus" (oktober 2026)

De eigenaar (15 oktober 2026), na het testen voor een demo: "over het algemeen gaat dit nog te moeilijk werken voor de gemiddelde
leerkracht, dus we moeten een betere manier vinden." Een gewone leerkracht denkt in "ik geef Nederlands in 1B en wil een cursus over
begrijpend lezen", niet in sets, minimumdoelen, leerplannen of beroepskwalificaties. De app moet die vertaling zelf maken.

Afgesproken werkwijze: (1) proefleerkrachten in de echte app, (2) voorstellen voor de ingang met schetsen, de eigenaar kiest,
(3) bouwen in stappen met review en rechter. Daarnaast: de AI-cursusbouwer in etappes (eerst het kader, dan per hoofdstuk), zie § 3.

## Hervatten (hervat op 15 december 2026)

De eigenaar parkeerde het werk op 15 oktober 2026 om financiële redenen en gaf op 15 december 2026 het teken om verder te gaan
("Start cursusbouwer"). Dit blok is het startpunt voor elke volgende sessie: lees het eerst, samen met `CLAUDE.md`.

**Waar het werk nu staat (15 december 2026):**

- **Stap 1, de ingang:** de eigenaar koos op 15 december 2026 voor **voorstel B, stap voor stap** (§ 5), afgesloten met het
  overzicht "Klopt dit?"; C (één zin) later als versneller. Het bouwplan staat in § 6 (pakketten NC-1 tot NC-5).
- **Stap 2, de AI-cursusbouwer in etappes:** ontworpen (§ 4), gebouwd, gereviewd en **live sinds 15 december 2026** (pakketten
  CB-1 tot CB-3). Wat de review opleverde en wat bij de eigenaar ligt: § 4.9.
- **Ingang B:** alle vijf de pakketten zijn klaar en live: de kern (NC-1), het scherm (NC-2, `#/cursussen/nieuw`), het
  aankomen na de wizard (NC-3), praktijk (NC-4) en later een doel toevoegen (NC-5). **De review is klaar en hersteld** (drie reviewers op de
  ingang, één op het venster "Een doel toevoegen", de rechter; § 6.11). De stand per pakket staat in de tabel "Stand van
  zaken"; wat afwijkt en nog openstaat in § 6.7 tot § 6.12. **Bij de eigenaar ligt nog één vraag uit de review (§ 6.11, vraag 2; de
  eerste en de derde zijn beantwoord) en twee keuzes over de AI-cursusbouwer (§ 4.9).** Wat "Haal weg uit deze richting" doet
  (alleen die klas), bevestigde de eigenaar op 17 december 2026 (§ 6.12). Een cursus voor meer klassen staat sinds 17 december 2026 in de lijsten van
  elke klas (§ 6.12). Wat hierna kan: voorstel C (één zin) als versneller en de link "Doelen van een ander vak erbij" in de
  stap met de doelen.

### Waar we staan

**De kern van Boosterz staat live** (https://thomasteamict.github.io/Boosterz/): cursussen en oefeningen maken, delen met een klas,
leerlingen die zonder account werken, resultaten, de AI-studio met de eigen sleutel van de leerkracht. Daarbovenop, in oktober 2026:

| Wat | Waar het ontwerp staat |
|---|---|
| Officiële minimumdoelen (maandelijks opgehaald), leerplannen inlezen met een controlepoort, een eigen doelenlijst samenstellen | `docs/LEERPLANNEN.md` |
| Studierichtingen: de doelen per richting en jaar, cursushulp zonder AI, dekking over cursussen heen, gaten dichten, Mijn richtingen, klas aan richting | `docs/STUDIERICHTINGEN.md` § 1-22 |
| Beroepskwalificaties per richting (fase 3) en de dekking op competenties overal, competenties plannen (fase 3b) | `docs/STUDIERICHTINGEN.md` § 23-24 |
| Samenstellen sturender ("Voor welke leerlingen?", tweelingen met één klik) en de brug van een doelenlijst naar een cursus | `docs/LEERPLANNEN.md` § 16 |
| Snelle verbeteringen na de proefleerkrachten (dekking leesbaar en eerlijk, delen met de link die werkt, opbouw, vindbaarheid) en "oefening" in plaats van "widget" | dit document, § 2.5 |

### De vraag van de eigenaar en de afgesproken lijn

"Over het algemeen gaat dit nog te moeilijk werken voor de gemiddelde leerkracht." Een leerkracht denkt in "ik geef Nederlands in 1B
en wil een cursus over begrijpend lezen", niet in sets, minimumdoelen, leerplannen of beroepskwalificaties. De app moet die vertaling
zelf maken. Vier nagespeelde proefleerkrachten (§ 2) bevestigen het: iedereen haalde zijn doel, maar via omwegen en met twijfels.

**De lijn voor de volgende stappen, in deze volgorde:**

1. **Voorstellen voor één eenvoudige ingang "Nieuwe cursus"** (twee of drie, met schetsen van de schermen); de eigenaar kiest. Eisen
   in § 2.5: een grote knop op de startpagina; drie vragen in de taal van de leerkracht (voor wie, waarover, hoe starten); de app kiest
   de officiële doelen en maakt het leerplan onzichtbaar; één telling (uitgewerkt, gepland, nog niet) tegen wat de leerkracht koos;
   afsluiten met "Geef aan je klas". Leerplannen, sets, studierichtingen en de samenstelwizard gaan naar "Gevorderd". De eigenaar
   keurde de richting goed ("Nieuwe cursus" als hoofdingang, de rest onder "Gevorderd").
2. **De AI-cursusbouwer in etappes** (§ 3): eerst het kader (thema's, hoofdstukken, secties met hun doelen, klein antwoord, dekking
   meteen zichtbaar en aan te passen), dan de inhoud per hoofdstuk met een voortgangsbalk; elk klaar hoofdstuk wordt meteen bewaard en
   een mislukt hoofdstuk kan apart opnieuw. Herbruikbaar: `runBatch` (`aiBatch.ts`), optimaliseren per hoofdstuk, het geraamte met
   doelcodes, de nagebootste AI in `tests/ai/mock-cursus.mjs`. Ook de oorzaak van het "blokkeren" wegnemen (de stream zet bij elk
   stukje de hele tekst opnieuw in de state).
3. **Bouwen in fasen** volgens de werkwijze in `CLAUDE.md`, met review en rechter.

Tip voor de kosten: één ontwerpfase met een paar voorstellen en de keuze van de eigenaar kost weinig; de grote kost zit in het bouwen
met veel agents en in de volledige rooktest (±8 minuten per run, twee keer). Werk per fase en meld het resultaat tussendoor.

### Wat wacht, en op wie

| Wat | Op wie | Wanneer |
|---|---|---|
| De maandelijkse data-PR nakijken (T7 en W2 in het rapport) en samenvoegen op teken van de eigenaar | hoofdsessie, eigenaar | na 3 november 2026 |
| Antwoord van TechLoket over de licentie van de onderwijsdata (`docs/STUDIERICHTINGEN.md` § 23.10); tot dan "algemene bronvermelding" | eigenaar | open |
| Een licentie voor de repo zelf, vóór een brede uitrol | eigenaar | open |
| De takken van de gesloten proef-PR's #7, #8 en #9 verwijderen (de sessie mocht dat niet) | eigenaar | open |
| Werkkeuzes W1-W15 (`STUDIERICHTINGEN.md` § 23.12), V1-V10 (§ 22), X1-X11 (§ 24.11): de werkkeuze geldt tot de eigenaar beslist | eigenaar | open |
| Niveaumodel (`docs/NIVEAUS.md`): pas starten op teken van de eigenaar | eigenaar | later |

**Kleinere vervolgpunten uit de reviews** (geen haast, telkens met de plaats in de code in de stand van zaken hieronder):
de telling van doelen met code "0000" (uitleg in 46 officiële sets die nu als doel meetelt: eerst nakijken, raakt de dekking overal);
dezelfde "19 tegenover 24" bij de minimumdoelen als bij de competenties; de overige woorden rond delen ("klaslink", "klaspakket",
"klascode" op de klaspagina's en in de Hulp) gelijktrekken met "link voor je leerlingen"; de kopbalk van de cursuseditor op de gsm;
een ondertitel uit Word naar de ondertitel van de cursus (nu wordt tekst tussen de Titel en de eerste Kop 1 een inleidend hoofdstuk met de naam van de cursus); de regressiescripts in `tests/herstel/` zoeken nog op oude schermteksten met "widget" (mechanisch aanpassen en één keer draaien; ze vallen buiten de poort); de nieuwe hoofdstuknamen van het geraamte: een cursus die met de oude namen gemaakt werd, krijgt bij "gaten dichten" een tweede hoofdstuk naast het oude, en eigen thema's met " · " in een eigen kopie van een samengestelde lijst worden nu ook ingekort (beperken tot labels waarvan een doel refs heeft, `richtingCursus.ts` `hoofdstukTitels`).

**Laatste controle bij het parkeren (commit a08f292):** 6.033 unittests, de rooktest twee keer groen (1.254 checks), AI-cursus en AI-studio met nagebootste AI groen, lint 0 fouten (47 waarschuwingen). **Basislijn bij het hervatten (commit 4e9a7e8, 15 december 2026):** 9.151 unittests, `tests/ai/mock-cursus.mjs` en `tests/ai/mock-studio.mjs` groen. **Let op het budget:** het kritieke leerlingpad is 336,3 kB tegen een grens van 336,8 kB (bij het parkeren 334,5 tegen 334,6). Wie iets toevoegt op het leerlingpad, verplaatst eerst code of verhoogt het budget bewust in `vite.config.ts`, met een geschiedenisregel.

### Zo begin je de volgende sessie

1. Lees `CLAUDE.md` en dit blok; `git pull` op `claude/bookwidgets-web-app-kvcfim`.
2. Draai de kwaliteitspoort uit `CLAUDE.md` (lint, typecheck, unit tests, build, de rooktest twee keer na elkaar, `tests/ai/mock-studio.mjs`).
3. Geef elke bouwagent de regels uit `docs/werkwijze/regels-bouwagents.md` mee (eigen worktree met een symlink naar `node_modules`,
   geen git stash/checkout/reset/commit, alleen de genoemde bestanden, poorten groen vóór opleveren, verslag in het Nederlands).
4. Kijk in de tabel "Stand van zaken" welk pakket wacht, en op wie.

## Stand van zaken

| Wat | Stand | Op wie |
|---|---|---|
| Proefleerkrachten (vier personas, zonder AI-sleutel) en synthese | **Klaar** (15 oktober 2026): § 2 | agents |
| Verkenning AI-cursusbouwer (waarom hij vastloopt) | **Klaar** (15 oktober 2026): § 3 | agents |
| Snelle verbeteringen uit § 2.5 | **Klaar en live** (15 oktober 2026): vier pakketten, review en rechter per pakket, daarna de bevestigde punten hersteld (o.a. "gepland" als eigen status in de dekkingstabel, de namen van het geraamte bepaald over het hele leerplan zodat gaten dichten nooit in het verkeerde hoofdstuk schrijft, één naam per link bij delen, "LO" en "lichamelijke opvoeding" overal vindbaar). De telling van code 0000 bewust apart (zie Hervatten) | bouwers, reviewers, rechter, hoofdsessie |
| Voorstellen voor de ingang "Nieuwe cursus" (met schetsen) | **Klaar** (15 december 2026): drie klikbare schetsen, § 5. **De eigenaar koos B** (stap voor stap) | eigenaar |
| Ingang B: bouwplan (§ 6) | **Klaar** (15 december 2026): vijf pakketten NC-1 tot NC-5 | hoofdsessie |
| Ingang B: NC-1 (kern: klas zoeken, onderwerp naar doelen, de wizardlogica, meer dan één klas, één bewaarkern) | **Klaar** (15 december 2026): `klasZoek.ts`, `onderwerpDoelen.ts`, `nieuweCursus.ts`, `cursusMaken.ts`, `nieuweCursusTeksten.ts`, het veld `ook` op de doelgroep; de twee bestaande vensters bewaren via de kern. Nog door geen scherm gebruikt. Afwijkingen van § 6.3 in § 6.6 | kernbouwer |
| Ingang B: NC-2 (het scherm: route, de vijf stappen, menu Nieuw, startpagina, `tests/nieuwe-cursus.mjs`) | **Klaar en live** (15 december 2026): `NieuweCursusPage.tsx` (eigen chunk, 40 kB), de stappen in `src/components/nieuwecursus/`, "Nieuwe cursus" bovenaan het menu Nieuw met de groep "Gevorderd", de knop op de startpagina. Afwijkingen en wat nog niet getest is in § 6.7. Nog niet gereviewd (de review komt na NC-3) | bouwer, hoofdsessie |
| Ingang B: NC-3 (aankomen: Word of pdf met klas en doelen, welkom en "Geef aan je klas" in de editor, Gevorderd op de cursuspagina) | **Klaar en live** (15 december 2026): `ImportPage.tsx` leest de klas, de doelen en de titel van de wizard; de editor heeft altijd de knop "Geef aan je klas" en één keer de welkomstbalk (`nieuwWelkom.ts`, `NieuwWelkom.tsx`); de cursuspagina heeft "Nieuwe cursus" als hoofdknop en een rij "Gevorderd:". Browsertest `tests/nieuwe-cursus-aankomen.mjs`. Afwijkingen in § 6.8. Nog niet gereviewd | bouwer, hoofdsessie |
| Ingang B: NC-4 (praktijk: de competenties van het beroep) | **Klaar en live** (15 december 2026): de vraag "algemeen vak of praktijk?" bij één klas met beroepskwalificaties, de competenties in stap 3 (`BkKeuze`, lui), het overzicht en het maken via het recept van `maakMetBk`; de zuivere logica in `src/lib/nieuweCursusPraktijk.ts` (22 tests), drie blokken erbij in `tests/nieuwe-cursus.mjs`. Afwijkingen in § 6.9. Nog niet gereviewd | bouwer, hoofdsessie |
| Ingang B: NC-5 (later een doel toevoegen) | **Kern klaar** (15 december 2026): `src/lib/leerplanUitbreiden.ts` (33 tests; bestaande doelcodes verschuiven nooit, een gedeeld leerplan krijgt eerst een kopie). Het venster "Een doel toevoegen" in de editor (`DoelToevoegen.tsx`, eigen chunk van 15 kB; knop "Doel toevoegen" in de kopbalk naast "Doelendekking") is **klaar en live** (15 december 2026), met een blok in `tests/nieuwe-cursus-aankomen.mjs`. Wat de kern beslist in § 6.9, het venster in § 6.10. Nog niet gereviewd | kernbouwer, bouwer, hoofdsessie |
| Ingang B: review per invalshoek, rechter, herstel | **Klaar en hersteld** (15 december 2026): drie reviewers (correctheid; toegankelijkheid en taal; opslag, privacy en bundel) op NC-1 tot NC-4 en de kern van NC-5: 31 kandidaten, geen hoge; de rechter bevestigde er 22. De herstellijst is uitgevoerd; het venster van NC-5 kreeg een eigen review (één middelgroot punt, hersteld). Wat hersteld is, wat bleef liggen en de drie vragen voor de eigenaar: § 6.11 | reviewers, rechter, hoofdsessie |
| Een cursus voor meer klassen bij elke klas | **Klaar en live** (17 december 2026, antwoord van de eigenaar "Toon bij elke klas"): de cursus staat in de lijst van elke richting en klas, "Haal weg uit deze richting" haalt alleen die klas weg, de editor toont "Ook voor: …". Eén reviewer, vijf kleine punten hersteld. "Alleen die klas" bevestigd door de eigenaar op 17 december 2026: § 6.12 | hoofdsessie, reviewer |
| Review van CB-1 | **Klaar en hersteld** (15 december 2026): twee reviewers, de rechter bevestigde tien punten (één middelgroot, negen klein); alle tien hersteld in `src/lib/aiBouw.ts`, elk met een unittest (81 tests) | reviewers, rechter, hoofdsessie |
| AI-cursusbouwer in etappes: ontwerp | **Klaar** (15 december 2026): § 4 | hoofdsessie |
| AI-cursusbouwer in etappes: CB-1 (logica met tests) | **Klaar** (15 december 2026): `src/lib/aiBouw.ts` met 70 unittests, de vlaggen `afgekapt` en `verbinding` op `AIError`. Nog door geen scherm gebruikt | kernbouwer |
| AI-cursusbouwer in etappes: CB-2 (venster, aansluiting, nagebootste AI) | **Klaar en live** (15 december 2026): `CursusBouwer.tsx` (eigen chunk), "Verder bouwen" op het kaartje, de modus 'new' is uit `CourseAIModal`, de meestromende tekst is overal begrensd (`aiStroom.ts`), `tests/ai/mock-cursus.mjs` met de scenario's (a) tot (g) | bouwer |
| AI-cursusbouwer in etappes: CB-3 (review, rechter, poort, uitrol) | **Klaar** (15 december 2026): drie reviewers (22 kandidaten, geen hoge), de rechter bevestigde er 9; alle hersteld (§ 4.9). Twee keuzes liggen bij de eigenaar (§ 4.9). Niet getest: een echte AI-sleutel (`tests/ai/run.mjs`) en een echt toestel | reviewers, rechter, hoofdsessie |
| Beslissing: "widget" of "oefening" in de schermen van de leerkracht (§ 2.3) | **Klaar en live** (15 oktober 2026): "oefening" overal op het scherm (214 teksten; Playwright vond in de belangrijkste schermen geen "widget" meer). Bewust gebleven: routes, opslagsleutels, JSON-velden, AI-prompts, en de exportbestandsnamen `.widget.json` en `.widgetpak.json` (zichtbaar op het importscherm; hernoemen kan zonder formaatwijziging, beslissing van de eigenaar) | eigenaar; bouwers |
| Sturender samenstellen en de brug naar een cursus (LEERPLANNEN.md § 16) | **Klaar en live** (15 oktober 2026) | bouwers, hoofdsessie |

## 1. Waarom

Zie de vraag hierboven. De proef in § 2 bevestigt het: alle vier de nagespeelde leerkrachten haalden hun doel, maar niemand
vond de weg via de startpagina, en elk twijfelde over welke ingang, welke "set" hun vak is en welk dekkingscijfer klopt.

## 2. Proefleerkrachten: synthese (15 oktober 2026)

Vier nagespeelde leerkrachten probeerden de app zonder AI-sleutel. Het waren AI-agents met een persona, geen echte leerkrachten. Ze lazen alles aandachtig, dus echte leerkrachten haken waarschijnlijk eerder af. De verwijzingen naar bestanden en regels komen uit de verslagen. Een deel heb ik nagekeken in de code: global.css, opvolgen.css, coverage.ts, GoalCoverage.tsx, richtingCursus.ts, ShareModal.tsx, StartPage.tsx en vakZoektabel.ts.

### 2.1 Bereikt een gewone leerkracht vandaag zijn doel?

Ja: alle vier maakten zonder AI-sleutel een cursus met de juiste officiële doelen, maar niemand vond de weg via de startpagina. Ze gingen allemaal via "Nieuw" rechtsboven, en elk van hen twijfelde onderweg over welke ingang de juiste is, welke "set" hun vak is en welk dekkingscijfer klopt.

| Leerkracht | Doel bereikt | Waarom |
|---|---|---|
| Nederlands 1B (lezen) | Ja | Het kortste pad was ongeveer 10 klikken. Ze gokte bij "Cursus voor een studierichting". De dekking zei "alles dekkend" voor een lege cursus. |
| Praktijk Onthaal en recreatie, 5de jaar | Ja | Ongeveer 20 klikken tot een cursus met 6 competenties. Een vergeten competentie kon niet bij de bestaande cursus ("onbekende code"). |
| LO, 3de graad | Ja | Ongeveer 60 handelingen, klas inbegrepen. Ze moest raden dat "Lichamelijke en geestelijke gezondheid" LO is. De grote klascode werkt niet op de gsm van de leerlingen. |
| Aardrijkskunde, cursus uit Word | Ja, met een omweg | Het Word-bestand stond er na 5 klikken. De doelen pas na een omweg langs een ander tabblad, en daarna elk hoofdstuk zelf koppelen. |

### 2.2 Struikelpunten, van zwaarst naar lichtst

Zwaarte betekent hier: wat het kost als het misloopt. Daarna telt hoeveel leerkrachten erop botsten.

**1. De cijfers over de dekking spreken elkaar tegen en voelen als een verwijt (4 van 4)**
- **Citaat:** "Dekkend: alle 6 doelen komen aan bod." en "Dekking 100% (6/6)". In dezelfde cursus staat ook "Deze cursus dekt 0 van de 12 competenties (0 %)".
- **Wat er gebeurt:**
  - Een lege sectie met een doel telt in de tab Leerplan en op het cursuskaartje als gedekt, maar elders als gepland.
  - Doelen die de leerkracht bewust koos, geven "33%" of "43%".
  - De pagina van de richting telt de doelen van alle vakken: "3 van de 200", "Plan de 197 doelen", "2 van de 160".
  - Verder: 19 of 24 voor hetzelfde aantal, het kopje "Cursussen die niet meetellen", en een "doel 0000" dat eigenlijk uitleg is.
- **Oorzaak:**
  - `src/lib/coverage.ts:184-188` telt een lege sectie bewust als gedekt (commentaar op 192-196). `src/components/course/GoalCoverage.tsx:198` zet die zin vet.
  - Het kaartje: `src/pages/CoursesPage.tsx:114-120` en `398-399`.
  - De richting: `src/lib/dekkingMinimumdoelen.ts:287` en `src/lib/dekkingWeergave.ts:200`.
  - 19 tegen 24: `src/components/richting/bk/BkLijst.tsx:88-91`. "Telt niet mee": `src/lib/bkWeergave.ts:436`.
  - Code 0000 zit in 46 officiële sets.
- **Wat zou helpen:**
  - Overal dezelfde drie woorden: uitgewerkt, gepland (nog leeg), nog niet.
  - Eerst rekenen tegen de doelen die de leerkracht zelf koos ("Jouw vak: 3 van 7"). De hele richting pas op een tweede regel: "alle vakken samen, ook die van je collega's".
  - Doel 0000 tonen als uitleg bij de set en niet meetellen.

**2. Delen: de grote code werkt niet op het toestel van de leerling (2 van 4)**
- **Citaat:** "Geen opdracht, cursus of klas gevonden met code 49F9VU op dit toestel."
- **Wat er gebeurt:**
  - De code staat groot in beeld, met een QR-code.
  - Wat wel werkt, het klaspakket, staat lager: een link van 2.735 tekens, zonder QR-code.
  - De startpagina belooft "een code van 6 tekens".
  - Bij delen staat de voorbeeldklas al gekozen.
  - "Losse code (zelfde toestel/browser)" is onduidelijk.
  - De LO-leerkracht schatte in dat dit in de les fout zou lopen.
- **Oorzaak:** `src/pages/ClassDashboardPage.tsx:603-617` en `626`, `src/pages/StartPage.tsx:216`, `src/pages/JoinPage.tsx:40`, `src/components/ShareModal.tsx:267` en `src/components/course/CourseShareModal.tsx:78`.
- **Wat zou helpen:**
  - Eerst vragen: "Werken je leerlingen op hun eigen toestel?"
  - Dan de link die werkt bovenaan zetten, met een kopieerknop en "plak in Smartschool".
  - De startpagina eerlijk maken.
  - De voorbeeldklas nooit vooraf kiezen.

**3. Doelen kiezen en later aanvullen (4 van 4)**
- **Citaat:** "BK-0390-2.11 onbekende code" en "Geen cursus van deze richting heeft een van de gekozen competenties in haar leerplan."
- **Wat er gebeurt:**
  - Bij het maken kies je alleen hele sets. Nederlands en LO moesten achteraf doelen loskoppelen, met 33% en 43% als gevolg.
  - De praktijkleerkracht kreeg een officiële competentie van haar eigen beroep niet in haar cursus.
  - De aardrijkskundeleerkracht moest in een ander tabblad een set "als leerplan bewaren". Die set verscheen pas in haar cursus na sluiten en opnieuw openen.
- **Oorzaak:**
  - Per doel kiezen kan alleen in een ander scherm: `src/components/richting/NieuweRichtingCursus.tsx:982`.
  - Doelen komen alleen uit het leerplan van de cursus: `src/components/curriculum/GoalCodeInput.tsx:82` en `118-124`, `src/lib/bkWeergave.ts:569`.
  - De lijst met leerplannen laadt maar één keer (`src/pages/CourseEditorPage.tsx:1161`), en "Leerplannen beheren" opent een nieuw tabblad (`:1191`).
- **Wat zou helpen:**
  - Per doel aan- en uitvinken bij het maken van de cursus.
  - Een doel van hetzelfde vak of beroep toevoegen breidt het leerplan stil mee uit.
  - Officiële doelen kiezen zonder de cursus te verlaten.

**4. De tabel met de dekking verbergt de status (3 van 4)**
- **Citaat:** "LEERPLANDOEL · 09.01 DE LEERLINGEN ANALYSEREN DEMOGRAFISCHE PROCESSEN …"
- **Wat er gebeurt:** de doelen staan in hoofdletters op één lange regel. De kolommen per hoofdstuk en de kolom "gedekt" vallen buiten beeld, op de gsm helemaal.
- **Oorzaak:**
  - `src/styles/global.css:924-928` zet hoofdletters en "niet afbreken" op elke tabelkop.
  - De correctie voor de eerste kolom staat alleen in `src/styles/opvolgen.css:69-73`. Die stijl laadt pas na een bezoek aan de klas- of resultatenpagina (`ClassDashboardPage.tsx:41` en andere).
  - Dat verklaart waarom de LO-leerkracht, die eerst haar klas had gemaakt, wél een nette tabel zag. Ik heb dat nagekeken op haar schermafdruk `(schermafdruk van de proef, niet bewaard)`.
- **Wat zou helpen:** die correctie naar `global.css` verhuizen. Klein werk, grote winst.

**5. De ingang vinden en "waar is mijn vak?" (4 van 4)**
- **Citaat:** "Voor deze richting gelden 200 minimumdoelen uit 20 sets."
- **Wat er gebeurt:**
  - De startpagina spreekt niet over een cursus maken of over Word.
  - Voor 1B voelt "studierichting" als de verkeerde knop.
  - Vakken staan nergens met hun naam: LO heet "Lichamelijke en geestelijke gezondheid", aardrijkskunde heet "Ruimtelijk bewustzijn".
  - Zoeken op "lichamelijke opvoeding" geeft een oude set van het buitengewoon onderwijs uit 2002.
  - De lijst van 411 sets begint met buitengewoon onderwijs en volwassenenonderwijs.
  - De praktijkleerkracht ziet eerst 76 doelen van de algemene vakken, met een knop die daar een cursus van maakt. Het venster begint over minimumdoelen en vult "Onthaalmedewerker" in als vak.
- **Oorzaak:**
  - Startpagina en menu: `src/pages/StartPage.tsx:251`, `src/components/Layout.tsx:182`.
  - Zoeken: `src/lib/vakZoektabel.ts:35` (kent alleen "lichamelijke", "sport", "turnen") en `src/lib/minimumdoelenBron.ts:267`.
  - Volgorde van de sets: `src/pages/MinimumdoelenPage.tsx:111`.
  - Het venster: `src/components/richting/NieuweRichtingCursus.tsx:350` en `716`.
  - De knop staat pas onder de sets: `src/components/richting/RichtingDoelen.tsx:426`.
- **Wat zou helpen:**
  - Vooraan vragen naar het vak, in de woorden van de leerkracht. Dat veld bestaat al in het venster en werkte bij Nederlands en LO.
  - Bij een praktijkrichting eerst vragen: "algemeen vak of praktijk?"

**6. Wat de opbouw klaarzet en wat de leerling ziet (2 van 4)**
- **Citaat:** "01.01 — De leerlingen passen technieken voor levensreddend handelen toe in een gesimuleerde leero…"
- **Wat er gebeurt:**
  - Het kadertje met de doelen dat leerlingen zien, toont na het loskoppelen nog alle doelen, afgeknipt midden in een woord.
  - De sectie heet "Doelen" en het hoofdstuk krijgt de naam van de set.
  - De leerling ziet "Voorbeeld:" in de titel en een uitleg die voor de leerkracht bedoeld is.
- **Oorzaak:**
  - `src/lib/richtingCursus.ts:46` en `514` knippen af op 90 tekens; `:523` zet het kadertje één keer en werkt het daarna niet meer bij; `:51` en `:519` geven de namen.
  - `src/pages/CourseEditorPage.tsx:865-869` past bij het loskoppelen het kadertje niet aan.
  - `src/components/course/BlockRenderer.tsx:732-733` toont de uitleg voor de leerkracht op het leerlingscherm.
- **Wat zou helpen:** het kadertje laten volgen uit de doelen van de sectie, met volledige zinnen, en de cursustitel als naam gebruiken.

**7. Zonder AI-sleutel lijken de AI-knoppen klaar (4 van 4)**
- **Citaat:** "AI-assistent nog niet ingesteld … Voeg één keer een API-sleutel toe"
- **Wat er gebeurt:**
  - Vijf paarse AI-knoppen zien er even bruikbaar uit als de rest.
  - De praktijkleerkracht liep vast bij "Stel oefeningen voor": het venster biedt geen weg zonder AI.
  - De aardrijkskundeleerkracht kreeg zonder AI geen enkel voorstel welk doel bij welk hoofdstuk past.
- **Oorzaak:** `src/components/course/GoalCoverage.tsx:212-216`, `src/pages/CourseEditorPage.tsx:522` en `src/components/aiCommon.tsx:16-20`.
- **Wat zou helpen:** zonder sleutel de knoppen rustiger tonen met "(AI-sleutel nodig)", en in het venster de weg zonder AI aanwijzen: "Blok toevoegen > oefening".

**8. Word omzetten: kleine missers (1 van 4)**
- De Word-stijl "Titel" wordt niet herkend. De titelregel wordt een extra hoofdstuk en de cursus heet "Hoofdstuk 1: …" (`src/lib/mammothDocx.ts:34`, `src/lib/importers.ts:648`).
- Elk hoofdstuk krijgt één sectie "Inleiding" (`importers.ts:656`).
- "Opdracht:" werd geen werkblad, hoewel het scherm dat belooft (`src/lib/deriveExercises.ts:201` en `214`).

**9. De leerkracht op de gsm (2 van 4)**
- De kopbalk van de cursuseditor neemt 246 van de 844 pixels in (`CourseEditorPage.tsx:395`, `global.css:423`).
- De tabel met de status per leerling verbergt de statuskolom (`ClassDashboardPage.tsx:278`).

**10. Kleinigheden**
- Er verschijnt vanzelf een voorbeeldcursus tussen de eigen cursussen (`CoursesPage.tsx:79-82`).
- "Nieuwe widget maken" opent zonder melding een nieuw tabblad (`blockEditors.tsx:883`).
- Het doel van een quizvraag zit verstopt onder "Extra", en er staat "11 vraagtypes" terwijl de lijst er 20 toont (`quiz.tsx:893`, `registry.tsx:95`).
- Codes als ZX52BU staan er zonder uitleg.
- "Kennis en vaardigheden (10 + 14)" zegt niet wat de getallen betekenen.

### 2.3 Jargon

| Woord in de app | Botsten erop | Voorstel |
|---|---|---|
| minimumdoelen | 4 | "eindtermen" of "officiële doelen (eindtermen)": het woord dat leerkrachten kennen |
| set, sets, ODS_3351 | 4 (nummer: 3) | De naam van het vak tonen. Set en nummer verbergen. Bij een vreemde naam het vak erbij: "(o.a. LO)", "(aardrijkskunde)". |
| finaliteit, duaal mogelijk, opleidingsvorm, ontwikkelingsdoelen | 4 / 3 / 4 / 2 | Verbergen. Als filter: "gericht op verder studeren / op werk / allebei". |
| doelcode, leerplandoelen (codes) | 4 | "Doelen van deze sectie", met de code klein achter de zin |
| dekking, dekkend, gedekt, gepland, hiaten | 4 | "uitgewerkt / gepland (nog leeg) / nog niet", en "wat nog ontbreekt" in plaats van "hiaten" |
| nagekeken leerplan, leerplan bewaren | 4 | Verbergen: de app maakt het leerplan zelf |
| geraamte, rubriek | 3 / 2 | "Een lege opbouw met je doelen al klaar" |
| widget | 4 | "Oefening" op de startpagina en bij "Blok toevoegen". Let op: CLAUDE.md houdt "widget" in de schermen van de leerkracht. De proef wijst de andere kant op; dat is jouw keuze. |
| verdiepings-/keuzesectie | 4 | "Extra sectie (telt niet mee voor afgewerkt)" |
| feed-up | 4 | "Wat leer je hier?" |
| Optimaliseer, Herwerk met AI, API-sleutel | 4 / 2 | Zonder sleutel verbergen, of "(AI-sleutel nodig)" erbij zetten |
| JSON openen, insluiten, inleverpunt | 4 / 2 / 3 | Naar "Gevorderd", of kort uitleggen bij het woord |
| klascode, losse code, klaslink, klaspakket, draagbare link, voortgangscode | 2 | Eén begrip: "link voor je leerlingen" en "code (werkt alleen op dit toestel)" |
| API Structuuronderdelen, G-0308, BK-0390-2 | 3 | Verbergen |

"Beroepskwalificatie" mag blijven. De praktijkleerkracht kende het van de visitatie en vond de uitleg in gewone taal goed.

### 2.4 Wat goed werkt en moet blijven

- **Menu Nieuw:** "Cursus voor een studierichting" en "Pdf of Word omzetten". Alle vier vonden daar hun weg.
- **Een richting zoeken** vindt ze meteen ("onthaal", "Economie-moderne talen"), en 1B staat bovenaan.
- **Het vakveld in het venster** vinkt zelf de juiste set aan, met de eerlijke uitleg "een hulp bij het kiezen, geen officiële koppeling". De LO-leerkracht noemde dat "het knappe moment".
- **De zoekhint** "aardrijkskunde vindt ook Ruimtelijk bewustzijn".
- **De doelen letterlijk, met hun bron.** De beroepskwalificaties staan in gewone taal, met herkenbare competenties en een teller bij het kiezen.
- **Een cursus in één klik, zonder AI-sleutel,** met een duidelijke bevestiging. Word omzetten in 5 klikken, alles blijft op het toestel, en de privacy wordt uitgelegd.
- **Automatisch bewaren.**
- **Kant-en-klaar materiaal:** de oefening over de honingbij. Een quiz uit een ander tabblad verschijnt meteen in de cursus.
- **De schermen die het onderscheid wél maken:**
  - "Gedekt in 'Begrijpend lezen'"
  - "Gepland in … (de sectie is nog leeg)"
  - de filter "Nog niet gedekt" met rode kruisjes
  - "Mijn richtingen"
  - "2 van 9 gedekt, dit ontbreekt nog"
- **Een klas maken met een geplakte namenlijst.** Een leerling kiest zijn naam zonder account.
- **"Als leerling" en de leerlingschermen** werken op de gsm zonder zijwaarts scrollen.
- **"Plan ze in deze cursus"** legt eerst uit wat er gebeurt. Smartschool staat er letterlijk bij het delen.
- **Geen foutmeldingen** tijdens de proeven.

### 2.5 Wat dit betekent voor "Nieuwe cursus"

De bouwstenen bestaan al: een richting zoeken, het vakveld dat de doelen voorstelt, een cursus in één klik en Word omzetten. De nieuwe ingang moet ze vooral in de juiste volgorde zetten en de vakwoorden weghalen.

**Eisen: dit moet de ingang oplossen**
1. **Een grote knop "Nieuwe cursus" op de startpagina.** Alle vier zochten hem daar.
2. **Voor wie:**
   - Leerjaar en richting in gewone woorden: 1B, 5 Onthaal, 3 Economische wetenschappen. Geen "studierichting" voor de 1ste graad.
   - Meer dan één richting moet kunnen; de aardrijkskundeleerkracht geeft les in vier richtingen.
   - Bij een praktijkrichting de vraag "algemeen vak of praktijk?". Praktijk leidt naar de competenties van het beroep.
3. **Waarover:**
   - Het vak in eigen woorden: "LO", "lichamelijke opvoeding", "aardrijkskunde", "praktijk onthaal".
   - De app kiest de officiële doelen en toont ze als volledige zinnen, met een vinkje per doel.
   - Geen sets en geen nummers.
4. **Hoe starten:** met een lege opbouw met de doelen, uit Word of pdf, of met een kant-en-klare oefening.
   - Bij Word zijn de doelen dan al gekozen, zodat de omweg langs een ander tabblad verdwijnt.
   - AI alleen tonen als er een sleutel is.
5. **Het leerplan maakt de app zelf, onzichtbaar.** Later een doel van hetzelfde vak of beroep toevoegen moet gewoon kunnen, zonder "onbekende code".
6. **Eén telling vanaf de eerste minuut:** uitgewerkt, gepland en nog niet, tegen de doelen die de leerkracht zelf koos.
7. **Een opbouw met bruikbare namen** (de cursustitel, niet "Doelen") en een kadertje dat de doelen volgt.
8. **Afsluiten met "Geef aan je klas"**, met de link die op het toestel van de leerling werkt.

De app kan vandaag bij het vak de juiste set voorstellen. Per hoofdstuk of per sectie een doel voorstellen zonder AI kan ze nog niet. De aardrijkskundeleerkracht stelde voor om op kernwoorden te zoeken, bijvoorbeeld "broeikaseffect" bij doel 09.06. Dat is nieuw werk en vraagt een eigen proef.

**Wat naar "Gevorderd" mag**
- Leerplannen beheren, "Gebruik als leerplan", "Bewaar als leerplan", "Kies doelen uit deze set" en de samenstelwizard.
- De bibliotheek met alle officiële sets: 411 sets, de nummers, het buitengewoon onderwijs en het volwassenenonderwijs.
- De pagina van de richting met alle vakken: de filters op finaliteit en duaal, de dekking van de hele richting ("3 van 200", "Plan de 197"), "Mijn richtingen" en het planvenster.
  - Wel goed bereikbaar houden: de praktijkleerkracht en de aardrijkskundeleerkracht vonden "wat komt nog nergens aan bod" waardevol voor hun jaarplanning.
- JSON openen, insluiten en voortgangscodes.

**Snelle verbeteringen, los van de nieuwe ingang** (van meeste naar minste winst)
1. **De dekkingstabel leesbaar maken:** de correctie uit `src/styles/opvolgen.css:69-73` naar `src/styles/global.css` verhuizen.
2. **De vette "Dekkend"-zin en het kaartje** tonen gepland apart (`GoalCoverage.tsx:198`, `CoursesPage.tsx:398-399`). De rekenregel in `coverage.ts` mag blijven.
3. **Het kadertje voor de leerling:** volledige zinnen (`richtingCursus.ts:514`), en mee bijwerken bij het loskoppelen (`CourseEditorPage.tsx:865-869`).
4. **Delen:**
   - de voorbeeldklas niet vooraf kiezen (`ShareModal.tsx:267`)
   - de link die werkt bovenaan zetten (`ClassDashboardPage.tsx:603-626`)
   - de belofte op de startpagina aanpassen (`StartPage.tsx:216`)
   - de teksten in `JoinPage.tsx:40` en `CourseShareModal.tsx:78` herschrijven
5. **Zoeken:** "lichamelijke opvoeding" en "LO" toevoegen aan `vakZoektabel.ts:35`.
6. **De lijst met leerplannen** in de cursus verversen als de leerkracht terugkeert naar het tabblad (`CourseEditorPage.tsx:1161`).
7. **De opbouw:** de cursustitel gebruiken in plaats van "Doelen" en de naam van de set (`richtingCursus.ts:51` en `519`).
8. **AI-knoppen zonder sleutel:** "(AI-sleutel nodig)" erbij, en in het venster een weg zonder AI (`aiCommon.tsx:16-20`).
9. **Kleine telfouten:** doelen met code 0000 niet meetellen, één getal in plaats van 19 en 24 (`BkLijst.tsx:88-91`), en "telt niet mee" positief formuleren (`bkWeergave.ts:436`).
10. **Het leerlingscherm** zonder de uitleg die voor de leerkracht bedoeld is (`BlockRenderer.tsx:732-733`).
11. **Kleine teksten en details:**
    - "11 vraagtypes" laten kloppen (`registry.tsx:95`)
    - "Extra: doelcode, afbeelding …" in de quiz (`quiz.tsx:893`)
    - "(opent in een nieuw tabblad)" (`blockEditors.tsx:883`)
    - de Word-stijl "Titel" herkennen (`mammothDocx.ts:34`)
    - het gewone secundair eerst in de lijst met sets (`MinimumdoelenPage.tsx:111`)

Tijdens deze synthese is er niets gewijzigd in /home/user/Bookwidgetzzz.


## 3. Waarom de AI-cursusbouwer vastloopt (verkenning, 15 oktober 2026)

- Een nieuwe cursus is **één AI-oproep** die in één JSON-antwoord de hele cursus moet geven: alle hoofdstukken, secties en
  blokken, en standaard een quiz per hoofdstuk (`CourseAIModal.tsx` r. 252-275, `buildNewCoursePrompt` in `aiCourse.ts`).
- De uitvoer is begrensd op 32.000 tokens (OpenAI 16.384). Een sectie kost gemiddeld ±2.340 tekens (gemeten op de
  voorbeeldcursus). Basisgeletterdheid (40 doelen) vraagt ±32.000 tokens: precies de grens. 150 doelen vraagt ±74.000 tokens.
- Er is geen grens op het aantal doelen, geen grootte-controle vooraf en geen redding van een half antwoord: mislukt het, dan
  is **alles weg** (ook de bron uit de importpagina) en "Opnieuw proberen" stelt dezelfde te grote vraag.
- Waarschijnlijke oorzaak van het "blokkeren": bij elk stukje tekst zet de stream de hele tekst opnieuw in de state en scrolt
  het venster mee (`CourseAIModal.tsx` r. 251, `aiCommon.tsx` r. 35-66); bij ±100.000 tekens wordt de pagina traag.
- Herbruikbaar voor werken in etappes: `runBatch` (`aiBatch.ts`: wachtrij, fout per item, één item opnieuw), optimaliseren
  per hoofdstuk (`buildOptimizeChapterPrompt`, 16.000 tokens per hoofdstuk), sectie vullen (8.000) en oefeningen per sectie
  (12.000), het geraamte met doelcodes (`geraamteHoofdstukken`), en de nagebootste AI in `tests/ai/mock-cursus.mjs`.


## 4. De AI-cursusbouwer in etappes: ontwerp (15 december 2026)

Dit is de spec voor de bouwpakketten CB-1 tot CB-3. Het lost de vijf oorzaken uit § 3 op: één te grote vraag, geen redding van een
half antwoord, de bron die verdwijnt, de pagina die traag wordt, en geen manier om verder te gaan na een fout.

### 4.1 Wat de leerkracht ziet

Eén venster "AI-cursusbouwer" met drie stappen (bovenaan zichtbaar: 1 Wat wil je, 2 Opbouw, 3 Inhoud).

1. **Wat wil je.** Het bestaande formulier (bron, doelen uit een leerplan of in eigen woorden, vak, doelgroep, titel, wensen,
   richtaantal hoofdstukken, quiz per hoofdstuk). De knop heet "Stel een opbouw voor". Komt alles al ingevuld binnen (vanuit
   "Voor een studierichting", de importpagina of straks de ingang "Nieuwe cursus"), dan blijft dit scherm hetzelfde: de leerkracht
   ziet wat er gevraagd wordt en klikt één keer.
2. **Opbouw.** De AI geeft alleen het kader: hoofdstukken en secties met hun doelen, nog geen lestekst. Dat antwoord is klein
   (seconden, geen minuten). De leerkracht ziet:
   - de hoofdstukken en secties, met titels die hij kan aanpassen, en een knop om een hoofdstuk of sectie te schrappen;
   - per sectie de doelen (code en volledige zin), elk los te halen;
   - één zin over de dekking: "Alle 24 gekozen doelen hebben een plaats" of "2 doelen hebben nog geen plaats", met per doel een
     keuzelijst "Zet bij sectie …";
   - een schatting ("8 hoofdstukken, 31 secties: reken op 4 à 6 minuten");
   - de knoppen "Terug", "Vraag een andere opbouw" en "Maak de cursus".
   Mislukt het kader en is er een leerplan gekozen, dan staat er naast "Opnieuw proberen" ook "Verder met de standaardopbouw
   (per thema, zonder AI)": het geraamte van `geraamteHoofdstukken`.
3. **Inhoud.** Bij "Maak de cursus" bestaat de cursus meteen (titels, secties, doelen; nog zonder tekst) en staat ze bij de
   cursussen. Daarna schrijft de AI hoofdstuk per hoofdstuk, twee tegelijk. De leerkracht ziet een voortgangsbalk ("3 van 8
   hoofdstukken klaar") en per hoofdstuk: wacht, bezig (met een teller van de geschreven tekens als teken van leven, niet de tekst
   zelf), klaar, of mislukt met de reden en "Opnieuw proberen". **Elk hoofdstuk dat klaar is, is al bewaard.** "Stop" breekt af;
   wat klaar is, blijft. Aan het einde: "Open de cursus".

Sluit de leerkracht het venster of de browser halverwege, dan staat de cursus er met de hoofdstukken die klaar zijn; de andere
hebben hun secties en doelen maar nog geen tekst (in de dekking: "gepland"). Op het kaartje van die cursus staat dan "AI-bouw niet
af: 5 van 8 hoofdstukken" met de knop "Verder bouwen" (en "Niet meer verder bouwen").

### 4.2 Etappe 1: het kader

- **Vraag.** `buildKaderPrompt`: dezelfde gegevens als vandaag, maar het antwoord bevat geen blokken:
  `{"course":{"title","subtitle","coverEmoji","chapters":[{"title","emoji","bron":[eerste,laatste],"sections":[{"title","goalCodes":[…],"goals":[…],"optional":false}]}]}}`.
  "goals" (doelzinnen in leerlingtaal) alleen als er geen leerplandoelen zijn; met een leerplan komen die pas in etappe 2.
  Regels in de vraag: elk gekozen doel in minstens één sectie die niet "optional" is; hoogstens zes secties per hoofdstuk; bij
  een leerplan sluit elk hoofdstuk af met een sectie "Samenvatting van dit hoofdstuk". Uitvoer hoogstens 8.000 tokens.
- **Bron in alinea's.** `bronAlineas` knipt de bron (al begrensd op `MAX_SOURCE_CHARS`) op witregels, voegt korte stukjes samen en
  houdt hoogstens 300 alinea's over. De vraag toont ze genummerd (`[1] …`). Het kader geeft per hoofdstuk "bron": de eerste en de
  laatste alinea die bij dat hoofdstuk horen. Zo krijgt etappe 2 per hoofdstuk alleen zijn eigen stuk bron. Is "bron" ongeldig of
  ontbreekt het, dan krijgt dat hoofdstuk de hele bron (werkt altijd, kost alleen meer). Alinea's die bij geen enkel hoofdstuk
  horen, geven een waarschuwing op het scherm Opbouw.
- **Nakijken.** `sanitizeKader`: geldige structuur, alleen codes uit de gekozen lijst (met de bestaande tolerantie voor "NW7.1"),
  lege hoofdstukken en secties weg, eigen id's voor elk hoofdstuk en elke sectie. `kaderDekking` telt de doelen in secties die niet
  optioneel zijn.
- **Zonder AI.** `kaderUitGeraamte` maakt hetzelfde soort kader uit `geraamteHoofdstukken`.

### 4.3 Etappe 2: de inhoud per hoofdstuk

- **Eerst de cursus.** `cursusUitKader` maakt de cursus met de id's uit het kader, `curriculumId`, de doelgroep uit de overdracht en
  lege secties. Ze wordt meteen bewaard, samen met de **bouwstand** (zie 4.4).
- **Eén vraag per hoofdstuk** (`buildHoofdstukInhoudPrompt`, hoogstens 16.000 tokens uitvoer): de hele opbouw als context (alleen
  titels), het hoofdstuk met zijn secties (id, titel, doelen met code en volledige tekst), het stuk bron van dat hoofdstuk, de wensen,
  en het blokschema. Antwoord: `{"secties":[{"id","goals":["Ik kan …"],"blocks":[…]}],"quiz":{"title","config"}}`. De quiz alleen als
  de leerkracht dat vroeg.
- **De dekking ligt vast.** Titels, id's en doelcodes komen uit het kader dat de leerkracht goedkeurde; de AI vult alleen `blocks`
  (en `goals`). `sanitizeHoofdstukInhoud` koppelt op id (op positie als de id's ontbreken en het aantal klopt), houdt alleen
  tekstblokken over en meldt secties die leeg bleven.
- **Bewaren per hoofdstuk, zonder iets te overschrijven.** Na elk hoofdstuk: de cursus opnieuw uit de opslag lezen, alleen de
  secties van dat hoofdstuk vullen die nog leeg zijn, bewaren. Een sectie waar de leerkracht intussen zelf iets in zette, blijft
  onaangeroerd. Bestaat de cursus niet meer, dan stopt de bouw.
- **De quiz hoort bij zijn hoofdstuk** (op id, niet op positie): bewaard als oefening en als blok achteraan de laatste sectie, alleen
  als die sectie in hetzelfde antwoord inhoud kreeg. De bouwstand onthoudt welke hoofdstukken hun quiz hebben.
- **Te groot?** Wordt een antwoord afgekapt of is de JSON onvolledig en vroeg de vraag meer dan één sectie, dan wordt ze vanzelf in
  twee helften opnieuw gesteld (hoogstens twee keer splitsen). Een tijdelijke fout van de dienst (429, 500, 502, 503, 529 of de
  verbinding) krijgt na enkele seconden één nieuwe poging. Pas daarna is het hoofdstuk "mislukt".
- **Opnieuw proberen** van een hoofdstuk = "vul de secties van dit hoofdstuk die nog leeg zijn". Dat is hetzelfde na een fout, na
  "Stop" en na "Verder bouwen", en het is altijd af te breken.
- **Twee tegelijk** met `runBatch`. `checkMissingTopics` blijft als zachte controle aan het einde.

### 4.4 De bouwstand (verder bouwen)

Een eigen sleutel in localStorage (`wf.aibouw.v1`), per cursus-id: de vraag (met de bron in alinea's), het kader (met het stuk
bron per hoofdstuk), de status en de fout per hoofdstuk en de quizzen. Niet op de cursus zelf: een cursus wordt gedeeld en
uitgevoerd, de bron van de leerkracht hoort daar niet in. De bron blijft op het toestel van de leerkracht, zoals de overdracht uit
de importpagina vandaag al. Lukt het bewaren van de bouwstand niet (opslag vol), dan werkt de bouw gewoon verder, alleen zonder
"Verder bouwen". De stand verdwijnt als alle hoofdstukken klaar zijn, als de leerkracht "Niet meer verder bouwen" kiest, en als de
cursus niet meer bestaat.

### 4.5 De pagina blijft vlot

- De nieuwe bouwer toont nooit de meestromende tekst, alleen een teller per hoofdstuk, hoogstens twee keer per seconde bijgewerkt.
- De andere AI-vensters (herwerken, hiaten, sectie vullen, oefeningen, de AI-editor, leerplannen) houden hun meestromende tekst,
  maar via één gedeelde hulp: de tekst verzamelt buiten de state, het scherm krijgt hoogstens vijf keer per seconde het laatste stuk
  (de laatste ±3.000 tekens) en het totaal aantal tekens.

### 4.6 Waar de code komt

| Bestand | Wat |
|---|---|
| `src/lib/aiBouw.ts` (+ test) | Zuiver, zonder React: bron in alinea's, kader (vraag, nakijken, dekking, bewerkingen, uit geraamte), cursus uit kader, inhoud per hoofdstuk (vraag, nakijken, invullen), de bouw zelf met een ingespoten omgeving (AI-vraag, cursus lezen en bewaren, oefening bewaren, wachten), en de bouwstand |
| `src/lib/ai.ts` | `AIError` krijgt een vlag `afgekapt` (gezet door `truncatedError`) |
| `src/components/course/CursusBouwer.tsx` + `src/styles/cursusbouwer.css` | Het venster met de drie stappen; lui geladen vanuit `CoursesPage` |
| `src/components/course/CourseAIModal.tsx` | Verliest de modus 'new' (het formulier verhuist) |
| `src/components/aiCommon.tsx` | De gedeelde hulp voor de meestromende tekst |
| `src/pages/CoursesPage.tsx` | Opent de bouwer; "Verder bouwen" op het kaartje |
| `tests/ai/mock-cursus.mjs` | Stap 4 en 5 met een kader-antwoord en antwoorden per hoofdstuk; nieuw: een hoofdstuk dat mislukt en apart opnieuw lukt, de cursus die al bewaard is terwijl er nog hoofdstukken lopen, stoppen en verder bouwen |

### 4.7 Bouwplan

| Pakket | Wat | Wie |
|---|---|---|
| CB-1 | `aiBouw.ts` met unittests, de vlag op `AIError` | kernbouwer |
| CB-2 | Het venster, de aansluiting in `CoursesPage`, de gedeelde hulp voor de stroom, `mock-cursus.mjs` | bouwer |
| CB-3 | Review per invalshoek (correctheid, toegankelijkheid, taal, opslag), rechter, herstel, poort, uitrol | reviewers, rechter, hoofdsessie |

### 4.8 Zelf beslist door de hoofdsessie (de eigenaar kan elk punt terugdraaien)

1. De AI mag in etappe 2 de opbouw en de doelen niet meer wijzigen: wat de leerkracht goedkeurde, staat vast.
2. De bron wordt in alinea's genummerd zodat elk hoofdstuk alleen zijn eigen stuk meekrijgt (goedkoper en gerichter), met de hele
   bron als terugval.
3. Een te groot hoofdstuk wordt vanzelf gesplitst; een tijdelijke fout krijgt vanzelf één nieuwe poging.
4. "Verder bouwen" na het sluiten van het venster, met de bouwstand (en dus de bron) in de opslag van het toestel.
5. De meestromende tekst is weg uit de nieuwe bouwer (teller in de plaats) en begrensd in de andere AI-vensters.
6. De nieuwe cursus met AI wordt een eigen venster; `CourseAIModal` houdt herwerken, optimaliseren, sectie vullen en oefeningen.


### 4.9 Na de bouw en de review (15 december 2026)

**Wat er nu staat.** Het venster "AI-cursusbouwer" (`src/components/course/CursusBouwer.tsx`, een eigen chunk dat pas laadt als de
leerkracht het opent) met de drie stappen. De bouwstand staat in een eigen licht bestand (`src/lib/aiBouwStand.ts`), zodat de
cursuspagina het kaartje "AI-bouw niet af" toont zonder de AI-code te laden; `aiBouw.ts` geeft alles van daar opnieuw door. Het
AI-venster van de editor (`CourseAIModal`) wordt lui geladen, zodat het chunk van de editor binnen zijn budget blijft.

**Review van CB-2.** Drie reviewers (correctheid en gegevensverlies; toegankelijkheid en taal; opslag, privacy en performantie)
vonden 22 kandidaten, geen enkele met hoge ernst. De rechter bevestigde er 9; alle zijn hersteld:

1. De focus blijft in het venster als een knop verdwijnt (schrappen, "Haal weg", "Stop", "Opnieuw proberen").
2. Een hoofdstuk of sectie schrappen wordt gemeld en kan met "Ongedaan maken" terug (tot de volgende wijziging).
3. Een bouwstand die halverwege niet bewaard raakt (opslag vol), wordt gemeld, ook bij "Verder bouwen".
4. De toegankelijke naam van "Haal weg" bevat de zichtbare tekst.
5. Enkelvoud waar het hoort ("1 van 1 hoofdstuk klaar", "1 doelcode … stond"), en geen schatting bij een lege opbouw.
6. Na het sluiten of na "Niet meer verder bouwen" gaat de focus naar "Bewerken" op het kaartje.
7. De privacypagina vermeldt dat de bron en de wensen op het toestel staan zolang de bouw niet af is.
8. Sluiten met bevestiging werkt ook na een dubbele mount (alleen in ontwikkeling).
9. De cursuspagina en de editor laden de AI-code niet meer mee (bundel).

Nagegaan en in orde: een oude bouw kan het scherm van een nieuwe niet bijwerken; "Verder bouwen" overschrijft nooit een sectie
met inhoud; de bron gaat niet verloren als het chunk niet laadt; er gaat niets naar de AI dat niet nodig is; de bouwstand komt
in geen enkele export of back-up.

**Bij de eigenaar (geen haast):**
- Tijdens het schrijven stopt een klik naast het venster of Escape de bouw (wat klaar is, blijft bewaard, en "Verder bouwen" maakt
  de rest af). Wil je dat een klik naast het venster tijdens de bouw niets doet?
- De bron in een bouw die niet af is, blijft op het toestel staan tot de cursus af is, tot "Niet meer verder bouwen" of tot de
  cursus verwijderd wordt. Wil je dat ze vanzelf vervalt, bijvoorbeeld na 30 dagen?

**Bewust laten liggen:** een bevestiging vóór het schrappen (er is nu "Ongedaan maken"); `window.confirm` bij het vervangen van de
brontekst (staat zo in vier andere schermen); opruimen van bouwstanden bij een onleesbare cursuslijst (dan zijn de cursussen zelf al
onbereikbaar); `kaderUitGeraamte` bij een BK-leerplan geeft één sectie met alle competenties (het venster "Voor een studierichting"
maakt er een per competentie).

**Niet getest:** een echte AI (er is geen sleutel in de tests; `tests/ai/run.mjs` is mechanisch aangepast maar nooit gedraaid),
een echt toestel, een schermlezer, en in de browser: een volle opslag, een chunk dat niet laadt, "Niet meer verder bouwen".

## 5. De ingang "Nieuwe cursus": drie voorstellen (15 december 2026)

De klikbare schetsen staan in een Artifact van de eigenaar (titel "Ingang Nieuwe cursus"; bron buiten de repo). Alle drie doen wat
§ 2.5 vraagt: een grote knop op de startpagina, drie vragen in gewone taal (voor wie, waarover, hoe begin je), de officiële doelen
als volledige zinnen met een vinkje, één telling, en "Geef aan je klas" als einde. Ze verschillen alleen in de vorm.

| | A · Eén blad | B · Stap voor stap | C · Eén zin |
|---|---|---|---|
| Vorm | De drie vragen onder elkaar, rechts een samenvatting met "Maak de cursus" | Eén vraag per scherm (klas, vak en onderwerp, doelen, start), dan "Klopt dit?" | Eén tekstveld; de app toont wat ze begreep als aanpasbare keuzes |
| Sterk | Overzicht, snelst voor wie het kent | Nooit meer dan één vraag, goed op een gsm, uitleg op het juiste moment | Sluit aan bij hoe een leerkracht het zegt |
| Zwak | De eerste keer veel tegelijk | Meer klikken | De zin verkeerd begrijpen; een onderwerp aan doelen koppelen is nieuw werk |
| Bouwwerk | Klein tot middelgroot | Middelgroot | Het grootst, vraagt een proef met echte zinnen |

**Advies van de hoofdsessie:** B bouwen, afsluiten met het overzicht van A ("Klopt dit?", elke regel te wijzigen), en C later als
versneller bovenaan stap 1. **Beslissing van de eigenaar (15 december 2026): B.**

**In alle drie gelijk, en dus al vast voor het bouwen:**
- Klas kiezen in gewone woorden. "1B" en "2B" moeten gevonden worden (vandaag vindt het zoeken alleen "Eerste leerjaar B":
  een eigen vertaling naar G-0308, G-0355, G-0307 en G-0311 is nodig).
- Meer dan één klas. Klassen met hetzelfde kader (1B en 2B) geven één lijst; anders krijgen doelen die maar voor één klas gelden
  een etiket. Het model heeft vandaag één richting per cursus (`Doelgroep.groep`): dat is een modelkeuze voor het bouwplan.
- Bij een richting met beroepskwalificaties de vraag "algemeen vak of praktijk?".
- Het onderwerp is optioneel; doelen waarvan de tekst een woord uit het onderwerp bevat, staan bovenaan en zijn aangevinkt.
  Meer dan dat (een woordenlijst per vak) is later werk.
- Kiezen per doel in het venster zelf (vandaag alleen per set, of via de samenstelwizard).
- Start: lege opbouw met de doelen, uit Word of pdf (de doelen gaan mee; vandaag kan de importpagina alleen een leerplan
  meekrijgen), een kant-en-klare oefening, of de AI-cursusbouwer van § 4 (alleen met sleutel).


## 6. Bouwplan voor de ingang "Nieuwe cursus" (voorstel B, stap voor stap; 15 december 2026)

Gemaakt door een planagent die alleen las (niets gedraaid); wat hij niet kon nakijken staat bij de risico's. Dit is de spec voor de
pakketten NC-1 tot NC-5.

### 6.1 Beslissingen

1. **Klas zoeken: een eigen vertaler vóór `filterRichtingen`** (nieuw `src/lib/klasZoek.ts`). `leesKlas(tekst)` haalt vooraan een
   jaar (1-7, ook "3de jaar", "5e", "eerste") en, alleen bij jaar 1 of 2, een losse letter A of B eruit; de rest zijn zoekwoorden
   ("3 Architectuur" is geen stroom A). Jaar + stroom: de groep wordt in de matrix gezocht met `stroomVanEersteGraad` en
   `info.jaren`, dus geen vaste groepnummers in de code. Anders: jaar naar graad en de woorden door `filterRichtingen`. Zonder jaar
   toont het voorstel de jaren van de graad als knoppen. Onder "Meer keuzes": basisoptie, duaal, aanloop, 7de jaar. Buitengewoon
   onderwijs, OV4, afgebouwde richtingen en "voor de hele graad" blijven in Gevorderd.
2. **Meer dan één klas: één optioneel veld `ook` op de doelgroep van de cursus.** `Doelgroep.groep` blijft de eerste klas;
   `ook?: KlasVerwijzing[]` (hoogstens 8). `sanitizeDoelgroep` moet `ook` uitdrukkelijk doorlaten; `doelgroepVoorLeerplan` en
   `doelgroepVoorKlas` halen het weg. Nieuwe helper `doelgroepenVan(d)`, gebruikt in `cursussenVoorRichting`
   (`dekkingMinimumdoelen.ts`), `mijnRichtingen.tel` (`richtingOverzicht.ts`), `pastBijKlas` (`doelgroepGebruik.ts`) en
   `cursusBijRichting` (`richtingWeergave.ts`); `bevestigRichting` (`richtingVenster.ts`) laat `ook` staan. Eén cursus draagt de
   vereniging van de doelen; een doel dat niet voor alle klassen geldt, krijgt een etiket. Bewust niet: een leerplan per klas,
   secties per klas, gewoon en buitengewoon onderwijs samen, praktijk voor meer dan één klas.
3. **Kiezen per doel met `leerplanUitSelectie`; het leerplan bevat alleen de gekozen doelen.** `leerplanVoorRichting` rekent per
   set en kan dit niet; de samenstelwizard doet het al (`SamenstellenPage.tsx`, `doelenSamenstellen.ts`), en `naarSetKeuzes`
   aanvaardt een lijst nummers per set. Zo klopt de telling tegen wat de leerkracht koos zonder `computeCoverage` aan te raken.
   Hergebruik via `vindLeerplanMetSelectie` alleen bij exact dezelfde keuze. Later een doel toevoegen (eis 5) is pakket NC-5.
4. **Onderwerp naar doelen: een rangschikker op woordstam** (nieuw `src/lib/onderwerpDoelen.ts`): stopwoorden en woorden korter
   dan 4 letters weg, de uitgangen -en, -s, -e eraf, score 2 voor dezelfde stam, 1 voor een stam van minstens 5 letters in een
   samenstelling, 1 voor een treffer in de rubriek. Score groter dan 0 is aangevinkt.
5. **Praktijk: het bestaande pad van de beroepskwalificaties, lui geladen.** De vraag "algemeen vak of praktijk?" alleen bij
   precies één klas met `kanBkHebben`. Dan `useRichtingBk`, het onderdeel `BkKeuze` en het recept van `maakMetBk`
   (`laadBkGegevens`, `leerplanVoorKeuze`, `cursusVoorBk`); nooit een statische import van `bk/BkKeuze`.
6. **Word of pdf: via de routerstate, niet via de overdracht** (de AI-studio neemt elke overdracht; de routerstate overleeft een
   herlading). De wizard bewaart eerst het leerplan en gaat naar `/importeren` met
   `state: { nieuweCursus: { curriculumId, doelgroep, titel } }`; `ImportPage` zet die op de gemaakte cursus en geeft ze door aan
   de AI-overdracht.
7. **"Kant-en-klare oefening" wordt "Met oefeningen die je al hebt"**: een aanvinklijst van de eigen oefeningen; ze komen in een
   eerste hoofdstuk "Oefeningen om mee te starten" zonder doelcodes (zodat niets onterecht als uitgewerkt telt).
8. **Einde: een knop "Geef aan je klas" in de editor** (opent `CourseShareModal`, lui geladen) en één keer een welkomstbalk met de
   telling.
9. **Nieuwe pagina, gedeelde zuivere functies, één bewaarkern.** `NieuweRichtingCursus.tsx` wordt niet omgebouwd. Nieuw
   `src/lib/cursusMaken.ts` (leerplan bewaren, cursus bewaren, terugdraaien als de cursus niet bewaard raakt); de twee bestaande
   vensters stappen erop over met exact hetzelfde gedrag (§ 20d van de rooktest is het vangnet).
10. **Gevorderd.** Menu Nieuw: bovenaan "Nieuwe cursus" (`/cursussen/nieuw`); dan Oefening, Met AI, Klas, Pdf of Word omzetten;
    onder de kop "Gevorderd": "Lege cursus zonder doelen" (was "Cursus"), "Cursus voor een studierichting", "Leerplan"
    (`MenuItem` krijgt `kop?: string`). Cursuspagina: primair "Nieuwe cursus", ernaast "Uit Word of pdf" en "Voorbeeldcursus
    laden"; een zichtbare rij "Gevorderd:" met "Lege cursus", "Blanco vanuit leerplan", "Voor een studierichting", "JSON openen"
    (de link "Voor een studierichting" moet zichtbaar en klikbaar blijven voor de rooktest). Startpagina: "Nieuwe cursus" als
    eerste, primaire knop bij een eerste bezoek, en een grote knop boven "Snel maken" bij terugkeer.

### 6.2 Schermteksten

Eén `h1` "Nieuwe cursus"; de vraag is een `h2`; bovenaan "Stap 1 van 4". Onderaan "Terug" en "Verder".

| Stap | Tekst |
|---|---|
| Begin (onafgewerkte keuze) | "Je was bezig met 'Wiskunde · 1ste leerjaar B'." Knoppen: "Verder gaan", "Opnieuw beginnen". |
| 1 Klas | Kop "Voor welke klas?". Veld "Typ je klas", voorbeeld "bv. 1B, 5 Onthaal, 3 Economische wetenschappen". Hulp: "Het jaar en de richting volstaan. Geef je deze cursus aan meer klassen? Voeg ze een voor een toe." Voorstellen: "1ste leerjaar B", "5de jaar · Onthaal en recreatie", of "Onthaal en recreatie: kies het jaar" met knoppen per jaar. Gekozen: een etiket per klas met "Verwijder 1B". Knop "Nog een klas toevoegen". Uitklapper "Meer keuzes (basisoptie, duaal, 7de jaar)" met de link "Zoek in alle richtingen". |
| 1 Praktijk | "Geef je een algemeen vak of praktijk?" Keuzes: "Een algemeen vak" (Nederlands, wiskunde, PAV, Frans …), "Praktijk of een beroepsgericht vak" (je kiest zo meteen uit de competenties van het beroep). Bij meer klassen: "Praktijk kan voor één klas tegelijk." |
| 1 Fouten | "We vonden geen klas bij '…'. Probeer het jaar en een woord van de richting, bv. '5 onthaal'." "De lijst met klassen kon niet geladen worden. Controleer je verbinding." met "Opnieuw proberen". Uitweg: "Verder zonder klas (je cursus krijgt dan geen officiële doelen)". Zonder keuze: "Kies eerst een klas." |
| 2 Vak | Kop "Welk vak, en waarover?". Veld "Vak", voorbeeld "bv. wiskunde, LO, aardrijkskunde". Veld "Onderwerp (mag leeg blijven)", voorbeeld "bv. breuken, het broeikaseffect". Hulp: "Het onderwerp wordt de titel van je cursus. Doelen die erbij passen zetten we bovenaan." Onder het vak: "We vonden 47 doelen voor wiskunde." of "We vonden geen doelen die 'x' noemen. Pas je vak aan, of ga verder zonder doelen." (sinds de review; de zin "In de volgende stap kies je zelf" komt terug met de link "Doelen van een ander vak erbij") Fout: "Vul eerst je vak in." |
| 3 Doelen | Kop "Welke doelen behandel je?". Inleiding: "Dit zijn de officiële doelen voor wiskunde in 1B. Vink aan wat je in deze cursus behandelt." Met onderwerp: "3 doelen noemen 'breuken': die staan bovenaan en zijn aangevinkt." of "Geen doel noemt 'x'. Vink zelf aan wat past." Knoppen "Alles aanvinken", "Niets aanvinken". Teller (voorgelezen): "12 van 47 doelen gekozen". Zoekveld "Zoek in de doelen". Groepen "Past bij je onderwerp", "Andere doelen van wiskunde", uitklapper "Doelen van wetenschap en techniek samen (STEM)". Etiket "alleen 5de jaar · Onthaal". Link "Doelen van een ander vak erbij". Zonder keuze heet de knop "Verder zonder doelen", met "Zonder doelen is er geen telling." Praktijk: "Welke competenties behandel je?" Fouten: "De doelen konden niet geladen worden. Controleer je verbinding." met "Opnieuw proberen"; "Voor deze klas hebben we geen officiële doelen. Je kan verder zonder doelen." |
| 4 Begin | Kop "Hoe begin je?". "Met een lege opbouw" (hoofdstukken en secties staan klaar, met je doelen erbij; jij vult ze in). "Vanuit Word of pdf" (je kiest zo meteen je bestand; je klas en je doelen gaan mee). "Met oefeningen die je al hebt" (kies ze hier; ze komen in een eerste hoofdstuk) of uitgeschakeld: "Je hebt nog geen oefeningen. Maak er een via Nieuw, Oefening." "Met de AI-cursusbouwer" (de AI stelt een opbouw voor met jouw doelen; jij keurt ze goed), alleen met een AI-sleutel. |
| 5 Klopt dit? | Kop "Klopt dit?". Regels met elk "Wijzig" (toegankelijke naam "Wijzig de klas" enzovoort): Klas, Vak, Titel (meteen aanpasbaar), Doelen ("12 doelen gekozen", uitklapper "Toon de doelen"), Begin. Knop "Maak de cursus" / "Kies je bestand" / "Ga naar de AI-cursusbouwer". Eronder: "Daarna kom je in je cursus. Bovenaan staat 'Geef aan je klas'." Fouten: "Niet gemaakt: de opslag van dit toestel is vol. Maak ruimte en probeer opnieuw." "De doelen konden niet veilig overgenomen worden. Er is niets bewaard." "Geef je cursus een titel." |
| Na het maken | Melding "Cursus gemaakt. 12 doelen: 0 uitgewerkt, 12 gepland, 0 nog niet." Balk in de editor: "Je cursus staat klaar. Vul de secties in; je doelen staan er al bij. Klaar? Klik op 'Geef aan je klas'." met "Sluiten"; zonder leerplan zonder "je doelen staan er al bij". |

### 6.3 Gegevensmodel en zuivere functies

De stap staat in de url (`#/cursussen/nieuw?stap=klas|vak|doelen|begin|klopt`; "Wijzig" gaat naar `?stap=vak&terug=klopt`). De
antwoorden staan in sessionStorage onder `wf.nieuwecursus.v1`. Geladen gegevens worden nooit bewaard. Een latere stap in de url
zonder de vorige antwoorden springt naar de eerste open stap. De stand wordt gewist zodra de cursus gemaakt is en (sinds de
review, § 6.11) ook bij de overdracht aan de AI-cursusbouwer; bij Word en pdf wist de importpagina ze zodra de cursus uit het
bestand gemaakt is.

```ts
// src/lib/nieuweCursus.ts
export type Stap = 'klas' | 'vak' | 'doelen' | 'begin' | 'klopt';
export type Begin = 'geraamte' | 'import' | 'oefeningen' | 'ai';
export interface KlasKeuze { groep: string; titel: string; graad?: 1|2|3; jaar?: number; soort: SoortKeuze; onderdeel?: string }
export interface WizardStand {
  v: 1; klassen: KlasKeuze[]; zonderKlas: boolean; praktijk: boolean;
  vak: string; onderwerp: string; titel: string | null;      // null = het voorstel volgen
  doelen: string[] | null;                                   // "set|id"; null = het voorstel volgt het onderwerp
  extraSets: string[]; competenties: Record<string, string[]> | null;
  begin: Begin; oefeningen: string[];
}
export function leesStand(ruw: unknown): WizardStand;        // saneert, gooit nooit
export function eersteOpenStap(s: WizardStand): Stap;
export function cursusTitel(s: WizardStand): string;         // het onderwerp, anders "Vak · klas"
export interface WizardDoel { sleutel: string; set: string; id: string; tekst: string; rubriek?: string; vakNaam: string; klassen: number[]; score: number; stem: boolean }
export function doelenVoorWizard(o: { kaders: readonly RichtingKader[]; bestanden: ReadonlyMap<string, MinimumdoelenSetBestand>; vak: string; onderwerp: string; extraSets?: readonly string[] }): { doelen: WizardDoel[]; setsNodig: string[]; geenVak: boolean };
export function voorstelKeuze(doelen: readonly WizardDoel[]): string[];
export function leerplanVoorWizard(o: { stand: WizardStand; infos: readonly RichtingInfo[]; kaders: readonly RichtingKader[]; bestanden: ReadonlyMap<string, MinimumdoelenSetBestand>; curricula: readonly Curriculum[] }): { leerplan: Curriculum; nieuw: boolean } | { geen: true } | { probleem: string };
export function cursusVoorWizard(o: { stand: WizardStand; leerplan?: Curriculum; infos: readonly RichtingInfo[]; auteur: string; oefeningen?: readonly Pick<Widget,'id'>[] }): Course;
export function importStartUitState(state: unknown, curricula: readonly Curriculum[]): { curriculumId: string; doelgroep?: Doelgroep; titel?: string } | undefined;

// src/lib/klasZoek.ts
export function leesKlas(tekst: string): { jaar?: number; stroom?: 'A' | 'B'; woorden: string };
export function zoekKlassen(matrix: MatrixBestand, tekst: string, vandaag: string, max?: number): { voorstellen: KlasVoorstel[]; meer: KlasVoorstel[] };
export function klasLabel(k: Pick<KlasKeuze, 'titel' | 'jaar' | 'graad'>): string;

// src/lib/onderwerpDoelen.ts
export function stam(woord: string): string;
export function onderwerpStammen(onderwerp: string): string[];
export function doelScore(tekst: string, rubriek: string | undefined, stammen: readonly string[]): number;

// src/lib/cursusMaken.ts
export interface Opslag { saveCurriculum(c: Curriculum): boolean; deleteCurriculum(id: string): void; saveCourse(c: Course): boolean }
export function bewaarLeerplanEnCursus(o: { leerplan?: Curriculum; leerplanNieuw: boolean; bouwCursus: () => Course }, opslag: Opslag): { cursus: Course } | { probleem: 'leerplan' | 'cursus' | 'onverwacht' };
export function overdrachtNaarAI(o: { titel: string; leerplan?: Curriculum; doelgroep?: Doelgroep }): Handoff;

// src/lib/doelgroep.ts (gewijzigd)
export interface KlasVerwijzing { groep: string; titel: string; graad?: 1|2|3; jaar?: number; soort: 'so' | 'buso'; onderdeel?: string }
// Doelgroep krijgt: ook?: KlasVerwijzing[]
export function doelgroepenVan(d: Doelgroep | undefined): Doelgroep[];
```

`leerplanVoorWizard`: de gekozen sleutels naar `Map<set, ids>`, `naarSetKeuzes`, `doelgroepBijRichting(infos[0], kaders[0], …)`,
`vindLeerplanMetSelectie`, anders `leerplanUitSelectie`; niet `bevestigd` geeft een probleem en bewaart niets. Zonder doelen:
`{geen: true}` en de cursus komt van `createCourse` met alleen de doelgroep. `cursusVoorWizard` gebruikt `cursusVoorRichting` met
start `geraamte`; is er maar één hoofdstuk en een onderwerp, dan krijgt het hoofdstuk de naam van het onderwerp.

### 6.4 Bouwplan

Nieuwe schermtekst in `src/lib/nieuweCursusTeksten.ts`, nieuwe css in `src/styles/nieuwecursus.css`. Het testscript
`tests/nieuwe-cursus.mjs` staat op zichzelf (patroon van `tests/bordles.mjs`), met een eigen kopie van `rtOpen` uit de rooktest
(`tests/smoke.mjs` r. 2097-2122: een context met `serviceWorkers: 'block'` en een route die `**/leerplannen/structuur/**` uit
`tests/fixtures/structuur/uit/` serveert; voor praktijk ook `**/leerplannen/kwalificaties/**`). De fixtures hebben 1A (G-0307),
2A (G-0311), twee richtingen van de 2de graad en één met beroepskwalificaties (G-0008), maar geen 1B of 2B: "1B" wordt getest op
de echte matrix.

| Pakket | Doel | Bestanden | Wie |
|---|---|---|---|
| NC-1 Kern | Alle zuivere logica, het veld `ook`, één bewaarkern | Nieuw: `src/lib/klasZoek.ts`, `onderwerpDoelen.ts`, `nieuweCursus.ts`, `cursusMaken.ts`, `nieuweCursusTeksten.ts`, elk met test. Gewijzigd: `doelgroep.ts`, `doelgroepGebruik.ts`, `dekkingMinimumdoelen.ts`, `richtingOverzicht.ts`, `richtingWeergave.ts`, `richtingVenster.ts` (alleen `bevestigRichting`), `NieuweRichtingCursus.tsx` en `NieuweCursusMetLeerplan.tsx` (alleen overstappen op `cursusMaken`) | kernbouwer |
| NC-2 Het scherm | Route, de vijf stappen voor een algemeen vak met één of meer klassen, de startvormen, de knop op de startpagina en in menu Nieuw | Nieuw: `src/pages/NieuweCursusPage.tsx`, `src/components/nieuwecursus/`, `src/styles/nieuwecursus.css`, `tests/nieuwe-cursus.mjs`. Gewijzigd: `App.tsx`, `paginaTitel.ts`, `StartPage.tsx` + `start.css`, `Layout.tsx`, `Menu.tsx` | bouwer |
| NC-3 Aankomen | Word of pdf met klas en doelen, "Geef aan je klas" in de editor, Gevorderd op de cursuspagina | Gewijzigd: `ImportPage.tsx`, `CourseEditorPage.tsx`, `CoursesPage.tsx`. Nieuw: `src/components/course/NieuwWelkom.tsx` | bouwer |
| NC-4 Praktijk | "Algemeen vak of praktijk?" en de competenties van het beroep | De stappen in `src/components/nieuwecursus/`, zo nodig `nieuweCursus.ts` | bouwer |
| NC-5 Later een doel toevoegen | Eis 5 in de editor | Nieuw: `src/lib/leerplanUitbreiden.ts` (+ test), `src/components/course/DoelToevoegen.tsx` (lui). Gewijzigd: `CourseEditorPage.tsx` | kernbouwer, bouwer |

Volgorde: NC-1 eerst. NC-2 en NC-3 kunnen naast elkaar, behalve het testscript (NC-2 maakt het, de andere voegen een blok toe) en
`CoursesPage.tsx` (pas na CB-2). NC-4 na NC-2. NC-5 na NC-3. Daarna de reviewronde (correctheid, toegankelijkheid, taal, opslag),
de rechter en de poort.

### 6.5 Risico's, uitgesteld en zelf beslist

**Risico's.** Het kritieke leerlingpad staat op 336,3 van 336,8 kB en een route kost ±0,4 kB: de hoofdsessie meet na NC-2 en
beslist over het budget. Het chunk van de editor staat op 77,3 van 80 kB: knop, balk en "doel toevoegen" lui laden. De overstap
van de twee bestaande vensters op `cursusMaken` raakt code met veel rooktests. Een leerplan dat voor Word of AI bewaard is waarna
de leerkracht afhaakt, blijft staan; elke eigen keuze maakt een leerplan (de titel maakt ze herkenbaar). Noemt geen set het vak
(PAV, godsdienst), dan kiest de leerkracht zelf een vak of gaat verder zonder doelen. Niet nagekeken door de planner: de precieze
props van `BkKeuze`, of `leerplanUitSelectie` met `bestaand` hetzelfde id teruggeeft, of de doelen van de 1ste graad rubrieken
hebben.

**Zelf beslist (de eigenaar kan elk punt terugdraaien).**
1. Zonder onderwerp is geen enkel doel vooraf aangevinkt; "Alles aanvinken" is één klik.
2. Het leerplan bevat alleen de gekozen doelen; later toevoegen komt als eigen pakket (NC-5).
3. Meer klassen via één veld `ook`; de eerste klas blijft de hoofdklas. Praktijk voor één klas.
4. Word of pdf krijgt klas en doelen via de routerstate, niet via de overdracht.
5. "Kant-en-klare oefening" betekent: oefeningen die de leerkracht al heeft, in een eerste hoofdstuk zonder doelen.
6. Het jaar is verplicht in de nieuwe ingang; "voor de hele graad", buitengewoon onderwijs en afgebouwde richtingen blijven in
   Gevorderd.
7. "Verder zonder klas" en "Verder zonder doelen" bestaan, zodat niemand vastloopt.
8. Bij praktijk worden de competenties niet gerangschikt op het onderwerp.
9. "Cursus" in menu Nieuw heet voortaan "Lege cursus zonder doelen" en staat onder "Gevorderd"; "Zelf bouwen" op de
   cursuspagina wordt "Lege cursus".
10. De AI-keuze is onzichtbaar zonder sleutel.

**Uitgesteld:** voorstel C (één zin), een woordenlijst per vak, doelen voorstellen per sectie, een galerij met kant-en-klare
oefeningen, het opruimen van ongebruikte leerplannen.

### 6.6 Na NC-1: afwijkingen van § 6.3 en wat de bouwer vond (15 december 2026)

- `KlasKeuze.onderdeel` en `KlasVerwijzing.onderdeel` zijn een getal (zoals op de bestaande `Doelgroep`), geen tekst.
- `WizardStand` heeft een extra veld `bereikt: Stap`, zodat `eersteOpenStap` weet of de stap met de doelen al bekeken is.
- `leesKlas` geeft ook een `graad` terug ("3de graad" is een graad, geen jaar).
- Extra exports: `legeStand`, `laadStand`, `bewaarStand`, `wisStand`, `isBegonnen`, `stapToegelaten`, `STAPPEN`,
  `doelgroepVoorWizard`, `klasKort`, `bewaarLeerplan`, `BewaarProbleem`, `MAX_OOK`.
- `overdrachtNaarAI` heeft een optionele parameter `codes` (het venster met een bestaand leerplan geeft er geen door).
- In `importStartUitState` blijft `curriculumId` verplicht: een start vanuit Word zonder doelen draagt de klas niet mee.
- **Wiskunde in 1A en 1B bestaat alleen als STEM-set** ("Wiskunde, natuurwetenschappen, technologie, STEM"). Heeft een kader voor
  het gekozen vak alleen STEM-sets, dan tellen die als vak, zodat ze vooraf aangevinkt kunnen worden.
- De doelen van de 1ste graad hebben geen rubrieken: de score op de rubriek telt daar nooit mee.
- De stammer is ruw ("vraag" en "vragen" komen niet samen): goed genoeg als voorstel, de leerkracht vinkt zelf aan.
- Gedrag dat verandert in de twee bestaande vensters, alleen bij een onverwachte fout: het nieuwe leerplan wordt nu teruggedraaid
  en de melding is "De cursus kon niet gemaakt worden. Probeer het opnieuw."

**Voor de review van de ingang (na NC-3):** `RichtingCursussen.tsx` filtert alleen op de eerste klas, en "Haal weg uit deze
richting" wist daar de hele doelgroep: een cursus die via `ook` in een tweede klas zit, staat niet in de cursuslijst van die klas
(wel in de dekking en in Mijn richtingen). Andere code die een doelgroep opnieuw opbouwt, kan `ook` verliezen.

### 6.7 Na NC-2: het scherm, afwijkingen en wat openstaat (15 december 2026)

Het scherm staat op `#/cursussen/nieuw`. De stappen 1 tot 4 tonen "Stap n van 4"; het overzicht heet "Laatste controle" en telt
niet mee. De browsertest `tests/nieuwe-cursus.mjs` dekt de scenario's (a) tot (h), "1B" op de echte matrix en de start met Word.

**Afwijkingen van § 6.1 en § 6.2 (zelf beslist; de eigenaar kan elk punt terugdraaien):**

- De link "Doelen van een ander vak erbij" is er nog niet. De kern kan het (`extraSets`), maar het kader van 1A heeft 104 sets:
  dat vraagt een eigen zoekscherm. Komt mee met de review of later.
- De regel met de titel op het overzicht heeft geen "Wijzig": het veld is daar meteen aanpasbaar.
- "Alles aanvinken" vinkt de zichtbare doelen aan (wat past bij het zoekveld), behalve de STEM-doelen; "Niets aanvinken" wist alles.
- De klas zoeken is een veld met gewone knoppen eronder, geen combobox. Enter kiest het eerste voorstel als dat al een jaar heeft;
  anders staan er jaarknoppen.
- "Zoek in alle richtingen" gaat naar `/cursussen/richtingen`; de keuzes blijven bewaard.
- Zonder klas slaat de wizard de stap met de doelen over. Een doelenkeuze die niet aangeraakt is, volgt het onderwerp; "geen doelen"
  is een bewuste lege keuze.
- Wijzigt de leerkracht via "Wijzig" de klas of het vak, dan komen eerst de doelen opnieuw (ze zijn dan anders), en dan pas het
  overzicht.
- "Je was bezig met ..." verschijnt bij elk openen van de pagina met een onafgewerkte keuze.
- Een keuze voor de AI zonder AI-sleutel valt terug op de lege opbouw. Mislukt de overdracht naar de AI, dan wordt een net nieuw
  bewaard leerplan weer gewist.
- "Met oefeningen die je al hebt" toont alleen eigen oefeningen (niet de voorbeelden van de app) en is uit zonder eigen oefeningen.
- Startpagina: bij een eerste bezoek is "Nieuwe cursus" de eerste, primaire knop ("Zelf een oefening maken" is een gewone knop
  geworden); bij terugkeer staat er een brede knop boven "Snel maken".
- Menu Nieuw: "Nieuwe cursus" bovenaan; onder de kop "Gevorderd": "Lege cursus zonder doelen", "Cursus voor een studierichting",
  "Leerplan". `Menu.tsx` kent daarvoor een kop per groep (`MenuItem.kop`).

**Bundel.** Het kritieke leerlingpad staat na NC-2 precies op het budget (336,8 van 336,8 kB): het menu en de kop kosten ±0,5 kB.
Elke volgende toevoeging in de hoofdbundel (`Layout.tsx`, `Menu.tsx`, `App.tsx`, `ui.tsx`) geeft de budgetwaarschuwing. Houd nieuwe
code in lui geladen pagina's, of verhoog het budget bewust in `vite.config.ts` (alleen de hoofdsessie).

**Niet in een browser getest:** de start met de AI en de start "Met oefeningen die je al hebt" met echte oefeningen (de test heeft
geen sleutel en geen eigen oefeningen), een schermlezer, het donkere thema.

**Voor de review (na NC-3):** de keuzes blijven na een start met Word of AI in `wf.nieuwecursus.v1` staan (alleen bij een gemaakte
cursus worden ze gewist): nagaan dat ze na de import en na de overdracht aan de AI verdwijnen. Een start met Word zonder doelen
draagt de klas en de titel niet mee (`importStartUitState` eist een leerplan).

### 6.8 Na NC-3: aankomen, afwijkingen en wat openstaat (15 december 2026)

- **Importpagina.** Komt de leerkracht uit de wizard, dan staat bovenaan "Je klas en je N doelen gaan mee naar de cursus die je uit
  dit bestand maakt." en is het leerplan al gekozen in het veld "Leerplan (optioneel)". De cursus krijgt het leerplan, de doelgroep
  en de titel van de wizard, bij "Omzetten naar cursus" en bij "Samenvoegen"; de overdracht aan de AI krijgt ze ook. Kiest de
  leerkracht daar een ander leerplan, dan vervallen de klas en de titel van de wizard (ze horen bij dat leerplan). De titel van de
  wizard wint van "Titel van deze bron". Zodra de cursus gemaakt of overgedragen is, worden de routerstate en de keuzes van de
  wizard (`wf.nieuwecursus.v1`) gewist. Bij een volle opslag blijven ze staan, zodat de leerkracht opnieuw kan proberen.
- **Editor.** "Geef aan je klas" staat altijd in de kop: eerst bewaren (zoals "Als leerling"), dan het deelvenster met de bewaarde
  cursus. Het deelvenster en de welkomstbalk zijn eigen chunks. De welkomstbalk verschijnt één keer, alleen na "Maak de cursus" in
  de wizard (niet na Word, pdf of AI: daar klopt "je doelen staan er al bij" niet). De knop is 32 px hoog op een smal scherm, zoals
  de andere kopknoppen van de editor (een leerkrachtscherm).
- **Cursuspagina.** "Uit bestaand materiaal" heet nu "Uit Word of pdf"; "Zelf bouwen" heet "Lege cursus" en staat in de rij
  "Gevorderd:" naast "Blanco vanuit leerplan", "Voor een studierichting" en "JSON openen". In de lege toestand is de eerste kaart
  "Nieuwe cursus" met de knop "Beginnen". Het venster achter "Lege cursus" heeft nog de titel "Nieuwe cursus": voor de review.
- **Bundel.** Het kritieke leerlingpad staat op 337,0 kB; het budget is bewust verhoogd naar 337,5 kB (`vite.config.ts`): elk
  nieuw lui of gedeeld chunk verlengt de preloadlijst in de hoofdbundel. Het chunk van de editor staat op 79,1 van 80 kB: NC-5
  moet lui laden, anders moet dat budget ook omhoog.
- **Na een start met de AI** blijven de keuzes van de wizard staan (zoals § 6.3 zegt): wie daarna "Nieuwe cursus" opent, ziet "Je
  was bezig met ...". Voor de review: is dat gewenst, of wissen bij de overdracht?
- **Niet in een browser getest:** een echt Word- of pdf-bestand na de wizard (wel geplakte tekst), het deelvenster op 390 px
  (alleen: geen zijwaarts scrollen), de terugweg met de browserknop na een mislukte opslag.

### 6.9 Na NC-4 en de kern van NC-5: praktijk, een doel toevoegen en wat openstaat (15 december 2026)

**Praktijk (NC-4).**

- De vraag "Geef je een algemeen vak of praktijk?" staat in stap 1, alleen bij precies één klas waarvoor `kanBkHebben` waar is;
  standaard "Een algemeen vak". Bij twee of meer klassen vervalt praktijk met "Praktijk kan voor één klas tegelijk." De vraag is
  een lui chunk (`PraktijkVraag`): laadt het niet, dan ontbreekt de vraag stil en gaat de leerkracht verder met een algemeen vak.
- Bij praktijk blijft het veld "Vak" (het wordt de titel), maar er worden geen doelen van het vak opgehaald. Stap 3 heet "Welke
  competenties behandel je?" met het bestaande `BkKeuze`. Niets is vooraf aangevinkt ("Alle N competenties" is één klik); zonder
  keuze heet de knop "Verder zonder doelen".
- Heeft de klas geen beroepskwalificaties met gegevens, dan staat er "Voor deze klas hebben we geen beroepskwalificaties. Je kan
  verder zonder doelen, of teruggaan en een algemeen vak kiezen." (geen automatische terugval op de doelen van het vak).
- Maken: `laadBkGegevens`, `leerplanVoorKeuze` en `cursusVoorBk` worden pas bij "Maak de cursus" geladen; bewaren via
  `cursusMaken`. De melding is "Cursus gemaakt. N competenties: ...". De waarschuwingen van `leerplanVoorKeuze` toont de wizard
  niet apart. `cursusAfwerken` (uit `cursusVoorWizard` getrokken) geeft praktijk dezelfde afwerking als een algemeen vak.
- `voerUit` in `maken.ts` is nu asynchroon; de pagina heeft een slot tegen dubbel klikken.
- Dubbele code: `CompetentiesStap` laadt de BK-bestanden met een eigen kleine `useBkBestanden` (die van
  `NieuweRichtingCursus.tsx` is niet geëxporteerd). Opruimen kan met een gedeelde export.
- **Niet in een browser getest:** de AI-start bij praktijk, een klas zonder beroepskwalificaties, een lui chunk dat niet laadt
  (`LuiGrens`), hergebruik van een bestaand BK-leerplan bij dezelfde keuze.

**Later een doel toevoegen, de kern (NC-5).** `src/lib/leerplanUitbreiden.ts`:

- `kanUitbreiden` zegt of een leerplan veilig uit te breiden is: alleen leerplannen die de app uit officiële doelen of uit
  competenties maakte, nagekeken en niet met de hand aangepast. Een ingelezen of eigen leerplan niet (daar blijft de pagina
  Leerplannen de weg).
- `kandidatenVoorUitbreiden` geeft de doelen van **dezelfde sets** (of dezelfde beroepskwalificatie) die er nog niet in staan.
  Een doel uit een set die nog niet in het leerplan zit (STEM, een ander vak) kan niet: dat hoort bij de uitgestelde link "Doelen
  van een ander vak erbij".
- `breidLeerplanUit` bouwt het leerplan opnieuw op met de bestaande bouwers (`leerplanUitSelectie` met `bestaand`; voor
  competenties `leerplanUitBk`) en kijkt daarna elk oud doel na tegen het origineel: zelfde id van het leerplan, elke bestaande
  code, tekst en verwijzing ongewijzigd. Bij twijfel een `probleem` en er wordt niets bewaard.
- **Gedeeld leerplan:** gebruikt een andere cursus hetzelfde leerplan, dan krijgt deze cursus eerst een kopie (zelfde codes, nieuw
  id), zodat de telling van de andere cursus niet verandert. De kopie krijgt de titel "leerplan · cursus".
- **Zelf beslist door de hoofdsessie:** na zo'n kopie blijven de oefeningen van de cursus (`Widget.curriculumId`) en een
  onafgewerkte AI-bouw naar het oude leerplan wijzen. Dat werkt (de codes zijn gelijk en het origineel blijft bestaan); wordt het
  origineel later gewist, dan verliezen die scores hun label. Omhangen is uitgesteld: het geval is zeldzaam (twee cursussen met
  exact dezelfde keuze). Samengestelde leerplannen van de pagina Leerplannen mogen ook via de editor uitgebreid worden.

**Bundel na NC-4:** kritieke leerlingpad 337,1 van 337,5 kB; `NieuweCursusPage` 30,8 kB; `BkKeuze` in een eigen chunk.

### 6.10 Na NC-5: het venster "Een doel toevoegen" (15 december 2026)

- **Waar.** De knop "Doel toevoegen" staat in de kopbalk van de editor, na "Doelendekking", bij elke cursus met een leerplan. De
  editor importeert de kern niet (dat zou haar chunk verzwaren): bij een leerplan dat niet uit te breiden is, toont het venster
  de reden (`kanUitbreiden`).
- **Het venster** (`src/components/course/DoelToevoegen.tsx`) laadt alles zelf, pas bij het openen
  (`doelToevoegenLaden.ts`): de kaders van de klassen van de cursus (ook `ook`), de setbestanden, en voor competenties de
  bestanden van de beroepskwalificatie. Heeft de cursus geen doelgroep of staat de klas niet meer in de matrix, dan toont het
  alle doelen van de sets van het leerplan. Het nieuwe doel komt in de officiële volgorde, niet achteraan.
- **Bewaren** (`doelToevoegenBewaar.ts`, 6 tests): eerst het leerplan, dan de cursus. Bij een kopie (een andere cursus gebruikt
  hetzelfde leerplan) zet de editor zelf het nieuwe `curriculumId` via de bewaarmotor; lukt dat niet, dan wordt de kopie weer
  gewist en verandert er niets. De kopie heet "leerplan · cursus". Een bestaand leerplan wordt nooit gewist.
- **Na "Toevoegen"**: een melding ("N doelen toegevoegd. Ze staan bij 'nog niet' tot je ze aan een sectie hangt."), het venster
  sluit, de focus keert terug naar de knop, en de nieuwe code is meteen te kiezen bij "Leerplandoelen (codes)" van een sectie.
- **Bundel.** Het chunk van de editor staat op 80,5 kB; het kreeg een eigen, bewust budget van 81 kB in `vite.config.ts` (de
  standaard voor een pagina is 80). Wat er nog bijkomt, hoort in een eigen chunk.
- **Niet in een browser getest:** competenties toevoegen (er zijn geen fixtures voor; alleen de kern heeft er unittests voor),
  een leerplan dat niet uit te breiden is (de redenen staan in de code), een cursus waarvan de klas niet meer in de matrix staat,
  een schermlezer, het donkere thema.

### 6.11 Na de review van de ingang (15 december 2026)

Drie reviewers (correctheid; toegankelijkheid en taal; opslag, privacy en bundel) lazen NC-1 tot NC-4 en de kern van NC-5: 31
kandidaten, geen enkele hoge. De rechter bevestigde er 22, weerlegde er 5 (C7, C9, O4, O6 en T14 op het menulabel na) en vond
er 4 al gekend. De nummers hieronder zijn die van de reviewers.

**Hersteld (alles uit de herstellijst van de rechter, op één punt na):**

| Nr. | Wat er misging | Wat er nu gebeurt |
|---|---|---|
| C2 | Een eigen keuze van doelen verdween stil: "Wijzig het vak", iets typen en terugzetten wiste de keuze en "Verder" sloeg de doelen over | Bij het openen van een stap onthoudt de pagina ook de keuze. Zijn klas en vak bij "Verder" dezelfde als bij het openen, dan komt de keuze terug; zijn ze anders, dan eerst de doelen opnieuw (zoals al was). Ook voor competenties |
| C4 (Word) | Met een klas maar zonder doelen beloofde de beginstap "je klas gaat mee", maar klas en titel gingen niet mee | Ze gaan nu echt mee: `importStartUitState` aanvaardt een start zonder leerplan als er een geldige klas is, en de importpagina meldt "Je klas gaat mee". Zonder klas staat er alleen "Je kiest zo meteen je bestand." |
| C4 (AI) | Na de start met de AI-cursusbouwer bleef de wizard "Je was bezig met …" tonen | De keuzes worden gewist bij de overdracht: de bouwer heeft zijn eigen "Verder bouwen". **Goedgekeurd door de eigenaar op 17 december 2026** |
| T9 | De welkomstbalk beloofde "je doelen staan er al bij" bij een cursus zonder doelen | Zonder leerplan: "Je cursus staat klaar. Vul de secties in. Klaar? Klik op 'Geef aan je klas'." |
| T11 | "In de volgende stap kies je zelf" klopte niet (die link bestaat nog niet) | "We vonden geen doelen die 'x' noemen. Pas je vak aan, of ga verder zonder doelen." |
| T6 | De uitklappers hadden geen pijltje | Een eigen pijltje dat draait bij het openen (het patroon van `beroepskwalificaties.css`) |
| C5/T1 | "Klopt dit?" bleef eeuwig laden als de lijst met klassen niet laadde of een klas eruit verdwenen was | Een fout met "Opnieuw proberen", of "We vinden je klas niet meer in de lijst met klassen. Klik op 'Wijzig' bij Klas en kies ze opnieuw." Ook bij praktijk |
| T13 | Het venster achter "Lege cursus" heette "Nieuwe cursus" | Het heet "Lege cursus" |
| C3 | Twee varianten van dezelfde richting en hetzelfde jaar (gewoon en duaal) konden allebei gekozen worden; de opslag hield er één over | De tweede wordt geweigerd, zoals het model het bedoelt (`doelgroep.ts`: dezelfde richting, soort en jaar is dezelfde klas) |
| T2 | De focus viel weg na "Verwijder …" en na de negende klas | Naar de knop van de klas die op die plaats komt (of het veld), en bij een volle lijst naar "Verder" |
| T10 | De melding op de importpagina bleef staan na het kiezen van een ander leerplan | Ze volgt `metStart` |
| C1 | Wie de pagina verliet terwijl de praktijk laadde, hield de keuzes over en kon een tweede cursus maken | De keuzes worden gewist en de welkomstvlag gezet vóór de controle of de pagina er nog is |
| T12, T5, T8, T16, T14 | Kleine dingen | "en zijn aangevinkt" alleen zolang de keuze het voorstel volgt; bij nul voorstellen leest een schermlezer de uitleg; zonder klas "Stap 2 van 3" en "Stap 3 van 3"; "Nieuwe cursus" op de cursuspagina met het cursusicoon en "Lege cursus zonder doelen" in het menu met een plus; het menu zegt "Uit Word of pdf" |

Ook aangepast, klein: zonder klas zegt de startvorm "Met een lege opbouw" niet meer "met je doelen erbij".

**Later hersteld uit de lijst:** "Ook voor: …" in de editor (O5), samen met C6, op 17 december 2026: § 6.12.

**Bewust laten liggen** (laag, of afhankelijk van een beslissing): C2 scenario C (de browserknop Vooruit na een andere klas);
C6 (een cursus voor meer klassen stond alleen in de lijsten van de eerste klas: **opgelost op 17 december 2026, § 6.12**); C8 ("Terug" lijkt dood bij een leeg vak na "Wijzig"); O2 en O3 (gelijke titels en tweelingen in de lijst
Leerplannen; hoort bij het uitgestelde opruimen van leerplannen); T3, T4, T7 (afhankelijk van de schermlezer); T15 ("Geef aan
je klas" opent een venster met de titel "… delen").

**Vragen voor de eigenaar:**

1. Na een start met de AI-cursusbouwer worden de keuzes van de wizard nu gewist. Goed zo, of moeten ze blijven staan?
   **Beantwoord op 17 december 2026: wissen is goed.**
2. Word of pdf met een klas maar zonder doelen: de klas en de titel gaan nu mee naar de cursus (een kleine wijziging van § 6.6).
   Goed zo?
3. Een cursus voor meer klassen: moet ze ook in de cursuslijst van de tweede klas staan, en wat doet "Haal weg uit deze
   richting" daar dan: alleen die klas weghalen of de hele doelgroep?
   **Beantwoord op 17 december 2026: "Toon bij elke klas", en "Haal weg uit deze richting" haalt alleen die klas weg**
   (§ 6.12).

**Getest:** unittests voor `importStartUitState` zonder leerplan en voor de nieuwe zinnen; in `tests/nieuwe-cursus.mjs` de
stapnummers en de welkomstbalk zonder klas, de eigen keuze die "Wijzig het vak" overleeft, een ander vak dat eerst de doelen
toont, Word of pdf zonder doelen, en de uitleg voor een schermlezer bij nul voorstellen. **Niet in een browser getest:** de
foutmeldingen op "Klopt dit?" (de lijst met klassen die niet laadt, een verdwenen klas), de focus na "Verwijder …", de
geweigerde tweede variant (de fixtures hebben er geen), het wissen na de AI-start, een schermlezer.

**Het venster "Een doel toevoegen" (NC-5) apart gereviewd** (één reviewer, correctheid en toegankelijkheid; de hoofdsessie las
de punten na in de code). Geen hoge punten. Hersteld:

- **Een leerplan dat intussen in een ander tabblad gewijzigd of gewist is, werd overschreven** (de editor las het leerplan
  alleen opnieuw met de Doelendekking open). Nu leest de editor het leerplan vers bij het openen van het venster, en
  "Toevoegen" vergelijkt het nog eens met de opslag: bij een verschil wordt er niets bewaard en zegt het venster "Niet
  toegevoegd: dit leerplan is intussen op een andere plaats gewijzigd. Sluit dit venster en open het opnieuw." Met een check
  in `tests/nieuwe-cursus-aankomen.mjs`.
- De focus viel weg zodra het laden klaar was (de knop "Sluiten" verdween): ze gaat dan naar het zoekveld of de lijst.
- Raakte de cursus zelf niet bewaard (bv. een conflict met een ander tabblad), dan zei het venster dat de opslag vol was. Nu:
  "Niet toegevoegd: je cursus kon niet bewaard worden. …"
- "Geen doel noemt …" na het zoeken is een statusmelding.

Laten liggen: Escape of een klik naast het venster sluit zonder vraag, ook met aangevinkte doelen (zo werkt elk venster van
de app; hoort bij de open keuze over "klik naast het venster" in § 4.9), en aangevinkte doelen die door de zoekopdracht
verborgen zijn, tellen mee zonder dat de teller zegt dat ze verborgen zijn.

### 6.12 Een cursus voor meer klassen staat bij elke klas (17 december 2026)

De eigenaar antwoordde op vraag 3 van § 6.11: **"Toon bij elke klas."** Een cursus voor meer klassen (`doelgroep.ook`, uit
de wizard met meer dan één klas) stond tot dan alleen in de lijsten van haar eerste klas.

**Wat er nu gebeurt:**

- **Richtingpagina** ("Cursussen voor deze richting", `RichtingCursussen.tsx`): de cursus staat bij elke richting uit haar
  doelgroep, met het jaar van haar klas in die richting ("3de jaar", of "3de jaar, 4de jaar" als ze er twee jaren heeft).
- **Klaspagina** (`KlasRichting.tsx`, `cursussenVanRichting` in `klasRichtingWeergave.ts`): hetzelfde, met het jaar van de
  klas die bij deze klas past.
- **De vensters "Gaten dichten"** (minimumdoelen en beroepskwalificaties): de regel onder de titel toont het jaar van de
  cursus in deze richting, niet dat van haar eerste klas (`cursusJarenTekst` in `gatenWeergave.ts`).
- **De kaart op de cursuspagina:** "… en 1 andere klas" of "… en 2 andere klassen" achter de eerste klas.
- **De editor**, Instellingen, blokje "Studierichting": per andere klas een regel "Ook voor: …" met "Haal weg" (met een
  melding "… hoort niet meer bij deze cursus."). "Wijzig" verandert de eerste klas en laat de andere staan; kies je een klas
  die al bij "Ook voor" staat, dan blijft ze één keer over. Met meer klassen heet "Geen richting" **"Haal alle klassen weg"**.
- De dekking en de tellingen keken al naar alle klassen (`doelgroepenVan`); lijst, telling en dekking lopen nu gelijk.

**Beslist** (eerst door de hoofdsessie gekozen, **bevestigd door de eigenaar op 17 december 2026: "Alleen die klas"**):
"Haal weg uit deze richting" haalt **alleen de
klas(sen) van die richting** weg; de andere klassen blijven. Valt de eerste klas weg, dan wordt de volgende de eerste en
blijft het vak. De knop ontbreekt, zoals vroeger, als het leerplan van de cursus haar bij die richting houdt. Reden: wie de
cursus bij de tweede klas weghaalt, verwacht niet dat ze ook bij de eerste klas verdwijnt.

**Waar de code staat:** `klassenBijRichting`, `zonderRichting` en `passendeKlassen` in `src/lib/doelgroepGebruik.ts`;
`cursusBijRichting` (`kanWeghalen`) in `richtingWeergave.ts`; het blokje "Studierichting" is verhuisd naar een eigen, lui
geladen bestand `src/components/course/RichtingSetting.tsx` (3 kB), omdat de editor anders over zijn budget ging (81,1 van
81 kB; nu 79,2 kB). Laadt dat stukje niet (offline), dan staat er "De studierichting kon niet geladen worden. Controleer je
verbinding en herlaad de pagina." en blijft de rest van de instellingen werken.

**Review** (één reviewer, correctheid en toegankelijkheid; de hoofdsessie las de punten na): geen hoge punten. Hersteld: de
foutmelding raadde "open de instellingen opnieuw" aan terwijl alleen herladen helpt; het jaar in de vensters "Gaten
dichten"; de kaart op de cursuspagina; de naam van "Geen richting" met meer klassen; een melding na "Haal weg". **Laten
liggen:** in de 1ste graad telt de dekking een cursus uit een andere groep van dezelfde stroom mee, terwijl de lijst alleen
exact dezelfde groep toont (bestond al voor de eerste klas); "Naar de richting" in de dekkingsschermen van een cursus
(`MinimumdoelenDekking.tsx`, `BkCursusDekking.tsx`) wijst alleen naar de eerste klas; het blokje "Studierichting" verschijnt
een fractie later dan de rest van de instellingen.

**Getest:** unittests in `doelgroepOok.test.ts` (`klassenBijRichting`, `zonderRichting`, `passendeKlassen`, `kanWeghalen`,
`cursussenVanRichting` met meer klassen) en `gatenWeergave.test.ts` (`cursusJarenTekst`); in `tests/nieuwe-cursus.mjs` blok
(b): de cursus staat op de richtingpagina van de tweede klas met "3de jaar", de editor toont "Ook voor: …" met "Haal weg"
en "Haal alle klassen weg", de kaart zegt "en 1 andere klas", en "Haal weg uit deze richting" laat de eerste klas, het vak
en het leerplan staan. **Niet in een browser getest:** "Haal weg" bij "Ook voor" en "Wijzig" met meer klassen in de editor,
de klaspagina met een cursus voor meer klassen, de vensters "Gaten dichten" met zo'n cursus, het stukje dat offline niet
laadt, een schermlezer.
