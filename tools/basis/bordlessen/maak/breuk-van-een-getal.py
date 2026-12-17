"""Generator van de bordles "Een breuk van een getal nemen" (3de en 4de leerjaar, ODS_3406: 2.1.12, 2.2.24).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/breuk-van-een-getal.py
Schrijft public/basis/bordlessen/breuk-van-een-getal.json. Verantwoording: tools/basis/bordlessen/breuk-van-een-getal.md.

Werkwijze (één vorm, de hele les): t/n van g. Stap 1: deel door de noemer (g : n is één deel, 1/n van g).
Stap 2: doe maal de teller (t × (g : n)). Een breuk staat op het bord altijd als teller, breukstreep en noemer apart.

Eigen bouwstenen (niet in bord.py): `opgave` (een breuk met "van ..." en eventueel "= ..." erachter), `knikkers` (een rooster
van bolletjes), `kader` (een kader rond een groep bolletjes) en `strook` (een strook in gelijke stukken).
"""

import re
import sys
from fractions import Fraction
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, KIJK, KOP, UITKOMST,
    Bord, breuk, cirkel, controleer_veilig, fase, invul, keuze, les, lijn, rechthoek, schrijf, stap, tekst, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'breuk-van-een-getal.json'
TEL = {'opgaven': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0, 'zinnen': 0}
OP, MD = '2.1.12', '2.2.24'  # OP: breuk als operator en deel van een geheel; MD: een breuk van een getal nemen

# ── Rekenen ─────────────────────────────────────────────────────────────────


def breuk_van(t, n, g):
    """t/n van g in twee stappen. Geeft (één deel, uitkomst). De deling moet opgaan, de noemer is hoogstens 20."""
    assert 1 <= t <= n <= 20, f'{t}/{n}: de noemer moet tussen 1 en 20 liggen en de teller niet groter zijn'
    assert g % n == 0, f'{t}/{n} van {g}: {g} : {n} gaat niet op'
    deel = g // n
    uit = t * deel
    assert Fraction(t, n) * g == uit, f'{t}/{n} van {g} is niet {uit}'
    TEL['opgaven'] += 1
    return deel, uit


def sleutel(antwoord, berekend):
    assert str(antwoord) == str(berekend), f'sleutel {antwoord} klopt niet: het moet {berekend} zijn'
    TEL['sleutels'] += 1
    return str(antwoord)


def gekend(antwoord, berekend, uitleg):
    assert str(antwoord) == str(berekend), f'gekende fout {antwoord}: de fout uit de uitleg geeft {berekend}'
    TEL['fouten'] += 1
    return (str(antwoord), uitleg)


def alleen_gedeeld(t, n, g):
    """De fout: alleen delen door de noemer, de teller vergeten."""
    return g // n


def omgewisseld(t, n, g):
    """De fout: delen door de teller en maal de noemer."""
    assert g % t == 0, f'{g} : {t} gaat niet op: deze fout kan je hier niet narekenen'
    return g // t * n


def teller_af(t, n, g):
    """De fout: de teller van het geheel aftrekken."""
    return g - t


def noemer_af(t, n, g):
    """De fout: de noemer van het geheel aftrekken."""
    return g - n


def maal_noemer(t, n, g):
    """De fout: het geheel maal de noemer."""
    return g * n


# ── Tekenen ─────────────────────────────────────────────────────────────────

GROOT = 40   # breuk en opgave
ZIN = 36     # rekenzinnen op het bord
LABEL = 30   # blauwe stappen
Y_OPG = 84   # de breukstreep van de opgave bovenaan


def breedte(s, grootte):
    """Ruwe breedte van een tekst in het krijtschrift (de bordkijker meet het echt na)."""
    return len(s) * grootte * 0.42


def half_breuk(t, n, grootte=GROOT):
    return max(len(str(t)), len(str(n))) * grootte * 0.3 + 8


def opgave(vv, t, n, geheel, x=60, y=Y_OPG):
    """De opgave bovenaan: de breuk (vv-teller, vv-streep, vv-noemer) en "van <geheel>" (vv-van). Geeft ook de x waar
    "= ..." mag komen."""
    h = half_breuk(t, n)
    van = f'van {geheel}'
    xv = x + h + 14
    els = [*breuk(t, n, (x, y), vv, GROOT), tekst((xv, y + 14), van, GROOT, None, 'links', f'{vv}-van')]
    return els, xv + breedte(van, GROOT) + 16


def is_uit(vv, x_is, waarde, verborgen_tot=None, y=Y_OPG):
    """"= <waarde>" groen achter de opgave; verborgen met als plaatshouder "= ?"."""
    el = tekst((x_is, y + 14), f'= {waarde}', GROOT, UITKOMST, 'links', f'{vv}-uit')
    if verborgen_tot:
        el['verborgenTot'] = verborgen_tot
        el['plaatshouder'] = '= ?'
    return el


def omcirkel(vv, deel, x=60, y=Y_OPG, id=None, vervangt=None):
    """Een gele cirkel rond de teller of de noemer van de opgave."""
    midden = (x, y - 24) if deel == 'teller' else (x, y + 24)
    el = cirkel(midden, 22, KIJK, 3, id or f'{vv}-kijk-{deel}')
    if vervangt:
        el['vervangt'] = vervangt
    return el


def knikkers(vv, rijen, kolommen, x0, y0, dx, dy, r=12):
    """Een rooster van bolletjes (cirkels). Geeft (elementen, middelpunten in leesvolgorde)."""
    punten = [(x0 + dx * k, y0 + dy * rij) for rij in range(rijen) for k in range(kolommen)]
    return [cirkel(p, r, None, 3, f'{vv}-k{i}') for i, p in enumerate(punten)], punten


