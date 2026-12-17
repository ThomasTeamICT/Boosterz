"""Generator van de bordles "Cijferend delen" (5de en 6de leerjaar, ODS_3407: 2.2.19, 2.2.20, 2.2.23).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/cijferend-delen.py
Schrijft public/basis/bordlessen/cijferend-delen.json. Verantwoording: tools/basis/bordlessen/cijferend-delen.md.

Notatie (één vorm, de hele les): het deeltal links met de koppen (D) H T E erboven, een verticale streep, de deler rechts
ervan, een horizontale streep onder de deler en het quotiënt eronder, met zijn eigen koppen (D) H T E. Onder het deeltal
telkens wat je aftrekt (met een minteken en een streep), wat overblijft, en het volgende cijfer dat zakt (met een oranje
pijl). Een rest 0 vooraan schrijf je niet (na 8 − 8 staat er alleen het cijfer dat zakt). Kan je een deel niet verdelen
(2 : 4), dan komt er 0 in het quotiënt en zakt meteen het volgende cijfer erbij, zonder een rij "− 0".

Bouwstenen die niet in bord.py zitten (want de staartdeling heeft een eigen rooster), staan hieronder onder "Het rooster
van de staartdeling": eigen kolommen links (deeltal) en rechts (quotiënt), rijen op vaste hoogtes, het minteken en de
streep per aftrekrij, de pijl van een cijfer dat zakt, een gele kader om wat je verdeelt, en een tafel van de deler.
"""

import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, KIJK, KOP, LENEN, UITKOMST,
    Bord, controleer_veilig, fase, invul, keuze, les, lijn, nl, pijl, rechthoek, schrijf, stap, tekst, waarom,
)

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'cijferend-delen.json'
TEL = {'delingen': 0, 'controles': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0, 'tafels': 0}

# ── Het rooster van de staartdeling ─────────────────────────────────────────

ORDE = 'DHTE'
L = {'D': 90, 'H': 150, 'T': 210, 'E': 270}       # kolommen van het deeltal (60 uit elkaar)
Q = {'D': 360, 'H': 420, 'T': 480, 'E': 540}      # kolommen van het quotiënt (60 uit elkaar)
STREEP_X = 312                                     # de verticale streep tussen deeltal en deler
DELER_X = 334                                      # de deler, links uitgelijnd
RIJ = [118 + 52 * i for i in range(7)]             # basislijn van de rijen onder het deeltal (rij 0 is het deeltal)
Y_KOP_L, Y_KOP_Q, Y_Q = 62, 176, 228               # koppen links, koppen van het quotiënt, het quotiënt
CIJFER, KOPG = 46, 28


def kolommen_van(n):
    """De kolommen die een getal inneemt, rechts tegen E. Voorbeeld: kolommen_van(936) -> 'HTE'."""
    return ORDE[len(ORDE) - len(str(n)):]


def rechts(n, kol):
    """De cijfers van n, rechts uitgelijnd tegen kolom `kol`. Voorbeeld: rechts(12, 'T') -> {'H': '1', 'T': '2'}."""
    s = str(n)
    eind = ORDE.index(kol)
    assert eind + 1 >= len(s), f'{n} past niet links van kolom {kol}'
    return {ORDE[eind - len(s) + 1 + i]: c for i, c in enumerate(s)}


def plan(a, b, getekend=True):
    """Cijferend delen zoals het op het bord staat. Geeft de stappen (per cijfer van het quotiënt: kolom, wat je
    verdeelt, het cijfer, wat je aftrekt, de rest, waar het volgende cijfer zakt) en de rijen (rij -> {kolom: cijfer})."""
    cijfers, kols = str(a), kolommen_van(a)
    n = 1
    while int(cijfers[:n]) < b:
        n += 1
    cur, kol, rij = int(cijfers[:n]), kols[n - 1], 0
    rijen = {0: dict(zip(kols, cijfers))}
    stappen, i = [], n
    while True:
        q = cur // b
        p, rest = q * b, cur - q * b
        assert 0 <= q <= 9 and p + rest == cur and 0 <= rest < b, f'{a} : {b}: stap bij {kol} klopt niet'
        st = {'kol': kol, 'deel': cur, 'q': q, 'product': p, 'rest': rest, 'deel_rij': rij}
        laatste = i == len(cijfers)
        if q > 0:
            st['aftrek_rij'] = rij + 1
            rijen[rij + 1] = rechts(p, kol)
            rijen[rij + 2] = rechts(rest, kol) if (rest > 0 or laatste) else {}
            rij += 2
        else:
            assert stappen, f'{a} : {b}: de eerste stap mag geen 0 geven'
        st['rest_rij'] = rij
        stappen.append(st)
        if laatste:
            break
        kol = kols[i]
        rijen[rij][kol] = cijfers[i]
        st['zakt'] = (kol, rij)
        cur, i = rest * 10 + int(cijfers[i]), i + 1
    # Geen nul vooraan in een rij (behalve een rest 0 helemaal op het einde).
    for r, cs in rijen.items():
        tekst_rij = ''.join(cs[k] for k in ORDE if k in cs)
        assert tekst_rij == '' or tekst_rij == '0' or tekst_rij[0] != '0', f'{a} : {b}: rij {r} begint met 0'
    quotient = int(''.join(str(s['q']) for s in stappen))
    assert quotient == a // b and stappen[-1]['rest'] == a % b, f'{a} : {b}: het plan geeft {quotient} rest {stappen[-1]["rest"]}'
    assert quotient * b + stappen[-1]['rest'] == a
    assert not getekend or len(rijen) <= len(RIJ), f'{a} : {b}: {len(rijen)} rijen, het bord heeft er {len(RIJ)}'
    TEL['delingen'] += 1
    return {'a': a, 'b': b, 'stappen': stappen, 'rijen': rijen, 'q': quotient, 'rest': a % b, 'kols': kols}


def cijfers_rij(vv, r, cs, kleur=None, verborgen_tot=None, alleen=None):
    """De cijfers van rij r (of alleen de kolommen in `alleen`). Id's <vv>-r<r>-<kolom>."""
    return [tekst((L[k], RIJ[r]), c, CIJFER, kleur, 'midden', f'{vv}-r{r}-{k}', verborgen_tot=verborgen_tot)
            for k, c in sorted(cs.items(), key=lambda x: ORDE.index(x[0])) if alleen is None or k in alleen]


def aftrekrij(vv, r, cs, verborgen_tot=None):
    """Wat je aftrekt: het minteken links, de cijfers en een streep eronder."""
    ks = sorted(cs, key=ORDE.index)
    return [tekst((L[ks[0]] - 38, RIJ[r]), '−', 40, None, 'midden', f'{vv}-r{r}-min'),
            *cijfers_rij(vv, r, cs, verborgen_tot=verborgen_tot),
            lijn((L[ks[0]] - 54, RIJ[r] + 13), (L[ks[-1]] + 26, RIJ[r] + 13), id=f'{vv}-r{r}-lijn')]


