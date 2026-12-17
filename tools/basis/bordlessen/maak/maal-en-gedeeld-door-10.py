"""Generator van de bordles "Maal en gedeeld door 10, 100 en 1 000" (3de en 4de leerjaar, ODS_3406: 2.2.21).

Draaien vanuit de root van de repo:  python3 -I -B tools/basis/bordlessen/maak/maal-en-gedeeld-door-10.py
Schrijft public/basis/bordlessen/maal-en-gedeeld-door-10.json. Verantwoording: tools/basis/bordlessen/maal-en-gedeeld-door-10.md.

Het inzicht (één vorm, de hele les): in de positietabel D H T E schuift elk cijfer bij × 10 één plaats naar links (het wordt
10 keer meer waard), bij × 100 twee plaatsen en bij × 1 000 drie; bij gedeeld door evenveel plaatsen naar rechts. Een lege
plaats krijgt een 0. Je plakt geen 0 achteraan: de 0 komt er omdat een plaats leeg is.

Eigen bouwstenen (niet in bord.py): `tabel` (de positietabel met lijnen), `rij` (een getal in een rij van de tabel),
`schuif` (rekent het schuiven cijfer per cijfer na) en `pijlen` (de pijlen van het schuiven, uit `schuif`).
"""

import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent))
from bord import (  # noqa: E402
    CONTROLE, KIJK, KOLOM, KOP, KOPGROOTTE, LENEN, UITKOMST,
    Bord, cirkel, controleer_veilig, fase, getal, invul, keuze, koppen, les, lijn, nl, pijl, rechthoek, schrijf,
    stap, waarom,
)
from bord import tekst as _tekst  # noqa: E402

REPO = HIER.parents[3]
UIT = REPO / 'public' / 'basis' / 'bordlessen' / 'maal-en-gedeeld-door-10.json'
GESCHOVEN = set()  # elke opgave (getal, bewerking, m) die cijfer per cijfer nagerekend is
TEL = {'sommen': 0, 'sleutels': 0, 'fouten': 0, 'bord': 0}
DOEL = ['2.2.21']

# ── Rekenen: het schuiven in de positietabel ────────────────────────────────

PLAATS = {'E': 0, 'T': 1, 'H': 2, 'D': 3}
KOL_VAN = {v: k for k, v in PLAATS.items()}


def plaatsen(m):
    """Hoeveel plaatsen elk cijfer schuift bij × m of : m (10 -> 1, 100 -> 2, 1 000 -> 3): m is 10 × 10 × ..."""
    assert m in (10, 100, 1000), f'{m} is geen 10, 100 of 1 000'
    p, r = 0, m
    while r > 1:
        assert r % 10 == 0
        r //= 10
        p += 1
    return p


def cijfers(n):
    """De cijfers per plaats: {0: eenheden, 1: tientallen, ...}."""
    return {i: int(c) for i, c in enumerate(reversed(str(n)))}


def schuif(n, op, m):
    """Schuift elk cijfer van n `plaatsen(m)` naar links (×) of naar rechts (:), cijfer per cijfer, en vult lege plaatsen
    met 0. Geeft (uitkomst, lijst van (van-plaats, naar-plaats, cijfer)). Rekent na dat het klopt met n × m of n : m, dat de
    deling opgaat (wat rechts uit de tabel valt, is 0) en dat alles in D H T E past."""
    p = plaatsen(m)
    c = cijfers(n)
    stap_ = p if op == '×' else -p
    nieuw, bewegingen = {}, []
    for i, cf in c.items():
        j = i + stap_
        bewegingen.append((i, j, cf))
        if j < 0:
            assert cf == 0, f'{nl(n)} : {nl(m)} gaat niet op: het cijfer {cf} valt uit de tabel'
        else:
            nieuw[j] = cf
    hoogste = max(nieuw)
    uit = int(''.join(str(nieuw.get(j, 0)) for j in range(hoogste, -1, -1)))
    verwacht = n * m if op == '×' else n // m
    if op == ':':
        assert n % m == 0, f'{nl(n)} : {nl(m)} gaat niet op'
    assert uit == verwacht, f'{nl(n)} {op} {nl(m)}: het schuiven geeft {uit}, niet {verwacht}'
    assert uit < 10000 and n < 10000, f'{nl(n)} {op} {nl(m)} past niet in D H T E (tot 10 000)'
    GESCHOVEN.add((n, op, m))
    return uit, bewegingen


def lege_plaatsen(n, op, m):
    """De plaatsen die na het schuiven leeg zijn en een 0 krijgen (alleen bij maal)."""
    uit, bew = schuif(n, op, m)
    bezet = {j for _, j, _ in bew if j >= 0}
    return [j for j in range(len(str(uit))) if j not in bezet]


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


def te_veel_of_te_weinig(n, op, m, plaatsen_fout):
    """De fout: het verkeerde aantal plaatsen schuiven (bv. × 100 met één plaats)."""
    f = 10 ** plaatsen_fout
    return n * f if op == '×' else n // f


def eigen_nul_vergeten(n, m):
    """De fout bij maal: de 0 van het getal zelf vergeten (40 × 100 wordt 4 × 100 = 400)."""
    return int(str(n).rstrip('0')) * m


def alle_nullen_weg(n):
    """De fout bij delen: alle nullen wegdoen, ook die in het midden (3 060 wordt 36)."""
    return int(str(n).replace('0', ''))


def verwisseld(n, op, m):
    """De fout: maal en gedeeld door verwisselen."""
    return n // m if op == '×' else n * m



# ── Tekenen: de positietabel ────────────────────────────────────────────────


def tekst(plek, inhoud, grootte=30, kleur=None, uitlijning='links', id=None, verborgen_tot=None, plaatshouder=None,
          vervangt=None):
    """Zoals `tekst` uit bord.py, maar met `verborgen_tot` en `plaatshouder` op de 7de en 8ste plaats (die gebruikt
    deze les veel); `vervangt` alleen als trefwoord."""
    return _tekst(plek, inhoud, grootte, kleur, uitlijning, id, vervangt=vervangt, verborgen_tot=verborgen_tot,
                  plaatshouder=plaatshouder)


