"""Generator van de bordles "Gelijknamige breuken optellen en aftrekken" (3de en 4de leerjaar, ODS_3406: 2.2.23, 2.2.24).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/gelijknamige-breuken.py
Schrijft public/basis/bordlessen/gelijknamige-breuken.json. Verantwoording: tools/basis/bordlessen/gelijknamige-breuken.md.

Eigen bouwstenen (niet in bord.py): `br` (een breuk waarvan teller en noemer elk apart verborgen kunnen zijn, met een vaste
streepbreedte die niet verraadt hoeveel cijfers de uitkomst heeft), `som_rij` (een som van breuken op één rij), `strook`
(een rechthoek in n gelijke stukken), `kleur` (gekleurde stukken), `weg` (doorgestreepte stukken), `haak` (een accolade
boven of onder een groep stukken) en `taart` (een cirkel in n gelijke stukken).

Breuken op het bord zijn losse tekstelementen; de rekencontrole van de app ziet ze niet. Daarom leest deze generator elke
som van het bord terug (via de element-id's) en rekent ze na, en telt hij de gekleurde en doorgestreepte stukken.
"""

import math
import sys
from fractions import Fraction
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, KIJK, KOP, UITKOMST,
    Bord, cirkel, controleer_veilig, fase, invul, keuze, les, lijn, pijl, rechthoek, schrijf, stap, tekst, veelhoek,
    waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'gelijknamige-breuken.json'
TEL = {'sommen': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0, 'stroken': 0}
D23, D24 = '2.2.23', '2.2.24'

# ── Rekenen ─────────────────────────────────────────────────────────────────


def reken(a, b, n, teken):
    """a/n + b/n of a/n − b/n met gelijke noemer: de teller van de uitkomst (niet vereenvoudigd). Rekent na met Fraction."""
    assert 1 <= n <= 20, f'noemer {n}: de les blijft bij noemers tot en met 20'
    assert 0 < a and 0 < b, f'{a}/{n} {teken} {b}/{n}: tellers groter dan 0'
    c = a + b if teken == '+' else a - b
    assert c > 0, f'{a}/{n} {teken} {b}/{n}: een verschil van 0 of minder hoort niet in deze les'
    exact = Fraction(a, n) + Fraction(b, n) if teken == '+' else Fraction(a, n) - Fraction(b, n)
    assert Fraction(c, n) == exact, f'{a}/{n} {teken} {b}/{n} is {exact}, niet {c}/{n}'
    TEL['sommen'] += 1
    return c


def noemers_samen(n, teken):
    """De fout: de noemers ook optellen of aftrekken (8 + 8 = 16, 15 − 15 = 0)."""
    return n + n if teken == '+' else n - n


def andere_bewerking(a, b, teken):
    """De fout: de tellers met de andere bewerking (optellen waar je aftrekt, aftrekken waar je optelt)."""
    return a - b if teken == '+' else a + b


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


# ── Tekenen: breuken, sommen op een rij, stroken, een taart ─────────────────

BR = 40           # grootte van teller en noemer


def g(v):
    """Een coördinaat zonder overbodige decimalen (300.0 wordt 300), zodat het bestand er net zo uitziet als JSON van de app."""
    v = round(v, 1)
    return int(v) if v == int(v) else v

XS = (140, 220, 300, 380, 460)  # breuk, teken, breuk, =, uitkomst


def br(vv, teller, noemer, x, y, kleur=None, teller_tot=None, noemer_tot=None, cijfers=None):
    """Een breuk met de streep op hoogte y: vv-teller, vv-streep, vv-noemer. Teller en noemer kunnen elk apart verborgen zijn.
    `cijfers` zet de breedte van de streep vast (zo verraadt de streep niet hoeveel cijfers een verborgen getal heeft)."""
    c = cijfers or max(len(str(teller)), len(str(noemer)))
    half = g(c * BR * 0.3 + 8)
    return [tekst((x, y - 10), str(teller), BR, kleur, 'midden', f'{vv}-teller', verborgen_tot=teller_tot),
            lijn((x - half, y), (x + half, y), kleur, 3, f'{vv}-streep'),
            tekst((x, y + 38), str(noemer), BR, kleur, 'midden', f'{vv}-noemer', verborgen_tot=noemer_tot)]


def teken_op(vv, t, x, y):
    """Een bewerkingsteken (+, −, =) midden tussen teller en noemer."""
    return tekst((x, y + 14), t, BR, None, 'midden', vv)


def som_rij(vv, a, b, n, t, y, xs=XS, uit_t=None, uit_n=None, t_tot=None, n_tot=None, b_tot=None, b_kleur=None):
    """a/n t b/n = uit_t/uit_n op één rij. Zonder uit_t en uit_n stopt de rij na het gelijkheidsteken.
    Id's: vv-a-*, vv-op, vv-b-*, vv-is, vv-u-*. De uitkomst is groen, met een streep voor twee cijfers."""
    el = [*br(f'{vv}-a', a, n, xs[0], y), teken_op(f'{vv}-op', t, xs[1], y),
          *br(f'{vv}-b', b, n, xs[2], y, teller_tot=b_tot, kleur=b_kleur), teken_op(f'{vv}-is', '=', xs[3], y)]
    if uit_t is not None:
        el += br(f'{vv}-u', uit_t, uit_n, xs[4], y, UITKOMST, t_tot, n_tot, cijfers=2)
    return el


