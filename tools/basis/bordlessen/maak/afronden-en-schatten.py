"""Generator van de bordles "Afronden en schatten" (3de en 4de leerjaar, ODS_3406: 2.2.26, 2.2.28).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/afronden-en-schatten.py
Schrijft public/basis/bordlessen/afronden-en-schatten.json. Verantwoording: tools/basis/bordlessen/afronden-en-schatten.md.

De afrondingsregel (één vorm, de hele les): kijk naar het cijfer rechts van de plaats waarop je afrondt. 0, 1, 2, 3, 4:
naar beneden; 5, 6, 7, 8, 9: naar boven. Alles rechts van die plaats wordt 0. Een afgerond getal (de schatting) staat in
roze, een precieze uitkomst in groen.

De rekencontrole van de app slaat zinnen met ≈ over. Deze generator rekent ze zelf na: `controleer_ongeveer` leest elke
zin met ≈ (of "is ongeveer") in de hele les en kijkt ze na met de afrondingsregel.

Een bouwsteen die niet in bord.py staat en hier gemaakt is: de getallenlijn (`getallenlijn`, `sprongen`, `wijzer`).
"""

import math
import re
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, GETAL, KIJK, KOLOM, KOP, UITKOMST,
    Bord, cirkel, controleer_veilig, fase, getal, invul, keuze, koppen, les, lijn, nl, pijl, schrijf, stap, tekst,
    veelhoek, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'afronden-en-schatten.json'
TEL = {'paren': 0, 'afrondingen': 0, 'schattingen': 0, 'sleutels': 0, 'fouten': 0, 'zinnen': 0, 'bord': 0}

N, S = '2.2.26', '2.2.28'  # de notatie ≈; schatten met afrondingsregels
TIENTAL, HONDERDTAL, DUIZENDTAL = 10, 100, 1000
RANGEN = (TIENTAL, HONDERDTAL, DUIZENDTAL)

# ── Rekenen: de afrondingsregel en de gekende fouten ────────────────────────


def afronden(n, rang):
    """De afrondingsregel: het cijfer rechts van de plaats; 0 tot 4 naar beneden, 5 tot 9 naar boven.
    Nagerekend langs een tweede weg: de afstand tot het ronde getal eronder en erboven (precies in het midden: naar boven)."""
    assert rang in RANGEN and 0 <= n <= 10000, f'afronden({n}, {rang}) valt buiten de les'
    cijfer = n // (rang // 10) % 10
    beneden = n // rang * rang
    uit = beneden + rang if cijfer >= 5 else beneden
    afstand = n - beneden
    assert uit == (beneden if 2 * afstand < rang else beneden + rang), f'{n} op {rang}: de regel en de afstand verschillen'
    TEL['afrondingen'] += 1
    return uit


def verkeerde_kant(n, rang):
    """De fout: de andere kant op afronden (bv. 5 naar beneden, of 3 naar boven)."""
    goed = afronden(n, rang)
    beneden = n // rang * rang
    return beneden if goed != beneden else beneden + rang


def nullen_vergeten(n, rang):
    """De fout: wel het cijfer aanpassen, maar de nullen vergeten (347 op een tiental wordt 35)."""
    return afronden(n, rang) // rang


def in_stappen(n, rang):
    """De fout: in stappen afronden, eerst op een tiental, dan op een honderdtal ... (2 449 wordt 2 450 en dan 2 500)."""
    v, r = n, TIENTAL
    while r <= rang:
        v = afronden(v, r)
        r *= 10
    return v


