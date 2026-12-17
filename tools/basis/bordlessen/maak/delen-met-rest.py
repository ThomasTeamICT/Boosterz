"""Generator van de bordles "Delen met rest" (3de en 4de leerjaar, ODS_3406: 2.2.3, 2.2.12).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/delen-met-rest.py
Schrijft public/basis/bordlessen/delen-met-rest.json. Verantwoording: tools/basis/bordlessen/delen-met-rest.md.

Notatie: "23 : 4 = 5 rest 3" op één regel, elk deel een eigen tekstelement (zo kunnen het quotiënt en de rest elk apart
verborgen blijven tot de leerling ze vond). Het quotiënt en de rest zijn groen (de uitkomst). Controle in roze:
"5 × 4 + 3 = 23".

Eigen bouwstenen die niet in bord.py staan (bord.py blijft ongewijzigd): `bolletje` (een knikker of koekje),
`boog` (een sprong op de getallenlijn, als open veelhoek), `getallenlijn` (as, streepjes en getallen) en `deling`
(de deling op één regel).
"""

import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, GETAL, KIJK, KOP, UITKOMST,
    Bord, cirkel, controleer_veilig, fase, invul, keuze, les, lijn, rechthoek, schrijf, stap, tekst, veelhoek, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'delen-met-rest.json'
TEL = {'sommen': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0}
D3, D12 = '2.2.3', '2.2.12'

# ── Rekenen ─────────────────────────────────────────────────────────────────


def deel(a, b):
    """Een deling met rest binnen de tafels: deeltal tot 100, deler 2 tot 10, quotiënt tot 10. Geeft (q, r)."""
    assert 2 <= b <= 10 and 0 < a <= 100, f'{a} : {b} valt buiten de les'
    q, r = divmod(a, b)
    assert 1 <= q <= 10, f'{a} : {b}: het quotiënt {q} ligt buiten de tafels'
    assert 0 <= r < b and q * b + r == a, f'{a} : {b} = {q} rest {r} klopt niet'
    TEL['sommen'] += 1
    return q, r


def te_weinig(a, b):
    """De fout: één groepje (sprong) te weinig. Dan is de rest even groot als de deler of groter."""
    q = a // b - 1
    r = a - q * b
    assert r >= b
    return q, r


def erboven(a, b):
    """De fout: het tafelproduct erboven nemen (één sprong te veel); de 'rest' is dan wat er te veel is."""
    q = a // b + 1
    return q, q * b - a


def verwisseld(a, b):
    """De fout: quotiënt en rest verwisselen. Geeft (wat er op de plaats van q komt, wat er op de plaats van r komt)."""
    q, r = divmod(a, b)
    return r, q


def tafelgetal(a, b):
    """De fout: het getal van de tafel (q × b) opschrijven in plaats van het aantal sprongen."""
    return a // b * b


def sleutel(antwoord, berekend):
    assert str(antwoord) == str(berekend), f'sleutel {antwoord} klopt niet: het moet {berekend} zijn'
    TEL['sleutels'] += 1
    return str(antwoord)


def gekend(antwoord, berekend, uitleg):
    assert str(antwoord) == str(berekend), f'gekende fout {antwoord}: de fout uit de uitleg geeft {berekend}'
    TEL['fouten'] += 1
    return (str(antwoord), uitleg)


def verschillend(fouten, juist):
    """De gekende fouten van één stap zijn allemaal verschillend en geen enkele is het juiste antwoord."""
    w = [f for f, _ in fouten]
    assert len(set(w)) == len(w) and str(juist) not in w, f'gekende fouten {w} (juist {juist})'
    return fouten


# ── Eigen bouwstenen voor het bord ──────────────────────────────────────────

R_BOL = 8


def bolletje(x, y, id, kleur=None):
    """Een knikker of koekje: een kleine cirkel."""
    return cirkel((x, y), R_BOL, kleur, 3, id)


def boog(van, naar, y, hoogte, kleur=KOP, id=None):
    """Een sprong op de getallenlijn: een boog van x `van` naar x `naar` boven de as op hoogte y."""
    pts = []
    for i in range(9):
        t = i / 8
        pts.append((round(van + (naar - van) * t, 1), round(y - hoogte * 4 * t * (1 - t), 1)))
    return veelhoek(pts, kleur=kleur, gesloten=False, dikte=3, id=id)


class Lijn:
    """Een getallenlijn: x = x0 + waarde × schaal, de as op hoogte y."""

    def __init__(self, vv, x0, schaal, y, tot):
        self.vv, self.x0, self.s, self.y, self.tot = vv, x0, schaal, y, tot

    def x(self, v):
        return self.x0 + v * self.s

    def as_(self):
        return lijn((self.x0 - 10, self.y), (self.x(self.tot) + 10, self.y), id=f'{self.vv}-as')

    def streep(self, v, kleur=None, lang=False, onder=36):
        d = 14 if lang else 8
        if onder > 36:  # het getal staat lager (zo krijgt het ruimte naast een buur); het streepje loopt mee naar beneden
            d2 = onder - 26
            return [lijn((self.x(v), self.y - d), (self.x(v), self.y + d2), kleur, 3, f'{self.vv}-st{v}'),
                    tekst((self.x(v), self.y + onder), str(v), 26, kleur, 'midden', f'{self.vv}-get{v}')]
        return [lijn((self.x(v), self.y - d), (self.x(v), self.y + d), kleur, 3, f'{self.vv}-st{v}'),
                tekst((self.x(v), self.y + onder), str(v), 26, kleur, 'midden', f'{self.vv}-get{v}')]

    def sprongen(self, b, n, nummers=False):
        uit = []
        for i in range(n):
            uit.append(boog(self.x(i * b), self.x((i + 1) * b), self.y - 4, 26, KOP, f'{self.vv}-sp{i + 1}'))
            if nummers:
                uit.append(tekst(((self.x(i * b) + self.x((i + 1) * b)) / 2, self.y - 40), str(i + 1), 24, KOP,
                                 'midden', f'{self.vv}-nr{i + 1}'))
        return uit


# De deling op één regel: elk deel een eigen element, midden uitgelijnd op een vaste plek.
DX = {'a': 0, 'deel': 55, 'b': 100, 'is': 150, 'q': 205, 'restw': 275, 'r': 345}