X_LIJNEN = [KOLOM['D'] - 30, KOLOM['H'] - 30, KOLOM['T'] - 30, KOLOM['E'] - 30, KOLOM['E'] + 30]
Y_A, Y_B = 140, 250          # basislijn van het getal en van de uitkomst
Y_NOT, Y_R2, Y_R3 = 330, 390, 445  # de notatie en twee regels eronder


def tabel(vv):
    """De positietabel: koppen D H T E in blauw, lijnen tussen de kolommen en onder de koppen (hulplijnen, blauw)."""
    lijnen = [lijn((x, 36), (x, 272), KOP, 2, f'{vv}-lijn{i}') for i, x in enumerate(X_LIJNEN)]
    return [*koppen(vv, 'DHTE'), lijn((X_LIJNEN[0], 74), (X_LIJNEN[-1], 74), KOP, 2, f'{vv}-kopstreep'), *lijnen]


def nieuwe_tabel(bord, vv):
    """Een nieuwe opgave in dezelfde fase: de tabel opnieuw, en het eerste element veegt het bord leeg."""
    t = tabel(vv)
    bord.leeg(t[0])
    return t


def rij(vv, naam, waarde, y, kleur=None, verborgen_tot=None):
    """Een getal in een rij van de tabel, rechts tegen E (id's vv-naam-D ... vv-naam-E)."""
    return getal(waarde, y, f'{vv}-{naam}', kleur, verborgen_tot=verborgen_tot)


def opteken(vv, op, m):
    """'× 100' of ': 100' tussen de twee rijen, links van de tabel, in oranje (zoals de pijlen)."""
    return tekst((205, 205), f'{op} {nl(m)}', 30, LENEN, 'rechts', f'{vv}-op')


def pijlen(vv, n, op, m):
    """Eén pijl per cijfer, van zijn plaats in de bovenste rij naar zijn nieuwe plaats; een cijfer dat rechts uit de tabel
    schuift (een 0 bij delen), krijgt een pijl tot voorbij de E."""
    _, bew = schuif(n, op, m)
    uit = []
    for i, j, _ in bew:
        x0 = KOLOM[KOL_VAN[i]]
        x1 = KOLOM[KOL_VAN[j]] if j >= 0 else KOLOM['E'] + 60 * (-j)
        uit.append(pijl((x0, 152), (x1, 208), LENEN, 3, f'{vv}-pijl-{KOL_VAN[i]}'))
    return uit


def nul_kader(vv, plaats):
    """Een gele cirkel rond een 0 op een lege plaats in de onderste rij: kijk hier."""
    return cirkel((KOLOM[KOL_VAN[plaats]], Y_B - 16), 26, KIJK, 3, f'{vv}-kijk-{KOL_VAN[plaats]}')


# ── Instap ──────────────────────────────────────────────────────────────────

I_UIT, _ = schuif(52, '×', 100)
bi = Bord('i')
instap = stap('instap', 'Eerst een korte vraag. Kan je dit al? Dan mag je meteen alleen oefenen.',
              bi.zet(tabel('i'), rij('i', 'a', 52, Y_A), opteken('i', '×', 100),
                     rij('i', 'b', str(I_UIT).rjust(4), Y_B, UITKOMST, 'instap'),
                     tekst((24, Y_NOT), f'52 × 100 = {nl(I_UIT)}', 40, None, 'links', 'i-not', 'instap',
                           '52 × 100 = ?')),
              doelen=DOEL, invul=invul('52 × 100 =', sleutel('5200', I_UIT), []))

# ── Kijk mee: blokjes (34 × 10) ─────────────────────────────────────────────

N = 34
K10, _ = schuif(N, '×', 10)
assert K10 == 340 and cijfers(N) == {0: 4, 1: 3}

PLAAT = lambda i, y: [(32 + 30 * i, y), (56 + 30 * i, y), (56 + 30 * i, y + 24), (32 + 30 * i, y + 24)]
STAAF_X = lambda i: 200 + 14 * i
BLOK_X = lambda i: 392 + 18 * i
blok = lambda x, y, kleur=None, id=None: rechthoek(x, y, x + 10, y + 10, kleur=kleur, id=id)

bb = Bord('b')
oud_st = [lijn((STAAF_X(i), 74), (STAAF_X(i), 114), KOP, 5, f'a-st{i}') for i in range(3)]
oud_bl = [blok(BLOK_X(i), 88, id=f'a-bl{i}') for i in range(4)]
b1 = stap('b1', 'We rekenen 34 × 10. Eerst met blokjes. Een klein blokje is een eenheid. Een staaf is een tiental. Een '
          'plaat is een honderdtal. Ik leg 34: 3 staven en 4 blokjes.', bb.zet(
              lijn((185, 30), (185, 400), id='sep1'), lijn((375, 30), (375, 400), id='sep2'),
              tekst((102, 60), 'H', KOPGROOTTE, KOP, 'midden', 'kop-H'),
              tekst((280, 60), 'T', KOPGROOTTE, KOP, 'midden', 'kop-T'),
              tekst((477, 60), 'E', KOPGROOTTE, KOP, 'midden', 'kop-E'),
              oud_st, oud_bl, tekst((300, 455), '34 × 10', 34, None, 'midden', 'som')),
          'Leg het getal', DOEL)