def tien_in_een_plaats(n, rang):
    """De fout bij een 9 die naar boven gaat: 10 in één plaats schrijven (296 op een tiental wordt 2 10 0, dus 2100)."""
    assert n // rang % 10 == 9 and afronden(n, rang) > n, f'{n}: geen 9 die naar boven gaat'
    return int(str(n // (rang * 10)) + '10' + '0' * (len(str(rang)) - 1))


def schatting(a, teken, b, rang):
    """Een schatting: beide getallen afronden op dezelfde plaats, dan rekenen."""
    ra, rb = afronden(a, rang), afronden(b, rang)
    TEL['schattingen'] += 1
    return ra + rb if teken == '+' else ra - rb


def sleutel(antwoord, berekend):
    """Een antwoordsleutel: moet gelijk zijn aan wat de generator uitrekent."""
    assert str(antwoord) == str(berekend), f'sleutel {antwoord} klopt niet: het moet {berekend} zijn'
    TEL['sleutels'] += 1
    return str(antwoord)


def gekend(antwoord, berekend, uitleg):
    """Een gekende fout: het foute antwoord moet zijn wat de fout uit de uitleg echt oplevert."""
    assert str(antwoord) == str(berekend), f'gekende fout {antwoord}: de fout uit de uitleg geeft {berekend}'
    TEL['fouten'] += 1
    return (str(antwoord), uitleg)


def waarden(s):
    """Wat de speler in een antwoord leest: het getal (spaties weg, komma is punt), en bij een geheel getal vanaf 1 000
    met een punt per drie cijfers ook dat getal zonder punten (4.600 is 4600)."""
    t = s.replace(' ', '').replace(',', '.')
    uit = {float(t)}
    if re.fullmatch(r'\d{1,3}(\.\d{3})+', t) and int(t.replace('.', '')) >= 1000:
        uit.add(float(t.replace('.', '')))
    return uit

# ── Tekenen ─────────────────────────────────────────────────────────────────

# De getallenlijn van 340 tot 350: elk streepje is 1, 48 uit elkaar.
LIJN_Y = 260
X = lambda v: int(60 + (v - 340) * 48)  # noqa: E731


def getallenlijn(vv):
    """Een getallenlijn van 340 tot 350 (blauw, een hulplijn), met een streepje per getal en de getallen eronder."""
    uit = [lijn((40, LIJN_Y), (560, LIJN_Y), KOP, 3, f'{vv}-lijn')]
    for v in range(340, 351):
        groot = v in (340, 350)
        uit.append(lijn((X(v), LIJN_Y - (14 if groot else 10)), (X(v), LIJN_Y + (14 if groot else 10)), KOP, 3 if groot else 2,
                        f'{vv}-streep-{v}'))
        uit.append(tekst((X(v), 310 if groot else 304), str(v), 30 if groot else 23, None if groot else KOP, 'midden',
                         f'{vv}-getal-{v}'))
    return uit


def heel(x):
    """Een coördinaat op 0,1 afgerond; een heel getal zonder ',0' (zoals JSON.stringify het schrijft)."""
    x = round(x, 1)
    return int(x) if x == int(x) else x


def sprongen(van, naar, vv):
    """Sprongetjes van 1 tussen twee getallen op de lijn, als boogjes boven de lijn (geel: waar je naar kijkt)."""
    uit = []
    for v in range(min(van, naar), max(van, naar)):
        punten = [(heel(X(v) + 48 * t / 8), heel(LIJN_Y - 5 - 24 * math.sin(math.pi * t / 8))) for t in range(9)]
        uit.append(veelhoek(punten, KIJK, gesloten=False, dikte=2, id=f'{vv}-sprong-{v}'))
    return uit


def wijzer(v, vv):
    """Het getal boven de lijn met een gele pijl naar zijn plaats."""
    return [tekst((X(v), 128), str(v), 34, KIJK, 'midden', f'{vv}-wijzer-getal'),
            pijl((X(v), 140), (X(v), LIJN_Y - 8), KIJK, 3, f'{vv}-wijzer')]


def ongeveer_rij(vv, y, waarde, label, links, verborgen_tot=None):
    """Een rij onder het getal: ≈ links, het afgeronde getal in roze in de kolommen, het label (blauw) rechts."""
    return [tekst((KOLOM[links] - 72, y), '≈', GETAL, None, 'links', f'{vv}-is'),
            *getal(waarde, y, vv, CONTROLE, breedte=4 if links == 'D' else None, verborgen_tot=verborgen_tot),
            tekst((468, y - 4), label, 24, KOP, 'links', f'{vv}-label')]


def kring(kolom, vv, y=110):
    """Een gele kring rond het cijfer waar je naar kijkt (het getal staat op y 125)."""
    return cirkel((KOLOM[kolom], y), 27, KIJK, 3, vv)


def regel(vv, y1=410, y2=460):
    """De afrondingsregel onderaan het bord, in blauw (een hulp)."""
    return [tekst((24, y1), '0, 1, 2, 3, 4: naar beneden', 28, KOP, 'links', f'{vv}-regel-1'),
            tekst((24, y2), '5, 6, 7, 8, 9: naar boven', 28, KOP, 'links', f'{vv}-regel-2')]


def zin_verborgen(plek, links, rechts, stap_id, id, grootte=46, uitlijning='midden'):
    """Een zin waarvan het einde (in roze) de oplossing is; tot de stap opgelost is staat er 'links ?'."""
    return tekst(plek, [(links, None), (rechts, CONTROLE)], grootte, None, uitlijning, id, verborgen_tot=stap_id,
                 plaatshouder=links + '?')


# ── Instap: een schatting op honderdtallen ──────────────────────────────────

I_A, I_B = 2340, 1480
I_S = schatting(I_A, '+', I_B, HONDERDTAL)
assert (afronden(I_A, HONDERDTAL), afronden(I_B, HONDERDTAL), I_S) == (2300, 1500, 3800) and I_A + I_B == 3820
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Schat de som: rond elk getal af op een honderdtal en tel dan op. '
              'Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(tekst((300, 110), 'Rond af op een honderdtal.', 30, None, 'midden', 'i-opdr'),
                     zin_verborgen((300, 230), '2 340 + 1 480 ≈ ', '3 800', 'instap', 'i-zin')),
              doelen=[N, S], invul=invul('2 340 + 1 480 ≈', sleutel('3800', I_S), []))

# ── Kijk mee: de getallenlijn (347, 342, 345) ───────────────────────────────

bl = Bord('l')
assert afronden(347, TIENTAL) == 350 and 350 - 347 == 3 and 347 - 340 == 7
l1 = stap('l1', 'In de schoolbib staan 347 boeken. De juf zegt: "Er staan ongeveer 350 boeken." Waarom zegt ze 350? '
          'Kijk mee. Ik teken een getallenlijn van 340 tot 350. Elk streepje is 1 meer.',
          bl.zet(tekst((24, 62), 'In de bib: 347 boeken', 30, None, 'links', 'l-titel'), getallenlijn('l')),
          'Teken een getallenlijn', [S])
l2 = stap('l2', 'Ik zoek 347 op de getallenlijn. 347 ligt tussen 340 en 350. Dat zijn de twee tientallen vlak bij 347.',
          bl.zet(wijzer(347, 'l7')), 'Zoek het getal', [S], wijs_naar=(X(347), LIJN_Y))
l3 = stap('l3', 'Welk tiental ligt het dichtst bij? Ik tel de sprongetjes. Van 347 naar 350: 3 sprongetjes. Van 347 '
          'terug naar 340: 7 sprongetjes. 350 ligt dus het dichtst bij.',
          bl.zet(sprongen(347, 350, 'l7r'), sprongen(347, 340, 'l7l'),
                 tekst((X(348.5), 212), '3', 28, KIJK, 'midden', 'l7r-aantal'),
                 tekst((X(343.5), 212), '7', 28, KIJK, 'midden', 'l7l-aantal')),
          'Tel de sprongetjes', [S], wijs_naar=(X(350), 300))
l4 = stap('l4', 'Daarom zegt de juf 350. Je rondt 347 af op een tiental: 347 is ongeveer 350. Dat schrijf je zo: '
          '347 ≈ 350. Het teken ≈ lees je als "is ongeveer".',
          bl.zet(cirkel((X(350), 300), 26, CONTROLE, 3, 'l7-kring'),
                 tekst((24, 420), [('347 ≈ ', None), ('350', CONTROLE)], 38, None, 'links', 'l7-zin'),
                 tekst((576, 62), '≈ is ongeveer', 28, KOP, 'rechts', 'l-teken')),
          'Schrijf met ≈', [N, S], wijs_naar=(120, 410))
L7 = ['l7-wijzer-getal', 'l7-wijzer', 'l7-kring', 'l7r-aantal', 'l7l-aantal'] + \
    [f'l7r-sprong-{v}' for v in range(347, 350)] + [f'l7l-sprong-{v}' for v in range(340, 347)]

