"""Generator van de bordles "Een procent van een getal nemen" (5de en 6de leerjaar, ODS_3407: 2.2.13, 2.2.18).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/procent-van-een-getal.py
Schrijft public/basis/bordlessen/procent-van-een-getal.json. Verantwoording: tools/basis/bordlessen/procent-van-een-getal.md.

Eigen bouwstenen (niet in bord.py): een honderdveld (10 op 10 hokjes, met een gekleurd deel), een dubbele getallenlijn
(procenten boven, getallen onder) en een rekenzin met het antwoord apart (links het stuk tot het =-teken, rechts uitgelijnd;
het antwoord links uitgelijnd erachter, zodat het antwoord als '?' verborgen kan staan zonder de breedte van de tekst te kennen).

Elke rekenzin in de tekst wordt gemaakt met `gelijk(...)`: die rekent elke kant exact na (met breuken) en faalt als één kant
niet klopt. Zo staat er geen getal in een rekenzin dat de generator niet zelf uitrekende.
"""

import sys
from decimal import Decimal
from fractions import Fraction as F
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, KIJK, KOP, UITKOMST,
    Bord, breuk, controleer_veilig, fase, invul, keuze, les, lijn, nl, rechthoek, schrijf, stap, tekst, waarom,
    veelhoek,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'procent-van-een-getal.json'
TEL = {'opgaven': 0, 'zinnen': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0}
DOEL_FACTOR, DOEL_NEMEN = '2.2.13', '2.2.18'

# ── Rekenen: exact, met breuken ─────────────────────────────────────────────


def t(x):
    """Een exact getal (Fraction, int) in Vlaamse schrijfwijze: 0,8, 7,5, 3 600. Faalt bij een oneindig kommagetal."""
    x = F(x)
    d = x.denominator
    while d % 2 == 0:
        d //= 2
    while d % 5 == 0:
        d //= 5
    assert d == 1, f'{x} is geen eindig kommagetal'
    return nl(Decimal(x.numerator) / Decimal(x.denominator))


def lees(s):
    """Een antwoord zoals de speler het leest (spaties weg, komma is punt) als exact getal."""
    return F(s.replace(' ', '').replace(',', '.'))


def procent(p, n):
    """p % van n, exact."""
    return F(p) * F(n) / 100


def P(p, n):
    """De kant 'p % van n' van een rekenzin."""
    return procent(p, n), f'{t(p)} % van {t(n)}'


def N(x):
    """Een kant die alleen een getal is."""
    return F(x), t(x)


def Z(*delen):
    """Een kant met een bewerking van links naar rechts, bv. Z(25, '×', F('0.8')). Alleen één soort teken per kant."""
    waarde, tekst_ = F(delen[0]), t(delen[0])
    assert len(set(delen[1::2])) <= 1, f'gemengde bewerking in {delen}: één soort teken per kant'
    for op, b in zip(delen[1::2], delen[2::2]):
        b = F(b)
        waarde = {'×': waarde * b, ':': waarde / b, '+': waarde + b, '−': waarde - b}[op]
        tekst_ += f' {op} {t(b)}'
    return waarde, tekst_


def gelijk(*kanten):
    """Een rekenzin 'a = b = c': elke kant wordt nagerekend en moet dezelfde waarde hebben."""
    w = kanten[0][0]
    for k in kanten:
        assert k[0] == w, f'rekenzin klopt niet: {" = ".join(x[1] for x in kanten)} ({k[1]} is {t(k[0])}, niet {t(w)})'
    TEL['zinnen'] += 1
    return ' = '.join(k[1] for k in kanten)


def sleutel(antwoord, berekend):
    """Een antwoordsleutel: moet gelijk zijn aan wat de generator uitrekent."""
    assert lees(antwoord) == F(berekend), f'sleutel {antwoord} klopt niet: het moet {t(berekend)} zijn'
    assert antwoord == t(berekend).replace(' ', ''), f'sleutel {antwoord}: schrijf ze als {t(berekend)} zonder spatie'
    TEL['sleutels'] += 1
    return antwoord


def gekend(antwoord, berekend, uitleg):
    """Een gekende fout: het foute antwoord moet zijn wat de fout uit de uitleg echt oplevert."""
    assert lees(antwoord) == F(berekend), f'gekende fout {antwoord}: de fout uit de uitleg geeft {t(berekend)}'
    TEL['fouten'] += 1
    return (antwoord, uitleg)


def a(x):
    """Een antwoord zoals de leerling het typt: het getal zonder spatie bij de duizendtallen."""
    return t(x).replace(' ', '')


# De gekende fouten, als rekenregel (de uitleg bij elke fout zegt welke regel het kind volgde).
def fout_deel_door_procent(p, n):   # 25 % van 80 → 80 : 25
    return F(n) / F(p)


def fout_procent_is_getal(p, n):    # 10 % van 80 → 10
    return F(p)


def fout_aftrekken(p, n):           # 25 % van 80 → 80 − 25
    return F(n) - F(p)


def fout_niet_door_100(p, n):       # 35 % van 20 → 35 × 20
    return F(p) * F(n)


def fout_1_procent_is_tiende(p, n):  # 15 % van 50 met 1 % = 50 : 10
    return F(p) * F(n) / 10


def fout_rest(p, n):                # wat overblijft in plaats van het deel (de nieuwe prijs in plaats van de korting)
    return F(n) - procent(p, n)


# ── Eigen bouwstenen: honderdveld, dubbele getallenlijn, rekenzin met antwoord ─

VX, VY, CEL = 40, 90, 26           # honderdveld: linksboven (40, 90), hokjes van 26: tot (300, 350)


def honderdveld():
    """Een honderdveld: 11 horizontale en 11 verticale lijnen in wit krijt."""
    uit = []
    for i in range(11):
        uit.append(lijn((VX, VY + i * CEL), (VX + 10 * CEL, VY + i * CEL), dikte=2))
        uit.append(lijn((VX + i * CEL, VY), (VX + i * CEL, VY + 10 * CEL), dikte=2))
    return uit


