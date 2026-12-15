# Feedbackhulp

Een losstaande pagina naast Boosterz: na een examen maakt een leerkracht per leerling feedback, feed-up en feed-forward, kijkt die na en plakt ze in Smartschool. Live op https://thomasteamict.github.io/Boosterz/feedbackhulp/.

## Stand van zaken (bijgewerkt 15 december 2026)

| Wat | Stand |
|---|---|
| Eerste versie voor Engels 3de graad (klas 5 BIO van Lies, Gemeentelijke Technische Tuinbouwschool Merchtem) | Live sinds 15 december 2026 |
| Per luik kopiëren, naast alles samen kopiëren | Live sinds 15 december 2026 |
| Algemene versie: een vak maken uit een leerplan (pdf of Word), delen als bestand, een examen koppelen | Live sinds 15 december 2026 |
| Testen met een echte klas en met een tweede vak | Wacht op Thomas en Lies |
| Engels is ingebouwd met het leerplan III-Eng-d van KOV; de school is gemeentelijk (vaak OVSG) | Open vraag aan Lies: welk leerplan volgt de school? Een ander leerplan kan ze als eigen vak opladen |
| Een label per deel (kolom Deel, bv. KENNIS) bij een eigen vak | Idee, niet gebouwd: de tool toont de code in kleine letters |
| Criteria per schrijftaak | Idee, niet gebouwd |

## Beslissingen van de eigenaar

- Het schrijfkader van de school ligt vast: feedback = resultaat (taak), feed-up = doelen (proces), feed-forward = strategieën (zelfregulatie).
- De leerkracht ziet de namen; naar de AI gaan alleen tekst en punten, zonder naam.
- Een leerplan kies je door de pdf op te laden, één keer per vak (geen ingebouwde lijst: de leerplannen van de netten mogen we nog niet verspreiden, zie `docs/LEERPLANNEN.md`).
- Het examen dat je koppelt, is het lege examen of de versie met verbetersleutel, geen examens van leerlingen.
- De algemene versie is eerst voor de school van Lies (hetzelfde schrijfkader).
- Zonder AI-sleutel blijft alles werken, behalve het koppelen van een examen en de voorstellen in leerlingtaal.

## Waar het staat

| Wat | Waar |
|---|---|
| De pagina (gebouwd) | `public/feedbackhulp/index.html`, met `xlsx.mini.min.js` (SheetJS 0.18.5, leest ook Word), `pdf.min.mjs` en `pdf.worker.min.mjs` (pdf.js legacy, laadt pas bij een pdf) |
| De bronnen | `tools/feedbackhulp/`: `head.html`, `body.html`, `engine.js` (rekenkern), `app.js` (scherm) |
| Bouwen | `python3 tools/feedbackhulp/build.py` |
| Het sjabloon | `public/feedbackhulp/sjabloon-toetsmatrijs.xlsx`, gemaakt met `python3 tools/feedbackhulp/maak-sjabloon.py` |
| Test van de rekenkern | `node tools/feedbackhulp/test-generiek.cjs` (verzonnen gegevens) |

De map valt buiten ESLint en buiten de bundel van Boosterz. De service worker bewaart deze bestanden niet vooraf.

## Hoe het werkt

1. **Vak.** Een vak is een leerplan met zijn doelen: code, officiële tekst, "Het doel is dat je …" (leerlingtaal) en eventueel een eigen aanpak. Engels zit ingebouwd, met eigen regels die vraagtype en onderwerp aan een onderdeel koppelen. Een eigen vak maak je uit een leerplan: de tool leest de pdf of het Word-bestand, haalt de doelen eruit (met AI, aangevuld met wat ze zelf vindt aan codes zoals "LPD 3") en controleert met een script of elke doeltekst letterlijk in het leerplan staat. Vakken blijven in de browser en gaan naar een collega als `.json`-bestand.
2. **Matrijs.** Eén rij per vraag: Vraag, Type, Onderwerp, Denkniveau (RTTI), Leerplandoel, Deel, Max punt, dan één kolom per leerling. Bij een eigen vak is een onderdeel het onderwerp zoals de leerkracht het typte; hetzelfde onderwerp op twee denkniveaus wordt apart bekeken.
3. **Examen (optioneel).** De AI krijgt de tekst van het examen (namen eruit) en de vragen van de matrijs, en geeft per vraag terug wat er gevraagd werd en hoeveel punten het examen vermeldt. De feed-up zegt dan bijvoorbeeld "Bij vraag 9 moest je de hoofdgedachte in één zin uitleggen." De controle meldt verschillen in punten en vragen die niet gevonden werden.
4. **Tekst.** Hooguit twee sterke en twee zwakke onderdelen, wat bijna iedereen fout had apart voor de klas. Feed-forward: eerst de aanpak van het doel, anders een aanpak per denkniveau uit het schrijfkader. AI maakt de tekst alleen vlotter en een script kijkt na dat geen cijfer verdwijnt.

## Tests

- `node tools/feedbackhulp/test-generiek.cjs`: een algemeen vak, codes koppelen, controles, examencontext.
- Buiten de repo (met echte klasgegevens, dus niet in de repo): een regressietest die nagaat dat Engels exact dezelfde teksten geeft als voor de ombouw, en browsertests met een nagebootste AI (vak uit het KOV-leerplan, delen en openen, examen koppelen, geen namen naar de AI, 390 pixels breed).
