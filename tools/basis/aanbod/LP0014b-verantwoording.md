# Verantwoording: bordles LP0014b 'Onderzoeken met je zintuigen'

Lesplan: `public/basis/go/lesplannen/LP0014b.json` (Zintuigen en hun bijhorende functie(s), 2,5-4 jaar, sha256
`8be26b54…29dc5f`).
Manifest: `public/basis/aanbod/LP0014b.json`. Bordles: `public/basis/aanbod/LP0014b/zintuigen-onderzoeken.json` (27 stappen
in vier fases, 9 keuzes). Prenten: `tools/basis/aanbod/LP0014b-beelden.md`. Geschreven op 17 december 2026, op dezelfde
manier als de pakketten bij LP0065, LP0074, LP0087 en LP0094; de keuzes hieronder zijn eigen beslissingen. Uit LP0074
komen twee prenten (`steen`, `waterdruppel`), uit LP0017 één (`banaan`, daar nog te maken).

## Leerplandoelen (deel 2) en dekking

| Doel | Tekst in het lesplan | Gedekt in de bordles |
|---|---|---|
| WT.216 [begrijpen] | Herkennen bloed. Ik-doel: "Ik herken bloed." | k10, o6, w3 |
| WT.229 [begrijpen] | Herkennen de vijf zintuigen en bijbehorende lichaamsdelen. MIA: oog: zien, oor: horen, neus: ruiken, tong: proeven, huid: voelen. Ik-doelen: "Ik weet dat ik met mijn ogen kan zien" (en zo verder) | k2 tot k9, d1 tot d6, o1 tot o5, w1 tot w5 |
| WT.232 [gebruiken] | Lokaliseren de 5 zintuigen en de bijhorende lichaamsdelen op het lichaam(schema). Ik-doelen: "Ik duid mijn ogen, oren, neus, mond en huid aan." en "... aan op een tekening." | k4 tot k9 (op de prent `gezicht` en bij zichzelf), d1 tot d5 (klasmoment: bij zichzelf aanwijzen), w4, w5 |
| WT.235 [gebruiken] | Gebruiken hun zintuigen om prikkels in de omgeving te onderscheiden. MIA: verschillen in geluiden, beelden, geuren, gevoel en smaken | k1, k4, k6, k7, k8, o1 tot o5, w1 tot w3 |

Alle vier de leerplandoelen van het lesplan staan in het manifest en in minstens één stap; elke stap draagt minstens één
doelcode. De test `aanbodBestanden.test.ts` bevestigt dat elke doelcode van het onderdeel in een stap staat en omgekeerd.