def gekleurd_deel(aantal, kleur=KIJK, id=None):
    """De eerste `aantal` hokjes (rij per rij) als één gevulde veelhoek."""
    vol, rest = divmod(aantal, 10)
    x2, y_vol = VX + 10 * CEL, VY + vol * CEL
    punten = [(VX, VY), (x2, VY), (x2, y_vol)]
    if rest:
        punten += [(VX + rest * CEL, y_vol), (VX + rest * CEL, y_vol + CEL), (VX, y_vol + CEL)]
    else:
        punten += [(VX, y_vol)]
    return veelhoek(punten, kleur=kleur, vulling=True, id=id)


LX0, LX1, LY = 60, 540, 200         # getallenlijn: van 0 % (x 60) tot 100 % (x 540) op y 200
Y_PROC, Y_GETAL = 176, 246


def lx(p):
    return LX0 + (LX1 - LX0) * F(p) / 100


def getallenlijn(vv, geheel, geheel_kleur=None, geheel_verborgen=None):
    """De dubbele getallenlijn met 0 % en 100 %: boven de procenten (blauw), onder de getallen."""
    return [lijn((LX0, LY), (LX1, LY), id=f'{vv}-lijn'),
            *merk(vv, 0, 0), *merk(vv, 100, geheel, geheel_kleur, geheel_verborgen)]


def merk(vv, p, waarde, kleur=None, verborgen_tot=None):
    """Een streepje op de getallenlijn bij p %, met het procent erboven en het getal eronder."""
    x = float(lx(p))
    x = int(x) if x == int(x) else x
    return [lijn((x, LY - 12), (x, LY + 12), id=f'{vv}-streep-{p}'),
            tekst((x, Y_PROC), f'{p} %', 28, KOP, 'midden', f'{vv}-p-{p}'),
            tekst((x, Y_GETAL), t(waarde), 30, kleur, 'midden', f'{vv}-g-{p}', verborgen_tot=verborgen_tot)]


def met_antwoord(vv, links, antwoord, y, grootte=46, x=380, verborgen_tot=None, kleur=None):
    """Een rekenzin tot en met het =-teken (rechts uitgelijnd tegen x) en het antwoord in groen erachter."""
    return [tekst((x, y), links, grootte, kleur, 'rechts', f'{vv}-zin'),
            tekst((x + 20, y), antwoord, grootte, UITKOMST, 'links', f'{vv}-uit', verborgen_tot=verborgen_tot)]


# ── Instap ──────────────────────────────────────────────────────────────────

IP, IN = 30, 90
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(met_antwoord('i', f'{IP} % van {IN} =', t(procent(IP, IN)), 250, verborgen_tot='instap')),
              doelen=[DOEL_NEMEN], invul=invul(f'{IP} % van {IN} =', sleutel('27', procent(IP, IN)), []))
TEL['opgaven'] += 1

# ── Kijk mee: honderd hokjes (25 % van 80) ──────────────────────────────────

KP, KN = 25, 80
EEN = procent(1, KN)                       # 1 % van 80 = 0,8
assert EEN == F(8, 10) and KP * EEN == procent(KP, KN) == 20
TEL['opgaven'] += 1

bv = Bord('v')
v1 = stap('v1', 'Procent betekent "per honderd". Kijk naar het honderdveld: 100 hokjes. Alle hokjes samen zijn het hele '
          'veld. Het hele veld is 100 %.',
          bv.zet(tekst((24, 62), 'Een honderdveld: 100 hokjes', 28, id='v-titel'), honderdveld(),
                 tekst((320, 120), 'alles: 100 %', 30, id='v-alles')),
          'Per honderd', [DOEL_NEMEN], wijs_naar=(170, 220))
v2 = stap('v2', f'{KP} % betekent {KP} van de 100 hokjes. Ik kleur {KP} hokjes: twee rijen van 10 en nog 5. {KP} % is dus '
          f'{KP} honderdsten. Als breuk schrijf je {KP}/100.',
          bv.zet(gekleurd_deel(KP, id='v-deel'), tekst((320, 170), f'{KP} hokjes: {KP} %', 30, KIJK, id='v-25'),
                 tekst((320, 240), f'{KP} % =', 30, id='v-is'), breuk(KP, 100, (450, 230), 'v-br', 36)),
          '25 % kleuren', [DOEL_NEMEN], wijs_naar=(170, 130))
assert 2 * 10 + 5 == KP
v3 = stap('v3', f'De klas heeft {KN} euro in de klaskas. Ze geeft {KP} % aan een goed doel. Het hele veld is nu {KN} euro. '
          f'Ik verdeel {KN} euro eerlijk over de 100 hokjes. 1 hokje is 1 %. {gelijk(Z(KN, ":", 100), N(EEN))}. Elk '
          f'hokje is dus {t(EEN)} euro: dat is 80 cent. Eén hokje staat in een geel kader.',
          bv.zet(tekst((320, 320), f'alles: {KN} euro', 30, id='v-80'),
                 rechthoek(VX + 9 * CEL, VY + 9 * CEL, VX + 10 * CEL, VY + 10 * CEL, kleur=KIJK, id='v-hokje'),
                 tekst((24, 400), f'1 hokje is 1 %: {gelijk(Z(KN, ":", 100), N(EEN))}', 30, id='v-een')),
          '1 % zoeken', [DOEL_NEMEN], wijs_naar=(287, 337))