def deling(vv, a, b, q, r, y, q_tot=None, r_tot=None, x0=120):
    """23 : 4 = 5 rest 3 met id's vv-a, vv-deel, vv-b, vv-is, vv-q, vv-restw, vv-r; q en r groen, eventueel verborgen."""
    t = lambda k, s, kleur=None, tot=None: tekst((x0 + DX[k], y), str(s), GETAL, kleur, 'midden', f'{vv}-{k}',
                                                 verborgen_tot=tot)
    return [t('a', a), t('deel', ':'), t('b', b), t('is', '='), t('q', q, UITKOMST, q_tot), t('restw', 'rest'),
            t('r', r, UITKOMST, r_tot)]


# ── Instap: 44 : 6 = 7 rest 2 (alleen de rest) ──────────────────────────────

IA, IB = 44, 6
IQ, IR = deel(IA, IB)
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(deling('i', IA, IB, IQ, IR, 220, 'instap', 'instap')), doelen=[D12],
              invul=invul(f'Wat is de rest bij {IA} : {IB}?', sleutel(2, IR), []))

# ── Kijk mee: knikkers (23 : 4, twee verhalen) ──────────────────────────────

A, B = 23, 4
Q, R = deel(A, B)
assert (Q, R) == (5, 3) and R == B - 1
bk = Bord('k')