nieuw_st = [lijn((STAAF_X(i), 150), (STAAF_X(i), 190), LENEN, 5, f'n-st{i}') for i in range(cijfers(N)[0])]
tien_bl = [blok(392 + 17 * i, 130, LENEN, f'tien-bl{i}') for i in range(10)]
b2 = stap('b2', '× 10 betekent: 10 keer zoveel. Ik begin bij de blokjes. 10 keer 1 blokje zijn 10 blokjes. Kijk: 10 '
          'blokjes naast elkaar vormen 1 staaf. Dus elk blokje wordt een staaf. Uit 4 blokjes worden 4 staven. Ze gaan '
          'naar de tientallen.',
          bb.zet(tien_bl, rechthoek(385, 123, 571, 148, kleur=CONTROLE, id='tien-bl-kader'),
                 tekst((477, 178), '10 blokjes vormen 1 staaf', 24, LENEN, 'midden', 'tien-bl-tekst'),
                 pijl((383, 138), (254, 162), LENEN, 3, 'pijl-E'), nieuw_st),
          'Elk blokje wordt een staaf', DOEL, wijs_naar=(220, 170))

nieuw_pl = [rechthoek(*PLAAT(i, 158)[0], *PLAAT(i, 158)[2], kleur=LENEN, vulling=True, id=f'n-pl{i}')
            for i in range(cijfers(N)[1])]
tien_st = [lijn((200 + 13 * i, 222), (200 + 13 * i, 258), LENEN, 5, f'tien-st{i}') for i in range(10)]
b3 = stap('b3', 'Nu de staven. 10 keer 1 staaf zijn 10 staven. Kijk: 10 staven naast elkaar vormen 1 plaat. Dus elke '
          'staaf wordt een plaat. Uit 3 staven worden 3 platen. Ze gaan naar de honderdtallen.',
          bb.zet(tien_st, rechthoek(191, 214, 330, 266, kleur=CONTROLE, id='tien-st-kader'),
                 tekst((280, 292), '10 staven vormen 1 plaat', 24, LENEN, 'midden', 'tien-st-tekst'),
                 pijl((189, 236), (150, 186), LENEN, 3, 'pijl-T'), nieuw_pl),
          'Elke staaf wordt een plaat', DOEL, wijs_naar=(90, 170))
assert len(tien_bl) == 10 and len(tien_st) == 10 and len(nieuw_st) == 4 and len(nieuw_pl) == 3  # 10 blokjes = 1 staaf, 10 staven = 1 plaat
assert 3 * 100 + 4 * 10 + 0 * 1 == K10  # 3 platen, 4 staven, geen blokjes

eerste = tekst((102, 385), '3', 44, UITKOMST, 'midden', 'uit-H')
b4 = stap('b4', 'Nu ligt er: 3 platen, 4 staven en geen blokjes. Dat is 340. Dus 34 × 10 = 340. Alles schoof één plaats naar '
          'links. Bij de eenheden ligt niets meer. Daarom schrijf ik daar een 0.', bb.zet(
              *bb.weg(eerste, [e['id'] for e in oud_st + oud_bl + tien_bl + tien_st]
                    + ['pijl-E', 'pijl-T', 'tien-bl-kader', 'tien-bl-tekst', 'tien-st-kader', 'tien-st-tekst']),
              tekst((280, 385), '4', 44, UITKOMST, 'midden', 'uit-T'),
              tekst((477, 385), '0', 44, UITKOMST, 'midden', 'uit-E'),
              tekst((300, 455), '34 × 10 = 340', 34, None, 'midden', 'som2', vervangt=['som'])),
          'Lees de uitkomst', DOEL)
blokjes = fase('blokjes', 'kijk', 'Kijk mee: blokjes', [b1, b2, b3, b4])

# ── Kijk mee: de positietabel ───────────────────────────────────────────────

bk = Bord('k')
k1 = stap('k1', 'Nu doen we hetzelfde met cijfers. Dit is een positietabel: D, H, T en E. Elk cijfer staat op zijn '
          'plaats. Ik schrijf 34: de 3 bij de T, de 4 bij de E.',
          bk.zet(tabel('k'), rij('k', 'a', N, Y_A)), 'Schrijf in de tabel', DOEL)
k2 = stap('k2', '× 10: elk cijfer wordt 10 keer meer waard. Daarom schuift het één plaats naar links. De 4 eenheden '
          'worden 4 tientallen. De 3 tientallen worden 3 honderdtallen. Net zoals bij de blokjes.',
          bk.zet(opteken('k', '×', 10), pijlen('k', N, '×', 10),
                 tekst((KOLOM['H'], Y_B), '3', 46, UITKOMST, 'midden', 'k-b-H'),
                 tekst((KOLOM['T'], Y_B), '4', 46, UITKOMST, 'midden', 'k-b-T')),
          'Schuif naar links', DOEL, wijs_naar=(340, 180))
assert lege_plaatsen(N, '×', 10) == [0]
k3 = stap('k3', 'Kijk naar de E: die is nu leeg. Op een lege plaats schrijf ik een 0. Zonder die 0 lees je 34, en niet '
          '340. 34 × 10 = 340. Ik plak dus geen 0 achteraan. De 0 komt er omdat de E leeg is.',
          bk.zet(tekst((KOLOM['E'], Y_B), '0', 46, UITKOMST, 'midden', 'k-b-E'), nul_kader('k', 0),
                 tekst((24, Y_NOT), f'34 × 10 = {nl(K10)}', 40, None, 'links', 'k-not')),
          'Een lege plaats krijgt een 0', DOEL, wijs_naar=(430, 234))

K100, _ = schuif(N, '×', 100)
assert K100 == 3400 and lege_plaatsen(N, '×', 100) == [0, 1]
k4 = stap('k4', 'Nu 34 × 100. 100 is 10 × 10. Elk cijfer wordt dus twee keer 10 keer meer waard. Het schuift twee '
          'plaatsen naar links. De 4 gaat van de E naar de H. De 3 gaat van de T naar de D.', bk.zet(
              nieuwe_tabel(bk, 'k2'), rij('k2', 'a', N, Y_A), opteken('k2', '×', 100),
              pijlen('k2', N, '×', 100),
              tekst((KOLOM['D'], Y_B), '3', 46, UITKOMST, 'midden', 'k2-b-D'),
              tekst((KOLOM['H'], Y_B), '4', 46, UITKOMST, 'midden', 'k2-b-H')),
          'Schuif twee plaatsen', DOEL, wijs_naar=(310, 180))