assert EEN * 100 == KN  # 0,8 euro is 80 cent
v4 = stap('v4', f'Nu {KP} % van {KN}. Dat zijn {KP} hokjes van elk {t(EEN)} euro. {gelijk(Z(KP, "×", EEN), N(20))}. Dus '
          f'{gelijk(P(KP, KN), N(20))}. De klas geeft 20 euro aan het goede doel.',
          bv.zet(tekst((24, 455), [(f'{gelijk(P(KP, KN), Z(KP, "×", EEN))} = ', None), (t(procent(KP, KN)), UITKOMST)],
                       30, id='v-zin')),
          '25 hokjes', [DOEL_NEMEN], wijs_naar=(170, 130))
v5 = stap('v5', 'Even nadenken voor we verder gaan.', [], doelen=[DOEL_NEMEN], keuze=keuze(
    f'Waarom deel je {KN} door 100, en niet door {KP}?', [
        ('Omdat je bij een deling altijd door 100 deelt, welk getal er ook staat.',
         'Nee. Bij een gewone deling kan je door elk getal delen. Hier deel je door 100 omdat het veld 100 hokjes heeft.',
         False),
        ('Omdat procent "per honderd" betekent: het hele veld heeft 100 hokjes.',
         f'Juist. Zo vind je hoeveel 1 hokje is: 1 %. Daarna neem je er {KP} van.', True),
        (f'Omdat {KP} % kleiner is dan 100 %: je deelt door het grootste getal.',
         f'Nee. Je deelt niet door het grootste getal. Deel je {KN} door {KP}, dan verdeel je {KN} in {KP} stukken. Je '
         f'zoekt {KP} hokjes van de 100.', False),
    ]), klasmoment='Overleg met je buur: waarom door 100? Steek daarna je vinger op.')
veld = fase('veld', 'kijk', 'Kijk mee: honderd hokjes', [v1, v2, v3, v4, v5])

# ── Kijk mee: getallenlijn en rekenzin (dezelfde opgave) ────────────────────

bg = Bord('g')
g1 = stap('g1', f'Nu tekenen we hetzelfde op een dubbele getallenlijn. Boven staan de procenten, onder de euro\'s. 0 % is '
          f'niets: 0. 100 % is alles: {KN}.',
          bg.zet(tekst((24, 62), f'{KP} % van {KN}', 34, id='g-titel'), getallenlijn('g', KN)),
          'Dubbele getallenlijn', [DOEL_NEMEN], wijs_naar=(540, 230))
HELFT, VIERDE = F(KN, 2), F(KN, 4)
assert procent(50, KN) == HELFT and procent(25, KN) == VIERDE == HELFT / 2
g2 = stap('g2', f'50 % is de helft van 100 %. De helft van {KN} is {t(HELFT)}. {gelijk(Z(KN, ":", 2), N(HELFT))}. Ik '
          f'schrijf {t(HELFT)} onder 50 %.',
          bg.zet(merk('g', 50, HELFT, UITKOMST), tekst((24, 320), f'50 % is de helft: {gelijk(Z(KN, ":", 2), N(HELFT))}',
                                                       30, id='g-helft')),
          '50 % is de helft', [DOEL_NEMEN], wijs_naar=(300, 230))
g3 = stap('g3', f'25 % is de helft van 50 %. Dat is een vierde van het geheel. {gelijk(Z(KN, ":", 4), N(VIERDE))}. Of: de '
          f'helft van {t(HELFT)} is {t(VIERDE)}. Ik schrijf {t(VIERDE)} onder 25 %. Net als in het honderdveld: '
          f'{gelijk(P(KP, KN), N(VIERDE))}.',
          bg.zet(merk('g', 25, VIERDE, UITKOMST),
                 tekst((24, 370), f'25 % is een vierde: {gelijk(Z(KN, ":", 4), N(VIERDE))}', 30, id='g-vierde')),
          '25 % is een vierde', [DOEL_NEMEN], wijs_naar=(180, 230))
g4 = stap('g4', f'Nu schrijven we het als rekenzin. Er zijn twee wegen. Weg 1 gaat via 1 %. 1 % is een honderdste: '
          f'{gelijk(Z(KN, ":", 100), N(EEN))}. {KP} % is {KP} keer zoveel: {gelijk(Z(KP, "×", EEN), N(20))}.',
          bg.zet(*bg.leeg(tekst((24, 62), 'Weg 1: via 1 %', 28, KOP, id='g-weg1')),
                 tekst((24, 110), gelijk(P(1, KN), Z(KN, ':', 100), N(EEN)), 30, id='g-een'),
                 tekst((24, 158), [(f'{gelijk(P(KP, KN), Z(KP, "×", EEN))} = ', None), (t(procent(KP, KN)), UITKOMST)],
                       30, id='g-via1')),
          'Weg 1: via 1 %', [DOEL_NEMEN], wijs_naar=(200, 150))
FACTOR = F(KP, 100)
assert FACTOR == F('0.25') and FACTOR * KN == procent(KP, KN)
g5 = stap('g5', f'Nu weg 2. Eerst schrijf ik {KP} % anders. {KP} % is {KP}/100: {KP} honderdsten. Als kommagetal is dat '
          f'{t(FACTOR)}. Op het bord staat: {KP} % is {KP}/100 is {t(FACTOR)}.',
          bg.zet(tekst((24, 215), 'Weg 2: "van" wordt "maal"', 28, KOP, id='g-weg2'),
                 tekst((24, 285), f'{KP} % =', 30, id='g-is'), breuk(KP, 100, (150, 275), 'g-br', 36),
                 tekst((210, 285), f'= {t(FACTOR)}', 30, id='g-komma')),
          'Weg 2: het kommagetal', [DOEL_FACTOR], wijs_naar=(240, 275))
