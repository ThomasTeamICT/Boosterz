# Maakt de twee Excel-bestanden bij de Feedbackhulp: python3 tools/feedbackhulp/maak-sjabloon.py
#   sjabloon-toetsmatrijs.xlsx          leeg sjabloon, voor elk vak
#   voorbeeld-toetsmatrijs-engels.xlsx  ingevuld voorbeeld (examen Engels, zonder leerlingen)
# Daarna de formules laten doorrekenen (LibreOffice), zodat de totalen een waarde hebben.
import os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter as L

F = 'Arial'
N_LLN = 25
UIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'feedbackhulp')
KOP = ['Vraag', 'Type', 'Onderwerp', 'Denkniveau', 'Leerplandoel', 'Deel', 'Max punt'] + [f'Leerling {i}' for i in range(1, N_LLN + 1)]

# Voorbeeld: examen Engels 5de jaar, december 2026 (denkniveau en leerplandoel = voorstel, na te kijken)
ENGELS = [
 (1,'Writing','Making questions','T1 - toepassen','LPD 9','COMM',7),
 (2,'Reading','Vocabulary','T1 - toepassen','LPD 8','COMM',8),
 (3,'Reading','True or false','T1 - toepassen','LPD 2','COMM',6),
 (4,'Reading','Main idea','I - inzicht','LPD 1','COMM',1),
 (5,'Reading','Compare','T2 - transfer','LPD 6','COMM',2),
 (6,'Reading','Vocabulary','T1 - toepassen','LPD 8','COMM',7),
 (7,'Reading','Multiple choice','T1 - toepassen','LPD 2','COMM',4),
 (8,'Reading','True or false','T1 - toepassen','LPD 2','COMM',6),
 (9,'Reading','Main idea','I - inzicht','LPD 1','COMM',1),
 (10,'Reading','Explain','I - inzicht','LPD 2','COMM',2),
 (11,'Reading','Select information','T1 - toepassen','LPD 2','COMM',2),
 (12,'Writing','Opinion','T2 - transfer','LPD 3','COMM',14),
 (13,'Writing','Police report','T2 - transfer','LPD 3','COMM',20),
 (14,'VOC - toepassen','School subject','T1 - toepassen','LPD 8','BOUW',8),
 (15,'VOC - reproductie','School idioms','R - reproductie','LPD 8','BOUW',6),
 (16,'VOC - toepassen','School idioms','T1 - toepassen','LPD 8','BOUW',4),
 (17,'VOC - reproductie','Crimes','R - reproductie','LPD 8','BOUW',4),
 (18,'VOC - toepassen','Places at school','T1 - toepassen','LPD 8','BOUW',10),
 (19,'VOC - toepassen','Crimes','T1 - toepassen','LPD 8','BOUW',5),
 (20,'VOC - toepassen','Crimes','T1 - toepassen','LPD 8','BOUW',5),
 (21,'VOC - reproductie','Crimes','R - reproductie','LPD 8','BOUW',5),
 (22,'VOC - reproductie','Crossword - mixed','R - reproductie','LPD 8','BOUW',15),
 (23,'GRAM - toepassen','Modal verbs','T1 - toepassen','LPD 9','BOUW',5),
 (24,'GRAM - toepassen','Modal verbs','T1 - toepassen','LPD 9','BOUW',4),
 (25,'GRAM - toepassen','Modal verbs','T1 - toepassen','LPD 9','BOUW',10),
 (26,'GRAM - toepassen','Past tenses','T1 - toepassen','LPD 9','BOUW',10),
 (27,'GRAM - toepassen','Past tenses','T1 - toepassen','LPD 9','BOUW',5),
 (28,'GRAM - toepassen','Past tenses','T1 - toepassen','LPD 9','BOUW',6),
]

NIVEAUS = [
 ('Denkniveaus (RTTI)', 's'),
 ('R - reproductie: kennis letterlijk terugzeggen of herkennen. Voorbeelden: begrippen omschrijven, een formule geven, woordenschat kennen.', ''),
 ('T1 - toepassen: leerstof gebruiken in een opdracht zoals in de les geoefend. Voorbeelden: een oefening van hetzelfde type als in de cursus, grammatica invullen.', ''),
 ('T2 - transfer: leerstof gebruiken in een nieuwe situatie. Voorbeelden: een vraagstuk in een nieuwe context, een tekst schrijven, een onbekende bron gebruiken.', ''),
 ('I - inzicht: verbanden zien, de kern vatten, uitleggen waarom. Voorbeelden: een oorzaak verklaren, de hoofdgedachte van een tekst geven, een oplossing beoordelen.', ''),
 ('Twijfel je tussen twee niveaus? Vraag je af: heeft de leerling deze opdracht zo al geoefend (T1) of is ze nieuw (T2)?', ''),
]

