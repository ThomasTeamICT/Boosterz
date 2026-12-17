"""Generator van de bordles "Cijferend vermenigvuldigen" (5de en 6de leerjaar, ODS_3407: 2.2.19, 2.2.20).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/cijferend-vermenigvuldigen.py
Schrijft public/basis/bordlessen/cijferend-vermenigvuldigen.json. Verantwoording: tools/basis/bordlessen/cijferend-vermenigvuldigen.md.

Notatie (één vorm, de hele les): "4 × 236" is 4 keer 236. Onder elkaar staat het vermenigvuldigtal (236) bovenaan en de
vermenigvuldiger (4) eronder, rechts tegen de eenheden, met het maalteken links. Wat je onthoudt, staat klein in oranje
boven de kolom die je daarna vermenigvuldigt. Bij een vermenigvuldiger van twee cijfers: eerst maal de eenheden (eerste
deelproduct), dan maal de tientallen (eerst een 0 bij de eenheden, dan het tweede deelproduct), dan een plusteken, een
tweede streep en de som (het product) in groen. Het onthouden cijfer van die optelling staat klein tussen de twee rijen.

Eigen bouwstenen hier (niet in bord.py): `getal_op` (cijfers op andere kolommen, voor het bord met de splitsing ernaast),
`plus_en_streep2` (een tweede teken en een tweede streep met eigen id's) en de hoogtes van het bord met twee deelproducten.
"""

import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, GETAL, HULP, KIJK, KOLOM, KOP, KOPGROOTTE, LENEN, UITKOMST, Y_HULP, Y_KOP, Y_RIJ1, Y_RIJ2, Y_STREEP, Y_UIT,
    Bord, bewerkingsteken, cirkel, controleer_veilig, fase, getal, hulpcijfer, invul, keuze, koppen, les, lijn, nl,
    rechthoek, schrijf, stap, streep, tekst, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'cijferend-vermenigvuldigen.json'
TEL = {'sommen': set(), 'sleutels': 0, 'fouten': 0, 'bord': 0}  # sommen: elke andere som telt één keer
I1, I2 = '2.2.19', '2.2.20'  # inzicht (tientalligheid) en het algoritme gebruiken

# Het bord met twee deelproducten: vijf rijen getallen onder elkaar (hoogte = basislijn).
KOP2, HULP2, R1, R2, S1, R3, HULP_PLUS, R4, S2, R5 = 52, 94, 146, 202, 218, 266, 300, 350, 366, 420
# Het bord met de splitsing links en de korte vorm ernaast: kolommen naar rechts geschoven.
K1 = {'H': 420, 'T': 480, 'E': 540}

# ── Rekenen: het algoritme zoals het op het bord staat ──────────────────────


def maal(m, a, fout=None):
    """Cijferend m × a (m één cijfer), kolom per kolom vanaf de eenheden. Geeft het product en per kolom
    (kolom, cijfer, m × cijfer, onthouden erbij, totaal, wat je schrijft, wat je onthoudt).
    `fout`: 'vergeten' (nooit het onthouden cijfer erbij), 'mee' (het onthouden cijfer mee vermenigvuldigen),
    'nul' (bij een 0 in het vermenigvuldigtal het onthouden cijfer vergeten), 'overslaan' (de kolom met de 0 overslaan)."""
    cijfers = [int(c) for c in reversed(str(a))]
    onth, stappen, geschreven = 0, [], []
    for i, c in enumerate(cijfers):
        laatste = i == len(cijfers) - 1
        if fout == 'overslaan' and c == 0:
            continue
        if fout == 'mee':
            totaal = m * (c + onth)
        elif fout == 'vergeten' or (fout == 'nul' and c == 0):
            totaal = m * c
        else:
            totaal = m * c + onth
        schrijft = str(totaal) if laatste else str(totaal % 10)
        nieuw = 0 if laatste else totaal // 10
        stappen.append(('ETHD'[i], c, m * c, onth, totaal, schrijft, nieuw))
        geschreven.insert(0, schrijft)
        onth = nieuw
    product = int(''.join(geschreven))
    if fout is None:
        for k, c, mc, o, tot, s, n in stappen:
            assert mc == m * c and tot == mc + o, f'{m} × {a}: kolom {k} rekent fout'
        assert all(len(s) == 1 for *_, s, _ in stappen[:-1]), f'{m} × {a}: een kolom krijgt twee cijfers'
        assert product == m * a, f'{m} × {a}: het algoritme geeft {product}, niet {m * a}'
        TEL['sommen'].add(f'{m} × {a}')
    return {'product': product, 'stappen': stappen, 'per': {s[0]: s for s in stappen}}


def optel(x, y, vergeet=False):
    """Cijferend x + y kolom per kolom (de deelproducten optellen). Geeft de som en het onthouden cijfer per kolom
    (de kolom waar het bij komt). `vergeet`: de fout "niets onthouden"."""
    a, b = str(x).rjust(5, '0'), str(y).rjust(5, '0')
    onth, uit, hulp = 0, [], {}
    for i in range(4, -1, -1):
        t = int(a[i]) + int(b[i]) + (0 if vergeet else onth)
        uit.insert(0, str(t % 10))
        onth = t // 10
        if onth and i > 0 and not vergeet:
            hulp['DHTE'[i - 2] if i >= 2 else '?'] = onth
    som = int(''.join(uit))
    if not vergeet:
        assert som == x + y, f'{x} + {y}: het algoritme geeft {som}'
        assert '?' not in hulp, f'{x} + {y}: de som past niet in D H T E'
        TEL['sommen'].add(f'{x} + {y}')
    return {'som': som, 'hulp': hulp}


def maal2(v, a, fout=None):
    """Cijferend v × a met v van twee cijfers: eerst maal de eenheden, dan maal de tientallen (met een 0), dan optellen.
    `fout`: 'nul' (de 0 vergeten: het tweede deelproduct een plaats te ver naar rechts), 'vergeten' (nergens onthouden)."""
    e, t = v % 10, v // 10
    assert 10 <= v <= 99, f'{v} heeft geen twee cijfers'
    d1 = maal(e, a, 'vergeten' if fout == 'vergeten' else None)
    d2 = maal(t, a, 'vergeten' if fout == 'vergeten' else None)
    tweede = d2['product'] if fout == 'nul' else d2['product'] * 10
    s = optel(d1['product'], tweede, vergeet=fout == 'vergeten')
    if fout is None:
        assert s['som'] == v * a <= 10_000, f'{v} × {a}: {s["som"]} klopt niet of is groter dan 10 000'
    return {'d1': d1, 'd2': d2, 'dp1': d1['product'], 'dp2': tweede, 'product': s['som'], 'hulp': s['hulp']}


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


