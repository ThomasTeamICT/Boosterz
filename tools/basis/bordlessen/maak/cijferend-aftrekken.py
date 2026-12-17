"""Generator van de bordles "Cijferend aftrekken: lenen" (3de en 4de leerjaar, ODS_3406: 2.2.25, 2.2.27, 2.2.29).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/cijferend-aftrekken.py
Schrijft public/basis/bordlessen/cijferend-aftrekken.json. Verantwoording: tools/basis/bordlessen/cijferend-aftrekken.md.

Notatie voor lenen (één vorm, de hele les): het cijfer van de buur doorstrepen (schuine lijn, oranje), één minder klein
erboven (oranje), en een kleine oranje 1 vóór het cijfer dat de 10 krijgt (2 wordt 12). Staat er een 0 bij de buur, dan
leen je eerst verder links: de 0 krijgt een kleine 1 ervoor (10), daarna streep je die 10 door en schrijf je 9 erboven.
"""

import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, GETAL, HULP, KOLOM, KOP, LENEN, UITKOMST, Y_HULP, Y_RIJ1, Y_RIJ2, Y_UIT,
    Bord, bewerkingsteken, controleer_veilig, doorstreept, fase, getal, hulpcijfer, invul, keuze, koppen, les,
    lijn, nl, pijl, rechthoek, schrijf, stap, streep, tekst, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'cijferend-aftrekken.json'
TEL = {'sommen': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0}

# ── Rekenen: het algoritme zoals het op het bord staat ──────────────────────


def kolommen_van(n):
    """De cijfers per kolom (E, T, H, D), ontbrekende kolommen zijn 0."""
    s = str(n).rjust(4, '0')
    return {'D': int(s[0]), 'H': int(s[1]), 'T': int(s[2]), 'E': int(s[3])}


def aftrekken(a, b, vergeet=None):
    """Cijferend aftrekken met lenen, kolom per kolom vanaf E. Geeft per kolom: boven (na het lenen), onder, uit, en de
    leenstappen die je die kolom tekent: ('ervoor', k, groot), ('weg', k, groot, ook_ervoor), ('boven', k, waarde).
    `vergeet=k`: de fout "vergeten dat de buur één minder werd" in kolom k (alleen voor de gekende fouten)."""
    lengte = len(str(a))
    top, bot = kolommen_van(a), kolommen_van(b)
    orde = 'ETHD'[:lengte]
    st = {k: {'w': top[k], 'groot': True, 'ervoor': False} for k in orde}
    uit = {}
    for i, k in enumerate(orde):
        ev = []
        if st[k]['w'] < bot[k]:
            j = i + 1
            while st[orde[j]]['w'] == 0:
                j += 1
            for m in range(j, i, -1):
                km, s = orde[m], st[orde[m]]
                if m != j:  # een 0: krijgt eerst 10, en leent dan zelf 1 uit
                    ev.append(('ervoor', km, s['groot']))
                    s['w'] += 10
                    s['ervoor'] = True
                ev.append(('weg', km, s['groot'], s['ervoor']))
                if km != vergeet:
                    s['w'] -= 1
                ev.append(('boven', km, s['w']))
                s['groot'], s['ervoor'] = False, False
            ev.append(('ervoor', k, st[k]['groot']))
            st[k]['w'] += 10
        uit[k] = {'boven': st[k]['w'], 'onder': bot[k], 'uit': st[k]['w'] - bot[k], 'lenen': ev}
    verschil = int(''.join(str(uit[k]['uit']) for k in reversed(orde)))
    if vergeet is None:
        for k in orde:
            assert 0 <= uit[k]['uit'] <= 9, f'{a} − {b}: kolom {k} geeft {uit[k]["uit"]}'
        assert verschil == a - b, f'{a} − {b}: het algoritme geeft {verschil}, niet {a - b}'
        TEL['sommen'] += 1
    uit['verschil'] = verschil
    return uit


def fout_kleinste_van_grootste(a, b):
    """De fout: in elke kolom het kleinste cijfer van het grootste aftrekken (2 − 8 wordt 8 − 2)."""
    ta, tb = kolommen_van(a), kolommen_van(b)
    return int(''.join(str(abs(ta[k] - tb[k])) for k in 'DHTE'))


def fout_buur_vergeten(a, b):
    """De fout: wel 10 erbij nemen, maar vergeten dat de buur één minder werd (in elke kolom)."""
    ta, tb = kolommen_van(a), kolommen_van(b)
    return int(''.join(str(ta[k] - tb[k] + (10 if ta[k] < tb[k] else 0)) for k in 'DHTE'))


def fout_onthouden_vergeten(a, b):
    """De fout bij het optellen (de controle): in elke kolom het laatste cijfer, niets onthouden."""
    ta, tb = kolommen_van(a), kolommen_van(b)
    return int(''.join(str((ta[k] + tb[k]) % 10) for k in 'DHTE'))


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


# ── Tekenen: een som onder elkaar en het lenen ──────────────────────────────


def som(vv, a, b, kolommen='HTE'):
    """Koppen, aftrektal, aftrekker, minteken en streep. Id's vv-kop-*, vv-a-*, vv-b-*, vv-teken, vv-streep."""
    return [*koppen(vv, kolommen), *getal(a, Y_RIJ1, f'{vv}-a'), *getal(b, Y_RIJ2, f'{vv}-b'),
            bewerkingsteken('−', vv, kolommen[0]), streep(vv, kolommen[0])]