g6 = stap('g6', f'Nu wordt het woordje "van" "maal". Ik schrijf eronder: {gelijk(P(KP, KN), Z(FACTOR, "×", KN), N(20))}. '
          f'{KP} % is hier de vermenigvuldigingsfactor {t(FACTOR)}: je vermenigvuldigt {KN} met {t(FACTOR)}. Dat staat in '
          'het geel op het bord.',
          bg.zet(tekst((24, 375), [(f'{gelijk(P(KP, KN), Z(FACTOR, "×", KN))} = ', None),
                                   (t(procent(KP, KN)), UITKOMST)], 30, id='g-factor'),
                 tekst((24, 440), f'De vermenigvuldigingsfactor is {t(FACTOR)}.', 28, KIJK, id='g-uitleg')),
          'Weg 2: maal', [DOEL_FACTOR, DOEL_NEMEN], wijs_naar=(250, 365))

HANDIG = [(50, 'de helft', 2), (25, 'een vierde', 4), (10, 'een tiende', 10), (1, 'een honderdste', 100)]
rijen = []
for i, (p, deel, deler) in enumerate(HANDIG):
    assert procent(p, KN) == F(KN, deler) and F(p, 100) == F(1, deler)
    y = 130 + 60 * i
    rijen += [tekst((30, y), f'{p} %', 30, id=f'h-p{p}'), tekst((130, y), deel, 28, id=f'h-d{p}'),
              tekst((350, y), [(f'{KN} : {deler} = ', None),
                               (t(procent(p, KN)), UITKOMST)], 30, id=f'h-r{p}')]
    TEL['zinnen'] += 1  # de rij KN : deler = procent(p, KN), nagerekend met de assert hierboven
assert procent(75, KN) == 3 * procent(25, KN) == 60
g7 = stap('g7', 'Sommige procenten zijn handig. Die ken je best uit je hoofd. 50 % is de helft: deel door 2. 25 % is een '
          'vierde: deel door 4. 10 % is een tiende: deel door 10. 10 hokjes van de 100 is een tiende; 10 keer 10 % is 100 %. 1 % is een honderdste: deel door 100. En 75 % is '
          '3 keer 25 %.',
          bg.zet(*bg.leeg(tekst((30, 70), 'procent', 28, KOP, id='h-kop1')), tekst((130, 70), 'deel', 28, KOP, id='h-kop2'),
                 tekst((350, 70), f'van {KN}', 28, KOP, id='h-kop3'), rijen,
                 tekst((30, 400), [(f'75 % is 3 keer 25 %: 3 × {t(procent(25, KN))} = ', None),
                                   (t(procent(75, KN)), UITKOMST)], 30, id='h-75')),
          'Handige procenten', [DOEL_NEMEN])
TEL['zinnen'] += 1  # 3 × 20 = 60, nagerekend met de assert hierboven
g8 = stap('g8', 'Denk terug aan weg 2: "van" wordt "maal".', [], doelen=[DOEL_FACTOR], waarom=waarom(
    f'Waarom is {KP} % van {KN} hetzelfde als {t(FACTOR)} × {KN}?',
    f'{KP} % betekent {KP} per honderd: {KP}/100, of {t(FACTOR)}. Een deel van een getal nemen is vermenigvuldigen met '
    f'dat deel. Zo is de helft van {KN} ook {gelijk(Z(F("0.5"), "×", KN), N(HELFT))}. En '
    f'{gelijk(P(KP, KN), Z(FACTOR, "×", KN), N(20))}.'))
lijnfase = fase('lijn', 'kijk', 'Kijk mee: getallenlijn en rekenzin', [g1, g2, g3, g4, g5, g6, g7, g8])

# ── Doe mee: 75 % van 40 (handig) en 12 % van 300 (via 1 %) ────────────────

DP, DN = 75, 40
D25, D75, DF = procent(25, DN), procent(DP, DN), F(DP, 100)
assert (D25, D75, DF) == (10, 30, F('0.75')) and 3 * D25 == D75 == DN - D25
TEL['opgaven'] += 1
bd = Bord('d')
d1 = stap('d1', f'Een nieuwe opgave: {DP} % van {DN}. Ik teken een dubbele getallenlijn. Boven staan de procenten, onder '
          'de getallen. Nu jij: welk getal hoort bij 100 %?',
          bd.zet(tekst((24, 62), f'{DP} % van {DN}', 34, id='d-titel'), getallenlijn('d', DN, None, 'd1')),
          'Alles is 100 %', [DOEL_NEMEN], wijs_naar=(540, 236),
          invul=invul(f'100 % van {DN} =', sleutel(a(DN), procent(100, DN)), [
              'Wat betekent 100 %? Hoeveel is dat hier?',
              '100 % is alles. Kijk naar de titel van het bord.',
              f'{gelijk(P(100, DN), N(DN))}.'], [
              gekend('100', fout_procent_is_getal(100, DN), 'Dat is het procent. Onder de lijn komt het getal. 100 % is '
                     'alles: het hele getal uit de opgave.'),
              gekend(a(procent(1, DN)), procent(1, DN), f'Je deelde {DN} door 100. Dat is 1 %. Maar 100 % is alles: het '
                     'hele getal.')]))
d2 = stap('d2', f'100 % is alles: {DN}. Nu zoek ik 25 %. 25 % is een vierde. {gelijk(Z(DN, ":", 4), N(D25))}. Ik schrijf '
          f'{t(D25)} onder 25 %.',
          bd.zet(merk('d', 25, D25, UITKOMST), tekst((24, 320), f'25 % is een vierde: {gelijk(Z(DN, ":", 4), N(D25))}', 30,
                                                     id='d-vierde')),
          '25 % is een vierde', [DOEL_NEMEN], wijs_naar=(180, 236))