PILE = [(70 + 26 * (i % 8), 105 + 26 * (i // 8)) for i in range(A)]
BAK_L = [40, 175, 310, 445]
k1 = stap('k1', 'We gaan delen. Ik heb 23 knikkers. Ik verdeel ze eerlijk over 4 kinderen. Eerlijk wil zeggen: elk kind '
          'krijgt even veel. Hoeveel knikkers krijgt elk kind?', bk.zet(
              tekst((24, 62), '23 knikkers, 4 kinderen', id='k-titel'),
              [bolletje(x, y, f'k-p{i}') for i, (x, y) in enumerate(PILE)],
              [rechthoek(L, 225, L + 115, 265, kleur=KOP, id=f'k-bak{j}') for j, L in enumerate(BAK_L)],
              [tekst((L + 57, 300), f'kind {j + 1}', 26, KOP, 'midden', f'k-kind{j}') for j, L in enumerate(BAK_L)]),
          'Eerlijk verdelen', [D3])
assert len(PILE) == A and len(BAK_L) == B

# Rondje per rondje: de eerste 20 knikkers van de hoop gaan in de bakjes, 5 per kind.
in_bak = [bolletje(L + 15 + 21 * r, 245, f'k-b{j}-{r}') for r in range(Q) for j, L in enumerate(BAK_L)]
in_bak[0]['vervangt'] = [f'k-p{i}' for i in range(Q * B)]
over = PILE[Q * B:]
assert len(in_bak) == Q * B == 20 and len(over) == R
k2 = stap('k2', 'Ik deel rondjes uit. Elk kind krijgt 1 knikker, dan nog 1, en nog 1. Na 5 rondjes heeft elk kind 5 '
          'knikkers. Dat zijn er samen 5 × 4 = 20. Er liggen nog 3 knikkers. Voor nog een rondje heb ik er 4 nodig: '
          '3 is te weinig. Elk kind krijgt dus 5 knikkers, en er blijven 3 over.', bk.zet(
              in_bak,
              rechthoek(over[0][0] - 14, over[0][1] - 14, over[-1][0] + 14, over[-1][1] + 14, kleur=KIJK, id='k-over'),
              tekst((over[-1][0] + 30, over[0][1] + 10), '3 over', 30, UITKOMST, id='k-overt'),
              tekst((24, 370), 'Elk kind krijgt 5.', 30, UITKOMST, id='k-elk')),
          'Rondje per rondje', [D3, D12], wijs_naar=(over[1][0], over[1][1]))
TEL['sommen'] += 1  # 5 × 4 = 20

# Zakjes van 4: 5 groepjes van 4 in een blauw kader, 3 los in een geel kader.
ZAK_L = [40 + 90 * g for g in range(Q)]
zak = []
for g, L in enumerate(ZAK_L):
    zak.append(rechthoek(L, 92, L + 62, 156, kleur=KOP, id=f'z-zak{g}'))
    zak += [bolletje(L + 17 + 28 * (i % 2), 110 + 28 * (i // 2), f'z-{g}-{i}') for i in range(B)]
los = [bolletje(490 + 26 * i, 124, f'z-los{i}') for i in range(R)]
assert len([e for e in zak if e['soort'] == 'cirkel']) + len(los) == A
k3_teken = [tekst((24, 62), '23 knikkers, zakjes van 4', id='z-titel'), *zak, *los,
            rechthoek(476, 108, 556, 140, kleur=KIJK, id='z-over'),
            tekst((ZAK_L[0] + (ZAK_L[-1] + 62 - ZAK_L[0]) / 2, 200), '5 zakjes', 30, UITKOMST, 'midden', 'z-zakt'),
            tekst((516, 200), '3 over', 30, UITKOMST, 'midden', 'z-overt')]
bk.leeg(k3_teken[0])
k3 = stap('k3', 'Nu een ander verhaal, met dezelfde getallen. Weer 23 knikkers. Nu stop ik telkens 4 knikkers in een '
          'zakje. Hoeveel zakjes kan ik vullen? Ik tel: 1, 2, 3, 4, 5 zakjes. Dat zijn 20 knikkers. Er blijven 3 over. '
          'Voor nog een zakje heb ik er 4 nodig: te weinig.', bk.zet(k3_teken), 'Zakjes van 4', [D3, D12])

k4 = stap('k4', 'Twee verhalen, maar dezelfde deling: 23 : 4. Bij het verdelen is 5 wat elk kind krijgt. Bij de zakjes '
          'is 5 het aantal zakjes. De 3 is in allebei hetzelfde: de knikkers die overblijven. Dat heet de rest. Ik '
          'schrijf: 23 : 4 = 5 rest 3. Of je nu eerlijk verdeelt of groepjes maakt: het is dezelfde deling.', bk.zet(
              tekst((24, 262), 'Verdelen: elk kind 5, 3 over', 30, id='z-verd'),
              tekst((24, 312), 'Zakjes van 4: 5 zakjes, 3 over', 30, id='z-verh'),
              deling('z', A, B, Q, R, 420)),
          'Eén deling', [D3, D12])
k5 = stap('k5', 'Even nadenken voor we verder gaan.', [], doelen=[D3, D12], keuze=keuze(
    'Wat is de 3 in het verhaal van de zakjes?', [
        ('3 volle zakjes.', 'Nee. Er zijn 5 volle zakjes. De 3 knikkers zitten in geen enkel zakje.', False),
        ('3 knikkers zonder zakje.',
         'Juist. Dat is de rest. Voor een vol zakje heb je 4 knikkers nodig, en er zijn er maar 3.', True),
        ('3 knikkers in elk zakje.', 'Nee. In elk zakje zitten 4 knikkers. Zo groot is elk zakje.', False),
    ]), klasmoment='Overleg met je buur: wat is de 3? Steek daarna je vinger op.')
knikkers = fase('knikkers', 'kijk', 'Kijk mee: knikkers', [k1, k2, k3, k4, k5])

# ── Kijk mee: met de tafel (dezelfde deling) ────────────────────────────────

bt = Bord('t')
gl = Lijn('t', 50, 20, 210, 24)
n1 = stap('n1', 'Knikkers tekenen duurt lang. Het kan sneller met de tafel van 4. Op de getallenlijn spring ik van 0, '
          'telkens 4 verder: 4, 8, 12, 16, 20. Elke sprong is een zakje van 4.', bt.zet(
              tekst((24, 70), '23 : 4 met de tafel van 4', id='t-titel'), gl.as_(),
              [e for v in range(0, Q * B + 1, B) for e in gl.streep(v)], gl.streep(A, KIJK, True),
              gl.sprongen(B, Q, nummers=True)),
          'Spring met de tafel', [D12])
assert [v for v in range(0, Q * B + 1, B)][1:] == [4, 8, 12, 16, 20] and (Q + 1) * B > A >= Q * B
n2 = stap('n2', 'Nog een sprong is 24. Maar 24 is meer dan 23: dat is te veel. Ik sprong dus 5 keer. Van 20 tot 23 is '
          'nog 3: 23 − 20 = 3. Dat stukje is de rest.', bt.zet(
              boog(gl.x(Q * B), gl.x((Q + 1) * B), gl.y - 4, 26, CONTROLE, 't-teveel'),
              tekst((gl.x(Q * B + B / 2), 140), '24 is te veel', 26, CONTROLE, 'midden', 't-teveelt'),
              lijn((gl.x(Q * B), gl.y), (gl.x(A), gl.y), UITKOMST, 7, 't-rest'),
              tekst((gl.x((Q * B + A) / 2), 284), 'rest 3', 30, UITKOMST, 'midden', 't-restt')),
          'Te veel', [D12], wijs_naar=(gl.x(21.5), gl.y))
TEL['sommen'] += 1  # 23 − 20 = 3
NAMEN = {'a': 'deeltal', 'b': 'deler', 'q': 'quotiënt', 'r': 'rest'}
n3 = stap('n3', 'Nu schrijf ik het op: 23 : 4 = 5 rest 3. 23 is het deeltal: zoveel heb je. 4 is de deler. 5 is het '
          'quotiënt: zo vaak past 4 in 23. 3 is de rest: wat overblijft. Blijft er niets over? Dan is de rest 0 en gaat de '
          'deling op.', bt.zet(
              deling('t', A, B, Q, R, 370),
              [tekst((120 + DX[k], 412), w, 24, KOP, 'midden', f't-naam-{k}') for k, w in NAMEN.items()]),
          'Schrijf de deling', [D3, D12])
assert Q * B + R == A
n4 = stap('n4', 'Ik controleer. 5 zakjes van 4 is 5 × 4 = 20. Ik tel de rest erbij: 20 + 3 = 23. Dat is het deeltal: '
          'het klopt. Korter: 5 × 4 + 3 = 23.',
          bt.zet(tekst((24, 468), f'Controle: {Q} × {B} + {R} = {A}', 30, CONTROLE, id='t-contr')),
          'Controleer', [D12])
TEL['sommen'] += 1  # 5 × 4 + 3 = 23
n5 = stap('n5', 'Kijk naar de rest en de deler. De rest 3 is kleiner dan de deler 4. Dat moet altijd zo zijn. Stel dat ik '
          'maar 4 zakjes maak: 4 × 4 = 16. Dan blijven er 23 − 16 = 7 knikkers over. Met 7 knikkers vul ik nog een '
          'zakje van 4. Is de rest even groot als de deler of groter? Dan kan er nog een groepje bij.', bt.zet(
              cirkel((120 + DX['b'], 355), 25, KIJK, 3, 't-kring-b'), cirkel((120 + DX['r'], 355), 25, KIJK, 3, 't-kring-r'),
              tekst((570, 70), '3 is kleiner dan 4', 30, KIJK, 'rechts', 't-regel'),
              tekst((570, 106), '4 zakjes: 23 − 16 = 7 over', 26, CONTROLE, 'rechts', 't-vier')),
          'De rest is kleiner', [D12])
assert te_weinig(A, B) == (4, 7) and 4 * 4 == 16 and A - 16 == 7
TEL['sommen'] += 2  # 4 × 4 = 16 en 23 − 16 = 7
n6 = stap('n6', 'Kijk nog eens naar de rest en de deler op het bord.', [], doelen=[D12], waarom=waarom(
    'Waarom kan de rest bij delen door 4 nooit 4 of meer zijn?',
    'Met 4 knikkers of meer kan je nog een zakje van 4 vullen. Of je kan elk kind nog 1 knikker geven. Dan wordt '
    'het quotiënt 1 groter. Daarom is de rest altijd kleiner dan de deler.'),
    klasmoment='Overleg met je buur: waarom? Steek daarna je vinger op.')
tafel = fase('tafel', 'kijk', 'Kijk mee: met de tafel', [n1, n2, n3, n4, n5, n6])

# ── Doe mee ─────────────────────────────────────────────────────────────────

bd = Bord('d')
DA, DB = 17, 3
DQ, DR = deel(DA, DB)
assert (DQ, DR) == (5, 2)
DOOS_L = [30 + 86 * g for g in range(DQ)]
doos = []
for g, L in enumerate(DOOS_L):
    doos.append(rechthoek(L, 100, L + 72, 132, kleur=KOP, id=f'd-doos{g}'))
    doos += [bolletje(L + 14 + 22 * i, 116, f'd-{g}-{i}') for i in range(DB)]
d_los = [bolletje(480 + 24 * i, 116, f'd-los{i}') for i in range(DR)]
assert len([e for e in doos if e['soort'] == 'cirkel']) + len(d_los) == DA
d1 = stap('d1', 'Een nieuw verhaal: 17 koekjes. In elk doosje gaan 3 koekjes. Hoeveel doosjes kan je vullen? Ik teken de '
          'koekjes en vul de doosjes: telkens 3. De deling is 17 : 3.', bd.zet(
              tekst((24, 62), '17 koekjes, 3 in elk doosje', id='d-titel'), doos, d_los,
              deling('d', DA, DB, DQ, DR, 250, 'd2', 'd3')),
          'Vul de doosjes', [D3])
d2 = stap('d2', 'Nu jij. Tel de volle doosjes.', [], 'Het quotiënt', [D3, D12], invul=invul(
    'Hoeveel volle doosjes zijn er?', sleutel(5, DQ), [
        'Elk blauw kader is een doosje. Hoeveel kaders zie je?',
        'Tel de kaders één voor één. Tel de losse koekjes niet mee.',
        'Er zijn 5 volle doosjes. 5 × 3 = 15 koekjes.'], verschillend([
        gekend(6, erboven(DA, DB)[0], 'Voor nog een doosje heb je 3 koekjes nodig. Zoveel losse koekjes zijn er niet. '
               'Tel alleen de volle doosjes.'),
        gekend(4, te_weinig(DA, DB)[0], 'Je telde te weinig doosjes. Tel elk blauw kader, van links naar rechts.'),
        gekend(15, tafelgetal(DA, DB), 'Je telde de koekjes in de doosjes. Hier tel je de doosjes zelf: de blauwe '
               'kaders.')], 5),
    na_juist='Het quotiënt is 5.'),
    klasmoment='Schrijf op je wisbordje hoeveel volle doosjes er zijn. Steek je wisbordje omhoog.')
d3 = stap('d3', 'En de koekjes die overblijven?', [], 'De rest', [D12], invul=invul(
    'Hoeveel koekjes blijven over?', sleutel(2, DR), [
        'Kijk naar de koekjes buiten de doosjes.',
        'Tel de koekjes die in geen enkel doosje zitten.',
        '17 − 15 = 2. De rest is 2.'], verschillend([
        gekend(5, verwisseld(DA, DB)[1], '5 is het aantal volle doosjes: het quotiënt. Hier vraag ik hoeveel koekjes '
               'overblijven, buiten de doosjes.'),
        gekend(1, erboven(DA, DB)[1], 'Je rekende met 6 doosjes. Maar een 6de doosje kan je niet vullen. Tel de '
               'koekjes buiten de doosjes.'),
        gekend(0, 0, 'Er blijven wel koekjes over. Kijk naar de koekjes buiten de doosjes.')], 2),
    na_juist='17 : 3 = 5 rest 2.'))
assert te_weinig(DA, DB)[1] == DQ  # "één doosje te weinig" geeft hier ook 5: de uitleg noemt het quotiënt, de waarschijnlijke oorzaak
d4 = stap('d4', 'Controleer nu zelf. Tel de koekjes in de doosjes en de rest samen. Krijg je 17, dan klopt het.',
          bd.zet(tekst((24, 360), f'Controle: {DQ} × {DB} + {DR} = {DA}', 30, CONTROLE, id='d-contr',
                       verborgen_tot='d4', plaatshouder=f'Controle: {DQ} × {DB} + {DR} = ?')),
          'Controleer', [D12], invul=invul(f'{DQ} × {DB} + {DR} =', sleutel(17, DQ * DB + DR), [
              'Hoeveel is 5 × 3?',
              'Reken eerst 5 × 3. Tel daarna de rest 2 erbij.',
              '5 × 3 = 15. 15 + 2 = 17. Dat is het deeltal: het klopt.'], verschillend([
              gekend(15, DQ * DB, 'Dat is 5 × 3. Tel de rest 2 er nog bij.'),
              gekend(10, DQ + DB + DR, 'Je telde 5, 3 en 2 op. Reken eerst 5 × 3, en tel dan 2 erbij.')], 17),
              na_juist='17 is het deeltal. De deling klopt.'))
TEL['sommen'] += 1  # 5 × 3 + 2 = 17

# Een opgaande deling: er komt 1 koekje bij (18 : 3 = 6 rest 0); de losse koekjes vullen samen nog een doosje.
GA = DA + 1
GQ, GR = deel(GA, DB)
assert (GQ, GR) == (6, 0) and DR + 1 == DB
L6 = 466
d5 = stap('d5', 'Ik leg er nog 1 koekje bij: nu zijn er 18. De losse koekjes vullen samen nog een doosje. Ik schrijf de '
          'nieuwe deling. Hoeveel koekjes blijven er nu over?', bd.zet(
              tekst((24, 62), '18 koekjes, 3 in elk doosje', id='g-titel', vervangt=['d-titel']),
              bolletje(d_los[-1]['midden'][0] + 24, 116, 'g-erbij', KIJK),
              rechthoek(L6, 100, L6 + 76, 132, kleur=KOP, id='g-doos'),
              deling('g', GA, DB, GQ, GR, 440, None, 'd5')),
          'Gaat het op?', [D3, D12], invul=invul(f'Hoeveel koekjes blijven over bij {GA} : {DB}?', sleutel(0, GR), [
              'Liggen er nog koekjes buiten de doosjes?',
              'Tel de koekjes die in geen enkel doosje zitten. Typ dat aantal als een getal.',
              'Er blijft niets over: de rest is 0. De deling gaat op.'], verschillend([
              gekend('geen', 'geen', 'Juist gedacht: er blijft niets over. Typ dat als een getal.'),
              gekend('niets', 'niets', 'Juist gedacht: er blijft niets over. Typ dat als een getal.'),
              gekend(2, DR, 'Dat was de rest van 17 : 3. Nu kwam er 1 koekje bij. Kijk opnieuw naar de doosjes.'),
              gekend(3, DB, '3 koekjes vullen samen het laatste doosje. Liggen er nog koekjes buiten de doosjes?'),
              gekend(6, GQ, '6 is het aantal volle doosjes: het quotiënt. Hier vraag ik wat overblijft.')], 0),
              na_juist='18 : 3 = 6 rest 0. De deling gaat op: er is geen rest. Je mag ook 18 : 3 = 6 schrijven.'))
assert d_los[-1]['midden'][0] + 24 + R_BOL < L6 + 76 and L6 < d_los[0]['midden'][0] - R_BOL  # de drie in het nieuwe kader

EA, EB = 45, 7
EQ, ER = deel(EA, EB)
assert (EQ, ER) == (6, 3)
el = Lijn('e', 50, 10, 200, 49)
e_teken = [tekst((24, 62), '45 stickers, eerlijk over 7 kinderen', id='e-titel'), el.as_(), *el.streep(0),
           *el.streep(EA, KIJK, True, onder=64), *deling('e', EA, EB, EQ, ER, 380, 'd7', 'd8')]
bd.leeg(e_teken[0])
d6 = stap('d6', 'Een nieuw verhaal: 45 stickers. Ik verdeel ze eerlijk over 7 kinderen. Dat is 45 : 7. Ik deel rondjes '
          'uit: elk kind krijgt telkens 1 sticker. Eén rondje is dus 7 stickers: één sprong van 7. Ik spring met de '
          'tafel van 7: 7, 14, 21, 28, 35 ... Ga jij verder.', bd.zet(e_teken), 'Spring met de tafel', [D3, D12],
          invul=invul('Welk getal van de tafel van 7 ligt net onder 45?', sleutel(42, tafelgetal(EA, EB)), [
              'Zeg de tafel van 7 verder: wat komt na 35?',
              'Tel telkens 7 erbij. Stop bij het laatste getal dat niet meer is dan 45.',
              '35 + 7 = 42. 42 ligt net onder 45. Nog een sprong is 49: te veel.'], verschillend([
              gekend(49, erboven(EA, EB)[0] * EB, '49 is meer dan 45: dat is te veel. Neem het getal van de tafel net '
                     'ervoor.'),
              gekend(35, te_weinig(EA, EB)[0] * EB, '35 ligt onder 45. Maar je kan nog een sprong van 7 maken zonder '
                     'voorbij 45 te gaan. Probeer verder.')], 42)),
          klasmoment='Schrijf het getal op je wisbordje. Steek je wisbordje omhoog.')
d7 = stap('d7', 'Ik teken de sprongen tot 42. Tel de sprongen: dat zijn de rondjes.', bd.zet(
              [e for v in range(EB, EQ * EB + 1, EB) for e in el.streep(v)], el.sprongen(EB, EQ),
              boog(el.x(EQ * EB), el.x((EQ + 1) * EB), el.y - 4, 26, CONTROLE, 'e-teveel'),
              lijn((el.x(49), el.y - 8), (el.x(49), el.y + 8), CONTROLE, 3, 'e-st49'),
              tekst((el.x(49), 140), '49 is te veel', 26, CONTROLE, 'rechts', 'e-teveelt')),
          'Het quotiënt', [D3, D12], invul=invul('Hoeveel stickers krijgt elk kind?', sleutel(6, EQ), [
              'Tel de blauwe bogen van 0 tot 42.',
              'Elke blauwe boog is één rondje. Tel de rondjes.',
              '6 × 7 = 42. Elk kind krijgt 6 stickers.'], verschillend([
              gekend(5, te_weinig(EA, EB)[0], 'Je telde een boog te weinig. Tel alle blauwe bogen, van 0 tot 42.'),
              gekend(7, erboven(EA, EB)[0], 'Je telde de roze boog mee. Die sprong is te veel: tel alleen de blauwe '
                     'bogen.'),
              gekend(42, tafelgetal(EA, EB), '42 is het getal waar je sprongen eindigen. Hoeveel sprongen (rondjes) '
                     'zijn dat?'),
              gekend(45, EA, '45 is het aantal stickers. Hoeveel krijgt elk kind? Tel de rondjes.')], 6)))
assert EQ * EB == 42 and (EQ + 1) * EB == 49 > EA
d8 = stap('d8', 'Nu de rest.', [], 'De rest', [D12], invul=invul('Hoeveel stickers blijven over?', sleutel(3, ER), [
    'Waar eindigen je sprongen? Hoe ver is het nog tot 45?',
    'Reken 45 − 42.',
    '45 − 42 = 3. De rest is 3.'], verschillend([
    gekend(10, te_weinig(EA, EB)[1], 'Je nam 1 sprong te weinig: 45 − 35 = 10. Met 10 stickers kan je nog een rondje '
           'doen. De rest is altijd kleiner dan 7.'),
    gekend(4, erboven(EA, EB)[1], 'Je rekende 49 − 45 = 4. Maar 49 is te veel. Reken van 42 tot 45.'),
    gekend(6, verwisseld(EA, EB)[1], '6 is wat elk kind krijgt: het quotiënt. Hoeveel stickers blijven over?'),
    gekend(0, 0, 'Er blijven wel stickers over: 45 is geen getal van de tafel van 7.')], 3),
    na_juist='Controle: 6 × 7 + 3 = 45.'))
TEL['sommen'] += 1  # 6 × 7 + 3 = 45
d9 = stap('d9', 'Ik kleur het stukje van 42 tot 45 groen: dat is de rest.', bd.zet(
    lijn((el.x(42), el.y), (el.x(45), el.y), UITKOMST, 7, 'e-rest'),
    tekst((el.x(43.5), 318), 'rest 3', 30, UITKOMST, 'midden', 'e-restt')), 'Wat is de rest?', [D3, D12],
    keuze=keuze('Wat betekent de rest 3 in dit verhaal?', [
        ('Er blijven 3 stickers over.',
         'Juist. Voor nog een rondje heb je 7 stickers nodig. Er zijn er maar 3.', True),
        ('Elk kind krijgt 3 stickers.', 'Nee. Elk kind krijgt 6 stickers. Dat is het quotiënt.', False),
        ('3 kinderen krijgen geen sticker.', 'Nee. Alle 7 kinderen krijgen 6 stickers. Er blijven 3 stickers over.',
         False),
    ]), klasmoment='Steek je duim op als je het weet. Zeg het daarna zacht aan je buur.')
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7, d8, d9])

# ── Zoek de fout: Lotte rekent 38 : 5 en stopt een sprong te vroeg ──────────

FA, FB = 38, 5
FQ, FR = deel(FA, FB)
LQ, LR = te_weinig(FA, FB)
assert (FQ, FR) == (7, 3) and (LQ, LR) == (6, 8) and LR >= FB
LOTTE = f'{FA} : {FB} = {LQ} rest {LR}'  # bewust fout: staat in delen-met-rest.bewust-fout.json
bf = Bord('f')
f1 = stap('f1', 'Lotte rekende 38 : 5. Ze sprong met de tafel van 5 tot 30. Kijk wat ze opschreef.', bf.zet(
    tekst((24, 62), 'Zo rekende Lotte:', 30, id='f-titel'),
    tekst((24, 130), ', '.join(str(FB * i) for i in range(1, LQ + 1)), 40, id='f-sprong'),
    tekst((24, 210), LOTTE, GETAL, id='f-lotte')), doelen=[D12], keuze=keuze('Welke fout maakte Lotte?', [
        ('Ze vergat de rest.', 'Nee. Ze schreef een rest op: 8.', False),
        ('Ze sprong voorbij 38.', 'Nee. Ze stopte bij 30. Dat is minder dan 38.', False),
        ('Haar rest is groter dan de deler.',
         'Juist! 8 is meer dan 5. Met 8 kan je nog een groepje van 5 maken. Lotte stopte te vroeg: nog een sprong is '
         '35, en dat is niet meer dan 38.', True),
        ('Ze verwisselde het quotiënt en de rest.',
         'Nee. De 6 is het aantal sprongen van Lotte. Dat staat op de goede plaats. Maar ze sprong te weinig.', False),
    ]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
assert ', '.join(str(FB * i) for i in range(1, LQ + 1)) == '5, 10, 15, 20, 25, 30'
f2 = stap('f2', 'Ik streep het werk van Lotte door. Verbeter het nu zelf.', bf.zet(
    lijn((20, 190), (345, 190), CONTROLE, 3, 'f-weg'), deling('f', FA, FB, FQ, FR, 330, 'f2', 'f3')),
    'Het quotiënt', [D12], invul=invul(f'Hoeveel keer past 5 in 38?', sleutel(7, FQ), [
        'Spring verder met de tafel van 5: wat komt na 30?',
        'Spring zo ver als je kan zonder voorbij 38 te gaan. Tel dan alle sprongen.',
        'Van 0 tot 35 zijn het 7 sprongen: 7 × 5 = 35.'], verschillend([
        gekend(6, LQ, 'Dat deed Lotte: ze stopte te vroeg. Kan je na 30 nog een sprong van 5 maken zonder voorbij 38 '
               'te gaan?'),
        gekend(8, erboven(FA, FB)[0], '8 × 5 = 40. Dat is meer dan 38: te veel.'),
        gekend(38, FA, '38 is het deeltal. Hier zoek je hoeveel keer 5 erin past: tel de sprongen.')], 7)))
f3 = stap('f3', 'Nu de juiste rest.', [], 'De rest', [D12], invul=invul('Wat is de juiste rest?', sleutel(3, FR), [
    'Je sprong tot 35. Hoeveel is het nog tot 38?',
    'Reken 38 − 35.',
    '38 − 35 = 3. 3 is kleiner dan 5: dat klopt.'], verschillend([
    gekend(8, LR, 'Dat is de rest van Lotte: 38 − 30 = 8. Maar je kan verder springen, tot 35.'),
    gekend(2, erboven(FA, FB)[1], 'Je rekende 40 − 38 = 2. Maar 40 is te veel. Reken 38 − 35.'),
    gekend(7, verwisseld(FA, FB)[1], '7 is het quotiënt. De rest is wat overblijft na 35.'),
    gekend(0, 0, 'Er blijft wel iets over: 38 is geen getal van de tafel van 5.')], 3),
    na_juist='38 : 5 = 7 rest 3. Controle: 7 × 5 + 3 = 38.'))
TEL['sommen'] += 1  # 7 × 5 + 3 = 38
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier delingen die echt verschillen, telkens quotiënt en rest ────

ba = Bord('a')
ALLEEN = []


def alleen_deling(nr, a, b, uitleg_q, hints_q, fouten_q, hints_r, fouten_r, na_q=None, na_r=None, doelen=(D12,),
                  uitleg_r='Nu de rest.'):
    """Twee stappen: eerst het quotiënt (a<2nr−1>), dan de rest (a<2nr>). Het bord begint leeg."""
    q, r = deel(a, b)
    sq, sr = f'a{2 * nr - 1}', f'a{2 * nr}'
    teken = deling(f'a{nr}', a, b, q, r, 220, sq, sr)
    if nr > 1:
        ba.leeg(teken[0])
    s1 = stap(sq, uitleg_q, ba.zet(teken), 'Het quotiënt', list(doelen), invul=invul(
        f'Quotiënt van {a} : {b}', sleutel(q, a // b), hints_q, verschillend(fouten_q, q), True, na_q))
    s2 = stap(sr, uitleg_r, [], 'De rest', list(doelen), invul=invul(
        f'Rest van {a} : {b}', sleutel(r, a - a // b * b), hints_r, verschillend(fouten_r, r), False, na_r))
    ALLEEN.append((nr, a, b, q, r))
    return s1, s2


a1, a2 = alleen_deling(
    1, 51, 8, 'Nu reken je helemaal alleen. Juf heeft 51 stiften. In elk potje steekt ze er 8. Hoeveel volle potjes? '
    'Reken op papier. Kies eerst hoe zeker je bent.', [
        'Spring met de tafel van 8. Hoe ver kom je zonder voorbij 51 te gaan?',
        'Zeg de tafel van 8 op: 8, 16, 24 ... Stop voor je voorbij 51 gaat. Tel dan je sprongen.',
        'Tot 48 zijn het 6 sprongen: 6 × 8 = 48. Het quotiënt is 6.'], [
        gekend(5, te_weinig(51, 8)[0], 'Je stopte te vroeg: er kan nog een sprong van 8 bij zonder voorbij 51 te '
               'gaan.'),
        gekend(7, erboven(51, 8)[0], '7 × 8 = 56. Dat is meer dan 51: te veel. Tel alleen de sprongen die niet '
               'voorbij 51 gaan.'),
        gekend(48, tafelgetal(51, 8), '48 is een getal van de tafel van 8. Hoeveel sprongen van 8 zijn dat?')], [
        'Tot waar kwam je met de sprongen?',
        'Je kwam tot 48. Reken 51 − 48.',
        '51 − 48 = 3. 3 is kleiner dan 8: dat klopt.'], [
        gekend(11, te_weinig(51, 8)[1], 'Je nam 1 sprong te weinig: 51 − 40 = 11. 11 is meer dan 8: er kan nog een '
               'potje bij.'),
        gekend(5, erboven(51, 8)[1], 'Je rekende 56 − 51 = 5. Maar 56 is te veel. Reken 51 − 48.'),
        gekend(6, verwisseld(51, 8)[1], '6 is het quotiënt. De rest is wat overblijft na 48.'),
        gekend(0, 0, 'Er blijven wel stiften over: 51 is geen getal van de tafel van 8.')],
    na_r='51 : 8 = 6 rest 3. Juf vult 6 potjes, en 3 stiften blijven over.', doelen=(D3, D12),
    uitleg_r='Nu de rest: hoeveel stiften blijven over?')

a3, a4 = alleen_deling(
    2, 19, 2, 'Nog een deling: 19 : 2.', [
        'Spring met de tafel van 2. Hoe ver kom je zonder voorbij 19 te gaan?',
        'Zeg de tafel van 2 op: 2, 4, 6 ... Stop voor je voorbij 19 gaat. Tel dan je sprongen.',
        'Tot 18 zijn het 9 sprongen: 9 × 2 = 18. Het quotiënt is 9.'], [
        gekend(8, te_weinig(19, 2)[0], 'Je stopte te vroeg: er kan nog een sprong van 2 bij zonder voorbij 19 te '
               'gaan.'),
        gekend(10, erboven(19, 2)[0], '10 × 2 = 20. Dat is meer dan 19: te veel. Tel alleen de sprongen die niet '
               'voorbij 19 gaan.'),
        gekend(18, tafelgetal(19, 2), '18 is een getal van de tafel van 2. Hoeveel sprongen van 2 zijn dat?')], [
        'Tot waar kwam je met de sprongen?',
        'Je kwam tot 18. Reken 19 − 18.',
        '19 − 18 = 1. De rest is 1.'], [
        gekend(3, te_weinig(19, 2)[1], 'Je nam 1 sprong te weinig: 19 − 16 = 3. 3 is meer dan 2: er kan nog een '
               'sprong bij.'),
        gekend(9, verwisseld(19, 2)[1], '9 is het quotiënt. De rest is wat overblijft na 18.'),
        gekend(0, 0, 'Er blijft wel iets over: 19 is geen getal van de tafel van 2.')],
    na_r='19 : 2 = 9 rest 1. Bij delen door 2 is de rest altijd 0 of 1.')
assert erboven(19, 2)[1] == 1  # daarom geen gekende fout "erboven" bij de rest: ze geeft het juiste getal

a5, a6 = alleen_deling(
    3, 72, 9, 'Een verhaal: 72 kastanjes, eerlijk verdeeld over 9 kinderen. Hoeveel krijgt elk kind?', [
        'Spring met de tafel van 9. Hoe ver kom je zonder voorbij 72 te gaan?',
        'Zeg de tafel van 9 op: 9, 18, 27 ... Stop voor je voorbij 72 gaat. Tel dan je sprongen.',
        'Dat zijn 8 sprongen: 8 × 9 = 72. Het quotiënt is 8.'], [
        gekend(7, te_weinig(72, 9)[0], 'Je stopte te vroeg: er kan nog een sprong van 9 bij zonder voorbij 72 te '
               'gaan.'),
        gekend(9, erboven(72, 9)[0], '9 × 9 = 81. Dat is meer dan 72: te veel. Tel alleen de sprongen die niet '
               'voorbij 72 gaan.')], [
        'Kwam je met de sprongen precies op 72?',
        'Waar eindigen je sprongen? Reken uit hoeveel er nog is tot 72.',
        '72 − 72 = 0. Er blijft niets over: de rest is 0.'], [
        gekend(9, te_weinig(72, 9)[1], 'Je nam 1 sprong te weinig: 72 − 63 = 9. Met 9 kastanjes kan elk kind er nog '
               '1 krijgen.'),
        gekend(8, verwisseld(72, 9)[1], '8 is wat elk kind krijgt: het quotiënt. Blijft er nog iets over?'),
        gekend('geen', 'geen', 'Juist gedacht: er blijft niets over. Typ dat als een getal.'),
        gekend('niets', 'niets', 'Juist gedacht: er blijft niets over. Typ dat als een getal.')],
    na_r='De deling gaat op: er is geen rest. Je mag ook 72 : 9 = 8 schrijven.', doelen=(D3, D12),
    uitleg_r='Nu de rest: blijven er kastanjes over?')
assert 72 % 9 == 0 and erboven(72, 9)[1] == te_weinig(72, 9)[1] == 9  # één uitleg voor 9: een sprong te weinig

a7, a8 = alleen_deling(
    4, 79, 10, 'De laatste deling: 79 : 10.', [
        'Spring met de tafel van 10. Hoe ver kom je zonder voorbij 79 te gaan?',
        'Zeg de tafel van 10 op: 10, 20, 30 ... Stop voor je voorbij 79 gaat. Tel dan je sprongen.',
        'Tot 70 zijn het 7 sprongen: 7 × 10 = 70. Het quotiënt is 7.'], [
        gekend(6, te_weinig(79, 10)[0], 'Je stopte te vroeg: er kan nog een sprong van 10 bij zonder voorbij 79 te '
               'gaan.'),
        gekend(8, erboven(79, 10)[0], '8 × 10 = 80. Dat is meer dan 79: te veel. Tel alleen de sprongen die niet '
               'voorbij 79 gaan.'),
        gekend(70, tafelgetal(79, 10), '70 is een getal van de tafel van 10. Hoeveel sprongen van 10 zijn dat?')], [
        'Tot waar kwam je met de sprongen?',
        'Je kwam tot 70. Reken 79 − 70.',
        '79 − 70 = 9. 9 is kleiner dan 10: dat klopt.'], [
        gekend(19, te_weinig(79, 10)[1], 'Je nam 1 sprong te weinig: 79 − 60 = 19. 19 is meer dan 10: er kan nog '
               'een sprong bij.'),
        gekend(1, erboven(79, 10)[1], 'Je rekende 80 − 79 = 1. Maar 80 is te veel. Reken 79 − 70.'),
        gekend(7, verwisseld(79, 10)[1], '7 is het quotiënt. De rest is wat overblijft na 70.'),
        gekend(0, 0, 'Er blijft wel iets over: 79 is geen getal van de tafel van 10.')],
    na_r='79 : 10 = 7 rest 9. De rest is één minder dan de deler: groter kan ze niet zijn.')
assert 79 % 10 == 10 - 1

REGELS = ['1. Spring met de tafel van de deler.', '2. Stop voor je voorbij het deeltal springt.',
          '3. Het aantal sprongen is het quotiënt.', '4. Wat overblijft, is de rest.',
          '5. De rest is kleiner dan de deler.', 'Is de rest 0? Dan gaat de deling op.',
          '6. Controleer:', 'quotiënt × deler + rest = deeltal']
t_teken = [tekst((24 if r[0].isdigit() else 56, 70 + 56 * i), r, 28, CONTROLE if i >= 6 else None, id=f't-{i}')
           for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo deel je met rest. Lees de stappen nog eens. Kan je ze zeggen zonder te kijken?', ba.zet(t_teken),
          'Terugblik', [D12])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, a5, a6, a7, a8, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Delen met rest',
          'Ik deel getallen tot 100, ook als er iets overblijft. Ik vind het quotiënt en de rest. En ik weet: de rest '
          'is altijd kleiner dan de deler.', [
              ('delen', 'Eerlijk verdelen of groepjes maken. 23 : 4 lees je als 23 gedeeld door 4.'),
              ('deeltal', 'Het getal dat je deelt: zoveel heb je. In 23 : 4 is 23 het deeltal.'),
              ('deler', 'Het getal waardoor je deelt. In 23 : 4 is 4 de deler.'),
              ('quotiënt', 'De uitkomst van een deling: zo vaak past de deler in het deeltal. In 23 : 4 = 5 rest 3 '
                           'is 5 het quotiënt.'),
              ('rest', 'Wat overblijft. In 23 : 4 = 5 rest 3 is 3 de rest. De rest is altijd kleiner dan de deler.'),
              ('opgaande deling', 'Een deling waarbij niets overblijft: de rest is 0. 72 : 9 = 8 gaat op.'),
              ('niet-opgaande deling', 'Een deling waarbij iets overblijft. 23 : 4 = 5 rest 3 gaat niet op.'),
              ('verdelingsdeling', 'Eerlijk verdelen. 23 knikkers over 4 kinderen: hoeveel krijgt elk kind?'),
              ('verhoudingsdeling', 'Groepjes maken. 23 knikkers in zakjes van 4: hoeveel zakjes?'),
              ('tafel', 'De tafel van 4 is 4, 8, 12, 16, 20 ... Telkens 4 erbij.'),
              ('getallenlijn', 'Een lijn met de getallen op een rij, van klein naar groot. Je kan erop springen.'),
          ], instap, [knikkers, tafel, doe, fout, alleen])

# ── Controle van het bord: elke deling zoals ze getekend staat ──────────────


def eindstand(stappen):
    uit = {}
    for s in stappen:
        for e in s['teken']:
            if e['soort'] == 'tekst':
                uit[e['id']] = ''.join(d['tekst'] for d in e['delen'])
    return uit


def lees_deling(st, vv):
    return tuple(st[f'{vv}-{k}'] for k in ('a', 'deel', 'b', 'is', 'q', 'restw', 'r'))


BORD = [([instap], 'i', IA, IB), (knikkers['stappen'], 'z', A, B), (tafel['stappen'], 't', A, B),
        (doe['stappen'], 'd', DA, DB), (doe['stappen'], 'g', GA, DB), (doe['stappen'], 'e', EA, EB), (fout['stappen'], 'f', FA, FB)]
BORD += [(alleen['stappen'], f'a{nr}', a, b) for nr, a, b, _, _ in ALLEEN]
for stappen, vv, a, b in BORD:
    q, r = divmod(a, b)
    assert lees_deling(eindstand(stappen), vv) == (str(a), ':', str(b), '=', str(q), 'rest', str(r)), f'bord {vv}'
    TEL['bord'] += 1
assert eindstand(fout['stappen'])['f-lotte'] == LOTTE
# Wat de leerling zoekt, is verborgen tot de stap die ernaar vraagt.
verborgen = {e['id']: e.get('verborgenTot') for f in LES['config']['fases'] for s in f['stappen'] for e in s['teken']}
verborgen.update({e['id']: e.get('verborgenTot') for e in instap['teken']})
for vv, sq, sr in [('i', 'instap', 'instap'), ('d', 'd2', 'd3'), ('g', None, 'd5'), ('e', 'd7', 'd8'), ('f', 'f2', 'f3')] + \
        [(f'a{nr}', f'a{2 * nr - 1}', f'a{2 * nr}') for nr, *_ in ALLEEN]:
    assert (verborgen[f'{vv}-q'], verborgen[f'{vv}-r']) == (sq, sr), f'verborgen {vv}'
# De delers verschillen, en de variatie zit erin.
delers = [IB, B, DB, EB, FB] + [b for _, _, b, _, _ in ALLEEN]
assert len(set(delers)) == len(delers), delers
assert any(r == 1 for *_, r in ALLEEN) and any(r == 0 for *_, r in ALLEEN) and any(r == b - 1 for _, _, b, _, r in ALLEEN)



def heel(x):
    """Een kommagetal zonder cijfers na de komma wordt een geheel getal (410.0 -> 410), zoals JSON.stringify het schrijft."""
    if isinstance(x, float) and x.is_integer():
        return int(x)
    if isinstance(x, list):
        return [heel(v) for v in x]
    if isinstance(x, dict):
        return {k: heel(v) for k, v in x.items()}
    return x


LES = heel(LES)
n = controleer_veilig(LES)
aantal = sum(len(f['stappen']) for f in LES['config']['fases'])
assert 26 <= aantal <= 34, aantal
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["sommen"]} delingen en controles, {TEL["sleutels"]} antwoordsleutels, {TEL["fouten"]} gekende '
      f'fouten en {TEL["bord"]} delingen op het bord; {aantal} stappen en de instapvraag; {n} bordelementen in de '
      f'veilige zone. Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
