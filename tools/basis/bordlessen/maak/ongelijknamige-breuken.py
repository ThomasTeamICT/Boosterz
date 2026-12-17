"""Generator van de bordles "Ongelijknamige breuken optellen en aftrekken" (5de en 6de leerjaar, ODS_3407: 2.2.14, 2.2.15).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/ongelijknamige-breuken.py
Schrijft public/basis/bordlessen/ongelijknamige-breuken.json. Verantwoording: tools/basis/bordlessen/ongelijknamige-breuken.md.

Eigen bouwstenen (niet in bord.py): `br` (een breuk waarvan teller en noemer elk apart verborgen kunnen zijn, en waarvan de
breukstreep een vaste breedte kan krijgen zodat ze niet verraadt hoeveel cijfers er komen), `teken_op` (een + − = tussen
breuken) en `strook` (een strook in gelijke delen met een gekleurd stuk, voor de schematische voorstelling).

Notatie op het bord: de opgave in wit, de gelijknamige breuken (wat veranderde) in oranje, de uitkomst in groen, de veelvouden
en de hulpgetallen (× 4, : 3) in blauw, het kader rond de gemeenschappelijke noemer in geel.
"""

import sys
from fractions import Fraction
from math import gcd, lcm
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, KIJK, KOP, LENEN, UITKOMST,
    Bord, controleer_veilig, fase, invul, keuze, les, lijn, rechthoek, schrijf, stap, tekst, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'ongelijknamige-breuken.json'
TEL = {'sommen': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0}
D14, D15 = '2.2.14', '2.2.15'

# ── Rekenen: de procedure zoals ze op het bord staat ────────────────────────


def bereken(t1, n1, op, t2, n2):
    """Gelijknamig maken met het kleinste gemeenschappelijk veelvoud, tellers optellen of aftrekken, vereenvoudigen.
    Controleert elke tussenstap met exacte breuken."""
    assert op in '+−'
    assert n1 != n2, f'{t1}/{n1} en {t2}/{n2} zijn gelijknamig'
    assert n1 <= 20 and n2 <= 20, 'noemers tot en met 20'
    N = lcm(n1, n2)
    assert N <= 20, f'de gemeenschappelijke noemer {N} is groter dan 20'
    m1, m2 = N // n1, N // n2
    a1, a2 = t1 * m1, t2 * m2
    assert Fraction(a1, N) == Fraction(t1, n1) and Fraction(a2, N) == Fraction(t2, n2), 'gelijknamig maken'
    t = a1 + a2 if op == '+' else a1 - a2
    assert t > 0
    echt = Fraction(t1, n1) + Fraction(t2, n2) if op == '+' else Fraction(t1, n1) - Fraction(t2, n2)
    assert Fraction(t, N) == echt, f'{t1}/{n1} {op} {t2}/{n2}: {t}/{N} is niet {echt}'
    d = gcd(t, N)
    TEL['sommen'] += 1
    return {'N': N, 'm1': m1, 'm2': m2, 'a1': a1, 'a2': a2, 't': t, 'deler': d,
            'vt': t // d, 'vn': N // d, 'waarde': echt}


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


def heel_getypt(t, n, wat='teller'):
    """De gekende fout: het kind typt de hele breuk (17/20) in plaats van één getal."""
    return gekend(f'{t}/{n}', f'{t}/{n}', f'Goed gerekend! Typ alleen de {wat}.')


# De gekende fouten, telkens zoals hun uitleg ze beschrijft.
def fout_teller_bij_teller(t1, t2, op):
    """Tellers bij tellers (en noemers bij noemers): de teller die het kind dan krijgt."""
    return t1 + t2 if op == '+' else t1 - t2


def fout_alleen_noemer(t):
    """De noemer veranderen maar de teller niet: de teller blijft."""
    return t


def fout_optellen_ipv_maal(t, n, N):
    """Bij teller en noemer hetzelfde getal optellen in plaats van vermenigvuldigen."""
    return t + (N - n)


# ── Tekenen ─────────────────────────────────────────────────────────────────

G = 40           # grootte van een breuk in een som
SIGN_DY = 14     # het teken (+ − =) staat met zijn basislijn zo ver onder de breukstreep


def br(t, n, x, y, vv, g=G, kleur=None, vt=None, vn=None, breed=None):
    """Een breuk: teller, breukstreep en noemer. `vt`/`vn`: de teller of noemer is verborgen tot die invulstap.
    `breed`: de streep is zo breed als voor zoveel cijfers (zo verraadt hij niet hoe lang de uitkomst is)."""
    half = (breed or max(len(str(t)), len(str(n)))) * g * 0.3 + 8
    return [tekst((x, y - 10), str(t), g, kleur, 'midden', f'{vv}-t', verborgen_tot=vt),
            lijn((x - half, y), (x + half, y), kleur, 3, f'{vv}-s'),
            tekst((x, y + round(g * 0.95)), str(n), g, kleur, 'midden', f'{vv}-n', verborgen_tot=vn)]


def teken_op(symbool, x, y, id, g=G, kleur=None):
    """Een +, − of = tussen breuken, op de hoogte van de breukstreep."""
    return tekst((x, y + round(g * 0.35)), symbool, g, kleur, 'midden', id)


def hulp(inhoud, x, y, id, grootte=26):
    """Een blauw hulpgetal (× 4, : 3)."""
    return tekst((x, y), inhoud, grootte, KOP, 'midden', id)


# De strook: 420 breed, deelbaar door 2, 3, 4 en 12.
SX0, SX1, SH = 95, 515, 44
SW = SX1 - SX0
STROKEN = {}  # id -> (gekleurd deel als breuk), om na te kijken


def strook(vv, top, delen, gekleurd, vul=None):
    """Een strook in `delen` gelijke delen; de eerste `gekleurd` delen zijn ingekleurd met `vul` (wit als None)."""
    assert SW % delen == 0, f'de strook kan niet in {delen} gelijke delen'
    stuk = SW // delen
    uit = []
    if gekleurd:
        uit.append(rechthoek(SX0, top, SX0 + gekleurd * stuk, top + SH, kleur=vul, vulling='sterk', dikte=2,
                             id=f'{vv}-kleur'))
    uit.append(rechthoek(SX0, top, SX1, top + SH, id=f'{vv}-rand'))
    uit += [lijn((SX0 + i * stuk, top), (SX0 + i * stuk, top + SH), None, 3, f'{vv}-deel{i}') for i in range(1, delen)]
    STROKEN[vv] = Fraction(gekleurd, delen)
    return uit


def fijner(vv, top, oud, nieuw):
    """Oranje lijnen die een strook in `oud` delen verder verdelen in `nieuw` delen (alleen de lijnen die er nog niet zijn)."""
    assert nieuw % oud == 0
    stuk_n, stuk_o = SW // nieuw, SW // oud
    return [lijn((SX0 + i * stuk_n, top + 3), (SX0 + i * stuk_n, top + SH - 3), LENEN, 2, f'{vv}-fijn{i}')
            for i in range(1, nieuw) if (i * stuk_n) % stuk_o != 0]


def label_links(t, n, top, vv, kleur=None):
    return br(t, n, 52, top + 22, vv, 30, kleur)


def label_rechts(t, n, top, vv, kleur):
    return br(t, n, 550, top + 22, vv, 30, kleur)


# ── Instap: 1/2 + 2/5 ───────────────────────────────────────────────────────

RY, CA, COP, CB, CEQ, CC = 180, 110, 180, 250, 320, 400   # één rij: A op B = C


def rij_som(vv, t1, n1, op, t2, n2, r, verborgen, wat='teller', breed=None):
    """De opgave op één rij: t1/n1 op t2/n2 = ?/N (teller verborgen) of ?/? (alles verborgen)."""
    if wat == 'teller':
        uit = br(r['t'], r['N'], CC, RY, f'{vv}-u', kleur=UITKOMST, vt=verborgen)
    else:
        uit = br(r['vt'], r['vn'], CC, RY, f'{vv}-u', kleur=UITKOMST, vt=verborgen, vn=verborgen, breed=breed)
    return [*br(t1, n1, CA, RY, f'{vv}-a'), teken_op(op, COP, RY, f'{vv}-op'), *br(t2, n2, CB, RY, f'{vv}-b'),
            teken_op('=', CEQ, RY, f'{vv}-is'), *uit]


I = bereken(1, 2, '+', 2, 5)
assert (I['N'], I['a1'], I['a2'], I['t']) == (10, 5, 4, 9) and I['deler'] == 1
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier. Welke teller hoort bij de uitkomst? Kan je dit al? '
              'Dan mag je meteen alleen oefenen.',
              bi.zet(rij_som('i', 1, 2, '+', 2, 5, I, 'instap')), doelen=[D15],
              invul=invul('1/2 + 2/5 = ?/10. Typ alleen de teller:', sleutel('9', I['t']), []))