k5 = stap('k5', 'Nu zijn de T en de E leeg. Allebei krijgen ze een 0. 34 × 100 = 3 400.', bk.zet(
    tekst((KOLOM['T'], Y_B), '0', 46, UITKOMST, 'midden', 'k2-b-T'),
    tekst((KOLOM['E'], Y_B), '0', 46, UITKOMST, 'midden', 'k2-b-E'), nul_kader('k2', 1), nul_kader('k2', 0),
    tekst((24, Y_NOT), f'34 × 100 = {nl(K100)}', 40, None, 'links', 'k2-not')),
    'Twee lege plaatsen', DOEL, wijs_naar=(400, 234))

K1000, _ = schuif(5, '×', 1000)
assert K1000 == 5000 and lege_plaatsen(5, '×', 1000) == [0, 1, 2]
k6 = stap('k6', 'En × 1 000? 1 000 is 10 × 100. Elk cijfer schuift drie plaatsen naar links. Neem 5 × 1 000. De 5 gaat '
          'van de E naar de D. De H, de T en de E zijn leeg: drie nullen. 5 × 1 000 = 5 000.', bk.zet(
              nieuwe_tabel(bk, 'k3'), rij('k3', 'a', 5, Y_A), opteken('k3', '×', 1000),
              pijlen('k3', 5, '×', 1000), rij('k3', 'b', K1000, Y_B, UITKOMST),
              [nul_kader('k3', p) for p in (2, 1, 0)],
              tekst((24, Y_NOT), f'5 × 1 000 = {nl(K1000)}', 40, None, 'links', 'k3-not')),
          'Maal 1 000', DOEL)

D3400, _ = schuif(K100, ':', 100)
assert D3400 == N
k7 = stap('k7', 'Nu omgekeerd: 3 400 : 100. Bij gedeeld door 10 wordt elk cijfer 10 keer kleiner: het is nog maar een tiende '
          'waard. Het schuift één '
          'plaats naar rechts. Bij : 100 gebeurt dat twee keer: twee plaatsen naar rechts. De 3 gaat van de D naar de '
          'T. De 4 gaat van de H naar de E.', bk.zet(
              nieuwe_tabel(bk, 'k4'), rij('k4', 'a', K100, Y_A), opteken('k4', ':', 100),
              pijlen('k4', K100, ':', 100), rij('k4', 'b', D3400, Y_B, UITKOMST)),
          'Delen: naar rechts', DOEL, wijs_naar=(400, 180))
k8 = stap('k8', 'En de twee nullen? Die schuiven uit de tabel, voorbij de E. Dat mag, want het zijn nullen: er gaat '
          'niets verloren. Stond daar een ander cijfer, dan lukte deze deling zo niet. 3 400 : 100 = 34. Dat is de opgave van daarnet, omgekeerd: 34 × 100 = 3 400.', bk.zet(
              tekst((24, Y_NOT), f'{nl(K100)} : 100 = {nl(D3400)}', 40, None, 'links', 'k4-not'),
              tekst((24, Y_R2), f'Omgekeerd: {nl(N)} × 100 = {nl(K100)}', 30, CONTROLE, 'links', 'k4-omg')),
          'De nullen schuiven uit de tabel', DOEL, wijs_naar=(520, 200))
k9 = stap('k9', 'Denk nog eens terug aan de eerste opgave: 34 × 10 = 340.',
          bk.zet(tekst((24, Y_R3), f'34 × 10 = {nl(K10)}', 30, KIJK, 'links', 'k-terug')), doelen=DOEL,
          wijs_naar=(120, 440), waarom=waarom(
              'Waarom staat er bij 34 × 10 een 0 achteraan?',
              'Elk cijfer schuift één plaats naar links, want het wordt 10 keer meer waard. De 4 eenheden worden 4 '
              'tientallen. Bij de eenheden blijft een lege plaats over. Daar schrijf je een 0. Je plakt dus geen 0 '
              'achteraan: de 0 komt er omdat de E leeg is.'),
          klasmoment='Overleg met je buur: waarom komt er een 0? Steek daarna je vinger op.')
kijk = fase('kijk', 'kijk', 'Kijk mee: de positietabel', [k1, k2, k3, k4, k5, k6, k7, k8, k9])

# ── Doe mee ─────────────────────────────────────────────────────────────────

D1, _ = schuif(40, '×', 100)
assert D1 == 4000 and lege_plaatsen(40, '×', 100) == [0, 1]
bd = Bord('d')
d1 = stap('d1', 'Een nieuwe opgave: 40 × 100. Ik schrijf 40 in de positietabel: de 4 bij de T, de 0 bij de E. Let op: 40 '
          'heeft zelf al een 0. Nu jij.', bd.zet(
              tabel('d'), rij('d', 'a', 40, Y_A), opteken('d', '×', 100),
              tekst((24, Y_NOT), f'40 × 100 = {nl(D1)}', 40, None, 'links', 'd-not', 'd3', '40 × 100 = ?')),
          'Hoeveel plaatsen?', DOEL,
          invul=invul('Hoeveel plaatsen schuift elk cijfer naar links?', sleutel('2', plaatsen(100)), [
              '100 is 10 × 10. Hoeveel keer schuift het cijfer dus één plaats?',
              'Bij × 10 schuift het cijfer één plaats. Bij × 100 doe je dat nog een keer.',
              'Twee keer één plaats: elk cijfer schuift 2 plaatsen naar links.'], [
              gekend('1', plaatsen(10), 'Eén plaats is bij × 10. Hier vermenigvuldig je met 100. 100 is 10 × 10: hoeveel '
                     'keer schuif je dan één plaats?'),
              gekend('3', plaatsen(1000), 'Drie plaatsen is bij × 1 000. Hier vermenigvuldig je met 100.'),
              gekend('100', 100, 'Je typte het getal waarmee je vermenigvuldigt. De vraag is: hoeveel plaatsen schuift '
                     'elk cijfer?')]),
          klasmoment='Schrijf op je wisbordje hoeveel plaatsen. Steek je wisbordje omhoog.')
