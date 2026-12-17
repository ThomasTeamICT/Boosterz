"""Gedeelde bouwstenen voor de bordlessen wiskunde (docs/basisonderwijs/REKENPAKKET.md, § 2 en § 3).

Zo bouw je er een les mee (voorbeeld: tools/basis/bordlessen/maak/cijferend-aftrekken.py):
 1. Zet bovenaan je generator: sys.path.insert(0, <map van dit bestand>) en `from bord import *`.
 2. Maak per fase een `Bord()`: het onthoudt welke id's er staan (en geeft elk element zonder id er een).
 3. Teken met `bord.zet(...)`: tekst, lijn, pijl, veelhoek, cirkel, getal, koppen, streep, bewerkingsteken, hulpcijfer ...
 4. Een nieuwe opgave in dezelfde fase: `bord.zet(*bord.leeg(eerste), ...)` laat alles van daarvoor verdwijnen.
 5. Bouw een stap met `stap(id, uitleg, teken, doelen=[...])` en een vraag met `invul(...)`, `keuze(...)` of `waarom(...)`.
 6. Wat de leerling zoekt, teken je met `verborgen_tot=<id van de invulstap>` (de plaatshouder is "?").
 7. Bundel de stappen met `fase(...)` en alles samen met `les(...)`.
 8. Reken elke opgave na met `assert` in je generator; schrijf getallen in tekst met `nl(...)` (4 318, 3,75).
 9. `controleer_veilig(les)` kijkt na of elk punt in de veilige zone ligt; `schrijf(pad, les)` schrijft het bestand.
10. Draai de bordkijker: node tools/basis/bordlessen/toon.mjs <id> <map>, en bekijk elk beeld.

Alleen de standaardbibliotheek. Het bord is 600 breed en 500 hoog; y is de basislijn van een tekst.
"""

import json
from decimal import Decimal

# ── Het bord ────────────────────────────────────────────────────────────────

BREEDTE, HOOGTE = 600, 500
VEILIG = (20, 30, 580, 480)  # x1, y1, x2, y2: alles blijft hierbinnen

# Kleur per begrip, in elke les hetzelfde.
OPGAVE = None        # wit (de standaard): de opgave
KOP = 'blauw'        # koppen en hulplijnen: D H T E, maateenheden
LENEN = 'oranje'     # wat je onthoudt, leent of inwisselt
UITKOMST = 'groen'   # de uitkomst
CONTROLE = 'roze'    # de schatting, de controle, het kader rond wat je ruilt
KIJK = 'geel'        # waar je naar kijkt

# Kolommen: midden van elk cijfer, 60 uit elkaar.
KOLOM = {'D': 250, 'H': 310, 'T': 370, 'E': 430}
KOLOM_AFSTAND = 60
VOLGORDE = 'DHTE'

# Groottes en vaste hoogtes (basislijn) van een som onder elkaar.
GETAL, KOPGROOTTE, HULP, TEKST = 46, 28, 30, 30
Y_KOP, Y_HULP, Y_RIJ1, Y_RIJ2, Y_STREEP, Y_UIT = 62, 110, 168, 230, 252, 312


def nl(x):
    """Een getal in Vlaamse schrijfwijze. Voorbeeld: nl(4318) -> '4 318', nl(3.75) -> '3,75', nl(-12) -> '-12'."""
    d = Decimal(str(x))
    teken = '-' if d < 0 else ''
    heel, _, komma = format(abs(d), 'f').partition('.')
    groepen = []
    while len(heel) > 3:
        groepen.insert(0, heel[-3:])
        heel = heel[:-3]
    groepen.insert(0, heel)
    uit = teken + ' '.join(groepen)
    komma = komma.rstrip('0')
    return uit + (',' + komma if komma else '')


# ── Elementen ───────────────────────────────────────────────────────────────

def _afwerken(el, id, vervangt):
    if id:
        el['id'] = id
    if vervangt:
        el['vervangt'] = list(vervangt) if isinstance(vervangt, (list, tuple)) else vervangt
    return el


