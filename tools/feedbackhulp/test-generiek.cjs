// Rekenkern van de Feedbackhulp met een algemeen vak (verzonnen gegevens). node tools/feedbackhulp/test-generiek.cjs
// Met LEERPLAN_TXT=<tekst van een leerplan> test hij ook het uitlezen van doelen zonder AI (het leerplan zelf staat niet in de repo).
// engine.js is een gewoon script (de repo is een ES-module): lees het in een eigen context
const vm = require('vm'), fs = require('fs'), ctx = {};
vm.runInNewContext(fs.readFileSync(process.argv[2] || __dirname + '/engine.js', 'utf8') + '\nthis.FB = FB;', ctx);
const FB = ctx.FB;
let fouten = 0; const ok = (c, m) => { if (!c) { fouten++; console.log('FOUT:', m) } else console.log('ok:', m) };

const vak = FB.cleanVak({ naam: 'Aardrijkskunde 2de graad', leerplan: 'testleerplan', doelen: [
  { code: 'LPD 1', officieel: 'De leerlingen lezen kaarten.', leerling: 'een kaart kan lezen', strategie: 'Oefen met een blinde kaart en kijk jezelf na met de atlas.' },
  { code: 'LPD 2', officieel: 'De leerlingen verklaren klimaten.', leerling: 'Het doel is dat je een klimaat kan verklaren.', strategie: '' },
  { code: 'LPD 3', officieel: 'De leerlingen gebruiken bronnen.', leerling: '', strategie: '' }] });
ok(vak.doelen[1].leerling === 'een klimaat kan verklaren', 'leerlingentaal opgeschoond');
FB.useVak(vak);
const KOP = ['Vraag', 'Type', 'Onderwerp', 'Denkniveau', 'Leerplandoel', 'Deel', 'Max punt', 'Leerling A', 'Leerling B', 'Leerling C', 'Leerling D', 'Leerling E'];
const rows = [KOP,
  [1, 'open', 'Kaartlezen', 'T1', 'LPD 1', 'KENNIS', 10, 9, 2, 8, 7, 9],
  [2, 'open', 'Klimaten', 'R', 'lpd2', 'KENNIS', 6, 6, 1, 5, 5, 6],
  [3, 'open', 'Klimaten', 'I', '2', 'VAARD', 8, 2, 7, 6, 7, 8],
  [4, 'open', 'Bronnen', 'T2', 'LPD 3', 'VAARD', 6, 1, 6, 5, 5, 6],
  [5, 'mc', 'Gebergten', 'R', 'LPD 7', 'KENNIS', 4, 4, 4, 4, 4, 4],
  ['Totaal']
];
const D = FB.parse(rows), A = FB.analyse(D);
ok(D.questions[2].lpd === 'LPD 2' && D.questions[1].lpd === 'LPD 2', 'codes "lpd2" en "2" gekoppeld aan LPD 2');
ok(Object.keys(A.units).includes('Klimaten – kennen') && Object.keys(A.units).includes('Klimaten – inzicht'), 'zelfde onderwerp op twee niveaus apart: ' + Object.keys(A.units).join(' | '));
ok(D.checks.some(c => /LPD 7 \(vraag 5\) staat niet bij de doelen van Aardrijkskunde/.test(c)), 'onbekende code gemeld');
ok(D.checks.some(c => /^LPD 3 heeft nog geen omschrijving/.test(c)), 'doel zonder leerlingentaal gemeld');
ok(!D.checks.some(c => /^Past deze matrijs/.test(c)), 'één onbekende code is geen verkeerd vak');

