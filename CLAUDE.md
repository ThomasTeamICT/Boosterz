# Boosterz: afspraken voor Claude

Boosterz is een volledig client-side leerplatform: React 18 en TypeScript strict, Vite, hash router, opslag in localStorage en IndexedDB, geen server. De repository is `ThomasTeamICT/Boosterz` (tot 24 september 2026 `Bookwidgetzzz`). De app draait op https://thomasteamict.github.io/Boosterz/ en wordt uitgerold vanaf de branch `claude/bookwidgets-web-app-kvcfim`.

- Alle tekst in de app en alle rapportage aan de gebruiker in Vlaams Nederlands. Toegankelijkheid telt: labels, toetsenbord, contrast.
- Nooit API-sleutels of persoonsgegevens in de repo. De AI-functies gebruiken de eigen sleutel van de leerkracht, en de app blijft bruikbaar zonder sleutel.
- Sync tussen toestellen is nog een concept: zie `docs/KLASKANAAL.md` en `src/lib/sync/types.ts`.
- Leerplannen sluitend inlezen (minimumdoelen via de officiële API, leerplannen van de netten met een controlepoort): ontwerp én stand van zaken (wat klaar is, wat wacht) bovenaan `docs/LEERPLANNEN.md`. Lees die eerst als het over leerplannen of doelen gaat.
- De grondige debugronde van oktober 2026 (bevindingen, uitspraken, herstelpakketten): stand van zaken bovenaan `docs/DEBUGRONDE-2026-10.md`.
- API's van Onderwijs (matrix van de studierichtingen via de API Structuuronderdelen, filter op studierichting in de doelen-API, aanbod, kwalificaties): bevindingen, stand van zaken en voorstel voor de import in `docs/ONDERWIJS-API.md`.
- Studierichtingen (import van de matrix en van de doelen per richting, cursushulp per richting en jaar, dekking over cursussen heen; fase 2 gaten dichten, mijn richtingen, klas; fase 3 beroepskwalificaties per richting, alle drie klaar en live): ontwerp, bouwplan in pakketten en stand van zaken bovenaan `docs/STUDIERICHTINGEN.md`. Fase 3b (dekking op competenties overal, competenties plannen) is klaar en live sinds 14 oktober 2026: § 24 en bijlage F; het blok "Hervatten" bovenaan geeft wat nog wacht.
- **Nieuwe cursus en de AI-cursusbouwer (hervat op 15 december 2026). Begin bij het blok "Hervatten" bovenaan `docs/NIEUWE-CURSUS.md`.** De AI-cursusbouwer in etappes is live sinds 15 december 2026 (venster `src/components/course/CursusBouwer.tsx`, logica `src/lib/aiBouw.ts`, de bouwstand voor "Verder bouwen" in `src/lib/aiBouwStand.ts`, nagebootste AI in `tests/ai/mock-cursus.mjs`): ontwerp in § 4, wat de review opleverde en wat bij de eigenaar ligt in § 4.9. De eenvoudige ingang "Nieuwe cursus" wordt voorstel B, stap voor stap (keuze van de eigenaar, 15 december 2026): bouwplan in § 6 (pakketten NC-1 tot NC-5; de kern in `src/lib/nieuweCursus.ts`, `klasZoek.ts` en `cursusMaken.ts` en het scherm `#/cursussen/nieuw` in `src/pages/NieuweCursusPage.tsx` en `src/components/nieuwecursus/` en het aankomen (importpagina, "Geef aan je klas" en de welkomstbalk in de editor, "Gevorderd:" op de cursuspagina) zijn klaar en live sinds 15 december 2026, browsertests `tests/nieuwe-cursus.mjs` en `tests/nieuwe-cursus-aankomen.mjs`; praktijk (de competenties van het beroep, `src/lib/nieuweCursusPraktijk.ts`) is er ook; "later een doel toevoegen" staat in de editor (knop "Doel toevoegen", venster `src/components/course/DoelToevoegen.tsx`, kern `src/lib/leerplanUitbreiden.ts`); wat afwijkt en openstaat in § 6.7 tot § 6.10; de review is klaar en hersteld, met nog één open vraag voor de eigenaar: § 6.11; een cursus voor meer klassen staat sinds 17 december 2026 bij elke klas en richting, en "Haal weg uit deze richting" haalt alleen die klas weg (beslissing van de eigenaar): § 6.12), de stand per pakket in de tabel "Stand van zaken". Regels voor bouwagents: `docs/werkwijze/regels-bouwagents.md`.
- Boosterz voor het basisonderwijs (een apart stuk voor kleuter en lager, met eigen vormgeving: de nieuwe minimumdoelen duidelijk per moment, later de lesfiches van het GO!, en digitale content met een digibord-deel): vraag, randvoorwaarden en stand van zaken bovenaan `docs/BASISONDERWIJS.md`. Live: de eigen ingang `#/basis` (spec en stand in `docs/basisonderwijs/INGANG.md`), het momentmodel (`docs/basisonderwijs/MOMENTMODEL.md`) en de toestelproef (`tools/prototypes/toestelproef/`). Leerplan en lesplannen van het GO! (drie lagen: minimumdoel, leerplandoel, lesplan; bron: de Drive-map van de eigenaar): ontwerp en stand in `docs/basisonderwijs/GO-LEERPLAN.md`; live sinds 9 november 2026 in `#/basis/go` (volledig leerplan en de eerste 8 lesplannen, import met `tools/basis/go/maak.ts`, foutenlijst voor het GO! in `docs/basisonderwijs/go-bronfouten.md`); doorgelicht en verbeterd op 10 november 2026; op 11 november 2026 WI.706 met 2.4.3 als voorstel en een compactere lijst van leerplandoelen; wat later komt staat in de stand van zaken. Het werkend voorbeeld (Lichtkamer, 3D-diorama's rond licht) staat los van de app in `tools/prototypes/lichtkamer/`; het schaduwtheater staat sinds 12 november 2026 ook in de app (lespagina `#/basis/pakket/lichtkamer/einde-4de`, met een bordscherm en een kindscherm; three.js r162 in een eigen chunk dat nooit op het leerlingpad of in de voorcache komt). Ontwerp, bouwplan LK-0 tot LK-28, de open vragen aan de eigenaar en de stand (spoor 1 is live; de proefles en spoor 2 wachten; er komt geen bezoek of demo met een ICT-coördinator, want de eigenaar is zelf ICT-coördinator en test de toestellen zelf: beslissing van 15 november 2026) staan bovenaan `docs/basisonderwijs/LICHTKAMER-APP.md`. Sinds 9 december 2026 heeft de Lichtkamer drie momenten in de app: ook de kleuters ('Lichtkamer: poppenhuis', `…/lichtkamer/einde-kleuter`; de kleuterhoek bewaart niets, ook niet in de sessionStorage) en het 5de en 6de leerjaar ('Lichtkamer: lichtlabo', `…/einde-6de`): ontwerp, de eigen keuzes en de stand bovenaan `docs/basisonderwijs/LICHTKAMER-MOMENTEN.md`. Het chunk `three` moet zijn naam houden (`three-DurNqsOC.js`), anders halen alle toestellen het opnieuw op.
- Vier demo's voor het basisdeel (9 december 2026, door de hoofdsessie zelfstandig gebouwd op vraag van de eigenaar: de Lichtkamer op drie leeftijden, een bordles voor het lager op `#/basis/bordles/cijferend-optellen`, een tweede kleuterpakket bij LP0074, en een rondleiding op `#/basis/rondleiding`): de stand, wat de hoofdsessie zelf besliste en wat bij de eigenaar ligt in `docs/basisonderwijs/DEMOS.md`. Sinds 10 december 2026 zijn er vier kleuterlessen bij een lesplan van het GO! (LP0065, LP0074, LP0087, LP0094; `public/basis/aanbod/`, stand per les in `docs/UITLEGVORMEN.md`); alle vier hebben hun prenten van de eigenaar sinds 14 december 2026 (47 prenten). Sinds 17 december 2026 hebben ook de vier lesplannen van "Biologie van de mens" een les (LP0001, LP0014a, LP0014b, LP0017), dus elk van de acht ingelezen lesplannen; die vier wachten op 44 prenten van de eigenaar (lijsten in `tools/basis/aanbod/`) en tonen tot dan het woord in krijt.
- Uitlegvormen (een vaste set manieren om leerstof aan te brengen in een les of cursus; de eerste is de **bordles**: stap voor stap voordoen op een schoolbord met een hand die schrijft en tekent, daarna afbouwen, een fout voorbeeld en alleen): ontwerp, bouwplan BL-1 tot BL-9 en stand van zaken bovenaan `docs/UITLEGVORMEN.md`. Het werkend voorbeeld (goedgekeurd door de eigenaar op 13 november 2026) en de handafbeeldingen staan in `tools/prototypes/bordles/`. Sinds 13 november 2026 staat de bordles als oefeningssoort in de app (BL-1 tot BL-3: lesformaat, tekenmotor met de handen van de eigenaar, speler en een eenvoudige editor die start van de voorbeeldles Pythagoras); wat volgt (formules, volledige editor, AI-voorstel, voorbeeldlessen) staat in de stand van zaken.
- Rekenpakket voor het lager (twaalf bordlessen wiskunde bij de minimumdoelen, op eigen initiatief van de hoofdsessie na "Werk nog iets groot uit"): klaar en live sinds 17 december 2026 op `#/basis/bordlessen` (acht lessen voor het 3de en 4de leerjaar, vier voor het 5de en 6de; register `src/lib/basis/bordlessen.ts`, lessen in `public/basis/bordlessen/`). Lessenlijst, lesrecept, controles, de stand per pakket (RP-1 tot RP-6) en wat de nakijkronde opleverde (§ 6) in `docs/basisonderwijs/REKENPAKKET.md`. Een les wijzig je in haar generator `tools/basis/bordlessen/maak/<id>.py` (`python3 -I -B`, rekent alles na en schrijft het lesbestand; gedeelde bouwstenen in `bord.py`), nooit in het json-bestand zelf; alleen "Cijferend optellen" heeft geen generator. Het gereedschap: de rekencontrole `src/lib/basis/rekencontrole.ts` (rekent elke rekenzin in een les na; bewust foute zinnen in `tools/basis/bordlessen/<id>.bewust-fout.json`) en de bordkijker `node tools/basis/bordlessen/toon.mjs <les> <uitmap>` (elke bordstand als beeld, ook voor de kleuterlessen). De speler telt een getal met een eenheid ("28 m") en de punt van de duizendtallen ("5.000") als juist (`zonderEenheid` in `src/lib/bordles/formaat.ts`). Geen les is al met kinderen of op een echt toestel geprobeerd.
- Feedbackhulp (15 december 2026): een losstaande pagina in `public/feedbackhulp/`, geen deel van de React-app; de bronnen staan in `tools/feedbackhulp/` (bouwen met `python3 tools/feedbackhulp/build.py`). Een leerkracht kiest een vak (Engels zit ingebouwd; een eigen vak maak je uit de pdf of Word-versie van een leerplan en deel je als bestand), laadt een toetsmatrijs (Excel of geplakt uit Google Sheets) en eventueel het lege examen of de verbetersleutel, en krijgt per leerling feedback, feed-up en feed-forward volgens het vaste schrijfkader van de school. Namen blijven in de browser; de AI krijgt alleen tekst en punten met de eigen sleutel van de leerkracht (Claude of Gemini). Live op https://thomasteamict.github.io/Boosterz/feedbackhulp/. Buiten ESLint. Ontwerp, beslissingen en stand van zaken bovenaan `docs/FEEDBACKHULP.md`.
- Niveaumodel (vaardigheidsniveaus E tot A van de Vlaamse toetsen, eerste toepassing basisgeletterdheid): opdracht voor later, nog niet begonnen. Opdracht en stand van zaken in `docs/NIVEAUS.md`; pas starten op teken van de eigenaar.

## Kwaliteitspoort

```bash
npm run lint        # 0 fouten; waarschuwingen niet bijmaken
npm run typecheck
npx vitest run
python3 -I -B -m unittest discover -s tools/basis/go   # de lezers van de GO!-import (ook in de deploy-workflow)
npm run build       # bewaakt het bundelbudget
node node_modules/vite/bin/vite.js preview --port 4173 --strictPort &   # in de cloud per beurt opnieuw starten
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/smoke.mjs
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/safari14.mjs   # nagebootste Safari 14.1
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/basis/lichtkamer.mjs   # de Lichtkamer: lespagina, bord en kindscherm (±2 minuten)
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/basis/lichtkamer-momenten.mjs   # de Lichtkamer voor kleuters en 6de leerjaar (±5 minuten)
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/ai/mock-studio.mjs [fout]   # AI-studio met nagebootste AI, zonder sleutel
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/bordles.mjs   # de bordles: editor, een volledige les als leerling, bordstand
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/basis/bordlessen.mjs   # elke losse bordles en elke kleuterles als leerling tot het einde, het overzicht (±1 minuut)
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/nieuwe-cursus.mjs   # de ingang "Nieuwe cursus" stap voor stap
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/nieuwe-cursus-aankomen.mjs   # na de wizard: importpagina, editor, cursuspagina
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/ai/mock-cursus.mjs   # de AI-cursusbouwer in etappes met nagebootste AI
```

De deploy-workflow draait lint, typecheck, unit tests, de Python-tests van de lezers en build. Een lintfout blokkeert de uitrol. De mappen `tests/` en `tools/` vallen buiten ESLint. Een andere poort geef je mee met `SMOKE_BASE=http://localhost:<poort>`.

- **Bundel.** Het kritieke leerlingpad is de hoofdbundel plus `vendor` (budget in `vite.config.ts`). Gebruik je een nieuw Lucide-icoon op het leerlingpad (`PlayerPage`, `JoinPage`, `OpenSharedPage`, `ui.tsx`, `registry.tsx`, `A11yMenu`), zet de naam dan in `EAGER_ICON_NAMES`, anders faalt de build. Iconen van lui geladen pagina's komen vanzelf in `widget-icons`.
- **Oudere browsers.** Boosterz werkt vanaf Safari en iPadOS 14.1 (beslissing van de eigenaar, 11 november 2026): `build.target` in `vite.config.ts` zet dat vast, en de bouwcontrole `wf-safari14-syntaxis` daar weigert syntaxis die Safari 14 niet kent in de uitgegeven bestanden. Geen lookbehind (`(?<=`, `(?<!`) in `src/`, want dan opent een heel scherm niet op iPadOS vóór 16.4 (`src/lib/geenLookbehind.test.ts`; hoe het zonder kan: `src/lib/tekenErvoor.ts`). In css: een `color-mix()` zonder `var()` krijgt eerst een gewone declaratie; met `var()` helpt dat niet (Safari 14 maakt de waarde dan leeg bij het berekenen), dus dan een terugvalregel in `@supports not (color: color-mix(in srgb, red, blue))` onderaan `global.css`, of in code kiezen met `kanColorMix` (`src/lib/color.ts`); een terugval voor `aspect-ratio` onder `@supports not (aspect-ratio: 1)`, `:focus-visible` en `:has()` niet in een selectorlijst, `:has()` alleen cosmetisch en nooit in `basis-*.css`, `overflow-wrap: break-word` vóór `anywhere`; `src/lib/safari14.test.ts` bewaakt dat. pdf.js kiest op oude toestellen een eigen worker met polyfills (`src/lib/pdfWorker.ts`, `src/lib/oudePolyfills.ts`).
- **Service worker.** `dist/sw.js` wordt bij elke build gemaakt uit `src/offline/serviceWorker.js`. Hernoem of verplaats `sw.js` niet. Uitschakelen kan alleen met een `sw.js` die zichzelf afmeldt; zie het commentaar in `src/offline/`.

## Ontwerp en taal

- Iconen, maten, kleuren en de emoji-regel staan in `docs/ontwerp/ICONEN.md`. Eén iconenset (Lucide), vaste iconen per actie in `src/components/icons.ts`, een tegel per widgetsoort met `TypeTile`. `src/lib/color.test.ts` bewaakt het contrast van de tokens in `global.css`.
- Nieuwe css per scherm in een eigen bestand in `src/styles/`, met de tokens. Nooit witte tekst op `--brand`: gebruik `--brand-fill`. Tekst in de accentkleur van een widget via `color-mix(in srgb, var(--player-accent, var(--brand-fill)) 60%, var(--text))`.
- Termen: "oefening" overal, ook in de schermen van de leerkracht (beslissing van de eigenaar, 15 oktober 2026, na de proefleerkrachten; "widget" alleen nog in code en bestandsnamen). Verder altijd "leerplan", "nakijken", "toewijzen", "bewaren" en "uitproberen".
- Elk scherm heeft één `main` en één `h1`, tikdoelen van 44 pixels op leerlingschermen, en werkt op 390 pixels breed zonder horizontaal te scrollen.

## Voorbeeldcursus natuurwetenschappen

- Bron: de pdf's van een leerkracht, niet in de repo. `tools/importeer-pdfs.mjs` haalt ze door de echte importpagina; `tools/build-voorbeeldcursus.py` voegt afbeeldingen, doelcodes, flitskaarten en oefeningen toe.
- Handgeschreven oefeningen staan in `tools/oefeningen/hNN.json`. Het formaat staat in `SCHEMA.md`, de controle in `valideer.py`. De `inhoudschrijver` schrijft ze, de `nakijker` kijkt ze na.

## Geheugen bijwerken

Het werkwijzeblok hieronder is ook de bron van `docs/werkwijze/installeer-werkwijze.sh`, dat de werkwijze in elke repo en elke cloudomgeving klaarzet. Pas je het blok of een agent in `.claude/agents/` aan, draai dan `node tools/maak-werkwijze-installer.mjs`. Een unittest bewaakt dat het script gelijk loopt.

<!-- werkwijze:start -->
## Werkwijze: modellen en agents

Afgesproken met de gebruiker in september 2026, aangevuld in oktober 2026. Geldt voor elk project en vervangt de eerdere afspraak om alle agents op opus te laten draaien.

**Kernregel.** Het duurste model zet je in waar een fout duur is en moeilijk te zien. Het goedkoopste zet je in waar een test of script de fout toch vangt. Schrijven en controleren doen altijd twee verschillende agents.

**Modelnamen.** `haiku`, `sonnet`, `opus` en `fable` gaan van goedkoop naar duur en van snel naar sterk. De namen wijzen altijd naar de nieuwste versie: bij een nieuwe release verandert er niets aan deze afspraken of aan de agentbestanden. Fable is het sterkste en duurste model en denkt langer per stap; zet het niet in voor regiewerk dat opus aankan.

| Taak | Agent | Model |
|---|---|---|
| Regie, ontwerp, integratie, eindcontrole en commits | de hoofdsessie | opus; fable (met /model) voor een fase die vooral moeilijk ontwerp is |
| Lesinhoud schrijven: oefeningen, uitleg, cursustekst | `inhoudschrijver` | opus |
| Lesinhoud nakijken tegen de brontekst | `nakijker` | sonnet |
| Bevindingen en twijfelgevallen beoordelen | `rechter` | opus |
| Afgebakende code met een duidelijke spec | `bouwer`, in een worktree bij parallel werk | sonnet |
| Moeilijke code: synchronisatie, versleuteling, opslag, migraties | `kernbouwer` | opus; fable voor het zwaarste ontwerp |
| Codereview vanuit één invalshoek | `reviewer` | sonnet |
| Mechanisch werk: lint, hernoemen, logs lezen, tellen | `klusjes` | haiku |
| Code doorzoeken | `Explore`, ingebouwd | standaard |
| Alles wat een script kan controleren | geen model | validator, typecheck, tests, rooktest |

**Zo werken we**

1. Kleine taken doet de hoofdsessie zelf, zonder agents: een fix, een tekstwijziging, een vraag.
2. Grote taken gaan in fasen: begrijpen, ontwerpen, bouwen, reviewen. Per fase draait één workflow of een handvol agents. Tussen de fasen beoordeelt de hoofdsessie de resultaten en rapporteert aan de gebruiker.
3. Eerst de automatische poorten. Een agent levert pas op als validator, typecheck en tests groen zijn. Een model controleert niet wat een script kan controleren.
4. Elke opdracht aan een agent staat op zichzelf: het doel, de bestanden, het schema of de spec, het validatiecommando en wat niet aangeraakt mag worden. Agents committen niet. De hoofdsessie integreert, controleert en commit.
5. Lesinhoud: de `inhoudschrijver` schrijft, de `nakijker` controleert, twijfelgevallen gaan naar de `rechter`, en de hoofdsessie past de bron aan.
6. Review: een `reviewer` per invalshoek zoekt, de `rechter` bevestigt of weerlegt. Alleen bevestigde bevindingen worden opgelost.
7. De grondige modus met veel agents is voor grote fasen: een nieuwe module, een volledige audit, een grote inhoudsronde. Niet voor kleine klussen.
8. Communicatie met de gebruiker in Vlaams Nederlands: eerst het resultaat, kort, en zonder vakjargon waar het kan.
9. Werk dat over meerdere sessies loopt, krijgt bovenaan zijn ontwerpdocument een tabel "Stand van zaken": wat klaar is, wat wacht en op wie. CLAUDE.md van het project verwijst ernaar. Zo zit het geheugen in de repo, niet in één sessie.
10. Geheimen (API-sleutels, wachtwoorden) nooit in een chat, de repo of een log. Ze gaan rechtstreeks als geheim in GitHub of in de omgeving, en de gebruiker zet ze daar zelf.
11. Een externe bron die nog niet bereikbaar of gekend is (geblokkeerd netwerk, onbekende API-vorm): tolerant bouwen, testen met een nagebootst antwoord, en de eerste echte run de vorm laten bevestigen voor iemand erop verder bouwt.
<!-- werkwijze:end -->