def lenen(vv, stappen):
    """De leenstappen uit `aftrekken` als krijt: doorstrepen, één minder erboven, een kleine 1 ervoor."""
    uit = []
    for ev in stappen:
        soort, k = ev[0], ev[1]
        if soort == 'ervoor':
            groot = ev[2]
            plek = (KOLOM[k] - 18, 160) if groot else (KOLOM[k] - 17, Y_HULP)
            uit.append(tekst(plek, '1', HULP, LENEN, 'midden', f'{vv}-ervoor{"" if groot else "-klein"}-{k}'))
        elif soort == 'weg':
            groot, ook_ervoor = ev[2], ev[3]
            uit.append(doorstreept(k, f'{vv}-weg-{k}', Y_RIJ1 if groot else Y_HULP, groot, ook_ervoor))
        else:
            uit.append(hulpcijfer(ev[2], k, f'{vv}-boven-{k}'))
    return uit


def cijfer_uit(vv, k, waarde, verborgen_tot=None):
    """Eén groen cijfer onder de streep, eventueel verborgen tot de leerling het vond."""
    return tekst((KOLOM[k], Y_UIT), str(waarde), GETAL, UITKOMST, 'midden', f'{vv}-uit-{k}', verborgen_tot=verborgen_tot)


# ── Instap ──────────────────────────────────────────────────────────────────

I = aftrekken(352, 127)
assert I['E']['lenen'] and not I['T']['lenen'] and not I['H']['lenen']  # alleen lenen bij de eenheden
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(som('i', 352, 127), getal(225, Y_UIT, 'i-uit', UITKOMST, verborgen_tot='instap')),
              doelen=['2.2.27'], invul=invul('352 − 127 =', sleutel('225', I['verschil']), []))

# ── Kijk mee: blokjes (534 − 178) ───────────────────────────────────────────

A, B = 534, 178
K = aftrekken(A, B)
ta, tb = kolommen_van(A), kolommen_van(B)
assert (ta['H'], ta['T'], ta['E']) == (5, 3, 4) and (tb['H'], tb['T'], tb['E']) == (1, 7, 8)
assert K['E']['boven'] == 14 and K['T']['boven'] == 12 and K['H']['boven'] == 4

PLAAT = lambda i, y=78: [(32 + 30 * i, y), (56 + 30 * i, y), (56 + 30 * i, y + 24), (32 + 30 * i, y + 24)]
STAAF_X = lambda i: 200 + 14 * i
BLOK_X = lambda i: 392 + 18 * i
blok = lambda x, y, kleur=None, id=None: rechthoek(x, y, x + 10, y + 10, kleur=kleur, id=id)

bb = Bord('b')
b1 = stap('b1', f'We rekenen {nl(A)} − {nl(B)}. Eerst met blokjes. Een plaat is een honderdtal. Een staaf is een '
          'tiental. Een klein blokje is een eenheid. Ik leg 534: 5 platen, 3 staven en 4 blokjes. Daarvan neem ik '
          '178 weg.', bb.zet(
              lijn((185, 30), (185, 400), id='sep1'), lijn((375, 30), (375, 400), id='sep2'),
              tekst((102, 60), 'H', 28, KOP, 'midden', 'kop-H'), tekst((280, 60), 'T', 28, KOP, 'midden', 'kop-T'),
              tekst((477, 60), 'E', 28, KOP, 'midden', 'kop-E'),
              [rechthoek(*PLAAT(i)[0], *PLAAT(i)[2], kleur='geel', vulling=True, id=f'a-pl{i}') for i in range(ta['H'])],
              [lijn((STAAF_X(i), 74), (STAAF_X(i), 114), 'blauw', 5, f'a-st{i}') for i in range(ta['T'])],
              [blok(BLOK_X(i), 88, id=f'a-bl{i}') for i in range(ta['E'])],
              tekst((300, 455), f'{nl(A)} − {nl(B)}', 34, None, 'midden', 'som')),
          'Leg het aftrektal', ['2.2.25'])

laatste_staaf = f'a-st{ta["T"] - 1}'
b2 = stap('b2', 'Ik begin rechts, bij de eenheden. Ik moet 8 blokjes wegnemen. Er liggen er maar 4: te weinig. '
          'Daarom wissel ik 1 staaf in voor 10 blokjes. Nu liggen er 14 blokjes.', bb.zet(
              rechthoek(STAAF_X(2) - 8, 68, STAAF_X(2) + 8, 120, kleur=CONTROLE, id='st-kader'),
              pijl((STAAF_X(2) + 12, 104), (384, 140), id='st-pijl'),
              [blok(BLOK_X(i), 140, LENEN, f'e10-{i}') for i in range(10)]),
          'Wissel in', ['2.2.25'], wijs_naar=(470, 130))
assert ta['E'] < tb['E'] and ta['E'] + 10 == 14

# 8 blokjes doorstrepen: de oranje 0 tot 7. Over blijven 4 witte en 2 oranje.
weg_e = [lijn((BLOK_X(i) - 3, 153), (BLOK_X(i) + 13, 137), None, 3, f'e-weg{i}') for i in range(tb['E'])]
weg_e[0]['vervangt'] = [laatste_staaf, 'st-kader', 'st-pijl']
assert ta['E'] + (10 - tb['E']) == K['E']['uit'] == 6
b3 = stap('b3', 'De staaf is weg: ik wisselde hem in. Nu neem ik 8 blokjes weg: 14 − 8 = 6. Er blijven 6 blokjes over. '
          'Ik schrijf 6.', bb.zet(weg_e, tekst((477, 385), '6', 44, UITKOMST, 'midden', 'uit-E')),
          'Neem weg', ['2.2.25'])

