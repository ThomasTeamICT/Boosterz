# Lichtkamer in de app: de drie momenten

Ontwerp van 9 december 2026. Dit document breidt de Lichtkamer in de app uit van één moment (einde 4de leerjaar, het schaduwtheater, gebouwd in LK-1 tot LK-10 van `docs/basisonderwijs/LICHTKAMER-APP.md`) naar de drie momenten van het goedgekeurde prototype (`tools/prototypes/lichtkamer/`): ook **einde kleuter** (het poppenhuis) en **einde 6de leerjaar** (het lichtlabo). De eigenaar was niet bereikbaar en vroeg dat dit "zo zelfstandig mogelijk" gebeurt. Er staan dus geen vragen in dit document: elke eigen keuze staat in "Zelf beslist", met hoe je ze terugdraait.

De leidraad, in deze volgorde:

1. het goedgekeurde prototype (inhoud, teksten, gedrag);
2. de beslissingen en herstellingen uit `LICHTKAMER-APP.md` (die gelden ook voor de nieuwe momenten);
3. de regels van `CLAUDE.md` (Safari 14.1, bundel, termen, één `main` en één `h1`, 44 pixels, 390 pixels breed).

## Stand van zaken

| Pakket | Wat | Stand | Op wie |
|---|---|---|---|
| Dit ontwerp | Ontwerp en bouwplan LM-1 tot LM-9 | **Klaar** (9 december 2026) | hoofdsessie |
| LM-1 | Zuivere lichtlogica van kleuter en 6de, de checkvragen, de doelkaarten, vergelijking met het prototype | **Klaar** (9 december 2026): `kleuter.ts`, `zesde.ts`, drie soorten vergelijking met het prototype (letterlijk, in `node:vm`, en een tabel van 20 spiegelstanden die `tools/prototypes/lichtkamer/vergelijk-momenten.mjs` nameet). Afwijking: de straal stopt ook aan de kastdelen en de zijplank van het bed, zoals in het prototype | bouwer |
| LM-2 | Kijkdoos: nieuwe scènes, motoruitbreiding, het poppenhuis, decorstanden, chunks en budget | **Klaar** (9 december 2026): chunk `poppenhuis` 48,6 kB; three houdt zijn naam (`three-DurNqsOC.js`). Afwijking van Z9: geen chunk `three-spiegel` (een gemeten build gaf three dan een andere naam); de Reflector van r162 is in `kijkdoos3d.ts` overgezet. Lekproef groen. Review en rechter: twee punten hersteld (een trage tik van een kleuter telt; een decor dat niet laadt geeft de melding met het echte materiaal). Voor later genoteerd: de schaduwkaarten op aanvraag bijwerken, een try/catch rond de hele opbouw, meerdere vingers | kernbouwer |
| LM-3 | Kijkdoos: het lichtlabo | **Klaar** (9 december 2026): `labo.ts`, chunk 28,3 kB. Afwijking: `alphaTest` staat op de vitragestof zelf (r162 overschrijft het eigen dieptemateriaal) | kernbouwer |
| LM-4 | Lesmachine van kleuter en 6de, algemene check, presenter, 'Wat ik al kan' | **Klaar** (9 december 2026); een reviewer vond geen afwijking van het prototype | bouwer |
| LM-5 | Spiekkaarten van kleuter en 6de | **Klaar** (9 december 2026); de nakijker vond alle antwoorden juist en drie fouten in de uitleg, die hersteld zijn | inhoudschrijver, nakijker |
| LM-6 | Les-onderdelen van kleuter en 6de (panelen, hoekstand, voorlezen) | **Klaar** (9 december 2026) | bouwer |
| LM-7 | Register, adressen, schermen, lespagina en ingangen | **Klaar en live** (9 december 2026). Bovenop het plan: `lesmateriaal` mag het chunk `lichtkamer` importeren; twee haltes erbij in de rondleiding | bouwer |
| LM-8 | Rooktest `tests/basis/lichtkamer-momenten.mjs` | **Klaar** (9 december 2026): 493 checks (499 sinds 10 december 2026), ±5 minuten; een kleuterles met alleen tikken, een les van het 6de met alleen het toetsenbord, het bord, de opslag, een toestel zonder WebGL, een decor dat niet laadt, twintig keer openen zonder lek. In de kwaliteitspoort van `CLAUDE.md` | bouwer (een andere dan die van LM-6 en LM-7) |
| LM-9 | Review per invalshoek, rechter, integratie, uitrol, verwijzingen in `CLAUDE.md` en `docs/BASISONDERWIJS.md` | **Klaar** (9 december 2026). Hersteld na de eindreview: een wissel van moment in hetzelfde tabblad begint het scherm opnieuw (anders schreef de kleuterhoek in de sessionStorage van het 4de); een kleuteroefening begint bovenaan in beeld op een Chromebook; de zin bij de QR-code per moment; na 'Opnieuw (ander kind)' leest de keuze zich meteen voor. Wat het prototype ook zo deed, bleef (de beer verhuist na 2,4 s terwijl de stem nog spreekt; Prikkelarm in de hoek; 'Nakijken' telt een lege rij als fout). Voor later genoteerd: de kijkdoos in beeld houden op een tablet rechtop (onder 960 px), het bord van het 6de bij de stoffen soberder, de klasvraag die de kijkdoos uit beeld duwt op 1366 px | hoofdsessie |
| Uitzicht van poppenhuis en labo | Schermafbeeldingen naast het prototype | **Goedgekeurd** door de eigenaar (10 december 2026) | – |
| Toestelproef van de nieuwe scènes | `?meet` op het kindscherm van kleuter en 6de, op een Chromebook | **Wacht**, wanneer het de eigenaar past. Niets is op een echt toestel gemeten; 'Wie maakt licht?' is de zwaarste scène | eigenaar |
| Drie keuzes na de eindreview | (1) de woorden die een kleuter ziet en hoort in 'Wat ik al kan'; (2) 'Opnieuw (ander kind)' verder van de andere knoppen | **Klaar** (10 december 2026, beslissing van de eigenaar: "doe de kindwoorden en zet Opnieuw verder"). (1) De kleuters zien en horen 'ik kan het', 'ik ben er bijna', 'ik oefen nog' en 'dat komt nog' (`STATUS_KINDWOORD` in `les/watIkKan.ts`); de stand zelf staat in `data-status`. De eerste drie zijn het voorstel van vraag 9 in `LICHTKAMER-APP.md`; zonder bewijs staat er 'dat komt nog' in plaats van 'nog niet geprobeerd', omdat het doel van de kring zijn bewijs alleen van de leerkracht krijgt, ook als het kind de oefening al deed. Sinds dezelfde dag ("neem het kleine werk mee") zien ook het 4de en het 6de deze kindwoorden: één tabel voor de drie momenten; de woorden van het bewijsmodel (`STATUS_TEKST`) blijven voor de leerkracht. (2) De knop staat in een eigen blok 'Voor de leerkracht', onderaan en rechts onder een streep (`AnderKind.tsx`, `.b-lkm-wissel`), op de keuze, op 'Wat ik al kan' en na de check; de rooktest meet minstens 48 px tot elke andere knop | hoofdsessie |
| Nog één keuze na de eindreview | Of de zin voor de leerkracht 'Vraag in de kring: …' nog aan het kind voorgelezen wordt en of Prikkelarm in de kleuterhoek blijft | **Wacht**; de app volgt het prototype | eigenaar |

## De keuze in het kort

1. **Dezelfde drie schermen per moment.** `#/basis/pakket/lichtkamer/einde-kleuter` en `…/einde-6de`, met bord (`#/basis/bord/…`) en kind (`#/basis/oefen/…`), zoals het 4de. Het 4de blijft byte voor byte zoals het is.
2. **Een eigen les-onderdeel per moment, geen herschrijving.** `LichtkamerLes.tsx` (4de) blijft onaangeroerd. Er komen `LichtkamerLesKleuter.tsx` en `LichtkamerLes6de.tsx`, die de gedeelde onderdelen hergebruiken (kijkvak, check, klasvraag, voorlezen, 'Wat ik al kan').
3. **Uitbreiden met optionele parameters.** Waar gedeelde code alleen het 4de kende (check, presenter, register, kijkdoos), komt er een parameter met het 4de als standaard. Zo blijven de bestaande tests en `tests/basis/lichtkamer.mjs` groen zonder aanpassing, op drie bewuste uitzonderingen na (zie "Wat in de bestaande tests verandert").
4. **De decors laden apart.** Het poppenhuis en het labo komen in eigen luie chunks, en `THREE.Reflector` in een eigen chunk `three-spiegel`. Zo verandert het chunk `three` niet, en laadt het 4de geen byte meer.
5. **De kleuterhoek bewaart nog minder.** Het kindscherm van de kleuters is een gedeeld toestel in een hoek: het bewijs blijft alleen in het geheugen (geen sessionStorage), en 'Opnieuw (ander kind)' wist alles. Het 6de doet wat het 4de doet.

## Wat erbij komt per moment

De doelen en de bewijs-id's komen uit het manifest (`src/lib/basis/bewijs/lichtkamerManifest.ts`) en liggen vast. De oefeningen, teksten en gedragingen komen uit het prototype (`tools/prototypes/lichtkamer/lichtkamer.html`, hierna "lk.html").

### Einde kleuter: het poppenhuis van Beer

**Set en doelen** (ODS_3410, "na te streven op populatieniveau", manifest LKK, in de volgorde van de doelkaart):

| Doel | Code | Kort | Bewijzen |
|---|---|---|---|
| 92730 | 3.5.2 | lichtbron en spiegel | k-bronnen, k-spiegel, kc1, kc3 |
| 92729 | 3.5.1 | woorden over licht | k-bronnen, k-schaduw |
| 92734 | 3.6.1 | oorzaak en gevolg | k-schaduw, kc2 |
| 92735 | 3.6.2 | redeneren met woorden | k-kring (observatie door de leerkracht) |