# ── Tekenen ─────────────────────────────────────────────────────────────────


def getal_op(waarde, y, vv, kol, kleur=None, grootte=GETAL):
    """Zoals getal() uit bord.py, maar op de kolommen `kol` (bv. K1). Id's <vv>-<kolom>."""
    cijfers = str(waarde)
    namen = list(kol)[len(kol) - len(cijfers):]
    assert len(cijfers) <= len(kol), f'{waarde} past niet in {list(kol)}'
    return [tekst((kol[k], y), c, grootte, kleur, 'midden', f'{vv}-{k}') for k, c in zip(namen, cijfers)]


def opgave2(vv, v, a):
    """Het bord met twee deelproducten: koppen D H T E, vermenigvuldigtal, vermenigvuldiger, maalteken, streep."""
    return [*koppen(vv, 'DHTE', KOP2), *getal(a, R1, f'{vv}-a'), *getal(v, R2, f'{vv}-b'),
            bewerkingsteken('×', vv, 'D', R2), streep(vv, 'D', S1)]


def opgave1(vv, m, a):
    """Het bord met één cijfer als vermenigvuldiger: koppen D H T E, getallen, maalteken links, streep."""
    return [*koppen(vv, 'DHTE'), *getal(a, Y_RIJ1, f'{vv}-a'), *getal(m, Y_RIJ2, f'{vv}-b'),
            bewerkingsteken('×', vv, 'D'), streep(vv, 'D')]


def plus_en_streep2(vv):
    """Het plusteken voor het tweede deelproduct en de tweede streep (eigen id's: bord.py kent maar één teken en streep)."""
    return [tekst((KOLOM['D'] - 72, R4), '+', GETAL, None, 'links', f'{vv}-plus'),
            lijn((KOLOM['D'] - 80, S2), (KOLOM['E'] + 32, S2), id=f'{vv}-streep2')]


def label(vv, rij, inhoud, verborgen_tot=None, plaatshouder=None):
    """Wat een rij deelproduct is (bv. "3 × 146"), klein en blauw links van de rij."""
    return tekst((24, {3: R3, 4: R4}[rij]), inhoud, 26, KOP, 'links', f'{vv}-label{rij}', verborgen_tot=verborgen_tot,
                 plaatshouder=plaatshouder)


def vraagtekens(vv, rij, y, waarde, sid, kleur=None):
    """Een rij van vier vraagtekens (D H T E) die na stap `sid` de waarde toont: zo verraadt het bord de lengte niet."""
    return getal(str(waarde), y, f'{vv}-{rij}', kleur, breedte=4, verborgen_tot=sid)


# ── Instap: 13 × 152 ────────────────────────────────────────────────────────

IN = maal2(13, 152)
assert IN['d1']['stappen'][2][3] == 1 and IN['product'] == 1976  # onthouden bij 3 × 152
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier, onder elkaar. Kan je dit al? Dan mag je meteen '
              'alleen oefenen.',
              bi.zet(opgave2('i', 13, 152), vraagtekens('i', 'r3', R3, IN['dp1'], 'instap'),
                     vraagtekens('i', 'r4', R4, IN['dp2'], 'instap'), plus_en_streep2('i'),
                     vraagtekens('i', 'uit', R5, IN['product'], 'instap', UITKOMST)),
              doelen=[I2], invul=invul('13 × 152 =', sleutel('1976', IN['product']), []))

# ── Kijk mee: splitsen, en de korte vorm ernaast (4 × 236) ─────────────────

M, A = 4, 236
K = maal(M, A)
H_, T_, E_ = 200, 30, 6
assert H_ + T_ + E_ == A and M * E_ + M * T_ + M * H_ == K['product'] == 944
pE, pT, pH = K['per']['E'], K['per']['T'], K['per']['H']
assert (pE[2], pE[5], pE[6]) == (24, '4', 2) and (pT[2], pT[4], pT[5], pT[6]) == (12, 14, '4', 1)
assert (pH[2], pH[4], pH[5]) == (8, 9, '9')
SCH = 250
assert M * SCH == 1000 and abs(SCH - A) < 25  # 236 ligt dicht bij 250
assert 4 * 6 == 24 and 4 * 30 == 120 and 4 * 200 == 800 and 24 + 120 + 800 == 944
TEL['sommen'].update(['200 + 30 + 6', '4 × 6', '4 × 30', '4 × 200', '24 + 120 + 800', '4 × 250', '120 + 24'])

bk = Bord('k')
doos = lambda i: [rechthoek(24 + 70 * i, 38, 84 + 70 * i, 86, id=f'k-doos{i}'),
                  tekst((54 + 70 * i, 70), nl(A), 24, None, 'midden', f'k-doosgetal{i}')]
k1 = stap('k1', f'In één doos zitten {nl(A)} knikkers. Er zijn {M} dozen. Hoeveel knikkers zijn dat samen? Dat is '
          f'{M} × {nl(A)}: {M} keer {nl(A)}. Eerst schat ik. {nl(A)} ligt dicht bij {SCH}. {M} × {SCH} is makkelijk: '
          f'{M} × {SCH} = {nl(M * SCH)}. Het worden er dus ongeveer {nl(M * SCH)}.',
          bk.zet([el for i in range(M) for el in doos(i)],
                 tekst((24, 128), f'{M} × {nl(A)}', 30, None, 'links', 'k-opdr'),
                 tekst((24, 410), f'Schatting: {M} × {nl(A)} ≈ {M} × {SCH} = {nl(M * SCH)}', 30, CONTROLE, 'links',
                       'k-schat')),
          'Schat eerst', [I2])