def kader(punten, groep, id, kleur=KOP, vulling=False, r=12, marge=6, vervangt=None):
    """Een kader rond een groep bolletjes (indexen in `punten`)."""
    xs = [punten[i][0] for i in groep]
    ys = [punten[i][1] for i in groep]
    el = rechthoek(min(xs) - r - marge, min(ys) - r - marge, max(xs) + r + marge, max(ys) + r + marge,
                   kleur=kleur, vulling=vulling, id=id)
    if vervangt:
        el['vervangt'] = vervangt
    return el


def groepen_kloppen(punten, groepen, n, g, kaders):
    """De groepen verdelen alle bolletjes in n gelijke delen, en geen twee kaders overlappen."""
    assert len(punten) == g, f'er staan {len(punten)} bolletjes, niet {g}'
    assert len(groepen) == n, f'{len(groepen)} groepen, niet {n}'
    alle = sorted(i for gr in groepen for i in gr)
    assert alle == list(range(g)), 'de groepen bevatten niet elk bolletje precies één keer'
    assert all(len(gr) == g // n for gr in groepen), 'de groepen zijn niet even groot'
    vakken = [(k['punten'][0], k['punten'][2]) for k in kaders]
    for i, (a1, a2) in enumerate(vakken):
        for b1, b2 in vakken[i + 1:]:
            assert a2[0] < b1[0] or b2[0] < a1[0] or a2[1] < b1[1] or b2[1] < a1[1], 'twee kaders overlappen'
    TEL['bord'] += 1


def strook(vv, x1, y1, x2, y2):
    return rechthoek(x1, y1, x2, y2, id=f'{vv}-strook')


def stukken(vv, x1, y1, x2, y2, n, kleur=KOP):
    """De verdeellijnen van een strook in n gelijke stukken; geeft (lijnen, de x-grenzen)."""
    w = (x2 - x1) / n
    assert w == int(w), f'de strook van {x2 - x1} breed kan je niet netjes in {n} stukken verdelen'
    grenzen = [x1 + int(w) * i for i in range(n + 1)]
    return [lijn((x, y1), (x, y2), kleur, 3, f'{vv}-deel{i}') for i, x in enumerate(grenzen[1:-1], 1)], grenzen


def gekleurd(vv, grenzen, y1, y2, aantal):
    return [rechthoek(grenzen[i], y1, grenzen[i + 1], y2, kleur=KIJK, vulling='sterk', id=f'{vv}-kleur{i}')
            for i in range(aantal)]


# ── Instap: 2/3 van 18 ─────────────────────────────────────────────────────

_, IU = breuk_van(2, 3, 18)
bi = Bord('i')
i_opg, i_x = opgave('i', 2, 3, 18)
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(i_opg, is_uit('i', i_x, IU, 'instap')), doelen=[MD],
              invul=invul('2/3 van 18 =', sleutel('12', IU), []))

# ── Kijk mee: knikkers (1/5 van 30, dan 3/4 van 20) ─────────────────────────

D1, U1 = breuk_van(1, 5, 30)
bc = Bord('c')
c_opg, c_x = opgave('c', 1, 5, 30)
c_kn, c_pt = knikkers('c', 3, 10, 84, 200, 48, 50)
c1 = stap('c1', 'We nemen een breuk van een getal. We zoeken 1/5 van 30. Hier liggen 30 knikkers. Die 30 knikkers '
          'zijn het geheel.', bc.zet(c_opg, c_kn), 'Het geheel', [OP])

c_groepen = [[r * 10 + 2 * i + j for r in range(3) for j in range(2)] for i in range(5)]  # telkens twee kolommen
c_kaders = [kader(c_pt, gr, f'c-kader{i}') for i, gr in enumerate(c_groepen)]
groepen_kloppen(c_pt, c_groepen, 5, 30, c_kaders)
c2 = stap('c2', 'Kijk naar de noemer: dat is het getal onder de breukstreep. Hier is dat 5. De noemer zegt in hoeveel '
          'gelijke delen ik het geheel verdeel. Ik verdeel de 30 knikkers in 5 gelijke delen.',
          bc.zet(omcirkel('c', 'noemer'), c_kaders), 'Verdeel in gelijke delen', [OP], wijs_naar=(60, 108))

assert len(c_groepen[0]) == D1 == 6
g0x = sum(c_pt[i][0] for i in c_groepen[0]) / len(c_groepen[0])
c3 = stap('c3', 'Kijk nu naar de teller: 1. De teller zegt hoeveel delen ik neem. Ik neem 1 deel. In dat deel tel '
          'ik 6 knikkers.',
          bc.zet(omcirkel('c', 'teller', vervangt=['c-kijk-noemer']),
                 kader(c_pt, c_groepen[0], 'c-neem0', KIJK, True, vervangt=['c-kader0']),
                 tekst((g0x, 360), str(D1), ZIN, UITKOMST, 'midden', 'c-tel')),
          'Neem delen', [OP], wijs_naar=(108, 250))
c4 = stap('c4', 'Tellen hoeft niet. Ik verdeel 30 in 5 gelijke delen: dat is delen door 5. 30 : 5 = 6. Dus 1/5 van '
          '30 = 6. Een breuk met 1 als teller, zoals 1/5, heet een stambreuk.',
          bc.zet(tekst((40, 440), '30 : 5 = 6', ZIN, None, 'links', 'c-zin1'), is_uit('c', c_x, U1)),
          'Reken het uit', [OP, MD])

D2, U2 = breuk_van(3, 4, 20)
d_opg, d_x = opgave('t', 3, 4, 20)
t_kn, t_pt = knikkers('t', 2, 10, 84, 200, 48, 56)
c5 = stap('c5', 'Nu een breuk met een teller groter dan 1. We zoeken 3/4 van 20. Hier liggen 20 knikkers: dat is het '
          'geheel.', bc.zet(*bc.leeg(d_opg[0]), d_opg[1:], t_kn), 'Een nieuw geheel', [OP])

