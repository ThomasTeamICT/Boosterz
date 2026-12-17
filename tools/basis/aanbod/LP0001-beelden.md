# Beelden voor de bordles LP0001 'Eerst in de buik, dan geboren'

Bordles: `public/basis/aanbod/LP0001/eerst-in-de-buik.json`. Elk beeld komt als `<sleutel>.webp` in
`public/basis/aanbod/LP0001/beelden/` (bv. `public/basis/aanbod/LP0001/beelden/baby-bedje.webp`). Zolang een beeld
ontbreekt, schrijft het bord de alt-tekst in krijt.

Geen enkel bestaand beeld past: de vier vorige kleuterlessen tonen dieren en planten, deze les toont mensen en
babyspullen. Nieuw te maken: 10 prenten.

**Stand: nog geen enkele prent** (17 december 2026).

## Gemeenschappelijke stijlregel (voor elke prent dezelfde)

> Flat vector illustration in one consistent style for the whole set, matching friendly hand-drawn chalkboard hands:
> soft flat colours, a subtle soft shadow, thin dark outline, simple rounded shapes. One single subject, centred, seen from
> the front or the side so it is instantly recognisable for toddlers (2.5 to 4 years old). Friendly, calm, not scary, no
> extra details or background scenery. Transparent background, square 1024×1024, no text, no letters, no numbers.

Voor elke prent met een mens erbij komt daar nog bij:

> The people are generic cartoon figures, not real or recognisable persons. Everyone is fully and simply dressed, in a
> calm, natural pose. Vary skin tone and hair across the set (light, medium and dark skin; different hair colours and
> styles), as the lesson plan asks for diversity.

## Beelden

| Sleutel | Herkomst | Alt-tekst (op het bord) | Beschrijving voor de beeldgenerator |
|---|---|---|---|
| `baby-bedje` | nieuw | een baby in een bedje | A small baby sleeping peacefully on its back in a simple wooden baby cot (crib), covered up to the chest with a soft blanket, side view slightly from above so the baby's face is clearly visible; medium-brown skin, little dark hair. Clearly a very young baby, not a toddler. |
| `baby-drinkt` | nieuw | een baby die drinkt uit de fles | A small baby in a light-coloured babygrow, held half upright in the crook of an adult's arm, drinking milk from a baby bottle that the adult's hand holds; side view, the bottle with white milk clearly visible. Light skin, fair hair. Of the adult only the arm and the hand are in the picture (no face, no body). The bottle is never propped up without a hand. Clearly a baby, not a toddler. |
| `zwangere-mama` | nieuw | een baby in de buik van de mama | A pregnant woman, fully dressed in a simple long top and trousers, standing in a calm pose, side view with the face turned slightly towards the viewer, both hands resting gently on her big round belly; dark skin, short curly black hair. On the belly, a simple light outline (like a soft see-through window, the same symbol as `varken-dik` in LP0087) shows one small curled-up baby. Simple, safe and gentle: no anatomy, no organs, no navel, no bare skin of the belly; just a "baby in the belly" symbol for toddlers. |
| `baby-geboren` | nieuw | de baby is geboren | The same woman as `zwangere-mama` (same clothes, skin and hair), now with a normal flat belly, standing and holding a newborn baby wrapped in a soft blanket in her arms, looking at the baby and smiling; side view with the face turned slightly towards the viewer. The baby's face is visible. No window, no belly symbol. Must clearly read as "the baby is now outside the belly". |
| `peuter-speelt` | nieuw | een peuter die speelt | A toddler of about two and a half years old, dressed in a T-shirt and trousers and small shoes, sitting on the floor and building a small tower of three or four big coloured toy blocks; front view. Medium skin, brown hair in two small bunches or short hair. Clearly older and bigger than the babies: sits up straight and plays with its hands. |
| `rompertje` | nieuw | een klein rompertje | One single small baby bodysuit (onesie, "babygrow" without feet) in a soft pastel colour with a little simple pattern (stars or dots), laid flat, front view. No baby in it, no hanger. Next to it, for scale, one tiny baby sock, so that the bodysuit clearly reads as newborn size. Must clearly look like tiny baby clothing. |
| `blokken` | nieuw | een toren van blokken | A small tower of four big toy building blocks in different bright colours (red, yellow, blue, green) stacked on top of each other, front view. No child, no hands. |
| `zwangere-vrouw` | nieuw | een vrouw met een dikke buik | A different pregnant woman from `zwangere-mama`, fully dressed in a simple dress or tunic, standing in a calm pose, side view so that her big round belly is clearly visible, one hand resting on the belly; light skin, long red or blond hair. No window, no symbol on the belly: just a woman with a clearly round pregnant belly. Must look clearly different in belly shape from `vrouw`. |
| `vrouw` | nieuw | (keuzeknop "Een vrouw zonder dikke buik") | A woman with a slim, flat belly, fully dressed in a simple top and trousers, standing in a calm pose, side view with the face turned slightly towards the viewer, arms relaxed along the body; medium-brown skin, long black hair in a ponytail. Same size and pose as `zwangere-vrouw`, so that the only clear difference is the belly. |
| `man` | nieuw | (keuzeknop "Een man") | A man with a slim, flat belly, fully dressed in a simple T-shirt and trousers, standing in a calm pose, side view with the face turned slightly towards the viewer, arms relaxed along the body; light-brown skin, short dark hair, a short beard. Same size and pose as `zwangere-vrouw` and `vrouw`. Not a big belly: he must never look as if he could be pregnant. |

`vrouw` en `man` staan niet op het bord maar alleen op een keuzeknop ("Een vrouw zonder dikke buik", "Een man", stap r4); de knop toont ook
het woord, dus ze hebben geen eigen alt-tekst in het lesbestand. Ook op keuzeknoppen, naast hun plaats op het bord:
`zwangere-mama` ("De baby in de buik", "In de buik", "In de buik van de mama"), `baby-geboren` ("De baby die geboren is",
"Buiten de buik"), `baby-bedje` en `peuter-speelt` ("De baby", "De peuter"; ook als klein teken op de matjes in d3) en
`zwangere-vrouw` ("Een vrouw met een dikke buik").

**Eén mama, twee prenten.** `zwangere-mama` en `baby-geboren` tonen dezelfde vrouw: eerst met de baby in de buik, daarna met
de baby in haar armen. Zo zien de kinderen de volgorde van het lesplan (baby in de buik → baby geboren) bij één persoon. Maak
`baby-geboren` na `zwangere-mama` en met die prent als voorbeeld.

**Drie personen voor 'Wie heeft een baby in de buik?'.** `zwangere-vrouw`, `vrouw` en `man` staan samen als keuze (r4). Maak
ze na elkaar, even groot en in dezelfde houding, zodat alleen de buik het verschil maakt. `zwangere-vrouw` krijgt bewust geen
venster op de buik: de kinderen moeten de zwangere vrouw herkennen aan de dikke buik, zoals het ik-doel vraagt.

**Baby's en peuter.** `baby-bedje` en `baby-drinkt` moeten duidelijk baby's zijn (liggen, klein, geen schoenen) en
`peuter-speelt` duidelijk een peuter (zit rechtop, speelt met de handen): de les vraagt in d4 en d6 "de baby of de peuter?".

**Lange alt-teksten.** "een baby in de buik van de mama" en "een baby die drinkt uit de fles" zijn de langste. De speler
breekt die tekst in regels en schrijft hem zo nodig kleiner (`kaderRegels` in `src/lib/bordles/vormen.ts`). Nog na te kijken
in de browser zonder prenten, vooral in d3 (prenten van 90 breed) en r3 en r5 (110 breed).
