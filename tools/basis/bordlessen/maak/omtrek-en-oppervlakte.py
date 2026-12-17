"""Generator van de bordles "Omtrek en oppervlakte van een rechthoek" (3de en 4de leerjaar, ODS_3406: 2.3.12, 2.3.18).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/omtrek-en-oppervlakte.py
Schrijft public/basis/bordlessen/omtrek-en-oppervlakte.json. Verantwoording: tools/basis/bordlessen/omtrek-en-oppervlakte.md.

Elke figuur staat hier één keer, in centimeter of meter (hoekpunten in wijzerzin, y naar beneden). Daaruit volgen de
tekening op schaal, de maten bij de zijden, de omtrek (de som van de zijden) en de oppervlakte (met de formule van de
schoenveter nagerekend). Elke uitkomst, sleutel en gekende fout in de les komt uit die berekening.

Eigen bouwstenen (niet in bord.py): `figuur` (een veelhoek op schaal met de maten bij de zijden) en `rooster` (dunne
lijnen binnen een rechthoek).
"""

import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, KIJK, KOP, UITKOMST,
    Bord, controleer_veilig, fase, invul, keuze, les, lijn, nl, rechthoek, schrijf, stap, tekst, veelhoek, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'omtrek-en-oppervlakte.json'
TEL = {'sommen': 0, 'sleutels': 0, 'fouten': 0, 'figuren': 0}
O1, O2 = '2.3.12', '2.3.18'

MAAT = 26      # grootte van de maten bij de zijden
REKEN = 28     # grootte van de rekenzinnen op het bord

# ── Rekenen ─────────────────────────────────────────────────────────────────


def zijden(punten):
    """De lengtes van de zijden (alleen horizontale en verticale zijden)."""
    uit = []
    for i, (x1, y1) in enumerate(punten):
        x2, y2 = punten[(i + 1) % len(punten)]
        assert x1 == x2 or y1 == y2, f'zijde {i} van {punten} is schuin'
        uit.append(abs(x2 - x1) + abs(y2 - y1))
    return uit


def schoenveter(punten):
    """De oppervlakte van een veelhoek, los van elke opdeling nagerekend."""
    s = sum(punten[i][0] * punten[(i + 1) % len(punten)][1] - punten[(i + 1) % len(punten)][0] * punten[i][1]
            for i in range(len(punten)))
    return abs(s) // 2


def omtrek(punten):
    TEL['sommen'] += 1
    return sum(zijden(punten))


def rh(b, h):
    """Een rechthoek met basis b en hoogte h: zijde 0 boven, 1 rechts, 2 onder, 3 links."""
    return [(0, 0), (b, 0), (b, h), (0, h)]


def opp(b, h):
    TEL['sommen'] += 1
    return b * h


def som_zin(termen):
    """'6 + 4 + 6 + 4 = 20' uit de termen, en de som."""
    s = sum(termen)
    TEL['sommen'] += 1
    return ' + '.join(nl(t) for t in termen) + ' = ' + nl(s), s


def maal_zin(a, b):
    TEL['sommen'] += 1
    return f'{nl(a)} × {nl(b)} = {nl(a * b)}', a * b


def sleutel(antwoord, berekend):
    assert str(antwoord) == str(berekend), f'sleutel {antwoord} klopt niet: het moet {berekend} zijn'
    TEL['sleutels'] += 1
    return str(antwoord)


def gekend(antwoord, berekend, uitleg):
    assert str(antwoord) == str(berekend), f'gekende fout {antwoord}: de fout uit de uitleg geeft {berekend}'
    TEL['fouten'] += 1
    return (str(antwoord), uitleg)


# ── Tekenen ─────────────────────────────────────────────────────────────────


def figuur(vv, punten, schaal, oorsprong, eenheid, maten, kleur=None, verschuif=None):
    """Een veelhoek op schaal (hoekpunten in cm of m, in wijzerzin) met de maten in blauw bij de zijden `maten`.
    De maat staat buiten de figuur, naast het midden van de zijde. Geeft (elementen, punten in pixels)."""
    ox, oy = oorsprong
    px = [(ox + x * schaal, oy + y * schaal) for x, y in punten]
    lengtes = zijden(punten)
    els = [veelhoek(px, kleur=kleur, id=f'{vv}-fig')]
    for i in maten:
        (x1, y1), (x2, y2) = px[i], px[(i + 1) % len(px)]
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        nx, ny = (y2 - y1), -(x2 - x1)  # naar buiten bij wijzerzin (y naar beneden)
        if ny < 0:
            plek, uitl = (mx, my - 12), 'midden'
        elif ny > 0:
            plek, uitl = (mx, my + 32), 'midden'
        elif nx > 0:
            plek, uitl = (mx + 12, my + 9), 'links'
        else:
            plek, uitl = (mx - 12, my + 9), 'rechts'
        if verschuif and i in verschuif:
            plek = (plek[0] + verschuif[i][0], plek[1] + verschuif[i][1])
        # de maat is de echte lengte, en de tekening is op schaal
        assert abs(x2 - x1) + abs(y2 - y1) == lengtes[i] * schaal
        els.append(tekst((round(plek[0]), round(plek[1])), f'{nl(lengtes[i])} {eenheid}', MAAT, KOP, uitl,
                         f'{vv}-maat{i}'))
    TEL['figuren'] += 1
    return els, px