laatste_plaat = f'a-pl{ta["H"] - 1}'
pk = PLAAT(ta['H'] - 1)
b4 = stap('b4', 'Nu de tientallen. Er liggen nog 2 staven. Ik moet er 7 wegnemen: te weinig. Ik wissel 1 plaat in voor '
          '10 staven. Nu liggen er 12 staven.', bb.zet(
              rechthoek(pk[0][0] - 5, 72, pk[1][0] + 5, 108, kleur=CONTROLE, id='pl-kader'),
              pijl((pk[1][0] + 2, 112), (194, 140), id='pl-pijl'),
              [lijn((STAAF_X(i), 140), (STAAF_X(i), 180), LENEN, 5, f't10-{i}') for i in range(10)]),
          'Wissel weer in', ['2.2.25'], wijs_naar=(280, 160))
assert ta['T'] - 1 == 2 and 2 < tb['T'] and 2 + 10 == K['T']['boven'] == 12

weg_t = [lijn((STAAF_X(i) - 7, 168), (STAAF_X(i) + 7, 152), None, 3, f't-weg{i}') for i in range(tb['T'])]
weg_t[0]['vervangt'] = [laatste_plaat, 'pl-kader', 'pl-pijl']
assert (ta['T'] - 1) + (10 - tb['T']) == K['T']['uit'] == 5
b5 = stap('b5', 'De plaat is weg: ik wisselde ze in. Ik neem 7 staven weg: 12 − 7 = 5. Er blijven 5 staven over. '
          'Ik schrijf 5.', bb.zet(weg_t, tekst((280, 385), '5', 44, UITKOMST, 'midden', 'uit-T')),
          'Neem weg', ['2.2.25'])

p3 = PLAAT(ta['H'] - 2)
assert ta['H'] - 1 - tb['H'] == K['H']['uit'] == 3
b6 = stap('b6', f'Nu de honderdtallen. Er liggen nog 4 platen. Ik neem 1 plaat weg: 4 − 1 = 3. Ik schrijf 3. Dus '
          f'{nl(A)} − {nl(B)} = {nl(K["verschil"])}.', bb.zet(
              lijn((p3[3][0] - 4, p3[3][1] + 4), (p3[1][0] + 4, p3[1][1] - 4), None, 3, 'h-weg'),
              tekst((102, 385), '3', 44, UITKOMST, 'midden', 'uit-H'),
              tekst((300, 455), f'{nl(A)} − {nl(B)} = {nl(K["verschil"])}', 34, None, 'midden', 'som2',
                    vervangt=['som'])),
          'De honderdtallen', ['2.2.25'])

b7 = stap('b7', 'Even nadenken voor we verder gaan.', [], doelen=['2.2.25'], keuze=keuze(
    'Waarom mag je 1 staaf inwisselen voor 10 blokjes?', [
        ('Omdat je bij aftrekken altijd eerst een staaf inwisselt.',
         'Nee. Je wisselt alleen in als er te weinig blokjes liggen. Bij 7 − 3 wissel je niets in.', False),
        ('Omdat 1 staaf even veel is als 10 blokjes.',
         'Juist. Een staaf is een tiental: 10 eenheden samen. Na het inwisselen heb je nog altijd 534. '
         'Maar nu kan je 8 blokjes wegnemen.', True),
        ('Omdat 4 − 8 even veel is als 8 − 4.',
         'Nee. Je moet 8 blokjes wegnemen en er liggen er maar 4. Dat lukt niet zonder inwisselen.', False),
    ]), klasmoment='Overleg met je buur: waarom wissel je in? Steek daarna je vinger op.')
assert 5 * 100 + 2 * 10 + 14 == A  # na het inwisselen is het nog altijd 534

blokjes = fase('blokjes', 'kijk', 'Kijk mee: blokjes', [b1, b2, b3, b4, b5, b6, b7])

# ── Kijk mee: onder elkaar (dezelfde som) ───────────────────────────────────

SA, SB = 530, 180  # schatting: afronden op tientallen, vanaf 5 naar boven
assert round(A, -1) == SA and (B + 5) // 10 * 10 == SB and SA - SB == 350
bk = Bord('k')
k1 = stap('k1', f'Nu rekenen we {nl(A)} − {nl(B)} met cijfers. Eerst schat ik. {nl(A)} is ongeveer {nl(SA)}. {nl(B)} is '
          f'ongeveer {nl(SB)}. {nl(SA)} − {nl(SB)} = {nl(SA - SB)}. De uitkomst is dus ongeveer {nl(SA - SB)}.',
          bk.zet(tekst((24, 62), f'{nl(A)} − {nl(B)}', id='k-opdr'),
                 tekst((24, 375), f'Schatting: {nl(SA)} − {nl(SB)} = {nl(SA - SB)}', kleur=CONTROLE, id='k-schat')),
          'Schat eerst', ['2.2.27'])
k2 = stap('k2', 'Ik schrijf de getallen onder elkaar. Het aftrektal 534 staat bovenaan. De aftrekker 178 staat eronder: '
          'eenheden onder eenheden, tientallen onder tientallen. Het minteken staat links. Eronder trek ik een streep.',
          bk.zet(som('k', A, B)), 'Schrijf onder elkaar', ['2.2.27'])
assert [e[0] for e in K['E']['lenen']] == ['weg', 'boven', 'ervoor'] and K['E']['lenen'][1][2] == 2
k3 = stap('k3', 'Ik begin rechts, bij de eenheden. 4 − 8 kan niet: bovenaan staat te weinig. Ik leen bij de buur, de '
          'tientallen. Ik streep de 3 door en schrijf er 2 boven. Het geleende tiental is 10 eenheden: ik schrijf een '
          'kleine 1 voor de 4. Nu staat er 14. 14 − 8 = 6. Ik schrijf 6.',
          bk.zet(lenen('k', K['E']['lenen']), cijfer_uit('k', 'E', K['E']['uit'])),
          'De eenheden', ['2.2.25', '2.2.27'], wijs_naar=(400, 140))