class Strook:
    """Een strook van x1 tot x1 + breedte, van y1 tot y1 + hoogte, in n gelijke stukken."""

    def __init__(self, vv, x1, y1, breedte, hoogte, n):
        assert breedte % n == 0, f'strook {vv}: {breedte} is niet deelbaar door {n}'
        self.vv, self.x1, self.y1, self.b, self.h, self.n, self.w = vv, x1, y1, breedte, hoogte, n, breedte // n
        assert x1 >= 20 and x1 + breedte <= 580, f'strook {vv} valt buiten de veilige zone'

    def x(self, i):
        return self.x1 + i * self.w

    def teken(self):
        el = [rechthoek(self.x1, self.y1, self.x1 + self.b, self.y1 + self.h, id=f'{self.vv}-rand')]
        el += [lijn((self.x(i), self.y1), (self.x(i), self.y1 + self.h), None, 2, f'{self.vv}-deel{i}')
               for i in range(1, self.n)]
        return el

    def kleur(self, stukken, kleur=KIJK):
        """Gekleurde stukken: een vakje met sterke vulling (34 % dekkend), zodat je ze ook op een tablet goed telt."""
        return [rechthoek(self.x(i) + 4, self.y1 + 4, self.x(i) + self.w - 4, self.y1 + self.h - 4, kleur=kleur,
                          vulling='sterk', dikte=2, id=f'{self.vv}-geel{i}') for i in stukken]

    def weg(self, stukken):
        """Doorgestreepte stukken (weggenomen): een dikke witte schuine lijn over het hele stuk."""
        return [lijn((self.x(i) + 2, self.y1 - 6), (self.x(i) + self.w - 2, self.y1 + self.h + 6), None, 4,
                     f'{self.vv}-weg{i}') for i in stukken]

    def haak(self, van, tot, boven, kleur, label, id, grootte=34, verborgen_tot=None):
        """Een accolade boven of onder de stukken van..tot-1, met een getal erbij."""
        x1, x2 = self.x(van) + 4, self.x(tot) - 4
        if boven:
            y, dy, ly = self.y1 - 14, 9, self.y1 - 24
        else:
            y, dy, ly = self.y1 + self.h + 14, -9, self.y1 + self.h + 54
        return [veelhoek([(x1, y + dy), (x1, y), (x2, y), (x2, y + dy)], kleur=kleur, gesloten=False, dikte=3, id=id),
                tekst(((x1 + x2) // 2, ly), str(label), grootte, kleur, 'midden', f'{id}-getal',
                      verborgen_tot=verborgen_tot)]


def taart(vv, midden, straal, n, gekleurd):
    """Een taart: een cirkel in n gelijke stukken (n even: n/2 lijnen door het midden). De stukken 0..gekleurd-1 (met de
    klok mee vanaf boven) krijgen een geel vakje, net als de stukken van een strook; de andere stukken zijn al op."""
    assert n % 2 == 0 and 0 <= gekleurd <= n
    mx, my = midden
    el = [cirkel(midden, straal, id=f'{vv}-rand')]
    for k in range(n // 2):
        h = math.pi * k * 2 / n
        dx, dy = straal * math.cos(h), straal * math.sin(h)
        el.append(lijn((g(mx - dx), g(my - dy)), (g(mx + dx), g(my + dy)), None, 2, f'{vv}-snede{k}'))
    for k in range(gekleurd):  # een stuk: het midden en vijf punten op de boog, naar het hart van het stuk getrokken
        hoeken = [-math.pi / 2 + 2 * math.pi * (k + j / 4) / n for j in range(5)]
        stuk = [(mx, my)] + [(mx + straal * math.cos(h), my + straal * math.sin(h)) for h in hoeken]
        mid = -math.pi / 2 + 2 * math.pi * (k + 0.5) / n
        hx, hy = mx + 0.62 * straal * math.cos(mid), my + 0.62 * straal * math.sin(mid)
        el.append(veelhoek([(g(hx + 0.78 * (x - hx)), g(hy + 0.78 * (y - hy))) for x, y in stuk], kleur=KIJK,
                           vulling='sterk', dikte=2, id=f'{vv}-geel{k}'))
    return el


# ── Instap ──────────────────────────────────────────────────────────────────

I = reken(4, 5, 11, '+')
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(som_rij('i', 4, 5, 11, '+', 220, uit_t=I, uit_n=11, t_tot='instap')),
              doelen=[D24], invul=invul('4/11 + 5/11 = ?/11', sleutel('9', I), []))

# ── Kijk mee: de reep (2/8 + 3/8, concreet) ─────────────────────────────────

A, B, N = 2, 3, 8
K = reken(A, B, N, '+')
br_ = Bord('r')
reep = Strook('r', 60, 190, 480, 70, N)
r1 = stap('r1', 'Dit is een reep chocolade. Hij is verdeeld in 8 gelijke stukken. Alle stukken zijn even groot. '
          'Eén stuk is één achtste van de reep.',
          br_.zet(reep.teken(), tekst((300, 90), '1 reep', 30, KOP, 'midden', 'r-kop')),
          'Een reep in 8 stukken', [D23])
r2 = stap('r2', 'Ik eet 2 stukken. Ik kleur ze geel.',
          br_.zet(reep.kleur(range(0, A)), reep.haak(0, A, True, KOP, A, 'r-haak1')),
          'Ik eet 2 stukken', [D23], wijs_naar=(120, 225))
r3 = stap('r3', 'Daarna eet ik nog 3 stukken. Ik kleur ze ook geel.',
          br_.zet(reep.kleur(range(A, A + B)), reep.haak(A, A + B, True, KOP, B, 'r-haak2')),
          'Nog 3 stukken', [D23], wijs_naar=(270, 225))
r4 = stap('r4', 'Hoeveel stukken at ik samen? Tel de gele stukken.',
          br_.zet(reep.haak(0, A + B, False, UITKOMST, K, 'r-haak3', 40, 'r4')), 'Samen', [D23],
          invul=invul('Hoeveel stukken zijn geel?', sleutel('5', K), [
              'Tel de gele stukken.',
              'Ik at eerst 2 stukken en daarna nog 3. Reken 2 + 3.',
              '2 + 3 = 5. Ik at 5 stukken.'], [
              gekend('3', N - K, 'Je telde de stukken die niet geel zijn. Tel de gele stukken.'),
              gekend('8', N, 'Je telde ook de witte stukken. Tel alleen de gele stukken.')]),
          klasmoment='Schrijf op je wisbordje hoeveel stukken geel zijn. Steek je wisbordje omhoog.')
r5 = stap('r5', 'Ik at 5 stukken. Nu een belangrijke vraag over de hele reep.',
          br_.zet(tekst((300, 400), f'{K} van de {N} stukken', 34, UITKOMST, 'midden', 'r-deel', verborgen_tot='r5',
                        plaatshouder=f'{K} van de ? stukken')),
          'De hele reep', [D23],
          invul=invul('In hoeveel gelijke stukken is de reep verdeeld?', sleutel('8', N), [
              'Tel alle stukken van de reep: de gele en de witte.',
              'Werd de reep in andere stukken gesneden toen ik at? Nee.',
              'De reep heeft nog altijd 8 gelijke stukken.'], [
              gekend('16', N + N, 'Je telde de stukken twee keer. Maar er is maar één reep. Tel elk stuk één keer.'),
              gekend('5', K, '5 is het aantal stukken dat ik at. De reep heeft meer stukken. Tel ze allemaal.')],
              na_juist='De reep blijft in 8 stukken verdeeld. Ik at 5 van de 8 stukken: dat is 5 achtste.'))
de_reep = fase('reep', 'kijk', 'Kijk mee: de reep', [r1, r2, r3, r4, r5])

# ── Kijk mee: met breuken (2/8 + 3/8, daarna 7/10 − 3/10) ───────────────────

bk = Bord('k')
mini = Strook('k-s', 120, 50, 360, 40, N)
Y = 250
k1 = stap('k1', 'Nu schrijf ik het met breuken. Bovenaan teken ik de reep als een strook: een lange rechthoek in 8 '
          'gelijke stukken. Ik at eerst 2 stukken van de 8. Dat is 2 achtste. Zo schrijf ik dat als breuk.',
          bk.zet(mini.teken(), mini.kleur(range(0, A)), br('k-a', A, N, XS[0] + 60, Y)),
          '2 achtste', [D23, D24], wijs_naar=(XS[0] + 60, Y))
k1b = stap('k2', 'Onder de breukstreep staat de noemer: 8. De noemer zegt in hoeveel gelijke stukken de reep verdeeld '
           'is. Boven de streep staat de teller: 2. De teller telt de stukken.',
          bk.zet(tekst((24, Y - 12), 'teller', 26, KOP, 'links', 'k-l-teller'),
                 pijl((104, Y - 20), (XS[0] + 38, Y - 24), KOP, 3, 'k-p-teller'),
                 tekst((24, Y + 40), 'noemer', 26, KOP, 'links', 'k-l-noemer'),
                 pijl((114, Y + 30), (XS[0] + 38, Y + 26), KOP, 3, 'k-p-noemer')),
          'Teller en noemer', [D24], wijs_naar=(XS[0] + 60, Y + 30))
XK = (XS[0] + 60, XS[1] + 60, XS[2] + 60, XS[3] + 60, XS[4] + 60)
k2 = stap('k3', 'Daarna at ik nog 3 stukken: dat is 3 achtste. Ik schrijf plus 3 achtste. Ik wil weten hoeveel dat '
          'samen is.',
          bk.zet(mini.kleur(range(A, A + B)), teken_op('k-op', '+', XK[1], Y), br('k-b', B, N, XK[2], Y), teken_op('k-is', '=', XK[3], Y)),
          'Plus 3 achtste', [D24])
k3 = stap('k4', 'Eerst kijk ik naar de noemers. Ze zijn allebei 8: het zijn allebei achtsten, even grote stukken. De reep '
          'blijft in 8 stukken verdeeld. Dus de uitkomst heeft ook noemer 8.',
          bk.zet(cirkel((XK[0], Y + 24), 26, KIJK, 3, 'k-c1'), cirkel((XK[2], Y + 24), 26, KIJK, 3, 'k-c2'),
                 lijn((XK[4] - 32, Y), (XK[4] + 32, Y), UITKOMST, 3, 'k-u-streep'),
                 tekst((XK[4], Y + 38), str(N), BR, UITKOMST, 'midden', 'k-u-noemer')),
          'De noemer blijft', [D24], wijs_naar=(XK[4], Y + 30))
k4 = stap('k5', f'Dan tel ik de tellers op: {A} + {B} = {K}. Ik schrijf {K} boven de breukstreep. '
          f'Dus {A}/{N} + {B}/{N} = {K}/{N}.',
          bk.zet(tekst((XK[4], Y - 10), str(K), BR, UITKOMST, 'midden', 'k-u-teller')),
          'Tel de tellers op', [D24], wijs_naar=(XK[4], Y - 30))
k5 = stap('k6', 'Je leest het zo: 2 achtste plus 3 achtste is 5 achtste. Net zoals 2 appels en 3 appels samen 5 appels '
          'zijn. De noemer is de naam van de stukken. Die naam verandert niet.',
          bk.zet(tekst((300, 420), '2 achtste + 3 achtste = 5 achtste', 32, None, 'midden', 'k-lees')),
          'Lees de som', [D24])

C, E, M = 7, 3, 10
L = reken(C, E, M, '-')
st10 = Strook('m-s', 60, 80, 480, 60, M)
Y2 = 290
k6 = stap('k7', 'Nu een aftrekking: 7/10 − 3/10. Deze strook is verdeeld in 10 gelijke stukken. 7 stukken zijn geel: '
          'dat is 7 tiende.',
          bk.zet(*bk.leeg(st10.teken()[0]), st10.teken()[1:], st10.kleur(range(C)),
                 som_rij('m', C, E, M, '−', Y2)),
          'Een aftrekking', [D23, D24], wijs_naar=(230, 110))
k7 = stap('k8', f'Ik neem er 3 weg: ik streep 3 gele stukken door. Er blijven 4 gele stukken over. De noemer blijft 10: de '
          f'stukken blijven even groot. Ik trek de tellers af: {C} − {E} = {L}. Dus {C}/{M} − {E}/{M} = {L}/{M}.',
          bk.zet(st10.weg(range(C - E, C)), br('m-u', L, M, XS[4], Y2, UITKOMST, cijfers=2)),
          'Neem weg', [D23, D24], wijs_naar=(XS[4], Y2))
k8 = stap('k9', 'Kijk naar de noemers op het bord. Ook bij de uitkomst staat 10.', [], doelen=[D24],
          wijs_naar=(XS[4], Y2 + 30), waarom=waarom(
              'Waarom trek je de noemers niet af?',
              'De noemer zegt in hoeveel gelijke stukken de strook verdeeld is. Als ik 3 stukken wegneem, blijft de '
              'strook in 10 stukken verdeeld. Ik heb nog 4 van die stukken: 4 tiende. Trek je de noemers af, dan krijg '
              'je 0. Een strook in 0 stukken bestaat niet.'))
kijk = fase('kijk', 'kijk', 'Kijk mee: met breuken', [k1, k1b, k2, k3, k4, k5, k6, k7, k8])

# ── Doe mee ─────────────────────────────────────────────────────────────────

YD = 100
bd = Bord('d')
P, Q, R = 13, 5, 15
D1 = reken(P, Q, R, '-')
st15 = Strook('d-s', 75, 210, 450, 60, R)
d1 = stap('d1', 'Een nieuwe opgave: 13/15 − 5/15. Ik teken een strook in 15 gelijke stukken. Ik kleur 13 stukken geel. '
          'Ik neem er 5 weg: ik streep ze door.',
          bd.zet(som_rij('d', P, Q, R, '−', YD, uit_t=D1, uit_n=R, t_tot='d3', n_tot='d2'), st15.teken(),
                 st15.kleur(range(P)), st15.weg(range(P - Q, P))),
          'Teken een strook', [D23, D24], wijs_naar=(420, 240))
d2 = stap('d2', 'Nu jij. Eerst de noemer van de uitkomst.', [], doelen=[D24], wijs_naar=(XS[4], YD + 30),
          invul=invul('Welke noemer heeft de uitkomst?', sleutel('15', R), [
              'In hoeveel gelijke stukken is de strook verdeeld?',
              'De stukken blijven even groot. De noemer verandert niet.',
              'De noemer blijft 15.'], [
              gekend('0', noemers_samen(R, '-'), 'Je trok de noemers af. Maar de strook blijft in evenveel stukken '
                     'verdeeld. Kijk naar de noemers van de opgave.'),
              gekend('30', R + R, 'Je telde de noemers op. Maar het is één strook: de stukken blijven even groot. '
                     'Kijk naar de noemers van de opgave.'),
              gekend('8', D1, 'Dat is een aantal gele stukken: dat hoort boven de breukstreep. Hier vraag ik de '
                     'noemer, onder de streep.')]),
          klasmoment='Schrijf de noemer op je wisbordje. Steek je wisbordje omhoog.')
d3 = stap('d3', 'Nu de teller van de uitkomst.', [], doelen=[D24], wijs_naar=(XS[4], YD - 30),
          invul=invul('Welke teller heeft de uitkomst?', sleutel('8', D1), [
              'Tel de gele stukken die niet doorgestreept zijn.',
              'Trek de tellers af: 13 − 5.',
              '13 − 5 = 8. Dus 13/15 − 5/15 = 8/15.'], [
              gekend('18', andere_bewerking(P, Q, '-'), 'Je telde de tellers op: 13 + 5 = 18. Maar het is een min: je '
                     'neemt 5 stukken weg. Reken 13 − 5.'),
              gekend('5', Q, '5 is het aantal stukken dat je wegneemt. Tel de gele stukken die overblijven.')],
              na_juist='13/15 − 5/15 = 8/15. Er blijven 8 gele stukken over.'))

S, T, U = 5, 6, 8
D2 = reken(S, T, U, '+')
assert D2 > U  # de som is groter dan 1 geheel
d4 = stap('d4', 'Een nieuwe opgave: 5/8 + 6/8. Nu zonder strook. Eerst de noemer van de uitkomst.',
          bd.zet(*bd.leeg(br('e-a', S, U, XS[0], YD)[0]), br('e-a', S, U, XS[0], YD)[1:],
                 teken_op('e-op', '+', XS[1], YD), br('e-b', T, U, XS[2], YD), teken_op('e-is', '=', XS[3], YD),
                 br('e-u', D2, U, XS[4], YD, UITKOMST, 'd5', 'd4', cijfers=2)),
          'Optellen', [D24], wijs_naar=(XS[4], YD + 30),
          invul=invul('Welke noemer heeft de uitkomst?', sleutel('8', U), [
              'Kijk naar de noemers van de opgave. Zijn ze gelijk?',
              'Zijn de noemers gelijk, dan verandert de noemer niet.',
              'De noemer blijft 8.'], [
              gekend('16', noemers_samen(U, '+'), 'Je telde de noemers op. Maar de stukken blijven even groot. Kijk '
                     'naar de noemers van de opgave.'),
              gekend('11', D2, 'Dat is de teller: dat getal hoort boven de breukstreep. Hier vraag ik de noemer, onder '
                     'de streep: de naam van de stukken.')]))
d5 = stap('d5', 'Nu de teller.', [], doelen=[D24], wijs_naar=(XS[4], YD - 30),
          invul=invul('Welke teller heeft de uitkomst?', sleutel('11', D2), [
              'Tel de tellers op.',
              'Reken 5 + 6.',
              '5 + 6 = 11. Dus 5/8 + 6/8 = 11/8.'], [
              gekend('1', T - S, 'Je trok af: 6 − 5 = 1. Maar het is een plus. Reken 5 + 6.'),
              gekend('8', U, '8 is de noemer. De teller telt de stukken: reken 5 + 6.')],
              na_juist='5/8 + 6/8 = 11/8. Elk stuk is één achtste.'))
st_a = Strook('e-s1', 60, 210, 480, 50, U)
st_b = Strook('e-s2', 60, 330, 480, 50, U)
TWEEDE = D2 - U
d6 = stap('d6', '11 achtste: dat zijn 11 gele stukken. Maar een strook heeft maar 8 stukken. Ik kleur een hele strook '
          'geel: 8 stukken. Ik teken een tweede strook.',
          bd.zet(st_a.teken(), st_a.kleur(range(U)), st_b.teken()), 'Meer dan 1 geheel', [D23, D24],
          wijs_naar=(300, 355),
          invul=invul('Hoeveel gele stukken komen er in de tweede strook?', sleutel('3', TWEEDE), [
              'Hoeveel stukken zijn al geel in de eerste strook?',
              'Er moeten 11 stukken geel zijn. 8 zijn al geel. Reken 11 − 8.',
              '11 − 8 = 3.'], [
              gekend('19', D2 + U, 'Je telde 11 + 8. Maar 8 stukken zijn al geel. Hoeveel moeten er nog bij? '
                     'Reken 11 − 8.'),
              gekend('11', D2, 'Er moeten samen 11 stukken geel zijn, maar 8 zijn al geel in de eerste strook. '
                     'Reken 11 − 8.')]),
          klasmoment='Overleg met je buur: hoeveel stukken komen er in de tweede strook? Steek daarna je vinger op.')
d7 = stap('d7', 'Ik kleur 3 stukken in de tweede strook. De eerste strook is helemaal geel: 8 achtste. Dat is 1 geheel. '
          'Dus 11 achtste is 1 geheel en nog 3 achtste.',
          bd.zet(st_b.kleur(range(TWEEDE)), tekst((300, 302), '1 geheel', 32, UITKOMST, 'midden', 'e-geheel'),
                 tekst((300, 422), f'nog {TWEEDE} stukken', 32, UITKOMST, 'midden', 'e-nog')),
          '1 geheel en 3 achtste', [D23, D24], wijs_naar=(300, 235))
assert Fraction(D2, U) == 1 + Fraction(TWEEDE, U)
TEL['sommen'] += 1  # 11/8 = 1 + 3/8
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7])

