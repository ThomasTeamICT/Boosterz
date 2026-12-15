# Feedbackhulp

Een losstaande pagina naast Boosterz: na een examen maakt een leerkracht per leerling feedback, feed-up en feed-forward, kijkt die na en plakt ze in Smartschool. Live op https://thomasteamict.github.io/Boosterz/feedbackhulp/.

## Stand van zaken (bijgewerkt 15 december 2026)

| Wat | Stand |
|---|---|
| Eerste versie voor Engels 3de graad (klas 5 BIO van Lies, Gemeentelijke Technische Tuinbouwschool Merchtem) | Live sinds 15 december 2026 |
| Per luik kopiëren, naast alles samen kopiëren | Live sinds 15 december 2026 |
| Algemene versie: een vak maken uit een leerplan (pdf of Word), delen als bestand, een examen koppelen | Live sinds 15 december 2026 |
| Herwerking van de algemene versie (zie "Herwerking van 15 december" hieronder) | Live sinds 15 december 2026 |
| Het examen koppelen met een echte AI | Alleen getest met een nagebootste AI: de eerste echte run doet Lies met het lege examen |
| Testen met een echte klas en met een tweede vak | Wacht op Thomas en Lies |
| Engels is ingebouwd met het leerplan III-Eng-d van KOV; de school is gemeentelijk (vaak OVSG) | Open vraag aan Lies: welk leerplan volgt de school? Een ander leerplan kan ze als eigen vak opladen |
| Een eigen naam per deel (kolom Deel) bij een eigen vak | Niet nodig: de tool neemt het woord uit de matrijs over ("Kennis", "Vaardigheden") |
| De AI laten voorstellen welk leerplandoel bij welk onderdeel hoort | Idee, niet gebouwd: de leerkracht kiest het in "Koppeling met het leerplan" |
| Criteria per schrijftaak | Idee, niet gebouwd |

## Beslissingen van de eigenaar

- Het schrijfkader van de school ligt vast: feedback = resultaat (taak), feed-up = doelen (proces), feed-forward = strategieën (zelfregulatie).
- De leerkracht ziet de namen; naar de AI gaan alleen tekst en punten, zonder naam.
- Een leerplan kies je door de pdf op te laden, één keer per vak (geen ingebouwde lijst: de leerplannen van de netten mogen we nog niet verspreiden, zie `docs/LEERPLANNEN.md`).
- Het examen dat je koppelt, is het lege examen of de versie met verbetersleutel, geen examens van leerlingen.
- De algemene versie is eerst voor de school van Lies (hetzelfde schrijfkader).
- Zonder AI-sleutel blijft alles werken, behalve het koppelen van een examen en de voorstellen in leerlingentaal.

## Waar het staat

| Wat | Waar |
|---|---|
| De pagina (gebouwd) | `public/feedbackhulp/index.html`, met `xlsx.mini.min.js` (SheetJS 0.18.5, leest ook Word), `pdf.min.mjs` en `pdf.worker.min.mjs` (pdf.js legacy, laadt pas bij een pdf) |
| De bronnen | `tools/feedbackhulp/`: `head.html`, `body.html`, `engine.js` (rekenkern), `app.js` (scherm) |
| Bouwen | `python3 tools/feedbackhulp/build.py` |
| Het sjabloon en het voorbeeld | `public/feedbackhulp/sjabloon-toetsmatrijs.xlsx` (leeg, voor elk vak) en `voorbeeld-toetsmatrijs-engels.xlsx` (ingevuld examen Engels, zonder leerlingen), gemaakt met `python3 tools/feedbackhulp/maak-sjabloon.py`; daarna de formules laten doorrekenen |
| Test van de rekenkern | `node tools/feedbackhulp/test-generiek.cjs` (verzonnen gegevens) |

De map valt buiten ESLint en buiten de bundel van Boosterz. De service worker bewaart deze bestanden niet vooraf.

## Hoe het werkt