assert afronden(342, TIENTAL) == 340 and 342 - 340 == 2 and 350 - 342 == 8
w2 = wijzer(342, 'l2')
l5 = stap('l5', 'Nu 342. Van 342 terug naar 340: 2 sprongetjes. Van 342 naar 350: 8 sprongetjes. 340 ligt het dichtst '
          'bij. Dus 342 ≈ 340.',
          bl.zet(*bl.weg(w2[0], L7), w2[1], sprongen(342, 340, 'l2l'), sprongen(342, 350, 'l2r'),
                 tekst((X(341), 212), '2', 28, KIJK, 'midden', 'l2l-aantal'),
                 tekst((X(346), 212), '8', 28, KIJK, 'midden', 'l2r-aantal'),
                 cirkel((X(340), 300), 26, CONTROLE, 3, 'l2-kring'),
                 tekst((214, 420), [('342 ≈ ', None), ('340', CONTROLE)], 38, None, 'links', 'l2-zin')),
          'Naar beneden', [N, S], wijs_naar=(X(340), 300))
L2 = ['l2-wijzer-getal', 'l2-wijzer', 'l2-kring', 'l2l-aantal', 'l2r-aantal'] + \
    [f'l2l-sprong-{v}' for v in range(340, 342)] + [f'l2r-sprong-{v}' for v in range(342, 350)]

assert afronden(345, TIENTAL) == 350 and 345 - 340 == 350 - 345 == 5
w5 = wijzer(345, 'l5')
l6 = stap('l6', 'En 345? Terug naar 340: 5 sprongetjes. Naar 350: ook 5 sprongetjes. 345 ligt precies in het midden. '
          'Dan is de afspraak: je rondt naar boven af. Dus 345 ≈ 350.',
          bl.zet(*bl.weg(w5[0], L2), w5[1], sprongen(345, 340, 'l5l'), sprongen(345, 350, 'l5r'),
                 tekst((X(342.5), 212), '5', 28, KIJK, 'midden', 'l5l-aantal'),
                 tekst((X(347.5), 212), '5', 28, KIJK, 'midden', 'l5r-aantal'),
                 cirkel((X(350), 300), 26, CONTROLE, 3, 'l5-kring'),
                 tekst((404, 420), [('345 ≈ ', None), ('350', CONTROLE)], 38, None, 'links', 'l5-zin')),
          'Precies in het midden', [N, S], wijs_naar=(X(345), 230))
l7 = stap('l7', 'Even nadenken voor we verder gaan.', [], doelen=[S], keuze=keuze(
    'Waarom rond je 345 af naar 350?', [
        ('Omdat 345 dichter bij 350 ligt dan bij 340.',
         'Nee. Tel de sprongetjes: 5 naar 340 en 5 naar 350. Het is even ver.', False),
        ('Omdat je een getal altijd naar boven afrondt.',
         'Nee. 342 rondde je naar beneden af: 342 ≈ 340. Dat ligt dichter bij.', False),
        ('Omdat dat de afspraak is als het in het midden ligt.',
         'Juist! 345 ligt even ver van 340 als van 350. Voor dat geval is er een afspraak: naar boven.', True),
    ]), klasmoment='Overleg met je buur: waarom wordt 345 dan 350? Steek daarna je vinger op.')
lijnfase = fase('lijn', 'kijk', 'Kijk mee: de getallenlijn', [l1, l2, l3, l4, l5, l6, l7])

# ── Kijk mee: de regel (347 op een tiental en een honderdtal, dan 347 + 285 schatten) ──

bk = Bord('k')
assert afronden(347, HONDERDTAL) == 300 and 347 // 10 % 10 == 4 and 347 % 10 == 7
k1 = stap('k1', 'Een getallenlijn tekenen duurt lang. Het kan sneller, met een regel. We ronden 347 nog eens af op een '
          'tiental. Het tiental is de plaats waarop we afronden: de kolom T. Ik kijk naar het cijfer rechts van die '
          'plaats. Dat is de 7, bij de eenheden.',
          bk.zet(koppen('k', 'HTE'), getal(347, 125, 'k-n'), kring('E', 'k-kring-E')),
          'Kijk naar het cijfer rechts', [S], wijs_naar=(KOLOM['E'], 110))
k2 = stap('k2', 'De regel: is dat cijfer 0, 1, 2, 3 of 4? Dan rond je naar beneden af. Is het 5, 6, 7, 8 of 9? Dan rond '
          'je naar boven af.', bk.zet(regel('k')), 'De afrondingsregel', [S], wijs_naar=(200, 440))
k3 = stap('k3', 'Hier is het een 7: naar boven. Het cijfer van de tientallen wordt één meer: de 4 wordt 5. Alles rechts '
          'ervan wordt 0. 347 ≈ 350. Net zoals op de getallenlijn.',
          bk.zet(ongeveer_rij('k-t', 200, afronden(347, TIENTAL), 'tiental', 'H')),
          'Naar boven', [N, S], wijs_naar=(KOLOM['T'], 190))
k4 = stap('k4', 'Nu ronden we 347 af op een honderdtal. Nu kijk ik naar het cijfer rechts van de honderdtallen: de 4, '
          'bij de tientallen. 4: naar beneden. Het cijfer van de honderdtallen blijft 3. De tientallen en de eenheden '
          'worden 0. 347 ≈ 300.',
          bk.zet(*bk.weg(kring('T', 'k-kring-T'), ['k-kring-E']),
                 ongeveer_rij('k-h', 265, afronden(347, HONDERDTAL), 'honderdtal', 'H')),
          'Op een honderdtal', [N, S], wijs_naar=(KOLOM['T'], 110))

K_A, K_B = 347, 285
K_S = schatting(K_A, '+', K_B, TIENTAL)
assert (afronden(K_A, TIENTAL), afronden(K_B, TIENTAL), K_S, K_A + K_B) == (350, 290, 640, 632)
k5 = stap('k5', 'Nu schatten we een som: 347 + 285. Schatten is snel rekenen met afgeronde getallen. Ik rond elk getal af '
          'op een tiental. 347 ≈ 350. Bij 285 is het cijfer rechts van de tientallen een 5: naar boven. 285 ≈ 290.',
          bk.zet(*bk.leeg(tekst((24, 70), '347 + 285', 40, None, 'links', 'k-som')),
                 tekst((576, 70), 'op een tiental', 26, KOP, 'rechts', 'k-rang'),
                 tekst((24, 150), [('347 ≈ ', None), ('350', CONTROLE)], 40, None, 'links', 'k-a'),
                 tekst((24, 215), [('285 ≈ ', None), ('290', CONTROLE)], 40, None, 'links', 'k-b')),
          'Rond elk getal af', [N, S], wijs_naar=(150, 200))