assert [e[0] for e in K['T']['lenen']] == ['weg', 'boven', 'ervoor'] and K['T']['lenen'][1][2] == 4
k4 = stap('k4', 'Nu de tientallen. Bovenaan staat nu de kleine 2. 2 − 7 kan niet. Ik leen bij de honderdtallen. Ik '
          'streep de 5 door en schrijf er 4 boven. Het geleende honderdtal is 10 tientallen: ik schrijf een kleine 1 '
          'voor de 2. Nu staat er 12. 12 − 7 = 5. Ik schrijf 5.',
          bk.zet(lenen('k', K['T']['lenen']), cijfer_uit('k', 'T', K['T']['uit'])),
          'De tientallen', ['2.2.25', '2.2.27'], wijs_naar=(350, 100))
k5 = stap('k5', f'Nu de honderdtallen. Bovenaan staat nu de kleine 4. 4 − 1 = 3. Ik schrijf 3. De uitkomst is '
          f'{nl(K["verschil"])}. Ik schatte {nl(SA - SB)}. {nl(K["verschil"])} ligt daar dicht bij.',
          bk.zet(cijfer_uit('k', 'H', K['H']['uit']),
                 tekst((24, 420), f'{nl(K["verschil"])} ligt dicht bij {nl(SA - SB)}.', kleur=UITKOMST, id='k-dicht')),
          'De honderdtallen', ['2.2.27'])
assert K['verschil'] + B == A
k6 = stap('k6', f'Ik controleer nog met de omgekeerde bewerking. Aftrekken controleer je met optellen. Ik tel het '
          f'verschil en de aftrekker op: {nl(K["verschil"])} + {nl(B)} = {nl(A)}. Dat is het aftrektal. '
          'Mijn uitkomst klopt.',
          bk.zet(tekst((24, 465), f'Controle: {nl(K["verschil"])} + {nl(B)} = {nl(A)}', kleur=CONTROLE, id='k-contr')),
          'Controleer met optellen', ['2.2.29'])
TEL['sommen'] += 1  # de controle 356 + 178 = 534
k7 = stap('k7', 'Kijk nog eens naar de kolom van de tientallen: de 3 is doorgestreept.', [], doelen=['2.2.25'],
          wijs_naar=(370, 140), waarom=waarom(
              'Waarom streep je de 3 door en schrijf je er een 2 boven?',
              'Je leende 1 tiental aan de eenheden. Bij de tientallen is er dus één minder: de 3 wordt 2. Bij de '
              'eenheden komen er 10 bij: de 4 wordt 14. Samen blijft het even veel. Net zoals bij de blokjes: je '
              'wisselde 1 staaf in voor 10 blokjes.'))
kijk = fase('kijk', 'kijk', 'Kijk mee: onder elkaar', [k1, k2, k3, k4, k5, k6, k7])

# ── Doe mee ─────────────────────────────────────────────────────────────────

D = aftrekken(724, 381)
assert not D['E']['lenen'] and D['T']['lenen'] and not D['H']['lenen'] and D['verschil'] == 343
bd = Bord('d')
d1 = stap('d1', 'Een nieuwe som: 724 − 381. De eenheden doe ik nog voor. 4 − 1 = 3. Bovenaan staan genoeg eenheden: ik '
          'moet niet lenen. Ik schrijf 3.',
          bd.zet(tekst((24, 62), '724 − 381', id='d-opdr'), som('d', 724, 381), cijfer_uit('d', 'E', D['E']['uit'])),
          'Schrijf onder elkaar', ['2.2.27'], wijs_naar=(430, 200))
d2 = stap('d2', 'Nu jij. De tientallen. Kijk goed: wat staat er bovenaan, en wat eronder?',
          bd.zet(cijfer_uit('d', 'T', D['T']['uit'], 'd2')), 'De tientallen', ['2.2.27'],
          invul=invul('Welk cijfer schrijf je onder de tientallen?', sleutel('4', D['T']['uit']), [
              'Welke cijfers staan er in de kolom T? Kan je 2 − 8?',
              '2 − 8 kan niet. Leen 1 honderdtal: de 2 wordt 12. Reken 12 − 8.',
              '12 − 8 = 4. Schrijf 4. De 7 bij de honderdtallen wordt 6.'], [
              gekend('6', fout_kleinste_van_grootste(724, 381) // 10 % 10,
                     'Je rekende 8 − 2. Maar bovenaan staat 2: je moet 2 − 8 doen. Dat kan niet. Leen dus 1 '
                     'honderdtal: dan wordt het 12 − 8.'),
              gekend('12', D['T']['boven'], 'Dat is hoeveel tientallen er bovenaan staan na het lenen. Neem er nog '
                     'de 8 van weg.')]),
          klasmoment='Schrijf op je wisbordje welk cijfer onder de tientallen komt. Steek je wisbordje omhoog.')
d3 = stap('d3', 'Je leende 1 honderdtal. Ik schrijf het op: ik streep de 7 door en schrijf er 6 boven. Voor de 2 '
          'schrijf ik een kleine 1: dat is 12. Nu de honderdtallen.',
          bd.zet(lenen('d', D['T']['lenen']), cijfer_uit('d', 'H', D['H']['uit'], 'd3')), 'De honderdtallen',
          ['2.2.27'], invul=invul('Welk cijfer schrijf je onder de honderdtallen?', sleutel('3', D['H']['uit']), [
              'Welk cijfer staat er nu bovenaan in de kolom H? Kijk naar het kleine cijfer.',
              'De 7 werd 6. Reken 6 − 3.',
              '6 − 3 = 3. De uitkomst is 343.'], [
              gekend('4', aftrekken(724, 381, vergeet='H')['H']['uit'],
                     'Je rekende 7 − 3. Maar de 7 werd 6: je leende 1 honderdtal aan de tientallen. Reken 6 − 3.')]))