// leerling A: zwak op inzicht (doel met leerlingentaal) en op bronnen (doel zonder leerlingentaal)
const a = D.students[0], g = FB.feedbackFor(a, A, {});
console.log('  A:', g.feedback, '|', g.feedup, '|', g.feedforward);
ok(g.feedup === 'Het doel is dat je een klimaat kan verklaren. Bij Klimaten – inzicht lukt dat nog niet.', 'feed-up noemt alleen het onderdeel dat bij het doel hoort');
ok(!/LPD/.test(g.feedback + g.feedup + g.feedforward), 'geen codes in de leerlingtekst');
ok(/^Voor Klimaten: leg de leerstof in je eigen woorden uit/.test(g.feedforward), 'aanpak per denkniveau, onderwerp als etiket');
ok(/Voor Bronnen: oefen met opdrachten die je nog niet zag/.test(g.feedforward), 'tweede onderdeel krijgt zijn eigen aanpak');
ok(!/Je kent de leerstof, maar/.test(g.feedforward), 'geen dubbele raad over hetzelfde denkniveau');
ok(/35|95% voor kennis/.test(g.feedback) && /voor vaard/.test(g.feedback), 'deel zonder eigen naam: zoals getypt, in kleine letters');
ok(!/teksten en schrijfopdrachten|woorden en regels/.test(g.feedforward), 'geen zinnen die alleen bij een taalvak passen');

// leerling B: zwak op kaartlezen (doel met eigen aanpak) en op kennen
const b = D.students[1], gb = FB.feedbackFor(b, A, {});
console.log('  B:', gb.feedup, '|', gb.feedforward);
ok(/^Voor Kaartlezen: oefen met een blinde kaart en kijk jezelf na met de atlas\./.test(gb.feedforward), 'de aanpak van het doel zelf gaat voor, met het onderdeel erbij');
ok(/Voor Klimaten: verwerk de leerstof actief/.test(gb.feedforward), 'daarnaast de aanpak voor kennen');

// leerling E: alles goed
const ge = FB.feedbackFor(D.students[4], A, {});
ok(ge.feedforward === 'Houd je aanpak vast en daag jezelf uit met moeilijkere opdrachten.', 'geen zwakke onderdelen: algemene zin, niet die van Engels');
ok(ge.feedup === 'Je bereikt de doelen van dit examen op alle onderdelen.', 'feed-up zonder zwakke onderdelen');

// patroon per denkniveau: alleen als dat niveau nog geen raad kreeg bij een onderdeel
const pat = [KOP, [1, 'open', 'Begrippen', 'R', 'LPD 1', '', 10, 9, 9, 9, 9, 9], [2, 'open', 'Rekenen', 'T1', 'LPD 1', '', 10, 5, 9, 9, 9, 9],
  [3, 'open', 'Thema A', 'T2', 'LPD 2', '', 3, 1.5, 3, 3, 3, 3], [4, 'open', 'Thema B', 'T2', 'LPD 2', '', 3, 1, 3, 3, 3, 3], [5, 'open', 'Thema C', 'T2', 'LPD 2', '', 3, 1.5, 3, 3, 3, 3]];
const DP = FB.parse(pat), AP = FB.analyse(DP), gp = FB.feedbackFor(DP.students[0], AP, {});
console.log('  patroon:', gp.feedforward);
ok(/Voor Rekenen: maak de oefeningen/.test(gp.feedforward) || /Voor Thema/.test(gp.feedforward), 'patroon: eerst de raad per onderdeel');

// geen enkel doel in leerlingentaal: de onderdelen bij naam
FB.useVak(FB.cleanVak({ naam: 'Leeg vak', doelen: [{ code: 'LPD 1', officieel: 'x' }, { code: 'LPD 2', officieel: 'y' }, { code: 'LPD 3', officieel: 'z' }] }));
const D0 = FB.parse(rows), A0 = FB.analyse(D0), g0 = FB.feedbackFor(D0.students[0], A0, {});
ok(g0.feedup === 'Bij Klimaten – inzicht en Bronnen bereik je het doel nog niet.', 'zonder leerlingentaal: ' + g0.feedup);

// twee lange doelen: twee zinnen
FB.useVak(FB.cleanVak({ naam: 'Lang', doelen: [
  { code: 'LPD 2', officieel: 'a', leerling: 'het onderwerp, de hoofdgedachte en de hoofdpunten van een tekst kan bepalen bij het lezen of luisteren' },
  { code: 'LPD 3', officieel: 'b', leerling: 'de belangrijke informatie kan kiezen bij het lezen of beluisteren van een tekst' }, { code: 'LPD 1', officieel: 'c', leerling: 'c kan' }] }));