1. **Vak.** Een vak is een leerplan met zijn doelen: code, officiële tekst, "Het doel is dat je …" (leerlingentaal) en eventueel een eigen aanpak. Engels zit ingebouwd, met eigen regels die vraagtype en onderwerp aan een onderdeel koppelen. Een eigen vak maak je uit een leerplan: de tool leest de pdf of het Word-bestand, haalt de doelen eruit (met AI, aangevuld met wat ze zelf vindt aan codes zoals "LPD 3") en controleert met een script of elke doeltekst letterlijk in het leerplan staat. Vakken blijven in de browser en gaan naar een collega als `.json`-bestand.
2. **Matrijs.** Eén rij per vraag: Vraag, Type, Onderwerp, Denkniveau (RTTI), Leerplandoel, Deel, Max punt, dan één kolom per leerling. Bij een eigen vak is een onderdeel het onderwerp zoals de leerkracht het typte; hetzelfde onderwerp op twee denkniveaus wordt apart bekeken. Heeft de matrijs geen kolom Leerplandoel, dan kiest de leerkracht het doel per onderdeel in "Koppeling met het leerplan" (bewaard per matrijs en per vak). De tool onthoudt met welk vak een matrijs gebruikt werd.
3. **Examen (optioneel).** De AI krijgt de tekst van het examen (namen eruit) en de vragen van de matrijs, en geeft per vraag terug wat er gevraagd werd en hoeveel punten het examen vermeldt. De feed-up zegt dan bijvoorbeeld "Bij vraag 9 moest je de hoofdgedachte in één zin uitleggen." De controle meldt verschillen in punten en vragen die niet gevonden werden.
4. **Tekst.** Hooguit twee sterke en twee zwakke onderdelen, wat bijna iedereen fout had apart voor de klas. Feed-up: alleen de onderdelen waarvan het doel een omschrijving in leerlingentaal heeft; twee lange doelen komen in twee zinnen. Feed-forward: eerst de aanpak van het doel, anders een aanpak per denkniveau uit het schrijfkader, telkens met het onderwerp vooraan ("Voor Klimaten: …"). AI maakt de tekst alleen vlotter en een script kijkt na dat geen cijfer verdwijnt.
5. **Namen.** Voor iets naar de AI gaat (een tekst vlotter maken, het examen, de vraaglijst uit de matrijs), haalt `zonderNamen` de namen uit de matrijs eruit: hele woorden, zoals getypt, met beginhoofdletter of in hoofdletters, en elk deel van een naam apart ("Peeters, Jan", "Marie-Anne"), behalve tussenvoegsels zoals "De" en "Van". Accenten worden eerst gelijkgetrokken. Wat de filter niet kan: een naam die anders gespeld is dan in de matrijs, of een roepnaam die er niet in staat.
6. **Late antwoorden.** Elke keer dat een matrijs (opnieuw) gelezen wordt, gaat een teller omhoog. Een AI-antwoord van een vorige ronde wordt niet meer gebruikt.

## Herwerking van 15 december 2026

Een doorlichting van de algemene versie, met Fable als hoofdsessie. Wat veranderde:

- **Teksten voor een algemeen vak.** Zinnen die alleen bij een taalvak passen, zijn uit de algemene weg ("moeilijkere teksten en schrijfopdrachten", "woorden en regels"). Geen dubbele raad meer over hetzelfde denkniveau. De feed-up noemt alleen onderdelen die bij het genoemde doel horen.
- **Verkeerd vak.** De tool meldt het als een matrijs niet bij het gekozen vak past (codes die niet bij het vak staan, of vragen die Engels niet herkent), met een knop naar de keuzelijst. Wisselen van vak vraagt bevestiging als er al werk is, en stelt dan alle teksten opnieuw op.
- **Engels** herkent nu ook luisteren en spreken (LPD 2 en LPD 3). Voor de twee bestaande matrijzen (die van Lies en het ingevulde sjabloon) geeft Engels exact dezelfde teksten als voordien: een regressietest bewaakt dat. Bewust anders in randgevallen: een onderdeel hoort bij het leerplandoel met de meeste punten (vroeger: dat van de eerste vraag), de feed-up noemt alleen onderdelen met een doel, en bij meer dan drie delen somt de feedback de percentages per deel niet meer op.
- **Review.** Een aparte reviewer keek de wijzigingen na op privacy en correctheid. Opgelost: namen in de vraaglijst van het examen, naamvormen die de filter miste, een laat AI-antwoord na een ander vak, de uitleg uit het examen bij het verkeerde onderdeel, een vak van een collega dat stil een eigen vak overschreef.
- **Namen als hele woorden.** Vroeger werd "Fie" ook in "geografie" vervangen; nu niet meer.
- **Schermen.** Compacter vakscherm (officiële tekst als gewone tekst, velden naast elkaar), de koppeling toont waar elk doel over gaat en welke vragen bij een onderdeel horen, opmerkingen in de controle hebben een knop naar de plek waar je ze oplost, de examenlijst werkt op een smal scherm.
- **Sjabloon.** Een leeg sjabloon voor elk vak, met het voorbeeld Engels ernaast.
- **Fouten opgelost.** Na "Vak bewaren" vanuit het werkscherm bleef het vakscherm staan. Een leeg sjabloon gaf de verkeerde foutmelding. Een AI-antwoord dat laat terugkwam, kon in een andere matrijs of een ander vak terechtkomen.

## Tests

- `node tools/feedbackhulp/test-generiek.cjs`: een algemeen vak, codes koppelen, controles, verkeerd vak, examencontext, doelen uit een leerplantekst.
- Buiten de repo (met echte klasgegevens, dus niet in de repo): een regressietest die nagaat dat Engels exact dezelfde teksten geeft als voor de ombouw, en browsertests met een nagebootste AI (vak uit het KOV-leerplan, delen en openen, examen koppelen, geen namen naar de AI, 390 pixels breed).