def rooster(vv, x1, y1, b, h, hokje):
    """Dunne lijnen binnen een rechthoek: de hokjes van 1 cm."""
    return ([lijn((x1 + i * hokje, y1), (x1 + i * hokje, y1 + h * hokje), None, 1, f'{vv}-rv{i}') for i in range(1, b)] +
            [lijn((x1, y1 + j * hokje), (x1 + b * hokje, y1 + j * hokje), None, 1, f'{vv}-rh{j}') for j in range(1, h)])


def regel(vv, y, voor, verborgen=None, na=None, x=40, x_na=None, kleur_na=UITKOMST):
    """Een rekenregel op het bord: 'Omtrek:' in wit en de rekenzin erachter, eventueel verborgen tot een invulstap."""
    els = [tekst((x, y), voor, REKEN, None, 'links', f'{vv}-l')]
    if na:
        els.append(tekst((x_na, y), na, REKEN, kleur_na, 'links', f'{vv}-r', verborgen_tot=verborgen))
    return els


# ── Instap: omtrek van een rechthoek van 8 cm bij 3 cm ──────────────────────

IB, IH = 8, 3
I_PUNT = rh(IB, IH)
I_OMTREK = omtrek(I_PUNT)
I_ZIN, s = som_zin(zijden(I_PUNT))
assert s == I_OMTREK == 22
bi = Bord('i')
i_fig, _ = figuur('i', I_PUNT, 30, (180, 90), 'cm', [2, 3])
instap = stap('instap', f'Eerst een korte vraag. Een rechthoek heeft een basis van {IB} cm en een hoogte van {IH} cm. '
              'Wat is de omtrek? Reken op papier. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(i_fig, regel('i', 300, 'Omtrek:', 'instap', f'{I_ZIN} cm', x_na=150)),
              doelen=[O2], invul=invul('Omtrek (in cm):', sleutel('22', I_OMTREK), []))

# ── Kijk mee: op een rooster (6 cm bij 4 cm) ────────────────────────────────

B, H = 6, 4
K_PUNT = rh(B, H)
HOKJE, RX, RY = 40, 180, 90
K_OMTREK = omtrek(K_PUNT)
K_OPP = opp(B, H)
assert K_OMTREK == 20 and K_OPP == 24 == schoenveter(K_PUNT) == H * B
K_SOM, s = som_zin(zijden(K_PUNT))
assert s == K_OMTREK
K_RIJEN, s = maal_zin(H, B)   # 4 rijen van 6
assert s == K_OPP

br = Bord('r')
r_fig, r_px = figuur('r', K_PUNT, HOKJE, (RX, RY), 'cm', [])
r1 = stap('r1', 'Kijk naar deze rechthoek. Hij ligt op een rooster. Elk hokje is 1 cm lang en 1 cm breed. Ik wil twee '
          'dingen weten. Hoe lang is de weg rond de rechthoek? En hoeveel plaats neemt hij in?',
          br.zet(rooster('r', RX, RY, B, H, HOKJE), r_fig), 'Een rechthoek op een rooster', [O1])

r_rand = veelhoek(r_px, kleur=KIJK, dikte=5, id='r-rand')
r_maten, _ = figuur('r2', K_PUNT, HOKJE, (RX, RY), 'cm', [0, 1, 2, 3])
r_maten = r_maten[1:]  # alleen de maten, de rechthoek staat er al
r2 = stap('r2', f'De weg rond een figuur heet de omtrek. Ik volg de rand met mijn vinger. Bovenaan tel ik {B} hokjes: '
          f'{B} cm. Rechts tel ik {H} hokjes: {H} cm. Onderaan weer {B} cm. Links weer {H} cm.',
          br.zet(r_rand, r_maten), 'Volg de rand', [O1], wijs_naar=(RX + B * HOKJE, RY))
r3 = stap('r3', f'Voor de omtrek tel ik de lengtes van alle zijden op: {K_SOM}. De omtrek is {K_OMTREK} cm. Een '
          'omtrek is een lengte. Daarom schrijf ik cm.',
          br.zet(tekst((40, 345), 'Omtrek:', REKEN, None, 'links', 'r-om-l'),
                 tekst((150, 345), f'{K_SOM} cm', REKEN, UITKOMST, 'links', 'r-om-r')),
          'Tel de zijden op', [O1])