def uitleg_algemeen():
    return [
     ('Toetsmatrijs voor de Feedbackhulp', 'h'),
     ('Wat vul je in?', 's'),
     ('Eén rij per vraag (of deelvraag). De kolommen Vraag tot Max punt beschrijven de vraag. Vanaf kolom H vul je per leerling de behaalde punten in.', ''),
     ('Alle gele cellen zijn om in te vullen. Zet de namen van de leerlingen in rij 1, in plaats van "Leerling 1", "Leerling 2", ...', ''),
     ('Meer dan 40 vragen? Voeg rijen in boven de rij TOTAAL; de totalen rekenen vanzelf mee. Lege rijen mag je laten staan.', ''),
     ('Lege cel bij een leerling = geen score. De Feedbackhulp meldt dat, zodat je kan nakijken of de vraag niet gemaakt werd.', ''),
     ('', ''),
     ('Kolommen', 's'),
     ('Vraag: nummer van de vraag, zoals op het examen.', ''),
     ('Type: soort vraag of vaardigheid, bv. open vraag, meerkeuze, lezen, schrijven. Mag leeg blijven.', ''),
     ('Onderwerp: de leerstof, bv. Klimaten, Breuken, Past tenses. Dit woord komt terug in de feedback van de leerling.', ''),
     ('Denkniveau: R, T1, T2 of I (zie hieronder). Kies uit de lijst.', ''),
     ('Leerplandoel: de code van het doel dat de vraag toetst, bv. LPD 3. Gebruik de codes van je vak in de Feedbackhulp (kies daar je vak en klik "Doelen bekijken").', ''),
     ('Deel: het onderdeel van het examen als je daar aparte punten voor geeft, bv. Kennis en Vaardigheden. Mag leeg blijven.', ''),
     ('Max punt: het maximum van de vraag.', ''),
     ('', ''),
     ('Voorbeeld van drie rijen', 's'),
     ('1  |  Open vraag  |  Klimaten  |  R - reproductie  |  LPD 2  |  Kennis  |  6', ''),
     ('2  |  Open vraag  |  Klimaten  |  I - inzicht  |  LPD 2  |  Vaardigheden  |  8', ''),
     ('3  |  Kaartoefening  |  Kaartlezen  |  T1 - toepassen  |  LPD 1  |  Vaardigheden  |  10', ''),
     ('', ''),
    ] + NIVEAUS + [
     ('', ''),
     ('Gebruik met de Feedbackhulp', 's'),
     ('Open de Feedbackhulp, kies bovenaan je vak en sleep dit bestand erin. Werk je in Google Sheets, selecteer dan de hele tabel (Ctrl+A, Ctrl+C) en plak hem in het vak "Plak de tabel uit Sheets".', ''),
     ('Staat je vak er niet bij? Maak het één keer aan uit je leerplan (pdf of Word), of open het vak dat een collega met je deelde.', ''),
     ('Optioneel: laad in de Feedbackhulp ook het lege examen of de verbetersleutel. Dan staat in de feed-up wat een vraag precies vroeg, en kijkt de tool je punten na.', ''),
    ]

def uitleg_engels():
    return [
     ('Voorbeeld: toetsmatrijs Engels voor de Feedbackhulp', 'h'),
     ('Wat is dit?', 's'),
     ('Een ingevulde matrijs van een examen Engels (5de jaar, december 2026), zonder leerlingen. Denkniveau en leerplandoel zijn een voorstel: kijk ze na.', ''),
     ('Vanaf kolom H vul je per leerling de behaalde punten in (gele cellen). Zet de namen van de leerlingen in rij 1.', ''),
     ('Voor een eigen examen gebruik je best het lege sjabloon van de Feedbackhulp.', ''),
     ('', ''),
    ] + NIVEAUS + [
     ('', ''),
     ('Leerplandoelen Engels 3de graad D (III-Eng-d, jan. 2024)', 's'),
     ('LPD 1: onderwerp, hoofdgedachte en hoofdpunten bepalen bij lezen en luisteren', ''),
     ('LPD 2: relevante informatie selecteren bij lezen en luisteren', ''),
     ('LPD 3: doelgericht spreken en schrijven', ''),
     ('LPD 4+: creatief omgaan met het Engels', ''),
     ('LPD 5: doelgericht deelnemen aan mondelinge en schriftelijke interactie', ''),
     ('LPD 6: overeenkomsten en verschillen met andere culturen aangeven', ''),
     ('LPD 7: eigen beleving en interpretatie van literaire teksten verwoorden', ''),
     ('LPD 8: woordenschat inzetten', ''),
     ('LPD 9: inzicht in het taalsysteem toepassen', ''),
     ('LPD 10: strategieën inzetten', ''),
    ]

