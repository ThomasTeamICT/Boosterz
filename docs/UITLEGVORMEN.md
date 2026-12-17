# Uitlegvormen: een vaste set manieren om leerstof aan te brengen

Ontwerp van 13 november 2026, op vraag van de eigenaar: "Ik zou een paar consequente, basisgoede mogelijkheden willen hebben om
het deftig uitgelegd te krijgen." Een lesplan of cursus met wat interactiviteit moet de uitleg op een vaste, herkenbare manier
kunnen aanbrengen. De **bordles** is de eerste van die uitlegvormen. Het werkend voorbeeld staat in `tools/prototypes/bordles/`
(los te openen in de browser; ook gepubliceerd als demo voor de eigenaar).

## Stand van zaken

| Wat | Stand | Op wie |
|---|---|---|
| Demo bordles (Pythagoras: kijk mee, doe mee, zoek de fout, alleen), met hand en krijt, vijf handposes en instelbare snelheid | **Klaar en goedgekeurd** (13 november 2026): "dat is een heel pak beter", "de rest van de animatie vind ik wel geslaagd" | eigenaar |
| Handafbeeldingen in vijf poses (schrijven, lijn, opgetild, wijzen, tikken) | **Aangeleverd** door de eigenaar (13 november 2026), bewerkt in `tools/prototypes/bordles/handen/` (krijtstreep weg, mouw vervaagd, krijtpunt opgemeten in `krijtpunten.json`) | klaar |
| Dit ontwerp: de set uitlegvormen (§ 1) en het lesgeraamte (§ 2) | **Aangevuld** (13 november 2026) met zeven didactische punten (§ 4), op vraag en met akkoord van de eigenaar; de set blijft vier vormen | klaar |
| Lesformaat en controle (BL-1) | **Klaar** (13 november 2026): `BordlesConfig` in `src/lib/types.ts`, controle en antwoordregels in `src/lib/bordles/formaat.ts` (met tests). Afwijkend van § 3.2: elementen hebben een optionele `id` en `vervangt` (een later element doet een eerder verdwijnen), en de oplossing van een invulstap komt als gewone stap erna in plaats van met een aparte vlag | klaar |
| Tekenmotor (BL-2) | **Klaar** (13 november 2026): `src/lib/bordles/vormen.ts` (zuiver: paden, timing, met tests) en `src/lib/bordles/motor.ts` (hand met vijf poses, schrijven met een knipvlak, krijtstof, afmaken met een tik). De handen als WebP in `public/bordles/` (niet in de voorcache), het krijtlettertype Patrick Hand lokaal (`src/assets/fonts/`) | klaar |
| Speler en eenvoudige editor (BL-3) | **Gebouwd** (13 november 2026): oefeningssoort `bordles` (categorie Beeld & verkennen), `src/widgets/bordles.tsx` en `src/styles/bordles.css`. Instapvraag met overslaan, de vier fases, deeldoelen, waaromvraag, invul met gekende fouten en hintladder (na 3 pogingen de oplossing), keuze, zekerheid, klasmoment in de bordstand, woorden, snelheid, voorlezen, resultaten (invul- en keuzestappen buiten Kijk mee, 'oplossing getoond' telt niet). De editor start van de voorbeeldles Pythagoras (`src/lib/bordles/voorbeeldPythagoras.ts`) en laat de les als JSON aanpassen. Rooktest `tests/bordles.mjs`. Budget van het leerlingpad bewust verhoogd met 0,5 kB (icoon) | hoofdsessie |
| Review van BL-1 tot BL-3 (correctheid, toegankelijkheid, Safari 14) | **Klaar** (13 november 2026): een reviewer vond 12 punten, door de hoofdsessie nagekeken en alle verwerkt (o.a. de hand na 'nog eens bekijken', een klasmoment telt niet als eigen werk, het cijfertoetsenbord alleen bij een getal zonder teken, focus na een foute keuze, unieke id's, Afronden nooit met een pijltoets). Kwaliteitspoort groen: lint, typecheck, 8500+ unittests, build, rooktest (1403 checks), Safari 14, `tests/bordles.mjs` (33 checks) | klaar |
| Formules (BL-4) | **Wacht**; tot dan schrijft een les formules als tekst (², √, ·) | bouwer |
| Bordles: editor voor de leerkracht (BL-5, BL-6) | **Wacht** | bouwer |
| Bordles: AI-voorstel in de AI-studio (BL-7) | **Wacht** | hoofdsessie |
| Voorbeeldlessen en rooktest (BL-8, BL-9) | **Wacht** | inhoudschrijver, nakijker, bouwer |
| Richting na het uittesten (13 november 2026) | **Beslist** door de eigenaar: geen editor om van nul te starten, wel een **kant-en-klaar basispakket** op basis van de lesplannen, waarin zeker is dat de doelen voorkomen en logisch behandeld worden. (1) Eerst de GO!-lesplannen wetenschap en techniek in het basisdeel. (2) Wij maken de lessen vooraf en kijken ze na, met de mogelijkheid voor de leerkracht om eigen oefeningen toe te voegen. (3) Een les past zich aan aan klassikaal op het bord of individueel. Uitwerking in § 5 | klaar |
| Antwoorden van de eigenaar (13 november 2026) | Beelden: **allebei** (krijttekeningen en prenten); de eigenaar maakt prenten op vraag. Starten met **LP0065**, daarna dezelfde werkwijze voor de volgende lesplannen | klaar |
| Kleutervariant van de bordles | **Klaar** (13 november 2026): element `prent` (zonder beeld schrijft het bord de alt-tekst in krijt, zodat de les werkt voor de prenten er zijn), keuze met prenten, `doelgroep: 'kleuter'` (bordstand en vanzelf voorlezen standaard aan, geen typen), doelcodes per stap, `vervangt` met een lijst; de bordles kreeg een eigen klassevoorvoegsel `bl-` | klaar |
| Aanbod bij het lesplan (A2-light, zie GO-LEERPLAN.md) | **Klaar** (13 november 2026): manifest `public/basis/aanbod/LP0065.json`, controle met dekking van alle leerplandoelen, sectie "Aanbod in Boosterz" op de lesplanpagina en het scherm "Op het bord" (`#/basis/aanbod/LP0065/dier-of-plant`). 'Zet in mijn oefeningen' wacht | klaar |
| Eerste kant-en-klare les: "Dier of plant? En wat eet het?" (LP0065, stap 2, 3 en 5) | **Klaar en online, met de 12 prenten van de eigenaar** (les van 13 november 2026; prenten van 14 december 2026, als webp van 768 × 768 in `public/basis/aanbod/LP0065/beelden/`, samen 650 kB, niet in de voorcache): `public/basis/aanbod/LP0065/dier-of-plant.json`, 25 stappen, dekt WT.001, WT.008 en WT.028. Geschreven door de inhoudschrijver, nagekeken door de nakijker tegen het lesplan; alle punten verwerkt (o.a. 'veel dieren hebben poten' in plaats van 'een dier heeft poten', de kat blijft in het dierenhok staan, de kip eet zaadjes). Beeldenlijst met prompts: `tools/basis/aanbod/LP0065-beelden.md` (12 prenten) | klaar |
| Tweede kant-en-klare les: "Plant of dier? En wat heeft een plant nodig?" (LP0074, stap 2, 3 en 5, en twee activiteiten van 'Trainen') | **Klaar en online, met de prenten van de eigenaar** (les van 9 december 2026; de 11 nieuwe prenten van 14 december 2026, samen 420 kB; bij `plant-slap` is een grijze waas rond de plant weggewerkt; demo 3 in `docs/basisonderwijs/DEMOS.md`): `public/basis/aanbod/LP0074.json` en `public/basis/aanbod/LP0074/plant-of-dier.json`, 26 stappen, dekt WT.028, WT.039 en WT.057 (dat laatste alleen 'door prenten te koppelen', zoals het lesplan toelaat; water geven en de groei volgen blijft met echte planten). Geschreven door de inhoudschrijver, nagekeken door de nakijker tegen het lesplan: geen fouten, acht kleine punten verwerkt. Beeldenlijst: `tools/basis/aanbod/LP0074-beelden.md` (11 nieuwe prenten, 4 hergebruikt uit LP0065); verantwoording: `tools/basis/aanbod/LP0074-verantwoording.md` | klaar |
| Derde kant-en-klare les: "Mama en jong: in de buik of in een ei?" (LP0087 "Zoogdieren en hun jong", stap 2, 3 en 5, en drie activiteiten van 'Trainen') | **Klaar en online, met de prenten van de eigenaar** (les van 10 december 2026; de 15 nieuwe prenten van 14 december 2026, samen 715 kB; de prent `buik` op de knop 'In de buik' lijkt eerder op een zakje met een slapend jong dan op een buik: de eigenaar beslist of ze blijft): `public/basis/aanbod/LP0087.json` en `public/basis/aanbod/LP0087/mama-en-jong.json`, 26 stappen met 7 keuzes, dekt WT.021 en WT.094. Geschreven door de inhoudschrijver, nagekeken door de nakijker tegen het lesplan: geen fout antwoord en geen vakinhoudelijke fout, twaalf kleine punten verwerkt (o.a. geen meervoud 'jongen' in voorgelezen tekst, de juiste keuze staat niet altijd eerst, kortere vragen). De knop 'In de buik' krijgt een neutrale prent `buik` zonder dier (keuze van de hoofdsessie; de doos in het lesplan toont een varkensbuik). Beeldenlijst: `tools/basis/aanbod/LP0087-beelden.md` (15 nieuwe prenten, 3 hergebruikt uit LP0065); verantwoording: `tools/basis/aanbod/LP0087-verantwoording.md` | eigenaar (de prent `buik` bekijken) |
| Vierde kant-en-klare les: "Van zaadje tot plant" (LP0094 "De levenscyclus van planten", stap 2 tot 5, en de activiteit 'Van zaadje naar plant' van 'Trainen') | **Klaar en online, met de prenten van de eigenaar** (les van 10 december 2026; de 9 nieuwe prenten van 14 december 2026, samen 420 kB): `public/basis/aanbod/LP0094.json` en `public/basis/aanbod/LP0094/van-zaadje-tot-plant.json`, 25 stappen met 5 keuzes, dekt WT.101. Geschreven door de inhoudschrijver, nagekeken door de nakijker tegen het lesplan: geen fout antwoord en geen vakinhoudelijke fout, tien kleine punten verwerkt (o.a. water én licht in de terugblik, één kleur per betekenis voor de pijlen, de hand wijst naar waar de uitleg begint). Het zaaien en het dagelijks kijken blijven met echte zaadjes in de klas. Beeldenlijst: `tools/basis/aanbod/LP0094-beelden.md` (9 nieuwe prenten, 5 hergebruikt uit LP0065 en LP0074); verantwoording: `tools/basis/aanbod/LP0094-verantwoording.md`. Met deze twee lessen heeft elk kleuterlesplan van de lessenlijn "Biologie van organismen" dat in de app staat een les op het bord | klaar |
| Vijfde tot achtste kant-en-klare les, bij de vier kleuterlesplannen van de lessenlijn "Biologie van de mens": "Eerst in de buik, dan geboren" (LP0001 "Nieuw leven bij de mens"), "Van mijn hoofd tot mijn tenen" (LP0014a "De lichaamsdelen en hun bijhorende functie(s)"), "Onderzoeken met je zintuigen" (LP0014b "Zintuigen en hun bijhorende functie(s)") en "Eten en drinken: onze voedingsmiddelen" (LP0017 "Onze voedingsmiddelen") | **Klaar en online, nog zonder prenten** (17 december 2026; zolang een prent ontbreekt schrijft het bord de alt-tekst in krijt). Daarmee heeft elk van de acht ingelezen lesplannen een les. LP0001: `eerst-in-de-buik.json`, 25 stappen met 6 keuzes, dekt WT.086, steunt stap 2, 3 en 5 en de activiteiten 'Waar hoort de baby?' en 'Wie heeft een baby in de buik?'; de les zegt altijd "de baby" en nooit "jij", zodat geen kind of gezin buiten de zin valt, en zegt niets over hoe een baby ontstaat of geboren wordt. LP0014a: `van-hoofd-tot-tenen.json`, 26 stappen met 8 keuzes, dekt WT.176, WT.177, WT.184, WT.190 en WT.205, steunt stap 2, 3 en 5; het gezicht en het kind tekent de hand in krijt, zodat ze elk lichaamsdeel kan aanwijzen. LP0014b: `zintuigen-onderzoeken.json`, 27 stappen met 9 keuzes, dekt WT.216, WT.229, WT.232 en WT.235 (dat laatste maar gedeeltelijk: echt voelen, ruiken en proeven kan het bord niet), steunt stap 2 tot 5. LP0017: `eten-en-drinken.json`, 25 stappen met 6 keuzes, dekt WT.155, steunt stap 2 tot 5; geen oordeel over eten en geen vraag naar wat een kind thuis eet. Elke les is geschreven door een inhoudschrijver en nagekeken door een nakijker tegen het lesplan; geen fout antwoord op een knop, wel verwerkt: bij LP0001 het woord "voor" dat voorgelezen twee dingen betekent, een mand die nergens op het bord stond en de knop "Een vrouw" die ook juist was; bij LP0014a een afleider die op de prent niet te zien was en woorden die niet bij hun lichaamsdeel stonden; bij LP0014b de afleider "oren" bij "zacht" en de hand die bij vijf opdrachten naar het oor wees; bij LP0017 de vraag "Welke prent hoort bij de melk?". Wat veranderde staat per les onderaan de verantwoording (`tools/basis/aanbod/LP…-verantwoording.md`, "Na de nakijkronde"). Beeldenlijsten met prompts: `tools/basis/aanbod/LP0001-beelden.md` (10 nieuwe prenten), `LP0014a-beelden.md` (9 nieuwe, 5 hergebruikt), `LP0014b-beelden.md` (14 nieuwe, 3 hergebruikt), `LP0017-beelden.md` (11 nieuwe): samen 44 nieuwe prenten | de prenten: eigenaar |
| Krijttekst in het kader van een ontbrekende prent | **Klaar** (10 december 2026): de tekst breekt in regels en wordt zo nodig kleiner, zodat ze binnen het kader blijft (`kaderRegels` in `src/lib/bordles/vormen.ts`, met unittest). Vroeger liep een lange tekst over de buurprenten en buiten het bord | klaar |
| Bordles voor het lager onderwijs: "Cijferend optellen: onthouden" (wiskunde, 3de en 4de leerjaar; een eerste voorbeeldles uit BL-8) | **Klaar en online** (9 december 2026, demo 2 in `docs/basisonderwijs/DEMOS.md`): een losse bordles bij een minimumdoel, op `#/basis/bordles/cijferend-optellen`. Opgemerkt voor BL-5 en BL-6: het formaat laat per stap alleen doelcodes van het GO! toe (zoals WT.028), geen codes van minimumdoelen (2.2.25), en kent geen tekst na een juist antwoord | klaar |
| Rekenpakket voor het lager: elf bordlessen wiskunde erbij (samen twaalf), met een overzicht `#/basis/bordlessen` | **Klaar en online** (17 december 2026): cijferend aftrekken, delen met rest, maal en gedeeld door 10, 100 en 1 000, afronden en schatten, een breuk van een getal, gelijknamige breuken, omtrek en oppervlakte (3de en 4de leerjaar); cijferend vermenigvuldigen, cijferend delen, ongelijknamige breuken, een procent van een getal (5de en 6de leerjaar). Elke les komt uit een generator die alle sommen narekent en is nagekeken door een nakijker (nergens een foute som of sleutel; de punten over didactiek, taal en bord zijn verwerkt). Uit de nakijkronde: de speler telt een getal met een eenheid en de punt van de duizendtallen als juist, en het lesformaat kent een sterke vulling (`vulling: 'sterk'`) voor breukstroken. Stand en lessen: `docs/basisonderwijs/REKENPAKKET.md`. Voor BL-5 en BL-6: het formaat kent nu codes van minimumdoelen per stap en tekst na een juist antwoord (`naJuist`) | eigenaar (uitproberen in een klas van het lager) |
| Uitproberen in de klas (A5) | **Wacht** op een proefklas; de eerste vier kleuterlessen hebben hun prenten sinds 14 december 2026, de vier van 17 december 2026 nog niet | eigenaar |
| De andere uitlegvormen (§ 1, nummer 2 tot 4) | **Later**, na de bordles | eigenaar kiest de volgorde |

## 1. De set: welke uitlegvorm bij welk soort leerdoel

Het uitgangspunt: de vorm volgt uit **wat** de leerling moet leren, niet uit wat er technisch kan. Zo kiest een leerkracht (of de
AI-cursusbouwer) consequent, en herkennen leerlingen de vorm van les tot les.

| # | Uitlegvorm | Past bij | Kern | Bestaat al? |
|---|---|---|---|---|
| 1 | **Bordles** | procedures en redeneringen: een formule toepassen, een breuk vereenvoudigen, een zin ontleden, een berekening opbouwen | voordoen op het bord, stap voor stap; daarna stappen afbouwen tot de leerling het alleen kan; een fout voorbeeld | nieuw (dit ontwerp) |
| 2 | **Voorspel en kijk** | oorzaak en gevolg, natuurwetenschappelijke begrippen: licht en schaduw, krachten, oplossen | eerst voorspellen, dan proberen in een eenvoudige simulatie, dan verklaren | deels: de Lichtkamer, de actieve plot |
| 3 | **Stappenfilm** | processen en volgordes in de tijd: de waterkringloop, een proefopstelling, een historisch verloop | een proces in beelden met korte tekst, met ophaalvragen tussendoor | deels: framesequentie |
| 4 | **Vergelijken en ordenen** | begrippen die op elkaar lijken of een structuur vormen: soorten zinnen, staatsstructuur, klassen van dieren | naast elkaar zetten, kenmerken laten sorteren, een schema laten opbouwen | deels: mindmap, sorteren in categorieën |

Wat de vier gemeen hebben (de "consequente" kant):

- **Dezelfde bediening**: terug, volgende, nog eens, snelheid, voorlezen; tik op het bord om een animatie af te maken.
- **Een bordstand en een leerlingstand**: klassikaal voordoen op het digibord, dezelfde uitleg individueel op tablet of laptop.
- **Een ingebouwd check-moment**: geen uitleg zonder dat de leerling iets doet (invullen, kiezen, voorspellen), met getrapte
  feedback en de bestaande hintladder.
- **Resultaten naar het leerdoel**: "zonder hulp", "met hulp", "oplossing getoond", en de zekerheidsgraad, in de bestaande
  resultaten en de doel-heatmap.
- **Iedereen antwoordt** in de bordstand: klasmomenten ("schrijf op je wisbordje", "duim omhoog of omlaag") vóór het bord de
  oplossing toont, zodat niet één leerling antwoordt terwijl de rest kijkt.
- **Van concreet naar abstract**: elke vorm laat toe om te starten bij iets concreets of een context, via een schema naar de
  abstracte notatie (zoals gebruikelijk in het basisonderwijs). Dat is een eigenschap van elke vorm, geen aparte vorm.
- **Taal als drempel weggenomen**: vakwoorden zijn aanklikbaar in de bestaande woordenlijst, met steuntaal en voorlezen (TAL).
- **Toegankelijk**: minder beweging, voorlezen, toetsenbord, 44 pixels, 390 pixels breed, Safari 14.

Een video of een verhaal is geen vijfde uitlegvorm: die horen bij de instap, om te tonen waarom de leerstof ertoe doet.

## 2. Het lesgeraamte: waar de uitlegvorm in een les zit

Een standaardgeraamte voor een les of cursussectie, met bestaande bouwstenen. Het is een **standaard, geen verplichting**: de
leerkracht kan stappen weglaten of verschuiven, anders voelt het als een keurslijf.

1. **Instap**
   - Het leerdoel en waarom je dit leert, in leerlingentaal (feed-up; de leerdoelen bestaan al).
   - Optioneel een context of probleem dat de vraag oproept (een korte video of een verhaal hoort hier).
   - Een korte instaptoets: wie het al kan, gaat via de bestaande niveauroutes meteen naar zelfstandig werk of een uitdaging
     (voordoen remt leerlingen die het al kennen).
2. **Uitleg**: één uitlegvorm uit § 1.
3. **Inoefenen**: bestaande oefeningen (quiz, invullen, flitskaarten), met hintladder, **gevarieerd en door elkaar** (andere
   vormen, andere onbekende, een vraagstuk in context), niet tien keer dezelfde opgave.
4. **Check**: een exitticket, gekoppeld aan het leerdoel (bestaat).
5. **Terugblik**: de leerling vat zelf samen, bv. de stappen in de juiste volgorde zetten of in één zin zeggen wat hij leerde.
6. **Herhalen**: dezelfde leerstof komt na enkele dagen terug (Leitner, bestaat voor flitskaarten).

De AI-cursusbouwer kan dit geraamte later per sectie invullen: per leerdoel kiest hij de uitlegvorm volgens de tabel in § 1, en
de leerkracht keurt goed in de voorvertoning.

## 3. De bordles in detail

### 3.1 Didactiek (goedgekeurd in de demo)

- **Kijk mee**: uitgewerkt voorbeeld. Tekening en tekst samen, dezelfde kleur per begrip in tekening en formule, één nieuwe
  stap tegelijk, vorige stappen gedimd, tempo bij de leerling.
- **Doe mee**: afbouwen. Hetzelfde soort opgave, de laatste stappen vult de leerling zelf in. Fout: eerst een hint en een tweede
  kans, na drie pogingen de oplossing. Bekende fouten krijgen gerichte uitleg.
- **Zoek de fout**: een fout voorbeeld van een fictieve leerling; de leerling kiest wat er misging, elke keuze krijgt uitleg.
- **Alleen**: zelfstandig, met de zekerheidsvraag vóór het controleren.
- Niet elke bordles hoeft alle vier fases te hebben; de leerkracht kiest welke.

Aanvullingen na het expertadvies (13 november 2026, zie § 4):

- **Waaromvragen in Kijk mee**: af en toe stopt het bord met een korte vraag ("Waarom tellen we de oppervlaktes op en niet de
  zijden?"), met keuzes of een open antwoord. Kijken alleen geeft snel de schijn van begrip.
- **Elke stap een deeldoel**: een kort label ("Zoek de langste zijde", "Kwadrateer") boven de uitleg, en in de tekst hardop
  denken ("Ik kijk eerst welke zijde tegenover de rechte hoek ligt"). De labels zijn de kapstok in Doe mee: de leerling ziet
  welk deeldoel hij nu zelf doet.
- **Variatie tussen de voorbeelden**: een andere stand of vorm, een andere onbekende, een vraagstuk in context. Regel voor
  de inhoudschrijver en een tip in de editor; de AI-voorstellen moeten het ook doen.
- **Klasmoment in de bordstand**: vóór een invulstap of keuze kan het bord vragen dat iedereen antwoordt (wisbordje, duim),
  met een knop "Toon de oplossing" voor de leerkracht.
- **Overslaan wie het kan**: een bordles kan starten met één controlevraag; juist betekent meteen naar Alleen (de leerling kan
  altijd terug naar Kijk mee).
- **Woordenlijst**: vakwoorden in de uitleg verwijzen naar de bestaande woordenlijst met steuntaal.

### 3.2 Het lesformaat (voorstel voor `BordlesConfig`)

Een bordles is data, geen code. Het bord is 600 op 500 eenheden; de speler schaalt mee.

```ts
interface BordlesConfig {
  titel: string;
  standaardSnelheid?: 'traag' | 'normaal' | 'snel' | 'meteen';
  leerdoel?: string;              // in leerlingentaal, getoond bij de start
  instapvraag?: BordlesStap;      // juist = meteen naar de fase 'alleen'
  woorden?: string[];             // vakwoorden die naar de woordenlijst verwijzen
  fases: BordlesFase[];
}
interface BordlesFase {
  soort: 'kijk' | 'doe' | 'fout' | 'alleen';
  titel?: string;
  stappen: BordlesStap[];
}
interface BordlesStap {
  id?: string;
  deeldoel?: string;              // kort label met het doel van de stap, bv. "Kwadrateer"
  uitleg: string;                 // tekst naast het bord, ook voorgelezen; mag hardop denken
  waarom?: {                      // waaromvraag in Kijk mee: keuzes of open, met uitleg erna
    vraag: string; opties?: { tekst: string; juist?: boolean; uitleg: string }[]; modelantwoord?: string;
  };
  klasmoment?: { opdracht: string };   // bordstand: iedereen antwoordt eerst (wisbordje, duim)
  teken: BordElement[];           // wat de hand in deze stap tekent of schrijft
  invul?: {                       // leerling vult in (doe, alleen)
    label: string; antwoord: number | string; hints: string[];
    gekendeFouten?: { antwoord: string; uitleg: string }[];
    zekerheid?: boolean;
  };
  keuze?: {                       // zoek de fout
    opties: { tekst: string; juist?: boolean; uitleg: string }[];
  };
  wijsNaar?: { x: number; y: number };  // de hand wijst hierheen na het tekenen
}
type Krijtkleur = 'wit' | 'geel' | 'blauw' | 'roze' | 'groen' | 'oranje';
type BordElement =
  | { soort: 'lijn'; van: [number, number]; naar: [number, number]; kleur?: Krijtkleur }
  | { soort: 'veelhoek'; punten: [number, number][]; gesloten?: boolean; kleur?: Krijtkleur; vulling?: boolean }
  | { soort: 'cirkel'; midden: [number, number]; straal: number; kleur?: Krijtkleur }
  | { soort: 'pijl'; van: [number, number]; naar: [number, number]; kleur?: Krijtkleur }
  | { soort: 'tekst'; plek: [number, number]; delen: { tekst: string; kleur?: Krijtkleur }[]; grootte?: number;
      uitlijning?: 'links' | 'midden' | 'rechts'; verborgenTot?: string }   // verborgenTot: id van een invulstap
  | { soort: 'formule'; plek: [number, number]; latex: string; kleur?: Krijtkleur };  // later, zie BL-4
```

`verborgenTot` vervangt de vaste logica van de demo: een getal toont "?" tot de invulstap met dat id opgelost is.

### 3.3 Techniek

- Een nieuw oefeningstype `bordles` in `src/widgets/`, lui geladen zoals de andere; niets op het kritieke leerlingpad.
- De tekenmotor uit de demo wordt een zuivere module (`src/lib/bordles/`): elementen naar paden, de hand die een pad volgt, de
  schrijfanimatie met een groeiend knipvlak, krijtstof, afmaken bij een tik. Testbaar zonder scherm.
- De handafbeeldingen als WebP in `public/` (samen ±70 kB), met de krijtpunten uit `krijtpunten.json`; pas geladen als een
  bordles opent, en niet in de voorcache van de service worker.
- Safari 14: `getTotalLength` en `getPointAtLength` op `<path>` werken daar; geen lookbehind; `async` mag. Wordt nagekeken met
  `tests/safari14.mjs`.
- Het krijtlettertype (Patrick Hand, open licentie) lokaal meeleveren via `src/offline/lettertypes.ts`, niet van Google Fonts.

### 3.4 Bouwplan

| Pakket | Wat | Wie |
|---|---|---|
| BL-1 | Lesformaat in `src/lib/types.ts` en een validator met tests (o.a. `verborgenTot` wijst naar een bestaande invulstap, een waaromvraag heeft een juiste optie of een modelantwoord) | kernbouwer |
| BL-2 | Tekenmotor als zuivere module, met tests op paden en timing | bouwer |
| BL-3 | Speler: de vier fases, deeldoelen, waaromvragen, instapvraag met overslaan, invul met hintladder en gekende fouten, keuze, zekerheid, snelheid, voorlezen, woordenlijst, bord- en leerlingstand met klasmomenten, resultaten | bouwer |
| BL-4 | Formules (lichte weergave, eigen chunk) | bouwer |
| BL-5 | Editor: fases en stappen, vormen plaatsen op een raster, deeldoel en uitleg, waaromvraag, invulstap, foute stap, klasmoment, standaardsnelheid, tip over variatie, voorvertoning | bouwer |
| BL-6 | Sjabloon "Bordles" in de sjabloonbibliotheek, met de Pythagorasles | hoofdsessie |
| BL-7 | AI-studio: een bordles voorstellen in dit formaat, door de validator, met voorvertoning | hoofdsessie |
| BL-8 | Twee voorbeeldlessen (wiskunde en een ander vak), met deeldoelen, waaromvragen en variatie tussen de voorbeelden, geschreven door de inhoudschrijver, nagekeken door de nakijker | inhoudschrijver, nakijker |
| BL-9 | Rooktest `tests/bordles.mjs` en review per invalshoek (didactiek, toegankelijkheid, oude toestellen) | bouwer, reviewer, rechter |

## 4. Expertadvies van 13 november 2026 (verwerkt)

De eigenaar vroeg of de opzet didactisch klopt en wat er nog ontbreekt. Het oordeel: de opzet klopt en steunt op goed onderzochte
principes (uitgewerkte voorbeelden, afbouwen, fouten laten zoeken, ophalen, gespreid herhalen); de volgorde in de demo is juist
(het foute voorbeeld pas na de basis). Zeven aanvullingen, door de eigenaar aanvaard en hierboven verwerkt:

| # | Punt | Waarom | Waar verwerkt |
|---|---|---|---|
| 1 | Waaromvragen in Kijk mee | kijken naar een mooie animatie geeft de schijn van begrip; zelfverklaren maakt uitgewerkte voorbeelden pas echt sterk | § 3.1, § 3.2 (`waarom`) |
| 2 | Deeldoel per stap en hardop denken | benoemde deeldoelen helpen de aanpak meenemen naar nieuwe opgaven | § 3.1, § 3.2 (`deeldoel`) |
| 3 | Variatie tussen de voorbeelden | dezelfde vorm en onbekende leren een truc, geen inzicht | § 2 (inoefenen), § 3.1, BL-5, BL-8 |
| 4 | Overslaan wie het kan | voordoen helpt beginners, maar remt leerlingen die het al kennen | § 2 (instap), § 3.2 (`instapvraag`) |
| 5 | Iedereen antwoordt in de bordstand | anders antwoordt één leerling en kijkt de rest | § 1, § 3.2 (`klasmoment`) |
| 6 | Leerdoel en waarom bij de instap, terugblik op het einde; geraamte als standaard | feed-up en zelf samenvatten; geen keurslijf | § 2 |
| 7 | Vakwoorden naar de woordenlijst met steuntaal | taal is een drempel, zeker voor TAL | § 1, § 3.2 (`woorden`) |

## 5. Kant-en-klaar: de bordles in het aanbod bij de lesplannen

Beslissing van 13 november 2026 (zie de stand van zaken). Het aanbodmodel ligt al klaar in
`docs/basisonderwijs/GO-LEERPLAN.md` (§ Aanbod, pakketten A1 tot A5): per lesplan een manifest dat per onderdeel zegt welke
stap van de leskern of welke activiteit van 'Trainen' het ondersteunt en voor welke leerplandoelen het is. De bordles wordt
daar één soort onderdeel van ('uitleg op het bord'), naast het digibord-deel, oefeningen en afdrukmateriaal.

- **De doelen zeker behandeld.** De validator van het aanbod eist bovenop wat GO-LEERPLAN.md al vraagt dat elk leerplandoel
  uit deel 2 van het lesplan door minstens één onderdeel gedekt wordt, en elke stap van een bordles draagt de doelcode die
  ze behandelt. Wat ontbreekt, staat als 'nog niet gedekt' bij het lesplan, nooit stil weg.
- **Zo logisch mogelijk.** De volgorde komt uit het lesplan zelf: de onderdelen volgen de stappen van de leskern (verkennen,
  voorkeursinstructie, terugkoppelen, begeleid inoefenen, herhalen) en daarna 'Trainen' en de vastlegging. De bordles hoort
  vooral bij de voorkeursinstructie (stap 2) en het korte herhalen (stap 5).
- **Het lesplan blijft de baas.** De bordles vult aan en vervangt geen handelend leren.
- **Bord of individueel.** Bij kleuters staat de bordstand standaard aan: de leerkracht bedient, de klas antwoordt samen.
  In de hoekstand werkt één kind, groot en voorgelezen.
- **Een kleutervariant van de bordles.** Geen formules en niet typen: de hand tekent eenvoudige krijttekeningen of legt prenten
  op het bord, alles wordt vanzelf voorgelezen, en de kinderen antwoorden door op een prent te tikken. Daarvoor krijgt het
  lesformaat een element 'prent' en een keuze met prenten.
- **Zelf toevoegen.** 'Zet in mijn oefeningen' (pakket A2) zet het aanbod in een eigen map; de leerkracht voegt daar eigen
  oefeningen aan toe en kan een kopie van een bordles aanpassen. Een AI-voorstel voor wat ontbreekt, komt later.
- **Bouwvolgorde.** Eerst A2 (aanbodmodel met de dekkingscontrole), dan de kleutervariant van de bordles, dan het aanbod
  voor het eerste lesplan (A3), uitproberen in de klas (A5), daarna de volgende lesplannen.

## Vragen aan de eigenaar

Eén vraag: de 44 prenten voor de vier kleuterlessen van 17 december 2026 (de lijsten met prompts staan in `tools/basis/aanbod/LP0001-beelden.md`, `LP0014a-beelden.md`, `LP0014b-beelden.md` en `LP0017-beelden.md`; maak eerst `appel` en `banaan` bij LP0017 en `belletje`, `oor` en `neus` bij LP0014b, want die worden in een andere les hergebruikt). Alle 47 prenten van de eerste vier kleuterlessen zijn er sinds 14 december 2026 (12 voor LP0065, 11 voor LP0074, 15 voor LP0087, 9 voor LP0094; samen 2,2 MB, met de kopieën 2,8 MB in de uitrol, niet in de voorcache). Een hergebruikte prent staat als kopie ook in de map van de les die ze hergebruikt (4 bij LP0074, 3 bij LP0087, 5 bij LP0094). Nog te bekijken door de eigenaar: de prent `buik` bij LP0087, en bij LP0094 of de groene pijl naast de pot in k5 en k6 goed staat nu de prenten er zijn.

Werkwijze bij een levering: de eigenaar stuurt een zip met png's van 1024 × 1024 met een doorzichtige achtergrond, genoemd naar de sleutel; de hoofdsessie bekijkt ze, zet ze om naar webp van 768 × 768 (kwaliteit 86) en kopieert de hergebruikte naar de andere lessen. Een prent met een waas of een niet helemaal doorzichtige achtergrond krijgt eerst een opkuis van het alfakanaal (alles onder 45 van 255 weg).