def tekst(plek, inhoud, grootte=TEKST, kleur=None, uitlijning='links', id=None, vervangt=None,
          verborgen_tot=None, plaatshouder=None):
    """Een tekst; `inhoud` is een string of een lijst (tekst, kleur). Voorbeeld: tekst((24, 62), '342 − 168')."""
    delen = [{'tekst': inhoud, **({'kleur': kleur} if kleur else {})}] if isinstance(inhoud, str) else \
        [{'tekst': t, **({'kleur': k} if k else {})} for t, k in inhoud]
    el = {'soort': 'tekst', 'plek': list(plek), 'delen': delen, 'grootte': grootte, 'uitlijning': uitlijning}
    _afwerken(el, id, vervangt)
    if verborgen_tot:
        el['verborgenTot'] = verborgen_tot
        el['plaatshouder'] = plaatshouder if plaatshouder is not None else '?'
    return el


def lijn(van, naar, kleur=None, dikte=3, id=None, vervangt=None):
    """Een rechte lijn. Voorbeeld: lijn((230, 252), (462, 252)) is de streep onder een som."""
    el = {'soort': 'lijn', 'van': list(van), 'naar': list(naar)}
    if kleur:
        el['kleur'] = kleur
    el['dikte'] = dikte
    return _afwerken(el, id, vervangt)


def pijl(van, naar, kleur=LENEN, dikte=3, id=None, vervangt=None):
    """Een pijl van `van` naar `naar`. Voorbeeld: pijl((250, 100), (385, 140))."""
    el = lijn(van, naar, kleur, dikte, id, vervangt)
    el['soort'] = 'pijl'
    return el


def veelhoek(punten, kleur=None, vulling=False, dikte=3, gesloten=None, id=None, vervangt=None):
    """Een veelhoek (standaard gesloten). Voorbeeld: veelhoek([(40, 78), (68, 78), (68, 106), (40, 106)], vulling=True). Met vulling='sterk' is het vlak duidelijker ingekleurd."""
    el = {'soort': 'veelhoek', 'punten': [list(p) for p in punten]}
    if kleur:
        el['kleur'] = kleur
    if vulling:
        el['vulling'] = 'sterk' if vulling == 'sterk' else True  # 'sterk': duidelijker ingekleurd (breukstrook)
    if gesloten is not None:
        el['gesloten'] = gesloten
    el['dikte'] = dikte
    return _afwerken(el, id, vervangt)


def rechthoek(x1, y1, x2, y2, **kw):
    """Een rechthoek als veelhoek. Voorbeeld: rechthoek(234, 68, 250, 120, kleur=CONTROLE) is een kader."""
    return veelhoek([(x1, y1), (x2, y1), (x2, y2), (x1, y2)], **kw)


def cirkel(midden, straal, kleur=None, dikte=3, id=None, vervangt=None):
    """Een cirkel. Voorbeeld: cirkel((430, 150), 30, kleur=KIJK) omcirkelt een cijfer."""
    el = {'soort': 'cirkel', 'midden': list(midden), 'straal': straal}
    if kleur:
        el['kleur'] = kleur
    el['dikte'] = dikte
    return _afwerken(el, id, vervangt)


# ── Sommen onder elkaar ─────────────────────────────────────────────────────

def getal(waarde, y, voorvoegsel, kleur=None, grootte=GETAL, breedte=None, verborgen_tot=None):
    """Een getal cijfer per cijfer in de kolommen, rechts tegen E; id's <voorvoegsel>-<kolom>.
    `breedte` vult links aan met spaties (zo verraadt een rij vraagtekens niet hoe lang de uitkomst is).
    Voorbeeld: getal(342, Y_RIJ1, 'k-a') geeft k-a-H '3', k-a-T '4', k-a-E '2'."""
    cijfers = str(waarde) if isinstance(waarde, int) else waarde
    if breedte:
        cijfers = cijfers.rjust(breedte)
    kolommen = VOLGORDE[len(VOLGORDE) - len(cijfers):]
    assert len(cijfers) <= len(VOLGORDE), f'{waarde} heeft te veel cijfers voor de kolommen {VOLGORDE}'
    return [tekst((KOLOM[k], y), c, grootte, kleur, 'midden', f'{voorvoegsel}-{k}', verborgen_tot=verborgen_tot)
            for k, c in zip(kolommen, cijfers)]