def zakpijl(vv, kol, naar_rij):
    """De oranje pijl van een cijfer van het deeltal naar de rij waar het zakt, rechts naast de kolom."""
    return pijl((L[kol] + 24, RIJ[0] + 8), (L[kol] + 16, RIJ[naar_rij] - 36), LENEN, 3, f'{vv}-zak-{kol}')


def kader(vv, r, kols, naam='kijk', vervangt=None):
    """Een gele kader om wat je nu verdeelt (rij r, kolommen kols)."""
    ks = sorted(kols, key=ORDE.index)
    return rechthoek(L[ks[0]] - 24, RIJ[r] - 37, L[ks[-1]] + 24, RIJ[r] + 9, kleur=KIJK, dikte=2,
                     id=f'{vv}-{naam}', vervangt=vervangt)


def q_cijfer(vv, kol, c, verborgen_tot=None):
    """Eén groen cijfer van het quotiënt."""
    return tekst((Q[kol], Y_Q), str(c), CIJFER, UITKOMST, 'midden', f'{vv}-q-{kol}', verborgen_tot=verborgen_tot)


def opgave(vv, a, b, q_kols=None, q_verborgen=None, q_koppen=True):
    """Koppen, deeltal, streep, deler, haak onder de deler en de koppen van het quotiënt. Met `q_verborgen`: ook het
    quotiënt als vraagtekens in alle kolommen van q_kols (zo verraadt het bord niet hoeveel cijfers het heeft)."""
    kols = kolommen_van(a)
    q_kols = q_kols or kols
    uit = [tekst((L[k], Y_KOP_L), k, KOPG, KOP, 'midden', f'{vv}-kop-{k}') for k in kols]
    uit += cijfers_rij(vv, 0, dict(zip(kols, str(a))))
    uit += [lijn((STREEP_X, 78), (STREEP_X, 246), id=f'{vv}-staander'),
            tekst((DELER_X, RIJ[0]), str(b), CIJFER, None, 'links', f'{vv}-deler'),
            lijn((STREEP_X, 134), (578, 134), id=f'{vv}-haak')]
    if q_koppen:
        uit += [tekst((Q[k], Y_KOP_Q), k, KOPG, KOP, 'midden', f'{vv}-qkop-{k}') for k in q_kols]
    if q_verborgen:
        qs = str(a // b).rjust(len(q_kols))
        uit += [q_cijfer(vv, k, c, q_verborgen) for k, c in zip(q_kols, qs)]
    return uit


def tafel(vv, b, x1=330, x2=458, y0=276):
    """De tafel van de deler (1 × b tot 9 × b) in twee kolommen, in blauw: een hulp, geen opgave."""
    uit = [tekst((x1, y0), f'Tafel van {b}:', 24, KOP, 'links', f'{vv}-tafel')]
    for i in range(1, 10):
        x = x1 if i <= 5 else x2
        y = y0 + 34 * (i if i <= 5 else i - 5)
        uit.append(tekst((x, y), f'{i} × {b} = {nl(i * b)}', 24, KOP, 'links', f'{vv}-tafel-{i}'))
    TEL['tafels'] += 1
    return uit


def tafel_kader(vv, i, b, x1=330, x2=458, y0=276):
    """Een gele kader om één regel van de tafel."""
    x = x1 if i <= 5 else x2
    y = y0 + 34 * (i if i <= 5 else i - 5)
    return rechthoek(x - 6, y - 24, x + 120, y + 7, kleur=KIJK, dikte=2, id=f'{vv}-tafelkader-{i}')


def controle_tekst(vv, zin, verborgen_tot=None, plaatshouder=None, y=356, x=330):
    """De controle onderaan (standaard rechts), in roze: 'Controle:' en de rekenzin eronder."""
    return [tekst((x, y - 46), 'Controle:', 30, CONTROLE, 'links', f'{vv}-contr-kop'),
            tekst((x, y), zin, 30, CONTROLE, 'links', f'{vv}-contr', verborgen_tot=verborgen_tot,
                  plaatshouder=plaatshouder)]


# ── Narekenen ────────────────────────────────────────────────────────────────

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


def controle(q, b, rest, a):
    """De omgekeerde bewerking: quotiënt × deler + rest = deeltal."""
    assert q * b + rest == a, f'controle {q} × {b} + {rest} is niet {a}'
    TEL['controles'] += 1
    return a


def nul_vergeten(q):
    """De fout: de 0 in het quotiënt q niet schrijven (26 in plaats van 206)."""
    s = str(q)
    return int(s[0] + s[1:].replace('0', ''))


def nul_achteraan(q):
    """De fout: de 0 van het quotiënt q achteraan zetten (370 in plaats van 307)."""
    s = str(q)
    zonder = s[0] + s[1:].replace('0', '')
    return int(zonder + '0' * (len(s) - len(zonder)))



# ── Instap: 738 : 3 = 246 ───────────────────────────────────────────────────

PI = plan(738, 3)
assert PI['rest'] == 0 and all(s['q'] > 0 for s in PI['stappen']) and len(PI['stappen']) == 3
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Reken ze op papier. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(opgave('i', 738, 3, q_verborgen='instap')), doelen=['2.2.20'],
              invul=invul(f'{nl(738)} : 3 =', sleutel('246', PI['q']), []))

# ── Kijk mee: blokjes (936 : 4 eerlijk verdelen over 4 kinderen) ────────────

A, B = 936, 4
K = plan(A, B)
kH, kT, kE = K['stappen']
assert (kH['q'], kH['rest'], kT['deel'], kT['q'], kT['rest'], kE['deel'], kE['q'], kE['rest']) == (2, 1, 13, 3, 1, 16, 4, 0)
assert K['q'] == 234

