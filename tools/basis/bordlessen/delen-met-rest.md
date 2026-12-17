# Bordles "Delen met rest": verantwoording

Les: `public/basis/bordlessen/delen-met-rest.json` (soort `bordles`, 3de en 4de leerjaar, ongeveer 15 tot 20 minuten).
Geschreven op 17 december 2026 door de inhoudschrijver, als les 3 van het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`).
Het lesbestand komt uit de generator `tools/basis/bordlessen/maak/delen-met-rest.py`, die de gedeelde bouwstenen
`tools/basis/bordlessen/bord.py` gebruikt; pas de les daar aan en draai de generator opnieuw, niet in de JSON. Het register
(`src/lib/basis/bordlessen.ts`) kent de les nog niet: daar zet de hoofdsessie haar in (leerjaren L3 en L4, ondertitel
"wiskunde, 3de en 4de leerjaar").

## Doelen

Set `ODS_3406` (Lager Onderwijs 4de leerjaar, Wiskunde), `public/leerplannen/minimumdoelen/ODS_3406.json`.

| id | code | tekst (letterlijk) | wat de les dekt | wat niet |
|---|---|---|---|---|
| 93185 | 2.2.3 | De leerlingen kennen het delen als: verdelingsdeling, verhoudingsdeling, opgaande en niet-opgaande deling [I]. Uitbreiding op de doelzin: "bv. * verdelingsdeling: ik heb 8 knikkers, ik verdeel ze over twee vrienden, hoeveel elk? * verhoudingsdeling: ik heb 8 knikkers, ik maak zakjes van 2 knikkers, hoeveel zakjes?" | Beide betekenissen met **dezelfde getallen** (23 : 4): eerlijk verdelen over 4 kinderen (k1, k2) en zakjes van 4 maken (k3); k4 zegt dat het dezelfde deling is, wat 5 in elk verhaal betekent en dat de rest in beide de knikkers zijn die overblijven; k5 vraagt het. Verder een verhoudingsdeling in Doe mee (17 koekjes, doosjes van 3) en in Alleen (51 stiften, potjes van 8), een verdelingsdeling in Doe mee (45 stickers over 7 kinderen, met "elke sprong is één rondje") en in Alleen (72 kastanjes over 9 kinderen). Niet-opgaand in bijna elke opgave; opgaand: n3 (de rest is 0), d5 (er komt 1 koekje bij: 18 : 3 = 6 rest 0, de losse koekjes vullen samen nog een doosje), 72 : 9 (a5, a6), de terugblik en de woordenlijst. De namen verdelingsdeling en verhoudingsdeling staan in de woordenlijst, niet in de gesproken uitleg. | Een opgaande deling wordt niet voorgedaan in Kijk mee (alleen de zin in n3); de leerling oefent ze in Doe mee (d5) en in Alleen. Delen als omgekeerde van vermenigvuldigen en een deeltal kleiner dan de deler (bv. 3 : 4) komen niet voor. |
| 93194 | 2.2.12 | De leerlingen kunnen bij een niet-opgaande deling de rest bepalen. | De rest bepalen binnen de tafels (deeltal tot 100, deler 2 tot 10): concreet (wat overblijft), met sprongen van de tafel op de getallenlijn (van het laatste tafelgetal tot het deeltal), in de notatie "23 : 4 = 5 rest 3", met de controle quotiënt × deler + rest = deeltal, en de regel "de rest is kleiner dan de deler". | Delen buiten de tafels (bv. 87 : 4, cijferend delen: les 10 van het pakket) en de rest in kommagetallen of breuken. |

Doelcodes per stap (in `doelen` van elke stap; elke stap draagt er minstens één):

| Stappen | Doel |
|---|---|
| k1 tot k5, n3, d1, d2, d5, d6, d7, d9, a1, a2, a5, a6 | 2.2.3 (verdelings- en verhoudingsdeling, opgaand en niet-opgaand) |
| instap, k2 tot k5, n1 tot n6, d2 tot d9, f1 tot f3, a1 tot a8, t1 | 2.2.12 (de rest bepalen) |

## Opbouw (32 stappen en de instapvraag)

| Fase | id | Stappen | Wat |
|---|---|---|---|
| Instap | `instap` | 1 | "Wat is de rest bij 44 : 6?" (2). Alleen de rest: wie die vindt, kent ook het quotiënt. Op het bord 44 : 6 = ? rest ?, opgelost na het antwoord. Geen hints en geen gekende fouten: de speler toont ze niet bij de instap (één poging, `src/widgets/bordles.tsx`). |
| Kijk mee: knikkers (`kijk`) | `knikkers` | 5 | 23 knikkers eerlijk verdelen over 4 kinderen, rondje per rondje (5 elk, 3 over); dan zakjes van 4 maken (5 zakjes, 3 over); dezelfde deling 23 : 4 = 5 rest 3 ("of je nu eerlijk verdeelt of groepjes maakt"); keuze "wat is de 3 bij de zakjes?" met klasmoment. |
| Kijk mee: met de tafel (`kijk`) | `tafel` | 6 | Dezelfde deling op de getallenlijn: sprongen van 4 tot 20, 24 is te veel, het stukje van 20 tot 23 is de rest; de notatie met deeltal, deler, quotiënt en rest; controle 5 × 4 + 3 = 23; de regel "de rest is kleiner dan de deler" (met 4 zakjes: 4 × 4 = 16 en 23 − 16 = 7, ook op het bord; met 7 vul je nog een zakje); open waaromvraag met klasmoment. |
| Doe mee (`doe`) | `doe` | 9 | 17 : 3 (koekjes, doosjes van 3): de leerkracht tekent en vult de doosjes, de leerling geeft het quotiënt (5), de rest (2) en de controle 5 × 3 + 2 (17). Dan komt er 1 koekje bij: 18 : 3 = 6, de leerling geeft de rest (0, de deling gaat op). Dan 45 : 7 (stickers over 7 kinderen): de leerkracht legt uit dat één rondje één sprong van 7 is en begint de tafel, de leerling zoekt het tafelgetal net onder 45 (42), de leerkracht tekent de sprongen, de leerling geeft het quotiënt (6) en de rest (3), en kiest wat de rest in het verhaal betekent. |
| Zoek de fout (`fout`) | `fout` | 3 | Lotte: 38 : 5, ze sprong tot 30 en schreef 6 rest 8 (een rest groter dan de deler). Keuze met vier opties en klasmoment, daarna zelf verbeteren: quotiënt 7, rest 3. |
| Alleen (`alleen`) | `alleen` | 9 | Vier delingen, telkens twee stappen (quotiënt, dan rest), de zekerheidsvraag bij het quotiënt: 51 : 8 = 6 rest 3, 19 : 2 = 9 rest 1, 72 : 9 = 8 rest 0, 79 : 10 = 7 rest 9; daarna de terugblik t1 (zonder vraag). |

Afbouwen: bij 17 : 3 doet de leerkracht het verhaal, de tekening en de doosjes, en telt de leerling alleen; bij 45 : 7 tekent
de leerkracht niets vooraf: de leerling zoekt zelf het tafelgetal, de leerkracht tekent pas daarna de sprongen. In Alleen staat
alleen nog de deling op het bord.

Terugblik (t1): 1. Spring met de tafel van de deler. 2. Stop voor je voorbij het deeltal springt. 3. Het aantal sprongen is het
quotiënt. 4. Wat overblijft, is de rest. 5. De rest is kleiner dan de deler. Is de rest 0? Dan gaat de deling op. 6. Controleer:
quotiënt × deler + rest = deeltal.

## Variatie tussen de opgaven

| Deling | Uitkomst | Verhaal | Bijzonder |
|---|---|---|---|
| 44 : 6 (instap) | 7 rest 2 | geen | alleen de rest gevraagd |
| 23 : 4 (kijk) | 5 rest 3 | verdelen én zakjes | de rest is één minder dan de deler; beide betekenissen met dezelfde getallen |
| 17 : 3 (doe) | 5 rest 2 | koekjes in doosjes (verhouding) | concreet, met getekende doosjes |
| 18 : 3 (doe) | 6 rest 0 | er komt 1 koekje bij | de deling gaat op: de losse koekjes vullen samen een doosje |
| 45 : 7 (doe) | 6 rest 3 | stickers over 7 kinderen (verdeling) | met de getallenlijn, de leerling zoekt het tafelgetal |
| 38 : 5 (fout) | 7 rest 3 (Lotte: 6 rest 8) | geen | rest groter dan de deler |
| 51 : 8 (alleen) | 6 rest 3 | stiften in potjes (verhouding) | grote deler |
| 19 : 2 (alleen) | 9 rest 1 | geen | rest 1; bij delen door 2 is de rest 0 of 1 (naJuist) |
| 72 : 9 (alleen) | 8 rest 0 | kastanjes over 9 kinderen (verdeling) | de deling gaat op: rest 0, "dan is er geen rest" (naJuist) |
| 79 : 10 (alleen) | 7 rest 9 | geen | deler 10, rest één minder dan de deler, het grootste deeltal van de les |

Elke opgave heeft een andere deler (6, 4, 3, 7, 5, 8, 2, 9, 10), behalve 18 : 3, dat bewust 17 : 3 voortzet; de generator controleert de andere. Een deeltal kleiner dan de deler
komt niet voor (de opdracht liet dat vrij).

## Rekencontrole

De generator rekent elke deling na (`divmod`, deler 2 tot 10, deeltal tot 100, quotiënt tot 10, rest kleiner dan de deler en
quotiënt × deler + rest = deeltal), vergelijkt elke antwoordsleutel daarmee, en rekent elke gekende fout na volgens de fout die
haar uitleg noemt:

- één sprong (groepje, doosje) te weinig, `te_weinig`: het quotiënt 1 kleiner (d2 4, d7 5, f2 6, a1 5, a3 8, a5 7, a7 6) en
  een rest even groot als de deler of groter (d8 10, f3 8, a2 11, a4 3, a6 9, a8 19);
- het tafelproduct erboven, `erboven`: het quotiënt 1 groter (d2 6, d7 7, f2 8, a1 7, a3 10, a5 9, a7 8) en als "rest" het
  verschil met dat tafelproduct (d3 1, d8 4, f3 2, a2 5, a8 1); bij 19 : 2 geeft die fout het juiste getal (20 − 19 = 1) en bij
  72 : 9 hetzelfde getal als "één sprong te weinig" (9): daar staat ze er niet bij;
- quotiënt en rest verwisseld, `verwisseld`: alleen bij de rest, waar het quotiënt al op het bord staat (d3 5, d5 6, d8 6, f3 7,
  a2 6, a4 9, a6 8, a8 7). Bij d3 geeft "één doosje te weinig" toevallig ook 5 (17 − 12); de uitleg noemt het quotiënt, de
  waarschijnlijke oorzaak (5 doosjes staan op het bord);
- het tafelgetal in plaats van het aantal sprongen, `tafelgetal` (d2 15, d7 42, a1 48, a3 18, a7 70), en bij d6 49 (te ver) en
  35 (te vroeg gestopt);
- het deeltal overgenomen als quotiënt (d7 45, f2 38);
- de rest vergeten: 0 bij een niet-opgaande deling; bij een opgaande deling de rest als woord ("geen", "niets": d5, a6) en bij
  d5 de oude rest 2 en de deler 3;
- bij de controle 5 × 3 + 2: 15 (de rest vergeten) en 10 (5 + 3 + 2).

Per stap controleert de generator dat de gekende fouten verschillend zijn en geen enkele het juiste antwoord is. Daarna leest hij
elke deling terug van het bord (via de element-id's: deeltal, deler, quotiënt, rest), controleert dat het quotiënt en de rest
verborgen zijn tot precies de stap die ernaar vraagt, telt de knikkers, koekjes en zakjes, en controleert de veilige zone.
Slotregel:

> Nagerekend: 18 delingen en controles, 18 antwoordsleutels, 56 gekende fouten en 11 delingen op het bord; 32 stappen en de
> instapvraag; 273 bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven: public/basis/bordlessen/delen-met-rest.json

De rekencontrole van de app (`rekenfouten`) vindt 59 rekenzinnen in de les (12 met "rest") en één foute: het werk van Lotte op
het bord, "38 : 5 = 6 rest 8". Die staat in `delen-met-rest.bewust-fout.json`. Het controlescript van het pakket: in orde, met
één aandachtspunt (de instapvraag heeft geen hint: zie hierboven, zo werkt de speler). `valideerBordles`: 0 fouten. De
bordkijker (met `--streng`): 33 stappen, 56 beelden, 0 fouten, 0 waarschuwingen.

## Het bord

- **De deling op één regel**, elk deel een eigen tekstelement in grootte 46, midden uitgelijnd op vaste plekken (deeltal 120,
  ":" 175, deler 220, "=" 270, quotiënt 325, "rest" 395, rest 465). Zo kunnen het quotiënt en de rest elk apart als `?` met
  `verborgenTot` staan. Het quotiënt en de rest zijn groen (de uitkomst), de andere delen wit.
- **Kleur per begrip** zoals in § 2: blauw zijn de hulplijnen (de bakjes, zakjes en doosjes, de sprongen, de namen deeltal,
  deler, quotiënt, rest), groen de uitkomst (5 per kind, 5 zakjes, het stukje van de rest op de getallenlijn), geel waar je naar
  kijkt (het kader rond de knikkers die overblijven, het deeltal op de getallenlijn, de kringen rond de deler en de rest, "3 is
  kleiner dan 4"), roze de controle en de sprong die te veel is. Oranje komt niet voor: er wordt niets onthouden of geleend.
- **Eigen bouwstenen** in de generator, want ze staan niet in `bord.py`: `bolletje` (knikker of koekje, een cirkel met straal 8),
  `boog` (een sprong: een open veelhoek van negen punten), `Lijn` (een getallenlijn met as, streepjes en getallen) en `deling`
  (de regel hierboven). Ook `heel`: zet 410.0 om naar 410 voor het wegschrijven, zodat het bestand er zo uitziet als
  `JSON.stringify` het zou schrijven.
- **Knikkers verdelen** (k1, k2): de 20 knikkers die uitgedeeld worden, verdwijnen van de hoop (`vervangt`) en verschijnen rondje
  per rondje in de bakjes; de 3 die overblijven, blijven op hun plaats liggen, in een geel kader.
- **Niets verklappen**: wat de leerling zoekt, staat als `?`. Bij 45 : 7 komen de sprongen pas na de vraag naar het tafelgetal
  (d7), en het groene stukje van de rest pas na de vraag naar de rest (d9), want een lijn kan niet verborgen getekend worden.
  Het getal 45 staat op de getallenlijn een rij lager dan de andere getallen, zodat het niet tegen 42 staat.
- **Een koekje erbij** (d5): het nieuwe koekje is geel, de drie losse koekjes krijgen samen een blauw kader (het 6de doosje), de
  titel wordt "18 koekjes" en de nieuwe deling komt onder de controle.
- Elke nieuwe opgave begint met een leeg bord (`Bord.leeg`): k3, d6, a3, a5, a7, t1.

## Keuzes (zelf beslist)

1. **Quotiënt en rest in twee stappen**, ook in Alleen (zoals de opdracht vraagt: één getal per stap). Daardoor heeft Alleen 9
   stappen in plaats van de richtwaarde 5; de les blijft met 32 stappen binnen 26 tot 34. De zekerheidsvraag staat alleen bij
   de quotiëntstap (beslissing na de nakijkronde).
2. **De instapvraag vraagt alleen de rest** (één getal); de rest vinden kan niet zonder het quotiënt.
3. **De sprongen op de getallenlijn** als werkwijze (zoals de opdracht: "de sprongen van de tafel"). In de hints van Alleen heet
   dat "spring met de tafel van 8".
4. **"Het tafelproduct erboven" als rest** rekent het verschil tot dat tafelproduct (bv. 56 − 51 = 5). Dat is wat een kind dat
   te ver springt vaak opschrijft.
5. **De rest vergeten** staat als gekende fout 0 ("er blijft wel iets over: 51 is geen getal van de tafel van 8"). In het
   foutvoorbeeld zit de meest typische fout (een rest groter dan de deler); de drie andere fouten zitten als afleiders in de keuze
   van f1 en als gekende fouten in elke invulstap.
6. **De namen verdelingsdeling en verhoudingsdeling** staan alleen in de woordenlijst (het doel noemt ze letterlijk). De
   gesproken uitleg zegt "eerlijk verdelen" en "groepjes maken".
7. **"rest 0"** bij een opgaande deling (d5, a6): het bord heeft een vak voor de rest, dus typt de leerling 0. De tekst na een
   juist antwoord zegt dat de deling opgaat en dat je ook 18 : 3 = 6 of 72 : 9 = 8 mag schrijven.
8. **Klasmomenten** bij k5, n6, d2, d6, d9 en f1, alleen bij stappen met een vraag. Het juiste antwoord bij de drie keuzes staat
   op plaats 2 (k5), 1 (d9) en 3 (f1); de opties zijn ongeveer even lang.
9. **Contexten**: knikkers, koekjes, stickers, stiften, kastanjes; "juf" en "Lotte" zijn verzonnen.

## Na de nakijkronde (17 december 2026)

De nakijker vond geen fouten en twaalf punten. Per punt wat er veranderde:

| # | Punt | Wat er veranderde |
|---|---|---|
| 1 tot 4 | Uitleg en hints die het antwoord weggeven | Alle 56 gekende fouten en alle hints nagelopen: een gekende fout en hint 1 en 2 noemen nooit het antwoord van deze of de volgende vraag. Herschreven: d2 (4, 6, 15), d3 (hint 2, 1), d4 (hint 2), d6 (35, hint 2: "stop bij het laatste getal dat niet meer is dan 45"), d7 (5, 7, 42, hint 2), d8 (hint 1), f2 (6, hint 2), a1, a3, a5, a7 (te weinig: "je stopte te vroeg"; te veel: "tel alleen de sprongen die niet voorbij ... gaan"; het tafelgetal: "hoeveel sprongen van 8 zijn dat?"; hint 2: "zeg de tafel op ... stop voor je voorbij ... gaat, tel dan je sprongen"), a6 (hint 2). De laatste hint geeft telkens de uitwerking. |
| 5 | d3, fout 5 | "5 is het aantal volle doosjes: het quotiënt. Hier vraag ik hoeveel koekjes overblijven, buiten de doosjes." |
| 6 | d6 (nu d7) en f2, fout 3 | Geschrapt, net als de andere fouten "quotiënt en rest verwisseld" in een quotiëntstap (d2 2, a1 3, a3 1, a7 9): ze bevestigden het antwoord van de volgende stap. In de plaats: het deeltal overgenomen (d7 45, f2 38). Het verwisselen blijft een gekende fout bij elke reststap. |
| 7 | Brug "elke sprong is één rondje" | Staat nu in d6 (eerst d5), vóór de vraag naar het tafelgetal; d7 zegt "tel de sprongen: dat zijn de rondjes". |
| 8 | n5 te abstract | In de uitleg "4 × 4 = 16. Dan blijven er 23 − 16 = 7 knikkers over", en op het bord in roze "4 zakjes: 23 − 16 = 7 over". |
| 9 | Opgaande deling | Nieuwe stap d5 in Doe mee: er komt 1 koekje bij, 18 : 3 = 6, de leerling geeft de rest (0), met gekende fouten "geen", "niets", 2, 3 en 6. Bij a6 ook "geen" en "niets" ("Juist gedacht: er blijft niets over. Typ dat als een getal."). De les telt nu 32 stappen; Doe mee 9. |
| 10 | Zekerheidsvraag in Alleen | Alleen nog bij de quotiëntstappen (a1, a3, a5, a7). |
| 11 | k4 | De namen verdelingsdeling en verhoudingsdeling uit de uitleg; ze blijven in de woordenlijst. |
| 12 | Bord en verantwoording | Het getal 45 staat een rij lager, met een langer geel streepje. "Deeltal dicht bij 100" vervangen door "het grootste deeltal van de les". |

Ook gedaan (algemeen punt D): de opties van k5 ("3 volle zakjes", "3 knikkers zonder zakje", "3 knikkers in elk zakje") en d9
("Er blijven 3 stickers over", "Elk kind krijgt 3 stickers", "3 kinderen krijgen geen sticker") zijn nu even lang en even
gebouwd. De stappen van 45 : 7 heten nu d6 tot d9 (eerst d5 tot d8). De bewust-fout-lijst bleef gelijk.

## Wat een nakijker zeker moet nakijken

- De nieuwe stap d5 (18 : 3, er komt 1 koekje bij): is het voor een kind duidelijk dat de 2 losse koekjes en het nieuwe samen het
  6de doosje vullen? En klopt het dat de vraag "hoeveel blijven er over" met 0 beantwoord wordt, terwijl er "rest ?" op het bord
  staat?
- De herschreven gekende fouten in een quotiëntstap ("je stopte te vroeg", "tel alleen de sprongen die niet voorbij ... gaan"):
  helpen ze genoeg, nu ze het antwoord niet meer noemen?
- Een kind dat in een quotiëntstap de rest typt, krijgt nu de gewone hint (de gekende fout is geschrapt, zie punt 6).
- De langere uitleg van k2, n5 en d6 (hardop denken in één stap).
- Op een echt toestel: de 23 knikkers in k1 en de 20 in k2 (43 elementen in twee stappen): duurt het tekenen niet te lang?