assert D['verschil'] + 381 == 724 and fout_onthouden_vergeten(343, 381) == 624
d4 = stap('d4', 'Controleer nu zelf met de omgekeerde bewerking. Tel het verschil en de aftrekker op. Krijg je het '
          'aftrektal 724, dan klopt de som.',
          bd.zet(tekst((24, 420), 'Controle: 343 + 381 = 724', kleur=CONTROLE, id='d-contr', verborgen_tot='d4',
                       plaatshouder='Controle: 343 + 381 = ?')), 'Controleer met optellen', ['2.2.29'],
          invul=invul('343 + 381 =', sleutel('724', 343 + 381), [
              'Begin bij de eenheden: hoeveel is 3 + 1?',
              'Eenheden: 3 + 1 = 4. Tientallen: 4 + 8 = 12. Schrijf 2 en onthoud 1.',
              'Honderdtallen: 3 + 3 + 1 = 7. Dus 343 + 381 = 724.'], [
              gekend('624', fout_onthouden_vergeten(343, 381), 'Je vergat te onthouden. Bij de tientallen is '
                     '4 + 8 = 12: schrijf 2 en tel de 1 mee bij de honderdtallen.'),
              gekend('1105', 724 + 381, 'Je telde het aftrektal en de aftrekker op. Bij de controle tel je het '
                     'verschil en de aftrekker op: 343 + 381.')],
              na_juist='724 is het aftrektal. Je som klopt.'))
TEL['sommen'] += 1  # de controle 343 + 381 = 724

E = aftrekken(605, 238)
ev = E['E']['lenen']
assert [x[0] for x in ev] == ['weg', 'boven', 'ervoor', 'weg', 'boven', 'ervoor'] and ev[1][2] == 5 and ev[4][2] == 9
assert not E['T']['lenen'] and not E['H']['lenen'] and E['verschil'] == 367
d5 = stap('d5', 'Een nieuwe som: 605 − 238. Bij de eenheden: 5 − 8 kan niet. Ik wil lenen bij de tientallen. Maar daar '
          'staat 0: er zijn geen tientallen. Dan leen ik eerst bij de honderdtallen. Ik streep de 6 door en schrijf '
          'er 5 boven. Dat honderdtal geef ik aan de tientallen.',
          bd.zet(*bd.leeg(tekst((24, 62), '605 − 238', id='e-opdr')), som('e', 605, 238), lenen('e', ev[:2])),
          'Leen over een 0', ['2.2.25', '2.2.27'], wijs_naar=(370, 160),
          invul=invul('Hoeveel tientallen staan er nu in de kolom T? Typ het getal.', sleutel('10', 0 + 10), [
              'Je leende 1 honderdtal. Hoeveel tientallen is 1 honderdtal?',
              'Er stonden 0 tientallen. Tel er de tientallen van 1 honderdtal bij.',
              '0 + 10 = 10. Er staan nu 10 tientallen.'], [
              gekend('1', 1, 'Je leende 1 honderdtal. Maar hier tel je tientallen: hoeveel tientallen zitten er in '
                     '1 honderdtal?'),
              gekend('9', 10 - 1, 'Je leende al 1 tiental aan de eenheden. Dat komt pas straks. Tel eerst hoeveel '
                     'tientallen er staan na het lenen bij de honderdtallen.'),
              gekend('100', 100, '1 honderdtal is 100 eenheden. Maar hier tel je tientallen.')]),
          klasmoment='Overleg met je buur: hoeveel tientallen zijn het nu? Steek daarna je vinger op.')
d6 = stap('d6', 'Ja, 10 tientallen: ik schrijf een kleine 1 voor de 0. Nu leen ik 1 tiental aan de eenheden. Ik streep '
          'de 10 door en schrijf er 9 boven. Voor de 5 schrijf ik een kleine 1: dat is 15. Nu jij: de eenheden.',
          bd.zet(lenen('e', ev[2:]), cijfer_uit('e', 'E', E['E']['uit'], 'd6')), 'De eenheden', ['2.2.27'],
          invul=invul('Welk cijfer schrijf je onder de eenheden?', sleutel('7', E['E']['uit']), [
              'Welk getal staat er nu bij de eenheden? Kijk naar de kleine 1.',
              'Er staat 15. Reken 15 − 8.',
              '15 − 8 = 7.'], [
              gekend('3', 8 - 5, 'Je rekende 8 − 5. Maar bovenaan staat nu 15. Reken 15 − 8.'),
              gekend('2', 10 - 8, 'Je rekende 10 − 8. Vergeet de 5 niet: bovenaan staat 15. Reken 15 − 8.')]))
assert E['T']['boven'] == 9
d7 = stap('d7', 'Nu de tientallen.', bd.zet(cijfer_uit('e', 'T', E['T']['uit'], 'd7')), 'De tientallen', ['2.2.27'],
          invul=invul('Welk cijfer schrijf je onder de tientallen?', sleutel('6', E['T']['uit']), [
              'Welk cijfer staat er nu bovenaan in de kolom T? Kijk naar het kleine cijfer.',
              'De 0 werd 10 en daarna 9. Reken 9 − 3.',
              '9 − 3 = 6.'], [
              gekend('7', aftrekken(605, 238, vergeet='T')['T']['uit'],
                     'Je rekende 10 − 3. Maar je leende 1 tiental aan de eenheden: de 10 werd 9. Reken 9 − 3.'),
              gekend('3', fout_kleinste_van_grootste(605, 238) // 10 % 10,
                     'Je rekende 3 − 0. Maar bovenaan staat nu de kleine 9. Reken 9 − 3.')]),
          klasmoment='Schrijf op je wisbordje welk cijfer onder de tientallen komt.')