d3 = stap('d3', f'Nu jij: {DP} %. {DP} % is 3 keer 25 %.',
          bd.zet(merk('d', DP, D75, UITKOMST, 'd3')), '75 % zoeken', [DOEL_NEMEN], wijs_naar=(420, 236),
          invul=invul(f'{DP} % van {DN} =', sleutel(a(D75), D75), [
              f'Hoeveel is 25 % van {DN}? Kijk op de getallenlijn.',
              f'25 % van {DN} is {t(D25)}. {DP} % is 3 keer 25 %.',
              f'{gelijk(Z(3, "×", D25), N(D75))}. Of: 100 % min 25 %, dus {gelijk(Z(DN, "−", D25), N(D75))}.'], [
              gekend(a(D25), procent(25, DN), f'Dat is 25 % van {DN}. {DP} % is 3 keer zoveel.'),
              gekend(a(3 * DN), 3 * DN, f'Je rekende 3 × {DN}. Neem eerst 25 % van {DN}. Reken dan 3 keer '
                     'dat getal.')]),
          klasmoment='Schrijf je antwoord op je wisbordje. Steek het omhoog.')
d4 = stap('d4', f'{DP} % van {DN} is {t(D75)}. Nu weg 2. Schrijf {DP} % als kommagetal. Dat is de '
          'vermenigvuldigingsfactor.',
          bd.zet(tekst((24, 420), f'{DP} % =', 30, id='d-is'), breuk(DP, 100, (155, 410), 'd-br', 36),
                 tekst((210, 420), '=', 30, id='d-gelijk'),
                 tekst((236, 420), t(DF), 30, UITKOMST, id='d-komma', verborgen_tot='d4')),
          'Weg 2: het kommagetal', [DOEL_FACTOR], wijs_naar=(250, 410),
          invul=invul(f'{DP} % als kommagetal:', sleutel(a(DF), F(DP, 100)), [
              f'{DP} % is {DP}/100. Hoe schrijf je {DP} honderdsten als kommagetal?',
              f'Deel {DP} door 100.',
              f'{gelijk(Z(DP, ":", 100), N(DF))}.'], [
              gekend(str(DP), DP, f'{DP} is het procent. Deel nog door 100.'),
              gekend(a(F(DP, 10)), F(DP, 10), 'Je deelde door 10. Procent is per honderd: deel door 100.')],
              na_juist=f'{gelijk(P(DP, DN), Z(DF, "×", DN), N(D75))}. Dezelfde uitkomst.'))

EP, EN = 12, 300
E1, E12, EF = procent(1, EN), procent(EP, EN), F(EP, 100)
assert (E1, E12, EF) == (3, 36, F('0.12')) and EP * E1 == E12 == EF * EN
TEL['opgaven'] += 1
d5 = stap('d5', f'Een nieuwe opgave: {EP} % van {EN}. {EP} % is geen handig procent. Daarom zoek ik eerst 1 %. Nu jij.',
          bd.zet(*bd.leeg(tekst((24, 62), f'{EP} % van {EN}', 34, id='e-titel')),
                 tekst((24, 140), gelijk(P(1, EN), Z(EN, ':', 100), N(E1)), 30, id='e-een', verborgen_tot='d5',
                       plaatshouder=f'1 % van {EN} = ?')),
          'Eerst 1 %', [DOEL_NEMEN], wijs_naar=(200, 130),
          invul=invul(f'1 % van {EN} =', sleutel(a(E1), E1), [
              '1 % is een honderdste. Door welk getal deel je?',
              f'Deel {EN} door 100.',
              f'{gelijk(Z(EN, ":", 100), N(E1))}.'], [
              gekend(a(procent(10, EN)), procent(10, EN), 'Je deelde door 10. Dat is 10 %. Voor 1 % deel je door 100.'),
              gekend(a(fout_deel_door_procent(EP, EN)), fout_deel_door_procent(EP, EN),
                     f'Je rekende {EN} : {EP}. Deel niet door het procent. Voor 1 % deel je door 100.')]),
          klasmoment='Schrijf 1 % van 300 op je wisbordje.')
d6 = stap('d6', f'1 % van {EN} is {t(E1)}. {EP} % is {EP} keer zoveel.',
          bd.zet(tekst((24, 210), gelijk(P(EP, EN), Z(EP, '×', E1), N(E12)), 30, id='e-twaalf', verborgen_tot='d6',
                       plaatshouder=f'{EP} % van {EN} = {EP} × {t(E1)} = ?')),
          '12 keer 1 %', [DOEL_NEMEN], wijs_naar=(200, 200),
          invul=invul(f'{EP} % van {EN} =', sleutel(a(E12), E12), [
              f'Hoeveel is 1 % van {EN}?',
              f'1 % is {t(E1)}. Reken {EP} × {t(E1)}.',
              f'{gelijk(Z(EP, "×", E1), N(E12))}.'], [
              gekend(a(EP + E1), EP + E1, f'Je rekende {EP} + {t(E1)}. {EP} % is {EP} keer 1 %: reken {EP} × {t(E1)}.'),
              gekend(a(fout_deel_door_procent(EP, EN)), fout_deel_door_procent(EP, EN),
                     f'Je rekende {EN} : {EP}. Deel niet door het procent. Reken {EP} × {t(E1)}.'),
              gekend(a(EP * procent(10, EN)), EP * procent(10, EN),
                     f'Je rekende {EP} × {t(procent(10, EN))}. Maar 1 % van {EN} is {t(E1)}, niet {t(procent(10, EN))}.')]))