**De drie oefeningen** (lk.html r. 492-604, in deze volgorde; id's uit het manifest):

| Id | Titel | Hint | Wat het kind doet | Bewijs |
|---|---|---|---|---|
| `wie-maakt-licht` | Wie maakt licht? | Tik op wat licht maakt | De kamer is donker. Op een rij staan een lamp, een kaars, een spiegel, een zaklamp en een glimmende bal. Tik op een lichtbron en ze gaat aan (of weer uit). Een tik op de spiegel of de bal geeft uitleg ("maakt zelf geen licht"). Branden alle drie de lichtbronnen, dan volgt één keer de afronding: "Alle lichtbronnen branden." | `k-bronnen`, één keer, op het moment van de afronding: juist als het kind vóór de afronding nooit op de spiegel of de bal tikte; anders fout met "verwart glimmen met zelf licht maken" |
| `licht-bij-de-beer` | Breng licht bij de beer | Draai de spiegel | Een zaklamp schijnt op een spiegel op een draaivoet; de beer zit in het donker. Draai links of draai rechts, per 15 graden, tussen −75 en 75 graden, 0 wordt overgeslagen, begin op 30. Valt de teruggekaatste straal op de beer, dan "Het licht is bij de beer!", en na 2,4 seconden verhuist de beer naar een andere hoek (prikkelarm: een knop "Verder: de beer verhuist"). Tweede keer raak: "Weer gelukt!", en de kaart "Voor de leerkracht" verschijnt | `k-spiegel` (juist) bij de tweede treffer; `k-kring` als de leerkracht op "Het kind zei het met licht, spiegel, terugkaatsen" tikt |
| `grote-en-kleine-schaduw` | Grote en kleine schaduw | Zet de zaklamp dichterbij of verder | De zaklamp schijnt op het boompje voor een laken. Eerst de schaduw heel groot maken (hoger dan 19 cm), daarna heel klein (lager dan 12,2 cm). Stap 0,35 (in eenheden van 10 cm), lamp tussen z 1,63 en 4,2, begin op 3,4. "Lichtstralen tonen" kan | `k-schaduw` (juist) als ook de kleine schaduw lukte |

**De check** (lk.html r. 855-869, CHECKS.k): kc1 "Welk ding maakt licht?" (spiegel, kaars, bal), kc2 "De lamp staat links van de boom. Waar komt de schaduw?" (links, rechts), kc3 "De zaklamp schijnt. De beer zit in het donker achter de kast. Waarmee breng je het licht bij de beer?" (spiegel, bal, boek). Elke keuze heeft een prent uit het prototype. Het eerste antwoord telt. Bij kleuters leest de vraag ook de keuzes voor ("Welk ding maakt licht? De spiegel, de kaars of de bal?", `spreekCheck`, lk.html r. 905), en er staat een grote knop "Hoor het nog eens" bij.

**Wie bedient wat** (het lesverloop van het prototype, lk.html r. 999, en de antwoorden van de eigenaar in `docs/BASISONDERWIJS.md`):

| Fase | Toestel | Wie bedient |
|---|---|---|
| Kring met echt materiaal (5 min) | geen | de leerkracht |
| Digibord, samen (10 min): 'Wie maakt licht?' en 'Breng licht bij de beer' | het bord | de klas voorspelt met duim omhoog of omlaag; één kind tikt of draait op het bord, of de leerkracht doet het |
| Hoeken (15 min): 'Grote en kleine schaduw' | een gedeeld toestel in de ontdekhoek, in duo | de kinderen; de leerkracht zet het scherm klaar en loopt langs |
| Check (5 min) | het toestel in de hoek | het kind, met voorlezen |
| Terugblik (5 min) | geen | de leerkracht |

**Hoe een kleuter het scherm gebruikt.** Wat het prototype doet, geldt als goedgekeurd. Daarbovenop gelden de antwoorden van de eigenaar: geen eigen account onder de 2de graad, en bij de kleuters nooit een naam.

- **Niet typen.** Er staat geen enkel invoerveld op de schermen van de kleuter: alleen tikken, slepen en pijltjes.
- **Alles voorgelezen.** Voorlezen staat bij de kleuters standaard aan (zoals lk.html r. 1093). Wat vanzelf voorgelezen wordt: de opdracht als een oefening opent (`zeg`), elke terugkoppeling, de checkvraag met de keuzes, en op 'Wat ik al kan' elke rij met zijn woord. Een browser leest pas voor na een eerste tik van de gebruiker. Daarom leest het keuzescherm zichzelf niet voor: de eerste tik op een tegel opent de oefening, en die opdracht wordt dan wel voorgelezen. In de prikkelarme stand leest niets vanzelf voor, maar "Hoor het nog eens" werkt altijd.
- **Geen leestekst als opdracht.** De opdracht komt uit de stem en uit de kijkdoos. De stappen staan er wel (voor de leerkracht, zoals in het prototype), maar het kind heeft ze niet nodig. Elke oefening en elke checkvraag heeft een grote knop "Hoor het nog eens".
- **Grote tikdoelen.** Op de kleuterschermen zijn de tegels minstens 96 pixels hoog (zoals de muur in `AANMELDEN-BOUWPAKKETTEN.md`) en de knoppen minstens 64 pixels. In de kijkdoos heeft elk voorwerp van 'Wie maakt licht?' een ruimer, onzichtbaar tikgebied (een cilinder met straal 0,34, lk.html r. 507).
- **Het gedeelde toestel in de hoek.** Geen naam, geen opslag. 'Wat ik al kan' toont wat er sinds het openen gebeurde. Een knop "Opnieuw (ander kind)" (de tekst uit lk.html r. 911) staat op het keuzescherm, op 'Wat ik al kan' en na de check, sinds 10 december 2026 apart onderaan in een blok 'Voor de leerkracht'. Hij wist het geheugen van alle oefeningen, de check en 'Wat ik al kan'. Herladen wist ook alles.
- **Het bord.** De kring-kaart "Voor de leerkracht" staat niet op het bord (zoals `niet-bord` in het prototype), en er wordt niets bewaard. Er is geen klasvraag: die heeft het prototype bij de kleuters niet. PageDown en PageUp bladeren door de drie oefeningen.

### Einde 6de leerjaar: het lichtlabo

**Set en doelen** (ODS_3409, "te bereiken op populatieniveau", manifest LK6):

| Doel | Code | Kort | Bewijzen |
|---|---|---|---|
| 92833 | 3.5.4 | doorlaten, reflecteren, absorberen | 6-stoffen, 6-voorspel, 6c1, 6c2 |
| 92836 | 3.5.7 | onderzoekscyclus | 6-cyclus |
| 92849 | 3.6.4 | eerlijk en herhaalbaar | 6-plan, 6-herhaal, 6c3 |

**De twee oefeningen** (lk.html r. 722-848):

| Id | Titel | Hint | Wat het kind doet | Bewijs |
|---|---|---|---|---|
| `stoffen-in-de-lichtstraal` | Stoffen in de lichtstraal | Kies een stof in het paneel | Kies een van zes stoffen (glas, calqueerpapier, wit karton, zwart karton, aluminiumfolie, spiegel). Verdeel eerst 10 lichtbolletjes over reflecteren, doorlaten en absorberen, en druk op Meet: pas dan gaat de zaklamp aan en wijzen meter A (erachter) en meter B (opzij) iets aan. Sorteer daarna elke stof in een tabel ("Wat doet ze vooral?") en druk op Nakijken | `6-voorspel` één keer, zodra er vier stoffen voorspeld zijn: juist bij minstens 3 van de 4 goede voorspellingen (de eerste voorspelling per stof telt); `6-stoffen` bij elk Nakijken, met "verwart reflecteren met absorberen" of "sorteert een stof verkeerd" |
| `onderzoek-gordijn` | Onderzoek: welk gordijn houdt het meeste licht tegen? | Volg de stappen in het paneel | Vijf fasen: Verkennen (juf Lies en de vraag), Opzetten (wat verander je, wat hou je gelijk), Uitvoeren (elk gordijn twee keer meten), Concluderen, Presenteren (één zin aan de klas) | `6-plan` bij "Mijn plan nakijken" (fout met "verandert meer dan één ding", of juist); `6-herhaal` bij "Verder: concluderen" na alle metingen; `6-cyclus` bij de fase Presenteren |

**De check** (CHECKS[6]): 6c1 over glas, 6c2 over de stof die het meeste licht absorbeert, 6c3 over Lotte en de eerlijke proef. De keuzes zijn tekst, zonder prent.

**Het bord.** 'Stoffen in de lichtstraal' heeft een klasvraag: "Wat doet deze stof vooral met het licht?", met de keuzes Doorlaten, Reflecteren (terugkaatsen) en Absorberen (opslorpen). De keuzes zijn langer dan 8 tekens, dus de klas toont 1, 2 of 3. "Toon de uitkomst" en de spatie meten de stof die in de houder staat. 'Onderzoek: welk gordijn' heeft geen klasvraag.

**Hoe een kind van het 6de het scherm gebruikt.** Net als in het 4de leerjaar: de eigen Chromebook met eigen account, de link via Smartschool of een QR-code, apart of in duo, alles met het toetsenbord te doen. Er wordt niets getypt: de sortering gebeurt met keuzelijsten, het plan met knoppen en vinkjes. Voorlezen staat uit, maar kan aan. Het bewijs leeft in het geheugen en in de sessionStorage van het tabblad, zodat herladen tijdens de les niets kost. Na de check toont 'Wat ik al kan' per doel een vorm en een woord.

### Herstellingen uit LK-1 tot LK-10 die ook hier gelden

| Herstelling (LICHTKAMER-APP.md) | Op de nieuwe momenten |
|---|---|
| Geen voorbeeldklas, geen naamkeuze, geen opslag `lichtkamer.v1`, geen Google Fonts | Geen "Wie werkt?" en geen "Kies je naam". De meldingen van de kring-knop zeggen geen naam: "Genoteerd bij Wat ik al kan." en "Dat was al genoteerd." in plaats van "Bewaard bij …" |
| Het nakijken van de check staat in `kijkCheckNa` ("Het juiste antwoord is …", zonder dubbelpunt) | Dezelfde functie, dus dezelfde zinnen voor kc1-kc3 en 6c1-6c3 |
| Css voor Safari 14 (terugval voor `aspect-ratio`, `:focus-visible` niet in een lijst, geen verloop, de tokens `--stage`, `--on-stage`, `--focus-stage`) | Dezelfde regels in de nieuwe css; `src/lib/safari14.test.ts` bewaakt ze |
| `html[data-bord]` vergroot de lopende tekst en heft de breedtegrens op | Ook op de borden van kleuter en 6de |
| De klasvraag staat op het bord volledig in beeld en sluit vanzelf na 4,5 s, behalve in de prikkelarme stand; de focus gaat terug naar de knop | Hetzelfde onderdeel (`Klasvraag.tsx`), voor de klasvraag van de stoffen |
| Geen dode knoppen onder een lege kijkdoos (geen 3D of contextverlies) | Zelfde regel: de balk verdwijnt, en het paneel toont "Deze oefening heeft de kijkdoos nodig." met de check en 'Wat ik al kan' als uitweg |
| Een eigen melding voor het bord zonder 3D | Zelfde, met per moment het echte materiaal (kleuter: "Werk met een echte zaklamp, een spiegel en een knuffelbeer."; 6de: "Werk met echte stoffen, een zaklamp en een stuk gordijnstof.") |
| De kijkdoos blijft in beeld terwijl het kind in het paneel werkt | Zelfde opbouw (kijkdoos links of boven, paneel rechts of onder) |
| De check na het herladen (oefenronde als alle vragen al beantwoord zijn) | Ook voor het 6de. Voor de kleuterhoek niet van toepassing: daar wist herladen alles |
| 'Wat ik al kan': toont het, nog wankel, nog niet, nog geen bewijs (vraag 9 blijft open) | Sinds 10 december 2026 op de drie momenten kindwoorden ('ik kan het', 'ik ben er bijna', 'ik oefen nog', 'dat komt nog'), beslissing van de eigenaar |
| Vakwoorden in de meldingen ('WebGL', 'ICT-coördinator') voor later genoteerd | Blijft voor later, op alle drie de momenten tegelijk |

## Architectuur

### Hoe een moment door de code loopt

```
#/basis/oefen/lichtkamer/einde-kleuter
  └ basisRoute (basisRoutes.ts) ─ pakketBijMoment('lichtkamer', 'einde-kleuter') uit het register (pakketten.ts)
      → { s: 'oefen', pakket: 'lichtkamer', eind: 'K3', scherm? }
  └ BasisDeel ─ KaleWacht(titel van het pakket voor K3) ─ LichtkamerKindScherm({ pakket, eind, scherm })
      └ eind 'L4': <LichtkamerLes …/> (statisch, zoals nu)
        eind 'K3': lazy(LichtkamerLesKleuter)    eind 'L6': lazy(LichtkamerLes6de)
          └ lesmachine (les/kleuterLes.ts, les/checkMachine.ts) ─ SceneToestand ─ Kijkvak ─ openKijkdoos (gevel)
              └ import('./kijkdoos3d') ─ laadMotor('einde-kleuter') ─ import('three') + import('./poppenhuis') + import('three-spiegel')
```

- **Register** (`src/lib/basis/pakketten.ts`). `PAKKETTEN.lichtkamer` blijft het 4de, met dezelfde inhoud: bestaande code en tests die het gebruiken, veranderen niet. Er komt een lijst `PAKKET_LIJST: readonly Pakket[]` met kleuter, 4de en 6de (in die volgorde), en `PakketMoment` wordt `'einde-kleuter' | 'einde-4de' | 'einde-6de'`. `pakketBijMoment` zoekt in de lijst. Een nieuwe functie `pakketVoor(naam, eind): Pakket` geeft het pakket van een moment (voor de schermen). `Pakket` krijgt een veld `tegelSub` (de regel onder de titel van de tegel): voor het 4de precies de huidige tekst. `pakkettenVoorLeerjaar` filtert de lijst.

  | Moment | `titel` | `eind` | `leerjaren` | `tegelSub` |
  |---|---|---|---|---|
  | einde-kleuter | Lichtkamer: poppenhuis | K3 | K3 | wetenschap en techniek, licht en spiegels, 3de kleuterklas |
  | einde-4de | Lichtkamer: schaduwtheater | L4 | L3, L4 | wetenschap en techniek, licht en schaduw, 3de en 4de leerjaar |
  | einde-6de | Lichtkamer: lichtlabo | L6 | L5, L6 | wetenschap en techniek, licht en onderzoek, 5de en 6de leerjaar |

- **Beginschermen.** `PakketBeginScherm` wordt de unie van alle oefening-id's, met 'keuze', 'check' en 'kan'. `PAKKET_BEGINSCHERMEN` blijft de lijst van het 4de (de rondgang in `basisRoutes.test.ts` gebruikt hem). Er komt `BEGINSCHERMEN: Readonly<Record<PakketMoment, readonly PakketBeginScherm[]>>`, en `pakketBeginScherm(tekst, moment = 'einde-4de')`. Een `?scherm=` van een ander moment valt weg, zoals een onbekende waarde nu.
- **Adressen** (`src/lib/basis/basisRoutes.ts`). `basisRoute` hoeft niet te veranderen, behalve dat het moment meegaat naar `pakketBeginScherm`. `basisPad` bouwt het momentdeel met `EIND_SLUG[s.eind]` in plaats van `PAKKETTEN[s.pakket].moment` (voor het 4de geeft dat hetzelfde). `pakketLeerjaar` gebruikt de leerjaren van het pakket van dat moment.
- **Schermen** (`src/pages/basis/Lichtkamer*Scherm.tsx`). Elk scherm krijgt een prop `eind?: Eindmoment`, standaard `'L4'`: de bestaande tests roepen ze zonder `eind` aan en blijven werken. `BasisDeel.tsx` geeft `s.eind` mee en neemt de titel uit `pakketVoor(s.pakket, s.eind)`.
- **Paginatitel** (`src/lib/paginaTitel.ts`). Twee regels vóór de bestaande `/basis/oefen/lichtkamer`: `/basis/oefen/lichtkamer/einde-kleuter` geeft 'Lichtkamer: poppenhuis', `/basis/oefen/lichtkamer/einde-6de` geeft 'Lichtkamer: lichtlabo'. Dit bestand zit op het leerlingpad: meet het kritieke pad na de build (zie "Bundel").
- **Lespagina** (`LichtkamerPakketScherm.tsx`). De pagina leest haar teksten en bladen uit een nieuw, zuiver bestand `src/lib/basis/lichtkamerLespagina.ts` (naast `lichtkamerBronnen.ts`, dus niet in het chunk `lichtkamer`):

  ```ts
  export interface LespaginaInhoud {
    doelUitleg: string;                 // 4de: 'Drie minimumdoelen van wetenschap en techniek, einde 4de leerjaar. De tekst is …'
    spiekkaart: Spiekkaart;             // 4de: SPIEKKAART (dezelfde referentie)
    meetblad?: Meetblad;                // alleen het 4de: MEETBLAD
    observatieblad?: Observatieblad;    // alleen het 4de: OBSERVATIEBLAD
    noot: Partial<Record<LeerjaarBasis, { kop: string; tekst: string }>>;  // 4de: L3 en L4 zoals nu; 6de: L5 en L6; kleuter: leeg
    kinderenUitleg: string;             // de zin onder 'Voor de kinderen'
    presenterUitleg: string;            // 4de: zoals nu; kleuter: zonder 'spatie toont de uitkomst'
    geen3dUitleg: string;               // 4de: GEEN_3D_UITLEG zoals nu
  }
  export function lespaginaInhoud(eind: Eindmoment): LespaginaInhoud;
  ```

  Een test zegt dat `lespaginaInhoud('L4')` precies de huidige constanten en zinnen teruggeeft (`toBe` op de objecten, `toBe` op de tekst). Heeft een moment maar één leerjaar (kleuter), dan valt het deel "Stand per leerjaar" weg. Zonder meetblad of observatieblad valt dat deel weg. De lespagina van de kleuters zegt onder "Voor de kinderen": "Open deze link op het toestel in de hoek. De kinderen tikken alleen: er is niets te typen, en alles wordt voorgelezen. Tik na elk kind op Opnieuw (ander kind)."

### Les-onderdelen: wat hergebruikt wordt en wat nieuw is

| Onderdeel | Nu | Wat verandert |
|---|---|---|
| `LichtkamerLes.tsx` | de les van het 4de | **niets** |
| `LichtkamerLesKleuter.tsx`, `LichtkamerLes6de.tsx` | – | **nieuw**: keuze, oefening (kijkvak en paneel), check, 'Wat ik al kan', zelfde standen kind, bord en uitproberen, zelfde opbouw en css-klassen als het 4de waar het kan |
| `BronnenPaneel.tsx`, `SpiegelPaneel.tsx`, `GrootKleinPaneel.tsx`, `StoffenPaneel.tsx`, `GordijnPaneel.tsx` | – | **nieuw**, dun: elke tik is een actie van de lesmachine |
| `Kijkvak.tsx` | opent de kijkdoos | optionele prop `opTik?: (id: string) => void`, doorgegeven aan de gevel |
| `CheckPaneel.tsx` | check van het 4de | optionele prop `machine?: CheckMachine` (standaard die van het 4de) en `hoorNogEens?: () => void` (de grote knop bij de kleuters) |
| `CheckPrent.tsx` | prenten bij 4c1 en 4c3 | prenten bij kc1, kc2 en kc3 erbij (svg letterlijk uit lk.html r. 857-868) |
| `WatIkKan.tsx` | moment vast op 4de | optionele prop `moment` (standaard 'einde-4de'); `spreek?: (tekst) => void` voor de kleuters |
| `Klasvraag.tsx` | dialoog en knop | **niets** (de klasvraag van de stoffen heeft dezelfde vorm `Klasvraag`) |
| `useVoorlezen.ts` | begint uit | derde parameter `beginAan = false`; de kleuterles geeft `true` |
| `useKindBewijs.ts` | één sleutel | parameter `moment = 'einde-4de'`: het 4de houdt `wf.basis.lichtkamer.les.v1`; het 6de krijgt `wf.basis.lichtkamer.les.v1.einde-6de`; voor `'einde-kleuter'` geeft het een geheugenontvanger zonder spiegel naar de opslag, en een functie `opnieuw()` die een nieuwe, lege ontvanger maakt |
| css | `basis-lichtkamer.css`, `basis-lichtkamer-schermen.css` | **nieuw** `src/styles/basis-lichtkamer-momenten.css` (grote tegels en knoppen van de kleuters, de meters en de verdeling van het 6de, de onderzoekscyclus), geladen door de twee nieuwe les-onderdelen |

De knoppen bovenaan (Voorlezen, Hoor het nog eens, Prikkelarm) komen in de nieuwe onderdelen terug zoals in `LichtkamerLes.tsx`. Dat is een kleine herhaling: het bewust niet in een gedeeld onderdeel steken, houdt het 4de onaangeroerd (zie "Zelf beslist").

### De lesmachine (zuiver, `src/lib/basis/lichtkamer/les/`)

Zelfde stijl als het 4de: per oefening een toestand, een reducer, een functie naar `SceneToestand`, de terugkoppeling (titel en uitleg, letterlijk uit het prototype) en de bewijzen als `BewijsMelding`. Geen klok, geen DOM. Een timer, zoals de verhuis van de beer na 2,4 s, is van de component. De machine geeft alleen de duur (`VERHUIS_NA_MS = 2400`, en `null` in de prikkelarme stand).

| Bestand | Wat |
|---|---|
| `les/kleuterLes.ts` (nieuw) | `bronnenReducer` (actie `tik` met een voorwerp-id), `spiegelReducer` (`draai` ±15, `verhuis`, `kring`), `grootKleinReducer` (`stap` dichter of verder, `zet` lampZ na slepen), met elk `…Scene`, `…Terugkoppeling` en `…Bewijzen`. `k-bronnen` wordt één keer vastgelegd (bij de afronding) en verandert daarna niet meer, zoals `bewijs(…, true)` in het prototype |
| `les/zesdeLes.ts` (nieuw) | `stoffenReducer` (`kies`, `meer`, `minder`, `meet`, `toon`, `sorteer`, `nakijken`), `gordijnReducer` (de vijf fasen, `verander`, `gelijk`, `nakijkenPlan`, `meet` per gordijn, `verder`, `kiesConclusie`), met `…Scene`, terugkoppeling en bewijzen; `klasvraagStoffen(stof): Klasvraag`. `6-voorspel` wordt één keer vastgelegd, zodra er vier stoffen voorspeld zijn (lk.html r. 784: eerste telt) |
| `les/tekstenMomenten.ts` (nieuw) | `oefeningTekstKleuter(id, voorwerp)` en `oefeningTekst6(id)`: titel, hint, stappen en `zeg`, letterlijk |
| `les/checkMachine.ts` (nieuw) | `maakCheckMachine(vragen: readonly CheckVraag[]): CheckMachine` met `aantal`, `begin`, `beginUitStand`, `reducer`, `huidigeVraag`, `isKlaar`, `uitkomstBij`, `eersteAntwoordBij`, `bewijzen`; en `spreekCheck(vraag, metKeuzes)` (lk.html r. 905) |
| `les/checkLes.ts` | de bestaande exports worden dunne doorgeefluiken naar `maakCheckMachine(CHECKS_4)`, met dezelfde namen en hetzelfde gedrag (`checkLes.test.ts` blijft ongewijzigd groen) |
| `les/presenter.ts` | `PresenterContext.oefening` wordt `string \| null`; een optioneel veld `kanTonen?: boolean` beslist over de spatie als het er staat (anders de huidige regel voor 'waar-valt-de-schaduw'); `naastOefening(huidig, richting, volgorde = OEFENING_VOLGORDE)` |
| `les/watIkKan.ts` | de zin in kindertaal komt per moment: voor het 4de uit `SPIEKKAART` (zoals nu), voor kleuter en 6de uit `DOELKAART_K` en `DOELKAART_6` (LM-1) |
| `les/bewijsOntvanger.ts` | **niets**: `eersteTeltVoor(moment)` en `leesStand(tekst, moment)` kennen het moment al |

### De zuivere lichtlogica (`src/lib/basis/lichtkamer/kleuter.ts` en `zesde.ts`)

Deze bestanden staan op het hoogste niveau van de map, zoals `schaduw.ts`. Ze komen dus in het chunk `lichtkamer`, dat de kijkdoos en de les allebei gebruiken. `zuiver.test.ts` bewaakt ze vanzelf. Ze bevatten wat de kijkdoos en de lesmachine allebei nodig hebben: gegevens, meetkunde, beschrijvingen voor wie het beeld niet ziet, de doelkaarten en de types van de nieuwe scènes.

```ts
// kleuter.ts
export const DOELKAART_K: readonly { id: '92730' | '92729' | '92734' | '92735'; code: string; kind: string; zie: string }[]; // letterlijk lk.html r. 308-311
export type BronId = 'lamp' | 'kaars' | 'zaklamp';
export type KleuterVoorwerpId = BronId | 'spiegel' | 'bal';
export const KLEUTER_VOORWERPEN: readonly { id: KleuterVoorwerpId; naam: string; bron: boolean; x: number }[]; // 'de lamp' … x −2,0 … 2,0
export function beschrijfBronnen(aantal: number): string;          // 'Er branden 2 van de 3 lichtbronnen.'
export const BRONNEN_BEGIN: string;                                 // 'Het is donker. Op de tafel staan …'

export const SPIEGEL: { lamp: P3; spiegel: P3; beren: readonly [P2, P2]; kast: Doos2; vloer: Grenzen; maxLengte: 3.2; stap: 15; maxHoek: 75; beginHoek: 30 };
export function volgendeHoek(hoek: number, d: 15 | -15): number | null;   // slaat 0 over; buiten ±75 → null
export function spiegelStraal(hoek: number, ronde: 0 | 1): { richting: P2; raak: boolean; eind: P2 };
export function beschrijfSpiegel(hoek: number, ronde: 0 | 1): string;     // 'De spiegel staat op 45 graden. Het licht valt op de beer.' …

export const GROOT_KLEIN: { beginZ: 3.4; stap: 0.35; zmin: 1.63; zmax: 4.2; grootBoven: 19; kleinOnder: 12.2 };
export function grootKleinStap(z: number, richting: 'dichter' | 'verder'): number;  // klem(z ∓ 0,35)

// de types van de nieuwe scènes (LM-2 voegt ze toe aan de unie SceneToestand)
export type BronnenScene = { scene: 'bronnen'; aan: Readonly<Record<BronId, boolean>> };
export type SpiegelScene = { scene: 'spiegel'; hoek: number; ronde: 0 | 1 };
export type GrootKleinScene = { scene: 'groot-klein'; lampZ: number };
```

```ts
// zesde.ts
export const DOELKAART_6: readonly { id: '92833' | '92836' | '92849'; code: string; kind: string; zie: string }[];
export type StofId = 'glas' | 'calque' | 'wit' | 'zwart' | 'alu' | 'spiegel';
export const STOFFEN: readonly { id: StofId; naam: string; T: number; R: number; wijd: boolean; kleur: number; opac: number; metaal?: true }[];
export const GEDRAG: Readonly<Record<'doorlaten' | 'terugkaatsen' | 'opslorpen', string>>;
export const JUIST6: Readonly<Record<StofId, 'doorlaten' | 'terugkaatsen' | 'opslorpen'>>;
export type Verdeling = { terug: number; door: number; blijft: number };
export function bolletjes(s: { T: number; R: number }): Verdeling;
export function niveau(v: number): 'veel' | 'wat' | 'een beetje' | 'bijna geen';
export function grootste(v: Verdeling): keyof Verdeling;   // zelfde volgorde bij gelijke waarden als sort() in V8: terug, door, blijft
export function beschrijfStof(stof: StofId, gemeten: boolean): string;
export type GordijnId = 'vitrage' | 'katoen' | 'verduister';
export const GORDIJNEN: Readonly<Record<GordijnId, { naam: string; T: number; kleur: number; op: number }>>;
export function gordijnMeting(g: GordijnId, afstandCm = 30, lamp: 'sterk' | 'zwak' = 'sterk'): number; // round(100·T·sterkte·(30/afstand)²)
export function beschrijfGordijn(g: GordijnId, afstandCm = 30, lamp: 'sterk' | 'zwak' = 'sterk'): string;
export type StoffenScene = { scene: 'stoffen'; stof: StofId; gemeten: boolean };
export type GordijnScene = { scene: 'gordijn'; gordijn: GordijnId };
```

`checks.ts` krijgt `CHECKS_K` en `CHECKS_6` (letterlijk, met de foutpatronen van het manifest), en `CheckVraag['id']` wordt de unie van de negen id's. `CHECKS_4` en `kijkCheckNa` veranderen niet.

**Hoe een test met het prototype vergelijkt** (zoals LK-1 dat deed in `schaduw.test.ts`, `rondes.test.ts`, `onderzoek.test.ts` en `lesmateriaal.test.ts`):

1. **Letterlijk.** De test leest `tools/prototypes/lichtkamer/lichtkamer.html` als tekst en zoekt elke gegevensregel en elke zin terug: de doelkaarten (`kind:'…'`, `zie:'…'`), de stoffen (`{id:'glas', naam:'glas', T:.9, R:.1`), de gordijnen, de checkvragen, de hints, de stappen, de `zeg` en de terugkoppeling. Waar de app bewust afwijkt (geen naam in een melding), staat de afwijking in de test met een verwijzing naar dit document.
2. **Getal voor getal.** Kleine functies van het prototype (`bolletjes`, `niveau`, de formule van `st.meet` in het gordijnonderzoek) haalt de test met een reguliere uitdrukking uit lk.html. Hij voert ze uit in `node:vm` (`runInNewContext`) en vergelijkt ze met de app over alle invoer: elke stof; `niveau` op 0 tot 1 in stappen van 0,01; elk gordijn bij 10 tot 30 cm en beide sterktes; `grootste` over alle verdelingen van 10 bolletjes (66 stuks).
3. **Vastgezette waarden uit het prototype.** De straal van de beer hangt in het prototype ook af van een raycast op het decor. Een nieuw hulpscript `tools/prototypes/lichtkamer/vergelijk-momenten.mjs` maakt de proefpagina in een tijdelijke map (`maak-proef.mjs --uit`), opent ze met Playwright zonder internet, en leest per ronde en per hoek (2 × 10 standen) de beschrijving in `#sceneDesc` af ("Het licht valt op de beer" of de richting). Het schrijft de tabel als JSON naar de standaarduitvoer. De test zet die tabel vast (zoals `rondes.test.ts` doet) en eist dat `spiegelStraal` en `beschrijfSpiegel` er voor alle 20 standen mee overeenkomen. De kast staat als doos in `SPIEGEL.kast`, zodat de zuivere functie de blokkade kent. Voor 'Grote en kleine schaduw' rekent de test de reeks lampstanden vanaf 3,4 na, met `schaduwHoogteCm` uit `schaduw.ts` (die is al gelijk aan het prototype), en eist dat de grote schaduw en daarna de kleine voor elk voorwerp bereikbaar zijn ("5 à 6 tikken", lk.html r. 593).

### De kijkdoos: nieuwe scènes

**`SceneToestand`** (`src/lib/basis/lichtkamer/kijkdoos/toestand.ts`) wordt de unie van de drie bestaande scènes en de vijf nieuwe uit LM-1:

```ts
export type SceneToestand =
  | { scene: 'voorspel'; ronde: number; getoond: boolean }       // bestaand
  | { scene: 'kaartjes'; stand: KaartjesStand }                  // bestaand
  | { scene: 'onderzoek'; afstandCm: number }                    // bestaand
  | BronnenScene      // { scene: 'bronnen'; aan: { lamp; kaars; zaklamp } }
  | SpiegelScene      // { scene: 'spiegel'; hoek: ±15 … ±75; ronde: 0 | 1 }
  | GrootKleinScene   // { scene: 'groot-klein'; lampZ: 1,63 … 4,2 }
  | StoffenScene      // { scene: 'stoffen'; stof: StofId; gemeten: boolean }
  | GordijnScene;     // { scene: 'gordijn'; gordijn: GordijnId }
```

Wat bij de nieuwe scènes hoort, staat in een nieuw bestand `kijkdoos/toestandMomenten.ts`: `normaliseerMoment`, `zelfdeMoment`, `labelMoment` en `momentVanScene(scene): LichtkamerMomentNaam`. `normaliseer`, `zelfdeToestand` en `kijkdoosLabel` in `toestand.ts` sturen de nieuwe scènes daarheen; voor de drie bestaande scènes verandert er geen regel. `SCENES` krijgt de vijf nieuwe namen. De normalisatie:

| Scène | Ongeldig wordt |
|---|---|
| bronnen | elk veld dat geen `true` is, wordt `false` |
| spiegel | een hoek buiten {±15, ±30, …, ±75} wordt 30; een ronde anders dan 1 wordt 0 |
| groot-klein | lampZ wordt geklemd op [1,63; 4,2]; geen eindig getal wordt 3,4 |
| stoffen | een onbekende stof wordt `glas`; `gemeten` alleen als het `true` is |
| gordijn | een onbekend gordijn wordt `vitrage` |

De labels zijn letterlijk de `canvasLabel` van het prototype (lk.html r. 494, 524, 589, 738, 800).

**De motor** (`src/components/basis/kijkdoos/kijkdoos3d.ts`). Wat erbij komt:

- `laadMotor(moment)` laadt naast three ook het decor van het moment: `import('./poppenhuis')` of `import('./labo')`, en voor die twee `import('three/examples/jsm/objects/Reflector.js')`. Voor het 4de laadt het niets extra. De gevel (`index.ts`) kiest het moment met `momentVanScene(opties.toestand.scene)`: er komt geen nieuwe optie bij.
- `bouw()` stuurt de vijf nieuwe scènes naar `decor.bouw(ctx, toestand)`. Daarbij is `ctx` een `SceneContext` met de bouwstenen die de motor nu intern gebruikt: `T`, `w`, `root`, `hemi`, `metBak`, `voegToe`, `wisVluchtig`, `cilinder`, `pijl`, `label`, `straalMat`, `zetZicht`, `view`, `camUpdate`, `vraagBeeld`, `instellingen`, `decorInstellingen`, `voorwerp`, `stralen` en `prikkelarm`. Het geeft een `Opstelling` terug. De types `SceneContext` en `Opstelling` staan in een nieuw bestand met alleen types: `kijkdoos/sceneContext.ts`.
- **Tikken.** Een `pointerdown` gevolgd door een `pointerup` binnen 6 pixels en 400 ms is een tik. De motor kijkt met de raycaster of een voorwerp met `userData.pick` geraakt is, en meldt dan `terug.tik?.(id)` (nieuw, optioneel in `MotorTerug`). De gevel geeft dat door als `opTik?.(id)` (nieuw, optioneel in `KijkdoosOpties`). Het 4de heeft geen `pick`-voorwerpen, dus daar verandert niets.
- **Pijltjes.** De motor doet niets met pijltjes in de nieuwe scènes. De toets borrelt van het canvas op naar het vak, en het les-onderdeel vangt ze daar op (`onKeyDown` op `.b-lk-doos`): links en rechts draaien de spiegel, omhoog en omlaag verzetten de zaklamp in 'Grote en kleine schaduw'. Zo beslist alleen de lesmachine of een draai mag (niet tijdens de verhuis, niet na de tweede treffer), en lopen kijkdoos en lesmachine nooit uit elkaar.
- **Slepen.** In 'Grote en kleine schaduw' sleept het kind de zaklamp langs z (de bestaande `sleepZ`), wat een wijziging `{ scene: 'groot-klein', lampZ }` meldt. De lesmachine neemt die altijd aan, zoals in het prototype.
- **Opruimen.** De `Reflector`, de `CubeCamera` met haar render target, de schaduwkaarten van de puntlichten en elke canvastextuur gaan in de bak van de scène of de wereld. De textuurcache van het poppenhuis en het labo hoort bij de wereld van één motor, nooit globaal zoals in het prototype (`TX` in lk-kleuter.js r. 31).

**Het decor** (`src/components/basis/kijkdoos/poppenhuis.ts` en `labo.ts`): de overzetting van `lk-kleuter.js` en `lk-labo.js` op three r162. Ze volgen dezelfde regels als `wereld.ts`:

- three komt nooit statisch binnen, alleen als `T` uit de context;
- `colorSpace` in plaats van `encoding`, met `ColorManagement` uit;
- elke lichtsterkte × π (`LICHT`);
- `RGBAFormat` in plaats van het verdwenen `RGBFormat`;
- de spiegelshader met de kleurfuncties van r162: `sRGBToLinear` bestaat niet meer, en de kernbouwer zet dat om en vergelijkt het beeld met het prototype.

Een let op: de puntlichten van het poppenhuis hebben een `decay` van 1,2 tot 1,6 en een `distance` (lampje, kaars, het licht op de beer, het eindlicht). r128 rekende die zonder `useLegacyLights` anders dan r162. Ze moeten opnieuw afgesteld worden, met een schermafbeelding naast het prototype als maat.

Elk decor exporteert:

```ts
export function bouw(ctx: SceneContext, t: BronnenScene | SpiegelScene | GrootKleinScene): Opstelling;   // poppenhuis.ts
export function bouw(ctx: SceneContext, t: StoffenScene | GordijnScene): Opstelling;                     // labo.ts
```

De camera per scène en de sterkte van het hemellicht nemen ze over uit de `bouw()` van het prototype (lk.html r. 497, 527, 594, 741, 803). Lukt een decor niet, dan komt de terugval van het prototype in de plaats: een eenvoudige vloer en een scherm (lk.html r. 440).

**De bordstand.** Die is gelijk aan het 4de: 'hoog' op het bord, met gloed. Bewegende stofjes in de bundel zijn er alleen op het bord, nooit in de prikkelarme stand. De prikkelarme stand verbergt de `versiering` van het decor.

**'Wat ik al kan'.** `watIkKan(stand, moment)` bestond al met het moment als parameter; alleen de zin in kindertaal komt nu per moment (zie de lesmachine).

### Wat in de bestaande tests verandert

Drie bestaande beweringen zeggen uitdrukkelijk dat er maar één moment is. Ze draaien bewust om, in LM-7:

| Bestand | Nu | Wordt |
|---|---|---|
| `src/lib/basis/pakketten.test.ts` r. 51 | `pakketBijMoment('lichtkamer', 'einde-6de')` is undefined | geeft het pakket 'Lichtkamer: lichtlabo'; een moment dat niet bestaat ('einde-2de') blijft undefined |
| `src/lib/basis/basisRoutes.test.ts` r. 210 | `pakket/lichtkamer/einde-6de` en `…/einde-kleuter` zijn onbekend | ze zijn bekend; `pakket/lichtkamer/einde-2de` blijft onbekend |
| `src/pages/basis/lichtkamerSchermen.test.ts` r. 215 | `/basis/oefen/lichtkamer/einde-6de` toont 'onbekend' | `/basis/oefen/lichtkamer/einde-2de` toont 'onbekend' |

Al de rest blijft ongewijzigd groen. Een agent die een andere bestaande test moet aanpassen, stopt en meldt dat aan de hoofdsessie.

## Bundel en toestellen

- **three blijft in zijn eigen chunk.** Het chunk `three` verandert niet: dezelfde inhoud en dus dezelfde bestandsnaam na de uitrol. De Chromebooks die de les van het 4de al in hun cache hebben, halen three niet opnieuw op. De `Reflector` (±3 kB) komt in een nieuw chunk `three-spiegel`. `threeChunkFor` (`src/lib/swBuild.ts`) zet `examples/jsm/objects/Reflector.js` daarin. `checkThreeChunks` laat `three-spiegel` toe zoals `three-gloed`: het importeert alleen `three` en zit niet op het kritieke pad. `NEVER_PRECACHE` dekt het al (het patroon `three[-.]`).
- **De decors in eigen luie chunks.** `poppenhuis` en `labo` worden alleen geladen door `kijkdoos3d` met `import()`. Ze importeren statisch alleen de hoofdbundel, `vendor` en `lichtkamer`. `checkKijkdoosChunks` krijgt ze in `MAG`, en `BUDGETS` in `vite.config.ts` krijgt per chunk een regel, ±5 % boven de meting (een eerste schatting: poppenhuis ±45 kB, labo ±28 kB, geminificeerd). `lichtkamerChunkFor` zet ook `lesmateriaal*.ts` (de nieuwe spiekkaarten) in het chunk `lesmateriaal`, niet in `lichtkamer`.
- **De lesonderdelen in eigen luie chunks.** Het bord- en het kindscherm laden `LichtkamerLesKleuter` en `LichtkamerLes6de` met `lazy()`. Het scherm van het 4de laadt dus geen kleutercode, en het BasisDeel-chunk blijft onder 80 kB.
- **Het leerlingpad.** Daar komen alleen de twee regels van `paginaTitel.ts` bij (een paar tientallen bytes). LM-7 meet het kritieke pad na de build. Valt het boven het budget, dan maakt de bouwer de twee regels korter (één reguliere uitdrukking) en verhoogt hij het budget niet.
- **Geen voorcache.** De nieuwe chunks van de kijkdoos en three gaan nooit in de voorcache, zoals nu.

**Wat de nieuwe scènes aan tekenwerk vragen** (geteld in lk-kleuter.js en lk-labo.js):

| Scène | Extra tekenwerk per beeld (stand 'midden', zoals het prototype) |
|---|---|
| Wie maakt licht? | De puntschaduw van het lampje is een kubus van 6 × 512² (lk-kleuter.js r. 768). Daarbij komt de spotschaduw van de kleine zaklamp (1024², r. 828) en een `Reflector` voor de staande spiegel: de hele scène nog eens getekend op 256² (r. 896). Een `CubeCamera` voor de bal en de spiegel tekent 6 × 128², maar alleen als het licht verandert (r. 247). Het is de zwaarste scène |
| Breng licht bij de beer | Een `Reflector` voor de draaispiegel, puntlichten zonder schaduw, stralen als cilinders |
| Grote en kleine schaduw | Zoals het schaduwtheater: de zaklamp met een schaduwkaart van 2048², plus de kamer |
| Stoffen in de lichtstraal | Twee extra spots zonder schaduw, twee bundels, een `Reflector` voor de stof 'spiegel' (512², lk-labo.js r. 421) |
| Onderzoek gordijn | Een extra spot zonder schaduw: licht |

- **Texturen.** Alle texturen zijn canvassen van hoogstens 512 px, in een cache per wereld: het poppenhuis ±20, het labo ±12. Met mipmaps is dat tot ±1,4 MB grafisch geheugen per textuur van 512².
- **Materialen.** Overal `MeshStandardMaterial` met de omgevingskaart (PMREM). Op WebGL 1 is PMREM nog niet op een echte iPad gemeten; dat stond al open bij LK-5.

**Decorstanden.** Een nieuw zuiver bestand `kijkdoos/decorStanden.ts` legt per stand vast wat het decor tekent. `standen.ts` blijft ongewijzigd, want `standen.test.ts` legt die instellingen vast.

| Instelling | hoog | midden | laag |
|---|---|---|---|
| Spiegels | `Reflector` 256² | `Reflector` 256² | glanzend materiaal met de omgevingskaart (de terugval van het prototype als er geen `Reflector` is) |
| `CubeCamera` voor bal en spiegel | aan | aan | uit (vaste omgevingskaart) |
| Puntschaduw van het lampje | 512² | 512² | uit |
| Spotschaduw van de kleine zaklamp | 1024² | 1024² | 512² |
| Grootste canvastextuur | 512 px | 512 px | 256 px |

- **'auto' werkt zoals in het 4de.** Een toestel zonder grafische kaart of met trage proefbeelden zakt naar 'laag'.
- **Meten.** `?meet` op het kindscherm van kleuter of 6de toont de frametijden. Daarmee test de eigenaar de nieuwe scènes op een Chromebook, met dezelfde drempels: een p95 van hoogstens 50 ms en een eerste beeld binnen 5 s.
- **Opruimen bij sluiten.** Eén motor per scherm; `vernietig()` maakt alle bakken leeg. Daarna mag er geen render target, geen schaduwkaart, geen textuur en geen luisteraar meer overblijven. LM-2 en LM-3 bewijzen dat met twintig keer openen en sluiten per scène, waarna `renderer.info.memory` op het beginpunt staat. LM-8 doet het in de rooktest nog eens.

## Bouwplan

Schrijven en controleren doen altijd twee verschillende agents. Agents committen niet; de hoofdsessie integreert en commit. Een pakket is pas klaar als `npm run lint` (0 fouten, geen nieuwe waarschuwingen), `npm run typecheck` en `npx vitest run` groen zijn, plus wat bij "klaar als" staat. Geen enkel pakket wijzigt `LichtkamerLes.tsx`, `tests/basis/lichtkamer.mjs`, het prototype in `tools/prototypes/lichtkamer/` (behalve het nieuwe hulpscript en de proefharnas van LM-2), `CLAUDE.md` of de manifesten.

| Nr | Pakket | Agent | Omvang | Hangt af van | Bestanden (nieuw of gewijzigd) | Klaar als |
|---|---|---|---|---|---|---|
| LM-1 | Zuivere lichtlogica van kleuter en 6de, de checkvragen, de doelkaarten, de types van de nieuwe scènes, de vergelijking met het prototype | bouwer | middel | – | nieuw: `src/lib/basis/lichtkamer/kleuter.ts`, `zesde.ts`, `kleuter.test.ts`, `zesde.test.ts`, `checksMomenten.test.ts`, `tools/prototypes/lichtkamer/vergelijk-momenten.mjs`; gewijzigd: `src/lib/basis/lichtkamer/checks.ts` (CHECKS_K, CHECKS_6, de unie van id's), `src/lib/basis/lichtkamer/index.ts` | `npx vitest run src/lib/basis/lichtkamer` is groen, met de letterlijke vergelijking, de vergelijking in `node:vm` en de vastgezette spiegeltabel (20 standen); `node tools/prototypes/lichtkamer/vergelijk-momenten.mjs` geeft met `PW_CHROMIUM=/opt/pw-browsers/chromium` dezelfde tabel als de test (exit 0); `zuiver.test.ts` groen |
| LM-2 | Kijkdoos: nieuwe scènes in `SceneToestand`, motoruitbreiding (decor laden, tikken, `SceneContext`), het poppenhuis, de decorstanden, de chunks `poppenhuis`, `labo` (nog een stub met de terugval van het prototype) en `three-spiegel`, budget | kernbouwer | groot | LM-1 | nieuw: `src/lib/basis/lichtkamer/kijkdoos/toestandMomenten.ts`, `decorStanden.ts` en hun tests, `src/components/basis/kijkdoos/sceneContext.ts`, `poppenhuis.ts`, `labo.ts` (stub), `tools/prototypes/lichtkamer/kijkdoos-proef.html` en `kijkdoos-foto.mjs` (ontwikkelharnas, geen entry van de build); gewijzigd: `kijkdoos/toestand.ts`, `kijkdoos/motor.ts`, `src/components/basis/kijkdoos/index.ts`, `kijkdoos3d.ts`, `kijkdoosZonderThree.test.ts`, `src/lib/swBuild.ts`, `src/lib/swBuild.test.ts`, `vite.config.ts` | `npm run build` groen (budget, `checkThreeChunks`, `checkKijkdoosChunks`); de bestandsnaam van `dist/assets/three-*.js` is dezelfde als vóór LM-2 (noteer ze vooraf); met de Vite-ontwikkelserver geeft `PW_CHROMIUM=/opt/pw-browsers/chromium node tools/prototypes/lichtkamer/kijkdoos-foto.mjs --moment kleuter --uit <scratch>` per scène en per stand een schermafbeelding naast die van de proefpagina, zonder consolefout, en na twintig keer openen en sluiten staat `renderer.info.memory` op het beginpunt; `tests/basis/lichtkamer.mjs` (4de) blijft groen |
| LM-3 | Kijkdoos: het lichtlabo (stoffen, meters, gordijnstaal, de `Reflector` voor de spiegelstof) | kernbouwer | middel | LM-2 | gewijzigd: alleen `src/components/basis/kijkdoos/labo.ts`; eventueel nieuw: `src/components/basis/kijkdoos/labo.test.ts` | `npm run build` groen en het budget van `labo` bijgesteld door de hoofdsessie bij de integratie (de agent noteert de meting); `kijkdoos-foto.mjs --moment 6de` zoals in LM-2, zonder consolefout en zonder lek |
| LM-4 | Lesmachine van kleuter en 6de, de algemene check, presenter en 'Wat ik al kan' per moment | bouwer | groot | LM-1 | nieuw: `src/lib/basis/lichtkamer/les/kleuterLes.ts`, `zesdeLes.ts`, `checkMachine.ts`, `tekstenMomenten.ts` en hun tests; gewijzigd: `les/checkLes.ts` (doorgeefluiken), `les/presenter.ts`, `les/watIkKan.ts`, `les/index.ts` | `npx vitest run src/lib/basis/lichtkamer/les` groen, met de bestaande tests **ongewijzigd** (`checkLes.test.ts`, `presenter.test.ts`, `watIkKan.test.ts`); elke terugkoppeling en elke `zeg` letterlijk teruggevonden in lk.html; voor elk moment geeft `controleerMoment` uit het manifest een lege lijst, en elke bewijs-id die de machine meldt, staat in het manifest van dat moment |
| LM-5 | Spiekkaarten van kleuter en 6de (lesverloop, materiaal, antwoorden, foutpatronen met wat je zegt en doet, plan B, de leerplandoelen van het GO! ter info) | inhoudschrijver, daarna nakijker | middel | LM-1 | nieuw: `src/lib/basis/lichtkamer/lesmateriaalKleuter.ts`, `lesmateriaal6de.ts`, `lesmateriaalMomenten.test.ts`; gewijzigd: `lesmateriaal.ts` (alleen types verruimen: `Fase.oefeningen` en `Antwoord.waar` naar de unie van alle oefening-id's) | `npx vitest run src/lib/basis/lichtkamer` groen: elk id staat in het manifest van het moment, de doelen verwijzen naar `DOELKAART_K` en `DOELKAART_6`, elk leerplandoel van het GO! is officieel aan zijn minimumdoel gekoppeld (zoals in `lesmateriaal.test.ts`), hoogstens 500 woorden per kant, geen emoji; de nakijker heeft geen open bevindingen (twijfel naar de rechter) |
| LM-6 | Les-onderdelen van kleuter en 6de: keuze, panelen, check, 'Wat ik al kan', hoekstand met 'Opnieuw (ander kind)', voorlezen standaard aan bij de kleuters, de bordstand met klasvraag (stoffen) en de presentertoetsen | bouwer | groot | LM-2, LM-4 | nieuw: `src/components/basis/lichtkamer/LichtkamerLesKleuter.tsx`, `LichtkamerLes6de.tsx`, `BronnenPaneel.tsx`, `SpiegelPaneel.tsx`, `GrootKleinPaneel.tsx`, `StoffenPaneel.tsx`, `GordijnPaneel.tsx`, `LichtkamerMomenten.test.ts`, `src/styles/basis-lichtkamer-momenten.css`; gewijzigd: `Kijkvak.tsx`, `CheckPaneel.tsx`, `CheckPrent.tsx`, `WatIkKan.tsx`, `useVoorlezen.ts`, `useKindBewijs.ts` | vitest groen, met `LichtkamerLes.test.ts` **ongewijzigd** groen; de statische opmaak toont per stand geen naam en geen invoerveld bij de kleuters, de knoppen van de kleuters hebben de klasse van 64 px; `localStorage` en `sessionStorage` worden in de kleuterhoek nooit aangeraakt (een test met een nagebootste opslag); `src/lib/safari14.test.ts` en `src/lib/color.test.ts` groen |
| LM-7 | Register, adressen, schermen, lespagina, tegels, 'Klaar om te geven', paginatitel; de drie bewust omgedraaide testbeweringen; `tests/safari14.mjs` opent ook de twee nieuwe lespagina's en kindschermen | bouwer | middel | LM-5, LM-6 | nieuw: `src/lib/basis/lichtkamerLespagina.ts` en test; gewijzigd: `src/lib/basis/pakketten.ts`, `basisRoutes.ts`, `src/lib/paginaTitel.ts`, hun tests, `src/pages/basis/BasisDeel.tsx`, `LichtkamerPakketScherm.tsx`, `LichtkamerBordScherm.tsx`, `LichtkamerKindScherm.tsx`, `lichtkamerSchermen.test.ts`, `src/components/basis/PakketTegel.tsx`, `src/pages/basis/StartScherm.tsx`, `tests/safari14.mjs` | de volledige poort van `CLAUDE.md` is groen, met `tests/basis/lichtkamer.mjs` (4de) **ongewijzigd** groen; de rondgang `basisRoute(basisPad(x)) = x` voor alle drie de momenten en hun beginschermen; het kritieke leerlingpad binnen het budget |
| LM-8 | Rooktest van kleuter en 6de, geschreven door een andere bouwer dan LM-6 en LM-7 | bouwer | middel | LM-3, LM-7 | nieuw: `tests/basis/lichtkamer-momenten.mjs` | `PW_CHROMIUM=/opt/pw-browsers/chromium node tests/basis/lichtkamer-momenten.mjs` groen: de weg van de leerkracht (tegel, lespagina, spiekkaart afdrukbaar, kindlink); een volledige les in de kleuterhoek met alleen tikken (geen enkel invoerveld) en daarna 'Opnieuw (ander kind)' dat alles wist; een volledige les van het 6de met alleen het toetsenbord; het bord (klasvraag van de stoffen, PageDown en PageUp, spatie); `localStorage` byte-gelijk; in de kleuterhoek blijft `sessionStorage` leeg; een toestel zonder WebGL; twintig keer openen en sluiten zonder lek; three en de decors laden alleen op deze schermen; 390 pixels breed zonder horizontaal scrollen; één `main` en één `h1` |
| LM-9 | Review per invalshoek (toegankelijkheid en kleuters, 3D en opruimen, bundel, letterlijkheid tegenover het prototype), rechter, integratie, uitrol; een regel in de kwaliteitspoort van `CLAUDE.md`, een regel in `docs/BASISONDERWIJS.md`, deze Stand van zaken bijwerken; schermafbeeldingen klaarzetten voor de eigenaar | hoofdsessie | middel | LM-8 | – | de volledige poort is groen; de drie momenten staan live |

### Wat samen kan en wat na elkaar moet

| Golf | Pakketten | Waarom zo |
|---|---|---|
| 1 | **LM-1** | Alles hangt af van de zuivere logica en de types van de scènes |
| 2 | **LM-2, LM-4 en LM-5 tegelijk** | Ze delen geen bestand: LM-2 werkt in `kijkdoos/`, `src/components/basis/kijkdoos/`, `swBuild.ts` en `vite.config.ts`; LM-4 in `les/`; LM-5 in `lesmateriaal*.ts`. Elk in een eigen worktree |
| 3 | **LM-3 en LM-6 tegelijk** | LM-3 raakt alleen `labo.ts` (en eventueel zijn eigen test); LM-6 alleen `src/components/basis/lichtkamer/` en de nieuwe css. LM-6 bouwt tegen de gevel van LM-2, die de scènes van het 6de al kent, met de stub als terugval |
| 4 | **LM-7** | Na LM-5 (spiekkaarten) en LM-6 (onderdelen) |
| 5 | **LM-8** | Na LM-3 en LM-7: de rooktest speelt de echte schermen |
| 6 | **LM-9** | De hoofdsessie |

Niet samen: LM-2 en LM-3 (allebei de kijkdoos; LM-3 vult wat LM-2 klaarzet), LM-6 en LM-7 (LM-7 gebruikt de onderdelen van LM-6), LM-7 en LM-8 (een andere bouwer test wat er staat).

### Opdracht per pakket in één zin (voor de hoofdsessie)

- **LM-1.** "Zet de logica van de kleuter- en zesdeklasoefeningen uit lichtkamer.html zuiver over naar `kleuter.ts` en `zesde.ts` volgens § 'De zuivere lichtlogica'. Bewijs met de drie soorten vergelijkingen dat ze gelijk zijn aan het prototype, en raak geen bestand van het 4de aan behalve `checks.ts` en `index.ts`, en daar alleen door aan te vullen."
- **LM-2.** "Breid de kijkdoos uit volgens § 'De kijkdoos: nieuwe scènes' en 'Bundel en toestellen', zet `lk-kleuter.js` over naar `poppenhuis.ts` op three r162, en lever schermafbeeldingen per stand naast het prototype; het chunk `three` blijft byte-gelijk."
- **LM-3.** "Zet `lk-labo.js` over naar `labo.ts` binnen de `SceneContext` van LM-2, met dezelfde eisen aan opruimen, standen en schermafbeeldingen."
- **LM-4.** "Bouw de lesmachine van kleuter en 6de volgens § 'De lesmachine', met elke tekst letterlijk uit het prototype, en maak de check algemeen zonder het gedrag of de tests van het 4de te veranderen."
- **LM-5.** "Schrijf de spiekkaarten van kleuter en 6de in het formaat van `SPIEKKAART`, met het lesverloop, het materiaal en de tips van het prototype, en de antwoorden uit de logica van LM-1."
- **LM-6.** "Bouw de les-onderdelen van kleuter en 6de volgens § 'Wat erbij komt per moment' en § 'Les-onderdelen', met de herstellingen uit LK-6 tot LK-10, zonder `LichtkamerLes.tsx` te wijzigen."
- **LM-7.** "Sluit de twee nieuwe momenten aan op het register, de adressen, de schermen en de ingangen volgens § 'Hoe een moment door de code loopt'; de lespagina van het 4de blijft woord voor woord gelijk."
- **LM-8.** "Schrijf een rooktest die kleuter en 6de speelt zoals een leerkracht, een kleuter in de hoek en een kind van het 6de ze gebruiken, zonder de schermen aan te passen."

## Zelf beslist

| Nr | Keuze | Waarom | Hoe terug te draaien |
|---|---|---|---|
| Z1 | Per moment een eigen les-onderdeel (`LichtkamerLesKleuter`, `LichtkamerLes6de`) in plaats van één algemeen `LichtkamerLes` | Het 4de is live en nagekeken; een algemene les zou dat onderdeel herschrijven. De oefeningen verschillen sterk (tikken, draaien, verdelen, een onderzoekscyclus) | Later de drie onderdelen samenvoegen tot één onderdeel met een moment-parameter, in een eigen pakket met de rooktests als vangnet |
| Z2 | Gedeelde code uitbreiden met optionele parameters die standaard het 4de geven (`machine`, `moment`, `beginAan`, `kanTonen`, `volgorde`, `eind`) | De bestaande tests blijven ongewijzigd groen; zo bewijst de poort dat het 4de niet veranderde | De parameters verplicht maken, en de aanroepen van het 4de uitdrukkelijk laten zijn |
| Z3 | Titels 'Lichtkamer: poppenhuis' en 'Lichtkamer: lichtlabo' | Het prototype noemt de diorama's "het poppenhuis van Beer" en "het lichtlabo" (lk-kleuter.js r. 1, lk-labo.js r. 1); de vorm volgt 'Lichtkamer: schaduwtheater' | Het veld `titel` in `pakketten.ts` en de twee regels in `paginaTitel.ts` |
| Z4 | Leerjaren: kleuter alleen K3; 6de L5 en L6, met een noot voor L5 naar het voorbeeld van L3 ("Dan werk je naar deze doelen toe. Ze moeten bereikt zijn op het einde van het 6de leerjaar. De tussenstappen per leerjaar staan in het leerplan van je net.") | Het 4de heeft L3 met noot; het 5de werkt op dezelfde manier naar het 6de toe. De kleuterdoelen gelden voor het einde van de 3de kleuterklas; K1 en K2 zijn te jong voor de check | Het veld `leerjaren` in `pakketten.ts` en de noot in `lichtkamerLespagina.ts` |
| Z5 | De kleuterhoek bewaart niets, ook niet in de sessionStorage; 'Opnieuw (ander kind)' en herladen wissen alles | Een gedeeld toestel zonder naam: met de sessionStorage zag het volgende kind het werk van het vorige in 'Wat ik al kan'. De eigenaar wil geen naam bij de kleuters | In `useKindBewijs` de kleuter dezelfde spiegel naar de sessionStorage geven als het 6de |
| Z6 | Voorlezen staat bij de kleuters standaard aan; het keuzescherm leest zichzelf niet voor tot de eerste tik | Het prototype zet Voorlezen aan voor de kleuters (lk.html r. 1093); een browser leest pas voor na een tik van de gebruiker | `beginAan` op `false` zetten in `LichtkamerLesKleuter` |
| Z7 | Bij de kleuters leest 'Wat ik al kan' elke rij voor (sinds 10 december 2026 met een kindwoord: "Ik weet welke dingen licht maken: ik kan het."); tegels van minstens 96 px en knoppen van minstens 64 px | Kleuters lezen niet; 96 px komt uit de muur van de kleuters in `AANMELDEN-BOUWPAKKETTEN.md`; 44 px is het minimum van `CLAUDE.md` | De voorleesregel en de css-klassen in `basis-lichtkamer-momenten.css` |
| Z8 | Kring-knop zonder naam: "Genoteerd bij Wat ik al kan." en "Dat was al genoteerd." | Het prototype zegt "Bewaard bij <naam>"; in de app is er geen naam (herstelling uit LK-6) | De twee zinnen in `les/kleuterLes.ts` |
| Z9 | Het chunk `three` blijft byte-gelijk; de `Reflector` komt in een eigen chunk `three-spiegel` | Een nieuwe bestandsnaam voor three betekent dat elke Chromebook 176 kB gzip opnieuw ophaalt, ook voor het 4de en mogelijk vlak voor proefles 1 | `threeChunkFor` de `Reflector` weer in `three` laten zetten en de regel in `checkThreeChunks` weghalen |
| Z10 | Poppenhuis en labo in eigen luie chunks, geladen bij het openen van de kijkdoos op dat moment | Het 4de laadt zo geen byte meer; de decors zijn samen ±70 kB | De twee `import()` vervangen door statische imports in `kijkdoos3d.ts` |
| Z11 | Een eigen stand 'laag' voor de decors (geen `Reflector`, geen `CubeCamera`, geen puntschaduw, texturen van 256 px) in een nieuw `decorStanden.ts` | De kleuterscène is de zwaarste van alle scènes en nooit gemeten; `standen.ts` en zijn test blijven zo ongemoeid | De waarden in `decorStanden.ts` gelijk zetten aan 'midden' |
| Z12 | Pijltjes in de nieuwe scènes vangt het les-onderdeel op, niet de motor | Alleen de lesmachine weet of een draai mag (verhuis, klaar); anders lopen kijkdoos en lesmachine uit elkaar | De toetsen in de motor afhandelen met een terugmelding die de lesmachine kan weigeren, en de kijkdoos laten terugspringen |
| Z13 | Zonder 3D volgen kleuter en 6de het patroon van het 4de ("Deze oefening heeft de kijkdoos nodig.", met de check en 'Wat ik al kan' als uitweg), ook al zouden de panelen van het 6de zonder kijkdoos kunnen | Eén gedrag voor de leerkracht op alle momenten; het prototype verbergt het paneel ook zonder 3D (lk.html r. 1043) | De panelen van het 6de ook zonder kijkdoos tonen |
| Z14 | Geen meetblad en geen observatieblad voor kleuter en 6de; alleen een spiekkaart | Het observatieblad hoort bij proefles 1 van het 4de; het prototype heeft voor deze momenten geen meetblad | Een blad toevoegen in `lesmateriaalKleuter.ts` of `lesmateriaal6de.ts` en in `lichtkamerLespagina.ts` |
| Z15 | De nieuwe momenten gaan live en krijgen meteen een tegel en een blok 'Klaar om te geven', vóór de eigenaar het uitzicht goedkeurde | Zo ging het ook bij het 4de: live op 12 november, uitzicht goedgekeurd op 9 december 2026. De schermafbeeldingen naast het prototype liggen klaar | De tegels en de regels in `pakkettenVoorLeerjaar` weghalen; de adressen blijven dan werken zonder ingang |
| Z16 | Geen blok 'Dezelfde leerlijn op de andere momenten' op de lespagina's | Op het 4de zou dat zijn pagina veranderen; de drie tegels op de startpagina tonen de leerlijn al | Later toevoegen op alle drie de lespagina's tegelijk, met een aanpassing van `tests/basis/lichtkamer.mjs` |
| Z17 | Een ontwikkelharnas `tools/prototypes/lichtkamer/kijkdoos-proef.html` met `kijkdoos-foto.mjs` om de scènes te bekijken vóór er een scherm is | LK-5 gebruikte daarvoor een tijdelijke pagina in de app, die bij LK-8 moest verdwijnen; een harnas in `tools/` komt nooit in de build | Het harnas wissen na LM-9 |

## Risico's

| Risico | Maatregel |
|---|---|
| De kleuterscène 'Wie maakt licht?' loopt niet vlot op een gedeeld toestel (puntschaduw, `Reflector`, `CubeCamera`) | De decorstand 'laag' en de automatische overstap; `?meet` op het kindscherm voor de eigenaar; plan B op de spiekkaart (echte zaklampen en spiegels in de hoek) |
| De puntlichten en de spiegels zien er in r162 anders uit dan in het prototype (`decay`, de spiegelshader zonder `sRGBToLinear`) | Schermafbeeldingen per stand naast de proefpagina (LM-2, LM-3); de eigenaar keurt het uitzicht goed na de uitrol, zoals bij het 4de |
| Het 4de verandert toch (gedeelde code, het register, de lespagina) | Optionele parameters met het 4de als standaard; de bestaande tests en `tests/basis/lichtkamer.mjs` ongewijzigd groen bij elk pakket; `lespaginaInhoud('L4')` geeft dezelfde objecten en zinnen terug; het chunk `three` byte-gelijk |
| Een uitrol vlak voor proefles 1 verandert de chunks van de kijkdoos, zodat de Chromebooks ze opnieuw ophalen | `three` blijft byte-gelijk; de hoofdsessie rolt LM-9 niet uit in de 48 uur vóór proefles 1 (de uitrolstop van LK-12) en vraagt de eigenaar dan de generale repetitie na de uitrol te doen |
| De straal van de beer wijkt af van het prototype, omdat de raycast op het decor niet zuiver na te bootsen is | De vastgezette tabel uit het prototype (20 standen) en de kast als doos in `SPIEGEL`; wijkt een stand af, dan beslist de tabel |
| In de kleuterhoek ziet een volgend kind het werk van het vorige | Geen sessionStorage; 'Opnieuw (ander kind)'; de rooktest controleert dat de stand na die knop leeg is |
| Spraak werkt niet op het toestel (geen Nederlandse stem, geen stem offline) | Onzeker op Chromebooks (`docs/BASISONDERWIJS.md`). De opgenomen geluidjes komen later van de eigenaar (bouwpakket 15 en 16). Tot dan: de leerkracht of een kind dat leest, zegt de opdracht; het staat zo op de spiekkaart |
| Geheugen op oudere toestellen (±20 texturen in het poppenhuis) | Cache per wereld, vrijgegeven bij sluiten; 256 px in 'laag'; de lekproef van twintig keer openen en sluiten |
| De paginatitel duwt het kritieke leerlingpad over het budget | Meten in LM-7; dan korter schrijven, het budget niet verhogen |
| De doelteksten van ODS_3410 of ODS_3409 laden niet op de lespagina | Dezelfde melding met 'Opnieuw proberen' als bij het 4de; 'Afdrukken' blijft dicht tot ze er zijn (vraag 14 blijft open) |

## Wat bewust niet meegaat

- **Bewijs per kind naar buiten.** Geen export, geen klasoverzicht met namen, geen code WB1. Dat is spoor 2 van `LICHTKAMER-APP.md` (LK-20 tot LK-28), na proefles 1. Het klasoverzicht van het prototype (`paneelKlas`, met zijn verzonnen voorbeeldklas) komt dus niet mee.
- **Namen.** Nergens: geen naamkeuze, geen voornamen op het toestel in de hoek, geen naam in een melding. Bij de kleuters blijven namen altijd weg (antwoord van de eigenaar, 2 november 2026).
- **Een proefles.** Er komt geen proefles, geen generale repetitie en geen observatieblad voor kleuter of 6de. Die beslist de eigenaar als hij dat wil. Het observatieblad van het 4de kan dan als voorbeeld dienen.
- **Een oefeningsoort in het register van de app** (vraag 7): blijft voor later, zoals bij het 4de.
- **De muur met prentjes en de kindcodes** voor de gedeelde toestellen (bouwpakket 14) en de opgenomen geluidjes (bouwpakket 15 en 16).
- **Een eigen 3D-proefpagina voor de nieuwe scènes.** De proefpagina van LK-3 bevat de drie momenten al, maar meet alleen het 4de. De eigenaar meet de nieuwe scènes met `?meet` op het kindscherm in de app.
- **Antwoorden op de open vragen 9 tot 16** van `LICHTKAMER-APP.md`: de nieuwe momenten volgen het prototype, net als het 4de. Een antwoord van de eigenaar geldt daarna voor de drie momenten tegelijk.