d8 = stap('d8', 'En de honderdtallen.', bd.zet(cijfer_uit('e', 'H', E['H']['uit'], 'd8')), 'De honderdtallen',
          ['2.2.27'], invul=invul('Welk cijfer schrijf je onder de honderdtallen?', sleutel('3', E['H']['uit']), [
              'Welk cijfer staat er nu bovenaan in de kolom H?',
              'De 6 werd 5. Reken 5 − 2.',
              '5 − 2 = 3. De uitkomst is 367.'], [
              gekend('4', aftrekken(605, 238, vergeet='H')['H']['uit'],
                     'Je rekende 6 − 2. Maar de 6 werd 5: je leende 1 honderdtal. Reken 5 − 2.')]))
assert E['verschil'] + 238 == 605 and fout_onthouden_vergeten(367, 238) == 595
d9 = stap('d9', 'Controleer met de omgekeerde bewerking. Tel het verschil en de aftrekker op.',
          bd.zet(tekst((24, 420), 'Controle: 367 + 238 = 605', kleur=CONTROLE, id='e-contr', verborgen_tot='d9',
                       plaatshouder='Controle: 367 + 238 = ?')), 'Controleer met optellen', ['2.2.29'],
          invul=invul('367 + 238 =', sleutel('605', 367 + 238), [
              'Begin bij de eenheden: hoeveel is 7 + 8?',
              'Eenheden: 7 + 8 = 15. Schrijf 5 en onthoud 1. Tientallen: 6 + 3 + 1 = 10. Schrijf 0 en onthoud 1.',
              'Honderdtallen: 3 + 2 + 1 = 6. Dus 367 + 238 = 605.'], [
              gekend('595', fout_onthouden_vergeten(367, 238), 'Je vergat te onthouden. 7 + 8 = 15: schrijf 5 en '
                     'onthoud 1 tiental. Tel die mee bij de tientallen.'),
              gekend('129', 367 - 238, 'Je trok af. Bij de controle tel je op: het verschil + de aftrekker.')],
              na_juist='605 is het aftrektal. Je som klopt.'))
TEL['sommen'] += 1  # de controle 367 + 238 = 605
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7, d8, d9])

# ── Zoek de fout: Noor rekent 523 − 168 met "het kleinste van het grootste" ──

F = aftrekken(523, 168)
NOOR = fout_kleinste_van_grootste(523, 168)
assert F['verschil'] == 355 and NOOR == 445 and NOOR + 168 == 613
bf = Bord('f')
f1 = stap('f1', f'Noor rekende 523 − 168. Lees haar som op het bord. Zij kwam {nl(NOOR)} uit.',
          bf.zet(tekst((24, 62), 'Zo rekende Noor:', 28, id='f-titel'), som('f', 523, 168),
                 getal(NOOR, Y_UIT, 'f-noor')), doelen=['2.2.27'], wijs_naar=(370, 300))