# ── Kijk mee: stroken (1/2 + 1/4, dan 2/3 + 1/4) ────────────────────────────

T1, T2, T3 = 70, 180, 320   # bovenkant van de drie stroken
bs = Bord('s')
s1 = stap('s1', 'We rekenen 1/2 + 1/4, eerst met stroken. Twee even lange stroken: elke strook is 1 geheel. De '
          'bovenste is in 2 gelijke delen verdeeld, 1 deel is gekleurd: 1/2. De onderste is in 4 gelijke delen '
          'verdeeld, 1 deel is gekleurd: 1/4.',
          bs.zet(strook('s-half', T1, 2, 1), label_links(1, 2, T1, 's-l1'),
                 strook('s-vier', T2, 4, 1), label_links(1, 4, T2, 's-l2')),
          'Teken de stroken', [D14], wijs_naar=(200, 150))
assert STROKEN['s-half'] == Fraction(1, 2) and STROKEN['s-vier'] == Fraction(1, 4)

assert Fraction(1, 2) == Fraction(2, 4)
s2 = stap('s2', 'Mag ik 1/2 en 1/4 zomaar samentellen? Nee: een half en een vierde zijn niet even groot. Daarom '
          'verdeel ik de bovenste strook ook in vierden: de oranje lijnen. Het gekleurde stuk is nu 2 vierden: '
          '1/2 = 2/4.',
          bs.zet(fijner('s-half', T1, 2, 4), label_rechts(2, 4, T1, 's-r1', LENEN)),
          'Maak dezelfde stukken', [D14], wijs_naar=(200, 92))

H = bereken(1, 2, '+', 1, 4)
assert (H['N'], H['a1'], H['a2'], H['t'], H['deler']) == (4, 2, 1, 3, 1)
s3 = stap('s3', 'Nu zijn alle stukken vierden. 2 vierden en 1 vierde samen zijn 3 vierden. Ik kleur ze op een nieuwe '
          'strook onderaan, in het groen. 1/2 + 1/4 = 2/4 + 1/4 = 3/4.',
          bs.zet(strook('s-samen', T3, H['N'], H['t'], UITKOMST),
                 tekst((52, T3 + 30), 'samen', 26, UITKOMST, 'midden', 's-samen-woord'),
                 label_rechts(H['t'], H['N'], T3, 's-r3', UITKOMST)),
          'Tel samen', [D14], wijs_naar=(300, 342))
assert STROKEN['s-samen'] == STROKEN['s-half'] + STROKEN['s-vier'] == H['waarde']