# ── Zoek de fout: Jonas telt ook de noemers op (2/9 + 5/9) ───────────────────

F1, F2, FN = 2, 5, 9
FJ = reken(F1, F2, FN, '+')
JONAS = (FJ, noemers_samen(FN, '+'))  # 7/18
assert JONAS == (7, 18) and Fraction(*JONAS) != Fraction(FJ, FN)
YF = 220
bf = Bord('f')
f1 = stap('f1', 'Jonas rekende 2/9 + 5/9. Lees zijn som op het bord. Hij kwam 7/18 uit.',
          bf.zet(tekst((24, 62), 'Zo rekende Jonas:', 28, id='f-titel'),
                 som_rij('f', F1, F2, FN, '+', YF), br('f-j', JONAS[0], JONAS[1], XS[4], YF)),
          'Lees de som van Jonas', [D24], wijs_naar=(XS[4], YF))
f2 = stap('f2', 'Jonas maakte één fout.', [], doelen=[D24], keuze=keuze('Welke fout maakte Jonas?', [
    ('Hij telde de tellers fout op.',
     'Nee. 2 + 5 = 7: de teller klopt. Kijk naar de noemer.', False),
    ('Hij telde ook de noemers op.',
     'Juist! Jonas rekende 9 + 9 = 18. Maar de stukken blijven even groot: de noemer blijft 9. Teken een strook in 9 '
     'stukken. 2 stukken en nog 5 stukken zijn 7 van die 9 stukken.', True),
    ('Hij verwisselde de teller en de noemer.',
     'Nee. De teller 7 staat boven de streep, op de juiste plaats. De fout zit onder de streep.', False),
    ('Hij moest de tellers aftrekken.',
     'Nee. Er staat een plus: je telt op. De fout zit bij de noemer.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
TEL['sommen'] += 1  # de fout van Jonas: 9 + 9 = 18
f3 = stap('f3', 'Ik streep de noemer van Jonas door. Welke noemer moet hij schrijven?',
          bf.zet(lijn((XS[4] - 26, YF + 46), (XS[4] + 26, YF + 8), CONTROLE, 3, 'f-weg'),
                 tekst((XS[4] + 66, YF + 38), str(FN), BR, UITKOMST, 'midden', 'f-juist', verborgen_tot='f3')),
          'Verbeter de som', [D24], wijs_naar=(XS[4], YF + 30),
          invul=invul('2/9 + 5/9 = 7/?', sleutel('9', FN), [
              'Kijk naar de noemers van de opgave. Zijn ze gelijk?',
              'Zijn de noemers gelijk, dan verandert de noemer niet.',
              'De noemer blijft 9.'], [
              gekend('18', noemers_samen(FN, '+'), 'Dat is de noemer van Jonas: 9 + 9 = 18. De noemers tel je niet '
                     'op.'),
              gekend('7', FJ, '7 is de teller. Onder de streep komt de noemer.')],
              na_juist='2/9 + 5/9 = 7/9. De stukken blijven even groot.'))
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ───────────────────────────────

ba = Bord('a')
YA = 220

# a1: een gewone som (de teller is niet gelijk aan de noemer: wie ze verwart, valt op)
A1 = reken(3, 1, 5, '+')
assert A1 != 5
a1 = stap('a1', 'Nu reken je helemaal alleen. Kies eerst hoe zeker je bent.',
          ba.zet(som_rij('a1', 3, 1, 5, '+', YA, uit_t=A1, uit_n=5, t_tot='a1')), 'Reken alleen', [D24],
          invul=invul('3/5 + 1/5 = ?/5', sleutel('4', A1), [
              'De noemers zijn gelijk. Wat doe je met de tellers?',
              'Tel de tellers op: 3 + 1.',
              '3 + 1 = 4. Dus 3/5 + 1/5 = 4/5.'], [
              gekend('2', andere_bewerking(3, 1, '+'), 'Je trok af. Maar het is een plus. Tel de tellers op.'),
              gekend('10', noemers_samen(5, '+'), 'Je telde de noemers op. Maar hier zoek je de teller. Tel de '
                     'tellers op.'),
              gekend('5', 5, '5 is de noemer. Hier zoek je de teller: tel de tellers op.')], True,
              '3/5 + 1/5 = 4/5.'))

# a2: de grootste noemer, een aftrekking, de vraag naar de noemer
A2 = reken(13, 6, 20, '-')
a2 = stap('a2', 'Nu zoek je de noemer van de uitkomst. Daarna zie je de hele uitkomst.',
          ba.zet(*ba.leeg(br('a2-a', 13, 20, XS[0], YA)[0]), br('a2-a', 13, 20, XS[0], YA)[1:],
                 teken_op('a2-op', '−', XS[1], YA), br('a2-b', 6, 20, XS[2], YA), teken_op('a2-is', '=', XS[3], YA),
                 br('a2-u', A2, 20, XS[4], YA, UITKOMST, 'a2', 'a2', cijfers=2)),
          'Reken alleen', [D24],
          invul=invul('Welke noemer heeft de uitkomst van 13/20 − 6/20?', sleutel('20', 20), [
              'Zijn de noemers gelijk? Wat gebeurt er dan met de noemer?',
              'De stukken blijven even groot. De noemer verandert niet.',
              'De noemer blijft 20. De teller is 13 − 6 = 7.'], [
              gekend('0', noemers_samen(20, '-'), 'Je trok de noemers af. Maar de stukken blijven even groot. Kijk '
                     'naar de noemers van de opgave.'),
              gekend('40', noemers_samen(20, '+'), 'Je telde de noemers op. Maar de stukken blijven even groot. Kijk '
                     'naar de noemers van de opgave.'),
              gekend('7', A2, 'Dat is de teller, boven de streep. Hier zoek je de noemer, onder de streep.')], True,
              '13/20 − 6/20 = 7/20. De noemer blijft 20.'))

# a3: een ontbrekende teller, samen 1 geheel
A3 = 7 - 4
assert reken(4, A3, 7, '+') == 7 and Fraction(4, 7) + Fraction(A3, 7) == 1
a3 = stap('a3', 'Nu ontbreekt er een teller in de som. Welke teller moet er staan?',
          ba.zet(*ba.leeg(br('a3-a', 4, 7, XS[0], YA)[0]), br('a3-a', 4, 7, XS[0], YA)[1:],
                 teken_op('a3-op', '+', XS[1], YA), br('a3-b', A3, 7, XS[2], YA, teller_tot='a3'),
                 teken_op('a3-is', '=', XS[3], YA), br('a3-u', 7, 7, XS[4], YA, UITKOMST)),
          'Reken alleen', [D24],
          invul=invul('4/7 + ?/7 = 7/7', sleutel('3', A3), [
              'Hoeveel zevenden moet je bij 4 zevende doen om 7 zevende te krijgen?',
              'Reken 7 − 4.',
              '7 − 4 = 3. Dus 4/7 + 3/7 = 7/7.'], [
              gekend('11', 4 + 7, 'Je telde 4 + 7. Maar 7 is de uitkomst. Zoek wat je bij 4 moet doen om 7 te '
                     'krijgen.'),
              gekend('7', 7, '7 is de teller van de uitkomst. Welke teller moet je bij 4 optellen om 7 te krijgen?')],
              True, '7/7 is 1 geheel. Er ontbraken nog 3 stukken.'))

# a4: een taart (een cirkel in 12 stukken), een verhaal, een aftrekking
A4 = reken(11, 5, 12, '-')
YT = 350
a4 = stap('a4', 'De taart was in 12 gelijke stukken gesneden. Er ligt nog 11/12 van de taart: de gele stukken. Sam eet '
          '5/12 van de hele taart op. Welk deel van de taart blijft er over?',
          ba.zet(*ba.leeg(taart('a4-t', (300, 145), 95, 12, 11)[0]), taart('a4-t', (300, 145), 95, 12, 11)[1:],
                 som_rij('a4', 11, 5, 12, '−', YT, uit_t=A4, uit_n=12, t_tot='a4')),
          'Reken alleen', [D23, D24],
          invul=invul('11/12 − 5/12 = ?/12', sleutel('6', A4), [
              'De noemer blijft 12. Wat doe je met de tellers?',
              'Sam eet stukken op. Reken 11 − 5.',
              '11 − 5 = 6. Er blijft 6/12 van de taart over.'], [
              gekend('16', andere_bewerking(11, 5, '-'), 'Je telde op. Sam eet stukken op: er gaan stukken weg. Trek '
                     'de tellers af.'),
              gekend('7', 12 - 5, 'Je begon bij de hele taart. Maar er lag nog maar 11/12. Begin bij 11.')],
              True, '11/12 − 5/12 = 6/12. Er blijft 6/12 van de taart over.'))

REGELS = ['1. Kijk naar de noemers.', 'Zijn ze gelijk? Dan blijft de noemer.', '2. Tel de tellers op of trek ze af.',
          '3. Twijfel je? Teken een strook.', '4. Alle stukken samen zijn 1 geheel.']
t_teken = [tekst((24 if r[0].isdigit() else 56, 70 + 58 * i), r, 28, None, id=f't-{i}') for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
YV = 400
t1 = stap('t1', 'Zo tel je breuken met dezelfde noemer op, en zo trek je ze af. Lees de stappen nog eens. Kan je ze '
          'zeggen zonder te kijken?',
          ba.zet(t_teken, som_rij('t', A, B, N, '+', YV, uit_t=K, uit_n=N)), 'Terugblik', [D23, D24])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Gelijknamige breuken optellen en aftrekken',
          'Ik tel breuken met dezelfde noemer op en ik trek ze af. Ik weet waarom de noemer hetzelfde blijft. '
          'Ik kan het tonen met een strook.', [
              ('breuk', 'Een getal voor een deel van een geheel, zoals 3/8. Je schrijft het met een teller, een '
                        'breukstreep en een noemer.'),
              ('teller', 'Het getal boven de breukstreep. Het telt de stukken. In 3/8 is de teller 3.'),
              ('noemer', 'Het getal onder de breukstreep. Het zegt in hoeveel gelijke stukken het geheel verdeeld is. '
                         'In 3/8 is de noemer 8.'),
              ('breukstreep', 'Het streepje tussen de teller en de noemer.'),
              ('gelijknamige breuken', 'Breuken met dezelfde noemer, zoals 2/8 en 3/8. Hun stukken zijn even groot.'),
              ('achtste', 'Eén stuk van een geheel dat in 8 gelijke stukken verdeeld is. 3 van die stukken is '
                          '3 achtste: 3/8.'),
              ('geheel', 'Het hele ding: de hele reep, de hele strook of de hele taart. 8/8 is 1 geheel.'),
              ('strook', 'Een lange rechthoek die je in gelijke stukken verdeelt. Zo zie je een breuk.'),
          ], instap, [de_reep, kijk, doe, fout, alleen])

# ── Controle van het bord: elke breuk en elke som zoals ze getekend staan ───


def eindstand(stappen):
    """Elke tekst met een id zoals hij getekend werd (de laatste versie telt)."""
    uit = {}
    for s in stappen:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees_breuk(st, vv):
    return int(st[f'{vv}-teller']), int(st[f'{vv}-noemer'])


SOMMEN = [  # (stappen, voorvoegsel van de som, teken, a, b, n, voorvoegsel van de uitkomst)
    ([instap], 'i', '+', 4, 5, 11, 'i-u'), (kijk['stappen'][:5], 'k', '+', A, B, N, 'k-u'),
    (kijk['stappen'], 'm', '−', C, E, M, 'm-u'), (doe['stappen'][:3], 'd', '−', P, Q, R, 'd-u'),
    (doe['stappen'], 'e', '+', S, T, U, 'e-u'), (fout['stappen'], 'f', '+', F1, F2, FN, None),
    (alleen['stappen'][:1], 'a1', '+', 3, 1, 5, 'a1-u'), (alleen['stappen'][:2], 'a2', '−', 13, 6, 20, 'a2-u'),
    (alleen['stappen'][:3], 'a3', '+', 4, A3, 7, 'a3-u'), (alleen['stappen'][:4], 'a4', '−', 11, 5, 12, 'a4-u'),
    (alleen['stappen'], 't', '+', A, B, N, 't-u')]
for stappen, vv, t, a, b, n, uv in SOMMEN:
    st = eindstand(stappen)
    assert lees_breuk(st, f'{vv}-a') == (a, n) and lees_breuk(st, f'{vv}-b') == (b, n), f'bord {vv}: de opgave'
    assert st[f'{vv}-op'] == t and st[f'{vv}-is'] == '=', f'bord {vv}: de tekens'
    if uv:
        ut, un = lees_breuk(st, uv)
        juist = Fraction(a, n) + Fraction(b, n) if t == '+' else Fraction(a, n) - Fraction(b, n)
        assert un == n and Fraction(ut, un) == juist, f'bord {vv}: {a}/{n} {t} {b}/{n} = {ut}/{un} klopt niet'
    TEL['bord'] += 1
st = eindstand(fout['stappen'])
assert lees_breuk(st, 'f-j') == JONAS and int(st['f-juist']) == FN and Fraction(FJ, int(st['f-juist'])) == Fraction(7, 9)
TEL['bord'] += 1


def stukken(stappen, vv, soort):
    """Hoeveel gekleurde (geel) of doorgestreepte (weg) stukken een strook heeft na deze stappen."""
    ids = set()
    for s in stappen:
        for el in s['teken']:
            ids.add(el['id'])
            for v in ([el['vervangt']] if isinstance(el.get('vervangt'), str) else el.get('vervangt', [])):
                ids.discard(v)
    return sum(1 for i in ids if i.startswith(f'{vv}-{soort}') and i[len(vv) + len(soort) + 1:].isdigit())


STROKEN = [  # (stappen, strook, gekleurd, doorgestreept, wat het moet tonen)
    (de_reep['stappen'][:2], 'r', A, 0), (de_reep['stappen'], 'r', A + B, 0),
    (kijk['stappen'][:2], 'k-s', A, 0), (kijk['stappen'][:3], 'k-s', A + B, 0), (kijk['stappen'], 'm-s', C, E),
    (doe['stappen'][:1], 'd-s', P, Q), (doe['stappen'][:6], 'e-s1', U, 0), (doe['stappen'][:6], 'e-s2', 0, 0),
    (doe['stappen'], 'e-s2', TWEEDE, 0), (alleen['stappen'][:4], 'a4-t', 11, 0)]
for stappen, vv, geel, weg in STROKEN:
    assert (stukken(stappen, vv, 'geel'), stukken(stappen, vv, 'weg')) == (geel, weg), f'strook {vv}'
    TEL['stroken'] += 1
assert C - E == L and P - Q == D1 and U + TWEEDE == D2  # wat overblijft of erbij komt, is de teller van de uitkomst
# De reep: de haken boven tellen 2 en 3, de haak eronder 5 (de teller), de reep heeft 8 stukken (de noemer).
st = eindstand(de_reep['stappen'])
assert (st['r-haak1-getal'], st['r-haak2-getal'], st['r-haak3-getal']) == (str(A), str(B), str(K)) and reep.n == N
assert st['r-deel'] == f'{K} van de {N} stukken'

n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["sommen"]} sommen met breuken, {TEL["sleutels"]} antwoordsleutels, {TEL["fouten"]} gekende '
      f'fouten, {TEL["bord"]} sommen op het bord en {TEL["stroken"]} stroken; {n} bordelementen in de veilige zone. '
      f'Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