def koppen(voorvoegsel, kolommen='HTE', y=Y_KOP):
    """De koppen boven de kolommen, in blauw. Voorbeeld: koppen('k', 'DHTE') geeft k-kop-D ... k-kop-E."""
    return [tekst((KOLOM[k], y), k, KOPGROOTTE, KOP, 'midden', f'{voorvoegsel}-kop-{k}') for k in kolommen]


def bewerkingsteken(teken, voorvoegsel, meest_links='H', y=Y_RIJ2):
    """Het teken links van de som (+, −, ×), 72 links van de meest linkse kolom. Voorbeeld: bewerkingsteken('−', 'k')."""
    return tekst((KOLOM[meest_links] - 72, y), teken, GETAL, None, 'links', f'{voorvoegsel}-teken')


def streep(voorvoegsel, meest_links='H', y=Y_STREEP):
    """De streep onder een som, van onder het teken tot voorbij E. Voorbeeld: streep('k', 'D')."""
    return lijn((KOLOM[meest_links] - 80, y), (KOLOM['E'] + 32, y), id=f'{voorvoegsel}-streep')


def hulpcijfer(cijfer, kolom, id, kleur=LENEN, y=Y_HULP, dx=0):
    """Een klein cijfer boven een kolom (onthouden, geleend). Voorbeeld: hulpcijfer('3', 'T', 'k-hulp-T')."""
    return tekst((KOLOM[kolom] + dx, y), str(cijfer), HULP, kleur, 'midden', id)


def doorstreept(kolom, id, y=Y_RIJ1, groot=True, ook_ervoor=False, kleur=LENEN):
    """Een schuine lijn door een cijfer. `groot`: een cijfer van het getal (anders een klein hulpcijfer);
    `ook_ervoor`: ook door een kleine 1 die ervoor staat (10 wordt 9). Voorbeeld: doorstreept('T', 'k-weg-T')."""
    x = KOLOM[kolom]
    if groot:
        links = x - 34 if ook_ervoor else x - 14
        return lijn((links, y + 8), (x + 14, y - 30), kleur, 3, id)
    links = x - 28 if ook_ervoor else x - 10
    return lijn((links, y + 4), (x + 10, y - 22), kleur, 3, id)


def breuk(teller, noemer, midden, voorvoegsel, grootte=40, kleur=None, verborgen_tot=None):
    """Een breuk: teller, breukstreep en noemer als eigen elementen; '?' als teller of noemer mag.
    Voorbeeld: breuk(3, 4, (300, 200), 'b1') geeft b1-teller, b1-streep, b1-noemer."""
    x, y = midden
    half = max(len(str(teller)), len(str(noemer))) * grootte * 0.3 + 8
    stuk = lambda w, dy, naam: tekst((x, y + dy), str(w), grootte, kleur, 'midden', f'{voorvoegsel}-{naam}',
                                     verborgen_tot=verborgen_tot if str(w) != '?' else None)
    return [stuk(teller, -10, 'teller'),
            lijn((x - half, y), (x + half, y), kleur, 3, f'{voorvoegsel}-streep'),
            stuk(noemer, grootte * 0.95, 'noemer')]


# ── Wat er op het bord staat ────────────────────────────────────────────────