k2 = stap('k2', f'Ik splits {nl(A)} in honderdtallen, tientallen en eenheden: {nl(A)} = {H_} + {T_} + {E_}. Elk stuk '
          f'neem ik {M} keer. Ik begin bij de eenheden. {M} × {E_} = {M * E_}. {M} × {T_} = {M * T_}. '
          f'{M} × {H_} = {M * H_}.',
          bk.zet(tekst((24, 172), f'{nl(A)} = {H_} + {T_} + {E_}', 30, None, 'links', 'k-splits'),
                 tekst((24, 216), f'{M} × {E_} = {M * E_}', 30, None, 'links', 'k-pE'),
                 tekst((24, 258), f'{M} × {T_} = {M * T_}', 30, None, 'links', 'k-pT'),
                 tekst((24, 300), f'{M} × {H_} = {M * H_}', 30, None, 'links', 'k-pH')),
          'Splits en vermenigvuldig', [I1])
k3 = stap('k3', f'Nu tel ik de stukken op: {M * E_} + {M * T_} + {M * H_} = {K["product"]}. In {M} dozen zitten '
          f'{K["product"]} knikkers.',
          bk.zet(tekst((24, 352), [(f'{M * E_} + {M * T_} + {M * H_} = ', None), (str(K['product']), UITKOMST)], 30,
                       id='k-som')),
          'Tel de stukken op', [I1])
k4 = stap('k4', f'Dat kan korter, onder elkaar. Rechts schrijf ik {nl(A)} bovenaan. Dat is het vermenigvuldigtal. De '
          f'{M} komt eronder, bij de eenheden. Dat is de vermenigvuldiger. Het maalteken staat links. Eronder trek ik '
          'een streep.',
          bk.zet([tekst((K1[k], Y_KOP), k, KOPGROOTTE, KOP, 'midden', f'k-kop-{k}') for k in 'HTE'],
                 getal_op(A, Y_RIJ1, 'k-a', K1), getal_op(M, Y_RIJ2, 'k-b', K1),
                 tekst((K1['H'] - 72, Y_RIJ2), '×', GETAL, None, 'links', 'k-teken'),
                 lijn((K1['H'] - 80, Y_STREEP), (K1['E'] + 30, Y_STREEP), id='k-streep')),
          'Schrijf onder elkaar', [I2], wijs_naar=(540, 214))
uitk = lambda k, w: tekst((K1[k], Y_UIT), str(w), GETAL, UITKOMST, 'midden', f'k-uit-{k}')
onthk = lambda k, w: tekst((K1[k], Y_HULP), str(w), HULP, LENEN, 'midden', f'k-onth-{k}')
k5 = stap('k5', f'Ik begin rechts, bij de eenheden. {M} × {E_} = {pE[4]}. Ik schrijf {pE[5]} onder de eenheden. De '
          f'{pE[6]} tientallen onthoud ik: ik schrijf een kleine {pE[6]} boven de tientallen. Kijk links: '
          f'{M} × {E_} = {M * E_}. Dat is hetzelfde.',
          bk.zet(onthk('T', pE[6]), uitk('E', pE[5])), 'De eenheden', [I1, I2], wijs_naar=(70, 206))
k6 = stap('k6', f'Nu de tientallen. {M} × {pT[1]} = {pT[2]}. Dat zijn {pT[2]} tientallen. De {pT[3]} die ik onthield, '
          f'tel ik erbij: {pT[2]} + {pT[3]} = {pT[4]}. Ik schrijf {pT[5]} en onthoud {pT[6]} honderdtal: een kleine '
          f'{pT[6]} boven de honderdtallen. Kijk links: {M} × {T_} = {M * T_}, en {M * T_} + {M * E_} = '
          f'{M * T_ + M * E_}. Ook dat zijn 14 tientallen en 4 eenheden.',
          bk.zet(onthk('H', pT[6]), uitk('T', pT[5])), 'De tientallen', [I1, I2], wijs_naar=(80, 248))
assert M * T_ + M * E_ == 144  # 14 tientallen en 4 eenheden: de 4 en de 4 van 944, en 1 honderdtal onthouden
k7 = stap('k7', f'Nu de honderdtallen. {M} × {pH[1]} = {pH[2]}. Plus de {pH[3]} die ik onthield: '
          f'{pH[2]} + {pH[3]} = {pH[4]}. Ik schrijf {pH[5]}. Het product is {K["product"]}, net als links. En het '
          f'ligt dicht bij mijn schatting {nl(M * SCH)}.',
          bk.zet(uitk('H', pH[5]),
                 tekst((24, 462), f'{K["product"]} ligt dicht bij {nl(M * SCH)}.', 30, CONTROLE, 'links', 'k-dicht')),
          'De honderdtallen', [I2])
k8 = stap('k8', 'Kijk naar de kleine 2 boven de tientallen. Even nadenken voor we verder gaan.', [], doelen=[I1],
          wijs_naar=(480, 100), keuze=keuze(
              'Waarom tel je de kleine 2 erbij, en vermenigvuldig je ze niet met 4?', [
                  ('Omdat de 2 een klein getal is, kleiner dan 10.',
                   'Nee. Ook een groot onthouden cijfer tel je erbij. Het gaat niet om hoe groot het is.', False),
                  ('Omdat de 2 bij de 3 hoort: je rekent 4 × 5.',
                   'Nee. Dan reken je 4 × 5 = 20 tientallen. Dat is te veel: de 2 tientallen zijn al vermenigvuldigd.',
                   False),
                  ('Omdat de 2 tientallen al uit 4 × 6 = 24 komen.',
                   'Juist. 4 × 6 = 24: dat zijn 2 tientallen en 4 eenheden. Die 2 tientallen moeten er alleen nog bij. '
                   'Links zie je het ook: 24 + 120 = 144.', True),
                  ('Omdat je bij maal altijd ook iets optelt.',
                   'Nee. Je telt alleen op wat je onthield. Is er niets onthouden, dan tel je niets op.', False),
              ]), klasmoment='Overleg met je buur: waarom tel je de 2 erbij? Steek daarna je vinger op.')
assert M * (pT[1] + pT[3]) == 20 and M * E_ + M * T_ == 144
kijk = fase('kijk', 'kijk', 'Kijk mee: splitsen en onder elkaar', [k1, k2, k3, k4, k5, k6, k7, k8])

# ── Kijk mee: twee cijfers (23 × 146) ───────────────────────────────────────