t_groepen = [[r * 10 + h * 5 + j for j in range(5)] for r in range(2) for h in range(2)]  # halve rijen van 5
t_kaders = [kader(t_pt, gr, f't-kader{i}') for i, gr in enumerate(t_groepen)]
groepen_kloppen(t_pt, t_groepen, 4, 20, t_kaders)
c6 = stap('c6', 'De noemer is 4. Ik verdeel de 20 knikkers in 4 gelijke delen. In elk deel zitten 5 knikkers: '
          '20 : 4 = 5. Eén deel is 1/4 van 20.',
          bc.zet(omcirkel('t', 'noemer'), t_kaders, tekst((40, 380), '20 : 4 = 5', ZIN, None, 'links', 't-zin1')),
          'Verdeel in gelijke delen', [OP, MD], wijs_naar=(60, 108))
assert len(t_groepen[0]) == D2 == 5 and 3 * D2 == U2
c7 = stap('c7', 'De teller is 3. Ik neem 3 delen. Elk deel heeft 5 knikkers: 3 × 5 = 15. Dus 3/4 van 20 = 15.',
          bc.zet(omcirkel('t', 'teller', vervangt=['t-kijk-noemer']),
                 [kader(t_pt, t_groepen[i], f't-neem{i}', KIJK, True, vervangt=[f't-kader{i}']) for i in range(3)],
                 tekst((40, 440), '3 × 5 = 15', ZIN, None, 'links', 't-zin2'), is_uit('t', d_x, U2)),
          'Neem delen', [OP, MD], wijs_naar=(200, 230))
knikkerfase = fase('knikkers', 'kijk', 'Kijk mee: knikkers', [c1, c2, c3, c4, c5, c6, c7])

# ── Kijk mee: een strook en een getal (3/4 van 20 cm, 3/4 van 20) ──────────

bk = Bord('k')
s_opg, s_x = opgave('s', 3, 4, '20 cm')
SX1, SY1, SX2, SY2 = 100, 200, 500, 260
k1 = stap('k1', 'Het geheel kan ook een strook zijn. Deze strook is 20 cm lang. We zoeken 3/4 van de strook.',
          bk.zet(s_opg, strook('s', SX1, SY1, SX2, SY2),
                 lijn((SX1, 290), (SX2, 290), KOP, 2, 's-maat'), lijn((SX1, 280), (SX1, 300), KOP, 2, 's-maat1'),
                 lijn((SX2, 280), (SX2, 300), KOP, 2, 's-maat2'),
                 tekst(((SX1 + SX2) / 2, 332), '20 cm', LABEL, KOP, 'midden', 's-lengte')),
          'Het geheel is een strook', [OP])
s_lijnen, s_grenzen = stukken('s', SX1, SY1, SX2, SY2, 4)
assert (SX2 - SX1) / 4 * 20 / (SX2 - SX1) == D2  # elk stuk is 5 van de 20 cm
k2 = stap('k2', 'De noemer is 4. Ik verdeel de strook in 4 gelijke delen. Elk deel is 20 cm : 4 = 5 cm lang.',
          bk.zet(omcirkel('s', 'noemer'), s_lijnen,
                 [tekst(((a + b) / 2, 186), f'{D2} cm', 26, KOP, 'midden', f's-stuk{i}')
                  for i, (a, b) in enumerate(zip(s_grenzen, s_grenzen[1:]))],
                 tekst((40, 400), '20 cm : 4 = 5 cm', ZIN, None, 'links', 's-zin1')),
          'Verdeel in gelijke delen', [OP, MD], wijs_naar=(250, 230))
k3 = stap('k3', 'De teller is 3. Ik kleur 3 delen. 3 × 5 cm = 15 cm. Dus 3/4 van 20 cm = 15 cm.',
          bk.zet(omcirkel('s', 'teller', vervangt=['s-kijk-noemer']), gekleurd('s', s_grenzen, SY1, SY2, 3),
                 tekst((40, 455), '3 × 5 cm = 15 cm', ZIN, None, 'links', 's-zin2'), is_uit('s', s_x, f'{U2} cm')),
          'Neem delen', [OP, MD], wijs_naar=(250, 230))

g_opg, g_x = opgave('g', 3, 4, 20)
k4 = stap('k4', 'Nu zonder tekening. Het geheel is gewoon het getal 20. Ik reken 3/4 van 20 in twee stappen. Stap 1: ik '
          'deel door de noemer. 20 : 4 = 5. Dat is 1/4 van 20.',
          bk.zet(*bk.leeg(g_opg[0]), g_opg[1:], omcirkel('g', 'noemer'),
                 tekst((30, 220), '1. Deel door de noemer:', LABEL, KOP, 'links', 'g-stap1'),
                 tekst((370, 220), '20 : 4 = 5', ZIN, None, 'links', 'g-zin1')),
          'Stap 1: deel door de noemer', [OP, MD], wijs_naar=(420, 205))
k5 = stap('k5', 'Stap 2: ik doe maal de teller. Ik neem 3 delen van 5: 3 × 5 = 15. Dus 3/4 van 20 = 15. Ik kijk nog of '
          'het kan: 15 is minder dan 20. Dat klopt, want 3/4 is minder dan het hele geheel.',
          bk.zet(omcirkel('g', 'teller', vervangt=['g-kijk-noemer']),
                 tekst((30, 300), '2. Doe maal de teller:', LABEL, KOP, 'links', 'g-stap2'),
                 tekst((370, 300), '3 × 5 = 15', ZIN, None, 'links', 'g-zin2'), is_uit('g', g_x, U2),
                 tekst((30, 400), '15 is minder dan 20.', LABEL, CONTROLE, 'links', 'g-contr')),
          'Stap 2: maal de teller', [OP, MD], wijs_naar=(420, 285))