class Bord:
    """Houdt per fase bij welke id's op het bord staan, en geeft elk element zonder id er een (zo kan je alles wissen).
    Voorbeeld: b = Bord('k'); teken = b.zet(*koppen('k')); later: b.zet(*b.leeg(tekst(...)), ...)."""

    def __init__(self, voorvoegsel):
        self.voorvoegsel, self.ids, self.alle, self.teller = voorvoegsel, [], set(), 0

    def zet(self, *elementen):
        """Zet elementen op het bord (lijsten worden platgemaakt) en geeft ze terug als lijst voor `stap`."""
        uit = []
        for e in elementen:
            for el in (e if isinstance(e, list) else [e]):
                if 'id' not in el:
                    self.teller += 1
                    el['id'] = f'{self.voorvoegsel}-x{self.teller}'
                assert el['id'] not in self.alle, f'het id {el["id"]} komt twee keer voor in deze fase'
                for v in ([el['vervangt']] if isinstance(el.get('vervangt'), str) else el.get('vervangt', [])):
                    assert v in self.ids, f'{el["id"]} vervangt {v}, maar dat staat niet op het bord'
                    self.ids.remove(v)
                self.alle.add(el['id'])
                self.ids.append(el['id'])
                uit.append(el)
        return uit

    def leeg(self, eerste):
        """Het eerste element van een nieuwe opgave vervangt alles wat nu op het bord staat. Geeft [eerste] terug."""
        if self.ids:
            eerste['vervangt'] = list(self.ids)
        return [eerste]

    def weg(self, eerste, ids):
        """Het element `eerste` laat de elementen `ids` verdwijnen (bv. de geruilde staaf). Geeft [eerste] terug."""
        eerste['vervangt'] = list(ids)
        return [eerste]


# ── Stappen, vragen, fases en de les ────────────────────────────────────────

def _is_getal(s):
    s = s.replace(' ', '').replace(',', '.')
    try:
        float(s)
        return s[:1].isdigit()
    except ValueError:
        return False


def _norm(s):
    return float(s.replace(' ', '').replace(',', '.')) if _is_getal(s) else s.strip().lower()


def stap(id, uitleg, teken=(), deeldoel=None, doelen=None, wijs_naar=None, invul=None, keuze=None, waarom=None,
         klasmoment=None):
    """Eén stap. Voorbeeld: stap('k2', 'Ik schrijf de getallen onder elkaar.', b.zet(...), 'Schrijf onder elkaar', ['2.2.27'])."""
    s = {'id': id}
    if deeldoel:
        s['deeldoel'] = deeldoel
    s['uitleg'] = uitleg
    if doelen:
        s['doelen'] = list(doelen)
    s['teken'] = list(teken)
    if wijs_naar:
        s['wijsNaar'] = list(wijs_naar)
    vragen = [v for v in (invul, keuze, waarom) if v]
    assert len(vragen) <= 1, f'stap {id} vraagt meer dan één ding'
    if invul:
        s['invul'] = invul
    if keuze:
        s['keuze'] = keuze
    if waarom:
        s['waarom'] = waarom
    if klasmoment:
        assert vragen, f'stap {id}: een klasmoment hoort alleen bij een stap met een vraag'
        s['klasmoment'] = {'opdracht': klasmoment}
    return s


def invul(label, antwoord, hints, fouten=(), zekerheid=False, na_juist=None):
    """Een invulvraag; het antwoord is een getal. `fouten` is een lijst (fout antwoord, gerichte uitleg).
    Voorbeeld: invul('Welk cijfer schrijf je onder de tientallen?', '4', ['Kan je 2 − 8?', ...], [('6', 'Je rekende 8 − 2 ...')])."""
    antwoord = str(antwoord)
    assert _is_getal(antwoord), f'het antwoord "{antwoord}" is geen getal'
    assert len(hints) <= 3, f'{label}: hoogstens drie hints'
    for f, _ in fouten:
        assert _norm(f) != _norm(antwoord), f'{label}: de gekende fout "{f}" is gelijk aan het juiste antwoord'
    v = {'label': label, 'antwoord': antwoord}
    if zekerheid:
        v['zekerheid'] = True
    v['hints'] = list(hints)
    if fouten:
        v['gekendeFouten'] = [{'antwoord': str(a), 'uitleg': u} for a, u in fouten]
    if na_juist:
        assert len(na_juist) <= 160, f'{label}: de tekst na een juist antwoord is te lang'
        v['naJuist'] = na_juist
    return v