V, B = 23, 146
W = maal2(V, B)
w1, w2 = W['d1']['per'], W['d2']['per']
assert W['dp1'] == 438 and W['dp2'] == 2920 and W['product'] == 3358 and W['hulp'] == {'D': 1}
assert (w1['E'][4], w1['E'][6], w1['T'][4], w1['T'][6], w1['H'][4]) == (18, 1, 13, 1, 4)
assert (w2['E'][4], w2['E'][6], w2['T'][4], w2['T'][6], w2['H'][4]) == (12, 1, 9, 0, 2)
assert 20 * 150 == 3000 and abs(3358 - 3000) < 400
TEL['sommen'].update(['20 + 3', '20 × 146', '20 × 150'])
bm = Bord('m')
m1 = stap('m1', f'Nu een vermenigvuldiger van twee cijfers: {V} × {B}. Eerst schat ik: {V} ligt dicht bij 20, {B} '
          f'dicht bij 150. 20 × 150 = {nl(20 * 150)}. Dan splits ik {V} = 20 + 3. Ik reken eerst 3 × {B}, dan '
          f'20 × {B}, en tel die twee op. Ik schrijf {B} bovenaan en {V} eronder.',
          bm.zet(tekst((24, KOP2), f'{V} × {B}', 30, None, 'links', 'm-opdr'),
                 tekst((24, R1), f'{V} = 20 + 3', 30, KOP, 'links', 'm-splits'), opgave2('m', V, B),
                 tekst((24, 464), f'Schatting: {V} × {B} ≈ 20 × 150 = {nl(20 * 150)}', 30, CONTROLE, 'links',
                       'm-schat')),
          'Twee cijfers', [I1, I2])
m2 = stap('m2', f'Eerst maal ik met de 3 van {V}: 3 × {B}. 3 × 6 = 18: ik schrijf 8 en onthoud 1. 3 × 4 = 12, en '
          f'12 + 1 = 13: ik schrijf 3 en onthoud 1. 3 × 1 = 3, en 3 + 1 = 4. Dat is het eerste deelproduct: {W["dp1"]}.',
          bm.zet(hulpcijfer(1, 'T', 'm-h1-T', y=HULP2), hulpcijfer(1, 'H', 'm-h1-H', y=HULP2),
                 getal(W['dp1'], R3, 'm-r3'), label('m', 3, f'3 × {B}')),
          'Maal 3', [I2])
m3 = stap('m3', f'Nu maal ik met de 2 van {V}. De kleine cijfers van daarnet veeg ik uit. Op papier streep je ze door. '
          f'Kijk naar de 2 van {V}: ze staat bij de tientallen. Ze is dus 20. Ik reken 20 × {B}. Dat is 10 keer zoveel als 2 × {B}. Daarom schrijf ik '
          'eerst een 0 bij de eenheden. Zo schuift alles een plaats naar links.',
          bm.zet(*bm.weg(label('m', 4, f'20 × {B}'), ['m-h1-T', 'm-h1-H']),
                 tekst((KOLOM['E'], R4), '0', GETAL, None, 'midden', 'm-r4-E'),
                 cirkel((KOLOM['E'], R4 - 16), 26, KIJK, id='m-nul')),
          'Eerst een 0', [I1], wijs_naar=(370, 190))
m4 = stap('m4', f'Nu 2 × {B}, voor de 0. 2 × 6 = 12: ik schrijf 2 naast de 0 en onthoud 1. 2 × 4 = 8, en '
          f'8 + 1 = 9. 2 × 1 = 2. Het tweede deelproduct is {nl(W["dp2"])}.',
          bm.zet(*bm.weg(hulpcijfer(1, 'T', 'm-h2-T', y=HULP2), ['m-nul']),
                 [tekst((KOLOM[k], R4), c, GETAL, None, 'midden', f'm-r4-{k}') for k, c in zip('DHT', '292')]),
          'Maal 20', [I2])
m5 = stap('m5', f'Nu tel ik de twee deelproducten op. De kleine 1 boven {B} veeg ik eerst uit. 8 + 0 = 8. 3 + 2 = 5. '
          f'4 + 9 = 13: ik schrijf 3 en onthoud 1, klein boven de 2 van {nl(W["dp2"])}. 2 + 1 = 3. Dus '
          f'{V} × {B} = {nl(W["product"])}. Dat ligt in de buurt van mijn schatting {nl(20 * 150)}.',
          bm.zet(*bm.weg(plus_en_streep2('m')[0], ['m-h2-T']), plus_en_streep2('m')[1], hulpcijfer(1, 'D', 'm-hp-D', y=HULP_PLUS),
                 getal(W['product'], R5, 'm-uit', UITKOMST)),
          'Tel op', [I2])
assert W['dp1'] + W['dp2'] == W['product'] and 3 * B + 20 * B == V * B
m6 = stap('m6', 'Kijk nog eens naar de 0 op de tweede rij.', [], doelen=[I1], wijs_naar=(430, 330), waarom=waarom(
    'Waarom schrijf je een 0 voor je met de 2 vermenigvuldigt?',
    f'De 2 van {V} staat bij de tientallen: ze is 20. 20 × {B} = {nl(20 * B)}, niet {2 * B}. Door de 0 schuiven de cijfers een '
    'plaats naar links, naar de kolom waar ze horen. Zonder 0 is het tweede deelproduct 10 keer te klein.'))
twee = fase('twee', 'kijk', 'Kijk mee: twee cijfers', [m1, m2, m3, m4, m5, m6])

# ── Doe mee ─────────────────────────────────────────────────────────────────

D = maal(4, 306)
dE, dT, dH = D['per']['E'], D['per']['T'], D['per']['H']
assert D['product'] == 1224 and (dE[5], dE[6]) == ('4', 2) and (dT[4], dT[5], dT[6]) == (2, '2', 0) and dH[5] == '12'
bd = Bord('d')
d1 = stap('d1', 'Een nieuwe som: 4 × 306. Schat eerst zelf. 306 ligt dicht bij 300.',
          bd.zet(tekst((24, 62), '4 × 306', 30, None, 'links', 'd-opdr'),
                 tekst((24, 420), 'Schatting: 4 × 300 = 1 200', 30, CONTROLE, 'links', 'd-schat', verborgen_tot='d1',
                       plaatshouder='Schatting: 4 × 300 = ?')),
          'Schat eerst', [I2],
          invul=invul('4 × 300 =', sleutel('1200', 4 * 300), [
              'Hoeveel is 4 × 3?',
              '300 is 3 honderdtallen. Hoeveel honderdtallen is 4 keer 3 honderdtallen?',
              '4 × 300 = 1 200.'], [
              gekend('120', 4 * 30, 'Dat is 4 × 30. Maar je rekent met 300: dat zijn honderdtallen, geen tientallen.'),
              gekend('1224', 4 * 306, 'Dat is het precieze product. Bij een schatting reken je met het ronde getal 300.')]))