def maak(bestand, rijen, n_rijen, uitleg, engels):
    wb = Workbook()
    ws = wb.active; ws.title = 'Toetsmatrijs'
    ws.append(KOP)
    for r in rijen: ws.append(list(r))
    last = 1 + max(len(rijen), n_rijen); tot = last + 1
    ws.cell(row=tot, column=1, value='TOTAAL')
    for c in range(7, 8 + N_LLN):
        ws.cell(row=tot, column=c, value=f'=SUM({L(c)}2:{L(c)}{last})')

    thin = Side(style='thin', color='C9D3CB')
    hfill = PatternFill('solid', fgColor='1F5C40'); ifill = PatternFill('solid', fgColor='FFF7D6'); tfill = PatternFill('solid', fgColor='E4EFE6')
    for c in range(1, 8 + N_LLN):
        h = ws.cell(row=1, column=c); h.font = Font(name=F, bold=True, color='FFFFFF'); h.fill = hfill
        h.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
        for r in range(2, tot + 1):
            cell = ws.cell(row=r, column=c); cell.font = Font(name=F, bold=(r == tot)); cell.border = Border(bottom=thin)
            if r == tot: cell.fill = tfill
            # geel = in te vullen: in het lege sjabloon alles, in het voorbeeld alleen de punten
            elif c >= 8 or not rijen: cell.fill = ifill
            if c >= 7 or c == 1: cell.alignment = Alignment(horizontal='center')
    ws.row_dimensions[1].height = 30
    for c, w in zip(range(1, 8), [7, 18, 22, 17, 14, 14, 9]): ws.column_dimensions[L(c)].width = w
    for c in range(8, 8 + N_LLN): ws.column_dimensions[L(c)].width = 11
    ws.freeze_panes = 'H2'

    # keuzelijst en hulp bij het invullen (tot rij 200, zodat extra vragen er ook onder vallen)
    dv_n = DataValidation(type='list', formula1='"R - reproductie,T1 - toepassen,T2 - transfer,I - inzicht"', allow_blank=True,
        showErrorMessage=True, errorTitle='Denkniveau', error='Kies R, T1, T2 of I uit de lijst.', promptTitle='Denkniveau',
        prompt='R = reproductie, T1 = toepassen zoals geoefend, T2 = transfer naar iets nieuws, I = inzicht. Uitleg op het tabblad Uitleg.', showInputMessage=True)
    if engels:
        dv_l = DataValidation(type='list', formula1='"LPD 1,LPD 2,LPD 3,LPD 4,LPD 5,LPD 6,LPD 7,LPD 8,LPD 9,LPD 10"', allow_blank=True,
            showErrorMessage=True, errorStyle='information', errorTitle='Leerplandoel', error='Deze code staat niet in de lijst voor Engels. Klopt ze? Klik dan OK.')
        dv_d = DataValidation(type='list', formula1='"COMM,BOUW"', allow_blank=True, showErrorMessage=False)
    else:
        dv_l = DataValidation(type='custom', formula1='TRUE', allow_blank=True, showErrorMessage=False, promptTitle='Leerplandoel',
            prompt='De code van het doel, bv. LPD 3. Gebruik de codes van je vak in de Feedbackhulp.', showInputMessage=True)
        dv_d = DataValidation(type='custom', formula1='TRUE', allow_blank=True, showErrorMessage=False, promptTitle='Deel',
            prompt='Het onderdeel van het examen, bv. Kennis of Vaardigheden. Mag leeg blijven.', showInputMessage=True)
    dv_s = DataValidation(type='decimal', operator='between', formula1='0', formula2='$G2', allow_blank=True,
        showErrorMessage=True, errorTitle='Score', error='De score ligt tussen 0 en het maximum van die vraag (kolom Max punt). Vul eerst Max punt in.')
    for dv in (dv_n, dv_l, dv_d, dv_s): ws.add_data_validation(dv)
    dv_n.add('D2:D200'); dv_l.add('E2:E200'); dv_d.add('F2:F200'); dv_s.add(f'H2:{L(7 + N_LLN)}200')
    ws['D1'].comment = Comment('Kies per vraag het denkniveau. Uitleg en voorbeelden op het tabblad Uitleg.', 'Feedbackhulp')
    ws['H1'].comment = Comment('Vervang "Leerling 1", "Leerling 2" ... door de namen. Overbodige kolommen mag je leeg laten of wissen.', 'Feedbackhulp')

    u = wb.create_sheet('Uitleg')
    r = 1
    for t, k in uitleg:
        c = u.cell(row=r, column=1, value=t or None)
        c.font = Font(name=F, bold=k in ('h', 's'), size=14 if k == 'h' else 11, color='1F5C40' if k in ('h', 's') else '000000')
        c.alignment = Alignment(wrap_text=True, vertical='top')
        r += 1
    u.column_dimensions['A'].width = 120
    wb.active = 0
    wb.save(os.path.join(UIT, bestand))

maak('sjabloon-toetsmatrijs.xlsx', [], 40, uitleg_algemeen(), False)
maak('voorbeeld-toetsmatrijs-engels.xlsx', ENGELS, 0, uitleg_engels(), True)
print('gemaakt in', os.path.normpath(UIT))