d2 = stap('d2', 'Ja, 2 plaatsen. Ik teken de pijlen. De 4 gaat van de T naar de D. De 0 van 40 schuift mee: van de E naar '
          'de H. Nu jij.', bd.zet(
              pijlen('d', 40, '×', 100),
              tekst((KOLOM['D'], Y_B), '4', 46, UITKOMST, 'midden', 'd-b-D'),
              tekst((KOLOM['H'], Y_B), '0', 46, UITKOMST, 'midden', 'd-b-H'),
              tekst((KOLOM['T'], Y_B), '0', 46, UITKOMST, 'midden', 'd-b-T', 'd2'),
              tekst((KOLOM['E'], Y_B), '0', 46, UITKOMST, 'midden', 'd-b-E', 'd2')),
          'Vul de lege plaatsen', DOEL, wijs_naar=(400, 234),
          invul=invul('Welk cijfer schrijf je op de lege plaatsen bij de T en de E?', sleutel('0', 0), [
              'Wat schrijf je op een plaats waar niets staat?',
              'Zonder cijfer op de lege plaatsen lees je 40. Maar de 4 staat nu bij de D.',
              'Een lege plaats krijgt een 0.'], [
              gekend('4', cijfers(D1)[3], 'De 4 staat al bij de D. Wat schrijf je op een plaats waar niets staat?')]))
d3 = stap('d3', 'Lees nu het getal in de tabel.', [], 'Lees het getal', DOEL,
          invul=invul('40 × 100 =', sleutel('4000', D1), [
              'Welke cijfers staan er bij de D, de H, de T en de E?',
              'Bij de D staat 4. Lees ook de cijfers bij de H, de T en de E.',
              'Dat zijn 4 duizendtallen: 4 000.'], [
              gekend('400', eigen_nul_vergeten(40, 100), 'Je vergat de 0 van 40. Ook die schuift mee, naar de H. '
                     '4 × 100 = 400, maar hier staat 40 × 100.'),
              gekend('40000', te_veel_of_te_weinig(40, '×', 100, 3), 'Je schoof drie plaatsen: dat is × 1 000. Bij '
                     '× 100 schuift elk cijfer 2 plaatsen.')],
              na_juist='De 0 van 40 schoof mee naar de H.'))

D2 = 3060
D2_UIT, D2_BEW = schuif(D2, ':', 10)
assert D2_UIT == 306 and cijfers(D2_UIT) == {0: 6, 1: 0, 2: 3}
assert (2, 1, 0) in D2_BEW and (1, 0, 6) in D2_BEW and (0, -1, 0) in D2_BEW  # 0 van H naar T, 6 van T naar E, 0 valt weg
d4 = stap('d4', 'Nu een deling: 3 060 : 10. Ik schrijf 3 060 in de tabel. Let op: er staat een 0 in het midden en een 0 '
          'achteraan. Bij gedeeld door schuiven de cijfers naar rechts.', bd.zet(
              nieuwe_tabel(bd, 'e'), rij('e', 'a', D2, Y_A), opteken('e', ':', 10),
              tekst((24, Y_NOT), f'{nl(D2)} : 10 = {nl(D2_UIT)}', 40, None, 'links', 'e-not', 'd6',
                    f'{nl(D2)} : 10 = ?')),
          'Hoeveel plaatsen?', DOEL,
          invul=invul('Hoeveel plaatsen schuift elk cijfer naar rechts?', sleutel('1', plaatsen(10)), [
              'Je deelt door 10. Hoeveel keer wordt het cijfer 10 keer kleiner?',
              'Eén keer 10 keer kleiner: het cijfer schuift één plaats.'], [
              gekend('10', 10, 'Je typte het getal waardoor je deelt. De vraag is: hoeveel plaatsen schuift elk '
                     'cijfer?'),
              gekend('2', plaatsen(100), 'Twee plaatsen is bij : 100. Hier deel je door 10.')]))
d5 = stap('d5', 'Ja, 1 plaats naar rechts. De 3 gaat van de D naar de H. Nu jij: welk cijfer komt bij de T?', bd.zet(
    tekst((KOLOM['H'], Y_B), '3', 46, UITKOMST, 'midden', 'e-b-H'),
    tekst((KOLOM['T'], Y_B), '0', 46, UITKOMST, 'midden', 'e-b-T', 'd5'),
    tekst((KOLOM['E'], Y_B), '6', 46, UITKOMST, 'midden', 'e-b-E', 'd6')),
    'Schuif naar rechts', DOEL, wijs_naar=(370, 234),
    invul=invul('Welk cijfer komt er bij de T?', sleutel('0', cijfers(D2_UIT)[1]), [
        'Elk cijfer schuift één plaats naar rechts. Welk cijfer stond links van de T, bij de H?',
        'Kijk welk cijfer er bij de H stond. Dat cijfer schuift één plaats naar rechts.',
        'De 0 van de H komt bij de T.'], [
        gekend('6', cijfers(D2)[1], 'De 6 stond bij de T. Die schuift naar de E. Bij de T komt het cijfer dat bij de H '
               'stond.'),
        gekend('3', cijfers(D2)[3], 'De 3 gaat van de D naar de H. Bij de T komt het cijfer dat bij de H stond.')]),
    klasmoment='Schrijf op je wisbordje welk cijfer bij de T komt.')
d6 = stap('d6', 'Ja, de 0 van het midden schuift mee naar de T. Lees nu het getal.', [], 'Lees het getal', DOEL,
          invul=invul(f'{nl(D2)} : 10 =', sleutel('306', D2 // 10), [
              'Welke cijfers komen bij de H, de T en de E?',
              'De 3 en de 0 staan al op het bord. Waar komt de 6 van de T?',
              'In de tabel staat nu 306.'], [
              gekend('36', alle_nullen_weg(D2), 'Je deed ook de 0 in het midden weg. Alleen de 0 van de E schuift uit '
                     'de tabel.'),
              gekend('30600', verwisseld(D2, ':', 10), 'Je schoof naar links: dat is × 10. Bij gedeeld door schuif je '
                     'naar rechts.')],
              na_juist='Alleen de 0 achteraan schoof uit de tabel. De 0 in het midden schoof mee.'))