d7 = stap('d7', f'Controleer nu met weg 2. {EP} % is {EP}/100. Als kommagetal is dat {t(EF)}. Reken {t(EF)} × {EN}.',
          bd.zet(tekst((24, 300), f'{EP} % =', 30, id='e-is'), breuk(EP, 100, (155, 290), 'e-br', 36),
                 tekst((210, 300), f'= {t(EF)}', 30, id='e-komma'),
                 tekst((24, 390), f'Controle: {gelijk(Z(EF, "×", EN), N(E12))}', 30, CONTROLE, id='e-contr',
                       verborgen_tot='d7', plaatshouder=f'Controle: {t(EF)} × {EN} = ?')),
          'Controleer met weg 2', [DOEL_FACTOR, DOEL_NEMEN], wijs_naar=(200, 380),
          invul=invul(f'{t(EF)} × {EN} =', sleutel(a(E12), EF * EN), [
              f'Hoeveel is {EP} × {EN}?',
              f'{gelijk(Z(EP, "×", EN), N(EP * EN))}. Deel nog door 100, want {t(EF)} is {EP} honderdsten.',
              f'{gelijk(Z(EP * EN, ":", 100), N(E12))}.'], [
              gekend(a(F(EP, 10) * EN), F(EP, 10) * EN, f'Je rekende {t(F(EP, 10))} × {EN}. Maar {EP} % is {t(EF)}, '
                     f'niet {t(F(EP, 10))}.'),
              gekend(a(EP * EN), fout_niet_door_100(EP, EN), f'Je rekende {EP} × {EN}. Deel nog door 100: {t(EF)} is '
                     f'{EP} honderdsten.')],
              na_juist=f'Twee wegen, dezelfde uitkomst: {t(E12)}.'))
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7])

# ── Zoek de fout: Sem neemt 20 % van 60 door te delen door 20 ───────────────

SP, SN = 20, 60
SEM, JUIST, S10 = fout_deel_door_procent(SP, SN), procent(SP, SN), procent(10, SN)
assert (SEM, JUIST, S10) == (3, 12, 6) and SEM < S10  # Sem vond minder dan 10 %: dat kan niet
TEL['opgaven'] += 1
bf = Bord('f')
f1 = stap('f1', f'Sem rekende {SP} % van {SN}. Lees zijn werk op het bord. Hij kwam {t(SEM)} uit. Klopt '
          'zijn som? Of is het de verkeerde som?',
          bf.zet(tekst((24, 62), 'Zo rekende Sem:', 28, id='f-titel'),
                 tekst((24, 140), f'{SP} % van {SN}', 40, id='f-opgave'),
                 tekst((24, 210), gelijk(Z(SN, ':', SP), N(SEM)), 40, id='f-deling'),
                 tekst((24, 280), f'Antwoord: {t(SEM)}', 40, id='f-antw')),
          'Het werk van Sem', [DOEL_NEMEN], wijs_naar=(120, 200))
