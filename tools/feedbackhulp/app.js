{
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = ['feedback', 'feedup', 'feedforward'];
const LABEL = { feedback: 'Feedback', feedup: 'Feed-up', feedforward: 'Feed-forward' };
let D = null, A = null, cur = 0, key = '', st = null, sample = null, downloads = null, lastRows = null, lastName = '';
let ronde = 0; // telt elke keer dat een matrijs (opnieuw) gelezen wordt: een AI-antwoord van een vorige ronde telt niet meer

// --- lokaal bewaren (alleen in deze browser) ---
function load(k) { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }
function save() { try { localStorage.setItem(key, JSON.stringify(st)) } catch (e) { } }

// --- vakken: het ingebouwde vak Engels en eigen vakken (uit een leerplan), alleen in deze browser ---
const VKEY = 'fbh:vakken', VCUR = 'fbh:vak';
function ownVakken() { const o = load(VKEY); return o && typeof o === 'object' ? o : {} }
function vakken() {
  const own = ownVakken(), E = FB.ENGELS;
  const eng = own[E.id] ? Object.assign({}, own[E.id], { id: E.id, regels: 'engels', ingebouwd: true }) : E;
  return [eng].concat(Object.keys(own).filter(id => id !== E.id).map(id => own[id]).sort((a, b) => String(a.naam).localeCompare(String(b.naam), 'nl')));
}
function getVak(id) { const l = vakken(); return l.find(v => v.id === id) || l[0] }
function storeVak(v) { const own = ownVakken(); own[v.id] = v; try { localStorage.setItem(VKEY, JSON.stringify(own)); return true } catch (e) { return false } }
function dropVak(id) { const own = ownVakken(); delete own[id]; try { localStorage.setItem(VKEY, JSON.stringify(own)) } catch (e) { } }
let vakId = (() => { try { return localStorage.getItem(VCUR) || FB.ENGELS.id } catch (e) { return FB.ENGELS.id } })();
function setVak(id) {
  const v = FB.useVak(getVak(id)); vakId = v.id;
  try { localStorage.setItem(VCUR, vakId) } catch (e) { }
  renderVakBar();
  return v;
}
function vakInfoTxt(v) {
  const n = (v.doelen || []).length, leeg = (v.doelen || []).filter(d => !d.leerling).length;
  return (v.leerplan ? 'Leerplan: ' + v.leerplan + ' · ' : '') + n + (n === 1 ? ' doel' : ' doelen') + (leeg ? ' · ' + leeg + ' zonder leerlingentaal' : '');
}
function renderVakBar() {
  const l = vakken(), opts = l.map(v => `<option value="${esc(v.id)}"${v.id === vakId ? ' selected' : ''}>${esc(v.naam)}</option>`).join('');
  $('vakSel').innerHTML = opts; $('vakSel2').innerHTML = opts;
  $('vakInfo').textContent = vakInfoTxt(getVak(vakId));
}

// --- meldingen: #msg is de vaste plek (wordt voorgelezen); staat die buiten beeld, dan ook even onderaan ---
let toastTimer = 0;
function say(txt, kind) {
  const m = $('msg');
  m.textContent = txt; m.className = kind === 'w' ? 'w' : kind ? 'ok' : '';
  m.dataset.keep = kind === 'clip' ? '1' : '';
  const t = $('toast'), r = m.getBoundingClientRect();
  const seen = r.height > 0 && r.top >= 0 && r.bottom <= (window.innerHeight || document.documentElement.clientHeight);
  clearTimeout(toastTimer);
  if (!txt || seen) { t.hidden = true; return }
  t.textContent = txt; t.hidden = false;
  toastTimer = setTimeout(() => { t.hidden = true }, 6000);
}

// --- stappen bovenaan: 1 laden, 2 klas, 3 per leerling. Alleen de knop van de stap die nu aan de beurt is, licht op ---
function steps() {
  const hasKlas = !!(D && A && FB.classSummary(A).length);
  const n = D ? doneCount() : 0, N = D ? D.students.length : 0;
  const now = !D ? 1 : (hasKlas && !st.klasDone && !st.klasSeen && !n) ? 2 : 3, all = D && n === N;
  [1, 2, 3].forEach(i => {
    const li = $('step' + i), b = li.querySelector('button'), done = all || i < now;
    li.className = !all && i === now ? 'now' : done ? 'done' : '';
    li.querySelector('.n').textContent = done ? '✓' : i;
    if (!all && i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    b.disabled = !D || i === 1 || (i === 2 && !hasKlas);
  });
  $('step1s').textContent = D ? FB.vak().naam + ' · ' + N + ' leerlingen' : FB.vak().naam;
  $('step2s').textContent = !D ? 'wat bijna iedereen fout had' : !hasKlas ? 'niets om klassikaal te bespreken' : now === 2 ? 'kopieer de klastekst of ga verder' : 'bekeken';
  $('step3s').textContent = !D ? 'nalezen en kopiëren' : all ? 'alle ' + N + ' klaar' : n + ' van ' + N + ' klaar';
  $('pick').classList.toggle('pri', now === 1);
  $('klasCopy').classList.toggle('pri', now === 2);
  $('copyNext').classList.toggle('pri', now === 3 && !all);
}
$('step2').querySelector('button').onclick = () => { $('klas').open = true; fit($('klasTxt')); $('klas').scrollIntoView({ block: 'start' }); $('klasTxt').focus({ preventScroll: true }) };
$('step3').querySelector('button').onclick = () => { $('lln').scrollIntoView({ block: 'start' }); $('t_feedback').focus({ preventScroll: true }) };

// --- bestand inlezen ---
const drop = $('drop'), file = $('file');
$('pick').addEventListener('click', () => file.click());
['dragover', 'dragenter'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over') }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, () => drop.classList.remove('over')));
drop.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files[0]) read(e.dataTransfer.files[0]) });
// een bestand dat naast het vak valt, mag de pagina niet vervangen
['dragover', 'drop'].forEach(t => window.addEventListener(t, e => { if (!$('start').hidden) e.preventDefault() }));
file.addEventListener('change', () => { if (file.files[0]) read(file.files[0]); file.value = '' });
$('newFile').onclick = () => {
  $('work').classList.remove('on'); document.body.classList.remove('working');
  $('start').hidden = false; $('loadErr').hidden = true; D = null; lastRows = null; ronde++; FB.useExam({}); placeAi('start'); steps(); window.scrollTo(0, 0); $('pick').focus();
};

// foutmeldingen in gewone taal; de technische melding staat er klein onder
function loadError(e, pasted) {
  const m = String(e && e.message || e), err = $('loadErr');
  let head, tip;
  if (/Geen vragen/i.test(m)) { head = 'De tool vindt geen vragen met punten.'; tip = 'Onder de kolomtitels hoort één rij per vraag, met een getal in de kolom "Max punt". Is dit het lege sjabloon? Vul het dan eerst in.' }
  else if (/kopregel/i.test(m)) { head = 'De tool vindt de rij met kolomtitels niet.'; tip = 'Zet bovenaan je tabel een rij met minstens de kolommen "Vraag" en "Max punt", en daarna één kolom per leerling.' + (pasted ? ' Heb je de hele tabel geselecteerd, met de titels erbij?' : '') }
  else if (/leerlingen/i.test(m)) { head = 'De tool vindt geen leerlingen met punten.'; tip = 'Na de kolom "Max punt" hoort één kolom per leerling, met de naam bovenaan en de punten eronder.' }
  else if (pasted) { head = 'Deze tabel kan de tool niet lezen.'; tip = 'Kopieer de hele tabel opnieuw uit Sheets (Ctrl+A, dan Ctrl+C) en plak ze nog eens.' }
  else { head = 'Dit bestand kan de tool niet lezen.'; tip = 'Is het een Excel-bestand (.xlsx)? Werk je in Google Sheets, kies dan Bestand > Downloaden > Microsoft Excel, of plak de tabel in het vak hiernaast.' }
  err.innerHTML = '<b>' + esc(head) + '</b>' + esc(tip) + (head.indexOf('kan de tool niet lezen') > 0 && m ? '<small>Technische melding: ' + esc(m.slice(0, 160)) + '</small>' : '');
  err.hidden = false;
  if (err.scrollIntoView) err.scrollIntoView({ block: 'nearest' });
}

function read(f) {
  $('loadErr').hidden = true;
  if (typeof XLSX === 'undefined') { loadError(new Error('De Excel-lezer is nog niet geladen. Wacht enkele seconden en probeer opnieuw.')); return }
  const r = new FileReader();
  r.onload = () => {
    try {
      const wb = XLSX.read(r.result, { type: 'array' });
      // neem het eerste tabblad met een echte matrijs (het sjabloon heeft ook een tabblad Uitleg)
      let data = null, fout = null;
      for (const n of wb.SheetNames) {
        try { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }), d = FB.parse(rows); if (d.students.length) { data = d; lastRows = rows; break } }
        catch (e) { fout = fout || e }
      }
      if (!data) throw fout || new Error('Geen leerlingen gevonden');
      start(data, f.name);
    } catch (e) { loadError(e) }
  };
  r.onerror = () => loadError(new Error('Het bestand kon niet geopend worden.'));
  r.readAsArrayBuffer(f);
}

// plakken uit Google Sheets (of Excel): tabs tussen cellen, een regel per rij
function fromPaste(txt) {
  $('loadErr').hidden = true;
  if (!txt.trim()) return;
  const rows = txt.replace(/\r/g, '').split('\n').filter(l => l.trim()).map(l => l.split('\t').map(c => c.trim() === '' ? null : c.trim()));
  if (rows.length < 2 || rows[0].length < 3) { loadError(new Error('te weinig rijen of kolommen'), true); return }
  try { const d = FB.parse(rows); lastRows = rows; start(d, 'Tabel uit Sheets'); $('pasteBox').value = '' }
  catch (e) { loadError(e, true) }
}
$('pasteBox').addEventListener('input', () => fromPaste($('pasteBox').value));