def keuze(vraag, opties):
    """Een keuzevraag; `opties` is een lijst (tekst, uitleg, juist). Precies één optie is juist.
    Voorbeeld: keuze('Welke fout maakte Noor?', [('Ze vergat te lenen.', 'Juist! ...', True), ('...', 'Nee. ...', False)])."""
    assert sum(1 for *_, j in opties if j) == 1, f'{vraag}: precies één optie moet juist zijn'
    uit = []
    for t, u, j in opties:
        o = {'tekst': t}
        if j:
            o['juist'] = True
        o['uitleg'] = u
        uit.append(o)
    return {'vraag': vraag, 'opties': uit}


def waarom(vraag, modelantwoord):
    """Een open waaromvraag zonder punten. Voorbeeld: waarom('Waarom wordt de 4 een 3?', 'Omdat je 1 tiental ...')."""
    return {'vraag': vraag, 'modelantwoord': modelantwoord}


def klasmoment(opdracht):
    """De opdracht voor de klas (wisbordje, duim, overleggen); geef de tekst mee aan `stap(..., klasmoment=...)`.
    Voorbeeld: klasmoment('Schrijf het cijfer op je wisbordje.')."""
    return opdracht


def fase(id, soort, titel, stappen):
    """Een fase: soort 'kijk', 'doe', 'fout' of 'alleen'. Voorbeeld: fase('doe', 'doe', 'Doe mee', [d1, d2])."""
    assert soort in ('kijk', 'doe', 'fout', 'alleen'), f'onbekende soort fase {soort}'
    return {'id': id, 'soort': soort, 'titel': titel, 'stappen': list(stappen)}


def les(titel, leerdoel, woorden, instapvraag, fases, snelheid='normaal'):
    """De hele les in de vorm van het lesbestand. `woorden` is een lijst (woord, uitleg).
    Voorbeeld: les('Cijferend aftrekken: lenen', 'Ik trek ...', [('lenen', '...')], instap, [blokjes, kijk, ...])."""
    return {'soort': 'bordles', 'titel': titel, 'config': {
        'standaardSnelheid': snelheid, 'leerdoel': leerdoel,
        'woorden': [{'woord': w, 'uitleg': u} for w, u in woorden],
        'instapvraag': instapvraag, 'fases': list(fases)}}


# ── Controle en wegschrijven ────────────────────────────────────────────────

def _punten(el):
    s = el['soort']
    if s in ('lijn', 'pijl'):
        return [el['van'], el['naar']]
    if s == 'veelhoek':
        return el['punten']
    if s == 'cirkel':
        (x, y), r = el['midden'], el['straal']
        return [(x - r, y - r), (x + r, y + r)]
    if s == 'tekst':  # de basislijn, en de bovenkant van de letters
        x, y = el['plek']
        return [(x, y), (x, y - 0.7 * el.get('grootte', 26))]
    return [el['plek']]


def controleer_veilig(les):
    """Elk punt van elk element ligt in de veilige zone (x 20 tot 580, y 30 tot 480). Geeft het aantal nagekeken
    elementen terug of faalt met de lijst. De breedte van een tekst kent dit niet: dat doet de bordkijker.
    Voorbeeld: controleer_veilig(mijn_les)."""
    x1, y1, x2, y2 = VEILIG
    cfg, fout, n = les['config'], [], 0
    stappen = [cfg['instapvraag']] + [s for f in cfg['fases'] for s in f['stappen']]
    for s in stappen:
        for el in s['teken']:
            n += 1
            for x, y in _punten(el):
                if not (x1 <= x <= x2 and y1 <= y <= y2):
                    fout.append(f'stap {s["id"]}, {el.get("id", el["soort"])}: punt ({x:g}, {y:g}) buiten de veilige zone')
    assert not fout, '\n'.join(fout)
    return n


def schrijf(pad, les):
    """Schrijft de les zoals het voorbeeld: JSON met inspringing 2, geen ASCII-omzetting, een regeleinde op het einde.
    Voorbeeld: schrijf('public/basis/bordlessen/cijferend-aftrekken.json', mijn_les)."""
    with open(pad, 'w', encoding='utf-8') as f:
        f.write(json.dumps(les, indent=2, ensure_ascii=False) + '\n')