k6 = stap('k6', 'Nu tel ik de afgeronde getallen op: 350 + 290 = 640. Dus 347 + 285 ≈ 640. Reken je het precies uit, '
          'dan krijg je 347 + 285 = 632. Dat ligt dicht bij 640.',
          bk.zet(tekst((24, 300), '350 + 290 = 640', 40, CONTROLE, 'links', 'k-schat'),
                 tekst((24, 365), [('347 + 285 ≈ ', None), ('640', CONTROLE)], 40, None, 'links', 'k-zin'),
                 tekst((24, 440), 'Precies: 347 + 285 = 632', 30, UITKOMST, 'links', 'k-precies')),
          'Schat de som', [N, S], wijs_naar=(200, 355))
k7 = stap('k7', 'Denk terug aan de getallenlijn van 340 tot 350.', [], doelen=[S], waarom=waarom(
    'Waarom kijk je naar het cijfer rechts van de plaats waarop je afrondt?',
    'Dat cijfer zegt hoe ver je al bent naar het volgende ronde getal. Bij 347 is het cijfer van de eenheden een 7. Je '
    'bent dus al voorbij het midden tussen 340 en 350. Daarom ligt 350 het dichtst bij. Dat zag je ook aan de sprongetjes.'))
kijk = fase('kijk', 'kijk', 'Kijk mee: de regel', [k1, k2, k3, k4, k5, k6, k7])

# ── Doe mee ─────────────────────────────────────────────────────────────────

D = 4638
assert (afronden(D, TIENTAL), afronden(D, HONDERDTAL), afronden(D, DUIZENDTAL)) == (4640, 4600, 5000)
bd = Bord('d')
d1 = stap('d1', 'Een nieuw getal: 4 638. We ronden het af op drie manieren. Ik doe de eerste voor: op een tiental. Ik kijk '
          'naar het cijfer rechts van de tientallen: de 8. 8: naar boven. Het cijfer van de tientallen wordt één meer: de 3 '
          'wordt 4. 4 638 ≈ 4 640.',
          bd.zet(koppen('d', 'DHTE'), getal(D, 125, 'd-n'), kring('E', 'd-kring-E'),
                 ongeveer_rij('d-t', 200, afronden(D, TIENTAL), 'tiental', 'D'), regel('d')),
          'Op een tiental', [N, S], wijs_naar=(KOLOM['E'], 110))
d2 = stap('d2', 'Nu jij. Rond 4 638 af op een honderdtal. Gebruik de regel onderaan het bord.',
          bd.zet(*bd.weg(kring('T', 'd-kring-T'), ['d-kring-E']),
                 ongeveer_rij('d-h', 265, afronden(D, HONDERDTAL), 'honderdtal', 'D', 'd2')), 'Op een honderdtal', [N, S],
          wijs_naar=(KOLOM['T'], 110), invul=invul('Rond 4 638 af op een honderdtal. 4 638 ≈', sleutel('4600', afronden(D, HONDERDTAL)), [
              'Naar welk cijfer kijk je? Het staat rechts van de honderdtallen.',
              'Het is de 3, bij de tientallen. Ga je bij een 3 naar boven of naar beneden?',
              'Alles rechts van de honderdtallen wordt 0. 4 638 ≈ 4 600.'], [
              gekend('4640', afronden(D, TIENTAL), 'Je rondde af op een tiental. Op een honderdtal kijk je naar het '
                     'cijfer rechts van de honderdtallen: de 3.'),
              gekend('4700', verkeerde_kant(D, HONDERDTAL), 'Je rondde naar boven af. Maar het cijfer rechts van de '
                     'honderdtallen is een 3: naar beneden.'),
              gekend('5000', afronden(D, DUIZENDTAL), 'Je keek naar het verkeerde cijfer. Op een honderdtal kijk je '
                     'naar het cijfer rechts van de honderdtallen: de 3.'),
              gekend('46', nullen_vergeten(D, HONDERDTAL), 'Je vergat de nullen. 46 is veel kleiner dan 4 638. Alles '
                     'rechts van de honderdtallen wordt 0.')]),
          klasmoment='Schrijf het afgeronde getal op je wisbordje. Steek je wisbordje omhoog.')
d3 = stap('d3', 'Rond 4 638 nu af op een duizendtal. Nu kijk je naar het cijfer rechts van de duizendtallen: in de '
          'kring.',
          bd.zet(*bd.weg(kring('H', 'd-kring-H'), ['d-kring-T']),
                 ongeveer_rij('d-d', 330, afronden(D, DUIZENDTAL), 'duizendtal', 'D', 'd3')), 'Op een duizendtal', [N, S],
          wijs_naar=(KOLOM['H'], 110),
          invul=invul('Rond 4 638 af op een duizendtal. 4 638 ≈', sleutel('5000', afronden(D, DUIZENDTAL)), [
              'Naar welk cijfer kijk je nu? Het staat rechts van de duizendtallen.',
              'Het is de 6, bij de honderdtallen. Ga je bij een 6 naar boven of naar beneden?',
              'Alles rechts van de duizendtallen wordt 0. 4 638 ≈ 5 000.'], [
              gekend('4000', verkeerde_kant(D, DUIZENDTAL), 'Je rondde naar beneden af. Maar het cijfer rechts van de '
                     'duizendtallen is een 6: naar boven.'),
              gekend('4600', afronden(D, HONDERDTAL), 'Dat is 4 638 op een honderdtal. Nu rond je af op een '
                     'duizendtal: kijk naar de 6.'),
              gekend('5', nullen_vergeten(D, DUIZENDTAL), 'Je vergat de nullen. Alles rechts van de duizendtallen wordt '
                     '0.')],
              na_juist='Op een tiental, een honderdtal en een duizendtal krijg je drie verschillende getallen.'))