**WT.235 maar gedeeltelijk, en dat is eerlijk zo.** Prikkels onderscheiden kan een kind alleen met echte prikkels: echt
horen, ruiken, proeven en voelen. Het bord kan alleen het zien echt laten gebruiken (o1: wat is rood?). Bij voelen (o2:
teddybeer of kei) en bij de voeldoos (o3 tot o5) verwoordt het bord wat de leerkracht in stap 2 voordoet ("Dit is hard en
glad", "Ik voel iets zachts") en laat het de kinderen daarover redeneren; het vervangt de voeldoos, de potjes, de
geurpotjes en de proeverij niet. Daarom draagt WT.235 alleen de stappen waar een verschil (rood en geel, zacht en hard,
ruw, een sterke geur, zoet) echt benoemd wordt.

**WT.232 op een tekening.** De prent `gezicht` is het lichaamsschema van het bord: de hand wijst er de ogen, het oor, de neus,
de mond en de wang op aan (k4 tot k8), en de kinderen wijzen ze daarna bij zichzelf aan. Het lesplan wil ook "het juiste
pictogram of fotokaartje bij ogen, oren, neus, tong of huid plaatsen": dat doet de leerkracht met echte kaartjes.

**Wat de bordles eerlijk niet doet, en het lesplan dus zelf houdt.**

- stap 1 Verkennen: de echte doos met blokken in de kring. k1 en k2 vertellen dezelfde scène na als opstap ("Ik hoor
  rammel, rammel... Kijk! Er zitten blokken in. Mijn idee klopte."), maar de verwondering bij een echte doos kan het bord
  niet geven. Daarom steunt het manifest stap 1 niet.
- uit stap 2: echt voelen in de voeldoos, de potjes schudden en vergelijken (tik-tik en swoesh), de geurpotjes (citroen,
  munt, koffie, vanille), proeven (banaan en een zure smaak), de glanzende lepel en het potje met rood water. Het bord doet
  die stukken alleen voor of vat ze samen.
- alle vier de activiteiten van 'Trainen': het 'Luisterspel “Welk lichaamsdeel hoor je?”' heeft echte geluiden nodig
  (klappen, stampen, vingers knippen, tanden poetsen) die het bord niet maakt; 'Voelzak', 'Geurflesje' en 'Proeverij' (elk
  "– Welk lichaamsdeel gebruik je?") draaien om echt materiaal. Het manifest steunt geen enkele activiteit van 'Trainen'.
  De vraag die ze delen ("Welk lichaamsdeel gebruik je?") komt wel terug in de fase 'Welk zintuig heb je nodig?'.
- WT.216 bij een echt wondje: op het bord is "bloed herkennen" het herkennen van een rode druppel als teken voor bloed
  (k10, o6, w3). Bloed herkennen bij een echt klein wondje of prikje, zoals het lesplan vraagt, doet de leerkracht.
- de vastlegging (woordenweb, foto's, kennisboek, de pictogramkaartjes). De rij pictogrammen met "zien", "horen",
  "ruiken", "proeven" en "voelen" eronder (k4 tot k8, w1 tot w3) volgt wel de kernbegrippen van de vastlegging ("oog: zien,
  oor: horen, neus: ruiken, tong: proeven, huid: voelen, Het bloed"), maar ze vervangt de echte kaartjes niet.

## Welke stap van het lesplan elke fase steunt

| Fase van de bordles | Stappen | Steunt in het lesplan | Wat er letterlijk uit het lesplan komt |
|---|---|---|---|
| Kijk en luister | k1, k2 | stap 1 Verkennen (als opstap, niet geclaimd) | "Kijk eens. Hier staat een doos. Ik vraag me af wat erin zit."; "Ik weet het eigenlijk nog niet"; "Ik hoor rammel, rammel." ("Nu denk ik dat er iets hards in zit" werd "Ik denk: er zit iets in. Wat zou het zijn?", zie keuze 3); "Kijk! Er zitten blokken in. Mijn idee klopte."; "Eerst wist ik het niet. Ik luisterde." |
| | k3 | stap 1 en deel 1, Didactiek (misconcept) | "Ons lichaam kan ons helpen onderzoeken. We kunnen kijken, luisteren, ruiken, voelen en proeven."; "Vandaag onderzoeken we vijf zintuigen: zien, horen, ruiken, proeven en voelen." (letterlijk) |
| | k4 tot k8 | stap 2 Voorkeursinstructie; deel 2, Didactiek; doeloriëntatie | één zintuig per stap, telkens met een zintuigpictogram ("Visualiseer telkens het verkende zintuig met een zintuigpictogram"); de vaste zinnen "Ik zie met mijn ogen", "Ik hoor met mijn oren", "Ik ruik met mijn neus", "Ik proef met mijn tong", "Ik voel met mijn huid"; de voorbeelden van het lesplan: de rode bal ("Ik zie iets roods ... de bal is rond"), het belletje ("Waarmee kun je een belletje horen?"), de citroen ("Het is een sterke geur. Ik denk aan citroen."), de banaan ("ik proef iets zoets. Ik denk dat het banaan is."); "We ruiken niet allemaal precies hetzelfde. Dat kan." (k6, letterlijk uit stap 2, bij de citroen), de teddybeer ("Ik voel iets zachts", "met mijn hand ... ook eens tegen mijn wang"); "Laat leerlingen de zintuigen aanwijzen bij zichzelf" (Wijs je ogen maar aan) en "op een pop, prent, foto of lichaamsschema" (de prent `gezicht`) |
| | k9 | stap 2; deel 1 en 2, Didactiek | "Mijn huid zit over mijn hele lichaam!"; "Voelen gebeurt dus niet alleen met de handen. Laat leerlingen bijvoorbeeld voelen met hun hand, arm of wang" |
| | k10 | stap 2 (Bloed) en stap 3; deel 1, Didactiek | "Bloed zit in ons lichaam"; "Als we een wondje hebben, kunnen we soms een beetje bloed zien." (k10: "Als je een klein wondje of een prikje hebt, zie je soms een beetje bloed."); "onze huid beschermt ons lichaam"; "bij een klein wondje of prikje"; deel 1, Kennis: "Menselijk bloed is rood." |
| Welk zintuig heb je nodig? | d1 tot d6 | stap 4 Begeleid inoefenen | het raadspel "Welk zintuig heb je nodig?" met "Ik vertel wat ik wil ontdekken. Jullie zoeken de juiste zintuigkaart." en de opdrachten "Ik wil weten welke kleur de bal heeft.", "Ik wil weten welk geluid het belletje maakt.", "Ik wil weten hoe de citroen ruikt." (letterlijk), "Ik wil weten of de ... veer zacht is." en "Ik wil weten hoe de appel smaakt." (hier de teddybeer en de banaan, zie keuze 5); de zintuigkaarten worden de prenten op de knoppen |
| Samen onderzoeken | o1 | stap 2, Onderzoeken met onze ogen | "een rode bal ... een geel blok"; "Kijk goed. Raak nog niets aan. Gebruik alleen je ogen." |
| | o2 | stap 2, Onderzoeken met onze handen | de zachte teddybeer en de kei: "Dit is hard en glad." |
| | o3 tot o5 | stap 2, Alle zintuigen samen | "Ik kan meteen kijken ... Ik begin met voelen."; "Ik ruik een beetje houtachtig ... Misschien is het iets uit de natuur."; "Maak een voorspelling. Zeg: 'Ik denk dat...'" (klasmoment o4); "Aha! Het is een dennenappel. ... Door te voelen, luisteren en ruiken veranderde mijn idee."; "een voeldoos" (zie keuze 6) |
| | o6 | stap 2 en 3 (Bloed); Lesdoel | "Ik herken bloed."; "Laat leerlingen bloed herkennen in een eenvoudige en herkenbare context" |
| Wat weten we nu? | w1 tot w3 | stap 3 Terugkoppelen | "Leg de vijf zintuigpictogrammen in het midden."; "Met mijn ogen kon ik kleuren en vormen ontdekken."; "Met mijn oren kon ik geluiden horen."; "Mijn neus vertelt mij over geuren."; "Met mijn huid kon ik voelen of iets zacht, hard, glad of ruw was."; "onze huid beschermt ons lichaam en ... er [kan] bloed uit de huid komen wanneer we ons prikken of een wondje hebben"; "Met mijn mond kon ik smaken ontdekken." (hier: tong, zie keuze 2) |
| | w4, w5 | stap 5 Kleine lesafsluiting | het spel "Wijs aan!" met de vijf zinnen van het lesplan: "Ik voel aan het zand in de zandbak" (huid), "Ik ruik aan een sinaasappel" (neus), "Ik luister naar het belletje" (oren), "Ik proef een koekje" (mond), "Ik kijk naar de foto" (ogen; hier "een prent") |

Het manifest steunt stap 2, 3, 4 en 5; geen activiteit van 'Trainen' en niet de vastlegging (zie hierboven).

## Keuzes

1. **De woorden van het lesplan, steeds dezelfde.** Oog, oor, neus, tong, huid; zien, horen, ruiken, proeven, voelen; de
   vaste zinnen "Ik zie met mijn ogen" (enzovoort) uit deel 1 en 2. "Zintuigen" gebruikt de les zoals het lesplan tegen de
   kinderen ("Ons lichaam heeft verschillende zintuigen"). "Onderzoeken" en "Mijn idee klopte" komen uit stap 1 en 2.
2. **Proeven met de tong, niet met de mond.** Het lesplan wisselt: het leerplandoel, de MIA en de vastlegging zeggen
   "tong: proeven", stap 2, 3 en 4 zeggen "Onderzoeken met onze mond", "de mond-kaart", "Met mijn mond kon ik smaken
   ontdekken", en het ik-doel van WT.232 laat "mond" aanduiden. De bordles houdt één woord voor het zintuig: de tong. "Mond"
   komt alleen als plaats: "Hier is de mond van het kind. In de mond zit de tong." (k7), en in "Wijs aan!" ("Ik proef een
   koekje: wijs je mond aan", letterlijk uit stap 5). Het kind wijst dus de mond aan en noemt de tong (k7: "Wijs je mond maar aan", w5: "wijs je mond aan"); in het klasmoment
   van d5 steekt het de tong even uit ("Iedereen: steek je tong even uit.").
3. **Luid en stil voor geluid; zacht en hard alleen voor voelen.** Stap 3 zegt "Soms hoorde ik iets zachts en soms iets
   hards." Voorgelezen klinkt dat als voelen. Het lesplan zelf noemt elders "luid of stil" (deel 2, Didactiek); de bordles
   zegt bij geluid "Soms luid, soms stil" (w1) en gebruikt zacht, hard, glad en ruw alleen bij voelen. Daarom zegt k1 na
   "Ik hoor iets" ook niet "iets hards" (zoals stap 1), maar "Ik denk: er zit iets in. Wat zou het zijn?". Om dezelfde reden
   valt "licht" weg: in stap 2 betekent het "niet zwaar" (de teddybeer "is heel licht"), in deel 2 "niet donker"; de bordles
   zegt het nergens. Ook "rook" (verleden tijd van ruiken) valt weg: o5 zegt "Dan snuffelde ik met mijn neus".
4. **Het misconcept "De mens heeft 5 zintuigen".** De bordles zegt alleen "Vandaag onderzoeken we vijf zintuigen" (k3,
   letterlijk de formulering die het lesplan aanraadt), nooit "de vijf zintuigen" of "we hebben vijf zintuigen". Evenwicht en
   beweging komen niet aan bod; het lesplan vraagt er "geen extra leerinhoud van" te maken.
5. **Minder voorwerpen, die vaker terugkomen.** Om het aantal prenten redelijk te houden, gebruikt de les in het raadspel
   (stap 4) de voorwerpen die de kinderen al op het bord zagen: de teddybeer in plaats van "de bolster of veer" (d4), de banaan
   in plaats van de appel (d5). Beide komen uit stap 2 van het lesplan ("Ik voel iets zachts ... een teddybeer", "Ik denk dat
   het banaan is"). Het geel blok uit stap 2 wordt `blokken` (dezelfde prent als in de doos van k2). De kei is de bestaande
   prent `steen` uit LP0074 (een gladde grijze kei, zoals in stap 2: "hard en glad").
6. **Een voeldoos in plaats van een zak; de dennenappel voelt ruw.** Stap 2 ('Alle zintuigen samen') zegt over de
   dennenappel in de zak: "Ik voel iets zachts. Het is niet zwaar. Ik denk misschien aan een knuffel." Dat klopt
   vakinhoudelijk niet: een dennenappel voelt ruw en hard, niet zacht. De bordles laat de leerkracht daarom voelen: "Ik voel
   iets ruws. Het is niet zacht." (o3). Het luisteren ("Ik hoor bijna niets") valt weg, omdat het in de les niets
   onderscheidt. De zak wordt een doos (de prent `doos` uit k1), en heet "voeldoos", een woord van het lesplan zelf
   ("Stop deze in een voeldoos").
7. **Bloed, rustig en alleen herkennen.** Het lesplan zegt: "Gebruik bloed enkel als herkenbare context bij de huid ... Houd de
   focus op bloed herkennen en niet op de bloedsomloop of de functie van bloed." De les toont één rode druppel, zonder wonde,
   vinger of knie, en zegt "Bloed is rood. Bloed zit binnen in ons lichaam. Onze huid beschermt ons lichaam. Heb je een klein
   wondje of een prikje? Dan zie je soms een beetje bloed." (k10). De bloedvaten ("kleine buisjes") en het potje met rood
   water uit stap 2 laat ze weg: het potje is een "lijkt op bloed" dat op een prent verwart met echt bloed. Herkennen gebeurt
   in o6 met een keuze tussen een rode en een blauwe druppel.
8. **Afleiders.** Bij "Wat heb ik nodig?" (d1 tot d5) is de afleider altijd een zintuig dat voor die vraag zeker niets
   oplevert: de tong voor een kleur, de neus voor een geluid en voor zacht, de ogen voor een geur of een smaak. De neus
   is nooit afleider bij proeven, de ogen nooit bij zacht en de oren nooit bij zacht: het lesplan zegt dat ruiken en proeven
   samenwerken, een kind kan zeggen dat het ziet dat een teddybeer zacht is, en "zacht" kan voorgelezen ook "niet luid"
   betekenen. Bij een fout antwoord zegt de uitleg "Denk nog eens." als het antwoord niet op de prent te zien is, en "Kijk nog
   eens." alleen waar het wel te zien is (de kleur in o1, de rode druppel in o6). Ogen en oren staan nooit samen als knoppen (ze klinken
   voorgelezen bijna hetzelfde). De juiste knop staat eerst in d2, d4, o2 en o6, tweede in d1, d3, d5, o1 en o4.
9. **Geen antwoord op het bord.** In de keuzes van o1 en o6 heten de prenten "een bal" en "een rode druppel", zodat het bord
   zonder prenten het antwoord niet al opschrijft. Bij keuzes waar de hand het antwoord zou aanwijzen (o1, o2, o6), wijst ze
   niet.
10. **"Hier is ...": de hand wijst op het lichaamsschema.** In k4 tot k8 begint de uitleg met de plaats waar de hand op de prent
    `gezicht` wijst ("Hier zijn de ogen van het kind"). De les zegt nooit "de hand wijst", want "hand" is ook een lichaamsdeel
    in deze les.
11. **Klasmomenten** alleen bij de negen keuzes. Bij de vijf vragen van het raadspel is het klasmoment het aanwijzen bij
    zichzelf ("Iedereen: wijs je ogen aan."), zoals deel 2 vraagt ("Laat hen ... hun ogen, oren, neus, tong en huid
    aanduiden wanneer het zintuig of de functie genoemd wordt"). Het aanwijzen in k4 tot k9 en in "Wijs aan!" (w4, w5) staat in
    de uitleg, die voorgelezen wordt.
12. **Eén kleur, één betekenis.** Geel krijt: de woorden van de zintuigen (zien, horen, ruiken, proeven, voelen). Wit: het
    woord bloed.
13. **Lengte en vorm.** 27 stappen (10, 6, 6 en 5), één meer dan LP0074 en LP0087; vier fases (kijk, doe, doe, kijk). Alle keuzes
    staan in de doe-fases, zodat ze meetellen in de resultaten van de hoekstand.

## Voor de nakijker

- Lees elke uitleg hardop naast het bord. Let vooral op k4 tot k8 ("Hier zijn de ogen", "Hier is het oor", ...): de hand
  wijst naar een plek op de prent `gezicht` die er nog niet is. Zonder prent wijst ze in een kader met "een kind". Klopt de
  plaats als de prent er is? (Zie de beeldenlijst.)
- k9 heeft geen nieuw element; de hand wijst naar het pictogram `huid`. Is dat genoeg, of hoort er een prent van een heel
  kind bij ("over mijn hele lichaam")? Dat zou een zestiende prent zijn.
- o6: is "De blauwe druppel is water" goed genoeg? Water is in het echt kleurloos; op een prent tekent men het blauw (de
  prent `waterdruppel` uit LP0074 doet dat ook). Kan een kleuter van 2,5 jaar bloed "herkennen" aan een rode druppel, of is
  dat te mager voor WT.216? Het lesplan zelf laat bloed alleen benoemen bij een wondje of prikje.
- o2 en het voelen: de kinderen voelen op het bord niets. De keuze "Wat voelt zacht: de teddybeer of de kei?" steunt op wat
  ze in stap 2 echt voelden. Draagt o2 terecht WT.235, of hoort daar alleen WT.229?
- Stap 1 is niet geclaimd, hoewel k1 en k2 de scène van stap 1 bijna letterlijk naspelen. Terecht, of mag stap 1 erbij?
- k1 draagt WT.235 (een geluid horen: "Ik hoor iets"). Te ruim?
- "hard": voorgelezen kan het ook "luid" betekenen. Het staat alleen nog bij voelen (o2 en w3 "hard en glad", "zacht,
  hard, glad of ruw"). Volstaat dat?
- k8: "Ik voel aan de teddybeer: hij is zacht. Ik voel hem met mijn hand, en ook met mijn wang." Het voornaamwoord "hij/hem"
  voor de teddybeer klopt; is het voorgelezen duidelijk genoeg?
- Het leerdoel in de les vat de ik-doelen samen (in plaats van ze alle twaalf op te sommen) en zegt "tong", niet "mond".

## Na de nakijkronde (17 december 2026)

De punten van de nakijker, beslist door de hoofdsessie, zijn allemaal verwerkt:

- k10: geen vraag meer aan het kind: "Als je een klein wondje of een prikje hebt, zie je soms een beetje bloed." (w3 stelde
  geen vraag en bleef.)
- Tong en mond: het kind wijst de mond aan en noemt de tong (k7 en w5 "wijs je mond aan"); het klasmoment van d5 werd
  "Iedereen: steek je tong even uit." (keuze 2).
- d4: de afleider "Mijn oren" werd "Mijn neus" (prent `neus`), want "zacht" kan voorgelezen ook "niet luid" zijn; uitleg
  "Denk nog eens. Met mijn neus ruik ik. Of de teddybeer zacht is, voel ik met mijn huid." (keuze 8).
- "Wijs aan!" is gesplitst in w4 (oren, neus, huid) en w5 (mond, ogen), beide zonder `wijsNaar`, want de hand wees de hele
  tijd naar het oor; beide dragen WT.229 en WT.232. De les telt nu 27 stappen.
- o3 sprak zichzelf tegen ("Kijk, een voeldoos ... Ik kijk nog niet"): nu "Dit is een voeldoos. Er zit iets in. Ik kijk niet
  in de doos. Ik steek mijn hand erin en voel, met mijn huid."
- "Denk nog eens." bij een fout antwoord dat je niet door te kijken vindt (d1 tot d5, o2, o4); "Kijk nog eens." blijft in o1
  (de kleur) en o6 (de rode druppel). In k6 kwam bij de citroen uit stap 2: "We ruiken niet allemaal precies hetzelfde. Dat
  kan." (het lesplan vraagt rekening te houden met individuele verschillen).
- d6 noemt de eigenschap: "De kleur van de bal zie ik met mijn ogen. Het geluid van het belletje hoor ik met mijn oren. De
  geur van de citroen ruik ik met mijn neus. Of de teddybeer zacht is, voel ik met mijn huid. De smaak van de banaan proef ik
  met mijn tong."
- `gezicht`: de beschrijving geeft nu ook de horizontale plaatsen (ogen 36% en 64%, neus en mond 50%, oor 7%, wang 68%),
  afgeleid van de `wijsNaar`-punten; de alt-tekst is "het gezicht van een kind" en k3 begint met "Kijk, het gezicht van een
  kind."
- k2: "Eerst hoorde ik iets met mijn oren. Daarna zag ik de blokken met mijn ogen." (dezelfde werkwoorden als elders).
- WT.229 kwam erbij op o1, o2 en o4: die stappen koppelen zintuig en lichaamsdeel uitdrukkelijk.
- Bij wat de bordles eerlijk niet doet: WT.216 is op het bord het herkennen van een rode druppel als teken voor bloed; bloed
  herkennen bij een echt wondje doet de leerkracht.
- k1: "iets hards" direct na "Ik hoor iets" kon als "luid" klinken; nu "Ik denk: er zit iets in. Wat zou het zijn?" (het
  lesplan heeft het woord daar niet nodig).
- k7: "een hapje banaan" in plaats van "een stukje banaan", omdat de prent een hele banaan toont.
- Prenten: `banaan` is nu de prent van LP0017 (een hele, gele, kromme banaan, niet gepeld); 14 nieuwe prenten en 3
  hergebruikte. `belletje`, `oor` en `neus` houden hun sleutel voor LP0014a.
- Bordkijker (`tools/basis/bordlessen/toon.mjs`): de voorwerpen in d1 tot d6 schoven naar links (x 10 tot 582), zodat de
  banaan en de tong niet meer tegen de rechterrand staan. Uitslag: 27 stappen, 0 fouten, 0 waarschuwingen.