assert U2 < 20
k6 = stap('k6', 'Kijk nog eens naar de twee stappen op het bord.', [], doelen=[OP, MD], wijs_naar=(200, 210),
          waarom=waarom('Waarom deel je door de noemer, en niet door de teller?',
                        'De noemer zegt in hoeveel gelijke delen je het geheel verdeelt. Bij 3/4 zijn dat 4 delen: '
                        '20 : 4 = 5 in elk deel. De teller zegt hoeveel van die delen je neemt: 3 delen. Dus 3 × 5 = 15.'),
          klasmoment='Overleg met je buur: waarom deel je door de noemer? Steek daarna je vinger op.')
TEL['opgaven'] += 1  # het modelantwoord rekent 3/4 van 20 nog eens: 20 : 4 = 5, 3 × 5 = 15
kijk = fase('kijk', 'kijk', 'Kijk mee: strook en getal', [k1, k2, k3, k4, k5, k6])

# ── Doe mee: 2/5 van 35 (met bolletjes), 1/4 of 1/5 van 20 cm, 3/8 van 48 euro (zonder tekening) ──

DA, UA = breuk_van(2, 5, 35)
bd = Bord('d')
a_opg, a_x = opgave('a', 2, 5, 35)
a_kn, a_pt = knikkers('a', 5, 7, 70, 170, 44, 52, 13)
d1 = stap('d1', 'Een nieuwe opgave: 2/5 van 35. Ik teken 35 bolletjes. Dat is het geheel. Nu jij: in hoeveel gelijke '
          'delen verdeel ik de bolletjes?', bd.zet(a_opg, a_kn), 'Hoeveel delen?', [OP], wijs_naar=(60, 108),
          invul=invul('In hoeveel gelijke delen verdeel je?', sleutel('5', 5), [
              'Kijk naar de breuk. Welk getal staat onder de breukstreep?',
              'Het getal onder de breukstreep is de noemer. De noemer zegt in hoeveel gelijke delen je verdeelt.',
              'De noemer is 5. Je verdeelt in 5 gelijke delen.'], [
              gekend('2', 2, '2 is de teller. De teller zegt hoeveel delen je neemt. De noemer zegt in hoeveel '
                     'delen je verdeelt: kijk onder de breukstreep.'),
              gekend('35', 35, '35 is het geheel: alle bolletjes samen. In hoeveel delen verdeel je ze? Kijk naar '
                     'de noemer.')]))

a_groepen = [[r * 7 + k for k in range(7)] for r in range(5)]  # elke rij is een deel
a_kaders = [kader(a_pt, gr, f'a-kader{i}', r=13) for i, gr in enumerate(a_groepen)]
groepen_kloppen(a_pt, a_groepen, 5, 35, a_kaders)
d2 = stap('d2', 'De noemer is 5. Ik verdeel de 35 bolletjes in 5 gelijke delen. Nu jij: hoeveel bolletjes '
          'zitten er in 1 deel? Deel door de noemer.',
          bd.zet(omcirkel('a', 'noemer'), a_kaders,
                 tekst((380, 230), f'35 : 5 = {DA}', ZIN, None, 'links', 'a-zin1', verborgen_tot='d2',
                       plaatshouder='35 : 5 = ?')),
          'Deel door de noemer', [MD], wijs_naar=(450, 220),
          invul=invul('35 : 5 =', sleutel('7', DA), [
              'Tel de bolletjes in één rij. Of denk aan de tafel van 5: hoeveel keer 5 is 35?',
              '6 × 5 = 30. Dat is nog 5 te weinig.',
              '7 × 5 = 35. Dus 35 : 5 = 7.'], [
              gekend('5', 5, '5 is het aantal delen. Hoeveel bolletjes zitten er in één deel?'),
              gekend('30', noemer_af(2, 5, 35), 'Je rekende 35 − 5. Maar je moet delen: 35 : 5.')]),
          klasmoment='Schrijf op je wisbordje hoeveel bolletjes er in 1 deel zitten. Steek je wisbordje omhoog.')
assert len(a_groepen[0]) == DA
d3 = stap('d3', 'In elk deel zitten 7 bolletjes. Dat is 1/5 van 35. De teller is 2: ik kleur 2 delen. Hoeveel '
          'bolletjes zijn dat samen?',
          bd.zet(omcirkel('a', 'teller', vervangt=['a-kijk-noemer']),
                 [kader(a_pt, a_groepen[i], f'a-neem{i}', KIJK, True, 13, vervangt=[f'a-kader{i}']) for i in range(2)],
                 tekst((380, 300), f'2 × {DA} = {UA}', ZIN, None, 'links', 'a-zin2', verborgen_tot='d3',
                       plaatshouder=f'2 × {DA} = ?'),
                 is_uit('a', a_x, UA, 'd3')),
          'Doe maal de teller', [MD], wijs_naar=(200, 195),
          invul=invul('2/5 van 35 =', sleutel('14', UA), [
              'Hoeveel bolletjes zitten er in 1 deel? En hoeveel delen kleurde ik?',
              '2 delen van 7 bolletjes: reken 2 × 7.',
              '2 × 7 = 14. Dus 2/5 van 35 = 14.'], [
              gekend('7', alleen_gedeeld(2, 5, 35), 'Dat is 1 deel: 1/5 van 35. De teller is 2: neem 2 delen.'),
              gekend('33', teller_af(2, 5, 35), 'Je rekende 35 − 2. Je trekt niets af. Neem 2 delen van 7 '
                     'bolletjes.')],
              na_juist='14 is minder dan 35. Dat klopt: je nam maar 2 van de 5 delen.'))