D2_TERUG, _ = schuif(D2_UIT, '×', 10)
assert D2_TERUG == D2
d7 = stap('d7', 'Ik teken de pijlen. Controleer nu met de omgekeerde bewerking: maal 10. Krijg je het getal waarmee '
          'je begon, dan klopt het.',
          bd.zet(pijlen('e', D2, ':', 10),
                 tekst((24, Y_R2), f'Controle: {nl(D2_UIT)} × 10 = {nl(D2)}', 30, CONTROLE, 'links', 'e-contr', 'd7',
                       f'Controle: {nl(D2_UIT)} × 10 = ?')),
          'Controleer met maal', DOEL,
          invul=invul('306 × 10 =', sleutel('3060', D2_TERUG), [
              'Bij × 10 schuift elk cijfer één plaats naar links.',
              'Waar komt de 3? En wat schrijf je op de plaats die leeg blijft?',
              'De lege E krijgt een 0: 3 060.'], [
              gekend('30600', te_veel_of_te_weinig(306, '×', 10, 2), 'Je schoof twee plaatsen: dat is × 100. Bij '
                     '× 10 schuift elk cijfer 1 plaats.')],
              na_juist='Dat is het getal waarmee je begon. Je deling klopt.'))
doe = fase('doe', 'doe', 'Doe mee', [d1, d2, d3, d4, d5, d6, d7])

# ── Zoek de fout: Lien rekent 6 000 : 100 en schuift drie plaatsen ──────────

F_N, F_M = 6000, 100
F_UIT, _ = schuif(F_N, ':', F_M)
LIEN = te_veel_of_te_weinig(F_N, ':', F_M, 3)
assert F_UIT == 60 and LIEN == 6 and LIEN == alle_nullen_weg(F_N)
assert LIEN * 100 == 600 and F_UIT * 100 == F_N  # de controle die Lien had kunnen doen
LIEN_ZIN = f'{nl(F_N)} : {nl(F_M)} = {nl(LIEN)}'
bf = Bord('f')
f1 = stap('f1', f'Lien rekende {nl(F_N)} : {nl(F_M)}. Kijk naar haar tabel op het bord. Zij kwam {nl(LIEN)} uit.',
          bf.zet(tabel('f'), rij('f', 'a', F_N, Y_A), opteken('f', ':', F_M), rij('f', 'lien', LIEN, Y_B),
                 tekst((24, 318), 'Zo rekende Lien:', 28, None, 'links', 'f-titel'),
                 tekst((24, 368), LIEN_ZIN, 40, None, 'links', 'f-lien')),
          doelen=DOEL, wijs_naar=(430, 234))
f2 = stap('f2', 'Lien maakte één fout.', [], doelen=DOEL, keuze=keuze('Welke fout maakte Lien?', [
    ('Ze schoof de cijfers naar links in plaats van naar rechts.',
     'Nee. Haar 6 staat bij de E. Ze schoof dus wel naar rechts.', False),
    ('Ze schoof elk cijfer drie plaatsen in plaats van twee.',
     'Juist! Drie plaatsen is : 1 000. Bij : 100 schuift elk cijfer 2 plaatsen. De 6 komt dan bij de T: 60. Met een '
     'controle had Lien het gezien: 6 × 100 = 600, en dat is niet 6 000.', True),
    ('Ze schoof elk cijfer maar één plaats naar rechts.',
     'Nee. Bij één plaats stond haar 6 bij de H. Dan kwam ze 600 uit.', False),
    ('Ze had moeten vermenigvuldigen in plaats van delen.',
     'Nee. De opgave is gedeeld door 100. Delen is juist.', False),
]), klasmoment='Zoek de fout samen met je buur. Steek je vinger op als je ze gevonden hebt.')
assert te_veel_of_te_weinig(F_N, ':', F_M, 1) == 600  # de afleider "één plaats"
f3 = stap('f3', 'Ik veeg de 6 van Lien uit de tabel en streep haar uitkomst door. Reken nu zelf.', bf.zet(
    *bf.weg(lijn((24, 356), (330, 356), CONTROLE, 3, 'f-weg'), ['f-lien-E']),
    rij('f', 'b', str(F_UIT).rjust(4), Y_B, UITKOMST, 'f3'),
    tekst((24, 440), f'{nl(F_N)} : {nl(F_M)} = {nl(F_UIT)}', 40, UITKOMST, 'links', 'f-juist', 'f3',
          f'{nl(F_N)} : {nl(F_M)} = ?')),
    'Verbeter de opgave', DOEL,
    invul=invul(f'{nl(F_N)} : {nl(F_M)} =', sleutel('60', F_UIT), [
        'Bij : 100 schuift elk cijfer hoeveel plaatsen naar rechts?',
        'Twee plaatsen. De 6 gaat van de D naar de T.',
        'Bij de T staat 6. De 0 van de H komt bij de E. Dat is 60.'], [
        gekend('6', LIEN, 'Dat is de uitkomst van Lien. Je schoof drie plaatsen: dat is : 1 000.'),
        gekend('600', te_veel_of_te_weinig(F_N, ':', F_M, 1), 'Je schoof maar één plaats: dat is : 10. Bij : 100 '
               'schuift elk cijfer 2 plaatsen.')],
        na_juist=f'Controle: {nl(F_UIT)} × 100 = {nl(F_N)}.'))
fout = fase('fout', 'fout', 'Zoek de fout', [f1, f2, f3])

# ── Alleen: vier opgaven die echt verschillen ───────────────────────────────

ba = Bord('a')