TEL['sommen'].add('4 × 300')  # de schatting 4 × 300 = 1 200
d2 = stap('d2', 'Ik schrijf de som onder elkaar. De eenheden doe ik nog voor. 4 × 6 = 24. Ik schrijf 4 en onthoud 2: '
          'een kleine 2 boven de tientallen.',
          bd.zet(opgave1('d', 4, 306), hulpcijfer(dE[6], 'T', 'd-onth-T'),
                 tekst((KOLOM['E'], Y_UIT), dE[5], GETAL, UITKOMST, 'midden', 'd-uit-E')),
          'De eenheden', [I2], wijs_naar=(370, 100))
d3 = stap('d3', 'Nu jij. De tientallen. Kijk goed naar het cijfer bovenaan en naar de kleine 2.',
          bd.zet(tekst((KOLOM['T'], Y_UIT), dT[5], GETAL, UITKOMST, 'midden', 'd-uit-T', verborgen_tot='d3')),
          'De tientallen', [I1, I2],
          invul=invul('Welk cijfer schrijf je onder de tientallen?', sleutel('2', dT[5]), [
              'Hoeveel is 4 × 0? Kijk ook naar de kleine 2.',
              '4 × 0 = 0. Wat staat er klein boven de 0? Tel dat erbij.',
              '0 + 2 = 2. Schrijf 2 onder de tientallen.'], [
              gekend('0', maal(4, 306, 'nul')['per']['T'][5], 'Je rekende 4 × 0 = 0, maar je vergat de kleine 2. '
                     'Ook bij een 0 tel je erbij wat je onthield.'),
              gekend('8', maal(4, 306, 'mee')['per']['T'][4], 'Je vermenigvuldigde de kleine 2 mee: 4 × 2 = 8. Maar '
                     'de 2 tientallen komen uit 4 × 6 = 24. Ze zijn al vermenigvuldigd. Tel ze alleen erbij.')],
              na_juist='Er is niets te onthouden: 2 is minder dan 10.'),
          klasmoment='Schrijf op je wisbordje welk cijfer onder de tientallen komt. Steek je wisbordje omhoog.')
d4 = stap('d4', 'Bij de tientallen was er niets te onthouden. Nu de honderdtallen. Links van de 3 staat geen cijfer '
          'meer.',
          bd.zet([tekst((KOLOM[k], Y_UIT), c, GETAL, UITKOMST, 'midden', f'd-uit-{k}', verborgen_tot='d4')
                  for k, c in zip('DH', dH[5])]),
          'De honderdtallen', [I2],
          invul=invul('Welk getal schrijf je onder de H en de D? Typ het hele getal.', sleutel('12', dH[5]), [
              'Hoeveel is 4 × 3? Staat er een klein cijfer boven de 3?',
              'Er staat niets boven de 3: je telt niets op. Links van de 3 staat geen cijfer meer: je onthoudt niets.',
              '4 × 3 = 12. Links van de 3 staat geen cijfer meer. Schrijf het hele getal 12: de 2 onder de H, de 1 onder '
              'de D.'], [
              gekend('2', dH[4] % 10, 'Je schreef alleen het laatste cijfer. Links van de 3 staat geen cijfer meer: '
                     'er is niets om het andere cijfer bij te onthouden. Schrijf het hele getal.'),
              gekend('14', 4 * 3 + 2, 'Je telde de kleine 2 nog eens. Die heb je al gebruikt bij de tientallen. '
                     'Hier is het gewoon 4 × 3.'),
              gekend('1224', D['product'], 'Je typte het hele product. Typ hier alleen wat onder de H en de D komt.')],
              na_juist='12 honderdtallen is 1 duizendtal en 2 honderdtallen. Het product 1 224 ligt dicht bij je '
                       'schatting.'))
assert maal(4, 306, 'overslaan')['product'] == 144 and maal(4, 306, 'vergeten')['product'] == 1204

E2 = maal2(34, 152)
assert E2['dp1'] == 608 and E2['dp2'] == 4560 and E2['product'] == 5168 and E2['hulp'] == {'D': 1}
d5 = stap('d5', 'Een nieuwe som: 34 × 152. Ik schrijf ze onder elkaar. Nu jij: eerst maal je met de 4 van 34, '
          '4 × 152. Reken op papier.',
          bd.zet(*bd.leeg(tekst((24, KOP2), '34 × 152', 30, None, 'links', 'e-opdr')), opgave2('e', 34, 152),
                 label('e', 3, '4 × 152'), vraagtekens('e', 'r3', R3, E2['dp1'], 'd5')),
          'Maal 4', [I2],
          invul=invul('Wat is 4 × 152? Dat is het eerste deelproduct.', sleutel('608', 4 * 152), [
              'Begin bij de eenheden: hoeveel is 4 × 2?',
              '4 × 2 = 8. Dan 4 × 5 = 20: schrijf 0 en onthoud 2.',
              '4 × 1 = 4, en 4 + 2 = 6. Het eerste deelproduct is 608.'], [
              gekend('408', maal(4, 152, 'vergeten')['product'], 'Je vergat te onthouden. 4 × 5 = 20: schrijf 0 en '
                     'onthoud 2. Tel die 2 erbij bij de honderdtallen.'),
              gekend('1208', maal(4, 152, 'mee')['product'], 'Je vermenigvuldigde het onthouden cijfer mee. Reken '
                     'eerst 4 × 1, en tel daarna de 2 erbij.')]))
d6 = stap('d6', 'Nu de 3 van 34. Wat is die 3 waard? Wat schrijf je dan eerst op de tweede rij?',
          bd.zet(label('e', 4, '30 × 152', verborgen_tot='d6', plaatshouder='? × 152'),
                 tekst((KOLOM['E'], R4), '0', GETAL, None, 'midden', 'e-r4-E', verborgen_tot='d6')),
          'Eerst een 0', [I1],
          invul=invul('Welk cijfer schrijf je eerst onder de eenheden, op de tweede rij?', sleutel('0', 0), [
              'Bij welke kolom staat de 3 van 34? Wat is ze dus waard?',
              'De 3 staat bij de tientallen van 34: ze is 30. Je rekent 30 × 152.',
              '30 × 152 is 10 keer zoveel als 3 × 152. Daarom schrijf je eerst een 0.'], [
              gekend('6', 3 * 2, 'Je rekende meteen 3 × 2. Maar de 3 van 34 is 30. Wat schrijf je daarom eerst?')]),
          klasmoment='Steek je duim op als je weet welk cijfer er eerst komt. Zeg het samen.')