assert breuk_van(1, 4, 20)[1] == 5 and breuk_van(1, 5, 20)[1] == 4
v_x1, v_x2 = 110, 510
v_a, v_ga = stukken('va', v_x1, 160, v_x2, 210, 4)
v_b, v_gb = stukken('vb', v_x1, 320, v_x2, 370, 5)
v_breuk = breuk(1, 4, (60, 185), 'va', GROOT)
d4 = stap('d4', 'Even nadenken. Hier zijn twee stroken van 20 cm. Ze zijn even lang. De bovenste verdeel ik in 4 gelijke '
          'delen, de onderste in 5. Ik kleur telkens 1 deel.',
          bd.zet(*bd.leeg(v_breuk[0]), v_breuk[1:],
                 rechthoek(v_x1, 160, v_x2, 210, id='va-strook'), v_a, gekleurd('va', v_ga, 160, 210, 1),
                 tekst(((v_x1 + v_x2) / 2, 146), '20 cm', 26, KOP, 'midden', 'va-lengte'),
                 breuk(1, 5, (60, 345), 'vb', GROOT),
                 rechthoek(v_x1, 320, v_x2, 370, id='vb-strook'), v_b, gekleurd('vb', v_gb, 320, 370, 1),
                 tekst(((v_x1 + v_x2) / 2, 306), '20 cm', 26, KOP, 'midden', 'vb-lengte')),
          'Wat is meer?', [OP], wijs_naar=(180, 260),
          keuze=keuze('Wat is meer: 1/4 van 20 cm of 1/5 van 20 cm?', [
              ('1/5 van 20 cm.',
               'Nee. 5 is wel meer dan 4, maar bij 1/5 verdeel je in 5 delen. Hoe meer delen, hoe kleiner elk deel. '
               '1/5 van 20 cm = 4 cm en 1/4 van 20 cm = 5 cm.', False),
              ('1/4 van 20 cm.',
               'Juist! 1/4 van 20 cm = 5 cm en 1/5 van 20 cm = 4 cm. Kijk naar de stroken: een vierde is een groter '
               'deel dan een vijfde. Hoe groter de noemer, hoe kleiner elk deel.', True),
              ('Ze zijn even groot.',
               'Nee. In allebei is de teller 1: je neemt telkens 1 deel. Maar de delen zijn niet even groot. De bovenste '
               'strook is in 4 delen '
               'verdeeld, de onderste in 5.', False),
          ]), klasmoment='Overleg met je buur: wat is meer? Steek daarna je vinger op.')
assert v_ga[1] - v_ga[0] > v_gb[1] - v_gb[0]  # op het bord is een vierde ook echt groter dan een vijfde

DB, UB = breuk_van(3, 8, 48)
b_opg, b_x = opgave('b', 3, 8, '48 euro')
d5 = stap('d5', 'Een nieuwe opgave, nu zonder tekening. Lien heeft 48 euro gespaard. Ze koopt een boek. Het boek kost 3/8 van '
          'haar geld. We rekenen 3/8 van 48 euro. Nu jij: stap 1.',
          bd.zet(*bd.leeg(b_opg[0]), b_opg[1:],
                 tekst((30, 220), 'Stap 1:', LABEL, KOP, 'links', 'b-stap1'),
                 tekst((160, 220), '48 : 8', ZIN, None, 'links', 'b-zin1a', verborgen_tot='d5', plaatshouder='48 : ?')),
          'Door welk getal?', [MD], wijs_naar=(200, 205),
          invul=invul('Door welk getal deel je eerst?', sleutel('8', 8), [
              'Deel je door de teller of door de noemer?',
              'Je deelt door de noemer: het getal onder de breukstreep.',
              'De noemer van 3/8 is 8. Je deelt door 8.'], [
              gekend('3', 3, '3 is de teller. De teller zegt hoeveel delen je neemt. Je deelt door de noemer: het '
                     'getal onder de breukstreep.'),
              gekend('48', 48, '48 euro is het geheel. Dat getal deel je. Maar door welk getal? Kijk naar de '
                     'noemer.'),
              gekend('6', 48 // 8, 'Je rekende al verder. Hier vraag ik alleen door welk getal je deelt. Kijk '
                     'onder de breukstreep.')]))