def alleen_opgave(nr, n, op, m, uitleg, hints, fouten, na_juist=None, omgekeerd=False):
    """Een opgave in Alleen: de tabel met het getal en vier vraagtekens (zo verraadt het bord niet hoe lang de uitkomst
    is), geen pijlen. `omgekeerd`: ? × m = n; dan staan de vraagtekens bovenaan en is het antwoord het getal."""
    vv = sid = f'a{nr}'
    if omgekeerd:
        gezocht, _ = schuif(n, ':', m)
        terug, _ = schuif(gezocht, '×', m)
        assert terug == n, f'{nl(gezocht)} × {nl(m)} moet {nl(n)} zijn'
        boven = rij(vv, 'a', str(gezocht).rjust(4), Y_A, UITKOMST, sid)
        onder = rij(vv, 'b', n, Y_B)
        zin, label, plaats = f'{nl(gezocht)} × {nl(m)} = {nl(n)}', f'? × {nl(m)} = {nl(n)}', f'? × {nl(m)} = {nl(n)}'
        antwoord, teken_op = gezocht, '×'
    else:
        antwoord, _ = schuif(n, op, m)
        boven = rij(vv, 'a', n, Y_A)
        onder = rij(vv, 'b', str(antwoord).rjust(4), Y_B, UITKOMST, sid)
        zin, label, plaats = f'{nl(n)} {op} {nl(m)} = {nl(antwoord)}', f'{nl(n)} {op} {nl(m)} =', f'{nl(n)} {op} {nl(m)} = ?'
        teken_op = op
    teken = [*tabel(vv), *boven, opteken(vv, teken_op, m), *onder,
             tekst((24, Y_NOT), zin, 40, None, 'links', f'{vv}-not', sid, plaats)]
    if nr > 1:
        ba.leeg(teken[0])
    return stap(sid, uitleg, ba.zet(teken), 'Reken alleen', DOEL, invul=invul(
        label, sleutel(str(antwoord), antwoord), hints, fouten, True, na_juist)), antwoord


a1, R1 = alleen_opgave(1, 260, '×', 10, 'Nu reken je helemaal alleen. Denk aan de positietabel. Kies eerst hoe zeker '
                       'je bent.', [
                           'Bij × 10 schuift elk cijfer hoeveel plaatsen naar links?',
                           'Eén plaats naar links. Ook de 0 van 260 schuift mee. Wat komt er op de plaats die leeg blijft?',
                           'De lege E krijgt een 0: 2 600.'], [
                           gekend('26', verwisseld(260, '×', 10), 'Je deelde door 10. Bij maal schuif je naar links.'),
                           gekend('26000', te_veel_of_te_weinig(260, '×', 10, 2), 'Je schoof twee plaatsen: dat is '
                                  '× 100. Bij × 10 schuift elk cijfer 1 plaats.')],
                       'De 0 van 260 schoof mee naar de T.')
assert R1 == 2600 and lege_plaatsen(260, '×', 10) == [0]

a2, R2 = alleen_opgave(2, 9000, ':', 1000, 'Nog een opgave. Nu een deling.', [
    'Bij : 1 000 schuift elk cijfer hoeveel plaatsen naar rechts?',
    'Drie plaatsen naar rechts. Waar komt de 9?',
    'De drie nullen schuiven uit de tabel. Er blijft 9 over.'], [
    gekend('90', te_veel_of_te_weinig(9000, ':', 1000, 2), 'Je schoof twee plaatsen: dat is : 100. Bij : 1 000 '
           'schuift elk cijfer 3 plaatsen.'),
    gekend('900', te_veel_of_te_weinig(9000, ':', 1000, 1), 'Je schoof één plaats: dat is : 10. Bij : 1 000 schuift '
           'elk cijfer 3 plaatsen.')])
assert R2 == 9

a3, R3 = alleen_opgave(3, 2500, '×', 100, 'Nu een omgekeerde vraag. Welk getal maal 100 is 2 500? Kijk naar de '
                       'tabel: de vraagtekens staan nu bovenaan.', [
                           'Ga terug: deel 2 500 door 100.',
                           'Bij : 100 schuift elk cijfer 2 plaatsen naar rechts. Waar komen de 2 en de 5?',
                           '2 500 : 100 = 25. Controle: 25 × 100 = 2 500.'], [
                           gekend('250', te_veel_of_te_weinig(2500, ':', 100, 1), 'Je schoof maar één plaats terug. '
                                  'Controle: 250 × 100 = 25 000, en niet 2 500.'),
                           gekend('250000', verwisseld(2500, ':', 100), 'Je rekende 2 500 × 100. Maar je zoekt het '
                                  'getal waarmee je begint: ga terug met : 100.')],
                       'Je ging terug met de omgekeerde bewerking: 2 500 : 100 = 25.', omgekeerd=True)
assert R3 == 25 and 25 * 100 == 2500
assert 250 * 100 == 25000  # de controle in de gekende fout "250" (past niet in D H T E, dus zonder schuif)
TEL['sommen'] += 1

a4, R4 = alleen_opgave(4, 7, '×', 1000, 'De laatste opgave. Reken rustig.', [
    'Bij × 1 000 schuift elk cijfer hoeveel plaatsen naar links?',
    'Drie plaatsen naar links. Wat schrijf je op de lege plaatsen?',
    'De H, de T en de E zijn leeg: drie nullen. 7 000.'], [
    gekend('700', te_veel_of_te_weinig(7, '×', 1000, 2), 'Je schoof twee plaatsen: dat is × 100. Bij × 1 000 schuift '
           'elk cijfer 3 plaatsen.'),
    gekend('70', te_veel_of_te_weinig(7, '×', 1000, 1), 'Je schoof één plaats: dat is × 10. Bij × 1 000 schuift elk '
           'cijfer 3 plaatsen.')])
assert R4 == 7000 and lege_plaatsen(7, '×', 1000) == [0, 1, 2]