hokje = rechthoek(RX, RY, RX + HOKJE, RY + HOKJE, kleur=KIJK, vulling=True, dikte=3, id='r-hokje')
hokje['vervangt'] = ['r-rand'] + [e['id'] for e in r_maten]
r4 = stap('r4', 'Nu de oppervlakte: hoeveel plaats neemt de rechthoek in? Kijk naar het gele hokje. Het is 1 cm lang en '
          '1 cm breed. Zo een hokje heet een vierkante centimeter. Je schrijft 1 cm².',
          br.zet(hokje, tekst((RX - 12, RY + 29), '1 cm²', MAAT, KIJK, 'rechts', 'r-hokje-naam')),
          'Een vierkante centimeter', [O1], wijs_naar=(RX + HOKJE // 2, RY + HOKJE // 2))
rij1 = rechthoek(RX, RY, RX + B * HOKJE, RY + HOKJE, kleur=KIJK, vulling=True, dikte=2, id='r-rij1')
rij1['vervangt'] = ['r-hokje']
tel_rij = [tekst((RX + HOKJE // 2 + i * HOKJE, RY + 29), str(i + 1), 22, KIJK, 'midden', f'r-tel{i}') for i in range(B)]
r5 = stap('r5', f'De oppervlakte is het aantal hokjes binnenin. Ik tel de hokjes van de eerste rij: 1, 2, 3, 4, 5, 6. In '
          f'één rij liggen {B} hokjes.', br.zet(rij1, tel_rij), 'Tel de hokjes', [O1], wijs_naar=(RX + B * HOKJE - 20, RY + 20))
assert len(tel_rij) == B

rijen = [tekst((RX + B * HOKJE + 22, RY + 29 + j * HOKJE), str(j + 1), 26, KIJK, 'midden', f'r-rij-nr{j}')
         for j in range(H)]
r6 = stap('r6', f'Hoeveel rijen zijn er? Ik tel ze rechts: 1, 2, 3, 4. Er zijn {H} rijen van {B} hokjes. {K_RIJEN}. '
          f'De oppervlakte is {K_OPP} cm².',
          br.zet(rijen, tekst((40, 405), 'Oppervlakte:', REKEN, None, 'links', 'r-opp-l'),
                 tekst((200, 405), f'{K_RIJEN} cm²', REKEN, UITKOMST, 'links', 'r-opp-r')),
          'Tel de rijen', [O1], wijs_naar=(RX + B * HOKJE + 22, RY + 80))
assert len(rijen) == H

r7 = stap('r7', f'Even nadenken. De omtrek is {K_OMTREK} cm. De oppervlakte is {K_OPP} cm².', [], doelen=[O1],
          keuze=keuze('Wat is het verschil tussen de omtrek en de oppervlakte?', [
              ('Voor de omtrek tel je de hokjes binnenin. Voor de oppervlakte volg je de rand.',
               'Nee, het is omgekeerd. Volg je de rand, dan heb je de omtrek. Tel je de hokjes binnenin, dan heb je de '
               'oppervlakte.', False),
              ('De omtrek is de weg rond de figuur. De oppervlakte is de plaats binnenin.',
               f'Juist. Voor de omtrek volg je de rand: {K_OMTREK} cm. Voor de oppervlakte tel je de hokjes binnenin: '
               f'{K_OPP} cm².', True),
              ('Er is geen verschil: de omtrek en de oppervlakte zijn allebei lengtes in cm.',
               'Nee. Alleen de omtrek is een lengte, in cm. De oppervlakte tel je in hokjes: in cm².', False),
          ]), klasmoment='Overleg met je buur: wat is de omtrek, en wat is de oppervlakte? Steek daarna je vinger op.')
rooster_fase = fase('rooster', 'kijk', 'Kijk mee: op een rooster', [r1, r2, r3, r4, r5, r6, r7])

# ── Kijk mee: alleen de maten (dezelfde rechthoek) ──────────────────────────

bm = Bord('m')
m_fig, m_px = figuur('m', K_PUNT, HOKJE, (RX, RY), 'cm', [2, 3])
m1 = stap('m1', f'Nu zonder rooster. Het is dezelfde rechthoek. Er staan maar twee maten bij. De zijde onderaan is de '
          f'basis: {B} cm. De zijde links is de hoogte: {H} cm.', bm.zet(m_fig), 'Alleen de maten', [O1])

m_over, _ = figuur('m2', K_PUNT, HOKJE, (RX, RY), 'cm', [0, 1])
m2 = stap('m2', f'Bij een rechthoek zijn de overstaande zijden even lang. De zijde bovenaan ligt tegenover de basis: ook '
          f'{B} cm. De zijde rechts ligt tegenover de hoogte: ook {H} cm.',
          bm.zet(lijn(m_px[0], m_px[1], KIJK, 5, 'm-boven'), lijn(m_px[1], m_px[2], KIJK, 5, 'm-rechts'), m_over[1:]),
          'Overstaande zijden', [O1], wijs_naar=(m_px[1][0], m_px[1][1] + 20))
m3 = stap('m3', f'De omtrek: ik tel de lengtes van de vier zijden op. {K_SOM}. De omtrek is {K_OMTREK} cm, net als op '
          'het rooster.',
          bm.zet(tekst((40, 345), 'Omtrek:', REKEN, None, 'links', 'm-om-l'),
                 tekst((150, 345), f'{K_SOM} cm', REKEN, UITKOMST, 'links', 'm-om-r')),
          'De omtrek', [O1, O2])
M_ZIN, s = maal_zin(B, H)
assert s == K_OPP
m4 = stap('m4', f'De oppervlakte reken ik met basis × hoogte. {M_ZIN}. De oppervlakte is {K_OPP} cm². Op het rooster '
          f'telde ik {H} rijen van {B}: {K_RIJEN}. {B} × {H} en {H} × {B} geven allebei {K_OPP}: de volgorde maakt niet uit.',
          bm.zet(tekst((40, 405), 'Oppervlakte: basis × hoogte', REKEN, None, 'links', 'm-opp-l'),
                 tekst((172, 450), f'{M_ZIN} cm²', REKEN, UITKOMST, 'links', 'm-opp-r')),
          'De oppervlakte', [O1, O2])
m5 = stap('m5', 'Kijk nog eens naar de basis en de hoogte.', [], doelen=[O1], waarom=waarom(
    'Waarom mag je basis × hoogte rekenen, zonder de hokjes te tellen?',
    f'De basis zegt hoeveel hokjes er in één rij passen: {B}. De hoogte zegt hoeveel rijen er zijn: {H}. Basis × hoogte '
    f'is dus {M_ZIN}: zo tel je alle hokjes in één keer.'))
maten_fase = fase('kijk', 'kijk', 'Kijk mee: alleen de maten', [m1, m2, m3, m4, m5])

# ── Doe mee: een vierkant (7 cm), dan een L-vorm (in m) ─────────────────────

Z = 7
V_PUNT = rh(Z, Z)
V_OMTREK = omtrek(V_PUNT)
V_OPP = opp(Z, Z)
assert V_OMTREK == 4 * Z == 28 and V_OPP == schoenveter(V_PUNT) == 49
V_SOM, s = som_zin(zijden(V_PUNT))
V_KORT, s2 = maal_zin(4, Z)
V_MAAL, s3 = maal_zin(Z, Z)
assert s == s2 == V_OMTREK and s3 == V_OPP

bd = Bord('d')
v_fig, _ = figuur('v', V_PUNT, 30, (195, 70), 'cm', [2])
d1 = stap('d1', f'Een nieuwe figuur: een vierkant. Er staat één maat bij: de zijde is {Z} cm. Bij een vierkant zijn alle '
          f'vier de zijden even lang. Ik reken de omtrek: {V_SOM}. Korter: {V_KORT}. De omtrek is {V_OMTREK} cm.',
          bd.zet(v_fig, tekst((40, 355), 'Omtrek:', REKEN, None, 'links', 'v-om-l'),
                 tekst((150, 355), f'{V_SOM} cm', REKEN, UITKOMST, 'links', 'v-som-r'),
                 tekst((40, 400), 'Korter:', REKEN, None, 'links', 'v-kort-l'),
                 tekst((150, 400), f'{V_KORT} cm', REKEN, UITKOMST, 'links', 'v-om-r')),
          'Een vierkant', [O1, O2])
d2 = stap('d2', 'Nu de oppervlakte van het vierkant. Eerst de eenheid.', [], doelen=[O2], keuze=keuze(
    'In welke eenheid schrijf je de oppervlakte van dit vierkant?', [
        ('cm', 'Nee. In cm schrijf je een lengte, zoals de omtrek. De oppervlakte tel je in hokjes van 1 cm lang en '
               '1 cm breed: in cm².', False),
        ('m²', 'Nee. Het vierkant is gemeten in cm, niet in m. Dan tel je hokjes van 1 cm²: je schrijft cm².', False),
        ('cm²', 'Juist. De oppervlakte tel je in vierkante centimeters: cm².', True),
    ]), klasmoment='Schrijf de eenheid op je wisbordje. Steek je wisbordje omhoog.')
d3 = stap('d3', 'Nu jij. Reken de oppervlakte van het vierkant.',
          bd.zet(regel('v2', 450, 'Oppervlakte:', 'd3', f'{V_MAAL} cm²', x_na=200)), 'De oppervlakte', [O2],
          invul=invul('Oppervlakte (in cm²):', sleutel('49', V_OPP), [
              'Hoe reken je de oppervlakte van een rechthoek of een vierkant?',
              f'Basis × hoogte. Bij een vierkant zijn de basis en de hoogte allebei {Z} cm.',
              f'{V_MAAL}. De oppervlakte is {V_OPP} cm².'], [
              gekend('28', V_OMTREK, f'{V_OMTREK} cm is de omtrek: de weg rond het vierkant. Voor de oppervlakte '
                     'reken je basis × hoogte.'),
              gekend('14', Z + Z, f'Je telde {Z} + {Z}. Bij de oppervlakte vermenigvuldig je: basis × hoogte.')]),
          klasmoment='Schrijf de oppervlakte op je wisbordje. Steek je wisbordje omhoog.')

# De L-vorm: een speelplaats, 9 m breed en 6 m hoog, met rechtsboven een stuk van 5 m bij 3 m eruit.
L_PUNT = [(0, 0), (4, 0), (4, 3), (9, 3), (9, 6), (0, 6)]
L_ZIJDEN = zijden(L_PUNT)
assert L_ZIJDEN == [4, 3, 5, 3, 9, 6]
LS, LO = 30, (110, 75)
A_B, A_H = 4, 6          # rechthoek A: links, de hele hoogte
B_B, B_H = 9 - 4, 3      # rechthoek B: rechts onderaan
assert B_B == L_ZIJDEN[2] and B_H == L_ZIJDEN[3] and A_B == L_ZIJDEN[0] and A_H == L_ZIJDEN[5]
L_A, L_B = opp(A_B, A_H), opp(B_B, B_H)
L_OPP = schoenveter(L_PUNT)
L_OMTREK = omtrek(L_PUNT)
A_ZIN, s = maal_zin(A_B, A_H)
assert s == L_A == 24
B_ZIN, s = maal_zin(B_B, B_H)
assert s == L_B == 15
L_SAMEN, s = som_zin([L_A, L_B])
assert s == L_OPP == 39
L_OM_ZIN, s = som_zin(L_ZIJDEN)
assert s == L_OMTREK == 30 == 2 * (9 + 6)
SNEDE = L_ZIJDEN[3]   # de gele lijn is even lang als de zijde rechts: 3 m
L_GROOT = opp(9, 6)   # de rechthoek rond de L
assert L_GROOT - opp(5, 3) == L_OPP  # 54 − 15 = 39: de L is de grote rechthoek min het stuk rechtsboven

l_fig, l_px = figuur('l', L_PUNT, LS, LO, 'm', range(6))
c = l_px[2]  # de binnenhoek
snede = lijn(c, (c[0], l_px[4][1]), KIJK, 4, 'l-snede')
assert l_px[4][1] - c[1] == SNEDE * LS
l_a = tekst(((l_px[0][0] + c[0]) // 2, (l_px[0][1] + l_px[5][1]) // 2 + 12), 'A', 34, KIJK, 'midden', 'l-A')
l_b = tekst(((c[0] + l_px[3][0]) // 2, (c[1] + l_px[4][1]) // 2 + 12), 'B', 34, KIJK, 'midden', 'l-B')
d4 = stap('d4', 'Een nieuwe opgave: een speelplaats in de vorm van een L. Alle maten staan erbij, in m. De speelplaats is '
          'geen rechthoek. Daarom deel ik ze op in twee rechthoeken. Ik trek een gele lijn. Nu heb ik rechthoek A en '
          'rechthoek B.',
          bd.zet(*bd.leeg(l_fig[0]), l_fig[1:], snede, l_a, l_b), 'Deel op in rechthoeken', [O2],
          wijs_naar=(c[0], c[1] + 45))
d5 = stap('d5', 'Nu jij. Reken de oppervlakte van rechthoek A. Lees de maten af op de figuur.',
          bd.zet(regel('la', 340, 'A:', 'd5', f'{A_ZIN} m²', x_na=90)), 'Rechthoek A', [O2],
          invul=invul('Oppervlakte van A (in m²):', sleutel('24', L_A), [
              'Hoe reken je de oppervlakte van een rechthoek?',
              f'Basis × hoogte. De basis van A is {A_B} m, de hoogte is {A_H} m.',
              f'{A_ZIN}. A is {L_A} m².'], [
              gekend('54', opp(9, A_H), 'Je nam de hele onderkant van 9 m als basis. Maar A is maar 4 m breed: kijk '
                     'naar de zijde bovenaan A.'),
              gekend('10', A_B + A_H, f'Je telde {A_B} + {A_H}. Voor de oppervlakte vermenigvuldig je: basis × hoogte.'),
              gekend('20', omtrek(rh(A_B, A_H)), 'Dat is de omtrek van A. Voor de oppervlakte reken je basis × '
                     'hoogte.')]),
          klasmoment='Schrijf de oppervlakte van A op je wisbordje.')
d6 = stap('d6', 'Nu rechthoek B, rechts onderaan. Lees zijn maten af op de figuur.',
          bd.zet(regel('lb', 385, 'B:', 'd6', f'{B_ZIN} m²', x_na=90)), 'Rechthoek B', [O2],
          invul=invul('Oppervlakte van B (in m²):', sleutel('15', L_B), [
              'Hoe breed is B? Kijk naar de zijde bovenaan B, niet naar de onderkant.',
              f'B is {B_B} m breed en {B_H} m hoog. Reken basis × hoogte.',
              f'{B_ZIN}. B is {L_B} m².'], [
              gekend('8', B_B + B_H, f'Je telde {B_B} + {B_H}. Voor de oppervlakte vermenigvuldig je.'),
              gekend('27', opp(9, B_H), 'Je nam de hele onderkant van 9 m. Maar 4 m daarvan hoort bij A. B is maar '
                     f'{nl(9)} − {nl(4)} = {nl(B_B)} m breed.')]))
d7 = stap('d7', 'Nu heb je de twee stukken. Samen zijn ze de hele speelplaats.',
          bd.zet(regel('ls', 430, 'Samen:', 'd7', f'{L_SAMEN} m²', x_na=130)), 'Tel de stukken op', [O2],
          invul=invul('Oppervlakte van de L (in m²):', sleutel('39', L_OPP), [
              'Hoe groot is A? En hoe groot is B?',
              f'A is {L_A} m² en B is {L_B} m². Tel ze op.',
              f'{L_SAMEN}. De speelplaats is {L_OPP} m².'], [
              gekend('54', L_GROOT, 'Je rekende 9 × 6: de hele rechthoek rond de L. Maar het stuk rechtsboven hoort '
                     'niet bij de speelplaats. Tel A en B op.'),
              gekend('9', L_A - L_B, 'Je trok B af van A. De twee stukken samen zijn de speelplaats: tel ze op.')],
              na_juist=f'Je kan de L ook anders opdelen. De oppervlakte blijft {L_OPP} m².'))
d8 = stap('d8', 'Nu nog de omtrek van de speelplaats: de weg rond de L. Tel de lengtes van alle zijden op.',
          bd.zet(tekst((40, 475), 'Omtrek:', 26, None, 'links', 'lo-l'),
                 tekst((130, 475), f'{L_OM_ZIN} m', 26, UITKOMST, 'links', 'lo-r', verborgen_tot='d8')),
          'De omtrek van de L', [O2], invul=invul('Omtrek van de L (in m):', sleutel('30', L_OMTREK), [
              'Hoeveel zijden heeft de L? Zoek ze allemaal.',
              'De L heeft 6 zijden: 4, 3, 5, 3, 9 en 6 m. De gele lijn telt niet mee: die ligt binnenin.',
              f'{L_OM_ZIN}. De omtrek is {L_OMTREK} m.'], [
              gekend('33', L_OMTREK + SNEDE, 'Je telde de gele lijn mee. Die lijn is geen rand: ze ligt binnen in de '
                     'speelplaats. Laat ze weg.'),
              gekend('39', L_OPP, f'{L_OPP} m² is de oppervlakte. De omtrek is de weg rond de L: tel de zijden op.')],
              na_juist='De gele lijn hoort niet bij de omtrek: ze ligt binnen in de speelplaats.'),
          klasmoment='Schrijf de omtrek op je wisbordje. Steek je wisbordje omhoog.')
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7, d8])

# ── Zoek de fout: Jonas telt maar twee zijden op ───────────────────────────

FB, FH = 9, 5
F_PUNT = rh(FB, FH)
F_OMTREK = omtrek(F_PUNT)
JONAS_ZIN, JONAS = som_zin([FB, FH])     # 9 + 5 = 14: juist gerekend, maar maar twee zijden
F_ZIN, s = som_zin(zijden(F_PUNT))
assert s == F_OMTREK == 28 and JONAS == 14 and JONAS != F_OMTREK
F_OPP = opp(FB, FH)
bf = Bord('f')
f_fig, _ = figuur('f', F_PUNT, 30, (165, 75), 'm', [2, 3])
f1 = stap('f1', f'Jonas moest de omtrek van een moestuin berekenen. De moestuin is {FB} m lang en {FH} m breed. Lees '
          f'zijn werk op het bord. Hij kwam {JONAS} m uit.',
          bf.zet(f_fig, tekst((40, 320), 'Zo rekende Jonas:', REKEN, None, 'links', 'f-titel'),
                 tekst((40, 370), f'Omtrek: {JONAS_ZIN} m', REKEN, None, 'links', 'f-jonas')),
          'Lees het werk van Jonas', [O2], wijs_naar=(200, 360))
f2 = stap('f2', 'Jonas maakte één fout.', [], doelen=[O1], keuze=keuze('Welke fout maakte Jonas?', [
    (f'Hij maakte een rekenfout bij {FB} + {FH}.', f'Nee. {JONAS_ZIN}, dat klopt. De fout zit ergens anders.', False),
    (f'Hij moest de twee maten vermenigvuldigen: {FB} × {FH}.', f'Nee. {FB} × {FH} = {F_OPP} is de oppervlakte. Voor de omtrek tel '
     'je de zijden op.', False),
    ('Hij telde maar twee van de vier zijden op.',
     f'Juist! Bovenaan is ook {FB} m en rechts ook {FH} m: de overstaande zijden zijn even lang. Jonas vergat die twee '
     'zijden.', True),
    ('Hij moest m² schrijven in plaats van m.', 'Nee. De omtrek is een lengte. Daar schrijf je m.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
TEL['sommen'] += 1  # 9 × 5 = 45 in de afleider
assert FB * FH == F_OPP == 45
f3 = stap('f3', 'Ik streep het werk van Jonas door. Reken nu zelf de omtrek van de moestuin.',
          bf.zet(lijn((36, 360), (320, 360), CONTROLE, 3, 'f-weg'),
                 regel('f2', 430, 'Omtrek:', 'f3', f'{F_ZIN} m', x_na=150)), 'Verbeter', [O2],
          invul=invul('Omtrek van de moestuin (in m):', sleutel('28', F_OMTREK), [
              'Hoeveel zijden heeft de moestuin? Hoe lang is elke zijde?',
              f'Bovenaan {FB} m, rechts {FH} m, onderaan {FB} m, links {FH} m. Tel ze op.',
              f'{F_ZIN}. De omtrek is {F_OMTREK} m.'], [
              gekend('14', JONAS, 'Dat is de uitkomst van Jonas. Hij telde maar twee zijden op. Tel alle vier de '
                     'zijden op.'),
              gekend('45', F_OPP, f'Je rekende {FB} × {FH}: dat is de oppervlakte. Voor de omtrek tel je de zijden '
                     'op.')]))
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ───────────────────────────────

ba = Bord('a')


def alleen(nr, punten, schaal, oorsprong, eenheid, maten, uitleg, label, antwoord, berekend, zin, hints, fouten,
           na_juist=None, regel_tekst='Oppervlakte:', x_na=200, verschuif=None):
    vv = f'a{nr}'
    fig, _ = figuur(vv, punten, schaal, oorsprong, eenheid, maten, verschuif=verschuif)
    rgl = regel(vv, 360, regel_tekst, vv, zin, x_na=x_na)
    els = fig + rgl
    if nr > 1:
        ba.leeg(els[0])
    return stap(vv, uitleg, ba.zet(els), 'Reken alleen', [O2], invul=invul(
        label, sleutel(antwoord, berekend), hints, fouten, True, na_juist))


# a1: de oppervlakte van een rechthoek, met maar twee maten (cm)
A1B, A1H = 9, 6
A1_ZIN, A1 = maal_zin(A1B, A1H)
assert A1 == opp(A1B, A1H) == schoenveter(rh(A1B, A1H)) == 54
a1 = alleen(1, rh(A1B, A1H), 30, (165, 70), 'cm', [2, 3],
            'Nu reken je helemaal alleen. Reken op papier. Een rechthoek heeft een basis van 9 cm en een hoogte van '
            '6 cm. Wat is de oppervlakte? Kies eerst hoe zeker je bent.',
            'Oppervlakte (in cm²):', '54', A1, f'{A1_ZIN} cm²', [
                'Hoe reken je de oppervlakte van een rechthoek?',
                f'Basis × hoogte. De basis is {A1B} cm, de hoogte is {A1H} cm.',
                f'{A1_ZIN}. De oppervlakte is {A1} cm².'], [
                gekend('15', A1B + A1H, f'Je telde {A1B} + {A1H}. Voor de oppervlakte vermenigvuldig je: basis × '
                       'hoogte.'),
                gekend('30', omtrek(rh(A1B, A1H)), 'Dat is de omtrek: de weg rond de rechthoek. Hier zoek je de '
                       'oppervlakte: basis × hoogte.')])

# a2: de omtrek van een vierkant (m)
A2Z = 6
A2_ZIN, A2 = maal_zin(4, A2Z)
assert A2 == omtrek(rh(A2Z, A2Z)) == 24
a2 = alleen(2, rh(A2Z, A2Z), 30, (210, 70), 'm', [2],
            'Een vierkant grasveld heeft een zijde van 6 m. Rond het gras komt een rand van stenen. Hoe lang is die '
            'rand? Reken de omtrek.',
            'Omtrek (in m):', '24', A2, f'{A2_ZIN} m', [
                'Hoeveel zijden heeft een vierkant? Hoe lang is elke zijde?',
                f'Een vierkant heeft 4 even lange zijden van {A2Z} m. Tel ze op, of reken 4 × {A2Z}.',
                f'{A2_ZIN}. De omtrek is {A2} m.'], [
                gekend('36', opp(A2Z, A2Z), f'Je rekende {A2Z} × {A2Z}: dat is de oppervlakte. De rand is de omtrek: '
                       'tel de vier zijden op.'),
                gekend('12', A2Z + A2Z, f'Je telde maar twee zijden op. Een vierkant heeft vier zijden van {A2Z} m.')],
            na_juist='Bij een vierkant is de omtrek 4 × de zijde.', regel_tekst='Omtrek:', x_na=150)

# a3: de oppervlakte van een L-vorm (cm): opdelen
A3_PUNT = [(0, 0), (7, 0), (7, 5), (4, 5), (4, 2), (0, 2)]
assert zijden(A3_PUNT) == [7, 5, 3, 3, 4, 2]
A3_BOVEN, A3_ONDER = opp(7, 2), opp(3, 5 - 2)        # bovenaan 7 × 2, eronder 3 × 3
A3_ZIN, A3 = som_zin([A3_BOVEN, A3_ONDER])
assert A3 == schoenveter(A3_PUNT) == 23
A3_ANDERS = opp(3, 5) + opp(4, 2)                     # rechts 3 × 5, links 4 × 2
assert A3_ANDERS == A3 and opp(7, 5) - opp(4, 3) == A3
A3_DUBBEL = opp(7, 2) + opp(3, 5)                     # het hoekje rechtsboven twee keer
assert A3_DUBBEL == 29
a3 = alleen(3, A3_PUNT, 34, (160, 75), 'cm', range(6),
            'Deze figuur is een L die op haar kop staat. Alle maten staan erbij, in cm. Reken de oppervlakte. Deel de figuur '
            'eerst op in rechthoeken.',
            'Oppervlakte (in cm²):', '23', A3, f'{A3_ZIN} cm²', [
                'Deel de figuur op in twee rechthoeken. Waar trek je een lijn?',
                'Bijvoorbeeld: bovenaan een rechthoek van 7 cm bij 2 cm. Eronder een rechthoek van 3 cm bij 3 cm.',
                f'{maal_zin(7, 2)[0]} en {maal_zin(3, 3)[0]}. Samen: {A3_ZIN}. De oppervlakte is {A3} cm².'], [
                gekend('35', opp(7, 5), 'Je rekende 7 × 5: de hele rechthoek rond de L. Maar het stuk linksonder '
                       'hoort er niet bij. Deel de L op in twee rechthoeken.'),
                gekend('24', omtrek(A3_PUNT), 'Dat is de omtrek: de weg rond de L. Hier zoek je de oppervlakte.'),
                gekend('29', A3_DUBBEL, f'Je telde een stuk twee keer. Rekende je {maal_zin(7, 2)[0]} en '
                       f'{maal_zin(3, 5)[0]}? Dan telde je het hoekje rechtsboven dubbel. Neem 3 × 3 voor het stuk '
                       'eronder.')],
            na_juist=f'Anders opdelen kan ook: {maal_zin(3, 5)[0]} en {maal_zin(4, 2)[0]}. Samen ook {A3} cm².',
            verschuif={3: (0, 12)})

# a4: de omtrek van een rechthoek met grotere maten (m)
A4B, A4H = 25, 12
A4_ZIN, A4 = som_zin(zijden(rh(A4B, A4H)))
assert A4 == omtrek(rh(A4B, A4H)) == 74
a4 = alleen(4, rh(A4B, A4H), 12, (150, 80), 'm', [2, 3],
            'Een sportveld is 25 m lang en 12 m breed. Rond het veld komt een omheining. Hoeveel meter omheining is '
            'dat? Reken de omtrek.',
            'Omtrek (in m):', '74', A4, f'{A4_ZIN} m', [
                'Hoeveel zijden heeft het veld? Welke zijden zijn even lang?',
                f'Bovenaan ook {A4B} m, rechts ook {A4H} m. Tel de vier zijden op.',
                f'{A4_ZIN}. De omtrek is {A4} m.'], [
                gekend('37', A4B + A4H, 'Je telde maar twee zijden op. Een rechthoek heeft vier zijden: bovenaan en '
                       'rechts zijn er nog twee.'),
                gekend('300', opp(A4B, A4H), f'Je rekende {A4B} × {A4H}: dat is de oppervlakte. De omheining is de '
                       'omtrek: tel de zijden op.')],
            regel_tekst='Omtrek:', x_na=150)

REGELS = [('1. Omtrek: de weg rond de figuur.', None), ('Tel alle zijden op. Schrijf cm of m.', KOP),
          ('2. Oppervlakte: de plaats binnenin.', None), ('Reken basis × hoogte: cm² of m².', KOP),
          ('3. Een vierkant: omtrek is 4 × de zijde.', None), ('4. Een L-vorm? Deel ze op in rechthoeken.', None),
          ('Tel de stukken op.', KOP)]
t_teken = [tekst((24 if r[0].isdigit() else 56, 70 + 62 * i), r, 28, k, id=f't-{i}') for i, (r, k) in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo reken je de omtrek en de oppervlakte. Lees de stappen nog eens. Kan je ze zeggen zonder te kijken?',
          ba.zet(t_teken), 'Terugblik', [O1, O2])
alleen_fase = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Omtrek en oppervlakte van een rechthoek',
          'Ik bereken de omtrek en de oppervlakte van een rechthoek en een vierkant. Een L-vorm deel ik eerst op in '
          'rechthoeken.', [
              ('omtrek', 'De lengte van de weg rond een figuur. Je telt de lengtes van alle zijden op. Je schrijft cm '
                         'of m.'),
              ('oppervlakte', 'Hoeveel plaats een figuur inneemt. Je telt de hokjes binnenin. Je schrijft cm² of m².'),
              ('veelhoek', 'Een vlakke figuur met alleen rechte zijden. Een rechthoek, een vierkant en een L-vorm zijn '
                           'veelhoeken.'),
              ('zijde', 'Een rechte lijn van de rand van een figuur. Een rechthoek heeft 4 zijden.'),
              ('overstaande zijden', 'Zijden die tegenover elkaar liggen. Bij een rechthoek zijn ze even lang.'),
              ('rechthoek', 'Een veelhoek met 4 zijden en 4 rechte hoeken. De overstaande zijden zijn even lang.'),
              ('vierkant', 'Een rechthoek met 4 even lange zijden.'),
              ('basis', 'De zijde onderaan. Ze zegt hoeveel hokjes er in één rij passen.'),
              ('hoogte', 'Hoe hoog de figuur is. Ze zegt hoeveel rijen hokjes er zijn.'),
              ('vierkante centimeter', 'Een hokje van 1 cm lang en 1 cm breed. Je schrijft 1 cm².'),
              ('vierkante meter', 'Een vierkant van 1 m lang en 1 m breed. Je schrijft 1 m².'),
              ('opdelen', 'Een figuur met een lijn in stukken verdelen. Een L-vorm deel je op in twee rechthoeken.'),
          ], instap, [rooster_fase, maten_fase, doe, fout, alleen_fase])

# ── Controle van het bord: elke rekenregel zoals ze getekend staat ──────────


def bordteksten(stappen):
    uit = {}
    for s in stappen:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


st = bordteksten([instap])
assert st['i-r'] == '8 + 3 + 8 + 3 = 22 cm' and (st['i-maat2'], st['i-maat3']) == ('8 cm', '3 cm')
st = bordteksten(rooster_fase['stappen'])
assert st['r-om-r'] == '6 + 4 + 6 + 4 = 20 cm' and st['r-opp-r'] == '4 × 6 = 24 cm²'
assert [st[f'r-tel{i}'] for i in range(B)] == ['1', '2', '3', '4', '5', '6']
st = bordteksten(maten_fase['stappen'])
assert st['m-om-r'] == '6 + 4 + 6 + 4 = 20 cm' and st['m-opp-r'] == '6 × 4 = 24 cm²'
assert [st[f'm-maat{i}'] for i in (2, 3)] == ['6 cm', '4 cm'] and [st[f'm2-maat{i}'] for i in (0, 1)] == ['6 cm', '4 cm']
st = bordteksten(doe['stappen'])
assert st['v-som-r'] == '7 + 7 + 7 + 7 = 28 cm' and st['v-om-r'] == '4 × 7 = 28 cm' and st['v2-r'] == '7 × 7 = 49 cm²'
assert [st[f'l-maat{i}'] for i in range(6)] == ['4 m', '3 m', '5 m', '3 m', '9 m', '6 m']
assert (st['la-r'], st['lb-r'], st['ls-r'], st['lo-r']) == ('4 × 6 = 24 m²', '5 × 3 = 15 m²', '24 + 15 = 39 m²',
                                                            '4 + 3 + 5 + 3 + 9 + 6 = 30 m')
st = bordteksten(fout['stappen'])
assert st['f-jonas'] == 'Omtrek: 9 + 5 = 14 m' and st['f2-r'] == '9 + 5 + 9 + 5 = 28 m'
st = bordteksten(alleen_fase['stappen'])
assert (st['a1-r'], st['a2-r'], st['a3-r'], st['a4-r']) == ('9 × 6 = 54 cm²', '4 × 6 = 24 m', '14 + 9 = 23 cm²',
                                                            '25 + 12 + 25 + 12 = 74 m')
assert [st[f'a3-maat{i}'] for i in range(6)] == ['7 cm', '5 cm', '3 cm', '3 cm', '4 cm', '2 cm']

# Elke sleutel van de les is wat de figuur oplevert.
sleutels = [s['invul']['antwoord'] for s in [instap] + [s for f in LES['config']['fases'] for s in f['stappen']]
            if 'invul' in s]
assert sleutels == ['22', '49', '24', '15', '39', '30', '28', '54', '24', '23', '74'], sleutels

n = controleer_veilig(LES)
aantal = len(LES['config']['fases'][0]['stappen']) + sum(len(f['stappen']) for f in LES['config']['fases'][1:])
assert 26 <= aantal <= 34, f'{aantal} stappen'
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["sommen"]} sommen (omtrek, oppervlakte en rekenzinnen), {TEL["sleutels"]} antwoordsleutels, '
      f'{TEL["fouten"]} gekende fouten en {TEL["figuren"]} figuren op schaal; {n} bordelementen in de veilige zone. '
      f'Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