PLAAT = lambda i: (32 + 30 * (i % 5), 78 + 30 * (i // 5))            # 9 platen: 5 + 4, linksboven van een vierkant
STAAF_X = lambda i: 205 + 12 * i                                       # staven: een rij van 3, nieuwe rij van 10
BLOK_X = lambda i: 392 + 18 * i
VAK_X = lambda j: 25 + 140 * j                                         # 4 vakken van 130 breed
plaat = lambda x, y, kleur=None, id=None, vervangt=None: rechthoek(x, y, x + 24, y + 24, kleur=kleur, vulling=True,
                                                                    id=id, vervangt=vervangt)
staaf = lambda x, y, kleur=None, id=None, vervangt=None: lijn((x, y), (x, y + 40), kleur or 'blauw', 5, id, vervangt)
blok = lambda x, y, kleur=None, id=None, vervangt=None: rechthoek(x, y, x + 10, y + 10, kleur=kleur, id=id,
                                                                   vervangt=vervangt)

bb = Bord('b')
b1 = stap('b1', f'We rekenen {nl(A)} : {B}. Delen is eerlijk verdelen: we verdelen {nl(A)} over {B} kinderen. Eerst met '
          'blokjes. Een plaat is een honderdtal. Een staaf is een tiental. Een klein blokje is een eenheid. Bovenaan '
          'liggen 9 platen, 3 staven en 6 blokjes: dat is 936. Onderaan staan de vakken van de 4 kinderen.', bb.zet(
              lijn((190, 35), (190, 185), id='sep1'), lijn((375, 35), (375, 185), id='sep2'),
              lijn((20, 200), (580, 200), id='sep3'),
              tekst((100, 62), 'H', KOPG, KOP, 'midden', 'kop-H'), tekst((290, 62), 'T', KOPG, KOP, 'midden', 'kop-T'),
              tekst((480, 62), 'E', KOPG, KOP, 'midden', 'kop-E'),
              [plaat(*PLAAT(i), kleur='geel', id=f'a-pl{i}') for i in range(9)],
              [staaf(STAAF_X(i), 76, id=f'a-st{i}') for i in range(3)],
              [blok(BLOK_X(i), 88, id=f'a-bl{i}') for i in range(6)],
              [rechthoek(VAK_X(j), 215, VAK_X(j) + 130, 420, kleur=KOP, dikte=2, id=f'vak{j}') for j in range(4)],
              [tekst((VAK_X(j) + 112, 244), str(j + 1), 24, KOP, 'midden', f'vak{j}-nr') for j in range(4)],
              tekst((300, 465), f'{nl(A)} : {B}', 34, None, 'midden', 'som')),
          'Leg het deeltal', ['2.2.19'])

# b2: de platen verdelen. Elk kind 2 platen; 8 verdwijnen uit de voorraad, 1 blijft liggen.
assert kH['q'] * B == 8 and 9 - 8 == kH['rest'] == 1
in_vak_pl = [plaat(VAK_X(j) + 14 + 32 * i, 258, kleur='geel', id=f'v{j}-pl{i}') for j in range(4) for i in range(kH['q'])]
in_vak_pl[0]['vervangt'] = [f'a-pl{i}' for i in range(8)]
b2 = stap('b2', 'Ik begin bij de grootste: de platen. 9 platen over 4 kinderen: elk kind krijgt 2 platen. Dat zijn er '
          '2 × 4 = 8. Er blijft 1 plaat over: 9 − 8 = 1. Die ene plaat kan ik niet eerlijk verdelen over 4.',
          bb.zet(in_vak_pl), 'Verdeel de honderdtallen', ['2.2.19'], wijs_naar=(122, 120))

# b3: de plaat die overblijft inwisselen voor 10 staven (oranje, een nieuwe rij).
px, py = PLAAT(8)
b3 = stap('b3', 'Wat doe ik met die ene plaat? Ik wissel ze in voor 10 staven. 1 honderdtal is 10 tientallen. Nu liggen '
          'er 3 + 10 = 13 staven.', bb.zet(
              rechthoek(px - 5, py - 5, px + 29, py + 29, kleur=CONTROLE, id='pl-kader'),
              pijl((px + 30, py + 20), (198, 150), id='pl-pijl'),
              [staaf(STAAF_X(i), 130, LENEN, f'n-st{i}') for i in range(10)]),
          'Wissel in', ['2.2.19'], wijs_naar=(260, 150))
assert 3 + 10 == kT['deel'] == 13

# b4: 13 staven verdelen: elk 3, 12 verdwijnen (de 3 witte en 9 oranje), 1 oranje staaf blijft liggen.
assert kT['q'] * B == 12 and 13 - 12 == kT['rest'] == 1
in_vak_st = [staaf(VAK_X(j) + 16 + 14 * i, 300, id=f'v{j}-st{i}') for j in range(4) for i in range(kT['q'])]
in_vak_st[0]['vervangt'] = ['a-pl8', 'pl-kader', 'pl-pijl'] + [f'a-st{i}' for i in range(3)] + \
    [f'n-st{i}' for i in range(9)]
b4 = stap('b4', 'De plaat is weg: ik wisselde ze in. Nu verdeel ik 13 staven over 4 kinderen: elk kind krijgt 3 staven. '
          'Dat zijn er 3 × 4 = 12. Er blijft 1 staaf over: 13 − 12 = 1.',
          bb.zet(in_vak_st), 'Verdeel de tientallen', ['2.2.19'], wijs_naar=(313, 160))

# b5: de staaf die overblijft inwisselen voor 10 blokjes (oranje, een nieuwe rij).
sx = STAAF_X(9)
b5 = stap('b5', 'Ook die ene staaf wissel ik in, voor 10 blokjes. 1 tiental is 10 eenheden. Nu liggen er 6 + 10 = 16 '
          'blokjes.', bb.zet(
              rechthoek(sx - 7, 125, sx + 7, 175, kleur=CONTROLE, id='st-kader'),
              pijl((sx + 10, 160), (386, 148), id='st-pijl'),
              [blok(BLOK_X(i), 140, LENEN, f'n-bl{i}') for i in range(10)]),
          'Wissel weer in', ['2.2.19'], wijs_naar=(470, 150))
assert 6 + 10 == kE['deel'] == 16

# b6: 16 blokjes verdelen: elk 4, niets blijft over.
assert kE['q'] * B == 16 and kE['rest'] == 0
in_vak_bl = [blok(VAK_X(j) + 14 + 18 * i, 365, id=f'v{j}-bl{i}') for j in range(4) for i in range(kE['q'])]
in_vak_bl[0]['vervangt'] = ['n-st9', 'st-kader', 'st-pijl'] + [f'a-bl{i}' for i in range(6)] + \
    [f'n-bl{i}' for i in range(10)]
b6 = stap('b6', f'De staaf is weg. Ik verdeel 16 blokjes over 4 kinderen: elk kind krijgt 4 blokjes. 4 × 4 = 16: er '
          f'blijft niets over. Elk kind kreeg 2 platen, 3 staven en 4 blokjes. Dus {nl(A)} : {B} = {nl(K["q"])}.',
          bb.zet(in_vak_bl, tekst((300, 465), f'{nl(A)} : {B} = {nl(K["q"])}', 34, None, 'midden', 'som2',
                                  vervangt=['som'])),
          'Verdeel de eenheden', ['2.2.19'], wijs_naar=(90, 330))
assert 2 * 100 + 3 * 10 + 4 == K['q']

b7 = stap('b7', 'Even nadenken voor we verder gaan.', [], doelen=['2.2.19'], keuze=keuze(
    'Waarom wissel je de plaat die overblijft in voor 10 staven?', [
        ('Omdat je bij delen altijd alles inwisselt.',
         'Nee. Je wisselt alleen in wat overblijft. De 8 andere platen kon je gewoon verdelen.', False),
        ('Omdat 10 staven meer zijn dan 1 plaat.',
         'Nee. 1 plaat en 10 staven zijn even veel: allebei 100. Het getal blijft even groot.', False),
        ('Omdat 1 plaat niet eerlijk over 4 te verdelen is.',
         'Juist. 1 plaat is even veel als 10 staven, en 10 staven kan je wel eerlijk verder verdelen.', True),
    ]), klasmoment='Overleg met je buur: waarom wissel je in? Steek daarna je vinger op.')

blokjes = fase('blokjes', 'kijk', 'Kijk mee: blokjes', [b1, b2, b3, b4, b5, b6, b7])

# ── Kijk mee: cijferend (dezelfde deling) ───────────────────────────────────

R = K['rijen']
assert R == {0: {'H': '9', 'T': '3', 'E': '6'}, 1: {'H': '8'}, 2: {'H': '1', 'T': '3'}, 3: {'H': '1', 'T': '2'},
             4: {'T': '1', 'E': '6'}, 5: {'T': '1', 'E': '6'}, 6: {'E': '0'}}
bk = Bord('k')
k1 = stap('k1', f'Nu rekenen we {nl(A)} : {B} met cijfers. Het deeltal {nl(A)} staat links. De deler {B} staat rechts van '
          'de streep. Het quotiënt komt onder de deler. Boven het deeltal en boven het quotiënt staan H, T en E.',
          bk.zet(opgave('k', A, B)), 'Schrijf de deling op', ['2.2.20'])
k2 = stap('k2', 'Ik begin links, bij de honderdtallen, net als bij de blokjes. 9 honderdtallen over 4: elk krijgt 2. '
          '9 : 4 = 2 rest 1. Ik schrijf 2 in het quotiënt, onder de H. Hoeveel heb ik verdeeld? 2 × 4 = 8. Ik schrijf 8 '
          'onder de 9 en trek af: 9 − 8 = 1. Er blijft 1 honderdtal over.',
          bk.zet(kader('k', 0, 'H'), q_cijfer('k', 'H', kH['q']), aftrekrij('k', 1, R[1]),
                 cijfers_rij('k', 2, R[2], alleen='H')),
          'De honderdtallen', ['2.2.19', '2.2.20'], wijs_naar=(420, 228))
k3 = stap('k3', 'Dat ene honderdtal wissel ik in voor 10 tientallen, net als de plaat. Ik laat de 3 zakken: de 3 '
          'tientallen komen naast de 1. Nu heb ik 13 tientallen.',
          bk.zet(zakpijl('k', 'T', 2), cijfers_rij('k', 2, R[2], LENEN, alleen='T')),
          'Laat zakken', ['2.2.19'], wijs_naar=(185, 210))
assert kH['zakt'] == ('T', 2) and kT['deel'] == 13
k4 = stap('k4', '13 tientallen over 4: 13 : 4 = 3 rest 1. Ik schrijf 3 in het quotiënt, onder de T. 3 × 4 = 12. Ik schrijf '
          '12 onder de 13 en trek af: 13 − 12 = 1. Er blijft 1 tiental over.',
          bk.zet(kader('k', 2, 'HT', 'kijk2', ['k-kijk']), q_cijfer('k', 'T', kT['q']), aftrekrij('k', 3, R[3]),
                 cijfers_rij('k', 4, R[4], alleen='T')),
          'De tientallen', ['2.2.20'], wijs_naar=(480, 228))
assert kT['zakt'] == ('E', 4) and kE['deel'] == 16
k5 = stap('k5', 'Dat ene tiental wissel ik in voor 10 eenheden. Ik laat de 6 zakken: de 6 eenheden komen naast de 1. '
          'Nu heb ik 16 eenheden.',
          bk.zet(zakpijl('k', 'E', 4), cijfers_rij('k', 4, R[4], LENEN, alleen='E'),
                 kader('k', 4, 'TE', 'kijk3', ['k-kijk2'])),
          'Laat weer zakken', ['2.2.19'], wijs_naar=(245, 315))
k6 = stap('k6', f'16 eenheden over 4: 16 : 4 = 4. Ik schrijf 4 in het quotiënt, onder de E. 4 × 4 = 16. Ik schrijf 16 '
          f'onder de 16 en trek af: 16 − 16 = 0. De rest is 0: de deling gaat op. {nl(A)} : {B} = {nl(K["q"])}.',
          bk.zet(q_cijfer('k', 'E', kE['q']), aftrekrij('k', 5, R[5]), cijfers_rij('k', 6, R[6], UITKOMST)),
          'De eenheden', ['2.2.20'], wijs_naar=(540, 228))
controle(K['q'], B, 0, A)
assert 200 * 4 == 800 and 30 * 4 == 120 and 4 * 4 == 16 and 800 + 120 + 16 == A
k7 = stap('k7', f'Ik controleer met de omgekeerde bewerking. Delen controleer je met vermenigvuldigen: quotiënt maal '
          f'deler. 200 × 4 = 800, 30 × 4 = 120 en 4 × 4 = 16. 800 + 120 + 16 = 936. Dat is het deeltal: de deling klopt.',
          bk.zet(controle_tekst('k', f'{nl(K["q"])} × {B} = {nl(A)}', y=390)),
          'Controleer met vermenigvuldigen', ['2.2.23'], wijs_naar=(420, 390))
k8 = stap('k8', 'Kijk nog eens naar de 13: de 1 bleef over van de honderdtallen, de 3 is gezakt.', [],
          doelen=['2.2.19'], wijs_naar=(180, 222), waarom=waarom(
              'Waarom begin je bij delen links, en niet rechts zoals bij optellen?',
              'Bij delen blijft er soms iets over. Wat bij de honderdtallen overblijft, wissel je in voor tientallen. '
              'Die verdeel je samen met de andere tientallen. Zo ga je van groot naar klein, net als bij de blokjes. '
              'Begin je rechts, dan kan je wat links overblijft niet meer verdelen.'))
kijk = fase('kijk', 'kijk', 'Kijk mee: cijferend', [k1, k2, k3, k4, k5, k6, k7, k8])

# ── Doe mee: 827 : 4 (een 0 in het quotiënt en een rest) ────────────────────

D = plan(827, 4)
dH, dT, dE = D['stappen']
assert (dH['q'], dH['rest'], dT['deel'], dT['q'], dE['deel'], dE['q'], dE['product'], dE['rest']) == \
    (2, 0, 2, 0, 27, 6, 24, 3)
assert D['rijen'] == {0: {'H': '8', 'T': '2', 'E': '7'}, 1: {'H': '8'}, 2: {'T': '2', 'E': '7'}, 3: {'T': '2', 'E': '4'},
                      4: {'E': '3'}}
assert D['q'] == 206 and D['rest'] == 3
DR = D['rijen']
bd = Bord('d')
d1 = stap('d1', 'Een nieuwe deling: 827 : 4. De honderdtallen doe ik nog voor. 8 : 4 = 2. Ik schrijf 2 onder de H. '
          '2 × 4 = 8 en 8 − 8 = 0: er blijft geen honderdtal over. Een 0 vooraan schrijf ik niet. Ik laat de 2 zakken: '
          'nu heb ik 2 tientallen.',
          bd.zet(opgave('d', 827, 4), q_cijfer('d', 'H', dH['q']), aftrekrij('d', 1, DR[1]), zakpijl('d', 'T', 2),
                 cijfers_rij('d', 2, DR[2], LENEN, alleen='T')),
          'De honderdtallen', ['2.2.20'], wijs_naar=(210, 222))
d2 = stap('d2', 'Nu jij. 2 tientallen verdelen over 4 kinderen. Hoeveel tientallen krijgt elk kind?',
          bd.zet(kader('d', 2, 'T'), q_cijfer('d', 'T', dT['q'], 'd2')), 'Een 0 in het quotiënt', ['2.2.19', '2.2.20'],
          invul=invul('Welk cijfer schrijf je in het quotiënt onder de T?', sleutel('0', dT['q']), [
              'Kan je 2 tientallen eerlijk verdelen over 4 kinderen?',
              '2 is kleiner dan 4. Elk kind krijgt geen enkel tiental. Welk cijfer hoort daarbij?',
              '2 : 4 = 0 rest 2. Je schrijft 0 onder de T.'], [
              gekend('6', (dT['deel'] * 10 + 7) // 4,
                     'Je deelde meteen 27. Maar eerst komt er een cijfer onder de T: hoeveel tientallen krijgt elk kind '
                     'als je 2 tientallen over 4 verdeelt?')],
              na_juist='Die 0 is belangrijk: zonder 0 komen de volgende cijfers op de verkeerde plaats.'),
          klasmoment='Schrijf op je wisbordje welk cijfer onder de T komt. Steek je wisbordje omhoog.')
assert dT['zakt'] == ('E', 2)
d3 = stap('d3', 'Onder de T komt 0. 0 × 4 = 0 en 2 − 0 = 2: die rij laat ik weg. De 2 tientallen blijven over. Ik '
          'wissel ze in voor 20 eenheden en laat de 7 zakken: 20 + 7 = 27 eenheden. Nu de eenheden.',
          bd.zet(zakpijl('d', 'E', 2), cijfers_rij('d', 2, DR[2], LENEN, alleen='E'),
                 kader('d', 2, 'TE', 'kijk2', ['d-kijk']), q_cijfer('d', 'E', dE['q'], 'd3')),
          'De eenheden', ['2.2.19', '2.2.20'], wijs_naar=(540, 228),
          invul=invul('Welk cijfer schrijf je in het quotiënt onder de E?', sleutel('6', dE['q']), [
              'Hoeveel keer gaat 4 in 27? Zeg de tafel van 4.',
              '6 × 4 = 24 en 7 × 4 = 28. 28 is meer dan 27.',
              '27 : 4 = 6 rest 3. Je schrijft 6.'], [
              gekend('7', 28 // 4, '7 × 4 = 28. Dat is meer dan 27: zoveel eenheden heb je niet.'),
              gekend('5', 20 // 4, '5 × 4 = 20. Dan blijft er 27 − 20 = 7 over. Dat is meer dan de deler 4: elk kind '
                     'kan er nog 1 bij krijgen.'),
              gekend('0', 2 // 4, 'Vergeet de 7 niet: ze zakte erbij. Je verdeelt nu 27 eenheden.')]))
assert 7 * 4 > 27 and 27 - 5 * 4 == 7 > 4
d4 = stap('d4', '6 × 4 = 24. Ik schrijf 24 onder de 27. Nu jij: trek af. Wat blijft er over?',
          bd.zet(aftrekrij('d', 3, DR[3]), cijfers_rij('d', 4, DR[4], UITKOMST, verborgen_tot='d4')), 'De rest',
          ['2.2.20'], wijs_naar=(270, 326),
          invul=invul('27 − 24 =', sleutel('3', dE['rest']), [
              'Trek de onderste rij af van de rij erboven.',
              'Begin bij de eenheden: 7 min 4. Daarna de tientallen: 2 min 2.',
              '27 − 24 = 3. De rest is 3.'], [
              gekend('24', dE['product'], 'Dat is wat je aftrekt. Reken 27 − 24.')],
              na_juist=f'De rest 3 is kleiner dan de deler 4. Zo hoort het: {nl(827)} : 4 = {nl(D["q"])} rest {D["rest"]}.'))
controle(D['q'], 4, D['rest'], 827)
d5 = stap('d5', 'Controleer nu zelf met de omgekeerde bewerking. Reken quotiënt maal deler, en tel de rest erbij. Krijg je '
          'het deeltal, dan klopt de deling.',
          bd.zet(controle_tekst('d', '206 × 4 + 3 = 827', 'd5', '206 × 4 + 3 = ?', y=420)),
          'Controleer met vermenigvuldigen', ['2.2.23'], wijs_naar=(420, 420),
          invul=invul('206 × 4 + 3 =', sleutel('827', 206 * 4 + 3), [
              'Reken eerst 206 × 4.',
              '206 × 4 = 824. Tel daar de rest 3 bij.',
              '824 + 3 = 827. Dat is het deeltal.'], [
              gekend('824', 206 * 4, 'Je vergat de rest. Tel de 3 er nog bij.'),
              gekend('821', 206 * 4 - 3, 'Je trok de rest af. Bij de controle tel je de rest erbij.')],
              na_juist='827 is het deeltal. Je deling klopt.'))

# ── Doe mee: 864 : 12 (een deler van twee cijfers, met de tafel van 12) ─────

E = plan(864, 12)
eT, eE = E['stappen']
assert (eT['kol'], eT['deel'], eT['q'], eT['product'], eT['rest']) == ('T', 86, 7, 84, 2)
assert (eE['kol'], eE['deel'], eE['q'], eE['product'], eE['rest']) == ('E', 24, 2, 24, 0) and E['q'] == 72
assert E['rijen'] == {0: {'H': '8', 'T': '6', 'E': '4'}, 1: {'H': '8', 'T': '4'}, 2: {'T': '2', 'E': '4'},
                      3: {'T': '2', 'E': '4'}, 4: {'E': '0'}}
ER = E['rijen']
d6 = stap('d6', 'Een nieuwe deling: 864 : 12. De deler heeft twee cijfers. Rechts staat de tafel van 12 als hulp. Eerst de '
          'honderdtallen: 8 honderdtallen over 12? Dat kan niet, elk zou er 0 krijgen. Wat nu?',
          bd.zet(*bd.leeg((e_teken := opgave('e', 864, 12) + tafel('e', 12))[0]), e_teken[1:]),
          'Waar begint het quotiënt?', ['2.2.19', '2.2.20'], wijs_naar=(180, 110),
          invul=invul('Hoeveel tientallen verdeel je eerst?', sleutel('86', 8 * 10 + 6), [
              '8 honderdtallen zijn hoeveel tientallen?',
              '8 honderdtallen zijn 80 tientallen. Tel er de 6 tientallen bij.',
              '80 + 6 = 86. Je verdeelt eerst 86 tientallen.'], [
              gekend('8', 8, '8 honderdtallen kan je niet over 12 verdelen. Neem de tientallen erbij: 8 honderdtallen '
                     'zijn 80 tientallen.'),
              gekend('6', 6, 'Vergeet de 8 honderdtallen niet. Die zijn samen 80 tientallen.'),
              gekend('864', 864, 'Dat is het hele deeltal. Je begint met de honderdtallen en de tientallen samen.')],
              na_juist='Je neemt de tientallen erbij. Het quotiënt begint dus bij de tientallen: onder de H komt niets.'),
          klasmoment='Overleg met je buur: hoeveel tientallen verdeel je eerst? Steek daarna je vinger op.')
assert 8 < 12 and eT['deel'] == 86
d7 = stap('d7', 'Je verdeelt 86 tientallen. Ik zet er een geel kader rond. Nu jij: hoeveel keer gaat 12 in 86? Kijk in de tafel.',
          bd.zet(kader('e', 0, 'HT'), q_cijfer('e', 'T', eT['q'], 'd7')), 'De tientallen', ['2.2.20'],
          wijs_naar=(390, 270),
          invul=invul('Welk cijfer schrijf je in het quotiënt onder de T?', sleutel('7', eT['q']), [
              'Zoek in de tafel van 12 het grootste getal dat niet meer is dan 86.',
              '7 × 12 = 84 en 8 × 12 = 96. 96 is meer dan 86.',
              '86 : 12 = 7 rest 2. Je schrijft 7 onder de T.'], [
              gekend('8', 96 // 12, '8 × 12 = 96. Dat is meer dan 86: zoveel tientallen heb je niet.'),
              gekend('6', 72 // 12, '6 × 12 = 72. Dan blijft er 86 − 72 = 14 over. Dat is meer dan de deler 12: elk '
                     'kind kan er nog 1 bij krijgen.')]),
          klasmoment='Schrijf op je wisbordje welk cijfer onder de T komt.')
assert 7 * 12 == 84 <= 86 < 96 == 8 * 12 and 86 - 72 == 14 > 12
assert eT['zakt'] == ('E', 2)
d8 = stap('d8', '7 × 12 = 84. Ik schrijf 84 onder de 86 en trek af: 86 − 84 = 2. Ik laat de 4 zakken: 24 eenheden. '
          'Nu jij: de eenheden.',
          bd.zet(tafel_kader('e', 7, 12), aftrekrij('e', 1, ER[1]), cijfers_rij('e', 2, ER[2], alleen='T'),
                 zakpijl('e', 'E', 2), cijfers_rij('e', 2, ER[2], LENEN, alleen='E'),
                 kader('e', 2, 'TE', 'kijk2', ['e-kijk']), q_cijfer('e', 'E', eE['q'], 'd8')),
          'De eenheden', ['2.2.20'], wijs_naar=(540, 228),
          invul=invul('Welk cijfer schrijf je in het quotiënt onder de E?', sleutel('2', eE['q']), [
              'Hoeveel keer gaat 12 in 24? Kijk in de tafel.',
              '1 × 12 = 12 en 2 × 12 = 24.',
              '24 : 12 = 2. Je schrijft 2 onder de E.'], [
              gekend('0', 2 // 12, 'Je deelde alleen de 2. Maar de 4 zakte erbij: je verdeelt 24 eenheden.'),
              gekend('1', 12 // 12, '1 × 12 = 12. Dan blijft er 24 − 12 = 12 over. Dat is even veel als de deler: elk '
                     'kind kan er nog 1 bij krijgen.')]))
d9 = stap('d9', '2 × 12 = 24. Ik schrijf 24 onder de 24. Nu jij: trek af. Wat is de rest?',
          bd.zet(aftrekrij('e', 3, ER[3]), cijfers_rij('e', 4, ER[4], UITKOMST, verborgen_tot='d9')), 'De rest',
          ['2.2.20'], wijs_naar=(270, 326),
          invul=invul('24 − 24 =', sleutel('0', eE['rest']), [
              'Trek af: 24 − 24.',
              'Je trekt een getal van zichzelf af. Wat blijft er dan over?',
              '24 − 24 = 0. De rest is 0.'], [
              gekend('24', eE['product'], 'Dat is wat je aftrekt. Reken 24 − 24.')],
              na_juist=f'De rest is 0: de deling gaat op. {nl(864)} : 12 = {nl(E["q"])}.'))
controle(E['q'], 12, 0, 864)
assert 72 * 10 == 720 and 72 * 2 == 144 and 720 + 144 == 864
d10 = stap('d10', 'Controleer ook deze deling met de omgekeerde bewerking. De rest is 0: je rekent alleen quotiënt maal '
           'deler. Krijg je het deeltal, dan klopt de deling.',
           bd.zet(controle_tekst('e', '72 × 12 = 864', 'd10', '72 × 12 = ?', y=446, x=24)),
           'Controleer met vermenigvuldigen', ['2.2.23'], wijs_naar=(120, 446),
           invul=invul('72 × 12 =', sleutel('864', 72 * 12), [
               'Reken in twee stukken: 72 × 10 en 72 × 2.',
               '72 × 10 = 720 en 72 × 2 = 144. Tel de twee stukken op.',
               '720 + 144 = 864. Dat is het deeltal.'], [
               gekend('720', 72 * 10, 'Je rekende alleen 72 × 10. Reken ook 72 × 2 en tel het erbij.'),
               gekend('144', 72 * 2, 'Je rekende alleen 72 × 2. Reken ook 72 × 10 en tel het erbij.')],
               na_juist='864 is het deeltal. De deling klopt.'))
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7, d8, d9, d10])

# ── Zoek de fout: Jonas rekent 1 535 : 5 en vergeet de 0 in het quotiënt ───

F = plan(1535, 5)
fH, fT, fE = F['stappen']
assert (fH['kol'], fH['deel'], fH['q'], fT['deel'], fT['q'], fE['deel'], fE['q']) == ('H', 15, 3, 3, 0, 35, 7)
assert F['q'] == 307 and F['rest'] == 0
JONAS = nul_vergeten(F['q'])
assert JONAS == 37 and JONAS * 5 == 185 and JONAS * 5 != 1535
FR = F['rijen']
assert FR == {0: {'D': '1', 'H': '5', 'T': '3', 'E': '5'}, 1: {'D': '1', 'H': '5'}, 2: {'T': '3', 'E': '5'},
              3: {'T': '3', 'E': '5'}, 4: {'E': '0'}}
bf = Bord('f')
f1 = stap('f1', f'Jonas rekende {nl(1535)} : 5. Lees zijn deling op het bord. Hij kwam {JONAS} uit.',
          bf.zet(tekst((330, 62), 'Zo rekende Jonas:', KOPG, None, 'links', 'f-titel'),
                 opgave('f', 1535, 5, q_koppen=False),
                 aftrekrij('f', 1, FR[1]), zakpijl('f', 'T', 2), zakpijl('f', 'E', 2), cijfers_rij('f', 2, FR[2]),
                 aftrekrij('f', 3, FR[3]), cijfers_rij('f', 4, FR[4]),
                 tekst((DELER_X, Y_Q), str(JONAS), CIJFER, None, 'links', 'f-jonas')),
          doelen=['2.2.20'], wijs_naar=(370, 228))
f2 = stap('f2', 'Jonas maakte één fout.', [], doelen=['2.2.20'], keuze=keuze('Welke fout maakte Jonas?', [
    ('Hij begon rechts, bij de eenheden.',
     'Nee. Jonas begon links: 15 honderdtallen over 5 geeft 3. Dat is juist.', False),
    ('Hij liet een cijfer niet zakken.',
     'Nee. Hij liet de 3 en de 5 zakken. Kijk naar de 35.', False),
    ('Hij vergat een 0 in het quotiënt.',
     'Juist! Na de honderdtallen waren er nog 3 tientallen te verdelen. Die kan je niet over 5 verdelen: daarvoor '
     'hoort een 0 in het quotiënt, tussen de 3 en de 7. Met de controle had Jonas het gezien: 37 × 5 = 185, en dat is niet 1 535.', True),
    ('Zijn rest is groter dan de deler.',
     'Nee. Zijn rest is 0. Dat is kleiner dan 5.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
TEL['controles'] += 1  # de controle van Jonas: 37 × 5 = 185
f3 = stap('f3', 'Ik streep het quotiënt van Jonas door. Reken nu zelf het juiste quotiënt.',
          bf.zet(lijn((DELER_X - 6, Y_Q - 15), (DELER_X + 56, Y_Q - 15), CONTROLE, 3, 'f-weg'),
                 [tekst((Q[k], 278), k, KOPG, KOP, 'midden', f'f-qkop-{k}') for k in ORDE],
                 [tekst((Q[k], 330), c, CIJFER, UITKOMST, 'midden', f'f-uit-{k}', verborgen_tot='f3')
                  for k, c in zip(ORDE, str(F['q']).rjust(4))]),
          'Verbeter de deling', ['2.2.20'], wijs_naar=(480, 330),
          invul=invul(f'{nl(1535)} : 5 =', sleutel('307', F['q']), [
              'Begin links: 15 honderdtallen over 5. Welk cijfer komt onder de H?',
              '15 : 5 = 3. Daarna 3 tientallen over 5: dat kan niet. Welk cijfer komt dan onder de T?',
              'Onder de T komt 0. Dan 35 : 5 = 7 onder de E. Het quotiënt is 307.'], [
              gekend(str(JONAS), JONAS, 'Dat is het quotiënt van Jonas. Vergeet de 0 onder de T niet.'),
              gekend('370', nul_achteraan(F['q']), 'Je zette de 0 achteraan. De 0 hoort op de plaats die je niet kon '
                     'verdelen: de tientallen.')],
              na_juist='Controle: 307 × 5 = 1 535. Dat is het deeltal.'))
controle(F['q'], 5, 0, 1535)
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier delingen die echt verschillen ──────────────────────────────

ba = Bord('a')


def alleen_deling(nr, a, b, uitleg, label, hints, fouten, na_juist=None, met_tafel=False, doelen=('2.2.20',)):
    """Een deling in Alleen: de opgave, en het quotiënt als vraagtekens in alle kolommen van het deeltal (zo verraadt
    het bord niet hoeveel cijfers het quotiënt heeft)."""
    p = plan(a, b, getekend=False)  # in Alleen staat alleen de opgave op het bord
    vv = sid = f'a{nr}'
    teken = opgave(vv, a, b, q_verborgen=sid) + (tafel(vv, b) if met_tafel else [])
    if nr > 1:
        ba.leeg(teken[0])
    return stap(sid, uitleg, ba.zet(teken), 'Reken alleen', list(doelen), invul=invul(
        label, sleutel(str(p['q']), a // b), hints, fouten, True, na_juist)), p


a1, P1 = alleen_deling(1, 9456, 8, 'Nu reken je helemaal alleen. Schrijf de deling op papier en reken plaats per plaats. '
                       'Kies eerst hoe zeker je bent.', f'{nl(9456)} : 8 =', [
                           'Begin links: 9 duizendtallen over 8. Welk cijfer komt onder de D?',
                           '9 : 8 = 1 rest 1. Laat de 4 zakken: 14 : 8 = 1 rest 6. Laat de 5 zakken: 65.',
                           '65 : 8 = 8 rest 1. Laat de 6 zakken: 16 : 8 = 2. Het quotiënt is 1 182.'], [],
                       'Het quotiënt heeft 4 cijfers: 9 duizendtallen kan je over 8 verdelen.')
assert [s['q'] for s in P1['stappen']] == [1, 1, 8, 2] and [s['rest'] for s in P1['stappen']] == [1, 6, 1, 0]
a2, P2 = alleen_deling(2, 3618, 6, 'Nog een deling. Kijk goed waar het quotiënt begint.', f'{nl(3618)} : 6 =', [
    'Kan je 3 duizendtallen over 6 verdelen? Neem anders de honderdtallen erbij.',
    '36 : 6 = 6. Dan 1 tiental over 6: dat kan niet. Welk cijfer schrijf je onder de T?',
    'Onder de T komt 0. Laat de 8 zakken: 18 : 6 = 3. Het quotiënt is 603.'], [
    gekend('63', nul_vergeten(3618 // 6), 'Je vergat de 0 onder de T. 1 tiental kan je niet over 6 verdelen: '
           'daar komt 0.'),
    gekend('630', nul_achteraan(3618 // 6), 'Je zette de 0 achteraan. De 0 hoort op de plaats die je niet kon '
           'verdelen: de tientallen.')],
    'Het quotiënt heeft 3 cijfers: 3 duizendtallen kan je niet over 6 verdelen.')
assert [s['q'] for s in P2['stappen']] == [6, 0, 3] and P2['stappen'][0]['kol'] == 'H'
a3, P3 = alleen_deling(3, 975, 15, 'Een deler van twee cijfers. De tafel van 15 staat erbij.', '975 : 15 =', [
    '9 honderdtallen over 15: dat kan niet. Hoeveel tientallen verdeel je eerst?',
    '97 : 15 = 6 rest 7, want 6 × 15 = 90. Laat de 5 zakken: 75.',
    '75 : 15 = 5. Het quotiënt is 65.'], [
    gekend('6', 97 // 15, 'Je stopte te vroeg. Laat de 5 nog zakken: dan verdeel je 75 eenheden.')],
    'Controle: 65 × 15 = 975. Dat is het deeltal.', met_tafel=True)
assert [s['q'] for s in P3['stappen']] == [6, 5] and P3['stappen'][0]['deel'] == 97 and P3['stappen'][1]['deel'] == 75
controle(P3['q'], 15, 0, 975)
a4, P4 = alleen_deling(4, 586, 7, 'De laatste deling. Hier blijft er een rest over. Typ alleen het quotiënt.',
                       'Het quotiënt van 586 : 7 is (zonder de rest)', [
                           '5 honderdtallen over 7: dat kan niet. Begin met 58 tientallen.',
                           '58 : 7 = 8 rest 2, want 8 × 7 = 56. Laat de 6 zakken: 26.',
                           '26 : 7 = 3 rest 5. Het quotiënt is 83, de rest is 5.'], [
                           gekend('82', 8 * 10 + 2, 'Bij de eenheden: 2 × 7 = 14. Dan blijft er 26 − 14 = 12 over. Dat '
                                  'is meer dan de deler 7: de 7 gaat er nog een keer in.'),
                           gekend('83 rest 5', f'{586 // 7} rest {586 % 7}', 'Goed gerekend! Typ alleen het quotiënt.'),
                           gekend('83 r 5', f'{586 // 7} r {586 % 7}', 'Goed gerekend! Typ alleen het quotiënt.'),
                           gekend('835', int(f'{586 // 7}{586 % 7}'), 'Goed gerekend! Typ alleen het quotiënt, zonder de '
                                  'rest.')],
                       'De rest is 5. Controle: 83 × 7 + 5 = 586.')
assert [s['q'] for s in P4['stappen']] == [8, 3] and P4['rest'] == 5 and 26 - 2 * 7 == 12 > 7
controle(P4['q'], 7, P4['rest'], 586)

REGELS = ['1. Begin links, bij de grootste plaats.', '2. Kan het niet? Neem een cijfer meer.',
          '3. Deel. Schrijf het cijfer in het quotiënt.', '4. Vermenigvuldig en trek af.',
          'De rest is kleiner dan de deler.', '5. Laat het volgende cijfer zakken.',
          'Gaat het niet? Schrijf 0 in het quotiënt', 'en laat het volgende cijfer zakken.',
          '6. Controleer met vermenigvuldigen:', 'quotiënt × deler + rest = deeltal.']
t_teken = [tekst((24 if r[0].isdigit() else 56, 62 + 45 * i), r, 26, CONTROLE if i >= 8 else None, id=f't-{i}')
           for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo deel je cijferend. Lees de stappen nog eens. Kan je ze zeggen zonder te kijken?',
          ba.zet(t_teken), 'Terugblik', ['2.2.19', '2.2.20', '2.2.23'])
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Cijferend delen',
          'Ik deel cijferend, tot 10 000, door een getal van één of twee cijfers. Ik begin links, bij de grootste '
          'plaats. Daarna controleer ik met vermenigvuldigen.', [
              ('deeltal', 'Het getal dat je verdeelt. In 936 : 4 is 936 het deeltal.'),
              ('deler', 'Het getal waardoor je deelt: over hoeveel je eerlijk verdeelt. In 936 : 4 is 4 de deler.'),
              ('quotiënt', 'De uitkomst van een deling. 936 : 4 = 234: het quotiënt is 234. In 27 : 4 = 6 rest 3 is 6 het '
                           'quotiënt.'),
              ('rest', 'Wat overblijft als je niet meer eerlijk kan verdelen. De rest is altijd kleiner dan de deler. '
                       '27 : 4 = 6 rest 3.'),
              ('opgaan', 'Een deling gaat op als de rest 0 is. 936 : 4 gaat op.'),
              ('cijferend delen', 'Delen op papier, plaats per plaats. Bij delen begin je links, bij de grootste plaats.'),
              ('eenheden', 'Losse blokjes. Het cijfer helemaal rechts. In 936 zijn er 6 eenheden.'),
              ('tientallen', 'Groepjes van 10, zoals een staaf. In 936 zijn er 3 tientallen: dat is 30.'),
              ('honderdtallen', 'Groepjes van 100, zoals een plaat. In 936 zijn er 9 honderdtallen: dat is 900.'),
              ('duizendtallen', 'Groepjes van 1 000. In 9 456 zijn er 9 duizendtallen: dat is 9 000.'),
              ('inwisselen', '1 van een soort ruilen voor 10 van de soort rechts ervan. 1 honderdtal is 10 tientallen. '
                             '1 tiental is 10 eenheden.'),
              ('laten zakken', 'Het volgende cijfer van het deeltal naar beneden schrijven, naast wat overbleef.'),
              ('tafel', 'De rij met maalsommen van één getal. De tafel van 12: 1 × 12 = 12, 2 × 12 = 24, 3 × 12 = 36, '
                        'enzovoort.'),
              ('omgekeerde bewerking', 'De bewerking die het terugdraait. Delen controleer je met vermenigvuldigen: '
                                       'quotiënt × deler + rest = deeltal.'),
          ], instap, [blokjes, kijk, doe, fout, alleen])

# ── Controle van het bord: lees elke deling terug zoals ze getekend staat ───


def eindstand(stappen):
    """Elke tekst met een id zoals hij getekend werd (de laatste versie telt)."""
    uit = {}
    for s in stappen:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees_rij(st, vv, r, tot='E'):
    return ''.join(st.get(f'{vv}-r{r}-{k}', '') for k in ORDE[:ORDE.index(tot) + 1])


def lees_q(st, vv):
    return ''.join(st.get(f'{vv}-q-{k}', '') for k in ORDE).strip()


VOLLEDIG = [(kijk['stappen'], 'k', K), (doe['stappen'][:5], 'd', D), (doe['stappen'][5:], 'e', E)]
assert doe['stappen'][5]['id'] == 'd6'
for stappen, vv, p in VOLLEDIG:
    st = eindstand(stappen)
    for r, cs in p['rijen'].items():
        assert lees_rij(st, vv, r) == ''.join(cs[k] for k in ORDE if k in cs), f'bord {vv}: rij {r}'
    assert int(lees_q(st, vv)) == p['q'] and st[f'{vv}-deler'] == str(p['b']), f'bord {vv}: quotiënt of deler'
    for s in p['stappen']:  # elke aftrekrij is quotiëntcijfer × deler, elke restrij is deel − product
        if 'aftrek_rij' in s:
            assert int(lees_rij(st, vv, s['aftrek_rij'])) == s['q'] * p['b'] == s['product']
            assert int(lees_rij(st, vv, s['deel_rij'], s['kol'])) == s['deel']
    TEL['bord'] += 1
st = eindstand([instap])
assert lees_rij(st, 'i', 0) == '738' and st['i-deler'] == '3' and lees_q(st, 'i') == '246'
TEL['bord'] += 1
st = eindstand(fout['stappen'])
assert lees_rij(st, 'f', 0) == '1535' and st['f-deler'] == '5'
for r, cs in FR.items():
    assert lees_rij(st, 'f', r) == ''.join(cs[k] for k in ORDE if k in cs), f'bord f: rij {r}'
assert st['f-jonas'] == str(JONAS) and ''.join(st[f'f-uit-{k}'] for k in ORDE).strip() == str(F['q'])
TEL['bord'] += 1
for s, p in zip(alleen['stappen'][:4], [P1, P2, P3, P4]):
    st = eindstand([s])
    vv = s['id']
    assert int(lees_rij(st, vv, 0)) == p['a'] and st[f'{vv}-deler'] == str(p['b']) and int(lees_q(st, vv)) == p['q']
    assert sum(1 for k in ORDE if f'{vv}-q-{k}' in st) == len(str(p['a']))  # evenveel vraagtekens als cijfers
    TEL['bord'] += 1
# De tafels: elke regel is i × deler.
for s in [d6, a3]:
    for el in s['teken']:
        if el['soort'] == 'tekst' and '-tafel-' in el['id']:
            t = el['delen'][0]['tekst']
            i, b, uitk = int(t.split(' × ')[0]), int(t.split(' × ')[1].split(' = ')[0]), int(t.split(' = ')[1].replace(' ', ''))
            assert i * b == uitk, f'tafel: {t}'
# Blokjes: wat elk kind krijgt is het quotiënt per plaats.
assert len(in_vak_pl) == 4 * 2 and len(in_vak_st) == 4 * 3 and len(in_vak_bl) == 4 * 4
assert len(in_vak_pl[0]['vervangt']) == 8 and len(in_vak_st[0]['vervangt']) - 3 == 12 and \
    len(in_vak_bl[0]['vervangt']) - 3 == 16

n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {TEL["delingen"]} delingen (stap per stap), {TEL["controles"]} controles, {TEL["sleutels"]} '
      f'antwoordsleutels, {TEL["fouten"]} gekende fouten, {TEL["tafels"]} tafels en {TEL["bord"]} delingen op het bord; '
      f'{n} bordelementen in de veilige zone. Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