function start(data, name) {
  if (!data || !data.students || !data.students.length) throw new Error('Geen leerlingen gevonden');
  const k = 'fbh:' + name + ':' + data.students.map(s => s.name).join('|'), bewaard = load(k), s0 = bewaard || {};
  if (bewaard && !s0.vak) s0.vak = FB.ENGELS.id; // bewaard voor er vakken waren: dat was Engels
  // deze matrijs gebruikte je eerder met een ander vak: dat vak komt terug (de punten worden opnieuw gelezen)
  let terug = '';
  if (s0.vak && s0.vak !== vakId && lastRows && vakken().some(v => v.id === s0.vak)) {
    const v = setVak(s0.vak);
    try { data = FB.parse(lastRows); terug = v.naam } catch (e) { }
  }
  D = data; lastName = name; key = k; st = s0; ronde++;
  ['texts', 'self', 'done', 'koppel'].forEach(x => { if (!st[x] || typeof st[x] !== 'object') st[x] = {} });
  // oudere bewaarde koppeling (van voor de vakken): die hoorde bij Engels
  if (st.unitLpd) { const v0 = st.vak || FB.ENGELS.id; if (!st.koppel[v0]) st.koppel[v0] = st.unitLpd; delete st.unitLpd }
  // een klastekst uit een oudere versie kan door de leerkracht aangepast zijn: die blijft zoals hij is
  if (st.klas && st.klasEdited == null) st.klasEdited = true;
  st.vak = vakId;
  if (bewaard) save();
  FB.useExam(st.exam && st.exam.map); examMsg('');
  recompute();
  $('fileName').textContent = name.replace(/\.(xlsx|xls|csv)$/i, '');
  $('start').hidden = true; $('vakScreen').hidden = true; $('work').classList.add('on'); document.body.classList.add('working');
  say('');
  // verder waar je gebleven was: de eerste leerling die nog niet klaar is
  const first = D.students.findIndex(s => !st.done[s.name]);
  cur = first < 0 ? 0 : first;
  placeAi('work'); renderVakBar(); wide(); renderChecks(); renderExam(); renderKlas(); renderSettings(); show(cur); aiUi();
  window.scrollTo(0, 0);
  const n = doneCount();
  const welkom = !n ? '' : n === D.students.length ? 'Welkom terug. Alle leerlingen van deze matrijs zijn al klaar.' : 'Welkom terug. Je was al ' + n + ' van ' + D.students.length + ' ver; je gaat verder bij ' + D.students[cur].name + '.';
  if (terug || welkom) say((terug ? 'Deze matrijs gebruikte je eerder met het vak ' + terug + ': dat vak is opnieuw gekozen. ' : '') + welkom, 'ok');
}
// de punten opnieuw lezen met het vak dat nu gekozen is (na een ander vak of een aangepast vak)
function herlees() { if (st) { st.vak = vakId; save() } start(FB.parse(lastRows), lastName) }

function recompute() {
  const kop = st.koppel[vakId] || {};
  D.questions.forEach(q => { if (kop[q.unit] != null) q.lpd = kop[q.unit] });
  A = FB.analyse(D);
  const parts = Object.keys(A.parts).map(p => partLabel(p) + ' /' + FB.fmt(A.parts[p])).join(' · ');
  $('klasInfo').textContent = D.students.length + ' leerlingen · ' + D.questions.length + ' vragen · totaal /' + FB.fmt(A.total) + (parts ? ' · ' + parts : '');
  if (document.getElementById('checks')) renderChecks(); // de controle kan veranderen na een nieuwe koppeling
}

// --- controle van de matrijs: alleen als de rekenkern waarschuwingen meegeeft (data.checks) ---
function checkText(c) {
  if (typeof c === 'string') return c;
  if (c && typeof c === 'object') return c.text || c.tekst || c.msg || c.message || c.melding || '';
  return '';
}
function renderChecks() {
  const raw = (D && Array.isArray(D.checks) && D.checks) || (A && Array.isArray(A.checks) && A.checks) || [];
  const items = raw.map(checkText).map(x => String(x).trim()).filter(Boolean);
  $('checks').hidden = !items.length;
  if (!items.length) return;
  $('checksN').textContent = items.length === 1 ? '1 opmerking' : items.length + ' opmerkingen';
  $('checksList').innerHTML = items.map(x => {
    const a = CHECK_ACT.find(a => a[0].test(x));
    return '<li>' + esc(x) + (a ? ' <button type="button" class="link" data-act="' + a[1] + '">' + a[2] + '</button>' : '') + '</li>';
  }).join('');
  $('checks').open = true;
}
// bij sommige opmerkingen hoort een plek in de tool: de knop brengt je erheen
const CHECK_ACT = [
  [/^Past deze matrijs bij het vak/, 'vak', 'Vak kiezen'],
  [/Koppeling met het leerplan/, 'koppel', 'Koppeling openen'],
  [/staat niet bij de doelen van|omschrijving in leerlingentaal/, 'doelen', 'Doelen van het vak openen']
];
$('checksList').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'vak') { $('vakSel2').scrollIntoView({ block: 'center' }); $('vakSel2').focus({ preventScroll: true }) }
  else if (a === 'koppel') {
    const box = $('settings'); box.open = true; box.scrollIntoView({ block: 'start' });
    const leeg = Array.prototype.find.call(box.querySelectorAll('select'), x => !x.value) || box.querySelector('select');
    if (leeg) leeg.focus({ preventScroll: true });
  } else openVak(vakId, 'work');
});

// teksten: eigen aanpassingen blijven, de rest wordt opnieuw opgesteld
function gen(s) { return FB.feedbackFor(s, A, st.self[s.name] || {}) }
function texts(s) {
  const g = gen(s), t = st.texts[s.name];
  return t && t.edited ? Object.assign({}, g, t, { basis: g.basis, warn: g.warn }) : g;
}