const DL = FB.parse(rows), AL = FB.analyse(DL), gl = FB.feedbackFor(DL.students[0], AL, {});
ok(/^Het doel is dat je het onderwerp[^.]*\. Een tweede doel is dat je de belangrijke informatie[^.]*\. Bij /.test(gl.feedup), 'twee lange doelen in twee zinnen: ' + gl.feedup);

// examen
FB.useVak(vak);
FB.useExam({ '1': { wat: 'je de hoofdsteden op een blinde kaart aanduiden', punten: 10, gevonden: true }, '3': { wat: 'uitleggen waarom het in Brussel vaak regent.', punten: 6, gevonden: true }, '2': { wat: 'x', punten: 6 } });
const A2 = FB.analyse(D), gb2 = FB.feedbackFor(b, A2, {});
ok(/Bij vraag 1 moest je de hoofdsteden op een blinde kaart aanduiden\.$/.test(gb2.feedup), 'examencontext in de feed-up: ' + gb2.feedup);
ok(D.checks.some(c => c === 'Vraag 3: het examen geeft /6, de matrijs /8.'), 'punten examen tegenover matrijs');
ok(D.checks.some(c => /Vraag 4 en 5 niet teruggevonden in het examen/.test(c)), 'ontbrekende vragen gemeld');
// de uitleg uit het examen hoort bij een onderdeel dat de zin ook noemt (hier: niet bij Bronnen, dat geen leerlingentaal heeft)
FB.useExam({ '3': { wat: 'uitleggen waarom het in Brussel vaak regent', punten: 8, gevonden: true }, '4': { wat: 'een bron gebruiken', punten: 6, gevonden: true } });
const A3 = FB.analyse(D), ga3 = FB.feedbackFor(a, A3, {});
ok(ga3.feedup === 'Het doel is dat je een klimaat kan verklaren. Bij Klimaten – inzicht lukt dat nog niet. Bij vraag 3 moest je uitleggen waarom het in Brussel vaak regent.', 'uitleg uit het examen bij het genoemde onderdeel: ' + ga3.feedup);
FB.useExam({}); FB.analyse(D);
ok(!D.checks.some(c => /examen/.test(c)), 'examencontroles weg na het loskoppelen');
ok(FB.cleanVak({ id: '__proto__', naam: 'x', doelen: [] }).id.indexOf('vak-') === 0 && FB.cleanVak({ id: 'a<b>"c', naam: 'x', doelen: [] }).id === 'abc', 'id van een vak: alleen veilige tekens');

// verkeerd vak: de codes van de matrijs staan niet bij het vak
const vreemd = [KOP].concat([11, 12, 13, 14].map((n, i) => [i + 1, 'open', 'Onderwerp ' + n, 'T1', 'LPD ' + n, '', 5, 3, 4, 2, 5, 1]));
const DV = FB.parse(vreemd); FB.analyse(DV);
ok(/^Past deze matrijs bij het vak Aardrijkskunde 2de graad\? De meeste leerplandoelen/.test(DV.checks[0]) && DV.checks.filter(c => /staat niet bij de doelen/.test(c)).length === 0, 'verkeerd vak: één duidelijke melding vooraan');
// verkeerd vak: een matrijs van een ander vak bij Engels
FB.useVak(null);
const DE = FB.parse(rows.map(r => r.slice(0, 4).concat([''], r.slice(5)))); FB.analyse(DE);
ok(/^Past deze matrijs bij het vak Engels 3de graad D\? De tool herkent 0 van de 5 vragen/.test(DE.checks[0]), 'Engels herkent een matrijs van een ander vak niet: ' + DE.checks[0]);
// Engels: onbekende vraagtypes maar wel een leerplandoel per vraag: geen melding over het vak
const DE2 = FB.parse([KOP].concat([1, 2, 3, 4].map(n => [n, 'Open vraag', 'Thema ' + n, 'T1', 'LPD ' + n, '', 5, 3, 4, 2, 5, 1]))); FB.analyse(DE2);
ok(!DE2.checks.some(c => /^Past deze matrijs/.test(c)), 'Engels, eigen vraagtypes met leerplandoelen: geen melding over het vak');
// Engels: luisteren en spreken horen erbij
const DLs = FB.parse([['Vraag', 'Type', 'Onderwerp', 'Max punt', 'A', 'B'], [1, 'Listening', 'Multiple choice', 6, 2, 5], [2, 'Speaking', 'Presentation', 10, 4, 9], [3, 'Reading', 'True or false', 6, 5, 5], [4, 'GRAM - toepassen', 'Past tenses', 6, 5, 5]]);
const ALs = FB.analyse(DLs);
ok(ALs.units['luisteren: multiple choice'] && ALs.units['luisteren: multiple choice'].lpd === 'LPD 2' && ALs.units['spreken: presentation'].lpd === 'LPD 3', 'Engels: luisteren (LPD 2) en spreken (LPD 3)');
ok(!DLs.checks.some(c => /^Past deze matrijs/.test(c)), 'Engels met luisteren en spreken: geen melding over het vak');