d6 = stap('d6', 'Je deelt door de noemer: door 8. Reken nu stap 1 uit.',
          bd.zet(tekst((160, 220), f'48 : 8 = {DB}', ZIN, None, 'links', 'b-zin1', vervangt=['b-zin1a'],
                       verborgen_tot='d6', plaatshouder='48 : 8 = ?')),
          'Deel door de noemer', [MD], wijs_naar=(260, 205),
          invul=invul('48 : 8 =', sleutel('6', DB), [
              'Hoeveel keer 8 is 48? Denk aan de tafel van 8.',
              '5 × 8 = 40. Dat is nog 8 te weinig.',
              '6 × 8 = 48. Dus 48 : 8 = 6.'], [
              gekend('40', noemer_af(3, 8, 48), 'Je rekende 48 − 8. Maar je moet delen: hoeveel keer 8 is 48?'),
              gekend('16', 48 // 3, 'Je deelde door de teller: 48 : 3 = 16. Deel door de noemer: 48 : 8.')]))
d7 = stap('d7', '1/8 van 48 euro is 6 euro. Nu stap 2: doe maal de teller. Hoeveel euro kost het boek?',
          bd.zet(tekst((30, 300), 'Stap 2:', LABEL, KOP, 'links', 'b-stap2'),
                 tekst((160, 300), f'3 × {DB} = {UB}', ZIN, None, 'links', 'b-zin2', verborgen_tot='d7'),
                 is_uit('b', b_x, f'{UB} euro', 'd7')),
          'Doe maal de teller', [MD], wijs_naar=(200, 285),
          invul=invul('Hoeveel euro is 3/8 van 48 euro?', sleutel('18', UB), [
              'Eén deel is 6 euro. Hoeveel delen neem je? Kijk naar de teller.',
              'De teller is 3: je neemt 3 delen van 6 euro. Reken 3 × 6.',
              '3 × 6 = 18. Het boek kost 18 euro.'], [
              gekend('6', alleen_gedeeld(3, 8, 48), 'Dat is 1 deel: 1/8 van 48 euro. De teller is 3: neem 3 delen.'),
              gekend('128', omgewisseld(3, 8, 48), 'Je deelde door de teller en deed maal de noemer: 48 : 3 = 16 en '
                     '16 × 8 = 128. Dat is meer dan 48 euro! Deel door de noemer en doe maal de teller.'),
              gekend('45', teller_af(3, 8, 48), 'Je rekende 48 − 3. Je trekt niets af. Neem 3 delen van 6 euro.'),],
              na_juist='Het boek kost 18 euro. Dat is minder dan 48 euro: dat klopt.'),
          klasmoment='Schrijf op je wisbordje hoeveel euro het boek kost. Steek je wisbordje omhoog.')
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7])

# ── Zoek de fout: Jonas rekent 3/4 van 36 door de teller en maal de noemer ──

DF, UF = breuk_van(3, 4, 36)
JONAS = omgewisseld(3, 4, 36)
assert (36 // 3, 36 // 3 * 4) == (12, 48) == (12, JONAS) and JONAS > 36 > UF
bf = Bord('f')
f_opg, f_x = opgave('f', 3, 4, 36, y=150)
f1 = stap('f1', 'Jonas rekende 3/4 van 36. Lees zijn werk op het bord. Hij kwam 48 uit.',
          bf.zet(tekst((30, 62), 'Zo rekende Jonas:', 28, None, 'links', 'f-titel'), f_opg,
                 tekst((f_x, 164), f'= {JONAS}', GROOT, None, 'links', 'f-jonas'),
                 tekst((40, 260), '36 : 3 = 12', ZIN, None, 'links', 'f-zin1'),
                 tekst((40, 330), '12 × 4 = 48', ZIN, None, 'links', 'f-zin2')),
          'Lees het werk van Jonas', [MD], wijs_naar=(120, 250))
f2 = stap('f2', 'Jonas maakte één fout.', [], doelen=[OP, MD], wijs_naar=(120, 250), keuze=keuze(
    'Welke fout maakte Jonas?', [
        ('Hij rekende 36 : 3 fout.',
         'Nee. 36 : 3 = 12, dat klopt. Maar hij moest niet door 3 delen.', False),
        ('Hij deelde alleen en vergat de tweede stap.',
         'Nee. Jonas deed wel twee stappen: eerst delen, dan maal. Kijk door welk getal hij deelde.', False),
        ('Hij deelde door de teller en deed maal de noemer.',
         'Juist! Je deelt door de noemer: 36 : 4. Daarna doe je maal de teller. Jonas had het kunnen zien: 48 is '
         'meer dan 36. Maar 3/4 van 36 is minder dan 36.', True),
        ('Hij had 36 − 3 moeten rekenen.',
         'Nee. Bij een breuk van een getal trek je niets af. Je deelt door de noemer en je doet maal de teller.', False),
    ]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
f3 = stap('f3', 'Ik streep de uitkomst van Jonas door. Reken nu zelf 3/4 van 36.',
          bf.zet(lijn((f_x - 6, 150), (f_x + breedte(f'= {JONAS}', GROOT) + 6, 150), CONTROLE, 3, 'f-weg'),
                 tekst((330, 260), f'36 : 4 = {DF}', ZIN, UITKOMST, 'links', 'f-goed1', verborgen_tot='f3'),
                 tekst((330, 330), f'3 × {DF} = {UF}', ZIN, UITKOMST, 'links', 'f-goed2', verborgen_tot='f3')),
          'Verbeter', [MD], wijs_naar=(400, 290),
          invul=invul('3/4 van 36 =', sleutel('27', UF), [
              'Door welk getal deel je eerst: door de teller of door de noemer?',
              'Deel door de noemer: 36 : 4 = 9. Doe nu maal de teller.',
              '3 × 9 = 27. Dus 3/4 van 36 = 27.'], [
              gekend('48', JONAS, 'Dat is de uitkomst van Jonas. Hij deelde door de teller. Deel door de noemer: '
                     '36 : 4.'),
              gekend('9', alleen_gedeeld(3, 4, 36), 'Dat is 1 deel: 1/4 van 36. De teller is 3: neem 3 delen.'),
              gekend('33', teller_af(3, 4, 36), 'Je rekende 36 − 3. Je trekt niets af. Deel door de noemer en doe '
                     'maal de teller.')]))
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ──────────────────────────────

ba = Bord('a')


def alleen_opgave(nr, t, n, g, eenheid, uitleg, label, hints, fouten, na_juist=None, doelen=(MD,)):
    deel, uit = breuk_van(t, n, g)
    vv = f'a{nr}'
    geheel = f'{g} {eenheid}' if eenheid else str(g)
    els, x = opgave(vv, t, n, geheel, y=200)
    teken = [*els, is_uit(vv, x, f'{uit} {eenheid}' if eenheid else uit, vv, y=200)]
    ba.leeg(teken[0])
    return stap(vv, uitleg, ba.zet(teken), 'Reken alleen', list(doelen), invul=invul(
        label, sleutel(str(uit), Fraction(t, n) * g), hints, fouten, True, na_juist)), deel, uit


a1, A1D, A1U = alleen_opgave(
    1, 1, 6, 42, '', 'Nu reken je helemaal alleen. Een doos heeft 42 stiften. 1/6 van de stiften is rood. Hoeveel '
    'stiften zijn rood? Kies eerst hoe zeker je bent.', '1/6 van 42 =', [
        'Door welk getal deel je? Kijk naar de noemer.',
        'Deel door de noemer: hoeveel keer 6 is 42? Denk aan de tafel van 6.',
        '42 : 6 = 7. De teller is 1: je neemt 1 deel. Dus 1/6 van 42 = 7.'], [
        gekend('252', maal_noemer(1, 6, 42), 'Je rekende 42 × 6. Maar je moet delen door de noemer: 42 : 6.'),
        gekend('36', noemer_af(1, 6, 42), 'Je rekende 42 − 6. Je trekt niets af. Deel door de noemer: 42 : 6.'),
        gekend('41', teller_af(1, 6, 42), 'Je rekende 42 − 1. Je trekt niets af. Deel door de noemer: 42 : 6.')],
    doelen=(OP, MD))
assert A1U == A1D  # een stambreuk: de uitkomst is één deel

a2, A2D, A2U = alleen_opgave(
    2, 2, 5, 100, 'cm', 'Een lint is 100 cm lang. Je knipt 2/5 van het lint af. Hoeveel cm knip je af?',
    'Hoeveel cm is 2/5 van 100 cm?', [
        'Deel eerst door de noemer: 100 cm : 5.',
        '100 cm : 5 = 20 cm. Doe nu maal de teller.',
        '2 × 20 cm = 40 cm. Typ 40.'], [
        gekend('20', alleen_gedeeld(2, 5, 100), 'Dat is 1 deel: 1/5 van 100 cm. De teller is 2: neem 2 delen.'),
        gekend('250', omgewisseld(2, 5, 100), 'Je deelde door de teller en deed maal de noemer: 100 : 2 = 50 en '
               '50 × 5 = 250. Dat is meer dan het hele lint! Deel door de noemer: 100 : 5.'),
        gekend('98', teller_af(2, 5, 100), 'Je rekende 100 − 2. Je trekt niets af. Deel door de noemer en doe maal '
               'de teller.'),],
    doelen=(OP, MD))
assert A2U == 40

a3, A3D, A3U = alleen_opgave(
    3, 3, 20, 80, '', 'Let op: de noemer is 20. Werk met dezelfde twee stappen.', '3/20 van 80 =', [
        'Deel eerst door de noemer. Hoeveel keer 20 is 80? Tel in sprongen van 20: 20, 40, 60, 80.',
        '80 : 20 = 4. Doe nu maal de teller.',
        '3 × 4 = 12. Dus 3/20 van 80 = 12.'], [
        gekend('4', alleen_gedeeld(3, 20, 80), 'Dat is 1 deel: 1/20 van 80. De teller is 3: neem 3 delen.'),
        gekend('77', teller_af(3, 20, 80), 'Je rekende 80 − 3. Je trekt niets af. Deel door de noemer en doe maal '
               'de teller.'),
        gekend('60', noemer_af(3, 20, 80), 'Je rekende 80 − 20. Je moet delen: 80 : 20.')])

a4, A4D, A4U = alleen_opgave(
    4, 5, 5, 45, '', 'De laatste opgave. Kijk goed naar de teller en de noemer.', '5/5 van 45 =', [
        'Deel eerst door de noemer: 45 : 5.',
        '45 : 5 = 9. Doe nu maal de teller: 5 × 9.',
        '5 × 9 = 45. Dus 5/5 van 45 = 45.'], [
        gekend('9', alleen_gedeeld(5, 5, 45), 'Dat is 1 deel: 1/5 van 45. De teller is 5: neem 5 delen.'),
        gekend('40', teller_af(5, 5, 45), 'Je rekende 45 − 5. Je trekt niets af. Deel door de noemer en doe maal '
               'de teller.'),
        gekend('50', 45 + 5, 'Je rekende 45 + 5. Deel door de noemer en doe maal de teller.')],
    'Je nam alle 5 delen: 5/5 is het hele geheel. Dus 5/5 van 45 = 45.', doelen=(OP, MD))
assert A4U == 45

REGELS = [('Zo neem je een breuk van een getal:', None, 28), ('1. Deel door de noemer.', KOP, 30),
          ('2. Doe maal de teller.', KOP, 30), ('3. Controle: de uitkomst is', CONTROLE, 30),
          ('niet meer dan het geheel.', CONTROLE, 30)]
t_teken = [tekst((30 if not r.startswith('niet') else 62, 62 + 58 * i), r, g, k, 'links', f't-{i}')
           for i, (r, k, g) in enumerate(REGELS)]
ba.leeg(t_teken[0])
t_opg, _ = opgave('tv', 3, 4, 20, x=60, y=390)
t1 = stap('t1', 'Zo neem je een breuk van een getal. Lees de stappen nog eens. Kan je ze zeggen zonder te kijken?',
          ba.zet(t_teken, t_opg,
                 tekst((330, 380), '20 : 4 = 5', ZIN, None, 'links', 'tv-zin1'),
                 tekst((330, 440), '3 × 5 = 15', ZIN, UITKOMST, 'links', 'tv-zin2')),
          'Terugblik', [OP, MD])
TEL['opgaven'] += 1  # het voorbeeld 3/4 van 20 in de terugblik
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Een breuk van een getal nemen',
          'Ik neem een breuk van een getal, zoals 3/4 van 20. Eerst deel ik door de noemer. Dan doe ik maal de teller.', [
              ('breuk', 'Een deel van een geheel, zoals 3/4. Je schrijft een getal boven en een getal onder een streep.'),
              ('teller', 'Het getal boven de breukstreep. Het zegt hoeveel delen je neemt. In 3/4 is 3 de teller.'),
              ('noemer', 'Het getal onder de breukstreep. Het zegt in hoeveel gelijke delen je het geheel verdeelt. '
                         'In 3/4 is 4 de noemer.'),
              ('breukstreep', 'De streep tussen de teller en de noemer.'),
              ('stambreuk', 'Een breuk met 1 als teller, zoals 1/4 of 1/5. Je neemt maar 1 deel.'),
              ('geheel', 'Alles samen waar je een breuk van neemt: 20 knikkers, een strook van 20 cm of het getal 20.'),
              ('gelijke delen', 'Delen die allemaal even groot zijn. Bij een breuk zijn de delen altijd even groot.'),
          ], instap, [knikkerfase, kijk, doe, fout, alleen])

# ── Controle van het bord: elke opgave zoals ze getekend staat ──────────────


def eindstand(stappen):
    uit = {}
    for s in stappen:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees_opgave(st, vv):
    """(teller, noemer, geheel zonder eenheid, uitkomst of None) zoals ze op het bord staan."""
    g = st[f'{vv}-van'].removeprefix('van ').split(' ')[0]
    u = st.get(f'{vv}-uit')
    return int(st[f'{vv}-teller']), int(st[f'{vv}-noemer']), int(g), (int(u.removeprefix('= ').split(' ')[0]) if u else None)


OPGAVEN = [  # (stappen, voorvoegsel, t, n, g, uitkomst op het bord)
    ([instap], 'i', 2, 3, 18, 12), (knikkerfase['stappen'], 'c', 1, 5, 30, 6), (knikkerfase['stappen'], 't', 3, 4, 20, 15),
    (kijk['stappen'], 's', 3, 4, 20, 15), (kijk['stappen'], 'g', 3, 4, 20, 15), (doe['stappen'], 'a', 2, 5, 35, 14),
    (doe['stappen'], 'b', 3, 8, 48, 18), (fout['stappen'], 'f', 3, 4, 36, None),
    (alleen['stappen'], 'a1', 1, 6, 42, 7), (alleen['stappen'], 'a2', 2, 5, 100, 40),
    (alleen['stappen'], 'a3', 3, 20, 80, 12), (alleen['stappen'], 'a4', 5, 5, 45, 45),
    (alleen['stappen'], 'tv', 3, 4, 20, None)]
for stp, vv, t, n, g, u in OPGAVEN:
    gelezen = lees_opgave(eindstand(stp), vv)
    assert gelezen == (t, n, g, u), f'bord {vv}: {gelezen} is niet {(t, n, g, u)}'
    assert u is None or Fraction(t, n) * g == u, f'bord {vv}: {t}/{n} van {g} is niet {u}'
    TEL['bord'] += 1
st = eindstand(fout['stappen'])
assert st['f-jonas'] == f'= {JONAS}' and lees_opgave(st, 'f')[:3] == (3, 4, 36)

# ── Controle van elke rekenzin in de les (tekst, hints, fouten, keuzes, bord) ──

ZIN_RE = re.compile(r'(\d+)(?: (cm|euro))? ([:×+−]) (\d+)(?: (cm|euro))? = (\d+)(?: (cm|euro))?')
BREUK_RE = re.compile(r'(\d+)/(\d+) van (\d+)(?: (cm|euro))? = (\d+)')
REKEN = {':': lambda a, b: Fraction(a, b), '×': lambda a, b: a * b, '+': lambda a, b: a + b, '−': lambda a, b: a - b}


def teksten(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for k, v in x.items():
            if k not in ('id', 'soort', 'kleur', 'uitlijning', 'verborgenTot', 'vervangt', 'plaatshouder'):
                yield from teksten(v)
    elif isinstance(x, list):
        for v in x:
            yield from teksten(v)


for s in teksten(LES['config']):
    for m in ZIN_RE.finditer(s):
        a, op, b, c = int(m[1]), m[3], int(m[4]), int(m[6])
        assert REKEN[op](a, b) == c, f'de rekenzin "{m[0]}" klopt niet (in: {s})'
        TEL['zinnen'] += 1
    for m in BREUK_RE.finditer(s):
        t, n, g, u = map(int, (m[1], m[2], m[3], m[5]))
        assert Fraction(t, n) * g == u, f'de rekenzin "{m[0]}" klopt niet (in: {s})'
        TEL['zinnen'] += 1

# Een breuk staat op het bord nooit als "3/4": altijd teller, streep en noemer apart.
for stp in [instap] + [s for f in LES['config']['fases'] for s in f['stappen']]:
    for el in stp['teken']:
        if el['soort'] == 'tekst':
            assert not re.search(r'\d/\d', ''.join(d['tekst'] for d in el['delen'])), f'stap {stp["id"]}: breuk als tekst'

# Variatie: geen twee opgaven met dezelfde breuk en hetzelfde geheel; teller gelijk aan noemer hoogstens één keer.
breuken = [(2, 3, 18), (1, 5, 30), (3, 4, 20), (2, 5, 35), (3, 8, 48), (3, 4, 36), (1, 6, 42), (2, 5, 100), (3, 20, 80),
           (5, 5, 45)]
assert len(set(breuken)) == len(breuken) and sum(1 for t, n, _ in breuken if t == n) == 1

def rond(x):
    """Coördinaten op 0,1 afgerond, en 300.0 als 300: zo schrijft JSON.stringify ze ook."""
    if isinstance(x, float):
        r = round(x, 1)
        return int(r) if r == int(r) else r
    if isinstance(x, dict):
        return {k: rond(v) for k, v in x.items()}
    if isinstance(x, list):
        return [rond(v) for v in x]
    return x


LES = rond(LES)
n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["opgaven"]} opgaven (delen door de noemer, maal de teller), {TEL["sleutels"]} antwoordsleutels, '
      f'{TEL["fouten"]} gekende fouten, {TEL["zinnen"]} rekenzinnen in de tekst en op het bord, {TEL["bord"]} opgaven en '
      f'verdelingen op het bord; {n} bordelementen in de veilige zone. Alles klopt (0 fouten). '
      f'Geschreven: {UIT.relative_to(REPO)}')