d7 = stap('d7', 'Ja, eerst een 0. Reken nu 3 × 152 en schrijf het voor de 0.',
          bd.zet([tekst((KOLOM[k], R4), c, GETAL, None, 'midden', f'e-r4-{k}', verborgen_tot='d7')
                  for k, c in zip('DHT', str(E2['dp2'])[:3])]),
          'Maal 30', [I2],
          invul=invul('Wat is 30 × 152? Typ het hele getal, met de 0.', sleutel('4560', 30 * 152), [
              'Reken eerst 3 × 152. Begin met 3 × 2.',
              'Reken kolom per kolom: 3 × 2, dan 3 × 5 met onthouden, dan 3 × 1. Zet het voor de 0.',
              '3 × 152 = 456. Met de 0 erachter: 4 560.'], [
              gekend('456', 3 * 152, 'Dat is 3 × 152. Maar je rekent 30 × 152. Vergeet de 0 niet.'),
              gekend('3560', maal(3, 152, 'vergeten')['product'] * 10, 'Je vergat te onthouden. 3 × 5 = 15: schrijf 5 '
                     'en onthoud 1. Tel die 1 erbij bij de honderdtallen.')]))
d8 = stap('d8', 'Tel nu de twee deelproducten op.',
          bd.zet(plus_en_streep2('e'), vraagtekens('e', 'uit', R5, E2['product'], 'd8', UITKOMST)),
          'Tel op', [I2],
          invul=invul('608 + 4 560 =', sleutel('5168', E2['product']), [
              'Begin bij de eenheden: 8 + 0. Dan de tientallen: 0 + 6.',
              '8 + 0 = 8. 0 + 6 = 6. 6 + 5 = 11: schrijf 1 en onthoud 1.',
              '4 + 1 = 5. Dus 34 × 152 = 5 168.'], [
              gekend('4168', optel(608, 4560, vergeet=True)['som'], 'Je vergat te onthouden. Bij de honderdtallen is '
                     '6 + 5 = 11: schrijf 1 en tel de 1 mee bij de duizendtallen.'),
              gekend('1064', maal2(34, 152, 'nul')['product'], 'Je telde 608 + 456 op. Het tweede deelproduct is '
                     '4 560, met de 0.')],
              na_juist='34 × 152 = 5 168.'))
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7, d8])

# ── Zoek de fout: Lien vergeet de 0 bij 31 × 246 ────────────────────────────

F = maal2(31, 246)
LIEN = maal2(31, 246, 'nul')
assert F['dp1'] == 246 and F['dp2'] == 7380 and F['product'] == 7626
assert LIEN['dp2'] == 738 and LIEN['product'] == 984 and 246 + 738 == 984
assert F['d2']['per']['E'][4] == 18 and F['d2']['per']['T'][4] == 13  # Lien onthield wel goed bij 3 × 246
assert 30 * 250 == 7500
TEL['sommen'].update(['246 + 738', '30 × 250', '30 × 246'])  # Liens optelling, de schatting, de juiste rij
bf = Bord('f')
f1 = stap('f1', 'Lien rekende 31 × 246. Lees haar werk op het bord. Zij kwam 984 uit.',
          bf.zet(tekst((24, KOP2), 'Zo rekende Lien:', 28, None, 'links', 'f-titel'), opgave2('f', 31, 246),
                 getal(LIEN['dp1'], R3, 'f-r3'), getal(LIEN['dp2'], R4, 'f-r4'), plus_en_streep2('f'),
                 getal(LIEN['product'], R5, 'f-lien')),
          doelen=[I2], wijs_naar=(370, 330))