E_A, E_B = 703, 296
E_S = schatting(E_A, '−', E_B, TIENTAL)
assert (afronden(E_A, TIENTAL), afronden(E_B, TIENTAL), E_S, E_A - E_B) == (700, 300, 400, 407)
assert E_B // 10 % 10 == 9 and E_B % 10 == 6  # 9 tientallen, en naar boven: je springt naar 300
d4 = stap('d4', 'Nu schatten we een verschil: 703 − 296. Rond elk getal af op een tiental. Ik doe 703 voor. Het cijfer '
          'rechts van de tientallen is een 3: naar beneden. 703 ≈ 700.',
          bd.zet(*bd.leeg(tekst((24, 70), 'Schat: 703 − 296', 40, None, 'links', 'e-som')),
                 tekst((576, 70), 'op een tiental', 26, KOP, 'rechts', 'e-rang'),
                 tekst((40, 160), [('703 ≈ ', None), ('700', CONTROLE)], 44, None, 'links', 'e-a')),
          'Schat een verschil', [N, S], wijs_naar=(150, 150))
d5 = stap('d5', 'Nu jij: rond 296 af op een tiental. Let goed op!',
          bd.zet(zin_verborgen((40, 235), '296 ≈ ', '300', 'd5', 'e-b', 44, 'links')), 'Rond 296 af', [N, S],
          invul=invul('Rond 296 af op een tiental. 296 ≈', sleutel('300', afronden(E_B, TIENTAL)), [
              'Naar welk cijfer kijk je? Is het 0 tot 4, of 5 tot 9?',
              'Het is een 6: naar boven. Het cijfer van de tientallen is een 9. Wat is 9 + 1, en past dat in één kolom?',
              '9 + 1 = 10: 10 tientallen zijn 1 honderdtal. Het cijfer van de honderdtallen wordt 3, de rest 0. '
              '296 ≈ 300.'], [
              gekend('290', verkeerde_kant(E_B, TIENTAL), 'Je rondde naar beneden af. Maar het cijfer rechts van de '
                     'tientallen is een 6: naar boven.'),
              gekend('2100', tien_in_een_plaats(E_B, TIENTAL), 'Je schreef 10 bij de tientallen. Maar in één plaats '
                     'past maar één cijfer. 10 tientallen zijn 1 honderdtal: dat gaat naar de honderdtallen.'),
              gekend('30', nullen_vergeten(E_B, TIENTAL), 'Je vergat een 0. Alleen het cijfer van de eenheden wordt 0: '
                     'je getal heeft evenveel cijfers als 296.')]),
          klasmoment='Schrijf op je wisbordje: 296 is ongeveer ... Steek je wisbordje omhoog.')
d6 = stap('d6', 'Ja: 296 ≈ 300. Het cijfer van de tientallen was een 9. Met één erbij wordt het 10, en dat past niet in '
          'één kolom: 10 tientallen zijn 1 honderdtal. Zo spring je naar 300. Reken nu met de afgeronde getallen.',
          bd.zet(tekst((40, 320), [('700 − 300 = ', CONTROLE), ('400', CONTROLE)], 44, None, 'links', 'e-schat',
                       verborgen_tot='d6', plaatshouder='700 − 300 = ?')), 'Reken de schatting', [N, S],
          invul=invul('700 − 300 =', sleutel('400', E_S), [
              'Hoeveel honderdtallen zijn 7 honderdtallen min 3 honderdtallen?',
              'Reken met de cijfers van de honderdtallen: 7 − 3.',
              '700 − 300 = 400.'], [
              gekend('1000', afronden(E_A, TIENTAL) + afronden(E_B, TIENTAL), 'Je telde op. Bij een verschil trek je '
                     'af: 700 − 300.'),
              gekend('410', afronden(E_A, TIENTAL) - verkeerde_kant(E_B, TIENTAL), 'Je rekende met 290. Maar 296 rondde je af '
                     'naar boven: reken 700 − 300.'),
              gekend('407', E_A - E_B, 'Dat is het precieze verschil. Bij een schatting reken je met de afgeronde '
                     'getallen: 700 − 300.')]))
d7 = stap('d7', 'Dus 703 − 296 ≈ 400. Precies is het 703 − 296 = 407. Dat ligt dicht bij 400. Zo helpt een schatting: '
          'kom je bij het cijferen 507 uit, dan weet je meteen dat er iets mis is.',
          bd.zet(tekst((40, 395), [('703 − 296 ≈ ', None), ('400', CONTROLE)], 40, None, 'links', 'e-zin'),
                 tekst((40, 460), 'Precies: 703 − 296 = 407', 30, UITKOMST, 'links', 'e-precies')),
          'Vergelijk', [N, S], wijs_naar=(250, 450))
assert abs(507 - E_S) > 50 and abs((E_A - E_B) - E_S) < 10
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7])

# ── Zoek de fout: Lien rondt in stappen af ──────────────────────────────────

F = 2449
LIEN = in_stappen(F, HONDERDTAL)
assert (afronden(F, TIENTAL), LIEN, afronden(F, HONDERDTAL)) == (2450, 2500, 2400)
assert F - 2400 == 49 and 2500 - F == 51
LIEN_ZIN = '2 449 ≈ 2 450 ≈ 2 500'
bf = Bord('f')
f1 = stap('f1', 'Lien moest 2 449 afronden op een honderdtal. Lees wat ze op het bord schreef. Zij kwam 2 500 uit.',
          bf.zet(tekst((24, 70), 'Zo rondde Lien af:', 30, None, 'links', 'f-titel'),
                 tekst((24, 140), 'Rond 2 449 af op een honderdtal.', 30, None, 'links', 'f-opdr'),
                 tekst((40, 230), LIEN_ZIN, 44, None, 'links', 'f-lien')),
          'Lees het werk van Lien', [N, S], wijs_naar=(240, 215))
