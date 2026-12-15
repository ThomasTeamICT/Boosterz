/* Feedbackhulp – rekenkern.
   Didactische basis: Hattie & Timperley (feedback op taak, proces, zelfregulatie),
   Shute (kort, specifiek, max. 2 punten), schrijfkader van de school
   (Feedback = resultaat/taak, Feed-up = doelen, Feed-forward = strategieën). */
var FB = (function () {
  // Een vak = een leerplan met zijn doelen. Elk doel heeft de officiële tekst (voor de leerkracht),
  // een omschrijving in leerlingentaal ("Het doel is dat je …") en eventueel een eigen strategie (feed-forward).
  // Engels 3de graad D (III-Eng-d, KOV, jan. 2024) zit ingebouwd, met eigen regels voor de onderdelen.
  var ENGELS = {
    soort: 'feedbackhulp-vak', versie: 1, id: 'engels-iii-eng-d', ingebouwd: true, regels: 'engels',
    naam: 'Engels 3de graad D',
    leerplan: 'III-Eng-d, Katholiek Onderwijs Vlaanderen, januari 2024',
    doelen: [
      { code: 'LPD 1', officieel: 'onderwerp, hoofdgedachte en hoofdpunten bepalen', leerling: 'de hoofdgedachte van een tekst kan vinden' },
      { code: 'LPD 2', officieel: 'relevante informatie selecteren', leerling: 'de juiste informatie in een tekst kan terugvinden' },
      { code: 'LPD 3', officieel: 'doelgericht spreken en schrijven', leerling: 'een tekst kan schrijven die doet wat de opdracht vraagt' },
      { code: 'LPD 4 +', officieel: 'creatief omgaan met het Engels', leerling: 'creatief en speels met het Engels kan omgaan' },
      { code: 'LPD 5', officieel: 'doelgericht deelnemen aan interactie', leerling: 'vlot kan reageren in een schriftelijk gesprek' },
      { code: 'LPD 6', officieel: 'overeenkomsten en verschillen tussen culturen', leerling: 'je eigen cultuur kan vergelijken met die van Engelstalige landen' },
      { code: 'LPD 7', officieel: 'eigen beleving en interpretatie van literaire teksten verwoorden', leerling: 'in het Engels kan vertellen hoe je een verhaal of gedicht beleeft en begrijpt' },
      { code: 'LPD 8', officieel: 'woordenschat inzetten', leerling: 'de woorden die je leerde juist kan gebruiken' },
      { code: 'LPD 9', officieel: 'inzicht in het taalsysteem toepassen', leerling: 'de grammatica juist kan toepassen' },
      { code: 'LPD 10', officieel: 'doelgericht strategieën inzetten', leerling: 'de juiste aanpak kan kiezen om te lezen, te luisteren, te spreken en te schrijven' }
    ],
    delen: { COMM: 'communicatie (lezen en schrijven)', BOUW: 'woordenschat en grammatica' }
  };
  // De huidige stand: welk vak, en de doelen daarvan als opzoektabellen
  var VAK = ENGELS, LPD = Object.create(null), LPD_OFF = Object.create(null), DSTRAT = Object.create(null), PART = {}, EXAM = {};
  function clear(o) { Object.keys(o).forEach(function (k) { delete o[k]; }); }
  function useVak(v) {
    VAK = v && v.doelen ? v : ENGELS;
    clear(LPD); clear(LPD_OFF); clear(DSTRAT);
    VAK.doelen.forEach(function (d) {
      var c = norm(d.code); if (!c) return;
      LPD[c] = norm(d.leerling); LPD_OFF[c] = norm(d.officieel);
      if (norm(d.strategie)) DSTRAT[c] = norm(d.strategie);
    });
    PART = VAK.delen || {};
    return VAK;
  }
  // Examen (leeg of met verbetersleutel): per vraagnummer wat er gevraagd werd ({wat, punten, antwoord, gevonden})
  function useExam(m) { EXAM = m && typeof m === 'object' ? m : {}; }

  // Koppeling type/onderwerp -> onderdeel (in gewone taal), leerplandoel, soort strategie.
  // Volgorde telt: de eerste regel die past, wint.
  var RULES = [
    [/main idea/i, null, 'de hoofdgedachte van een tekst vinden', 'LPD 1', 'kern'],
    [/compare/i, null, 'vergelijken met je eigen cultuur', 'LPD 6', 'vergelijk'],
    [/making questions|questions/i, null, 'vragen stellen in het Engels', 'LPD 9', 'vraag'],
    [/opinion/i, null, 'je mening schrijven (e-mail)', 'LPD 3', 'schrijf'],
    [/report/i, null, 'het politierapport', 'LPD 3', 'schrijf'],
    [/vocabulary/i, /reading/i, 'woorden uit de leesteksten', 'LPD 8', 'leeswoord'],
    [/true or false|multiple choice|select|explain/i, /reading/i, 'informatie zoeken in een tekst', 'LPD 2', 'lees'],
    [/crossword/i, /voc/i, 'het kruiswoordraadsel', 'LPD 8', 'vocrep'],
    [/./, /voc.*reprod/i, "de woorden van '{o}' kennen", 'LPD 8', 'vocrep'],
    [/./, /voc.*toep/i, "de woorden van '{o}' gebruiken", 'LPD 8', 'voctoe'],
    [/./, /gram/i, '{o}', 'LPD 9', 'gram'],
    [/./, /writing/i, 'schrijven: {o}', 'LPD 3', 'schrijf'],
    [/./, /reading/i, 'lezen: {o}', 'LPD 2', 'lees'],
    [/./, /listening|luister/i, 'luisteren: {o}', 'LPD 2', 'luister'],
    [/./, /speaking|spreken|spreekvaardigheid/i, 'spreken: {o}', 'LPD 3', 'spreek']
  ];

  // Feed-forward: één concrete strategie per soort (uit het schrijfkader + vakdidactiek)
  var STRAT = {
    // telkens een aanpak (proces) plus een korte zelfcontrole (zelfregulatie), Hattie & Timperley
    kern: 'Vat na elke alinea in één zin samen waarover ze gaat. Kijk op het einde: past je hoofdgedachte bij alle alinea\'s?',
    vergelijk: 'Geef bij een vergelijking altijd één gelijkenis en één verschil, en kijk na of je ze allebei hebt.',
    vraag: 'Bouw een vraag zo: vraagwoord + hulpwerkwoord + onderwerp + werkwoord. Lees je vraag daarna na: klopt de volgorde?',
    schrijf: 'Gebruik de checklist van de opdracht als plan voor je begint, en vink na het schrijven zelf af wat erin staat.',
    leeswoord: 'Leid de betekenis van een onbekend woord af uit de zin errond, en kijk na of je woord daar past.',
    lees: 'Lees elke vraag grondig en onderstreep de kernwoorden. Vraag je bij elk antwoord af: kan ik de plek in de tekst aanwijzen?',
    luister: 'Lees de vragen voor je luistert en noteer tijdens het luisteren kernwoorden. Kijk na of je antwoord past bij wat je hoorde.',
    spreek: 'Bereid je voor met kernwoorden in plaats van volzinnen en oefen hardop. Neem jezelf op en kijk na of je alles zei wat de opdracht vraagt.',
    vocrep: 'Leer de woorden van {o} met flashcards en toets jezelf schriftelijk, ook op spelling. Wat fout is, oefen je de dag erna opnieuw.',
    voctoe: 'Schrijf met de woorden van {o} zelf zinnen en kijk ze na met je cursus: herkennen is niet genoeg.',
    gram: 'Herhaal de regel van {o} en maak de oefeningen uit de les opnieuw. Verbeter jezelf met de sleutel en noteer welke fout je het vaakst maakt.',
    andere: 'Herhaal {o} en maak de oefeningen uit de les opnieuw. Kijk jezelf na zonder hulp.'
  };

  // Wat het doel concreet betekent voor deze opdracht, in leerlingentaal (feed-up). Schrijftaken volgen de checklists van het examen.
  var UITLEG = {
    rapport: 'Bij het politierapport betekent dat: de dader beschrijven en alle feiten uit de notities in de juiste volgorde zetten, zakelijk en met past simple en past continuous.',
    mening: 'Bij de e-mail betekent dat: je mening geven met twee redenen en een voorbeeld, met een duidelijke onderwerpregel en een gepaste toon.',
    kern: 'Dat betekent: in één zin zeggen waar de hele tekst over gaat.',
    lees: 'Dat betekent: het juiste stuk in de tekst vinden en je antwoord daar kunnen aanwijzen.',
    leeswoord: 'Dat betekent: een woord in de tekst herkennen aan de hand van de uitleg.',
    vergelijk: 'Dat betekent: een gelijkenis en een verschil met je eigen gewoontes kunnen geven.',
    vraag: 'Dat betekent: vragen in de juiste woordvolgorde kunnen bouwen.',
    vocrep: 'Dat betekent: de woorden kennen en juist kunnen schrijven.',
    voctoe: 'Dat betekent: de woorden zelf juist kunnen gebruiken in een zin.',
    gram: 'Dat betekent: de regel juist kunnen gebruiken in een zin.'
  };
  function uitleg(u) {
    if (u.kind === 'schrijf') return /report|rapport/i.test(u.name) ? UITLEG.rapport : /mening|opinion|e-mail/i.test(u.name) ? UITLEG.mening : '';
    return UITLEG[u.kind] || '';
  }

  function norm(v) { return v == null ? '' : String(v).trim(); }
  function num(v) { if (typeof v === 'number') return v; var n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function fmt(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }

  // Excel (rijen als arrays) -> {questions, students}
  function parse(rows) {
    var h = -1, c = {};
    for (var r = 0; r < Math.min(rows.length, 15); r++) {
      var row = (rows[r] || []).map(function (x) { return norm(x).toLowerCase(); });
      var iv = row.findIndex(function (x) { return x === 'vraag' || x === 'vr' || x === 'vraagnr'; });
      var im = row.findIndex(function (x) { return /^max/.test(x); });
      if (iv >= 0 && im >= 0) {
        h = r; c.v = iv; c.m = im;
        c.t = row.findIndex(function (x) { return x === 'type'; });
        c.o = row.findIndex(function (x) { return /onderwerp|leerstof|inhoud/.test(x); });
        // optionele kolommen uit het sjabloon: denkniveau en leerplandoel
        c.n = row.findIndex(function (x) { return /denkniveau|^niveau|rtti|bloom|beheersing/.test(x); });
        c.l = row.findIndex(function (x) { return /leerplandoel|^lpd|^doel/.test(x); });
        // deelscore-kolom (COMM/BOUW): kolom "Deel", anders de kolom vlak voor 'max' als die niets anders is
        c.d = row.findIndex(function (x) { return x === 'deel' || /^deel(score)?$/.test(x); });
        if (c.d < 0) c.d = [c.t, c.o, c.v, c.n, c.l].indexOf(c.m - 1) < 0 ? c.m - 1 : -1;
        break;
      }
    }
    if (h < 0) throw new Error('Geen kopregel gevonden met de kolommen "Vraag" en "Max punt".');
    var head = rows[h], students = [];
    for (var k = c.m + 1; k < head.length; k++) {
      var n = norm(head[k]);
      if (!n || /^(kolom|column)\s*\d+$/i.test(n)) continue;
      students.push({ name: n, col: k, scores: [] });
    }
    var questions = [];
    for (var r2 = h + 1; r2 < rows.length; r2++) {
      var rw = rows[r2] || [];
      var lab = norm(rw[c.v]), max = num(rw[c.m]);
      if (/totaal/i.test(lab) || (c.t >= 0 && /totaal/i.test(norm(rw[c.t])))) break;
      if (!lab || max == null || max <= 0) continue;
      questions.push({ nr: lab, type: c.t >= 0 ? norm(rw[c.t]) : '', topic: c.o >= 0 ? norm(rw[c.o]) : '', part: c.d >= 0 ? norm(rw[c.d]).toUpperCase() : '', max: max,
        level: level(c.n >= 0 ? rw[c.n] : null, c.t >= 0 ? rw[c.t] : null), lpdCol: c.l >= 0 ? lpdCode(rw[c.l]) : '' });
      students.forEach(function (s) { s.scores.push(num(rw[s.col])); });
    }
    if (!questions.length) throw new Error('Geen vragen met punten gevonden onder de kopregel.');
    students = students.filter(function (s) { return s.scores.some(function (x) { return x != null; }); });
    questions.forEach(function (q) {
      var m = mapQ(q); q.unit = m.unit; q.kind = m.kind; q.unitTopic = m.o;
      q.lpd = q.lpdCol || m.lpd; // de kolom in de matrijs gaat voor op de automatische koppeling
    });
    // algemeen vak: hetzelfde onderwerp op verschillende denkniveaus wordt apart bekeken
    if (VAK.regels !== 'engels') {
      var lv = {};
      questions.forEach(function (q) { (lv[q.unit] = lv[q.unit] || {})[q.level || '-'] = 1; });
      var woord = { R: 'kennen', T1: 'toepassen', T2: 'toepassen in een nieuwe situatie', I: 'inzicht' };
      questions.forEach(function (q) { if (q.level && Object.keys(lv[q.unit]).length > 1) q.unit = q.unit + ' – ' + woord[q.level]; });
    }
    var base = checks(questions, students, c);
    return { questions: questions, students: students, checks: base.slice(), baseChecks: base, hasLevelCol: c.n >= 0, hasLpdCol: c.l >= 0 };
  }

  // Denkniveaus (RTTI): R reproductie, T1 toepassen zoals geoefend, T2 transfer naar een nieuwe situatie, I inzicht
  var LEVELS = { R: 'reproductie', T1: 'toepassen', T2: 'transfer', I: 'inzicht' };
  function level(v, type) {
    var x = norm(v).toLowerCase();
    if (x) {
      if (/^t ?2|transfer|nieuw/.test(x)) return 'T2';
      if (/^t ?1|^t$|toepass|training|bekend/.test(x)) return 'T1';
      if (/^r\b|^r$|reprod|kennen|onthoud/.test(x)) return 'R';
      if (/^i\b|^i$|inzicht|analys|evalu|creë|cree|begrip/.test(x)) return 'I';
    }
    var t = norm(type).toLowerCase(); // uit de kolom Type van de oude matrijs, als die het zegt
    if (/reprod/.test(t)) return 'R';
    if (/toepass/.test(t)) return 'T1';
    return '';
  }
  // Code uit de matrijs koppelen aan een doel van het vak: "LPD 3", "lpd3", "3" of "LPD 3 - schrijven" -> "LPD 3"
  function codeKey(c) { return norm(c).toUpperCase().replace(/LEERPLANDOEL/g, 'LPD').replace(/[^A-Z0-9.]/g, '').replace(/\.+$/, ''); }
  function lpdCode(v) {
    var s = norm(v); if (!s) return '';
    var m = s.match(/^((?:[A-Za-z]{1,6}\s*)?\d+(?:\.\d+)*(?:\s*\+)?)/), raw = m ? m[1].trim() : s, k = codeKey(raw);
    var codes = Object.keys(LPD), i;
    for (i = 0; i < codes.length; i++) if (codeKey(codes[i]) === k) return codes[i];
    var nr = (raw.match(/\d+(?:\.\d+)*/) || [''])[0];
    if (nr) {
      var hit = codes.filter(function (c) { return codeKey(c).replace(/^[A-Z]+/, '') === nr; });
      if (hit.length === 1) return hit[0];
      if (!codes.length || /^LPD/.test(codeKey(codes[0]))) return 'LPD ' + nr;
    }
    return raw;
  }

  // Controle van de matrijs: wat de leerkracht best nakijkt voor ze feedback geeft
  function checks(Q, S, c) {
    var out = [];
    Q.forEach(function (q, i) {
      S.forEach(function (s) {
        var v = s.scores[i];
        if (v == null) out.push('Vraag ' + q.nr + ': geen score bij ' + s.name + '. Telt nu als 0. Niet gemaakt, of vergeten in te vullen?');
        else if (v > q.max) out.push('Vraag ' + q.nr + ' (' + (q.topic || q.type) + '): ' + s.name + ' heeft ' + fmt(v) + ' op ' + fmt(q.max) + '. Dat is meer dan het maximum.');
        else if (v < 0) out.push('Vraag ' + q.nr + ': ' + s.name + ' heeft een negatieve score (' + fmt(v) + ').');
      });
    });
    if (c.n < 0) out.push('Je matrijs heeft geen kolom "Denkniveau". Met het sjabloon krijg je ook feedback per denkniveau.');
    else { var zonder = Q.filter(function (q) { return !q.level; }).map(function (q) { return q.nr; }); if (zonder.length) out.push('Geen denkniveau bij vraag ' + zonder.join(', ') + '.'); }
    return out;
  }

  function mapQ(q) {
    var o = (q.topic || q.type || ('vraag ' + q.nr)).replace(/\s*-\s*mixed/i, '');
    // algemeen vak: het onderwerp zoals de leerkracht het typte; strategie volgt uit het doel of het denkniveau
    if (VAK.regels !== 'engels') return { unit: o, lpd: '', kind: q.level ? 'lv' + q.level : 'andere', o: o };
    if (/^[A-Z][a-z]/.test(o) && !/^[A-Z]{2}/.test(o)) o = o.charAt(0).toLowerCase() + o.slice(1);
    for (var i = 0; i < RULES.length; i++) {
      var R = RULES[i];
      if (R[0].test(q.topic) && (!R[1] || R[1].test(q.type))) {
        var so = /crossword/i.test(q.topic) ? 'het kruiswoordraadsel' : /^voc/.test(R[4]) ? "'" + o + "'" : o;
        return { unit: R[2].replace('{o}', o), lpd: R[3], kind: R[4], o: so };
      }
    }
    return { unit: o, lpd: '', kind: 'andere', o: o };
  }

  // Alles per onderdeel berekenen (klas + leerling)
  function analyse(data) {
    var Q = data.questions, S = data.students, units = {}, parts = {};
    Q.forEach(function (q, i) {
      var u = units[q.unit] || (units[q.unit] = { name: q.unit, lpd: q.lpd, kind: q.kind, topic: q.unitTopic, max: 0, qs: [], lp: {} });
      u.max += q.max; u.qs.push(i);
      if (q.lpd) u.lp[q.lpd] = (u.lp[q.lpd] || 0) + q.max;
      if (q.part) parts[q.part] = (parts[q.part] || 0) + q.max;
    });
    // een onderdeel hoort bij het leerplandoel waarop het de meeste punten telt
    Object.keys(units).forEach(function (k) {
      var u = units[k], best = '';
      Object.keys(u.lp).forEach(function (c) { if (!best || u.lp[c] > u.lp[best]) best = c; });
      u.lpd = best; delete u.lp;
    });
    var total = Q.reduce(function (a, q) { return a + q.max; }, 0);
    var levels = {};
    Q.forEach(function (q) { if (q.level) levels[q.level] = (levels[q.level] || 0) + q.max; });
    S.forEach(function (s) {
      s.unit = {}; s.part = {};
      s.total = s.scores.reduce(function (a, x) { return a + (x || 0); }, 0);
      Object.keys(units).forEach(function (k) {
        var u = units[k], got = u.qs.reduce(function (a, i) { return a + (s.scores[i] || 0); }, 0);
        s.unit[k] = { got: got, max: u.max, pct: pct(got, u.max) };
      });
      Q.forEach(function (q, i) { if (q.part) s.part[q.part] = (s.part[q.part] || 0) + (s.scores[i] || 0); });
      s.level = {};
      Q.forEach(function (q, i) { if (q.level) s.level[q.level] = (s.level[q.level] || 0) + (s.scores[i] || 0); });
    });
    Object.keys(units).forEach(function (k) {
      var u = units[k];
      u.avg = Math.round(S.reduce(function (a, s) { return a + s.unit[k].pct; }, 0) / (S.length || 1));
      u.classWeak = S.length >= 5 && u.avg < 45; // klaspatroon: apart behandelen, niet bij elke leerling
    });
    // controles die van de koppeling, het vak en het examen afhangen (pas nu: die kunnen in de tool veranderd zijn)
    if (data.checks) {
      var out = (data.baseChecks || data.checks.filter(function (x) { return !/^Geen leerplandoel/.test(x); })).slice();
      var los = Q.filter(function (q) { return !q.lpd; }).map(function (q) { return q.nr; });
      if (los.length) out.push('Geen leerplandoel bij vraag ' + los.join(', ') + '. Kies het onder "Koppeling met het leerplan".');
      var vreemd = {}, leeg = {}, metDoel = 0, nVreemd = 0;
      Q.forEach(function (q) {
        if (!q.lpd) return;
        metDoel++;
        if (!(q.lpd in LPD)) { (vreemd[q.lpd] = vreemd[q.lpd] || []).push(q.nr); nVreemd++; }
        else if (!LPD[q.lpd]) leeg[q.lpd] = 1;
      });
      // past de matrijs wel bij dit vak? Eén duidelijke melding in plaats van een rij losse
      var onbekend = VAK.regels === 'engels' ? Q.filter(function (q) { return q.kind === 'andere'; }).length : 0;
      if (metDoel >= 3 && nVreemd > metDoel / 2) {
        out.unshift('Past deze matrijs bij het vak ' + VAK.naam + '? De meeste leerplandoelen uit je matrijs (' + Object.keys(vreemd).slice(0, 4).join(', ') + (Object.keys(vreemd).length > 4 ? ', …' : '') + ') staan niet bij de doelen van dit vak. Kies het juiste vak.');
      } else {
        if (Q.length >= 4 && onbekend > Q.length / 2 && metDoel < Q.length / 2) out.unshift('Past deze matrijs bij het vak ' + VAK.naam + '? De tool herkent ' + (Q.length - onbekend) + ' van de ' + Q.length + ' vragen als onderdeel van dit vak. Kies het juiste vak, of koppel de onderdelen zelf aan een leerplandoel.');
        Object.keys(vreemd).forEach(function (k) { out.push('Leerplandoel ' + k + ' (vraag ' + vreemd[k].join(', ') + ') staat niet bij de doelen van ' + VAK.naam + '. Kijk de code na of voeg het doel toe bij het vak.'); });
      }
      Object.keys(leeg).forEach(function (k) { out.push(k + ' heeft nog geen omschrijving in leerlingentaal. Vul ze aan bij het vak, dan komt ze in de feed-up.'); });
      out = out.concat(examChecks(Q));
      data.checks = out;
    }
    return { units: units, parts: parts, total: total, levels: levels, questions: Q };
  }

  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1]; }

  // Feedback, feed-up en feed-forward voor één leerling. Kort: max. 2 punten per luik.
  function feedbackFor(s, A, self) {
    self = self || {};
    var U = A.units, keys = Object.keys(U), warn = [];
    var rows = keys.map(function (k) { return { k: k, u: U[k], r: s.unit[k] }; });
    var strong = rows.filter(function (x) { return x.r.pct >= 85 && x.u.max >= 4; })
      .sort(function (a, b) { return (b.r.pct - b.u.avg) - (a.r.pct - a.u.avg) || b.u.max - a.u.max; }).slice(0, 2);
    var weak = rows.filter(function (x) { return !x.u.classWeak && x.r.pct < 55 && x.u.max >= 2; })
      .sort(function (a, b) { return (b.r.max - b.r.got) - (a.r.max - a.r.got); }).slice(0, 2);
    var soft = false;
    if (!weak.length) {
      var cand = rows.filter(function (x) { return !x.u.classWeak && x.r.pct < 75 && x.u.max >= 4; })
        .sort(function (a, b) { return (b.r.max - b.r.got) - (a.r.max - a.r.got); });
      if (cand.length) { weak = [cand[0]]; soft = true; }
    }
    rows.forEach(function (x) { if (x.r.got === 0 && x.u.max >= 10) warn.push(x.u.name + ': 0 op ' + fmt(x.u.max) + '. Niet gemaakt of fout? Kijk dit na.'); });

    var tp = pct(s.total, A.total);
    var partKeys = Object.keys(A.parts);
    var partTxt = partKeys.length > 3 ? [] : partKeys.map(function (p) { return pct(s.part[p], A.parts[p]) + '% voor ' + partName(p); });
    var lab = function (x) { return x.u.name + ' (' + x.r.pct + '%)'; };

    // FEEDBACK – resultaat, taakniveau
    var f = 'Je behaalde ' + fmt(s.total) + '/' + fmt(A.total) + ' (' + tp + '%)' + (partTxt.length ? ': ' + list(partTxt) : '') + '.';
    if (strong.length) f += ' Sterk: ' + list(strong.map(lab)) + '.';
    if (weak.length) f += (soft ? ' Hier kan het nog beter: ' : ' Minder goed: ') + list(weak.map(lab)) + '.';

    // FEED-UP – doelen (leerplan): welk doel, en waar zit de kloof
    var up;
    var metDoel = weak.filter(function (x) { return x.u.lpd && LPD[x.u.lpd]; }), goals = [];
    metDoel.forEach(function (x) { if (goals.indexOf(x.u.lpd) < 0) goals.push(x.u.lpd); });
    var namen = function (a) { return list(a.map(function (x) { return x.u.name; })); };
    // wat het doel concreet betekende op dit examen: uit het examen zelf, anders (Engels) de vaste uitleg
    var eerste = (metDoel.length ? metDoel : weak)[0]; // het zwakste onderdeel dat de zin hieronder noemt
    var ex = eerste ? examFor(eerste.u, s, A) : null;
    var ux = ex ? 'Bij vraag ' + ex.q.nr + ' moest je ' + String(ex.e.wat).trim().replace(/^(je|jij)\s+/i, '').replace(/[.\s]+$/, '') + '.' : eerste && VAK.regels === 'engels' ? uitleg(eerste.u) : '';
    if (metDoel.length) {
      var gt = goals.map(function (g) { return LPD[g]; });
      up = (gt.length > 1 && gt.join('').length > 130 ? 'Het doel is dat je ' + gt[0] + '. Een tweede doel is dat je ' + gt[1] + '.' : 'Het doel is dat je ' + list(gt) + '.') +
        ' Bij ' + namen(metDoel) + (soft ? ' zit je daar dicht bij, maar nog niet helemaal.' : ' lukt dat nog niet.');
      if (ux) up += ' ' + ux;
    } else if (weak.length) {
      up = 'Bij ' + namen(weak) + (soft ? ' zit je dicht bij het doel, maar nog niet helemaal.' : ' bereik je het doel nog niet.');
      if (ux) up += ' ' + ux;
    } else {
      up = 'Je bereikt de doelen van dit examen op alle onderdelen.';
    }

    // FEED-FORWARD – één strategie per soort fout (gelijke soorten samengevoegd)
    var ff = [], byS = {}, order = [], eng = VAK.regels === 'engels', perNiveau = {};
    weak.forEach(function (x) {
      var t = stratFor(x.u); if (!byS[t]) { byS[t] = []; order.push(t); } byS[t].push(x.u.topic);
      var m = /^lv(.+)$/.exec(x.u.kind || ''); if (m && t === LVSTRAT[m[1]]) perNiveau[m[1]] = 1; // algemeen vak: dit denkniveau kreeg zijn raad al bij het onderdeel
    });
    order.forEach(function (t) { ff.push(t.replace('{o}', list(byS[t]))); });
    if (!weak.length) ff.push(eng ? 'Houd je aanpak vast en daag jezelf uit met moeilijkere teksten en schrijfopdrachten.' : 'Houd je aanpak vast en daag jezelf uit met moeilijkere opdrachten.');
    // patroon per denkniveau: een niveau dat duidelijk achterblijft op je beste niveau
    var LV = A.levels || {}, lv = Object.keys(LV).filter(function (k) { return LV[k] >= 5; }).map(function (k) { return { k: k, p: pct(s.level[k] || 0, LV[k]) }; });
    // alleen als de denkniveaus (bijna) het hele examen dekken; anders is het patroon misleidend
    var cover = Object.keys(LV).reduce(function (a, k) { return a + LV[k]; }, 0) / (A.total || 1);
    if (lv.length >= 2 && cover >= 0.8) {
      var best = lv.reduce(function (a, b) { return b.p > a.p ? b : a; }), low = lv.reduce(function (a, b) { return b.p < a.p ? b : a; });
      if (low.p < 55 && best.p - low.p >= 15 && !perNiveau[low.k]) {
        // "je kent de leerstof" alleen zeggen als de reproductievragen dat ook tonen
        var rp = LV.R >= 5 ? pct(s.level.R || 0, LV.R) : -1, zin = (eng ? LEVEL_FF : LEVEL_FF_ALG)[low.k];
        if (low.k !== 'R' && rp >= 65) zin = 'Je kent de leerstof, maar ' + zin.charAt(0).toLowerCase() + zin.slice(1);
        // Engels: het patroon komt op de tweede plaats; algemeen vak: de raad per onderdeel gaat voor
        if (eng) ff.splice(1, 0, zin); else if (ff.length < 2) ff.push(zin);
      }
    }
    // zelfevaluatie (optioneel, van het examenblad)
    var expectBand = { hg: 80, g: 60, v: 50, o: 0 }[self.expect];
    if (self.prep === 'neen') ff.unshift('Maak een schriftelijke voorbereiding: verwerk de leerstof actief met een mindmap, Cornell-notities of flashcards.');
    else if (self.expect && expectBand != null) {
      var band = tp >= 80 ? 80 : tp >= 60 ? 60 : tp >= 50 ? 50 : 0;
      if (expectBand > band) ff.unshift('Je schatte je resultaat hoger in dan je behaalde: test jezelf vóór het examen zonder hulp, zo weet je wat je echt kent.');
    }
    if (self.study === 'min of meer' || self.study === 'slecht') ff.unshift('Plan je studie over meerdere dagen in plaats van alles op het laatste moment.');
    ff = ff.slice(0, 2);

    // ONDERBOUWING voor de leerkracht (niet voor de leerling): codes en punten achter de tekst
    var pts = function (x) { return x.u.name + ' ' + fmt(x.r.got) + '/' + fmt(x.r.max) + (x.u.lpd ? ' (' + x.u.lpd + (LPD_OFF[x.u.lpd] ? ': ' + LPD_OFF[x.u.lpd] : '') + ')' : ''); };
    var klas = keys.filter(function (k) { return U[k].classWeak; }).map(function (k) { return U[k].name + ' (klasgem. ' + U[k].avg + '%)'; });
    var lvTxt = Object.keys(A.levels || {}).sort(function (a, b) { return ['R', 'T1', 'T2', 'I'].indexOf(a) - ['R', 'T1', 'T2', 'I'].indexOf(b); })
      .map(function (k) { return k + ' ' + pct(s.level[k] || 0, A.levels[k]) + '%'; });
    var basis = (lvTxt.length ? 'Per denkniveau' + (cover < 0.8 ? ' (alleen voor een deel van de vragen)' : '') + ': ' + lvTxt.join(', ') + '. ' : '') + (weak.length ? (soft ? 'Aandachtspunt: ' : 'Zwak: ') + weak.map(pts).join('; ') + '. ' : '') +
      (strong.length ? 'Sterk: ' + strong.map(pts).join('; ') + '. ' : '') +
      (klas.length ? 'Klaspatroon, niet individueel vermeld: ' + klas.join(', ') + '.' : '');
    return { feedback: f, feedup: up, feedforward: ff.join(' '), warn: warn, strong: strong, weak: weak, pct: tp, basis: basis.trim() };
  }

  var LEVEL_FF = {
    R: 'De basiskennis zit nog niet vast: leer woorden en regels eerst grondig in en toets jezelf zonder je cursus.',
    T1: 'Het toepassen loopt nog fout: maak de oefeningen uit de les opnieuw tot ze vlot gaan.',
    T2: 'Toepassen in een nieuwe situatie lukt nog niet: oefen met opdrachten die je nog niet zag.',
    I: 'Vraag je bij elke opdracht af waarom: leg in eigen woorden uit wat een tekst of regel betekent.'
  };

  // Dezelfde patronen voor een algemeen vak, zonder woorden die alleen bij een taalvak passen
  var LEVEL_FF_ALG = {
    R: 'De basiskennis zit nog niet vast: leer de leerstof eerst grondig in en toets jezelf zonder je cursus.',
    T1: LEVEL_FF.T1,
    T2: LEVEL_FF.T2,
    I: 'Vraag je bij elke opdracht af waarom: leg in je eigen woorden uit hoe iets werkt of samenhangt.'
  };

  // Feed-forward voor een algemeen vak: eerst de aanpak van het doel zelf, anders per denkniveau (schrijfkader).
  // Het onderwerp staat vooraan als etiket ("Voor Klimaten: …"): zo klopt de zin, hoe de leerkracht het ook typte.
  var LVSTRAT = {
    R: 'Voor {o}: verwerk de leerstof actief met flashcards, een mindmap of Cornell-notities, en toets jezelf zonder je cursus.',
    T1: 'Voor {o}: maak de oefeningen uit de les opnieuw en verbeter jezelf met de sleutel. Noteer welke fout je het vaakst maakt.',
    T2: 'Voor {o}: oefen met opdrachten die je nog niet zag, en zeg bij elke stap waarom je hem zet.',
    I: 'Voor {o}: leg de leerstof in je eigen woorden uit, op papier of aan iemand anders, en kijk na of je ook het waarom kan geven.',
    andere: 'Voor {o}: herhaal de leerstof en maak de oefeningen uit de les opnieuw. Kijk jezelf na zonder hulp.'
  };
  function stratFor(u) {
    // een aanpak die de leerkracht zelf bij het doel schreef, gaat altijd voor
    var d = u.lpd && DSTRAT[u.lpd];
    if (d) {
      if (VAK.regels === 'engels' || d.indexOf('{o}') >= 0) return d;
      // algemeen vak: zeg erbij voor welk onderdeel de raad geldt
      return 'Voor {o}: ' + (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(d) ? d.charAt(0).toLowerCase() + d.slice(1) : d);
    }
    if (VAK.regels === 'engels') return STRAT[u.kind] || STRAT.andere;
    var lv = /^lv(.+)$/.exec(u.kind || '');
    return (lv && LVSTRAT[lv[1]]) || LVSTRAT.andere;
  }
  // Naam van een deel van het examen (kolom Deel) in een zin
  function partName(p) { return PART[p] || String(p).toLowerCase(); }
  // De examenvraag van dit onderdeel waarop de leerling de meeste punten liet liggen
  function examFor(u, s, A) {
    var Q = A.questions || [], best = null;
    (u.qs || []).forEach(function (i) {
      var q = Q[i], e = q && EXAM[q.nr];
      if (!e || !e.wat || e.gevonden === false) return;
      var lost = q.max - (s.scores[i] || 0);
      if (!best || lost > best.lost) best = { q: q, e: e, lost: lost };
    });
    return best;
  }
  // Controle van de matrijs tegen het examen
  function examChecks(Q) {
    if (!Object.keys(EXAM).length) return [];
    var out = [], weg = [];
    Q.forEach(function (q) {
      var e = EXAM[q.nr];
      if (!e || e.gevonden === false) { weg.push(q.nr); return; }
      var p = num(e.punten);
      if (p != null && Math.abs(p - q.max) > 0.01) out.push('Vraag ' + q.nr + ': het examen geeft /' + fmt(p) + ', de matrijs /' + fmt(q.max) + '.');
    });
    if (weg.length) out.push('Vraag ' + list(weg) + ' niet teruggevonden in het examen.');
    return out;
  }

  // --- Leerplan inlezen ---
  // Staat een doeltekst echt in het leerplan? (spaties, hoofdletters en afbrekingen tellen niet)
  function squash(t) { return norm(t).toLowerCase().replace(/-\s*\n\s*/g, '').replace(/[^a-z0-9à-ÿ]+/g, ''); }
  function inSource(quote, srcSquashed) {
    var q = squash(quote); if (q.length < 8) return false;
    return srcSquashed.indexOf(q.slice(0, 160)) >= 0;
  }
  // Zonder AI: doelen met een code als "LPD 3", "LPD 3.1" of "LPD 4 +" uit de tekst halen (eerste zin na de code)
  function tidy(t) { return t.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/\s+([,.;:])/g, '$1').replace(/\s{2,}/g, ' ').trim(); }
  function doelenUitTekst(txt) {
    var re = /(^|\n)[ \t]*(LPD[ \t]*\d+(?:\.\d+)*(?:[ \t]*[+*])?)[ \t]+([^\n]+(?:\n(?![ \t]*LPD[ \t]*\d)[ \t]*[^\n]+){0,3})/g, m, by = {}, order = [];
    while ((m = re.exec(txt))) {
      var code = m[2].replace(/\s+/g, ' ').replace(/ ?([+*])$/, ' $1'), body = tidy(m[3].replace(/\s*\n\s*/g, ' '));
      var zin = (body.match(/^[\s\S]*?[.!?](?=\s|$)/) || [body])[0].trim();
      if (zin.length < 15 || !/[a-zà-ÿ]{3}/.test(zin) || /\.{4,}|…{2,}/.test(zin)) continue; // te kort, of een regel uit de inhoudstafel
      var k = codeKey(code); if (!by[k]) { by[k] = []; order.push(k); }
      by[k].push({ code: code, officieel: zin, leerling: '', strategie: '' });
    }
    // staat een code er meer dan eens, neem dan de zin die als een doel begint
    return order.map(function (k) { return by[k].filter(function (d) { return /^(de leerling|de lerende|leerlingen |je )/i.test(d.officieel); })[0] || by[k][0]; });
  }
  // Een vak (ook uit een bestand van een collega) nakijken en opschonen
  function cleanVak(v) {
    if (!v || typeof v !== 'object' || !Array.isArray(v.doelen)) throw new Error('Dit is geen vak van de Feedbackhulp.');
    var seen = {}, doelen = [];
    var een = function (x) { return norm(x).replace(/\s+/g, ' '); }; // één regel: een Enter in een invulvak hoort niet in een zin
    v.doelen.forEach(function (d) {
      var c = een(d && d.code).slice(0, 40); if (!c || seen[codeKey(c)]) return; seen[codeKey(c)] = 1;
      doelen.push({ code: c, officieel: een(d.officieel).slice(0, 600), leerling: een(d.leerling).replace(/^het doel is dat je\s+/i, '').replace(/[.\s]+$/, '').slice(0, 200), strategie: een(d.strategie).slice(0, 400), ok: d.ok === false ? false : d.ok === true ? true : undefined });
    });
    var delen = {};
    if (v.delen && typeof v.delen === 'object') Object.keys(v.delen).slice(0, 12).forEach(function (k) { var x = norm(v.delen[k]); if (x) delen[norm(k).toUpperCase().slice(0, 20)] = x.slice(0, 80); });
    var id = norm(v.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
    if (/^(__proto__|constructor|prototype|toString|valueOf|hasOwnProperty)$/.test(id)) id = '';
    return { soort: 'feedbackhulp-vak', versie: 1, id: id || 'vak-' + Date.now().toString(36), naam: norm(v.naam).slice(0, 80) || 'Vak zonder naam', leerplan: norm(v.leerplan).slice(0, 200), regels: v.regels === 'engels' ? 'engels' : undefined, doelen: doelen, delen: delen };
  }

  function classSummary(A) {
    return Object.keys(A.units).map(function (k) { return A.units[k]; }).filter(function (u) { return u.classWeak; });
  }

  useVak(ENGELS);
  return {
    parse: parse, analyse: analyse, feedbackFor: feedbackFor, classSummary: classSummary, stratFor: stratFor,
    useVak: useVak, useExam: useExam, vak: function () { return VAK; }, ENGELS: ENGELS, cleanVak: cleanVak,
    squash: squash, inSource: inSource, doelenUitTekst: doelenUitTekst, codeKey: codeKey, lpdCode: lpdCode,
    partName: partName, tidy: tidy, LPD: LPD, LPD_OFF: LPD_OFF, LEVELS: LEVELS, pct: pct, fmt: fmt, list: list
  };
})();
if (typeof module !== 'undefined') module.exports = FB;
