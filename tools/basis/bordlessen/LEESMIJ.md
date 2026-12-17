# Gereedschap voor de bordlessen wiskunde

Deze map hoort bij het rekenpakket (`docs/basisonderwijs/REKENPAKKET.md`). Per les `<id>`:

- `maak/<id>.py`: de generator. `python3 -I -B tools/basis/bordlessen/maak/<id>.py` rekent elke som, elke antwoordsleutel en
  elke gekende fout na en schrijft `public/basis/bordlessen/<id>.json`. Een les wijzig je hier, nooit in het json-bestand
  (alleen "Cijferend optellen" heeft geen generator). Twee keer draaien geeft hetzelfde bestand.
- `<id>.md`: de verantwoording (doelen, opbouw, keuzes, wat de nakijkronde veranderde).
- `<id>.bewust-fout.json`: de rekenzinnen die met opzet fout zijn (het werk van het kind in "Zoek de fout"); mag ontbreken.
- `bord.py`: de gedeelde bouwstenen voor de generators (bord, kolommen, kleuren per begrip, stappen en vragen); de uitleg staat
  bovenaan dat bestand. Bouwstenen die maar één les gebruikt (positietabel, getallenlijn, breukstrook, staartdeling), staan
  in de generator van die les.

Na een wijziging: de generator, `npx vitest run src/lib/basis/bordlessen.test.ts` (lesformaat, dekking per doel, rekencontrole,
gekende fouten), de bordkijker hieronder met `--streng`, en `tests/basis/bordlessen.mjs` (elke les als leerling in de browser).

## De bordkijker (`toon.mjs`)

Een bordles is data. Met de bordkijker zie je elke bordstand van een les als beeld en laat je hem automatisch nakijken, zonder de app te bouwen of een server te starten. Bedoeld voor wie een nieuwe bordles schrijft (zie `docs/basisonderwijs/REKENPAKKET.md` § 2 en § 3).

### Draaien

```bash
node tools/basis/bordlessen/toon.mjs <les> <uitmap> [--streng]
```

- `<les>`: een pad naar een lesbestand (`public/basis/aanbod/LP0094/van-zaadje-tot-plant.json`) of de id van een les in `public/basis/bordlessen/` (`cijferend-optellen`).
- `<uitmap>`: wordt aangemaakt. Bestaande png-bestanden en `rapport.txt` erin worden overschreven, niets anders wordt gewist.
- `--streng`: ook een waarschuwing geeft dan exitcode 1. Een fout doet dat altijd.
- Nodig: `playwright-core` (staat in de repo) en Chromium; `PW_CHROMIUM` wijst ernaar (standaard `/opt/pw-browsers/chromium`).

### Wat je krijgt

- `NN-<fase>-<stap>.png`: het bord (600 op 500) met eronder het stap-id, het deeldoel, de uitleg en wat de stap vraagt (label en antwoord, de opties met een vinkje bij de juiste, de waaromvraag, het klasmoment). NN telt over de hele les. De instapvraag heet fase `instap`.
- Heeft de stap een tekst met `verborgenTot` die nog verborgen is, dan zijn er twee beelden: `…-voor.png` (met de plaatshouder, standaard een onderstreepte `?`) en `…-na.png` (opgelost).
- `overzicht-1.png`, `overzicht-2.png`, ...: telkens 6 stappen (3 naast elkaar, 2 rijen) met het stap-id en de eerste 150 tekens van de uitleg. Bij een stap met voor en na staat het bord "opgelost" (`· opgelost` bij het stap-id).
- `rapport.txt`: per stap het id, het aantal elementen op het bord en de meldingen, en onderaan een samenvatting.

Wat op het bord staat, volgt de speler: binnen een fase blijft alles van de vorige stappen staan (gedimd als de stap zelf tekent), een `vervangt` laat elementen verdwijnen, en elke fase begint met een leeg bord.

### De meldingen

| Melding | Betekenis |
|---|---|
| FOUT: valt buiten het bord | De tekst of de prent ligt (deels) buiten 0 tot 600 bij 0 tot 500. De leerling ziet hem niet. |
| WAARSCHUWING: buiten de veilige zone | De inkt komt dichter dan 10 eenheden bij de rand van het bord. |
| WAARSCHUWING: overlapt | Twee zichtbare teksten liggen over elkaar. Het percentage is het deel van de kleinste tekst dat overlapt. |
| WAARSCHUWING: staat over prent | Een tekst ligt over een prent heen. |
| WAARSCHUWING: "vervangt" wijst naar ... | Een element vervangt een id dat op dat moment niet (meer) op het bord staat: een typfout, of een element dat al eerder vervangen is. |

Een melding met `[alleen voor]` of `[alleen na]` geldt maar voor één van de twee bordstanden van die stap.

#### Hoe de drempels gekozen zijn

Gemeten wordt met `getBBox()` in de pagina. Dat is de regelhoogte van het lettertype, en een krijtglyph is lager dan dat.

- **Overlap tussen teksten en tekst over een prent:** de rechthoek wordt verticaal 15 % boven en onder ingekort, zodat regels die net onder elkaar staan niet tellen. Het is een overlap als meer dan 15 % van de kleinste rechthoek (bij een prent: van de tekst) gedekt is. Een prent is de volledige vierkante plek (`breedte` op `breedte`), ook als het beeld er met marge in zit.
- **Buiten het bord:** de volle breedte van de rechthoek en, verticaal, de inkt.
- **Veilige zone:** op de inkt (de rechthoek verticaal 25 % boven en onder ingekort; een cijfer vult ongeveer de middelste helft van de regelhoogte), met 10 eenheden speling aan elke kant (x 10 tot 590, y 10 tot 490). Een strengere zone (x 20 tot 580, y 30 tot 480) gaf 48 waarschuwingen op de goedgekeurde les `cijferend-optellen`, voor kopjes op y 24 en een plusteken op x 14 die er prima uitzien. Wil je strenger kijken, pas dan `VEILIG` bovenaan `toon.mjs` aan.
- Een tekst die enkel uit spaties bestaat tekent niets en telt niet mee.

### Wat de kijker niet nadoet

- **De hand en de animatie:** je ziet alleen de eindstand van elke stap, niet de volgorde waarin de hand tekent, niet de krijtstof en niet het wijzen (`wijsNaar`).
- **De ruwe krijtlijn:** lijnen zijn netjes getekend. Plaats, grootte en tekst kloppen; kleine verschillen in de lijn niet.
- **De gedimde overgang:** de oudere stappen staan op vaste 0,38 doorzichtigheid, zonder de overgang.
- **Het antwoordverloop:** je ziet alleen voor en na een invulstap, niet de foute pogingen, hints of gekende fouten. De stap onder het bord toont enkel het label en het juiste antwoord.
- **Het lettertype voor symbolen:** het krijtschrift (Patrick Hand, latin) is ingebed. Een teken dat daar niet in zit (bijvoorbeeld een wortelteken) valt terug op een ander lettertype, net als in de speler, maar de breedte kan een beetje afwijken van wat een toestel van een leerling toont.
- **Welke stap de leerling al deed:** een tekst met `verborgenTot` is opgelost als zijn invulstap eerder in de les staat; in de speler hangt dat af van wat de leerling gedaan heeft.