// --- lijst en voortgang ---
function doneCount() { return D.students.filter(s => st.done[s.name]).length }
function renderList() {
  let anyFlag = false;
  const info = D.students.map(s => {
    const g = gen(s), t = st.texts[s.name], w = (g.warn || []).length > 0;
    if (w) anyFlag = true;
    return { s: s, done: !!st.done[s.name], warn: w, tag: t && t.edited ? (t.ai ? 'AI' : 'aangepast') : '', pct: FB.pct(s.total, A.total) };
  });
  $('list').innerHTML = info.map((x, i) => `<button type="button" data-i="${i}" aria-current="${i === cur}" aria-label="${esc(x.s.name)}, ${x.pct}%, ${x.done ? 'klaar' : 'nog te doen'}${x.warn ? ', na te kijken' : ''}${x.tag ? ', ' + x.tag : ''}"><span class="st ${x.done ? 'done' : ''}"></span><span class="nm">${esc(x.s.name)}</span>${x.warn ? '<span class="flag" title="Er staat een opmerking bij deze leerling">!</span>' : ''}${x.tag ? '<span class="tag">' + x.tag + '</span>' : ''}<small>${x.pct}%</small></button>`).join('');
  $('pickLln').innerHTML = info.map((x, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${x.done ? '✓' : '○'} ${esc(x.s.name)} · ${x.pct}%${x.warn ? ' · !' : ''}</option>`).join('');
  $('legend').hidden = !anyFlag; $('legend').textContent = anyFlag ? '! = er staat een opmerking om na te kijken' : '';
  const n = doneCount(), N = D.students.length;
  $('progBar').style.width = (n / N * 100) + '%';
  $('progTxt').textContent = n === N ? 'Alle ' + N + ' leerlingen klaar' : n + ' van ' + N + ' klaar';
  steps();
  const c = $('list').querySelector('[aria-current=true]');
  if (c && c.scrollIntoView && $('list').scrollHeight > $('list').clientHeight) {
    const lr = $('list').getBoundingClientRect(), cr = c.getBoundingClientRect();
    if (cr.top < lr.top || cr.bottom > lr.bottom) $('list').scrollTop += cr.top - lr.top - lr.height / 2;
  }
}
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i) });
$('pickLln').addEventListener('change', () => show(+$('pickLln').value));

// --- klaspatroon ---
function renderKlas() {
  const w = FB.classSummary(A);
  $('klas').hidden = !w.length;
  if (!w.length) return;
  $('klasN').textContent = (w.length === 1 ? '1 onderdeel om samen te bespreken' : w.length + ' onderdelen om samen te bespreken') + (st.klasDone ? ' · ✓ gekopieerd' : '');
  $('klasList').innerHTML = w.map(u => `<li>${esc(u.name)}: klasgemiddelde ${u.avg}%${u.lpd ? ' (' + esc(u.lpd) + ')' : ''}</li>`).join('');
  // de klastekst volgt het vak en de koppeling, tot je hem zelf aanpast
  if (st.klas == null) st.klasEdited = false;
  if (st.klasEdited === false) st.klas = 'Bijna niemand haalde punten op ' + w.map(u => u.name).join(' en ') + '. Dat bekijken we samen in de klas: ' + w.map(u => FB.stratFor(u).replace('{o}', u.topic).replace(/^./, c => c.toLowerCase())).join(' ');
  $('klasTxt').value = st.klas;
  $('klasDone').hidden = !st.klasDone;
  $('klas').open = !st.klasDone && !st.klasSeen; // al bekeken: dichtgeklapt, zodat de leerling bovenaan staat
  requestAnimationFrame(() => fit($('klasTxt')));
}
$('klas').addEventListener('toggle', () => { if ($('klas').open) fit($('klasTxt')) });
$('klasTxt').addEventListener('input', () => { st.klas = $('klasTxt').value; st.klasEdited = true; save(); fit($('klasTxt')) });
$('klasCopy').onclick = async () => {
  if (await copy($('klasTxt').value, 'Klastekst gekopieerd. Hieronder staat de eerste leerling klaar.')) { st.klasDone = true; save(); renderKlas(); steps() }
};
$('klasSkip').onclick = () => { st.klasSeen = true; save(); $('klas').open = false; steps(); $('lln').scrollIntoView({ block: 'start' }); $('t_feedback').focus({ preventScroll: true }) };

// --- onderbouwing: de zin van de rekenkern, opgesplitst per stukje ("Zwak: …", "Sterk: …") ---
function renderBasis(basis) {
  const el = $('basis');
  if (!basis) { el.innerHTML = '<p>Geen bijzonderheden.</p>'; return }
  const parts = String(basis).split(/\.\s+(?=[A-ZÀ-Ý][^.:;()]{1,60}: )/);
  el.innerHTML = parts.map(p => {
    p = p.trim().replace(/\.$/, '');
    const m = p.match(/^([A-ZÀ-Ý][^.:;()]{1,60}): ([\s\S]*)$/);
    if (!m) return '<p>' + esc(p) + '.</p>';
    const items = m[2].split(/;\s+/);
    return '<p><b>' + esc(m[1]) + ':</b> ' + (items.length > 1 ? '</p><ul>' + items.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><p>' : esc(m[2]) + '.') + '</p>';
  }).join('').replace(/<p><\/p>/g, '');
}

// --- leerling tonen ---
function partLabel(p) {
  if (FB.vak().regels === 'engels' && (p === 'COMM' || p === 'BOUW')) return p === 'COMM' ? 'Communicatie' : 'Bouwstenen';
  const l = FB.partName(p);
  return l.charAt(0).toUpperCase() + l.slice(1);
}
function status(s) {
  const d = !!st.done[s.name], b = $('doneBtn');
  b.setAttribute('aria-pressed', d); b.textContent = d ? '✓ Klaar' : 'Nog te doen';
  b.title = d ? 'Klik om terug op "nog te doen" te zetten' : 'Klik om als klaar aan te duiden zonder te kopiëren';
}
function note(s) {
  const tx = st.texts[s.name], n = $('note');
  n.className = '';
  if (!tx || !tx.edited) { n.textContent = 'Voorstel uit de punten. Pas gerust aan: je wijzigingen worden vanzelf bewaard.'; return }
  if (tx.ai) { const lost = tx.lost || []; n.textContent = aiMsg(lost); if (lost.length) n.className = 'w'; return }
  n.textContent = 'Je eigen aanpassingen zijn bewaard.';
}
function show(i) {
  cur = (i + D.students.length) % D.students.length;
  const s = D.students[cur], t = texts(s), self = st.self[s.name] || {};
  $('naam').textContent = s.name;
  $('pos').textContent = 'Leerling ' + (cur + 1) + ' van ' + D.students.length;
  const parts = Object.keys(A.parts).map(p => `<div>${esc(partLabel(p))}<b>${FB.pct(s.part[p], A.parts[p])}%</b></div>`).join('');
  $('big').innerHTML = `<div>Totaal<b>${FB.pct(s.total, A.total)}% <span>${FB.fmt(s.total)}/${FB.fmt(A.total)}</span></b></div>${parts}`;
  const rows = Object.keys(A.units).map(k => ({ u: A.units[k], r: s.unit[k] })).sort((a, b) => a.r.pct - b.r.pct);
  $('bars').innerHTML = rows.map(x => `<div class="bar ${x.r.pct < 55 ? 'low' : ''} ${x.u.classWeak ? 'klas' : ''}"><span>${esc(x.u.name)}${x.u.classWeak ? ' · klas' : ''}</span><span class="pt">${FB.fmt(x.r.got)}/${FB.fmt(x.r.max)}</span><span class="t"><i style="width:${x.r.pct}%"></i><span class="avg" style="left:${x.u.avg}%"></span></span></div>`).join('');
  $('warns').innerHTML = (t.warn || []).map(w => `<div class="warn"><b>Kijk na:</b> ${esc(w)}</div>`).join('');
  renderBasis(t.basis);
  $('s_study').value = self.study || ''; $('s_prep').value = self.prep || ''; $('s_expect').value = self.expect || '';
  const nSelf = ['study', 'prep', 'expect'].filter(f => self[f]).length;
  $('selfState').textContent = nSelf ? 'ingevuld' : 'optioneel';
  L.forEach(l => { $('t_' + l).value = t[l]; fit($('t_' + l)) });
  const pc = (st.parts || {})[s.name] || {};
  document.querySelectorAll('.cp1').forEach(b => { const on = !!pc[b.dataset.l]; b.classList.toggle('ok', on); b.textContent = on ? '✓ Gekopieerd' : 'Kopieer' });
  note(s); status(s);
  if (!$('msg').dataset.keep) say('');
  renderList();
}
// wie in de kaart van de leerling begint te werken, is voorbij de klasstap
$('lln').addEventListener('focusin', () => { if (st && !st.klasSeen) { st.klasSeen = true; save(); steps() } });
$('prev').onclick = () => show(cur - 1);
$('next').onclick = () => show(cur + 1);
$('doneBtn').onclick = () => {
  const s = D.students[cur];
  if (st.done[s.name]) delete st.done[s.name]; else st.done[s.name] = true;
  save(); status(s); renderList();
};

function fit(el) { if (!el.offsetParent) return; el.style.height = 'auto'; el.style.height = (el.scrollHeight + 4) + 'px' }
function fitAll() { if (edit) fitDoelen(); if (!D) return; L.forEach(l => fit($('t_' + l))); fit($('klasTxt')) }
let fitTimer = 0;
window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 150) });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll).catch(() => { });

// op een breed scherm staat de onderbouwing open naast de tekst; op een smal scherm klap je ze zelf open
const mqWide = window.matchMedia ? window.matchMedia('(min-width:1100px)') : null;
function wide() { if (mqWide) { $('basisWrap').open = mqWide.matches; fitAll() } }
if (mqWide) { if (mqWide.addEventListener) mqWide.addEventListener('change', wide); else if (mqWide.addListener) mqWide.addListener(wide) }

// tekst gewijzigd na het kopiëren: de leerling is niet meer "klaar"
function changed(s) {
  if (st.parts && st.parts[s.name]) { delete st.parts[s.name]; partsReset() }
  if (!st.done[s.name]) return false;
  delete st.done[s.name]; return true;
}
L.forEach(l => $('t_' + l).addEventListener('input', () => {
  fit($('t_' + l));
  const s = D.students[cur], was = changed(s);
  st.texts[s.name] = { edited: true };
  L.forEach(x => st.texts[s.name][x] = $('t_' + x).value);
  save(); note(s);
  if (was) { status(s); renderList(); say('Je wijzigde de tekst na het kopiëren. Kopieer ze opnieuw.', 'w') }
}));
['study', 'prep', 'expect'].forEach(f => $('s_' + f).addEventListener('change', () => {
  const s = D.students[cur];
  (st.self[s.name] = st.self[s.name] || {})[f] = $('s_' + f).value;
  save();
  if (st.texts[s.name] && st.texts[s.name].edited) { $('selfState').textContent = 'ingevuld'; say('Zelfevaluatie bewaard. Klik "Opnieuw opstellen" om ze in de tekst te verwerken.', 'ok'); return }
  const was = changed(s); if (was) save();
  show(cur);
  say('Zelfevaluatie verwerkt in de tekst.' + (was ? ' Kopieer ze opnieuw.' : ''), 'ok');
}));
$('reset').onclick = () => {
  const s = D.students[cur], had = st.texts[s.name] && st.texts[s.name].edited;
  if (had && !confirm('Je eigen aanpassingen voor deze leerling verdwijnen. Opnieuw opstellen uit de punten?')) return;
  delete st.texts[s.name]; changed(s); save(); show(cur); say('Opnieuw opgesteld uit de punten.', 'ok');
};

// --- kopiëren ---
function block(s) { const t = texts(s); return L.map(l => LABEL[l] + ': ' + t[l]).join('\n') }
function oldCopy(txt) {
  // terugval voor browsers of situaties waarin het klembord niet rechtstreeks mag
  try {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length);
    const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
  } catch (e) { return false }
}
async function copy(txt, ok, kind) {
  const act = document.activeElement;
  let done = false;
  try { await navigator.clipboard.writeText(txt); done = true } catch (e) { done = oldCopy(txt); if (act && act.focus) act.focus() }
  if (done) { say(ok, kind || 'ok'); return true }
  say('Kopiëren lukte niet automatisch. Selecteer de tekst en druk Ctrl+C.', 'w'); return false;
}
function nextTodo() {
  const N = D.students.length;
  for (let k = 1; k <= N; k++) { const j = (cur + k) % N; if (!st.done[D.students[j].name]) return j }
  return -1;
}
let busy = false;
async function copyStudent(goNext) {
  if (!D || busy) return;
  busy = true;
  try {
    const s = D.students[cur];
    if (!(await copy(block(s), 'Gekopieerd: de feedback van ' + s.name + '. Plak ze in Smartschool.', 'clip'))) return;
    st.done[s.name] = true; save();
    if (!goNext) { status(s); renderList(); return }
    const j = nextTodo();
    if (j < 0) { status(s); renderList(); say('Gekopieerd: de feedback van ' + s.name + '. Dat was de laatste: alle leerlingen zijn klaar.', 'clip'); return }
    show(j);
    say('Gekopieerd: de feedback van ' + s.name + '. Plak ze in Smartschool. Hier staat nu ' + D.students[j].name + ' klaar.', 'clip');
    const top = $('lln').getBoundingClientRect().top;
    if (top < 0) window.scrollBy(0, top - 8);
  } finally { busy = false }
}
// één luik apart kopiëren (voor Smartschool met drie aparte vakken); alle drie gekopieerd = leerling klaar
function partsReset() { document.querySelectorAll('.cp1').forEach(b => { b.classList.remove('ok'); b.textContent = 'Kopieer' }) }
document.querySelectorAll('.cp1').forEach(btn => btn.addEventListener('click', async () => {
  if (!D) return;
  const s = D.students[cur], l = btn.dataset.l;
  if (!(await copy($('t_' + l).value, LABEL[l] + ' van ' + s.name + ' gekopieerd.', 'clip'))) return;
  btn.classList.add('ok'); btn.textContent = '✓ Gekopieerd';
  const p = (st.parts = st.parts || {})[s.name] = Object.assign({}, (st.parts || {})[s.name], { [l]: true });
  const n = L.filter(x => p[x]).length;
  if (n === L.length && !st.done[s.name]) { st.done[s.name] = true; status(s); renderList(); say('Alle drie gekopieerd voor ' + s.name + '. Klik op Volgende.', 'clip') }
  else if (n < L.length) say(LABEL[l] + ' van ' + s.name + ' gekopieerd (' + n + ' van 3).', 'clip');
  save();
}));
$('copy').onclick = () => copyStudent(false);
$('copyNext').onclick = () => copyStudent(true);
function tsvCell(x) { return '"' + String(x).replace(/"/g, '""') + '"' }
function table(sep) {
  return [['Leerling', 'Totaal %', ...L.map(l => LABEL[l])].map(tsvCell).join(sep)].concat(D.students.map(s => {
    const t = texts(s); return [s.name, FB.pct(s.total, A.total), ...L.map(l => t[l])].map(tsvCell).join(sep);
  })).join('\n');
}
$('copyAll').onclick = () => copy(table('\t'), 'Alles gekopieerd: klik in Sheets of Excel in een lege cel en plak.');
$('dlCsv').onclick = async () => {
  try { await downloads.save({ filename: 'feedback ' + $('fileName').textContent + '.csv', data: '﻿' + table(';') }); say('Bestand klaargezet.', 'ok') }
  catch (e) { say('Downloaden is niet gelukt.', 'w') }
};

// --- AI: alleen de tekst en de punten, nooit de naam ---
// Namen van leerlingen uit een tekst halen voor hij naar de AI gaat. Hele woorden, zoals getypt in de matrijs,
// met beginhoofdletter of in hoofdletters ("Fie" raakt "geografie" niet, en "An" niet het Engelse woord "an").
function reEsc(x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
const TUSSEN = /^(de|den|der|van|vande|vanden|vander|ver|ter|te|ten|op|in|het|'t|la|le|el|du|des|di|da|d'|en|of)$/i;
function zonderNamen(txt, door) {
  const set = {};
  (D ? D.students : []).forEach(s => {
    const n = String(s.name).normalize('NFC').trim(); if (n.length < 2) return;
    // de naam zoals getypt, en elk deel apart ("Peeters, Jan", "Marie-Anne De Smet"), behalve tussenvoegsels:
    // "De" en "Van" staan ook in gewone zinnen
    const delen = n.split(/[^\p{L}\p{N}'’]+/u).filter(x => x.length >= 2 && !TUSSEN.test(x));
    [n].concat(delen).forEach(x => {
      set[x] = 1; set[x.toUpperCase()] = 1; set[x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()] = 1;
    });
  });
  const alle = Object.keys(set).sort((a, b) => b.length - a.length), tekst = String(txt).normalize('NFC');
  if (!alle.length) return { txt: tekst, hits: 0 };
  let hits = 0;
  const re = new RegExp('(^|[^\\p{L}\\p{N}])(?:' + alle.map(reEsc).join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
  return { txt: tekst.replace(re, (m, voor) => { hits++; return voor + door }), hits: hits };
}
function anon(s) {
  const t = texts(s);
  const rows = Object.keys(A.units).map(k => `- ${A.units[k].name}: ${FB.fmt(s.unit[k].got)}/${FB.fmt(s.unit[k].max)} (${s.unit[k].pct}%, klas ${A.units[k].avg}%)`).join('\n');
  const draft = {}; L.forEach(l => draft[l] = String(t[l]));
  const opdracht = 'Herschrijf deze examenfeedback voor één leerling tot vlot, natuurlijk Nederlands. De lezer is de leerling zelf, in het secundair onderwijs. Regels:\n' +
    '- Eenvoudige, concrete woorden die een leerling meteen snapt. Geen leerplancodes (zoals LPD 3) en geen vakjargon.\n' +
    '- Vlaams-Nederlands ("kan", niet "kunt"). Spreek de leerling aan met "je". Gebruik geen naam.\n- Drie luiken: feedback (resultaat), feed-up (leerplandoel), feed-forward (concrete strategie).\n' +
    '- Elk luik maximaal twee korte zinnen. Liever korter dan het concept.\n- Behoud elk getal, percentage en elke code (bv. LPD 8) exact.\n' +
    '- Voeg geen feiten, oorzaken of lof toe die niet in de gegevens staan. Geen "Goed gedaan!" of "Super".\n' +
    '- Behoud de inhoud van de feed-forward; maak hem alleen duidelijker.\n\n';
  // alleen de gegevens gaan door de namenfilter: de opdracht zelf bevat geen namen
  return opdracht + zonderNamen('Vak: ' + FB.vak().naam + '\n\nPunten per onderdeel:\n' + rows + '\n\nConcept:\n' + JSON.stringify(draft, null, 1), 'de leerling').txt +
    '\n\nAntwoord met alleen JSON: {"feedback":"…","feedup":"…","feedforward":"…"}';
}
function nums(x) { return (x.match(/\d+(?:[.,]\d+)?/g) || []).map(n => n.replace('.', ',')) }
$('aiPrompt').onclick = () => copy(anon(D.students[cur]), 'AI-opdracht gekopieerd (zonder naam). Plak ze in je AI-chat.');
// --- AI: eigen sleutel (Claude of Gemini) of, binnen Claude, de ingebouwde AI ---
const DEF = { anthropic: 'claude-sonnet-5-5', gemini: 'gemini-flash-latest' };
let ai = { key: '', model: '' };
try { ai = JSON.parse(localStorage.getItem('fbh:ai')) || ai } catch (e) { }
function provider(k) { return /^sk-ant-/.test(k) ? 'anthropic' : /^AIza/.test(k) ? 'gemini' : '' }
function aiReady() { return !!(provider(ai.key) || sample) }
function aiUi() {
  const p = provider(ai.key);
  $('aiState').textContent = p ? (p === 'anthropic' ? 'Claude' : 'Gemini') + ' ingesteld' : (sample ? 'AI van Claude actief' : 'niet ingesteld');
  $('aiState').className = 'muted' + (aiReady() ? ' on' : '');
  $('ai').hidden = !aiReady(); $('aiAll').hidden = !aiReady() || !D; $('aiNote').hidden = !aiReady();
  $('aiClear').hidden = !p;
  $('aiKey').placeholder = p ? 'Er is een sleutel bewaard. Plak een nieuwe om te vervangen.' : 'Plak hier je sleutel';
  $('aiModel').value = ai.model || ''; $('aiModel').placeholder = 'Leeg = ' + (DEF[p] || 'standaard');
  $('examNoAi').hidden = aiReady(); $('examPick').disabled = !aiReady();
  if (edit) { doelSummary(); lpNote() }
}
$('aiSave').onclick = () => {
  const k = $('aiKey').value.trim(), e = $('aiErr');
  e.hidden = true;
  if (k && !provider(k)) { $('aiState').textContent = 'onbekende sleutel'; e.textContent = 'Deze sleutel herkent de tool niet. Een sleutel van Claude begint met sk-ant-, een van Gemini met AIza. Kopieer hem opnieuw, zonder spaties ervoor of erna.'; e.hidden = false; return }
  if (!k && !provider(ai.key)) { e.textContent = 'Plak eerst je sleutel in het vak.'; e.hidden = false; $('aiKey').focus(); return }
  if (k) ai.key = k; ai.model = $('aiModel').value.trim();
  try { localStorage.setItem('fbh:ai', JSON.stringify(ai)) } catch (x) { }
  $('aiKey').value = ''; aiUi();
  if (D) say('AI-hulp staat klaar. Je vindt de knop "Maak vlotter met AI" onder de tekst van elke leerling.', 'ok');
};
$('aiClear').onclick = () => { ai = { key: '', model: '' }; try { localStorage.removeItem('fbh:ai') } catch (e) { } $('aiErr').hidden = true; aiUi() };

function parseJson(t) { const m = String(t).match(/\{[\s\S]*\}/); if (!m) throw new Error('geen JSON'); return JSON.parse(m[0]) }
async function ask(prompt, max) {
  const p = provider(ai.key);
  if (p === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': ai.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: ai.model || DEF.anthropic, max_tokens: max || 3000, messages: [{ role: 'user', content: prompt }] })
    });
    const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || r.status);
    // het model kan eerst nadenken: neem alleen de tekstblokken
    if (j.stop_reason === 'max_tokens') throw new Error('antwoord afgebroken');
    return parseJson(j.content.filter(c => c.type === 'text').map(c => c.text || '').join(''));
  }
  if (p === 'gemini') {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(ai.model || DEF.gemini) + ':generateContent', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': ai.key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: Object.assign({ responseMimeType: 'application/json' }, max ? { maxOutputTokens: max } : {}) })
    });
    const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || r.status);
    return parseJson(j.candidates[0].content.parts.map(x => x.text || '').join(''));
  }
  if (sample) return sample.json(prompt, { modelTier: 'quick' });
  throw new Error('geen AI ingesteld');
}

// Eén leerling vlotter maken; cijfers worden gecontroleerd (niets mag verloren gaan)
async function polish(s) {
  const t = texts(s), before = nums(L.map(l => t[l]).join(' ')), mijn = ronde;
  let r;
  // één nieuwe poging bij een onvolledig antwoord (niet bij een limiet)
  try { r = await ask(anon(s)) } catch (e) { if (/rate|429|quota|limit/i.test(String(e && e.message))) throw e; r = await ask(anon(s)) }
  if (ronde !== mijn) return null; // intussen is een andere matrijs of een ander vak gekozen
  if (!r || !L.every(l => typeof r[l] === 'string' && r[l].trim())) throw new Error('onverwacht antwoord');
  const lost = before.filter(n => nums(L.map(l => r[l]).join(' ')).indexOf(n) < 0);
  st.texts[s.name] = { edited: true, ai: true, lost: lost }; L.forEach(l => st.texts[s.name][l] = r[l].trim()); changed(s); save();
  return lost;
}
function aiMsg(lost) { return lost.length ? '⚠ Nakijken: deze cijfers staan er niet meer in: ' + lost.join(', ') + '. "Opnieuw opstellen" zet het concept terug.' : 'Vlotter gemaakt door AI. Lees even na; "Opnieuw opstellen" zet het concept terug.' }
function aiErr(e) {
  const m = String(e && (e.message || e.code) || e);
  return /rate|429|quota/i.test(m) ? 'De AI vraagt even pauze. Probeer zo opnieuw.'
    : /fetch|network|load failed/i.test(m) ? 'Geen verbinding met de AI. Kijk je internetverbinding na en probeer opnieuw.'
      : /401|403|api[ _-]?key|auth|permission|invalid x-api-key/i.test(m) ? 'De AI weigert je sleutel. Kijk bij "AI-hulp" na of hij juist en nog geldig is. "AI-opdracht kopiëren" werkt altijd.'
        : 'AI lukte niet (' + m.slice(0, 120) + '). "AI-opdracht kopiëren" werkt altijd.';
}

$('ai').onclick = async () => {
  const s = D.students[cur], b = $('ai');
  b.disabled = true; b.textContent = 'Bezig…'; say('AI maakt de tekst vlotter…');
  try { const lost = await polish(s); if (lost && D.students[cur] === s) { show(cur); say(aiMsg(lost), lost.length ? 'w' : 'ok') } }
  catch (e) { say(aiErr(e), 'w') }
  finally { b.disabled = false; b.textContent = 'Maak vlotter met AI' }
};
let stopAll = false;
$('aiAll').onclick = async () => {
  const b = $('aiAll'), out = $('aiAllTxt');
  if (b.dataset.run) { stopAll = true; return }
  // leerlingen die je al aanpaste of al kopieerde, blijven zoals ze zijn
  const todo = D.students.filter(s => !(st.texts[s.name] && st.texts[s.name].edited) && !st.done[s.name]);
  if (!todo.length) { out.hidden = false; out.textContent = 'Alle teksten zijn al aangepast, vlotter gemaakt of gekopieerd.'; return }
  b.dataset.run = 1; b.textContent = 'Stoppen'; stopAll = false; out.hidden = false;
  let n = 0, warn = 0, fail = 0;
  const mijn = ronde;
  for (const s of todo) {
    if (stopAll || ronde !== mijn) break;
    out.textContent = 'Bezig: ' + (n + fail + 1) + ' van ' + todo.length + '…';
    try { const lost = await polish(s); if (!lost) break; n++; if (lost.length) warn++ } catch (e) { fail++; out.textContent = aiErr(e); if (fail >= 2) break }
  }
  delete b.dataset.run; b.textContent = 'Alle leerlingen vlotter maken';
  if (ronde !== mijn) { out.hidden = true; return }
  out.textContent = n + ' leerlingen vlotter gemaakt' + (warn ? ', ' + warn + ' om na te kijken (cijfer weggevallen)' : '') + (fail ? ', ' + fail + ' mislukt' : '') + '. Lees ze na voor je kopieert.';
  show(cur);
};

// --- leerplan-koppeling ---
function renderSettings() {
  const codes = Object.keys(FB.LPD), v = FB.vak(), keys = Object.keys(A.units);
  // in de keuzelijst staat bij elke code waar het doel over gaat
  const kort = c => { const t = FB.LPD[c] || FB.LPD_OFF[c] || ''; return c + (t ? ' · ' + (t.length > 60 ? t.slice(0, 58) + '…' : t) : '') };
  const los = keys.filter(k => !A.units[k].lpd).length, state = $('setState');
  state.textContent = los ? los + (los === 1 ? ' onderdeel' : ' onderdelen') + ' zonder leerplandoel' : 'zelden nodig';
  state.className = 'muted' + (los ? ' todo' : '');
  $('setInfo').textContent = 'Vak: ' + v.naam + (v.leerplan ? ' (leerplan ' + v.leerplan + ')' : '') + '. Kies per onderdeel het leerplandoel dat erbij hoort. Teksten die je nog niet zelf wijzigde, worden opnieuw opgesteld.';
  $('mapBody').innerHTML = keys.map((k, i) => {
    const u = A.units[k], extra = u.lpd && codes.indexOf(u.lpd) < 0 ? `<option value="${esc(u.lpd)}" selected>${esc(u.lpd)} · staat niet bij dit vak</option>` : '';
    return `<tr><td>${esc(u.name)}<small>vraag ${esc(FB.list(u.qs.map(j => D.questions[j].nr)))}</small></td><td><select data-u="${i}" aria-label="Leerplandoel voor ${esc(u.name)}"><option value="">geen</option>${extra}${codes.map(c => `<option value="${esc(c)}"${c === u.lpd ? ' selected' : ''}>${esc(kort(c))}</option>`).join('')}</select></td><td>${u.avg}%</td></tr>`;
  }).join('');
}
$('mapBody').addEventListener('change', e => {
  const k = Object.keys(A.units)[+e.target.dataset.u]; if (k == null) return;
  (st.koppel[vakId] = st.koppel[vakId] || {})[k] = e.target.value; save(); recompute(); renderSettings(); renderKlas(); show(cur);
  const sel = $('mapBody').querySelector('select[data-u="' + e.target.dataset.u + '"]'); if (sel) sel.focus({ preventScroll: true });
});
$('vakEditWork').onclick = () => openVak(vakId, 'work');

// --- schermen: start (vak en matrijs), vak (doelen van een vak), werk (per leerling) ---
let vakFrom = 'start', edit = null, lpSrc = null;
function screen(name) {
  $('start').hidden = name !== 'start';
  $('vakScreen').hidden = name !== 'vak';
  $('work').classList.toggle('on', name === 'work');
  document.body.classList.toggle('working', name === 'work');
  placeAi(name);
  window.scrollTo(0, 0);
}
// het vak "AI-hulp" staat waar het nodig is
function placeAi(where) {
  const box = $('aiBox'), to = where === 'vak' ? $('vakAiSlot') : where === 'work' ? $('sideBottom') : $('startAiSlot');
  if (box && to && box.parentNode !== to) to.appendChild(box);
}

$('vakSel').onchange = () => { $('vakOpenErr').hidden = true; setVak($('vakSel').value); steps() };
// een ander vak voor de geladen matrijs: alle teksten horen bij het oude vak en worden opnieuw opgesteld
$('vakSel2').onchange = () => {
  const werk = st && (Object.keys(st.texts).some(n => st.texts[n] && st.texts[n].edited) || Object.keys(st.done).length > 0);
  if (werk && !confirm('Met een ander vak stelt de tool alle teksten opnieuw op. Je aanpassingen en wat al klaar was voor deze matrijs, vervallen. Doorgaan?')) { $('vakSel2').value = vakId; return }
  const v = setVak($('vakSel2').value);
  if (!lastRows) return;
  if (st) { st.texts = {}; st.done = {}; st.parts = {}; delete st.klas; delete st.klasEdited; delete st.klasDone }
  try { herlees(); say('Vak gewijzigd: ' + v.naam + '. De teksten zijn opnieuw opgesteld.', 'ok') }
  catch (e) { say('Met dit vak kan de tool je matrijs niet lezen: ' + (e.message || e), 'w') }
};
$('vakEditBtn').onclick = () => openVak(vakId, 'start');
$('vakNewBtn').onclick = () => openVak(null, 'start');

// --- een vak openen, bewerken, bewaren ---
function openVak(id, from) {
  vakFrom = from || (D ? 'work' : 'start');
  const v = id ? getVak(id) : null;
  edit = v ? JSON.parse(JSON.stringify(v)) : { id: 'vak-' + Date.now().toString(36), naam: '', leerplan: '', doelen: [], delen: {} };
  lpSrc = null;
  $('vakTitle').textContent = v ? v.naam + (v.ingebouwd ? ' (ingebouwd)' : '') : 'Nieuw vak';
  $('vakLead').textContent = v ? 'Kijk de doelen na of pas ze aan. Je wijzigingen gelden voor elke matrijs van dit vak, in deze browser.' : 'Eén keer per vak: kies het leerplan, laat de tool de doelen eruit halen en kijk ze na. Daarna kies je bij elk examen gewoon het vak.';
  $('vakNaam').value = edit.naam || ''; $('vakLp').value = edit.leerplan || '';
  $('vakReset').hidden = !(v && v.ingebouwd && ownVakken()[v.id]);
  $('vakDel').hidden = !v || !!v.ingebouwd;
  lpMsg(''); $('vakErr').hidden = true;
  renderDoelen(); screen('vak'); lpNote(); fitDoelen();
  (v ? $('vakTitle') : $('vakNaam')).focus();
}
function lpMsg(t, kind) { const e = $('lpState'); e.textContent = t; e.className = kind === 'w' ? 'w' : '' }
function lpNote() {
  $('lpAiNote').textContent = aiReady()
    ? 'Met AI-hulp krijg je bij elk doel ook een voorstel voor "Het doel is dat je …" en een aanpak volgens het schrijfkader. Het leerplan gaat daarvoor naar de AI; er staan geen leerlinggegevens in.'
    : 'Zonder AI-hulp vindt de tool alleen doelen met een code zoals "LPD 3", en vul je de rest zelf in. Stel hieronder AI-hulp in en je krijgt bij elk doel een voorstel.';
}
function doelSummary() {
  const L2 = edit.doelen, leeg = L2.filter(d => !String(d.leerling || '').trim()).length, nok = L2.filter(d => d.ok === false).length;
  $('doelN').textContent = !L2.length ? '' : L2.length + (L2.length === 1 ? ' doel' : ' doelen') + (leeg ? ' · ' + leeg + ' nog zonder "Het doel is dat je …"' : '') + (nok ? ' · ' + nok + ' na te kijken' : '');
  $('lpSuggest').hidden = !aiReady() || !L2.some(d => d.officieel && (!d.leerling || !d.strategie));
}
// Eén doel: de code en de controle, de officiële tekst als gewone tekst ("aanpassen" maakt er een invulvak van),
// en de twee velden die in de feedback komen.
function renderDoelen() {
  const L2 = edit.doelen;
  $('doelList').innerHTML = L2.length ? L2.map((d, i) => {
    const naam = esc(d.code || 'doel ' + (i + 1));
    const chip = d.ok === true ? '<span class="chk ok">✓ staat letterlijk in het leerplan</span>' : d.ok === false ? '<span class="chk no">Niet letterlijk in het leerplan: kijk na</span>' : '';
    const off = d.officieel && !d._open
      ? `<p class="doff">${esc(d.officieel)} <button type="button" class="link" data-open="${i}" aria-label="Officiële tekst van ${naam} aanpassen">aanpassen</button></p>`
      : `<label>Officiële tekst uit het leerplan <small>voor jou, komt niet in de feedback</small><textarea data-f="officieel" rows="2">${esc(d.officieel)}</textarea></label>`;
    return `<div class="doel" data-i="${i}">
  <div class="dhead"><input class="dcode" type="text" data-f="code" value="${esc(d.code)}" aria-label="Code van doel ${i + 1}" placeholder="Code, bv. LPD 3">${chip}<button type="button" class="link ddel" data-del="${i}" aria-label="${naam} verwijderen">Verwijderen</button></div>
  ${off}
  <div class="dflds">
    <label>Het doel is dat je …<textarea data-f="leerling" rows="2" placeholder="bv. een kaart kan lezen">${esc(d.leerling)}</textarea></label>
    <label>Aanpak voor de leerling<textarea data-f="strategie" rows="2" placeholder="mag leeg blijven">${esc(d.strategie || '')}</textarea></label>
  </div>
</div>`;
  }).join('') : '<p class="muted">Nog geen doelen. Kies het leerplan hierboven, of voeg zelf een doel toe.</p>';
  doelSummary(); fitDoelen();
}
// de invulvakken groeien mee met hun tekst
function fitDoelen() { Array.prototype.forEach.call($('doelList').querySelectorAll('textarea'), fit) }
$('doelList').addEventListener('input', e => {
  const f = e.target.dataset.f, card = e.target.closest('.doel'); if (!f || !card) return;
  edit.doelen[+card.dataset.i][f] = e.target.value; doelSummary();
  if (e.target.tagName === 'TEXTAREA') fit(e.target);
});
$('doelList').addEventListener('change', e => {
  const card = e.target.closest('.doel'); if (!card || e.target.dataset.f !== 'officieel' || !lpSrc) return;
  const d = edit.doelen[+card.dataset.i]; d.ok = FB.inSource(d.officieel, lpSrc); renderDoelen();
});
$('doelList').addEventListener('click', e => {
  const del = e.target.closest('[data-del]'), open = e.target.closest('[data-open]');
  if (del) { edit.doelen.splice(+del.dataset.del, 1); renderDoelen() }
  else if (open) {
    edit.doelen[+open.dataset.open]._open = true; renderDoelen();
    const t = $('doelList').querySelector('.doel[data-i="' + open.dataset.open + '"] [data-f="officieel"]'); if (t) t.focus();
  }
});
$('doelAdd').onclick = () => { edit.doelen.push({ code: '', officieel: '', leerling: '', strategie: '' }); renderDoelen(); const c = $('doelList').querySelectorAll('.dcode'); c[c.length - 1].focus() };

function vakErr(m) { const e = $('vakErr'); e.innerHTML = '<b>' + esc(m) + '</b>'; e.hidden = false; if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }) }
function readEdit() {
  edit.naam = $('vakNaam').value.trim(); edit.leerplan = $('vakLp').value.trim();
  edit.doelen = edit.doelen.filter(d => d.code.trim() || d.officieel.trim() || d.leerling.trim() || (d.strategie || '').trim());
  if (!edit.naam) { vakErr('Geef het vak een naam.'); $('vakNaam').focus(); return null }
  if (edit.doelen.some(d => !d.code.trim())) { vakErr('Elk doel heeft een code nodig, dezelfde als in de kolom Leerplandoel van je matrijs.'); renderDoelen(); return null }
  const seen = {};
  for (const d of edit.doelen) { const k = FB.codeKey(d.code); if (seen[k]) { vakErr('De code ' + d.code.trim() + ' staat er twee keer in.'); return null } seen[k] = 1 }
  try { return FB.cleanVak(edit) } catch (e) { vakErr(e.message); return null }
}
$('vakSave').onclick = () => {
  $('vakErr').hidden = true;
  const v = readEdit(); if (!v) return;
  if (!storeVak(v)) { vakErr('Bewaren lukte niet: de opslag van je browser is vol of geblokkeerd.'); return }
  setVak(v.id); closeVak('Vak "' + v.naam + '" bewaard.');
};
function closeVak(msg) {
  edit = null;
  if (vakFrom === 'work' && lastRows) {
    try { herlees(); if (msg) say(msg + ' Teksten die je nog niet zelf aanpaste, zijn opnieuw opgesteld.', 'ok'); return }
    catch (e) { }
  }
  screen('start'); steps();
  $('vakOpenErr').hidden = true;
  if (msg) $('vakInfo').textContent = msg + ' ' + vakInfoTxt(FB.vak());
}
$('vakBack').onclick = () => closeVak('');
$('vakDel').onclick = () => {
  if (!edit || !confirm('Vak "' + (edit.naam || 'zonder naam') + '" verwijderen uit deze browser?')) return;
  dropVak(edit.id); setVak(FB.ENGELS.id); closeVak('Vak verwijderd.');
};
$('vakReset').onclick = () => {
  if (!confirm('Je eigen aanpassingen aan dit vak verdwijnen. Terug naar de standaard?')) return;
  dropVak(FB.ENGELS.id); setVak(FB.ENGELS.id); openVak(FB.ENGELS.id, vakFrom);
};

// een vak delen met een collega: als bestand (geen leerlinggegevens)
function fileSafe(n) { return String(n).replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim() || 'vak' }
$('vakShare').onclick = async () => {
  $('vakErr').hidden = true;
  const v = readEdit(); if (!v) return;
  const name = 'Vak ' + fileSafe(v.naam) + '.json', data = JSON.stringify(v, null, 1);
  try {
    if (downloads) await downloads.save({ filename: name, data: data });
    else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500);
    }
    lpMsg('Het bestand "' + name + '" staat bij je downloads. Stuur het naar je collega: die kiest op het startscherm "open het vak van een collega". Het is ook je reservekopie: vakken staan alleen in deze browser.');
  } catch (e) { vakErr('Downloaden lukte niet.') }
};
$('vakOpenBtn').onclick = () => $('vakFile').click();
$('vakFile').addEventListener('change', async () => {
  const f = $('vakFile').files[0]; $('vakFile').value = ''; if (!f) return;
  const err = $('vakOpenErr'); err.hidden = true;
  try {
    const v = FB.cleanVak(JSON.parse(await f.text()));
    if (v.id === FB.ENGELS.id) v.regels = 'engels';
    const own = ownVakken(), had = Object.prototype.hasOwnProperty.call(own, v.id), eigen = had ? own[v.id] : v.id === FB.ENGELS.id ? FB.ENGELS : null;
    if (eigen && !confirm('Je hebt het vak "' + eigen.naam + '" al. De versie uit het bestand vervangt de jouwe, met je eigen aanpassingen. Doorgaan?')) return;
    if (!storeVak(v)) throw new Error('Bewaren lukte niet: de opslag van je browser is vol of geblokkeerd.');
    setVak(v.id); steps(); $('vakMore').open = false;
    $('vakInfo').textContent = 'Vak "' + v.naam + '" ' + (had ? 'bijgewerkt' : 'toegevoegd') + '. ' + vakInfoTxt(v);
  } catch (e) {
    err.innerHTML = '<b>Dit bestand kan de tool niet openen.</b>' + esc(/JSON|Unexpected|token/i.test(String(e.message)) ? 'Kies het bestand dat je collega deelde via "Delen als bestand" (het eindigt op .json).' : e.message);
    err.hidden = false;
  }
});

// --- bestanden lezen: pdf (met pdf.js, pas geladen als het nodig is) en Word (.docx) ---
function isPdf(u) { return u[0] === 0x25 && u[1] === 0x50 && u[2] === 0x44 && u[3] === 0x46 }
function isZip(u) { return u[0] === 0x50 && u[1] === 0x4b }
async function fileText(f, prog) {
  const u = new Uint8Array(await f.arrayBuffer());
  if (isPdf(u)) return pdfText(u, prog);
  if (isZip(u)) return docxText(u);
  throw new Error('Dit bestand kan de tool niet lezen. Kies een pdf of een Word-bestand (.docx). Een oud .doc-bestand sla je eerst op als .docx of pdf.');
}
function docxText(u) {
  if (typeof XLSX === 'undefined' || !XLSX.CFB) throw new Error('De lezer voor Word-bestanden is nog niet geladen. Probeer zo opnieuw.');
  const z = XLSX.CFB.read(u, { type: 'array' }), f = XLSX.CFB.find(z, '/word/document.xml');
  if (!f || !f.content) throw new Error('Dit Word-bestand kan de tool niet lezen. Bewaar het als .docx of als pdf en probeer opnieuw.');
  const xml = new TextDecoder('utf-8').decode(f.content instanceof Uint8Array ? f.content : new Uint8Array(f.content));
  return xml.replace(/<w:tab\/>/g, '\t').replace(/<w:br[^>]*\/>/g, '\n').replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
}
let pdfP = null;
function pdfLib() {
  if (!pdfP) pdfP = import(new URL('pdf.min.mjs', location.href).href).then(m => {
    m.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', location.href).href; return m;
  }).catch(() => { pdfP = null; throw new Error('De pdf-lezer kon niet laden. Kijk je internetverbinding na en probeer opnieuw.') });
  return pdfP;
}
async function pdfText(u, prog) {
  const lib = await pdfLib(), doc = await lib.getDocument({ data: u }).promise;
  let out = '';
  for (let p = 1; p <= doc.numPages; p++) {
    if (prog) prog(p, doc.numPages);
    const tc = await (await doc.getPage(p)).getTextContent();
    out += tc.items.map(it => (it.str || '') + (it.hasEOL ? '\n' : ' ')).join('') + '\n';
  }
  return out;
}

// --- leerplan: doelen eruit halen, met AI (voorstel in leerlingentaal) of zonder (alleen codes en tekst) ---
const SCHRIJFKADER = 'de leerstof actief verwerken met flashcards, een mindmap of Cornell-notities; oefeningen opnieuw maken en jezelf verbeteren met de sleutel; elke vraag grondig lezen en de kernwoorden onderstrepen; jezelf toetsen zonder cursus';
const LP_MAX = 350000; // tekens van het leerplan die naar de AI gaan
const LEERLING_REGEL = 'de kern van het doel voor een leerling, als stuk zin dat past na "Het doel is dat je …" en eindigt op een werkwoord. Hooguit 12 woorden, eenvoudige woorden, Vlaams-Nederlands, zonder code en zonder opsomming. Voorbeelden: "de hoofdgedachte van een tekst kan vinden", "een grafiek kan aflezen en uitleggen".';
const STRATEGIE_REGEL = 'één concrete aanpak waarmee een leerling dit doel beter haalt, plus een korte zelfcontrole. Hooguit twee korte zinnen, in de jij-vorm, zonder het vak of de code te noemen. Gebruik waar het past de aanpakken uit het schrijfkader van de school: ' + SCHRIJFKADER + '.';
function leerplanPrompt(txt) {
  return 'Hieronder staat de tekst van een leerplan voor het secundair onderwijs in Vlaanderen. Haal er alle leerplandoelen uit, in de volgorde van het leerplan.\n' +
    'Geef per doel:\n' +
    '- "code": de code zoals in het leerplan, bv. "LPD 3" of "LPD 4 +". Heeft het leerplan geen codes, nummer dan zelf: "1", "2", …\n' +
    '- "officieel": de doeltekst letterlijk overgenomen uit het leerplan: alleen de zin van het doel zelf, zonder toelichting, wenken of afbakening. Verander geen woord.\n' +
    '- "leerling": ' + LEERLING_REGEL + '\n' +
    '- "strategie": ' + STRATEGIE_REGEL + '\n' +
    'Neem alleen doelen op die echt in de tekst staan, elk doel één keer. Verzin niets.\n' +
    'Antwoord met alleen JSON: {"leerplan":"code en titel van het leerplan","doelen":[{"code":"…","officieel":"…","leerling":"…","strategie":"…"}]}\n\nLeerplan:\n' + txt.slice(0, LP_MAX);
}
function suggestPrompt(list) {
  return 'Hieronder staan leerplandoelen uit het secundair onderwijs in Vlaanderen. Geef voor elk doel:\n' +
    '- "leerling": ' + LEERLING_REGEL + '\n' +
    '- "strategie": ' + STRATEGIE_REGEL + '\n' +
    'Antwoord met alleen JSON: {"doelen":[{"code":"…","leerling":"…","strategie":"…"}]}\n\nDoelen:\n' + JSON.stringify(list.map(d => ({ code: d.code, officieel: d.officieel })));
}
$('lpPick').onclick = () => $('lpFile').click();
$('lpFile').addEventListener('change', () => { const f = $('lpFile').files[0]; $('lpFile').value = ''; if (f) readLeerplan(f) });
async function readLeerplan(f) {
  const mijn = edit; // wie intussen terugkeert of een ander vak opent, krijgt dit antwoord niet meer
  $('lpPick').disabled = true; $('vakErr').hidden = true;
  try {
    lpMsg('Het leerplan wordt gelezen…');
    const txt = await fileText(f, (p, n) => lpMsg('Het leerplan wordt gelezen: pagina ' + p + ' van ' + n + '…'));
    if (edit !== mijn) return;
    if (txt.replace(/\s/g, '').length < 200) throw new Error('In dit bestand staat bijna geen tekst. Is het een scan? Kies dan een versie waarin je de tekst kan selecteren.');
    lpSrc = FB.squash(txt);
    let doelen = null, viaAi = false, aiFout = '';
    if (aiReady()) {
      lpMsg('De AI zoekt de doelen en stelt leerlingentaal en een aanpak voor. Dat kan een minuut of twee duren…');
      try {
        const r = await ask(leerplanPrompt(txt), 24000);
        if (edit !== mijn) return;
        if (!r || !Array.isArray(r.doelen)) throw new Error('onverwacht antwoord');
        doelen = r.doelen.filter(d => d && d.code).map(d => ({ code: String(d.code).trim(), officieel: String(d.officieel || '').trim(), leerling: String(d.leerling || '').trim().replace(/^het doel is dat je\s+/i, '').replace(/[.\s]+$/, ''), strategie: String(d.strategie || '').trim() }));
        if (!doelen.length) doelen = null; else viaAi = true;
        if (viaAi && !$('vakLp').value.trim() && r.leerplan) $('vakLp').value = String(r.leerplan).slice(0, 200);
      } catch (e) { aiFout = aiErr(e) }
    }
    // wat de tool zelf vindt (codes als "LPD 3"), vult aan wat de AI miste
    const rx = FB.doelenUitTekst(txt);
    if (!doelen) doelen = rx;
    else { const have = {}; doelen.forEach(d => have[FB.codeKey(d.code)] = 1); rx.forEach(d => { if (!have[FB.codeKey(d.code)]) doelen.push(d) }) }
    if (!$('vakLp').value.trim()) $('vakLp').value = f.name.replace(/\.(pdf|docx)$/i, '');
    if (!doelen.length) { lpMsg((aiFout ? aiFout + ' ' : '') + 'De tool vond geen doelen met een code zoals "LPD 3". Voeg ze zelf toe' + (aiReady() ? '.' : ', of stel eerst AI-hulp in en kies het leerplan opnieuw.'), 'w'); return }
    const old = {}; edit.doelen.forEach(d => old[FB.codeKey(d.code)] = d);
    edit.doelen = doelen.map(d => { const o = old[FB.codeKey(d.code)] || {}; return { code: d.code, officieel: d.officieel, leerling: d.leerling || o.leerling || '', strategie: d.strategie || o.strategie || '', ok: FB.inSource(d.officieel, lpSrc) } });
    renderDoelen();
    const nok = edit.doelen.filter(d => !d.ok).length, leeg = edit.doelen.filter(d => !d.leerling).length;
    lpMsg((aiFout ? aiFout + ' Zonder AI: ' : '') + edit.doelen.length + ' doelen gevonden' + (viaAi ? ', met een voorstel in leerlingentaal en een aanpak' : '') + '. ' +
      (nok ? nok + (nok === 1 ? ' doeltekst staat' : ' doelteksten staan') + ' niet letterlijk in het leerplan: kijk die na. ' : 'Elke doeltekst staat letterlijk in het leerplan. ') +
      (leeg ? 'Vul bij ' + leeg + (leeg === 1 ? ' doel' : ' doelen') + ' zelf "Het doel is dat je …" in' + (aiReady() ? ', of klik "Lege velden laten voorstellen met AI"' : '') + '. ' : '') +
      (viaAi && txt.length > LP_MAX ? 'Het leerplan is erg lang: alleen het eerste deel ging naar de AI. Kijk na of de laatste doelen er zijn. ' : '') + 'Lees alles na voor je bewaart.', nok || aiFout ? 'w' : '');
  } catch (e) { if (edit === mijn) lpMsg(e.message || String(e), 'w') }
  finally { $('lpPick').disabled = false }
}
$('lpSuggest').onclick = async () => {
  const todo = edit.doelen.filter(d => d.officieel && (!d.leerling || !d.strategie)), b = $('lpSuggest');
  if (!todo.length) return;
  const mijn = edit;
  b.disabled = true; lpMsg('De AI stelt een omschrijving voor de leerling en een aanpak voor…');
  try {
    const r = await ask(suggestPrompt(todo), 12000);
    if (edit !== mijn) return;
    if (!r || !Array.isArray(r.doelen)) throw new Error('onverwacht antwoord');
    const by = {}; r.doelen.forEach(x => { if (x && x.code) by[FB.codeKey(x.code)] = x });
    let n = 0;
    todo.forEach(d => { const x = by[FB.codeKey(d.code)]; if (!x) return; if (!d.leerling && x.leerling) { d.leerling = String(x.leerling).trim().replace(/^het doel is dat je\s+/i, '').replace(/[.\s]+$/, ''); n++ } if (!d.strategie && x.strategie) d.strategie = String(x.strategie).trim() });
    renderDoelen(); lpMsg('Voorstel ingevuld bij ' + n + (n === 1 ? ' doel' : ' doelen') + '. Lees na voor je bewaart.');
  } catch (e) { if (edit === mijn) lpMsg(aiErr(e), 'w') }
  finally { b.disabled = false }
};

// --- examen bij de matrijs: wat elke vraag vroeg, en de punten naast die van de matrijs ---
function examMsg(t, kind) { const e = $('examMsg'); e.textContent = t; e.className = kind === 'w' ? 'w' : '' }
function examPrompt(txt) {
  // ook de kolommen uit de matrijs gaan door de namenfilter (een onderwerp als "groepswerk met Lotte")
  const rows = zonderNamen(D.questions.map(q => '- vraag ' + q.nr + ': ' + [q.type, q.topic].filter(Boolean).join(', ') + (q.level ? ' (' + q.level + ')' : '') + ', /' + FB.fmt(q.max)).join('\n'), '[leerling]').txt;
  return 'Hieronder staat een examen uit het secundair onderwijs (leeg, of met verbetersleutel) en de lijst van vragen uit de toetsmatrijs van de leerkracht. ' +
    'De matrijs nummert de vragen soms anders dan het examen: koppel ze op inhoud, volgorde en punten.\n' +
    'Geef voor elke vraag uit de matrijs:\n' +
    '- "nr": het nummer uit de matrijs, precies zoals hieronder.\n' +
    '- "wat": wat de leerling moest doen, in eenvoudig Vlaams-Nederlands, als stuk zin dat past na "Bij vraag 9 moest je …", bv. "de hoofdgedachte van de tekst in één zin uitleggen". Hooguit 15 woorden. Noem geen namen.\n' +
    '- "punten": de maximumpunten die het examen bij die vraag vermeldt, als getal, of null als het examen ze niet vermeldt.\n' +
    '- "antwoord": het verwachte antwoord als het examen een verbetersleutel bevat, hooguit 20 woorden; anders null.\n' +
    '- "gevonden": true als je de vraag in het examen vond, anders false (en dan "wat": "").\n' +
    'Verzin niets.\nAntwoord met alleen JSON: {"vragen":[{"nr":"1","wat":"…","punten":7,"antwoord":null,"gevonden":true}]}\n\n' +
    'Vragen uit de matrijs:\n' + rows + '\n\nExamen:\n' + txt.slice(0, 150000);
}
function renderExam() {
  const ex = st && st.exam, has = !!(ex && ex.map && Object.keys(ex.map).length);
  $('examState').textContent = has ? '✓ ' + ex.naam : 'optioneel';
  $('examOff').hidden = !has; $('examPick').textContent = has ? 'Ander examen kiezen' : 'Examen kiezen';
  $('examNoAi').hidden = aiReady(); $('examPick').disabled = !aiReady();
  if (!has) { $('examList').innerHTML = ''; return }
  $('examList').innerHTML = '<p class="muted">Wat moest de leerling doen? Elke regel past na "Bij vraag … moest je". Pas aan waar nodig.</p>' +
    D.questions.map((q, i) => {
      const e = ex.map[q.nr] || {}, p = e.punten, diff = p != null && Math.abs(p - q.max) > 0.01;
      return `<div class="exq"><label for="exq${i}">Vraag ${esc(q.nr)}<small class="${diff ? 'diff' : ''}">${p != null ? 'examen /' + FB.fmt(p) + ' · ' : ''}matrijs /${FB.fmt(q.max)}</small></label><input type="text" id="exq${i}" data-nr="${esc(q.nr)}" value="${esc(e.wat || '')}" placeholder="${e.gevonden === false || !e.wat ? 'niet gevonden in het examen' : ''}"></div>`;
    }).join('');
}
function examChanged() { FB.useExam(st.exam && st.exam.map); recompute(); renderExam(); renderKlas(); show(cur) }
$('examList').addEventListener('change', e => {
  const nr = e.target.dataset.nr; if (nr == null || !st.exam) return;
  const m = st.exam.map, w = e.target.value.trim();
  m[nr] = Object.assign({}, m[nr], { wat: w, gevonden: !!w || (m[nr] && m[nr].punten != null) });
  save(); FB.useExam(m); recompute(); show(cur);
});
$('examPick').onclick = () => $('examFile').click();
$('examOff').onclick = () => { delete st.exam; save(); examChanged(); examMsg('Examen losgekoppeld. De feed-up gebruikt het examen niet meer.') };
$('examFile').addEventListener('change', () => { const f = $('examFile').files[0]; $('examFile').value = ''; if (f) examLoad(f) });
async function examLoad(f) {
  if (!aiReady()) { examMsg('Hiervoor is AI-hulp nodig: stel eerst een sleutel in bij "AI-hulp".', 'w'); return }
  const b = $('examPick'), mijn = ronde; b.disabled = true;
  try {
    examMsg('Het examen wordt gelezen…');
    let txt = await fileText(f, (p, n) => examMsg('Het examen wordt gelezen: pagina ' + p + ' van ' + n + '…'));
    if (txt.replace(/\s/g, '').length < 100) throw new Error('In dit bestand staat bijna geen tekst. Is het een scan? Kies dan een versie waarin je de tekst kan selecteren.');
    if (ronde !== mijn) return;
    // namen van leerlingen gaan nooit naar de AI, ook niet als ze toch in het examen staan
    const schoon = zonderNamen(txt, '[leerling]'), hits = schoon.hits; txt = schoon.txt;
    examMsg('De AI koppelt het examen aan je matrijs. Even geduld…');
    let r;
    try { r = await ask(examPrompt(txt), 8000) } catch (e) { if (/rate|429|quota|limit/i.test(String(e && e.message))) throw e; r = await ask(examPrompt(txt), 8000) }
    if (ronde !== mijn) return; // intussen is een andere matrijs of een ander vak gekozen
    if (!r || !Array.isArray(r.vragen)) throw new Error('onverwacht antwoord');
    const map = {}, nrs = {}; D.questions.forEach(q => nrs[q.nr] = 1);
    r.vragen.forEach(v => {
      const nr = String(v && v.nr != null ? v.nr : '').trim(); if (!nrs[nr]) return;
      const p = v.punten == null || v.punten === '' ? null : parseFloat(String(v.punten).replace(',', '.'));
      const wat = String(v.wat || '').trim().replace(/^(je|jij)\s+/i, '').replace(/[.\s]+$/, '').slice(0, 200);
      map[nr] = { wat: wat, punten: isNaN(p) ? null : p, antwoord: v.antwoord ? String(v.antwoord).slice(0, 300) : '', gevonden: v.gevonden !== false && !!wat };
    });
    st.exam = { naam: f.name, map: map }; save(); examChanged();
    const N = D.questions.length, n = D.questions.filter(q => map[q.nr] && map[q.nr].gevonden).length;
    const diff = D.questions.filter(q => map[q.nr] && map[q.nr].punten != null && Math.abs(map[q.nr].punten - q.max) > 0.01).length;
    examMsg(n + ' van ' + N + ' vragen teruggevonden in het examen' + (diff ? '; bij ' + diff + ' verschillen de punten met je matrijs (zie Controle)' : '') + '. ' +
      (hits ? 'Er stond ' + (hits === 1 ? 'een leerlingnaam' : hits + ' keer een leerlingnaam') + ' in: die is eruit gehaald voor het naar de AI ging. Is dit wel het lege examen? ' : '') +
      'Kijk de omschrijvingen hieronder na: ze komen in de feed-up.', diff || hits || n < N ? 'w' : '');
  } catch (e) { if (ronde === mijn) examMsg(/^(In dit|Dit bestand|Dit Word|De pdf|De lezer)/.test(String(e.message)) ? e.message : aiErr(e), 'w') }
  finally { b.disabled = !aiReady() }
}

setVak(vakId); placeAi('start'); aiUi(); steps();

// sneltoetsen: Alt+pijl voor vorige/volgende, Ctrl+Enter (of Cmd+Enter) voor kopiëren en volgende
document.addEventListener('keydown', e => {
  if (!D) return;
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === 'Enter') {
    const lln = $('lln'), a = document.activeElement;
    // alleen vanuit de kaart van de leerling (of zonder focus), niet vanuit het klasvak of de instellingen
    if (a && a !== document.body && !lln.contains(a) && !$('list').contains(a)) return;
    e.preventDefault(); copyStudent(true); return;
  }
  if (!e.altKey) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1) }
  if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1) }
});

// mogelijkheden van het platform (verschijnen pas als ze beschikbaar zijn)
// binnen Claude werkt een eigen sleutel niet (geen verbinding naar buiten): daar de ingebouwde AI
if (window.claude && claude.use) $('aiBox').hidden = true;
if (window.claude && claude.use) {
  claude.use('sample').then(x => { if (x) { sample = x; aiUi() } }).catch(() => { });
  claude.use('downloads').then(x => { if (x) { downloads = x; $('dlCsv').hidden = false } }).catch(() => { });
}
}