f2 = stap('f2', 'Noor maakte één soort fout.', [], doelen=['2.2.27', '2.2.29'], keuze=keuze('Welke fout maakte Noor?', [
    ('Ze vergat dat de buur na het lenen één minder werd.',
     'Nee. Noor leende helemaal niet. Kijk naar de eenheden: ze schreef 5. Dat is 8 − 3, niet 13 − 8.', False),
    ('Ze zette 168 niet onder de juiste plaats.',
     'Nee. De 8 staat onder de 3, de 6 onder de 2 en de 1 onder de 5. Dat is juist.', False),
    ('Ze trok het kleinste cijfer van het grootste af.',
     'Juist! Bij de eenheden rekende ze 8 − 3 = 5. Maar bovenaan staat 3: je moet 3 − 8 doen. Dat kan niet, dus moet '
     'je lenen. Met een controle had Noor het gezien: 445 + 168 = 613, en dat is niet 523.', True),
    ('Ze rekende bij de honderdtallen 5 − 1 fout.',
     'Nee. 5 − 1 = 4, dat klopt. Haar fout zit bij de eenheden en de tientallen.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
TEL['sommen'] += 1  # de controle van Noor: 445 + 168 = 613
f3 = stap('f3', 'Ik streep de uitkomst van Noor door. Reken nu zelf de juiste uitkomst. Leen waar het nodig is.',
          bf.zet(lijn((282, 298), (460, 298), CONTROLE, 3, 'f-weg'),
                 [tekst((KOLOM[k], 372), str(F[k]['uit']), GETAL, UITKOMST, 'midden', f'f-uit-{k}', verborgen_tot='f3')
                  for k in 'HTE']), 'Verbeter de som', ['2.2.27'],
          invul=invul('523 − 168 =', sleutel('355', F['verschil']), [
              'Begin bij de eenheden: kan je 3 − 8?',
              'Leen 1 tiental: 13 − 8 = 5. De 2 bij de tientallen wordt 1.',
              'Tientallen: 1 − 6 kan niet. Leen 1 honderdtal: 11 − 6 = 5. Honderdtallen: 4 − 1 = 3.'], [
              gekend('445', NOOR, 'Dat is de uitkomst van Noor. Je trok het kleinste van het grootste af. Bij '
                     '3 − 8 moet je lenen.'),
              gekend('465', fout_buur_vergeten(523, 168), 'Je leende goed, maar je vergat dat de buur één minder '
                     'werd. Na het lenen wordt de 2 een 1, en de 5 een 4.')]))
assert F['T']['boven'] == 11 and F['H']['boven'] == 4
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier sommen die echt verschillen ────────────────────────────────

ba = Bord('a')


def alleen_som(nr, a, b, uitleg, hints, fouten, na_juist=None, doelen=('2.2.27',)):
    """Een som in Alleen: koppen D H T E en vier vraagtekens (zo verraadt het bord niet hoe lang de uitkomst is)."""
    r = aftrekken(a, b)
    vv, sid = f'a{nr}', f'a{nr}'
    teken = [*koppen(vv, 'DHTE'), *getal(a, Y_RIJ1, f'{vv}-a'), *getal(b, Y_RIJ2, f'{vv}-b'),
             bewerkingsteken('−', vv, 'D'), streep(vv, 'D')]
    teken += [tekst((KOLOM[k], Y_UIT), c, GETAL, UITKOMST, 'midden', f'{vv}-uit-{k}', verborgen_tot=sid)
              for k, c in zip('DHTE', str(r['verschil']).rjust(4))]
    if nr > 1:
        ba.leeg(teken[0])
    assert r['verschil'] + b == a  # de controle met de omgekeerde bewerking
    TEL['sommen'] += 1
    controle = f'Controle: {nl(r["verschil"])} + {nl(b)} = {nl(a)}.'
    na_juist = f'{na_juist} {controle}' if na_juist else controle
    return stap(sid, uitleg, ba.zet(teken), 'Reken alleen', list(doelen), invul=invul(
        f'{nl(a)} − {nl(b)} =', sleutel(str(r['verschil']), a - b), hints, fouten, True, na_juist)), r


a1, R1 = alleen_som(1, 8461, 3857, 'Nu reken je helemaal alleen. Schat eerst in je hoofd hoeveel het '
                    'ongeveer wordt. Schrijf dan de som op papier en reken kolom per kolom. Duid ook aan hoe zeker je bent.', [
                        'Begin bij de eenheden: kan je 1 − 7?',
                        'Leen 1 tiental: 11 − 7 = 4. De 6 bij de tientallen wordt 5.',
                        'Tientallen: 5 − 5 = 0. Honderdtallen: leen 1 duizendtal, 14 − 8 = 6. Duizendtallen: 7 − 3 = 4.'], [
                        gekend('5416', fout_kleinste_van_grootste(8461, 3857), 'Je trok in elke kolom het kleinste '
                               'cijfer van het grootste af. Bij 1 − 7 en 4 − 8 moet je lenen.'),
                        gekend('5614', fout_buur_vergeten(8461, 3857), 'Je leende, maar je vergat dat de buur één '
                               'minder werd. De 6 wordt 5, en de 8 wordt 7.')],
                    'Bij de tientallen moest je net niet lenen: 5 − 5 = 0.')
assert R1['T']['boven'] == R1['T']['onder'] == 5 and not R1['T']['lenen']  # de kolom waar je net niet leent

a2, R2 = alleen_som(2, 2516, 1372, 'Nog een som. Kijk in elke kolom: moet je lenen of niet?', [
    'Begin bij de eenheden: kan je 6 − 2?',
    'Eenheden: 6 − 2 = 4. Tientallen: 1 − 7 kan niet. Leen 1 honderdtal: 11 − 7 = 4.',
    'Honderdtallen: de 5 werd 4. 4 − 3 = 1. Duizendtallen: 2 − 1 = 1.'], [
    gekend('1264', fout_kleinste_van_grootste(2516, 1372), 'Je rekende 7 − 1 bij de tientallen. Bovenaan staat 1: '
           '1 − 7 kan niet. Leen dus 1 honderdtal.'),
    gekend('1244', fout_buur_vergeten(2516, 1372), 'Je vergat dat de 5 bij de honderdtallen een 4 werd. Reken '
           '4 − 3.')])
assert not R2['E']['lenen'] and R2['T']['lenen'] and not R2['H']['lenen']

a3, R3 = alleen_som(3, 1032, 87, 'Let op: 87 heeft maar twee cijfers. En er staat een 0 in 1 032.', [
    'Zet de 7 onder de 2. Begin bij de eenheden: kan je 2 − 7?',
    'Leen 1 tiental: 12 − 7 = 5. De 3 wordt 2. Tientallen: 2 − 8 kan niet, en bij de honderdtallen staat 0.',
    'Leen eerst bij de duizendtallen: de 1 wordt 0, de 0 wordt 10 en dan 9. Tientallen: 12 − 8 = 4. '
    'Honderdtallen: 9 − 0 = 9.'], [
    gekend('162', 1032 - 870, 'Je zette 87 onder de 1 en de 0. Maar 87 is 8 tientallen en 7 eenheden: de 7 hoort '
           'onder de 2.'),
    gekend('1055', fout_kleinste_van_grootste(1032, 87), 'Je trok in elke kolom het kleinste cijfer van het grootste '
           'af. Bij 2 − 7 en 3 − 8 moet je lenen.'),
    gekend('1945', aftrekken(1032, 87, vergeet='D')['verschil'], 'Je vergat dat de 1 bij de duizendtallen een 0 '
           'werd. Je leende hem uit.')],
    'Het verschil heeft maar drie cijfers. Een 0 vooraan schrijf je niet.')
assert R3['verschil'] < 1000 and [x[0] for x in R3['T']['lenen']].count('ervoor') == 2  # lenen over een 0

a4, R4 = alleen_som(4, 9315, 4678, 'De laatste som. Reken rustig, kolom per kolom.', [
    'Begin bij de eenheden: kan je 5 − 8?',
    'Leen 1 tiental: 15 − 8 = 7. De 1 bij de tientallen wordt 0.',
    'Tientallen: leen 1 honderdtal, 10 − 7 = 3. Honderdtallen: de 3 werd 2, leen 1 duizendtal, 12 − 6 = 6. '
    'Duizendtallen: 8 − 4 = 4.'], [
    gekend('5363', fout_kleinste_van_grootste(9315, 4678), 'Je trok in elke kolom het kleinste cijfer van het grootste '
           'af. Hier moet je drie keer lenen.'),
    gekend('5747', fout_buur_vergeten(9315, 4678), 'Je leende, maar je vergat telkens dat de buur één minder werd.')])
assert all(R4[k]['lenen'] for k in 'ETH')

REGELS = ['1. Schat eerst.', '2. Begin rechts, bij de eenheden.', '3. Bovenaan te weinig? Leen bij de buur.',
          'Streep de buur door en schrijf één minder erboven.',
          'Jouw cijfer krijgt er 10 bij: een kleine 1 ervoor.', '4. Staat er een 0? Leen eerst verder links.',
          '5. Controleer met optellen:', 'verschil + aftrekker = aftrektal.']
t_teken = [tekst((24 if r[0].isdigit() else 56, 66 + 58 * i), r, 28, CONTROLE if i >= 6 else None, id=f't-{i}')
           for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo trek je onder elkaar af. Lees de stappen nog eens. Kan je ze zeggen zonder te kijken?',
          ba.zet(t_teken), 'Terugblik', ['2.2.27', '2.2.29'])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Cijferend aftrekken: lenen',
          'Ik trek getallen onder elkaar af, tot 10 000. Staat er bovenaan te weinig, dan leen ik bij de buur. '
          'Daarna controleer ik met optellen.', [
              ('eenheden', 'Losse blokjes. Het cijfer helemaal rechts. In 534 zijn er 4 eenheden.'),
              ('tientallen', 'Groepjes van 10, zoals een staaf. In 534 zijn er 3 tientallen: dat is 30.'),
              ('honderdtallen', 'Groepjes van 100, zoals een plaat. In 534 zijn er 5 honderdtallen: dat is 500.'),
              ('duizendtallen', 'Groepjes van 1 000. In 8 461 zijn er 8 duizendtallen: dat is 8 000.'),
              ('kolom', 'De cijfers die onder elkaar staan. Elke kolom is één plaats: E, T, H of D.'),
              ('aftrektal', 'Het getal waar je iets van afneemt. Het staat bovenaan. In 534 − 178 is 534 het '
                            'aftrektal.'),
              ('aftrekker', 'Het getal dat je afneemt. Het staat eronder. In 534 − 178 is 178 de aftrekker.'),
              ('verschil', 'De uitkomst van een aftrekking. 534 − 178 = 356: het verschil is 356.'),
              ('lenen', 'Staat er bovenaan te weinig, dan neem je 1 van de buur links. De buur krijgt één minder. '
                        'Jouw kolom krijgt er 10 bij.'),
              ('inwisselen', '1 van een soort ruilen voor 10 van de soort rechts ervan. 1 tiental is 10 eenheden. '
                             '1 honderdtal is 10 tientallen.'),
              ('cijferen', 'Rekenen met de getallen onder elkaar, kolom per kolom, van rechts naar links.'),
              ('schatten', 'Snel rekenen met ronde getallen. Zo weet je ongeveer hoeveel het wordt.'),
              ('omgekeerde bewerking', 'De bewerking die het terugdraait. Aftrekken controleer je met optellen: '
                                       'verschil + aftrekker = aftrektal.'),
          ], instap, [blokjes, kijk, doe, fout, alleen])

# ── Controle van het bord: de getallen en uitkomsten per som, zoals ze getekend staan ──


def eindstand(fase_dict):
    """Elke tekst met een id zoals hij in de fase getekend werd (de laatste versie telt)."""
    uit = {}
    for s in fase_dict['stappen']:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees(st, vv, rij):
    return int(''.join(st.get(f'{vv}-{rij}-{k}', '') for k in 'DHTE').strip() or 0)


SOMMEN = [  # (fase of instap, voorvoegsel, aftrektal, aftrekker, uitkomst op het bord, zo verwacht)
    (instap, 'i', 352, 127, 225), (kijk, 'k', A, B, A - B), (doe, 'd', 724, 381, 343), (doe, 'e', 605, 238, 367),
    (alleen, 'a1', 8461, 3857, 4604), (alleen, 'a2', 2516, 1372, 1144), (alleen, 'a3', 1032, 87, 945),
    (alleen, 'a4', 9315, 4678, 4637)]
for f, vv, a, b, v in SOMMEN:
    st = eindstand(f if 'stappen' in f else {'stappen': [f]})
    assert (lees(st, vv, 'a'), lees(st, vv, 'b'), lees(st, vv, 'uit')) == (a, b, v) == (a, b, a - b), f'bord {vv}'
    TEL['bord'] += 1
st = eindstand(fout)
assert (lees(st, 'f', 'a'), lees(st, 'f', 'b'), lees(st, 'f', 'noor'), lees(st, 'f', 'uit')) == (523, 168, NOOR, 355)
TEL['bord'] += 1
# De kleine cijfers van het lenen: wat bovenaan staat na het lenen, per kolom.
st = eindstand(kijk)
assert (st['k-boven-T'], st['k-ervoor-E'], st['k-boven-H'], st['k-ervoor-klein-T']) == ('2', '1', '4', '1')
st = eindstand(doe)
assert (st['d-boven-H'], st['d-ervoor-T'], st['e-boven-H'], st['e-ervoor-T'], st['e-boven-T'], st['e-ervoor-E']) == \
    ('6', '1', '5', '1', '9', '1')
# Blokjes: 534 gelegd, wat weggenomen is en wat overblijft.
st = eindstand(blokjes)
assert (st['uit-H'], st['uit-T'], st['uit-E']) == ('3', '5', '6') and len(weg_e) == 8 and len(weg_t) == 7

n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["sommen"]} sommen (kolom per kolom), {TEL["sleutels"]} antwoordsleutels, '
      f'{TEL["fouten"]} gekende fouten en {TEL["bord"]} sommen op het bord; {n} bordelementen in de veilige zone. '
      f'Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