REGELS = ['1. × 10: 1 plaats naar links.', '× 100: 2 plaatsen, × 1 000: 3 plaatsen.',
          '2. Gedeeld door 10, 100 of 1 000:', 'evenveel plaatsen naar rechts.', '3. Je plakt geen 0 achteraan:',
          'een lege plaats krijgt een 0.', '4. Een 0 van het getal schuift mee.']
t_teken = [tekst((24 if r[0].isdigit() else 56, 70 + 62 * i), r, 28, CONTROLE if i in (4, 5) else None, id=f't-{i}')
           for i, r in enumerate(REGELS)]
ba.leeg(t_teken[0])
t1 = stap('t1', 'Zo reken je maal en gedeeld door 10, 100 en 1 000. Lees de regels nog eens. Kan je ze zeggen zonder '
          'te kijken?', ba.zet(t_teken), 'Terugblik', DOEL)
alleen = fase('alleen', 'alleen', 'Alleen', [a1, a2, a3, a4, t1])

# ── De les ──────────────────────────────────────────────────────────────────

LES = les('Maal en gedeeld door 10, 100 en 1 000',
          'Ik vermenigvuldig met 10, 100 en 1 000 en ik deel door 10, 100 en 1 000. In de positietabel zie ik waarom: '
          'elk cijfer schuift op.', [
              ('positietabel', 'Een tabel met een vak voor elke plaats: D, H, T en E. Elk cijfer staat op zijn plaats.'),
              ('plaats', 'Waar een cijfer staat: bij de E, de T, de H of de D. De plaats zegt hoeveel het cijfer waard '
                         'is.'),
              ('eenheden', 'Losse blokjes. Het cijfer helemaal rechts. In 34 zijn er 4 eenheden.'),
              ('tientallen', 'Groepjes van 10, zoals een staaf. In 34 zijn er 3 tientallen: dat is 30.'),
              ('honderdtallen', 'Groepjes van 100, zoals een plaat. In 340 zijn er 3 honderdtallen: dat is 300.'),
              ('duizendtallen', 'Groepjes van 1 000. In 3 400 zijn er 3 duizendtallen: dat is 3 000.'),
              ('vermenigvuldigen', 'Maal rekenen. Bij 34 × 10 vermenigvuldig je 34 met 10.'),
              ('delen', 'Gedeeld door rekenen. Bij 3 400 : 100 deel je 3 400 door 100.'),
              ('omgekeerde bewerking', 'De bewerking die het terugdraait. Delen door 100 draai je terug met maal 100.'),
          ], instap, [blokjes, kijk, doe, fout, alleen])

# ── Controle van het bord: de getallen per opgave, zoals ze getekend staan ──


def eindstand(stappen):
    """Elke tekst met een id zoals hij getekend werd (de laatste versie telt)."""
    uit = {}
    for s in stappen:
        for el in s['teken']:
            if el['soort'] == 'tekst':
                uit[el['id']] = ''.join(d['tekst'] for d in el['delen'])
    return uit


def lees(st, vv, naam):
    s = ''.join(st.get(f'{vv}-{naam}-{k}', '') for k in 'DHTE').strip()
    assert ' ' not in s, f'{vv}-{naam}: een gat in het getal ({s!r})'
    return int(s or 0)


OPGAVEN = [  # (stappen, voorvoegsel, getal boven, bewerking, m, getal onder)
    ([instap], 'i', 52, '×', 100, 5200), (kijk['stappen'][:3], 'k', 34, '×', 10, 340),
    (kijk['stappen'][3:5], 'k2', 34, '×', 100, 3400), (kijk['stappen'][5:6], 'k3', 5, '×', 1000, 5000),
    (kijk['stappen'][6:], 'k4', 3400, ':', 100, 34), (doe['stappen'][:3], 'd', 40, '×', 100, 4000),
    (doe['stappen'][3:], 'e', 3060, ':', 10, 306), (fout['stappen'], 'f', 6000, ':', 100, 60),
    ([a1], 'a1', 260, '×', 10, 2600), ([a2], 'a2', 9000, ':', 1000, 9), ([a3], 'a3', 25, '×', 100, 2500),
    ([a4], 'a4', 7, '×', 1000, 7000)]
for stappen, vv, a, op, m, b in OPGAVEN:
    st = eindstand(stappen)
    assert (lees(st, vv, 'a'), lees(st, vv, 'b')) == (a, b) == (a, schuif(a, op, m)[0]), f'bord {vv}'
    assert st.get(f'{vv}-op') == f'{op} {nl(m)}', f'bord {vv}: het teken {st.get(vv + "-op")}'
    TEL['bord'] += 1
# Lien: haar 6 bij de E, drie plaatsen; de pijlen op het bord: elk cijfer evenveel plaatsen.
st = eindstand(fout['stappen'][:1])
assert lees(st, 'f', 'lien') == LIEN and st['f-lien'] == LIEN_ZIN
for s in [s for f in (kijk, doe) for s in f['stappen']]:
    for el in s['teken']:
        if el['soort'] == 'pijl':
            dx = el['naar'][0] - el['van'][0]
            assert dx % 60 == 0 and dx != 0, f'pijl {el["id"]}: geen hele kolom'
# Blokjes: 34 gelegd (3 staven, 4 blokjes), 340 gelezen.
st = eindstand(blokjes['stappen'])
assert (st['uit-H'], st['uit-T'], st['uit-E']) == ('3', '4', '0') and len(oud_st) == 3 and len(oud_bl) == 4
TEL['bord'] += 1

n = controleer_veilig(LES)
schrijf(UIT, LES)
print(f'Nagerekend: {len(GESCHOVEN)} opgaven cijfer per cijfer geschoven en {TEL["sommen"]} losse som, {TEL["sleutels"]} antwoordsleutels, '
      f'{TEL["fouten"]} gekende fouten en {TEL["bord"]} opgaven op het bord; {n} bordelementen in de veilige zone. '
      f'Alles klopt (0 fouten). Geschreven: {UIT.relative_to(REPO)}')