K = bereken(2, 3, '+', 1, 4)
assert (K['N'], K['m1'], K['m2'], K['a1'], K['a2'], K['t'], K['deler']) == (12, 4, 3, 8, 3, 11, 1)
# De lijnen van de derden (140, 280) vallen niet op die van de vierden (105, 210, 315).
assert not ({SW // 3 * i for i in (1, 2)} & {SW // 4 * i for i in (1, 2, 3)})
s4 = stap('s4', 'Nu 2/3 + 1/4. Weer twee even lange stroken. De bovenste in 3 gelijke delen, 2 gekleurd: 2/3. De '
          'onderste in 4 gelijke delen, 1 gekleurd: 1/4. Een derde en een vierde zijn niet even groot.',
          bs.zet(*bs.leeg(strook('t-drie', T1, 3, 2)[0]), strook('t-drie', T1, 3, 2)[1:],
                 label_links(2, 3, T1, 't-l1'), strook('t-vier', T2, 4, 1), label_links(1, 4, T2, 't-l2')),
          'Een nieuwe som', [D14], wijs_naar=(300, 150))
assert STROKEN['t-drie'] == Fraction(2, 3) and STROKEN['t-vier'] == Fraction(1, 4)

s5 = stap('s5', 'Ik zoek kleinere stukjes die in allebei passen: twaalfden. Elk derde verdeel ik in 4, elk vierde in 3: '
          'de oranje lijnen. Nu heeft elke strook 12 gelijke stukjes. Ik tel de gekleurde: 2/3 = 8/12 en 1/4 = 3/12.',
          bs.zet(fijner('t-drie', T1, 3, 12), label_rechts(K['a1'], K['N'], T1, 't-r1', LENEN),
                 fijner('t-vier', T2, 4, 12), label_rechts(K['a2'], K['N'], T2, 't-r2', LENEN)),
          'Zoek twaalfden', [D14], wijs_naar=(250, 150))
assert Fraction(K['a1'], 12) == STROKEN['t-drie'] and Fraction(K['a2'], 12) == STROKEN['t-vier']

s6 = stap('s6', '8 twaalfden en 3 twaalfden samen zijn 11 twaalfden. Ik kleur ze op de onderste strook. '
          '2/3 + 1/4 = 8/12 + 3/12 = 11/12.',
          bs.zet(strook('t-samen', T3, K['N'], K['t'], UITKOMST),
                 tekst((52, T3 + 30), 'samen', 26, UITKOMST, 'midden', 't-samen-woord'),
                 label_rechts(K['t'], K['N'], T3, 't-r3', UITKOMST)),
          'Tel samen', [D14], wijs_naar=(300, 342))
assert STROKEN['t-samen'] == STROKEN['t-drie'] + STROKEN['t-vier'] == K['waarde']
TEL['sommen'] += 2  # 1/2 = 2/4 en de stroken van 2/3 + 1/4 nageteld

s7 = stap('s7', 'Even nadenken voor we verder gaan.', [], doelen=[D14], keuze=keuze(
    'Waarom verdeelde ik de stroken daarna in twaalfden?', [
        ('Omdat 12 altijd de noemer van de uitkomst is.',
         'Nee. Bij 1/2 + 1/4 waren het vierden. Je zoekt stukjes die bij allebei de breuken passen.', False),
        ('Omdat je de noemers 3 en 4 altijd moet optellen.',
         'Nee. 3 + 4 = 7, en dat zijn geen twaalfden. Noemers tel je nooit op.', False),
        ('Omdat derden en vierden in twaalfden passen.',
         'Juist! Je kan alleen stukjes van dezelfde grootte samentellen. Een derde is 4 twaalfden, een vierde is 3 '
         'twaalfden.', True),
    ]), klasmoment='Overleg met je buur: waarom twaalfden? Steek daarna je vinger op.')
stroken = fase('stroken', 'kijk', 'Kijk mee: stroken', [s1, s2, s3, s4, s5, s6, s7])

# ── Kijk mee: met breuken (2/3 + 1/4) ───────────────────────────────────────

R1, R2, R3 = 110, 250, 390           # drie rijen onder elkaar
NA, NOP, NB, NEQ = 150, 215, 280, 85  # kolommen: breuk A, teken, breuk B, het =-teken vooraan
LIJST_X = {1: 554, 2: 516, 3: 478, 4: 440}   # veelvouden rechts uitgelijnd, zodat de gemeenschappelijke onder elkaar staan


def veelvouden(vv, n, tot, y):
    """Een blauwe rij 'van n: n, 2n, ... tot', rechts uitgelijnd. Geeft de elementen en de getallen."""
    getallen = list(range(n, tot + 1, n))
    assert len(getallen) <= 4
    uit = [tekst((356, y), f'van {n}:', 26, KOP, 'links', f'{vv}-van')]
    for i, w in enumerate(getallen):
        uit.append(tekst((LIJST_X[len(getallen) - i], y), str(w), 26, KOP, 'midden', f'{vv}-{w}'))
    return uit, getallen


def kader_rond_laatste(vv, y1, y2):
    """Het gele kader rond de gemeenschappelijke noemer, helemaal rechts in de twee rijen."""
    return rechthoek(LIJST_X[1] - 22, y1 - 26, LIJST_X[1] + 22, y2 + 8, kleur=KIJK, id=f'{vv}-kader')


bn = Bord('n')
n1 = stap('n1', 'Nu schrijven we 2/3 + 1/4 met breuken, zonder strook. De noemers zijn 3 en 4: de breuken zijn '
          'ongelijknamig. Dan mag je de tellers nog niet optellen. Eerst maak ik de breuken gelijknamig.',
          bn.zet(br(2, 3, NA, R1, 'n-a'), teken_op('+', NOP, R1, 'n-op'), br(1, 4, NB, R1, 'n-b')),
          'Schrijf de som', [D15], wijs_naar=(215, 150))

v3, l3 = veelvouden('n-v3', 3, 12, 90)
v4, l4 = veelvouden('n-v4', 4, 12, 130)
assert min(set(l3) & set(l4)) == K['N'] == 12 and l3[-1] == l4[-1] == 12
n2 = stap('n2', 'Ik zoek een gemeenschappelijke noemer: een getal in de tafel van 3 en in de tafel van 4. Ik schrijf de '
          'veelvouden op. 12 staat in allebei, en een kleiner getal niet. 12 is het kleinste gemeenschappelijk '
          'veelvoud van 3 en 4.',
          bn.zet(tekst((356, 50), 'veelvouden', 24, KOP, 'links', 'n-kop'), v3, v4, kader_rond_laatste('n', 90, 130)),
          'Zoek de noemer', [D15], wijs_naar=(554, 110))

assert 3 * K['m1'] == 12 and 2 * K['m1'] == K['a1'] == 8
n3 = stap('n3', 'Nu 2/3 in twaalfden. 3 × 4 = 12: ik vermenigvuldig de noemer met 4. De teller vermenigvuldig ik ook met '
          '4: 2 × 4 = 8. Dus 2/3 = 8/12. Dat zag je ook op de strook.',
          bn.zet(hulp(f'× {K["m1"]}', NA, 188, 'n-maal-a'), teken_op('=', NEQ, R2, 'n-is2'),
                 br(K['a1'], K['N'], NA, R2, 'n-a2', kleur=LENEN)),
          'Maak gelijknamig', [D14, D15], wijs_naar=(150, 230))
assert 4 * K['m2'] == 12 and 1 * K['m2'] == K['a2'] == 3
n4 = stap('n4', 'Nu 1/4. 4 × 3 = 12: ik vermenigvuldig de noemer met 3. De teller ook: 1 × 3 = 3. Dus 1/4 = 3/12. '
          'Nu hebben de twee breuken dezelfde noemer: ze zijn gelijknamig.',
          bn.zet(hulp(f'× {K["m2"]}', NB, 188, 'n-maal-b'), teken_op('+', NOP, R2, 'n-op2'),
                 br(K['a2'], K['N'], NB, R2, 'n-b2', kleur=LENEN)),
          'Maak gelijknamig', [D15], wijs_naar=(280, 230))
n5 = stap('n5', 'Nu tel ik de tellers op: 8 + 3 = 11. De noemer blijft 12: het blijven twaalfden. '
          '2/3 + 1/4 = 8/12 + 3/12 = 11/12.',
          bn.zet(teken_op('=', NEQ, R3, 'n-is3'), br(K['t'], K['N'], NA, R3, 'n-u', kleur=UITKOMST)),
          'Tel de tellers op', [D15], wijs_naar=(150, 370))
assert K['deler'] == 1  # 11/12 is niet te vereenvoudigen
n5b = stap('n5b', 'Kan ik 11/12 nog vereenvoudigen? Dan moet ik 11 en 12 door hetzelfde getal groter dan 1 kunnen delen. '
           'Dat lukt niet. 11/12 is de uitkomst.', [], 'Vereenvoudigen?', [D15], wijs_naar=(150, 400))
n6 = stap('n6', 'Kijk nog eens naar 2/3 en 8/12 op het bord.', [], doelen=[D14, D15], wijs_naar=(150, 180),
          waarom=waarom(
              'Waarom vermenigvuldig je de teller ook met 4, en niet alleen de noemer?',
              'Als je alleen de noemer maal 4 doet, krijg je 2/12: kleinere stukjes, maar niet meer stukjes. Dat is veel '
              'minder dan 2/3. Doe je teller en noemer maal 4, dan worden de stukjes 4 keer kleiner en neem je er 4 keer '
              'meer. De breuk blijft even groot, ze krijgt alleen een andere naam. Op de strook zag je het: 2/3 is even '
              'groot als 8/12.'))
assert Fraction(2, 12) < Fraction(2, 3) == Fraction(8, 12)
notatie = fase('notatie', 'kijk', 'Kijk mee: met breuken', [n1, n2, n3, n4, n5, n5b, n6])

# ── Doe mee: 3/4 − 1/6, dan 1/6 + 1/3 ───────────────────────────────────────

D = bereken(3, 4, '−', 1, 6)
assert (D['N'], D['m1'], D['m2'], D['a1'], D['a2'], D['t'], D['deler']) == (12, 3, 2, 9, 2, 7, 1)
assert 4 * 6 == 24 > D['N']  # de kleinste is kleiner dan het product
bd = Bord('d')
w4, m4 = veelvouden('d-v4', 4, 12, 90)
w6, m6 = veelvouden('d-v6', 6, 12, 130)
assert min(set(m4) & set(m6)) == D['N']
d1 = stap('d1', 'Een nieuwe som: 3/4 − 1/6. De noemers zijn 4 en 6: ongelijknamig. Ik zoek de gemeenschappelijke '
          'noemer. Tafel van 4: 4, 8, 12. Tafel van 6: 6, 12. 12 staat in allebei. Onder elke breuk schrijf ik de '
          'noemer 12.',
          bd.zet(br(3, 4, NA, R1, 'd-a'), teken_op('−', NOP, R1, 'd-op'), br(1, 6, NB, R1, 'd-b'),
                 tekst((356, 50), 'veelvouden', 24, KOP, 'links', 'd-kop'), w4, w6, kader_rond_laatste('d', 90, 130),
                 teken_op('=', NEQ, R2, 'd-is2'),
                 br(D['a1'], D['N'], NA, R2, 'd-a2', kleur=LENEN, vt='d2'),
                 teken_op('−', NOP, R2, 'd-op2'),
                 br(D['a2'], D['N'], NB, R2, 'd-b2', kleur=LENEN, vt='d3')),
          'Zoek de noemer', [D15], wijs_naar=(554, 110))
d2 = stap('d2', 'Nu jij. Hoeveel twaalfden is 3/4?', [], doelen=[D15], wijs_naar=(150, 230),
          invul=invul('3/4 = ?/12', sleutel('9', D['a1']), [
              'Met welk getal vermenigvuldig je 4 om 12 te krijgen?',
              '4 × 3 = 12. Vermenigvuldig de teller ook met 3.',
              '3 × 3 = 9. Dus 3/4 = 9/12.'], [
              gekend('3', fout_alleen_noemer(3), 'Je veranderde de noemer, maar de teller niet. 3/12 is veel kleiner '
                     'dan 3/4. Vermenigvuldig de teller ook met 3.'),
              gekend('11', fout_optellen_ipv_maal(3, 4, 12), 'Je telde 8 op bij de noemer en bij de teller. Bij '
                     'gelijknamig maken vermenigvuldig je: 4 × 3 = 12, dus ook 3 × 3.'),
              heel_getypt(D['a1'], D['N'])]),
          klasmoment='Schrijf op je wisbordje hoeveel twaalfden 3/4 is. Steek je wisbordje omhoog.')
d3 = stap('d3', 'Ja: 4 × 3 = 12, dus ook 3 × 3 = 9. Ik schrijf × 3 erbij. Nu 1/6.',
          bd.zet(hulp(f'× {D["m1"]}', NA, 188, 'd-maal-a')), 'Maak gelijknamig', [D15], wijs_naar=(280, 230),
          invul=invul('1/6 = ?/12', sleutel('2', D['a2']), [
              'Met welk getal vermenigvuldig je 6 om 12 te krijgen?',
              '6 × 2 = 12. Vermenigvuldig de teller ook met 2.',
              '1 × 2 = 2. Dus 1/6 = 2/12.'], [
              gekend('1', fout_alleen_noemer(1), 'Je veranderde de noemer, maar de teller niet. Vermenigvuldig de '
                     'teller ook met 2.'),
              gekend('7', fout_optellen_ipv_maal(1, 6, 12), 'Je telde 6 op bij de noemer en bij de teller. '
                     'Vermenigvuldig: 6 × 2 = 12, dus ook 1 × 2.'),
              heel_getypt(D['a2'], D['N'])]))
assert D['m2'] == 2
d4 = stap('d4', 'Ja: 6 × 2 = 12, dus ook 1 × 2 = 2. Ik schrijf × 2 erbij. Nu zijn de breuken gelijknamig. Trek de '
          'tellers af.',
          bd.zet(hulp(f'× {D["m2"]}', NB, 188, 'd-maal-b'), teken_op('=', NEQ, R3, 'd-is3'),
                 br(D['t'], D['N'], NA, R3, 'd-u', kleur=UITKOMST, vt='d4')),
          'Trek de tellers af', [D15], wijs_naar=(150, 370),
          invul=invul('9/12 − 2/12 = ?/12', sleutel('7', D['t']), [
              'De breuken zijn gelijknamig. Wat doe je met de tellers? En met de noemer?',
              'Trek de tellers af: 9 − 2. De noemer blijft 12.',
              '9 − 2 = 7. Dus 3/4 − 1/6 = 7/12.'], [
              gekend('2', fout_teller_bij_teller(3, 1, '−'), 'Je trok de tellers van het begin af: 3 − 1 = 2. '
                     'Gebruik de nieuwe tellers: 9 − 2.'),
              gekend('11', D['a1'] + D['a2'], 'Je telde op: 9 + 2 = 11. Hier moet je aftrekken.'),
              heel_getypt(D['t'], D['N'])],
              na_juist='3/4 − 1/6 = 9/12 − 2/12 = 7/12. 7/12 kan je niet vereenvoudigen.'))

V = bereken(1, 6, '+', 1, 3)
assert (V['N'], V['m1'], V['m2'], V['a1'], V['a2'], V['t'], V['deler'], V['vt'], V['vn']) == (6, 1, 2, 1, 2, 3, 3, 1, 2)
d5 = stap('d5', 'Een nieuwe som: 1/6 + 1/3. De noemers zijn 6 en 3. Welke noemer kies je?',
          bd.zet(*bd.leeg(br(1, 6, NA, R1, 'v-a')[0]), br(1, 6, NA, R1, 'v-a')[1:], teken_op('+', NOP, R1, 'v-op'),
                 br(1, 3, NB, R1, 'v-b')),
          'Zoek de noemer', [D15], wijs_naar=(215, 150),
          invul=invul('De kleinste gemeenschappelijke noemer van 1/6 en 1/3 is', sleutel('6', V['N']), [
              'Zoek een getal dat in de tafel van 6 en in de tafel van 3 staat. Begin bij de kleinste veelvouden.',
              'Kijk naar de grootste noemer. Staat die zelf al in de tafel van 3?',
              '2 × 3 = 6. Dus 6 staat in de tafel van 6 en in de tafel van 3. 1/6 heeft al die noemer.'], [
              gekend('18', 6 * 3, '18 staat in allebei de tafels, maar het is niet de kleinste. Zoek een kleiner '
                     'getal.'),
              gekend('9', 6 + 3, 'Je telde de noemers op: 6 + 3 = 9. Zoek een getal dat in de tafel van 6 en in de '
                     'tafel van 3 staat.'),
              gekend('3', 3, '3 staat niet in de tafel van 6. 1/6 kan je niet in derden schrijven.')]),
          klasmoment='Overleg met je buur: welke noemer kies je? Steek daarna je vinger op.')
assert 3 % 6 != 0 and 18 % 6 == 0 and 18 % 3 == 0 and 18 > 6
u6, k6 = veelvouden('v-v6', 6, 6, 90)
u3, k3 = veelvouden('v-v3', 3, 6, 130)
assert min(set(k6) & set(k3)) == V['N']
d6 = stap('d6', 'Ja, 6. 1/6 heeft die noemer al: die breuk blijft zoals ze is. Nu 1/3.',
          bd.zet(tekst((356, 50), 'veelvouden', 24, KOP, 'links', 'v-kop'), u6, u3, kader_rond_laatste('v', 90, 130),
                 teken_op('=', NEQ, R2, 'v-is2'), br(1, 6, NA, R2, 'v-a2'), teken_op('+', NOP, R2, 'v-op2'),
                 br(V['a2'], V['N'], NB, R2, 'v-b2', kleur=LENEN, vt='d6')),
          'Maak gelijknamig', [D15], wijs_naar=(280, 230),
          invul=invul('1/3 = ?/6', sleutel('2', V['a2']), [
              'Met welk getal vermenigvuldig je 3 om 6 te krijgen?',
              '3 × 2 = 6. Vermenigvuldig de teller ook met 2.',
              '1 × 2 = 2. Dus 1/3 = 2/6.'], [
              gekend('1', fout_alleen_noemer(1), 'Je veranderde de noemer, maar de teller niet. Vermenigvuldig de '
                     'teller ook met 2.'),
              gekend('4', fout_optellen_ipv_maal(1, 3, 6), 'Je telde 3 op bij de noemer en bij de teller. '
                     'Vermenigvuldig: 3 × 2 = 6, dus ook 1 × 2.'),
              heel_getypt(V['a2'], V['N'])]))
assert V['m1'] == 1  # 1/6 verandert niet: wit, niet oranje
d7 = stap('d7', 'Ja: 3 × 2 = 6, dus ook 1 × 2 = 2. Ik schrijf × 2 erbij. Nu zijn de breuken gelijknamig. Tel de '
          'tellers op.',
          bd.zet(hulp(f'× {V["m2"]}', NB, 188, 'v-maal-b'), teken_op('=', NEQ, R3, 'v-is3'),
                 br(V['t'], V['N'], NA, R3, 'v-u', kleur=UITKOMST, vt='d7')),
          'Tel de tellers op', [D15], wijs_naar=(150, 370),
          invul=invul('1/6 + 2/6 = ?/6', sleutel('3', V['t']), [
              'Tel de tellers op. Wat gebeurt er met de noemer?',
              'Reken 1 + 2. De noemer blijft 6.',
              '1 + 2 = 3. Dus 1/6 + 2/6 = 3/6.'], [
              gekend('2', fout_teller_bij_teller(1, 1, '+'), 'Je telde de tellers van het begin op: 1 + 1. Gebruik '
                     'de nieuwe teller van 2/6: 1 + 2.'),
              heel_getypt(V['t'], V['N'])]),
          klasmoment='Schrijf de teller op je wisbordje. Steek je wisbordje omhoog.')
assert V['deler'] == 3 and V['t'] // 3 == V['vt'] == 1 and V['N'] // 3 == V['vn'] == 2
d8 = stap('d8', 'Is 3/6 af? Kijk of je de teller en de noemer door hetzelfde getal groter dan 1 kan delen. Dat heet '
          'vereenvoudigen. De breuk blijft even groot, de getallen worden kleiner.',
          bd.zet(teken_op('=', NOP, R3, 'v-is4'),
                 br(V['vt'], V['vn'], NB, R3, 'v-v', kleur=UITKOMST, vn='d8')),
          'Vereenvoudig', [D15], wijs_naar=(280, 410),
          invul=invul('3/6 = 1/?', sleutel('2', V['vn']), [
              'Door welk getal kan je de teller 3 delen zodat je 1 krijgt? Deel de noemer door hetzelfde getal.',
              'Je deelt de teller door 3. Deel de noemer 6 ook door 3.',
              '6 : 3 = 2. Dus 3/6 = 1/2. Op een strook is 3 zesden even groot als een half.'], [
              gekend('6', V['N'], 'Je deelde alleen de teller. Deel de noemer door hetzelfde getal als de teller.'),
              gekend('3', V['N'] // 2, 'Je deelde de noemer door 2, maar de teller door 3. Deel teller en noemer door '
                     'hetzelfde getal.'),
              gekend('18', V['N'] * 3, 'Je vermenigvuldigde de noemer. Bij vereenvoudigen deel je teller en noemer door '
                     'hetzelfde getal.'),
              heel_getypt(V['vt'], V['vn'], 'noemer')],
              na_juist='Je deelde teller en noemer door 3. 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2.'))
assert Fraction(3, 6) == Fraction(1, 2) == V['waarde']
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7, d8])