f2 = stap('f2', 'Lien maakte één fout.', [], doelen=[S], keuze=keuze('Welke fout maakte Lien?', [
    ('Ze vergat de nullen achteraan.',
     'Nee. Ze schreef 2 500, met de nullen. De fout zit ergens anders.', False),
    ('Ze rondde in twee stappen af.',
     'Juist! Eerst op een tiental, dan op een honderdtal. Rond in één keer af. Op een honderdtal kijk je naar het cijfer rechts van de honderdtallen: de 4. '
     '4: naar beneden.', True),
    ('Ze rondde af op een duizendtal.',
     'Nee. Op een duizendtal krijg je 2 000. Lien rondde af op een honderdtal, maar in twee stappen.', False),
    ('Ze rondde 2 449 naar beneden af.',
     'Nee. Lien ging naar boven: van 2 449 naar 2 500. 2 500 is meer dan 2 449.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
f3 = stap('f3', 'Ik streep het werk van Lien door. Rond nu zelf 2 449 af op een honderdtal. Doe het in één keer.',
          bf.zet(lijn((32, 216), (410, 216), CONTROLE, 3, 'f-weg'),
                 zin_verborgen((40, 330), '2 449 ≈ ', '2 400', 'f3', 'f-goed', 44, 'links')),
          'Verbeter', [N, S],
          invul=invul('Rond 2 449 af op een honderdtal. 2 449 ≈', sleutel('2400', afronden(F, HONDERDTAL)), [
              'Naar welk cijfer kijk je? Het staat rechts van de honderdtallen.',
              'Het is de 4, bij de tientallen. Ga je bij een 4 naar boven of naar beneden?',
              '4: naar beneden. Het cijfer van de honderdtallen blijft 4. Alles rechts ervan wordt 0. 2 449 ≈ 2 400.'], [
              gekend('2500', LIEN, 'Dat is de uitkomst van Lien. Je rondde in stappen af. Kijk alleen naar de 4, bij '
                     'de tientallen.'),
              gekend('2450', afronden(F, TIENTAL), 'Je rondde af op een tiental. Hier rond je af op een honderdtal.'),
              gekend('2000', afronden(F, DUIZENDTAL), 'Je rondde af op een duizendtal. Hier rond je af op een '
                     'honderdtal.'),
              gekend('24', nullen_vergeten(F, HONDERDTAL), 'Je vergat de nullen. Alles rechts van de honderdtallen '
                     'wordt 0.')],
              na_juist='Van 2 400 tot 2 449 is 49. Van 2 449 tot 2 500 is 51. 2 400 ligt dus het dichtst bij.'))
foutfase = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ───────────────────────────────

ba = Bord('a')


def alleen_afronden(nr, n, rang, naam, uitleg, hints, fouten, na_juist=None):
    """Afronden in Alleen: de opdracht en de zin "getal ≈ ?" met één vraagteken (zo verraadt het bord de lengte van de
    uitkomst niet, net als bij de schattingen)."""
    vv = f'a{nr}'
    uitkomst = afronden(n, rang)
    teken = [tekst((24, 90), f'Rond af op een {naam}.', 30, None, 'links', f'{vv}-opdr'),
             zin_verborgen((300, 230), f'{nl(n)} ≈ ', nl(uitkomst), vv, f'{vv}-zin')]
    if nr > 1:
        ba.leeg(teken[0])
    return stap(vv, uitleg, ba.zet(teken), 'Rond alleen af', [N, S], invul=invul(
        f'Rond {nl(n)} af op een {naam}. {nl(n)} ≈', sleutel(str(uitkomst), uitkomst), hints, fouten, True, na_juist))


A1 = 996
assert afronden(A1, TIENTAL) == 1000 and A1 // 10 % 10 == 9 and A1 // 100 % 10 == 9  # twee negens: je springt ver
a1 = alleen_afronden(1, A1, TIENTAL, 'tiental', 'Nu doe je het helemaal alleen. Rond 996 af op een tiental. Kies eerst '
                     'hoe zeker je bent.', [
                         'Naar welk cijfer kijk je? Het staat rechts van de tientallen.',
                         'Het is een 6: naar boven. 996 ligt tussen 990 en het volgende tiental. Welk tiental is dat?',
                         'Na 990 komt 1 000. 996 ≈ 1 000.'], [
                         gekend('990', verkeerde_kant(A1, TIENTAL), 'Je rondde naar beneden af. Maar het cijfer '
                                'rechts van de tientallen is een 6: naar boven.'),
                         gekend('9100', tien_in_een_plaats(A1, TIENTAL), 'Je schreef 10 bij de tientallen. In één '
                                'plaats past maar één cijfer: 10 tientallen zijn 1 honderdtal. Het gaat verder naar links.'),
                         gekend('100', nullen_vergeten(A1, TIENTAL), 'Je vergat een 0. Alleen het cijfer van de '
                                'eenheden wordt 0. Je getal is veel kleiner dan 996.')],
                     '996 ligt tussen 990 en 1 000. 1 000 ligt het dichtst bij.')

A2 = 7500
assert afronden(A2, DUIZENDTAL) == 8000 and A2 - 7000 == 8000 - A2  # precies in het midden
a2 = alleen_afronden(2, A2, DUIZENDTAL, 'duizendtal', 'Rond 7 500 af op een duizendtal.', [
    'Naar welk cijfer kijk je? Het staat rechts van de duizendtallen.',
    'Het is een 5. Wat is de afspraak bij een 5?',
    'Bij een 5 rond je naar boven af. 7 500 ≈ 8 000.'], [
    gekend('7000', verkeerde_kant(A2, DUIZENDTAL), 'Je rondde naar beneden af. Maar 7 500 ligt precies in het '
           'midden. Wat is de afspraak bij een 5?'),
    gekend('7500', afronden(A2, HONDERDTAL), '7 500 is rond op een honderdtal. Maar op een duizendtal moet alles rechts '
           'van de duizendtallen 0 worden.'),
    gekend('8', nullen_vergeten(A2, DUIZENDTAL), 'Je vergat de nullen. Alles rechts van de duizendtallen wordt 0.')])

A3_A, A3_B = 3400, 2780
A3 = schatting(A3_A, '+', A3_B, HONDERDTAL)
assert afronden(A3_A, HONDERDTAL) == A3_A and afronden(A3_B, HONDERDTAL) == 2800 and A3 == 6200  # 3 400 is al rond
assert A3_A + A3_B == 6180
t3 = [tekst((24, 90), 'Schat de som. Rond af op een honderdtal.', 30, None, 'links', 'a3-opdr'),
      zin_verborgen((300, 230), '3 400 + 2 780 ≈ ', '6 200', 'a3', 'a3-zin')]
ba.leeg(t3[0])
a3 = stap('a3', 'Schat de som 3 400 + 2 780. Rond elk getal af op een honderdtal en tel dan op.', ba.zet(t3),
          'Schat alleen', [N, S], invul=invul('3 400 + 2 780 ≈', sleutel('6200', A3), [
              'Rond eerst 3 400 af. Het cijfer rechts van de honderdtallen is een 0.',
              '3 400 is al rond: het blijft 3 400. Bij 2 780 is het een 8: 2 780 ≈ 2 800.',
              '3 400 + 2 800 = 6 200.'], [
              gekend('6180', A3_A + A3_B, 'Dat is de precieze som. Een schatting reken je met de afgeronde getallen: '
                     '3 400 + 2 800.'),
              gekend('6100', A3_A + verkeerde_kant(A3_B, HONDERDTAL), 'Je rondde 2 780 naar beneden af. Het cijfer '
                     'rechts van de honderdtallen is een 8: naar boven.'),
              gekend('6000', schatting(A3_A, '+', A3_B, DUIZENDTAL), 'Je rondde af op een duizendtal. Hier rond je af '
                     'op een honderdtal.')], zekerheid=True,
              na_juist='3 400 was al rond. Dat getal blijft hetzelfde.'))

A4_A, A4_B, SAM = 8210, 3870, 5340
A4 = schatting(A4_A, '−', A4_B, HONDERDTAL)
assert (afronden(A4_A, HONDERDTAL), afronden(A4_B, HONDERDTAL), A4) == (8200, 3900, 4300) and A4_A - A4_B == 4340
assert SAM == A4_A - A4_B + 1000 and abs(SAM - A4) >= 1000  # Sam vergat dat de 8 een 7 werd; de schatting ziet dat
t4 = [tekst((24, 70), 'Sam kwam 5 340 uit.', 30, None, 'links', 'a4-sam'),
      tekst((24, 125), 'Schat het verschil. Rond af op een honderdtal.', 30, None, 'links', 'a4-opdr'),
      zin_verborgen((300, 250), '8 210 − 3 870 ≈ ', '4 300', 'a4', 'a4-zin')]
ba.leeg(t4[0])
a4 = stap('a4', 'Sam rekende 8 210 − 3 870. Hij kwam 5 340 uit. Klopt dat? Schat eerst het verschil: rond elk getal af '
          'op een honderdtal en trek dan af.', ba.zet(t4), 'Ontmasker een fout', [N, S],
          invul=invul('8 210 − 3 870 ≈', sleutel('4300', A4), [
              'Rond eerst 8 210 af. Het cijfer rechts van de honderdtallen is een 1.',
              '8 210 ≈ 8 200 en 3 870 ≈ 3 900.',
              '8 200 − 3 900 = 4 300.'], [
              gekend('5340', SAM, 'Dat is de uitkomst van Sam. Schat zelf: rond elk getal af op een honderdtal en '
                     'trek af.'),
              gekend('4340', A4_A - A4_B, 'Dat is het precieze verschil. Een schatting reken je met de afgeronde '
                     'getallen: 8 200 − 3 900.'),
              gekend('4400', afronden(A4_A, HONDERDTAL) - verkeerde_kant(A4_B, HONDERDTAL), 'Je rondde 3 870 naar '
                     'beneden af. Het cijfer rechts van de honderdtallen is een 7: naar boven.'),
              gekend('4000', schatting(A4_A, '−', A4_B, DUIZENDTAL), 'Je rondde af op een duizendtal. Hier rond je af '
                     'op een honderdtal.')], zekerheid=True,
              na_juist='Sam kwam 5 340 uit. Dat ligt ver van 4 300. Sam rekende dus fout: precies is het 4 340.'))

REGELS = ['1. Zoek de plaats waarop je afrondt.', '2. Kijk naar het cijfer rechts ervan.',
          '3. 0, 1, 2, 3, 4: naar beneden.', '5, 6, 7, 8, 9: naar boven.', '4. Alles rechts ervan wordt 0.',
          '5. Rond in één keer af, niet in stappen.', '6. Schatten: rond af, reken dan.', '≈ lees je als "is ongeveer".']
t_teken = [tekst((24 if r[0].isdigit() and r[1] == '.' or r[0] == '≈' else 56, 66 + 58 * i), r, 28,
                 CONTROLE if i == 7 else None, 'links', f't-{i}') for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo rond je af en zo schat je. Lees de stappen nog eens. Kan je ze zeggen zonder te kijken?',
          ba.zet(t_teken), 'Terugblik', [N, S])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Afronden en schatten',
          'Ik rond getallen tot 10 000 af op een tiental, een honderdtal of een duizendtal. Daarmee schat ik een som of '
          'een verschil. Ik weet dat ≈ "is ongeveer" betekent.', [
              ('afronden', 'Een getal vervangen door een rond getal dat er dicht bij ligt. 347 afronden op een tiental '
                           'geeft 350.'),
              ('afrondingsregel', 'Kijk naar het cijfer rechts van de plaats waarop je afrondt. Is het 0, 1, 2, 3 of 4: '
                                  'naar beneden. Is het 5, 6, 7, 8 of 9: naar boven.'),
              ('ongeveer (≈)', 'Niet precies, maar er dicht bij. Het teken ≈ lees je als "is ongeveer": 347 ≈ 350.'),
              ('schatten', 'Snel rekenen met afgeronde getallen. Zo weet je ongeveer hoeveel het wordt.'),
              ('schatting', 'Wat je uitkomt als je schat. Bij 347 + 285 is de schatting 640.'),
              ('precies', 'Helemaal uitgerekend, niet geschat. 347 + 285 is precies 632.'),
              ('getallenlijn', 'Een lijn met de getallen op volgorde, telkens even ver uit elkaar. Zo zie je welk rond '
                               'getal het dichtst bij ligt.'),
              ('tiental', 'Een groepje van 10. Ronde tientallen zijn bijvoorbeeld 340, 350 en 360.'),
              ('honderdtal', 'Een groepje van 100. Ronde honderdtallen zijn bijvoorbeeld 300, 400 en 500.'),
              ('duizendtal', 'Een groepje van 1 000. Ronde duizendtallen zijn bijvoorbeeld 4 000, 5 000 en 6 000.'),
              ('som', 'Wat je krijgt als je getallen optelt. Bij 347 + 285 is de som 632.'),
              ('verschil', 'Wat je krijgt als je aftrekt. 703 − 296 = 407: het verschil is 407.'),
          ], instap, [lijnfase, kijk, doe, foutfase, alleen])

# ── Elke zin met ≈ (of "is ongeveer") in de hele les nagerekend ─────────────

GETAL_RE = r'\d{1,3}(?: \d{3})*(?!\d)'
EXPR_RE = rf'{GETAL_RE}(?: [+−] {GETAL_RE})*'
REL_RE = r'≈|=|is ongeveer'
KETEN_RE = re.compile(rf'(?<![\d,]){EXPR_RE}(?: (?:{REL_RE}) {EXPR_RE})+')
BEWUST = {LIEN_ZIN}  # het werk van Lien in Zoek de fout


def lees_expr(s):
    delen = re.split(r' ([+−]) ', s)
    getallen = [int(x.replace(' ', '')) for x in delen[0::2]]
    return getallen, delen[1::2]


def reken(getallen, tekens):
    w = getallen[0]
    for t, g in zip(tekens, getallen[1:]):
        w = w + g if t == '+' else w - g
    return w


def klopt_ongeveer(links, rechts):
    """links ≈ rechts: een getal en zijn afgeronde getal, of een som/verschil en de schatting (op één plaats)."""
    lg, lt = links
    rg, rt = rechts
    for r in RANGEN:
        if any(g > 10000 for g in lg):
            return False
        afgerond = [afronden(g, r) for g in lg]
        if len(rg) == len(lg) and rt == lt and afgerond == rg:
            return True
        if len(rg) == 1 and len(lg) > 1 and reken(afgerond, lt) == rg[0]:
            return True
    return False


def teksten(cfg):
    for st in [cfg['instapvraag']] + [s for f in cfg['fases'] for s in f['stappen']]:
        yield st['uitleg']
        for el in st['teken']:
            if el['soort'] == 'tekst':
                yield ''.join(d['tekst'] for d in el['delen'])
        if 'invul' in st:
            yield st['invul']['label']
            yield from st['invul']['hints']
            yield from (g['uitleg'] for g in st['invul'].get('gekendeFouten', []))
            yield st['invul'].get('naJuist', '')
        if 'keuze' in st:
            for o in st['keuze']['opties']:
                yield o['tekst']
                yield o['uitleg']
        if 'waarom' in st:
            yield st['waarom']['modelantwoord']
    yield cfg['leerdoel']
    for w in cfg['woorden']:
        yield w['uitleg']


def controleer_ongeveer(cfg):
    gezien, fout = 0, []
    for t in teksten(cfg):
        for m in KETEN_RE.finditer(t):
            zin = m.group(0)
            if '≈' not in zin and 'ongeveer' not in zin:
                continue  # gewone rekenzinnen: die rekent de rekencontrole van de app na
            if zin in BEWUST:
                gezien += 1
                continue
            stukken = re.split(rf' ({REL_RE}) ', zin)
            exprs = [lees_expr(x) for x in stukken[0::2]]
            rels = stukken[1::2]
            eerste = exprs[0]
            for (l, rel, r) in zip(exprs, rels, exprs[1:]):
                if rel == '=':
                    ok = reken(*l) == reken(*r)
                else:
                    ok = klopt_ongeveer(l, r)
                if not ok:
                    fout.append(f'"{zin}" klopt niet ({rel})')
            # Een keten van losse getallen: elk getal moet een afronding van het eerste zijn (niet in stappen).
            if all(len(e[0]) == 1 for e in exprs) and not all(klopt_ongeveer(eerste, e) for e in exprs[1:]):
                fout.append(f'"{zin}": een getal in de keten is geen afronding van {nl(eerste[0][0])}')
            gezien += 1
    assert not fout, '\n'.join(fout)
    assert gezien >= 20, f'maar {gezien} zinnen met ≈ gevonden: de lezer mist iets'
    return gezien


TEL['zinnen'] = controleer_ongeveer(LES['config'])
# Het werk van Lien is echt fout: 2 500 is geen afronding van 2 449 op een honderdtal.
assert not klopt_ongeveer(([F], []), ([2500], [])) and klopt_ongeveer(([F], []), ([2400], []))

# ── Controle van het bord: de cijfers zoals ze getekend staan ───────────────


def eindstand(fase_dict):
    uit = {}
    for s in fase_dict['stappen']:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees(st, vv):
    return int(''.join(st.get(f'{vv}-{k}', '') for k in 'DHTE').strip())


st = eindstand(kijk)
assert (lees(st, 'k-n'), lees(st, 'k-t'), lees(st, 'k-h')) == (347, 350, 300)
st = eindstand(doe)
assert (lees(st, 'd-n'), lees(st, 'd-t'), lees(st, 'd-h'), lees(st, 'd-d')) == (D, 4640, 4600, 5000)
st = eindstand(alleen)
assert (st['a1-zin'], st['a2-zin']) == (f'{nl(A1)} ≈ {nl(1000)}', f'{nl(A2)} ≈ {nl(8000)}')
TEL['bord'] += 4
# Wat verborgen staat, is precies wat de leerling zoekt (de plaatshouder verklapt niets).
for s in [instap] + [s for f in LES['config']['fases'] for s in f['stappen']]:
    for el in s['teken']:
        if el.get('verborgenTot'):
            assert el['verborgenTot'] == s['id'], f'{el["id"]}: verborgen tot een andere stap'
            assert any(c.isdigit() for c in ''.join(d['tekst'] for d in el['delen'])), el['id']
            assert not any(c.isdigit() for c in el['plaatshouder'].split('≈')[-1].split('=')[-1]), el['id']
            TEL['bord'] += 1
# De getallenlijn: 340 links, 350 rechts, 345 precies in het midden.
assert X(340) == 60 and X(350) == 540 and X(345) == (X(340) + X(350)) / 2

for s in [instap] + [s for f in LES['config']['fases'] for s in f['stappen']]:
    if 'invul' in s:
        juist = waarden(s['invul']['antwoord'])
        gezien = []
        for g in s['invul'].get('gekendeFouten', []):
            w = waarden(g['antwoord'])
            assert not (w & juist), f'stap {s["id"]}: de gekende fout {g["antwoord"]} telt als het juiste antwoord'
            for a, v in gezien:
                assert not (w & v), f'stap {s["id"]}: de gekende fouten {a} en {g["antwoord"]} vallen samen'
            gezien.append((g['antwoord'], w))
            TEL['paren'] += 1

n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["afrondingen"]} afrondingen met de regel (en langs de afstand), {TEL["schattingen"]} schattingen, '
      f'{TEL["sleutels"]} antwoordsleutels, {TEL["fouten"]} gekende fouten (geen twee vallen samen), {TEL["zinnen"]} zinnen met ≈ en '
      f'{TEL["bord"]} controles op het bord; {n} bordelementen in de veilige zone. Alles klopt (0 fouten). '
      f'Geschreven: {UIT.relative_to(REPO)}')