f2 = stap('f2', 'Lien maakte één fout.', [], doelen=[I1, I2], keuze=keuze('Welke fout maakte Lien?', [
    ('Ze vergat te onthouden bij 3 × 246.',
     'Nee. Bij 3 × 246 onthield ze goed: 3 × 6 = 18, ze schreef 8 en onthield 1. Daarna 3 × 4 = 12, en 12 + 1 = 13.',
     False),
    ('Ze vergat de 0 op de tweede rij.',
     'Juist! De 3 van 31 staat bij de tientallen: ze is 30. 30 × 246 = 7 380. Lien schreef 738, een plaats te ver naar rechts. Met een '
     'schatting had ze het gezien: 30 × 250 = 7 500, en 984 is veel kleiner.', True),
    ('Ze telde de twee rijen fout op.',
     'Nee. 246 + 738 = 984, dat klopt. De fout zit in de tweede rij.', False),
    ('Ze begon met de 3 in plaats van met de 1.',
     'Nee. Ze begon goed: eerst maal 1, de eenheden van 31. 1 × 246 = 246.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
f3 = stap('f3', 'Reken nu zelf de juiste uitkomst. Denk aan de 0.',
          bf.zet(*bf.leeg(tekst((24, KOP2), 'Zo is het juist:', 28, None, 'links', 'g-titel')), opgave2('g', 31, 246),
                 label('g', 3, '1 × 246'), label('g', 4, '30 × 246'),
                 vraagtekens('g', 'r3', R3, F['dp1'], 'f3'), vraagtekens('g', 'r4', R4, F['dp2'], 'f3'),
                 plus_en_streep2('g'), vraagtekens('g', 'uit', R5, F['product'], 'f3', UITKOMST)),
          'Verbeter de som', [I2],
          invul=invul('31 × 246 =', sleutel('7626', F['product']), [
              'Eerst maal 1, de eenheden van 31: 1 × 246 = 246. Wat is dan 30 × 246?',
              'Schrijf eerst een 0. 3 × 246 = 738, dus 30 × 246 = 7 380.',
              'Tel op: 246 + 7 380 = 7 626.'], [
              gekend('984', LIEN['product'], 'Dat is de uitkomst van Lien. Je vergat de 0 op de tweede rij.'),
              gekend('6526', 246 + maal(3, 246, 'vergeten')['product'] * 10, 'Je vergat te onthouden bij 3 × 246. '
                     '3 × 6 = 18: schrijf 8 en onthoud 1.'),
              gekend('7526', optel(246, 7380, vergeet=True)['som'], 'Je vergat te onthouden bij het optellen. '
                     '4 + 8 = 12: schrijf 2 en tel de 1 mee bij de honderdtallen.')]))
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ───────────────────────────────

ba = Bord('a')


def alleen1(nr, m, a, uitleg, hints, fouten, na_juist=None):
    """Een opgave met één cijfer als vermenigvuldiger: koppen D H T E en vier vraagtekens."""
    r = maal(m, a)
    vv = sid = f'a{nr}'
    teken = [*opgave1(vv, m, a), *vraagtekens(vv, 'uit', Y_UIT, r['product'], sid, UITKOMST)]
    if nr > 1:
        ba.leeg(teken[0])
    return stap(sid, uitleg, ba.zet(teken), 'Reken alleen', [I2], invul=invul(
        f'{m} × {nl(a)} =', sleutel(str(r['product']), m * a), hints, fouten, True, na_juist)), r


def alleen2(nr, v, a, uitleg, hints, fouten, na_juist=None):
    """Een opgave met twee cijfers: drie rijen van vier vraagtekens, die na het oplossen de uitwerking tonen."""
    r = maal2(v, a)
    vv = sid = f'a{nr}'
    teken = [*opgave2(vv, v, a), *vraagtekens(vv, 'r3', R3, r['dp1'], sid), *vraagtekens(vv, 'r4', R4, r['dp2'], sid),
             *plus_en_streep2(vv), *vraagtekens(vv, 'uit', R5, r['product'], sid, UITKOMST)]
    ba.leeg(teken[0])
    return stap(sid, uitleg, ba.zet(teken), 'Reken alleen', [I2], invul=invul(
        f'{v} × {nl(a)} =', sleutel(str(r['product']), v * a), hints, fouten, True, na_juist)), r


a1, R1_ = alleen1(1, 6, 487, 'Nu reken je helemaal alleen. Schrijf de som op papier, onder elkaar. Kies eerst hoe zeker '
                  'je bent.', [
                      'Begin bij de eenheden: hoeveel is 6 × 7?',
                      '6 × 7 = 42: schrijf 2 en onthoud 4. Dan 6 × 8 = 48, en 48 + 4 = 52.',
                      'Schrijf 2 en onthoud 5. Dan 6 × 4 = 24, en 24 + 5 = 29. Het product is 2 922.'], [
                      gekend('2482', maal(6, 487, 'vergeten')['product'], 'Je vergat te onthouden. 6 × 7 = 42: schrijf '
                             '2 en onthoud 4. Tel die 4 erbij bij de tientallen.'),
                      gekend('6622', maal(6, 487, 'mee')['product'], 'Je vermenigvuldigde het onthouden cijfer mee. '
                             'Tel het alleen erbij: 6 × 8 = 48, en 48 + 4 = 52.')],
                  'Je onthield twee keer: eerst 4, daarna 5.')
assert [s[6] for s in R1_['stappen'][:2]] == [4, 5] and R1_['product'] >= 1000  # twee keer onthouden, een plaats meer

a2, R2_ = alleen1(2, 5, 1608, 'Nog een opgave. Let op de 0 in 1 608.', [
    'Begin bij de eenheden: hoeveel is 5 × 8?',
    '5 × 8 = 40: schrijf 0 en onthoud 4. Bij de 0: 5 × 0 = 0, en 0 + 4 = 4.',
    'Honderdtallen: 5 × 6 = 30, schrijf 0 en onthoud 3. Duizendtallen: 5 × 1 = 5, en 5 + 3 = 8.'], [
    gekend('840', maal(5, 1608, 'overslaan')['product'], 'Je sloeg de kolom met de 0 over. Ook daar schrijf je iets: '
           '5 × 0 = 0, en de 4 die je onthield komt erbij.'),
    gekend('8000', maal(5, 1608, 'nul')['product'], 'Bij de 0 vergat je het onthouden cijfer. 5 × 0 = 0, maar de 4 '
           'komt erbij: 0 + 4 = 4.')],
    'Bij de 0 schreef je het onthouden cijfer: 5 × 0 + 4 = 4.')
assert R2_['per']['T'][1] == 0 and R2_['per']['T'][5] == '4' and len(str(1608)) == 4

a3, R3_ = alleen2(3, 21, 312, 'Nu een vermenigvuldiger van twee cijfers. Denk aan de 0.', [
    'Eerst maal 1, de eenheden van 21: hoeveel is 1 × 312?',
    'Dan maal 20: schrijf eerst een 0, en reken dan 2 × 312 = 624.',
    'Tel de deelproducten op: 312 + 6 240 = 6 552.'], [
    gekend('936', maal2(21, 312, 'nul')['product'], 'Je vergat de 0 op de tweede rij. De 2 van 21 is 20: '
           '20 × 312 = 6 240, niet 624.')],
    'Hier moest je nergens onthouden.')
assert all(s[6] == 0 for s in R3_['d1']['stappen'] + R3_['d2']['stappen']) and not R3_['hulp']  # nergens onthouden

a4, R4_ = alleen2(4, 27, 358, 'De laatste opgave. Reken rustig, rij per rij.', [
    'Eerst maal 7, de eenheden van 27: hoeveel is 7 × 358? Begin met 7 × 8.',
    '7 × 358 = 2 506. Dan maal 20: schrijf een 0, en reken 2 × 358.',
    '20 × 358 = 7 160. Tel op: 2 506 + 7 160 = 9 666.'], [
    gekend('3222', maal2(27, 358, 'nul')['product'], 'Je vergat de 0 op de tweede rij. De 2 van 27 is 20: '
           '20 × 358 = 7 160, niet 716.'),
    gekend('8116', maal2(27, 358, 'vergeten')['product'], 'Je vergat te onthouden. 7 × 8 = 56: schrijf 6 en '
           'onthoud 5. Ook bij 2 × 358 en bij het optellen moet je onthouden.')],
    'Je product ligt net onder 10 000.')
assert R4_['d1']['stappen'][0][6] == 5 and R4_['d2']['stappen'][0][6] == 1 and R4_['product'] < 10_000
TEL['sommen'].update(['2 × 312', '7 × 358', '20 × 358', '20 × 312'])  # sommen in hints en uitleg
assert 2 * 312 == 624 and 7 * 358 == 2506 and 20 * 358 == 7160

REGELS = ['1. Schat eerst.', '2. Begin rechts, bij de eenheden.', '3. 10 of meer? Schrijf het laatste cijfer.',
          'Onthoud het andere cijfer boven de kolom links.', '4. Tel het onthouden cijfer erbij.',
          'Vermenigvuldig het niet mee.', '5. Helemaal links schrijf je het hele getal.',
          '6. Twee cijfers, zoals 23? Eerst maal de 3.', 'Dan maal de 2, dat is 20: eerst een 0.',
          '7. Tel de deelproducten op.']
t_teken = [tekst((24 if r[0].isdigit() else 56, 62 + 45 * i), r, 28, None, 'links', f't-{i}')
           for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo vermenigvuldig je onder elkaar. Lees de stappen nog eens. Kan je ze zeggen zonder te kijken?',
          ba.zet(t_teken), 'Terugblik', [I1, I2])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Cijferend vermenigvuldigen',
          'Ik vermenigvuldig onder elkaar met een getal van één of twee cijfers, tot 10 000. Ik weet waarom ik '
          'onthoud, en waarom ik op de tweede rij eerst een 0 schrijf.', [
              ('vermenigvuldigtal', 'Het getal dat je een aantal keer neemt. In 4 × 236 is 236 het vermenigvuldigtal. '
                                    'Onder elkaar staat het bovenaan.'),
              ('vermenigvuldiger', 'Hoeveel keer je het neemt. In 4 × 236 is 4 de vermenigvuldiger. Onder elkaar '
                                   'staat hij eronder.'),
              ('product', 'De uitkomst van een vermenigvuldiging. 4 × 236 = 944: het product is 944.'),
              ('deelproduct', 'Een stuk van het product. Bij 23 × 146 zijn 3 × 146 en 20 × 146 de deelproducten. '
                              'Samen zijn ze het product.'),
              ('splitsen', 'Een getal in stukken verdelen. 236 = 200 + 30 + 6.'),
              ('eenheden', 'Het cijfer helemaal rechts. In 236 zijn er 6 eenheden.'),
              ('tientallen', 'Groepjes van 10. In 236 zijn er 3 tientallen: dat is 30.'),
              ('honderdtallen', 'Groepjes van 100. In 236 zijn er 2 honderdtallen: dat is 200.'),
              ('duizendtallen', 'Groepjes van 1 000. In 1 608 is er 1 duizendtal: dat is 1 000.'),
              ('kolom', 'De cijfers die onder elkaar staan. Elke kolom is één plaats: E, T, H of D.'),
              ('onthouden', 'Is het 10 of meer, dan schrijf je het laatste cijfer. Het andere cijfer schrijf je '
                            'klein boven de volgende kolom. Daar tel je het erbij.'),
              ('cijferen', 'Rekenen met de getallen onder elkaar, kolom per kolom, van rechts naar links.'),
              ('schatten', 'Snel rekenen met ronde getallen. Zo weet je ongeveer hoeveel het wordt. Het teken ≈ '
                           'betekent "is ongeveer".'),
          ], instap, [kijk, twee, doe, fout, alleen])

# ── Controle van het bord: de getallen en uitkomsten per opgave, zoals ze getekend staan ──


def eindstand(stappen):
    """Elke tekst met een id zoals hij getekend werd (de laatste versie telt)."""
    uit = {}
    for s in stappen:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees(st, vv, kolommen='DHTE'):
    return int(''.join(st.get(f'{vv}-{k}', '') for k in kolommen).strip() or 0)


# Eén cijfer: (stappen, voorvoegsel, vermenigvuldiger, vermenigvuldigtal, product op het bord)
for stappen, vv, m, a in [(kijk['stappen'], 'k', 4, 236), (doe['stappen'][:4], 'd', 4, 306),
                          ([a1], 'a1', 6, 487), ([a2], 'a2', 5, 1608)]:
    st = eindstand(stappen)
    assert (lees(st, f'{vv}-a'), lees(st, f'{vv}-b'), lees(st, f'{vv}-uit')) == (a, m, m * a), f'bord {vv}'
    TEL['bord'] += 1
# Twee cijfers: ook de deelproducten.
for stappen, vv, v, a in [([instap], 'i', 13, 152), (twee['stappen'], 'm', 23, 146), (doe['stappen'][4:], 'e', 34, 152),
                          (fout['stappen'], 'g', 31, 246), ([a3], 'a3', 21, 312), ([a4], 'a4', 27, 358)]:
    st = eindstand(stappen)
    r = maal2(v, a)
    assert (lees(st, f'{vv}-a'), lees(st, f'{vv}-b'), lees(st, f'{vv}-r3'), lees(st, f'{vv}-r4'),
            lees(st, f'{vv}-uit')) == (a, v, r['dp1'], r['dp2'], v * a), f'bord {vv}'
    TEL['bord'] += 1
st = eindstand(fout['stappen'][:1])
assert (lees(st, 'f-a'), lees(st, 'f-b'), lees(st, 'f-r3'), lees(st, 'f-r4'), lees(st, 'f-lien')) == \
    (246, 31, 246, 738, 984)
TEL['bord'] += 1
# De kleine onthouden cijfers, zoals ze getekend staan.
st = eindstand(kijk['stappen'])
assert (st['k-onth-T'], st['k-onth-H']) == (str(pE[6]), str(pT[6])) == ('2', '1')
st = eindstand(twee['stappen'])
assert (st['m-h1-T'], st['m-h1-H'], st['m-h2-T'], st['m-hp-D']) == \
    (str(w1['E'][6]), str(w1['T'][6]), str(w2['E'][6]), str(W['hulp']['D'])) == ('1', '1', '1', '1')
st = eindstand(doe['stappen'])
assert st['d-onth-T'] == str(dE[6]) == '2'
# De splitsing links in Kijk mee.
st = eindstand(kijk['stappen'])
assert (st['k-pE'], st['k-pT'], st['k-pH']) == ('4 × 6 = 24', '4 × 30 = 120', '4 × 200 = 800')

n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {len(TEL["sommen"])} verschillende sommen (de cijferende kolom per kolom), {TEL["sleutels"]} antwoordsleutels, '
      f'{TEL["fouten"]} gekende fouten en {TEL["bord"]} opgaven op het bord; {n} bordelementen in de veilige zone. '
      f'Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