# ── Zoek de fout: Jonas telt tellers bij tellers en noemers bij noemers ─────

F = bereken(1, 3, '+', 1, 2)
JT, JN = 1 + 1, 3 + 2           # wat Jonas schreef: 2/5
assert (F['N'], F['a1'], F['a2'], F['t'], F['deler']) == (6, 2, 3, 5, 1)
assert Fraction(JT, JN) < Fraction(1, 2) < F['waarde']  # 2/5 is minder dan een half: dat kan niet
bf = Bord('f')
f1 = stap('f1', 'Jonas rekende 1/3 + 1/2. Lees zijn som op het bord. Hij kwam 2/5 uit.',
          bf.zet(tekst((24, 62), 'Zo rekende Jonas:', 28, id='f-titel'),
                 br(1, 3, CA, RY, 'f-a'), teken_op('+', COP, RY, 'f-op'), br(1, 2, CB, RY, 'f-b'),
                 teken_op('=', CEQ, RY, 'f-is'), br(JT, JN, CC, RY, 'f-jonas')),
          doelen=[D15], wijs_naar=(400, 200))
f2 = stap('f2', 'Jonas maakte één soort fout.', [], doelen=[D15], keuze=keuze('Welke fout maakte Jonas?', [
    ('Hij vergat de uitkomst te vereenvoudigen.',
     'Nee. 2 en 5 kan je niet door hetzelfde getal delen. De fout zit vroeger in de som.', False),
    ('Hij telde de tellers op en de noemers ook.',
     'Juist! Hij deed 1 + 1 en 3 + 2. Maar derden en halven zijn niet even groot: eerst maak je ze gelijknamig. Je kan '
     'het ook zien: 1/3 + 1/2 is meer dan een half, en 2/5 is minder dan een half.', True),
    ('Hij koos 12 als gemeenschappelijke noemer.',
     'Nee. Er staat nergens 12 in de som van Jonas. Hij zocht geen gemeenschappelijke noemer.', False),
    ('Hij maakte een rekenfout bij 1 + 1.',
     'Nee. 1 + 1 = 2 klopt. Maar je mag de tellers pas optellen als de breuken gelijknamig zijn.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
assert JT == fout_teller_bij_teller(1, 1, '+') and 5 % 3 and 5 % 2 and gcd(JT, JN) == 1
f3 = stap('f3', 'Ik streep de uitkomst van Jonas door. Reken nu zelf: maak eerst gelijknamig. De gemeenschappelijke '
          'noemer is 6.',
          bf.zet(lijn((CC - 30, RY + 40), (CC + 30, RY - 44), CONTROLE, 3, 'f-weg'),
                 teken_op('=', CEQ, 330, 'f-is2'),
                 br(F['t'], F['N'], CC, 330, 'f-u', kleur=UITKOMST, vt='f3')),
          'Verbeter de som', [D15], wijs_naar=(400, 310),
          invul=invul('1/3 + 1/2 = ?/6', sleutel('5', F['t']), [
              'Hoeveel zesden is 1/3? En hoeveel zesden is 1/2?',
              '1/3 = 2/6 en 1/2 = 3/6.',
              '2 + 3 = 5. Dus 1/3 + 1/2 = 5/6.'], [
              gekend('2', fout_teller_bij_teller(1, 1, '+'), 'Dat deed Jonas: 1 + 1. Maak eerst gelijknamig: '
                     '1/3 = 2/6 en 1/2 = 3/6.'),
              gekend('3', F['a1'] + fout_alleen_noemer(1), 'Je maakte alleen 1/3 gelijknamig. 1/2 moet ook: '
                     '1/2 = 3/6.'),
              gekend('4', fout_alleen_noemer(1) + F['a2'], 'Je maakte alleen 1/2 gelijknamig. 1/3 moet ook: '
                     '1/3 = 2/6.'),
              heel_getypt(F['t'], F['N'])],
              na_juist='5/6 is meer dan een half. Dat klopt: je telde iets bij 1/2.'))
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ───────────────────────────────

ba = Bord('a')


def alleen_som(nr, t1, n1, op, t2, n2, uitleg, hints, fouten, na_juist=None, wat='teller'):
    r = bereken(t1, n1, op, t2, n2)
    sid = f'a{nr}'
    teken = rij_som(sid, t1, n1, op, t2, n2, r, sid, wat, breed=2)
    if nr > 1:
        ba.leeg(teken[0])
    if wat == 'teller':
        label, antw = f'{t1}/{n1} {op} {t2}/{n2} = ?/{r["N"]}', r['t']
    else:
        label, antw = 'De noemer van de vereenvoudigde uitkomst is', r['vn']
    return stap(sid, uitleg, ba.zet(teken), 'Reken alleen', [D15], invul=invul(
        label, sleutel(str(antw), antw), hints, fouten(r), True, na_juist)), r


a1, A1 = alleen_som(1, 3, 5, '+', 1, 4, 'Nu reken je helemaal alleen. Schrijf de som op papier: eerst gelijknamig, '
                    'dan de tellers. Kies eerst hoe zeker je bent.', [
                        'Met welk getal vermenigvuldig je 5 om 20 te krijgen? En 4?',
                        '5 × 4 = 20 en 4 × 5 = 20. Dus 3/5 = 12/20 en 1/4 = 5/20.',
                        '12 + 5 = 17. Dus 3/5 + 1/4 = 17/20.'], lambda r: [
                        gekend('4', fout_teller_bij_teller(3, 1, '+'), 'Je telde de tellers 3 en 1 op. Maak eerst '
                               'gelijknamig: 3/5 = 12/20 en 1/4 = 5/20.'),
                        gekend('13', r['a1'] + fout_alleen_noemer(1), 'Je maakte alleen 3/5 gelijknamig. 1/4 moet '
                               'ook: 1/4 = 5/20.'),
                        gekend('8', fout_alleen_noemer(3) + r['a2'], 'Je maakte alleen 1/4 gelijknamig. 3/5 moet ook: '
                               '3/5 = 12/20.'),
                        heel_getypt(r['t'], r['N'])],
                    'De noemers 5 en 4 hebben geen kleiner gemeenschappelijk veelvoud dan 20.')
assert (A1['N'], A1['a1'], A1['a2'], A1['t'], A1['deler']) == (20, 12, 5, 17, 1) and A1['N'] == 5 * 4

# a2 in twee stappen: eerst zoekt de leerling zelf de kleinste gemeenschappelijke noemer (niet het product), dan de teller.
A2 = bereken(5, 6, '−', 2, 9)
assert (A2['N'], A2['a1'], A2['a2'], A2['t'], A2['deler']) == (18, 15, 4, 11, 1) and A2['N'] < 6 * 9 == 54
assert 6 + 9 == 15 and 15 % 6 and 9 % 6 and 54 % 6 == 0 and 54 % 9 == 0
a2_teken = [*br(5, 6, CA, RY, 'a2-a'), teken_op('−', COP, RY, 'a2-op'), *br(2, 9, CB, RY, 'a2-b'),
            teken_op('=', CEQ, RY, 'a2-is'),
            *br(A2['t'], A2['N'], CC, RY, 'a2-u', kleur=UITKOMST, vt='a2b', vn='a2a', breed=2)]
ba.leeg(a2_teken[0])
a2a = stap('a2a', 'Nog een. Let op: hier trek je af. Zoek eerst zelf de kleinste gemeenschappelijke noemer.',
           ba.zet(a2_teken), 'Zoek de noemer', [D15], invul=invul(
               'De kleinste gemeenschappelijke noemer van 5/6 en 2/9 is', sleutel('18', A2['N']), [
                   'Schrijf de veelvouden van 9 op. Welk van die getallen staat ook in de tafel van 6?',
                   'Veelvouden van 9: 9, 18, 27, 36. Begin vooraan: staat 9 in de tafel van 6? En het volgende?',
                   '18 staat in de tafel van 6 (6 × 3 = 18) en in de tafel van 9 (9 × 2 = 18). De kleinste '
                   'gemeenschappelijke noemer is 18.'], [
                   gekend('54', 6 * 9, '54 staat in allebei de tafels, maar het is niet de kleinste. Zoek een '
                          'kleiner getal.'),
                   gekend('36', 4 * 9, '36 staat in allebei de tafels, maar het is niet de kleinste. Zoek een '
                          'kleiner getal.'),
                   gekend('15', 6 + 9, 'Je telde de noemers op. Zoek een getal dat in de tafel van 6 en in de tafel '
                          'van 9 staat.'),
                   gekend('9', 9, '9 staat niet in de tafel van 6. Zoek verder in de tafel van 9.')],
               zekerheid=True, na_juist='18 is kleiner dan 6 × 9 = 54. Met de kleinste noemer blijven de getallen klein.'))
assert 36 % 6 == 0 and 36 % 9 == 0 and 36 > 18 and 9 % 6
a2b = stap('a2b', 'Nu de teller. Maak de breuken gelijknamig en trek de tellers af.', [], 'Reken alleen', [D15],
           wijs_naar=(CC, RY - 20), invul=invul('5/6 − 2/9 = ?/18', sleutel('11', A2['t']), [
               'Met welk getal vermenigvuldig je 6 om 18 te krijgen? En 9?',
               '6 × 3 = 18 en 9 × 2 = 18. Dus 5/6 = 15/18 en 2/9 = 4/18.',
               '15 − 4 = 11. Dus 5/6 − 2/9 = 11/18.'], [
               gekend('3', fout_teller_bij_teller(5, 2, '−'), 'Je trok de tellers 5 en 2 af. Maak eerst gelijknamig: '
                      '5/6 = 15/18 en 2/9 = 4/18.'),
               gekend('13', A2['a1'] - fout_alleen_noemer(2), 'Je maakte alleen 5/6 gelijknamig. 2/9 moet ook: '
                      '2/9 = 4/18.'),
               gekend('1', fout_alleen_noemer(5) - A2['a2'], 'Je maakte alleen 2/9 gelijknamig. 5/6 moet ook: '
                      '5/6 = 15/18.'),
               gekend('19', A2['a1'] + A2['a2'], 'Je telde op: 15 + 4 = 19. Hier moet je aftrekken.'),
               heel_getypt(A2['t'], A2['N'])], zekerheid=True))

a3, A3 = alleen_som(3, 3, 4, '+', 1, 12, 'Nu 3/4 + 1/12. Reken de uitkomst uit en vereenvoudig zo ver als het kan. Typ '
                    'dan alleen de noemer.', [
                        'Is 12 een veelvoud van 4? Hoeveel twaalfden is 3/4?',
                        '3/4 = 9/12. Dan is 9/12 + 1/12 = 10/12.',
                        '10 en 12 kan je allebei delen door 2: 10/12 = 5/6. De noemer is 6.'], lambda r: [
                        gekend('12', r['N'], 'Je vereenvoudigde niet. Zoek een getal groter dan 1 waardoor je de teller en de '
                               'noemer allebei kan delen.'),
                        gekend('16', 4 + 12, 'Je telde de noemers op: 4 + 12 = 16. Maak eerst gelijknamig: '
                               '3/4 = 9/12.'),
                        heel_getypt(r['vt'], r['vn'], 'noemer')],
                    '3/4 + 1/12 = 9/12 + 1/12 = 10/12 = 5/6.', wat='noemer')
assert (A3['N'], A3['m2'], A3['a1'], A3['t'], A3['deler'], A3['vt'], A3['vn']) == (12, 1, 9, 10, 2, 5, 6)

a4, A4 = alleen_som(4, 2, 3, '+', 4, 5, 'De laatste. Reken rustig: eerst gelijknamig, dan de tellers.', [
    'Met welk getal vermenigvuldig je 3 om 15 te krijgen? En 5?',
    '3 × 5 = 15 en 5 × 3 = 15. Dus 2/3 = 10/15 en 4/5 = 12/15.',
    '10 + 12 = 22. Dus 2/3 + 4/5 = 22/15.'], lambda r: [
    gekend('6', fout_teller_bij_teller(2, 4, '+'), 'Je telde de tellers 2 en 4 op. Maak eerst gelijknamig: '
           '2/3 = 10/15 en 4/5 = 12/15.'),
    gekend('14', r['a1'] + fout_alleen_noemer(4), 'Je maakte maar één breuk gelijknamig. Allebei moeten ze: '
           '2/3 = 10/15 en 4/5 = 12/15.'),
    heel_getypt(r['t'], r['N'])],
    '22/15 is meer dan 1 geheel. 15/15 is 1 geheel, en dan heb je nog 7/15.')
assert (A4['N'], A4['a1'], A4['a2'], A4['t'], A4['deler']) == (15, 10, 12, 22, 1) and A4['waarde'] > 1
assert A4['a1'] + fout_alleen_noemer(4) == fout_alleen_noemer(2) + A4['a2'] == 14  # welke breuk ook: 14
assert Fraction(15, 15) == 1 and A4['t'] - A4['N'] == 7

REGELS = ['1. Verschillende noemers?', 'Maak de breuken eerst gelijknamig.',
          '2. Zoek een gemeenschappelijke noemer:', 'een getal in beide tafels, liefst het kleinste.',
          '3. Teller en noemer maal hetzelfde getal:', 'de breuk blijft even groot.',
          '4. Tel de tellers op of trek ze af.', 'De noemer blijft.', '5. Vereenvoudig als het kan.']
t_teken = [tekst((24 if r[0].isdigit() else 56, 62 + 48 * i), r, 26, id=f't-{i}')
           for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo tel je ongelijknamige breuken op en trek je ze af. Lees de stappen nog eens. Kan je ze zeggen zonder '
          'te kijken?', ba.zet(t_teken), 'Terugblik', [D14, D15])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2a, a2b, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Ongelijknamige breuken optellen en aftrekken',
          'Ik tel breuken op en trek ze af, ook als de noemers verschillen. Eerst maak ik ze gelijknamig. Daarna '
          'vereenvoudig ik als het kan.', [
              ('breuk', 'Een deel van een geheel. Bij 3/4 verdeel je het geheel in 4 gelijke delen en neem je er 3.'),
              ('teller', 'Het getal boven de breukstreep. Het zegt hoeveel delen je neemt. Bij 3/4 is 3 de teller.'),
              ('noemer', 'Het getal onder de breukstreep. Het zegt in hoeveel gelijke delen het geheel verdeeld is. '
                         'Bij 3/4 is 4 de noemer.'),
              ('breukstreep', 'Het streepje tussen de teller en de noemer.'),
              ('strook', 'Een lange rechthoek die je in gelijke delen verdeelt. Zo zie je hoe groot een breuk is.'),
              ('gelijknamig', 'Breuken met dezelfde noemer, zoals 9/12 en 2/12.'),
              ('ongelijknamig', 'Breuken met een verschillende noemer, zoals 3/4 en 1/6.'),
              ('gelijknamig maken', 'Breuken dezelfde noemer geven. Je vermenigvuldigt teller en noemer met hetzelfde '
                                    'getal. De breuk blijft even groot: 3/4 = 9/12.'),
              ('veelvoud', 'Een getal uit de tafel. 12 is een veelvoud van 3 en ook van 4.'),
              ('gemeenschappelijke noemer', 'Een noemer die bij allebei de breuken past: een veelvoud van de twee '
                                            'noemers.'),
              ('kleinste gemeenschappelijk veelvoud', 'Het kleinste getal dat in allebei de tafels staat. Van 4 en 6 '
                                                      'is dat 12.'),
              ('vereenvoudigen', 'Teller en noemer delen door hetzelfde getal. De breuk blijft even groot, de '
                                 'getallen worden kleiner: 3/6 = 1/2.'),
          ], instap, [stroken, notatie, doe, fout, alleen])

# ── Controle van het bord: de breuken zoals ze getekend staan ───────────────


def eindstand(fase_dict):
    uit = {}
    for s in fase_dict['stappen']:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees(st, vv):
    """De breuk met voorvoegsel vv zoals ze op het bord staat, als (teller, noemer)."""
    return int(st[f'{vv}-t']), int(st[f'{vv}-n'])


def kijk_som(st, vv, t1, n1, op, t2, n2, gelijknamig=True, vereenvoudigd=None):
    """Leest een som van drie rijen terug: opgave, gelijknamig, uitkomst (en eventueel vereenvoudigd)."""
    r = bereken(t1, n1, op, t2, n2)
    TEL['sommen'] -= 1  # opnieuw rekenen telt niet als een nieuwe som
    assert lees(st, f'{vv}-a') == (t1, n1) and lees(st, f'{vv}-b') == (t2, n2), f'bord {vv}: de opgave'
    assert st[f'{vv}-op'] == op
    if gelijknamig:
        a2 = lees(st, f'{vv}-a2')
        b2 = lees(st, f'{vv}-b2')
        assert a2 == (r['a1'], r['N']) and b2 == (r['a2'], r['N']), f'bord {vv}: gelijknamig'
        assert Fraction(*a2) == Fraction(t1, n1) and Fraction(*b2) == Fraction(t2, n2)
        assert st[f'{vv}-op2'] == op
    assert lees(st, f'{vv}-u') == (r['t'], r['N']), f'bord {vv}: de uitkomst'
    if vereenvoudigd:
        assert lees(st, f'{vv}-v') == vereenvoudigd and Fraction(*vereenvoudigd) == r['waarde']
    TEL['bord'] += 1
    return r


st = eindstand(notatie)
kijk_som(st, 'n', 2, 3, '+', 1, 4)
assert (st['n-maal-a'], st['n-maal-b']) == ('× 4', '× 3')
st = eindstand(doe)
kijk_som(st, 'd', 3, 4, '−', 1, 6)
assert (st['d-maal-a'], st['d-maal-b']) == ('× 3', '× 2')
kijk_som(st, 'v', 1, 6, '+', 1, 3, vereenvoudigd=(1, 2))
assert st['v-maal-b'] == '× 2' and lees(st, 'v-v') == (1, 2)
# De veelvouden in de rijen kloppen met hun tafel.
for f, lijsten in ((notatie, (('n-v3', 3), ('n-v4', 4))), (doe, (('d-v4', 4), ('d-v6', 6), ('v-v6', 6), ('v-v3', 3)))):
    st = eindstand(f)
    for vv, n in lijsten:
        assert st[f'{vv}-van'] == f'van {n}:'
        assert all(int(st[k]) % n == 0 for k in st if k.startswith(f'{vv}-') and k[len(vv) + 1:].isdigit())
# Een rij: opgave = uitkomst (instap, fout, alleen).
for f, vv, som in ((instap, 'i', I), (fout, 'f', F), (alleen, 'a1', A1), (alleen, 'a2', A2), (alleen, 'a4', A4)):
    st = eindstand(f if 'stappen' in f else {'stappen': [f]})
    t1, n1 = lees(st, f'{vv}-a')
    t2, n2 = lees(st, f'{vv}-b')
    op = st.get(f'{vv}-op')
    u = lees(st, f'{vv}-u')
    assert u == (som['t'], som['N']) and Fraction(*u) == (Fraction(t1, n1) + Fraction(t2, n2) if op == '+'
                                                         else Fraction(t1, n1) - Fraction(t2, n2)), f'bord {vv}'
    TEL['bord'] += 1
st = eindstand(alleen)
assert lees(st, 'a3-u') == (5, 6) and Fraction(5, 6) == Fraction(3, 4) + Fraction(1, 12)
TEL['bord'] += 1
assert lees(eindstand(fout), 'f-jonas') == (JT, JN)
# In Alleen verraadt de breukstreep niet hoeveel cijfers de uitkomst heeft: overal even breed.
breedtes = {round(el['naar'][0] - el['van'][0]) for s in alleen['stappen'] for el in s['teken']
            if el.get('id', '').endswith('-u-s')}
assert len(breedtes) == 1, breedtes
# In Alleen en bij de instap staat wat de leerling zoekt verborgen tot de eigen stap.
verborgen = {el.get('verborgenTot') for st_ in [instap] + alleen['stappen'] for el in st_['teken']
             if el['soort'] == 'tekst'}
for st_ in [instap] + alleen['stappen'][:5]:
    assert st_['id'] in verborgen, f'{st_["id"]}: niets op het bord wacht op deze stap'
st = eindstand(alleen)
assert st['a2-u-n'] == '18' and st['a2-u-t'] == '11'
verb = {el['id']: el.get('verborgenTot') for st_ in alleen['stappen'] for el in st_['teken'] if el['soort'] == 'tekst'}
assert (verb['a2-u-n'], verb['a2-u-t']) == ('a2a', 'a2b')



def heel(x):
    """Kommagetallen die geheel zijn (118.0) als geheel getal, zoals JSON.stringify ze schrijft."""
    if isinstance(x, float) and x.is_integer():
        return int(x)
    if isinstance(x, list):
        return [heel(v) for v in x]
    if isinstance(x, dict):
        return {k: heel(v) for k, v in x.items()}
    return x


LES = heel(LES)
n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["sommen"]} sommen (elke tussenstap met exacte breuken), {TEL["sleutels"]} antwoordsleutels, '
      f'{TEL["fouten"]} gekende fouten en {TEL["bord"]} sommen op het bord; {n} bordelementen in de veilige zone. '
      f'Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
