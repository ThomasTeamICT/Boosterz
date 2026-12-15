// Rekenkern van de Feedbackhulp met een algemeen vak (verzonnen gegevens). node tools/feedbackhulp/test-generiek.cjs
// Met LEERPLAN_TXT=<tekst van een leerplan> test hij ook het uitlezen van doelen zonder AI (het leerplan zelf staat niet in de repo).
// Algemeen vak: doelen uit een vakprofiel, onderdelen per onderwerp, strategie per doel of denkniveau, examencontext
// engine.js is een gewoon script (de repo is een ES-module): lees het in een eigen context
const vm = require('vm'), fs = require('fs'), ctx = {};
vm.runInNewContext(fs.readFileSync(process.argv[2] || __dirname + '/engine.js', 'utf8') + '\nthis.FB = FB;', ctx);
const FB = ctx.FB;
let fouten = 0; const ok = (c, m) => { if (!c) { fouten++; console.log('FOUT:', m) } else console.log('ok:', m) };
const vak = FB.cleanVak({ naam: 'Aardrijkskunde 2de graad', leerplan: 'testleerplan', doelen: [
  { code: 'LPD 1', officieel: 'De leerlingen lezen kaarten.', leerling: 'een kaart kan lezen', strategie: 'Oefen met een blinde kaart en kijk jezelf na met de atlas.' },
  { code: 'LPD 2', officieel: 'De leerlingen verklaren klimaten.', leerling: 'Het doel is dat je een klimaat kan verklaren.', strategie: '' },
  { code: 'LPD 3', officieel: 'De leerlingen gebruiken bronnen.', leerling: '', strategie: '' }] });
ok(vak.doelen[1].leerling === 'een klimaat kan verklaren', 'leerlingtaal opgeschoond');
FB.useVak(vak);
const rows = [
  ['Vraag', 'Type', 'Onderwerp', 'Denkniveau', 'Leerplandoel', 'Deel', 'Max punt', 'Leerling A', 'Leerling B', 'Leerling C', 'Leerling D', 'Leerling E'],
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
ok(D.checks.some(c => /^LPD 3 heeft nog geen omschrijving/.test(c)), 'doel zonder leerlingtaal gemeld');
const a = D.students[0], g = FB.feedbackFor(a, A, {});
console.log(JSON.stringify(g, null, 1));
ok(/Het doel is dat je een klimaat kan verklaren/.test(g.feedup), 'feed-up met leerlingtaal van het vak');
ok(!/LPD/.test(g.feedback + g.feedup + g.feedforward), 'geen codes in de leerlingtekst');
ok(/uitleggen|waarom/.test(g.feedforward), 'strategie per denkniveau (inzicht) als het doel er geen heeft');
ok(/kennis/.test(g.feedback), 'deel zonder label: code in kleine letters');
const b = D.students[1], gb = FB.feedbackFor(b, A, {});
ok(/blinde kaart/.test(gb.feedforward), 'strategie van het doel zelf: ' + gb.feedforward);
// examen
FB.useExam({ '1': { wat: 'je de hoofdsteden op een blinde kaart aanduiden', punten: 10, gevonden: true }, '3': { wat: 'uitleggen waarom het in Brussel vaak regent.', punten: 6, gevonden: true }, '2': { wat: 'x', punten: 6 } });
const A2 = FB.analyse(D), gb2 = FB.feedbackFor(b, A2, {});
ok(/Bij vraag 1 moest je de hoofdsteden op een blinde kaart aanduiden\./.test(gb2.feedup), 'examencontext in de feed-up: ' + gb2.feedup);
ok(D.checks.some(c => c === 'Vraag 3: het examen geeft /6, de matrijs /8.'), 'punten examen vs matrijs');
ok(D.checks.some(c => /Vraag 4 en 5 niet teruggevonden in het examen/.test(c)), 'ontbrekende vragen gemeld');
FB.useExam({}); FB.analyse(D);
ok(!D.checks.some(c => /examen/.test(c)), 'examencontroles weg na het loskoppelen');
// regex-uitlezing van een leerplantekst
const LP = process.env.LEERPLAN_TXT; if (LP) {
const txt = require('fs').readFileSync(LP, 'utf8');
const dl = FB.doelenUitTekst(txt);
ok(dl.length === 10, 'zonder AI: 10 doelen uit het KOV-leerplan: ' + dl.map(d => d.code).join(', '));
const sq = FB.squash(txt);
ok(dl.every(d => FB.inSource(d.officieel, sq)), 'elke gevonden doeltekst staat letterlijk in het leerplan');
ok(!FB.inSource('De leerlingen schrijven een gedicht over de zee.', sq), 'verzonnen doel wordt niet teruggevonden');
}
FB.useVak(null);
ok(FB.vak().id === 'engels-iii-eng-d', 'terug naar Engels');
console.log(fouten ? 'ROOD: ' + fouten + ' fouten' : 'GROEN');
process.exit(fouten ? 1 : 0);