f2 = stap('f2', 'Sem maakte één fout.', [], doelen=[DOEL_NEMEN], keuze=keuze('Welke fout maakte Sem?', [
    (f'Hij rekende {SN} : {SP} fout: dat is niet {t(SEM)}.',
     f'Nee. {gelijk(Z(SN, ":", SP), N(SEM))} klopt. Maar dat is niet de deling die je nodig hebt.', False),
    (f'Hij moest {SN} − {SP} doen: je neemt {SP} weg.',
     f'Nee. {gelijk(Z(SN, "−", SP), N(SN - SP))}. Een procent nemen is geen aftrekking.', False),
    ('Hij deelde door het procent, maar procent is per honderd.',
     f'Juist! {SP} % is {SP} van de 100. Het betekent niet "deel door {SP}". Kijk of het kan: 10 % van {SN} is al '
     f'{t(S10)}. Dan kan {SP} % geen {t(SEM)} zijn.', True),
    (f'Hij vergat een komma: het moest {t(F(SEM, 10))} zijn.',
     f'Nee. Er hoort geen komma in deze uitkomst. Sem deelde door het procent: door {SP}.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
f3 = stap('f3', f'Ik streep het werk van Sem door. Reken nu zelf {SP} % van {SN}.',
          bf.zet(lijn((20, 198), (230, 198), CONTROLE, 3, 'f-weg1'), lijn((20, 268), (250, 268), CONTROLE, 3, 'f-weg2'),
                 tekst((24, 380), gelijk(P(SP, SN), N(JUIST)), 40, UITKOMST, id='f-juist', verborgen_tot='f3',
                       plaatshouder=f'{SP} % van {SN} = ?')),
          'Verbeter', [DOEL_NEMEN], wijs_naar=(150, 370),
          invul=invul(f'{SP} % van {SN} =', sleutel(a(JUIST), JUIST), [
              f'Hoeveel is 10 % van {SN}?',
              f'10 % van {SN} is {t(S10)}. {SP} % is 2 keer zoveel.',
              f'{gelijk(Z(2, "×", S10), N(JUIST))}. Of: {gelijk(Z(F(SP, 100), "×", SN), N(JUIST))}.'], [
              gekend(a(SEM), fout_deel_door_procent(SP, SN), f'Dat is de uitkomst van Sem: {SN} : {SP}. Deel niet door '
                     'het procent.'),
              gekend(a(SP * SN), fout_niet_door_100(SP, SN), f'Je rekende {SP} × {SN}. Deel nog door 100.'),
              gekend(a(SN - SP), fout_aftrekken(SP, SN), f'Je rekende {SN} − {SP}. Een procent nemen is geen '
                     'aftrekking.'),
              gekend(a(S10), procent(10, SN), f'Dat is 10 % van {SN}. {SP} % is 2 keer zoveel.')]))
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ───────────────────────────────

ba = Bord('a')


def alleen_opgave(nr, p, n, uitleg, label, hints, fouten, na_juist=None, context=(), sleutel_=None):
    """Een opgave in Alleen: eventueel een context bovenaan, dan 'p % van n =' en het antwoord als '?'."""
    vv = f'a{nr}'
    r = procent(p, n)
    teken = [*context, *met_antwoord(vv, f'{p} % van {n} =', t(r), 320 if context else 260, verborgen_tot=vv)]
    if nr > 1:
        ba.leeg(teken[0])
    TEL['opgaven'] += 1
    return stap(vv, uitleg, ba.zet(teken), 'Reken alleen', [DOEL_NEMEN], invul=invul(
        label, sleutel(sleutel_ or a(r), r), hints, fouten, True, na_juist))


a1 = alleen_opgave(1, 10, 450, 'Nu reken je helemaal alleen. Je mag op papier rekenen. Kies eerst hoe zeker je bent.',
                   '10 % van 450 =', [
                       '10 % is een handig procent. Welk deel is het?',
                       '10 % is een tiende. Deel door 10.',
                       f'{gelijk(Z(450, ":", 10), N(procent(10, 450)))}.'], [
                       gekend('10', fout_procent_is_getal(10, 450), '10 % is niet 10. 10 % is een tiende van het getal: '
                              'deel 450 door 10.'),
                       gekend(a(procent(1, 450)), procent(1, 450), 'Je deelde door 100. Dat is 1 %. Voor 10 % deel je '
                              'door 10.'),
                       gekend(a(fout_aftrekken(10, 450)), fout_aftrekken(10, 450), 'Je rekende 450 − 10. Een procent '
                              'nemen is geen aftrekking. 10 % is een tiende.')])

assert procent(15, 50) == F('7.5') and procent(10, 50) + procent(5, 50) == procent(15, 50)
a2 = alleen_opgave(2, 15, 50, 'Nog een opgave. Kies eerst hoe zeker je bent.', '15 % van 50 =', [
    '15 % is geen handig procent. Zoek eerst 1 %.',
    f'{gelijk(P(1, 50), Z(50, ":", 100), N(procent(1, 50)))}. Reken nu 15 × {t(procent(1, 50))}.',
    f'{gelijk(Z(15, "×", procent(1, 50)), N(procent(15, 50)))}. Of: 10 % is {t(procent(10, 50))} en 5 % is '
    f'{t(procent(5, 50))}. {gelijk(Z(procent(10, 50), "+", procent(5, 50)), N(procent(15, 50)))}.'], [
    gekend(a(fout_1_procent_is_tiende(15, 50)), fout_1_procent_is_tiende(15, 50),
           f'Je nam 1 % gelijk aan {t(F(50, 10))}. Maar {gelijk(Z(50, ":", 100), N(procent(1, 50)))}. Reken '
           f'15 × {t(procent(1, 50))}.'),
    gekend(a(fout_aftrekken(15, 50)), fout_aftrekken(15, 50), 'Je rekende 50 − 15. Een procent nemen is geen '
           'aftrekking.')],
    f'{gelijk(P(15, 50), Z(F(15, 100), "×", 50), N(procent(15, 50)))}.')

KORTING = procent(25, 40)
NIEUW = 40 - KORTING
assert (KORTING, NIEUW) == (10, 30)
a3 = alleen_opgave(3, 25, 40, 'Een opgave uit de winkel. Lees goed: je zoekt de korting, niet de nieuwe prijs.',
                   'De korting in €:', [
                       '25 % is een handig procent. Welk deel is het?',
                       '25 % is een vierde. Reken 40 : 4.',
                       f'{gelijk(Z(40, ":", 4), N(KORTING))}. De korting is {t(KORTING)} euro.'], [
                       gekend(a(NIEUW), fout_rest(25, 40), f'{t(NIEUW)} euro is de nieuwe prijs: wat je nog '
                              'betaalt. Je zoekt de korting zelf.'),
                       gekend(a(fout_deel_door_procent(25, 40)), fout_deel_door_procent(25, 40),
                              'Je rekende 40 : 25. Deel niet door het procent. 25 % is een vierde: reken 40 : 4.'),
                       gekend(a(fout_aftrekken(25, 40)), fout_aftrekken(25, 40), 'Je rekende 40 − 25. Een procent '
                              'nemen is geen aftrekking.')],
                   f'De trui kost nu {gelijk(Z(40, "−", KORTING), N(NIEUW))} euro. Dat is de nieuwe prijs.',
                   context=[tekst((24, 80), 'Een trui kost 40 euro.', 34, id='a3-prijs'),
                            tekst((24, 140), 'Je krijgt 25 % korting.', 34, KIJK, id='a3-korting'),
                            tekst((24, 210), 'Hoeveel euro korting krijg je?', 30, id='a3-vraag')])

FIETS = procent(35, 20)
assert FIETS == 7 and procent(30, 20) + procent(5, 20) == FIETS and procent(5, 20) == procent(10, 20) / 2
a4 = alleen_opgave(4, 35, 20, 'De laatste opgave. Reken rustig.', 'Kinderen met de fiets:', [
    '35 % is geen handig procent. Zoek eerst 10 %.',
    f'10 % van 20 is {t(procent(10, 20))}. 5 % is de helft daarvan: {t(procent(5, 20))}.',
    f'30 % is {gelijk(Z(3, "×", procent(10, 20)), N(procent(30, 20)))}. 35 % is '
    f'{gelijk(Z(procent(30, 20), "+", procent(5, 20)), N(FIETS))}.'], [
    gekend(a(fout_rest(35, 20)), fout_rest(35, 20), 'Zoveel kinderen komen niet met de fiets. Je zoekt de kinderen '
           'die wel met de fiets komen.'),
    gekend(a(fout_niet_door_100(35, 20)), fout_niet_door_100(35, 20), 'Je rekende 35 × 20. Deel nog door 100.'),
    gekend(a(35 - 20), 35 - 20, 'Je rekende 35 − 20. Een procent nemen is geen aftrekking.')],
    f'{gelijk(P(35, 20), Z(F(35, 100), "×", 20), N(FIETS))}.',
    context=[tekst((24, 80), 'In de klas zitten 20 kinderen.', 34, id='a4-klas'),
             tekst((24, 140), '35 % komt met de fiets.', 34, KIJK, id='a4-fiets'),
             tekst((24, 210), 'Hoeveel kinderen zijn dat?', 30, id='a4-vraag')])

REGELS = [('1. Procent betekent per honderd.', None, 24),
          ('2. 50 % is de helft, 25 % een vierde,', None, 24),
          ('10 % een tiende, 1 % een honderdste.', None, 56),
          ('3. Anders: zoek eerst 1 % (deel door 100).', None, 24),
          ('Neem dan het procent keer 1 %.', None, 56),
          ('4. Of: zet het procent om in een kommagetal', None, 24),
          ('en vermenigvuldig:', None, 56),
          (gelijk(P(25, 80), Z(F('0.25'), '×', 80), N(20)), KIJK, 56),
          ('5. De korting is niet de nieuwe prijs.', CONTROLE, 24)]
t_teken = [tekst((x, 62 + 50 * i), r, 28, k, id=f't-{i}') for i, (r, k, x) in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo neem je een procent van een getal. Lees de regels nog eens. Kan je ze zeggen zonder te kijken?',
          ba.zet(t_teken), 'Terugblik', [DOEL_FACTOR, DOEL_NEMEN])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Een procent van een getal nemen',
          'Ik neem een procent van een getal, zoals 25 % van 80. Ik reken via 1 % of met een kommagetal. En ik ken de '
          'handige procenten.', [
              ('procent', 'Per honderd. 25 % betekent 25 van de 100. Het teken is %.'),
              ('honderdveld', 'Een vierkant van 10 rijen met 10 hokjes: 100 hokjes. Het hele veld is 100 %.'),
              ('honderdste', '1 van de 100 gelijke delen. 1 % is een honderdste: je deelt door 100.'),
              ('dubbele getallenlijn', 'Een getallenlijn met boven de procenten en onder de getallen die erbij horen. '
                                       '100 % staat boven het hele getal.'),
              ('kommagetal', 'Een getal met een komma, zoals 0,25 of 7,5. 25 % is als kommagetal 0,25.'),
              ('vermenigvuldigingsfactor', 'Het getal waarmee je vermenigvuldigt. Bij 25 % van 80 is dat 0,25: '
                                           'je rekent 0,25 × 80.'),
              ('korting', 'Het bedrag dat er van de prijs afgaat. Een trui van 40 euro met 10 euro korting kost nog '
                          '30 euro.'),
              ('nieuwe prijs', 'Wat je betaalt na de korting: de oude prijs min de korting.'),
          ], instap, [veld, lijnfase, doe, fout, alleen])

# ── Controle van het bord: wat er getekend staat, tegenover de berekening ───


def eindstand(stappen):
    """Elke tekst met een id zoals hij getekend werd (de laatste versie telt)."""
    uit = {}
    for s in stappen:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


st = eindstand([instap])
assert (st['i-zin'], st['i-uit']) == ('30 % van 90 =', '27')
st = eindstand(veld['stappen'])
assert st['v-br-teller'] == '25' and st['v-br-noemer'] == '100' and st['v-zin'].endswith(' = 20')
st = eindstand(lijnfase['stappen'])
assert (st['g-g-0'], st['g-g-25'], st['g-g-50'], st['g-g-100']) == ('0', '20', '40', '80')
assert (st['g-p-25'], st['g-p-50'], st['g-p-100']) == ('25 %', '50 %', '100 %')
assert st['g-br-teller'] == '25' and st['g-br-noemer'] == '100' and st['g-komma'] == '= 0,25'
assert st['g-factor'] == '25 % van 80 = 0,25 × 80 = 20'
assert [st[f'h-r{p}'] for p, *_ in HANDIG] == ['80 : 2 = 40', '80 : 4 = 20', '80 : 10 = 8', '80 : 100 = 0,8']
st = eindstand(doe['stappen'])
assert (st['d-g-100'], st['d-g-25'], st['d-g-75'], st['d-komma'], st['d-br-teller']) == ('40', '10', '30', '0,75', '75')
assert st['e-br-teller'] == '12' and st['e-komma'] == '= 0,12'
st = eindstand(fout['stappen'])
assert (st['f-deling'], st['f-antw'], st['f-juist']) == ('60 : 20 = 3', 'Antwoord: 3', '20 % van 60 = 12')
st = eindstand(alleen['stappen'])
for vv, z, u in [('a1', '10 % van 450 =', '45'), ('a2', '15 % van 50 =', '7,5'), ('a3', '25 % van 40 =', '10'),
                 ('a4', '35 % van 20 =', '7')]:
    assert (st[f'{vv}-zin'], st[f'{vv}-uit']) == (z, u), f'bord {vv}'
# De getallenlijnen: elk getal staat onder zijn procent (dezelfde x) en klopt.
for f_, vv, geheel in [(lijnfase, 'g', KN), (doe, 'd', DN)]:
    for s in f_['stappen']:
        for el in s['teken']:
            if el['soort'] == 'tekst' and el['id'].startswith(f'{vv}-g-'):
                p = int(el['id'].rsplit('-', 1)[1])
                assert el['plek'][0] == lx(p) and lees(el['delen'][0]['tekst']) == procent(p, geheel), el['id']
                TEL['bord'] += 1
TEL['bord'] += 9  # de opgaven en uitkomsten hierboven (instap, veld, fout, a1 tot a4, de tabel, de breuken)
# Elke verborgen tekst hoort bij de stap die hem vraagt, en elk antwoord dat de leerling typt staat zo op het bord.
alle = [instap] + [s for f_ in LES['config']['fases'] for s in f_['stappen']]
for s in alle:
    for el in s['teken']:
        if 'verborgenTot' in el:
            assert el['verborgenTot'] == s['id'], f'{el["id"]} wordt verborgen tot een andere stap'

n = controleer_veilig(LES)
aantal = len(alle) - 1
assert 26 <= aantal <= 34, f'{aantal} stappen'
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["opgaven"]} opgaven, {TEL["zinnen"]} rekenzinnen (elke kant exact), {TEL["sleutels"]} '
      f'antwoordsleutels, {TEL["fouten"]} gekende fouten en {TEL["bord"]} getallen en zinnen op het bord; {n} '
      f'bordelementen in de veilige zone; {aantal} stappen en de instapvraag. Alles klopt (0 fouten). '
      f'Geschreven: {UIT.relative_to(REPO)}')