// meer dan drie delen: niet opsommen in de feedback
FB.useVak(vak);
const veel = [KOP].concat(['A', 'B', 'C', 'D'].map((d, i) => [i + 1, 'open', 'Thema ' + d, 'T1', 'LPD 1', d, 5, 3, 4, 2, 5, 1]));
const DM = FB.parse(veel), AM = FB.analyse(DM);
ok(/^Je behaalde 12\/20 \(60%\)\./.test(FB.feedbackFor(DM.students[0], AM, {}).feedback), 'vier delen: geen opsomming van percentages');
// een onderdeel hoort bij het doel met de meeste punten
const mix = [KOP, [1, 'open', 'Kaart', 'T1', 'LPD 2', '', 2, 1, 1, 1, 1, 1], [2, 'open', 'Kaart', 'T1', 'LPD 1', '', 8, 4, 4, 4, 4, 4]];
ok(FB.analyse(FB.parse(mix)).units['Kaart'].lpd === 'LPD 1', 'onderdeel met twee doelen: het doel met de meeste punten');

// doelen uit een leerplantekst, zonder AI
const lp = 'Inhoud\nLPD 1 De leerlingen lezen kaarten ........ 12\nLPD 2 Klimaten ..... 14\n\nLPD 1    De leerlingen lezen kaarten ( wereldkaart , atlas ) en\n         oriënteren zich.\n         Wenk: gebruik een atlas.\nLPD 2 *  De leerlingen verklaren klimaten.\nLPD 3.1  De leerlingen gebruiken bronnen kritisch.\nLPD 4 +  De leerlingen onderzoeken een landschap.\n';
const dl0 = FB.doelenUitTekst(lp);
ok(dl0.map(d => d.code).join('|') === 'LPD 1|LPD 2 *|LPD 3.1|LPD 4 +', 'codes met ster, punt en plus: ' + dl0.map(d => d.code).join('|'));
ok(dl0[0].officieel === 'De leerlingen lezen kaarten (wereldkaart, atlas) en oriënteren zich.', 'inhoudstafel overgeslagen, spaties rond haakjes opgeruimd: ' + dl0[0].officieel);
ok(dl0.every(d => FB.inSource(d.officieel, FB.squash(lp))), 'opgeruimde tekst staat nog letterlijk in de bron');
const LP = process.env.LEERPLAN_TXT;
if (LP) {
  const txt = fs.readFileSync(LP, 'utf8'), dl = FB.doelenUitTekst(txt), sq = FB.squash(txt);
  ok(dl.length === 10, 'zonder AI: 10 doelen uit het leerplan: ' + dl.map(d => d.code).join(', '));
  ok(dl.every(d => FB.inSource(d.officieel, sq)), 'elke gevonden doeltekst staat letterlijk in het leerplan');
  ok(!FB.inSource('De leerlingen schrijven een gedicht over de zee.', sq), 'verzonnen doel wordt niet teruggevonden');
}
FB.useVak(null);
ok(FB.vak().id === 'engels-iii-eng-d', 'terug naar Engels');
console.log(fouten ? 'ROOD: ' + fouten + ' fouten' : 'GROEN');
process.exit(fouten ? 1 : 0);
