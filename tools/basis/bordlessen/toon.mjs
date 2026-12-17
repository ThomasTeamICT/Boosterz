// ── De bordkijker: elke bordstand van een bordles als beeld, met automatische controle ──
//
// Gebruik:
//   node tools/basis/bordlessen/toon.mjs <les> <uitmap> [--streng]
//
//   <les>     een pad naar een lesbestand (json), of de id van een les in public/basis/bordlessen/
//   <uitmap>  hier komen de beelden (NN-<fase>-<stap>.png), overzicht-N.png en rapport.txt
//   --streng  ook een waarschuwing geeft exitcode 1 (een fout doet dat altijd)
//
// Geen server en geen build nodig: de kijker tekent met Playwright en Chromium een inline svg van 600 op 500.
// Wat op welk moment zichtbaar is, volgt de speler (src/widgets/bordles.tsx):
//   - binnen een fase blijven de elementen van alle vorige stappen staan; de stappen voor de huidige staan gedimd
//     (als de huidige stap zelf tekent);
//   - een element met `vervangt` (één id of een lijst) laat die elementen verdwijnen;
//   - een tekst met `verborgenTot` toont de plaatshouder (standaard "?", onderstreept, in de eerste krijtkleur)
//     tot de invulstap met dat id is opgelost: dus eerst een beeld "voor", dan een beeld "na";
//   - de instapvraag is een fase op zich met één stap.
// Zie LEESMIJ.md voor de betekenis van de meldingen en wat de kijker niet nadoet.

import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

// ── Vaste maten en drempels (zie LEESMIJ.md voor de keuzes) ─────────────────
const BORD_B = 600, BORD_H = 500;
/**
 * Veilige zone: wat daarbuiten staat, raakt de rand van het bord. Gemeten op de inkt (zie KRIMP_INKT), met 10 eenheden
 * speling rondom: de goedgekeurde lessen zetten kopjes op y 24 en een plusteken op x 14, en dat is geen probleem.
 */
const VEILIG = { x1: 10, x2: 590, y1: 10, y2: 490 };
/** Een krijtglyph is lager dan de regelhoogte van getBBox(): boven en onder zoveel van de hoogte weg. */
const KRIMP_VERTICAAL = 0.15;
/** Voor de veilige zone telt alleen de inkt: een cijfer vult ongeveer het middelste halve van de regelhoogte. */
const KRIMP_INKT = 0.25;
/** Twee teksten overlappen als het gemeenschappelijke deel meer dan dit deel van de kleinste rechthoek is. */
const OVERLAP_TEKST = 0.15;
/** Een tekst over een prent: zoveel van de tekstrechthoek ligt binnen de prent. */
const OVERLAP_PRENT = 0.15;
const OVERZICHT_BREEDTE = 420;

// De krijtkleuren uit src/styles/bordles.css (.bl-les).
const KLEUR = {
  wit: '#f4f1e8', geel: '#f6d365', blauw: '#8ecdf0', roze: '#f4a6c0', groen: '#9be7a5', oranje: '#ffb59e',
};
const krijt = (k) => KLEUR[k ?? 'wit'] ?? KLEUR.wit;

// ── Argumenten ──────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const streng = args.includes('--streng');
const pos = args.filter((a) => !a.startsWith('--'));
if (pos.length !== 2) {
  console.error('Gebruik: node tools/basis/bordlessen/toon.mjs <les> <uitmap> [--streng]');
  process.exit(2);
}
function zoekLes(arg) {
  if (fs.existsSync(arg) && fs.statSync(arg).isFile()) return path.resolve(arg);
  const id = path.join(REPO, 'public/basis/bordlessen', `${arg.replace(/\.json$/, '')}.json`);
  if (fs.existsSync(id)) return id;
  console.error(`Les niet gevonden: "${arg}" (geen bestand, en ook geen id in public/basis/bordlessen/).`);
  process.exit(2);
}
const lesPad = zoekLes(pos[0]);
const uitMap = path.resolve(pos[1]);
const les = JSON.parse(fs.readFileSync(lesPad, 'utf8'));
const cfg = les.config;
if (!cfg || !Array.isArray(cfg.fases)) {
  console.error('Dit bestand is geen bordles: config.fases ontbreekt.');
  process.exit(2);
}
fs.mkdirSync(uitMap, { recursive: true });

// ── Hulpjes ─────────────────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n) => String(Math.round(n * 10) / 10);
const pt = (q) => `${f1(q[0])} ${f1(q[1])}`;
const lijstVan = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const tekstVan = (el) => el.delen.map((d) => d.tekst).join('');
const kort = (s, n = 28) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Zelfde pad als padVoor() in src/lib/bordles/vormen.ts. */
function padVoor(el) {
  switch (el.soort) {
    case 'lijn': return `M${pt(el.van)} L${pt(el.naar)}`;
    case 'veelhoek': {
      const [eerste, ...rest] = el.punten;
      return `M${pt(eerste)}${rest.map((q) => ` L${pt(q)}`).join('')}${el.gesloten === false ? '' : ' Z'}`;
    }
    case 'cirkel': {
      const [cx, cy] = el.midden, r = el.straal;
      return `M${f1(cx)} ${f1(cy - r)} A${f1(r)} ${f1(r)} 0 1 1 ${f1(cx)} ${f1(cy + r)} A${f1(r)} ${f1(r)} 0 1 1 ${f1(cx)} ${f1(cy - r)}`;
    }
    case 'pijl': {
      const PIJLPUNT = 14;
      const [x1, y1] = el.van, [x2, y2] = el.naar;
      const hoek = Math.atan2(y2 - y1, x2 - x1);
      const a = hoek + Math.PI - 0.45, b = hoek + Math.PI + 0.45;
      const pa = [x2 + PIJLPUNT * Math.cos(a), y2 + PIJLPUNT * Math.sin(a)];
      const pb = [x2 + PIJLPUNT * Math.cos(b), y2 + PIJLPUNT * Math.sin(b)];
      return `M${pt(el.van)} L${pt(el.naar)} M${pt(pa)} L${pt(el.naar)} L${pt(pb)}`;
    }
    default: return '';
  }
}

/** Zelfde als kaderRegels() in src/lib/bordles/vormen.ts: de tekst in het kader van een ontbrekende prent. */
function kaderRegels(tekst, breedte) {
  const woorden = tekst.trim().split(/\s+/).filter(Boolean);
  const ruimte = Math.max(20, breedte - 16);
  const start = Math.round(Math.max(18, Math.min(28, breedte / 6)));
  let laatste = { regels: woorden.length ? [woorden.join(' ')] : [], grootte: start };
  for (let grootte = start; grootte >= 12; grootte -= 2) {
    const perRegel = Math.max(1, Math.floor(ruimte / (grootte * 0.44)));
    const regels = [];
    for (const woord of woorden) {
      const vorige = regels[regels.length - 1];
      if (vorige !== undefined && vorige.length + 1 + woord.length <= perRegel) regels[regels.length - 1] = `${vorige} ${woord}`;
      else regels.push(woord);
    }
    laatste = { regels, grootte };
    if (regels.every((r) => r.length <= perRegel) && regels.length * grootte * 1.15 <= ruimte) break;
  }
  return laatste;
}

// Beelden van prenten: bestaat public/<beeldMap><beeld>.webp, dan ingebed als data-url, anders null (kader met alt-tekst).
const beeldCache = new Map();
function beeldData(beeld) {
  if (beeldCache.has(beeld)) return beeldCache.get(beeld);
  let url = null;
  const p = path.join(REPO, 'public', cfg.beeldMap ?? '', `${beeld}.webp`);
  if (cfg.beeldMap !== undefined && fs.existsSync(p)) url = `data:image/webp;base64,${fs.readFileSync(p).toString('base64')}`;
  beeldCache.set(beeld, url);
  return url;
}

// ── De les als rij stappen, elk met zijn bordstanden ────────────────────────
// Instapvraag = fase "instap" met één stap (de speler doet dat ook zo).
const fases = [];
if (cfg.instapvraag) fases.push({ id: 'instap', soort: 'kijk', titel: 'Instap', stappen: [cfg.instapvraag] });
fases.push(...cfg.fases);

const stappen = []; // { nr, fase, idx, stap, vooraf: Set met ids van stappen die al gedaan zijn }
{
  const gedaan = new Set();
  let nr = 0;
  for (const fase of fases) {
    fase.stappen.forEach((stap, idx) => {
      nr++;
      stappen.push({ nr, fase, idx, stap, vooraf: new Set(gedaan) });
      gedaan.add(stap.id);
    });
  }
}
const nrBreedte = Math.max(2, String(stappen.length).length);

/**
 * Wat staat er op het bord bij deze stap? Alle stappen van de fase tot en met de huidige; wat vervangen is,
 * ontbreekt. `opgelost`: is de invulstap van de huidige stap al opgelost (het beeld "na")?
 */
function bordStand(s, opgelost) {
  const zichtbaar = s.fase.stappen.slice(0, s.idx + 1);
  const vervangen = new Set();
  zichtbaar.forEach((z) => z.teken.forEach((e) => lijstVan(e.vervangt).forEach((v) => vervangen.add(v))));
  const klaar = (id) => s.vooraf.has(id) || (opgelost && id === s.stap.id);
  const dim = s.stap.teken.length > 0;
  const elementen = [];
  zichtbaar.forEach((z, si) => z.teken.forEach((e, ei) => {
    if (e.id && vervangen.has(e.id)) return;
    elementen.push({
      el: e, sleutel: `${si}.${ei}`, oud: si < s.idx && dim,
      verborgen: e.soort === 'tekst' && !!e.verborgenTot && !klaar(e.verborgenTot),
    });
  }));
  return { zichtbaar, elementen, klaar };
}

// ── Svg bouwen ──────────────────────────────────────────────────────────────
function elementSvg(item) {
  const { el } = item;
  const sleutel = `data-k="${item.sleutel}"`;
  if (el.soort === 'prent') {
    const [x, y] = el.plek, b = el.breedte;
    const url = beeldData(el.beeld);
    if (url) {
      return `<image ${sleutel} data-s="prent" href="${url}" x="${x}" y="${y}" width="${b}" height="${b}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    const kader = kaderRegels(el.alt ?? '', b);
    const regels = kader.regels.map((r, i) => {
      const yy = y + b / 2 + kader.grootte * 0.35 + (i - (kader.regels.length - 1) / 2) * kader.grootte * 1.15;
      return `<tspan x="${x + b / 2}" y="${f1(yy)}">${esc(r)}</tspan>`;
    }).join('');
    return `<g ${sleutel} data-s="prent"><rect x="${x}" y="${y}" width="${b}" height="${b}" rx="10" fill="none" stroke="${krijt('wit')}" stroke-width="2" stroke-dasharray="8 6"/>`
      + `<text class="kr" font-size="${kader.grootte}" text-anchor="middle" fill="${krijt('wit')}">${regels}</text></g>`;
  }
  if (el.soort === 'tekst') {
    const anker = el.uitlijning === 'midden' ? 'middle' : el.uitlijning === 'rechts' ? 'end' : 'start';
    const inhoud = item.verborgen
      ? `<tspan fill="${krijt(el.delen[0]?.kleur)}" text-decoration="underline">${esc(el.plaatshouder ?? '?')}</tspan>`
      : el.delen.map((d) => `<tspan${d.kleur ? ` fill="${krijt(d.kleur)}"` : ''}>${esc(d.tekst)}</tspan>`).join('');
    return `<text ${sleutel} data-s="tekst" class="kr" x="${el.plek[0]}" y="${el.plek[1]}" font-size="${el.grootte ?? 26}" text-anchor="${anker}" fill="${krijt('wit')}">${inhoud}</text>`;
  }
  const d = padVoor(el);
  const vul = el.soort === 'veelhoek' && el.vulling && el.gesloten !== false
    ? `<path d="${d}" fill="${krijt(el.kleur)}" fill-opacity="${el.vulling === 'sterk' ? 0.34 : 0.12}" stroke="none"/>` : '';
  return `<path d="${d}" fill="none" stroke="${krijt(el.kleur)}" stroke-width="${el.dikte ?? 3}" stroke-linecap="round" stroke-linejoin="round"/>${vul}`;
}

function bordSvg(stand, breedte = BORD_B) {
  const hoogte = Math.round((breedte * BORD_H) / BORD_B);
  // Per stap een groep, zoals de speler: de oudere stappen gedimd tot 0,38.
  const groepen = [];
  stand.elementen.forEach((item) => {
    const laatste = groepen[groepen.length - 1];
    if (laatste && laatste.oud === item.oud && laatste.stap === item.sleutel.split('.')[0]) laatste.delen.push(elementSvg(item));
    else groepen.push({ oud: item.oud, stap: item.sleutel.split('.')[0], delen: [elementSvg(item)] });
  });
  const inhoud = groepen.map((g) => `<g${g.oud ? ' opacity="0.38"' : ''}>${g.delen.join('')}</g>`).join('');
  return `<svg class="bord" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BORD_B} ${BORD_H}" width="${breedte}" height="${hoogte}">`
    + `<rect width="${BORD_B}" height="${BORD_H}" fill="url(#bg)"/>`
    + `<defs><radialGradient id="bg" cx="30%" cy="20%" r="85%"><stop offset="0" stop-color="#2a4c42"/><stop offset="0.6" stop-color="#1f3b33"/><stop offset="1" stop-color="#18302a"/></radialGradient></defs>`
    + `${inhoud}</svg>`;
}

// ── De strook onder het bord ────────────────────────────────────────────────
function vraagHtml(stap) {
  const delen = [];
  if (stap.invul) {
    delen.push(`<p class="vraag"><b>Invulvraag:</b> ${esc(stap.invul.label)}<br><b>Antwoord:</b> <span class="ant">${esc(stap.invul.antwoord)}</span></p>`);
  }
  if (stap.keuze) {
    const opties = stap.keuze.opties.map((o) => `<li class="${o.juist ? 'juist' : ''}">${o.juist ? '&#10003; ' : ''}${esc(o.tekst)}${o.prent ? ` <i>(prent: ${esc(o.prent)})</i>` : ''}</li>`).join('');
    delen.push(`<p class="vraag"><b>Keuzevraag:</b> ${esc(stap.keuze.vraag ?? '')}</p><ul>${opties}</ul>`);
  }
  if (stap.waarom) {
    delen.push(`<p class="vraag"><b>Waaromvraag:</b> ${esc(stap.waarom.vraag)}<br><b>Modelantwoord:</b> ${esc(stap.waarom.modelantwoord)}</p>`);
  }
  if (stap.klasmoment) delen.push(`<p class="vraag"><b>Klasmoment:</b> ${esc(stap.klasmoment.opdracht)}</p>`);
  return delen.join('');
}

function stapHtml(s, stand, label) {
  const nr = String(s.nr).padStart(nrBreedte, '0');
  const kop = `${nr} · ${esc(s.fase.titel ?? s.fase.id)} (${esc(s.fase.id)}) › ${esc(s.stap.id)}${label ? ` · <span class="lab">${label}</span>` : ''}`;
  return `<div class="blad" style="width:${BORD_B}px">${bordSvg(stand)}<div class="strook">`
    + `<p class="kop">${kop}</p>`
    + (s.stap.deeldoel ? `<p class="deeldoel">${esc(s.stap.deeldoel)}</p>` : '')
    + `<p class="uitleg">${esc(s.stap.uitleg)}</p>${vraagHtml(s.stap)}</div></div>`;
}

// ── De pagina ───────────────────────────────────────────────────────────────
const fontB64 = fs.readFileSync(path.join(REPO, 'src/assets/fonts/patrick-hand-400-latin.woff2')).toString('base64');
const PAGINA = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Patrick Hand';font-style:normal;font-weight:400;src:url(data:font/woff2;base64,${fontB64}) format('woff2');}
html,body{margin:0;padding:0;background:#fff;}
#root{display:inline-block;font:14px/1.4 system-ui,'DejaVu Sans',Arial,sans-serif;color:#222;}
.kr{font-family:'Patrick Hand','Comic Sans MS',cursive;}
svg.bord{display:block;}
.strook{background:#f6f4ee;padding:10px 12px 12px;border-top:3px solid #6b4a2f;}
.strook p{margin:0 0 6px;}
.kop{font-weight:700;font-size:13px;color:#444;}
.lab{background:#6b4a2f;color:#fff;border-radius:4px;padding:0 6px;}
.deeldoel{font-weight:700;color:#8a4b00;}
.uitleg{font-size:15px;}
.vraag{background:#fff;border:1px solid #d8d2c2;border-radius:6px;padding:6px 8px;margin-top:6px;}
.ant{background:#fff3b0;padding:0 4px;border-radius:3px;font-weight:700;}
.strook ul{margin:0 0 0 4px;padding:0;list-style:none;}
.strook li{padding:1px 0;}
.strook li.juist{font-weight:700;color:#146c2e;}
.overzicht{display:grid;grid-template-columns:repeat(3,${OVERZICHT_BREEDTE}px);gap:14px;padding:12px;background:#e9e6dc;}
.cel{background:#f6f4ee;border-radius:6px;overflow:hidden;}
.cel .t{padding:6px 8px 8px;font-size:12px;line-height:1.35;}
.cel .t b{display:block;font-size:12px;color:#6b4a2f;}
</style></head><body><div id="root"></div></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
await page.setContent(PAGINA);
await page.evaluate(() => document.fonts.load('26px "Patrick Hand"'));

/** Zet html in de pagina, wacht op het lettertype en geef de omhullende rechthoeken van teksten en prenten terug. */
async function zet(html) {
  await page.evaluate((h) => { document.getElementById('root').innerHTML = h; }, html);
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => [...document.querySelectorAll('svg.bord [data-k]')].map((e) => {
    const b = e.getBBox();
    return { k: e.getAttribute('data-k'), x: b.x, y: b.y, w: b.width, h: b.height };
  }));
}
const foto = async (bestand) => page.locator('#root').screenshot({ path: path.join(uitMap, bestand) });

// ── De controle ─────────────────────────────────────────────────────────────
const rechthoekVan = (m) => ({ x1: m.x, y1: m.y, x2: m.x + m.w, y2: m.y + m.h });
/** De strakke rechthoek: verticaal 15 % boven en onder weg (getBBox is de regelhoogte, niet de glyphs). */
const strak = (m, krimp = KRIMP_VERTICAAL) => {
  const r = rechthoekVan(m);
  const k = (r.y2 - r.y1) * krimp;
  return { x1: r.x1, y1: r.y1 + k, x2: r.x2, y2: r.y2 - k };
};
const oppervlak = (r) => Math.max(0, r.x2 - r.x1) * Math.max(0, r.y2 - r.y1);
const snede = (a, b) => ({ x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), x2: Math.min(a.x2, b.x2), y2: Math.min(a.y2, b.y2) });
const plaats = (m) => `(${Math.round(m.x)},${Math.round(m.y)} tot ${Math.round(m.x + m.w)},${Math.round(m.y + m.h)})`;

function omschrijf(item) {
  const el = item.el;
  if (el.soort === 'prent') return `prent "${el.beeld}"`;
  const t = tekstVan(el);
  return `tekst "${kort(item.verborgen ? (el.plaatshouder ?? '?') : t)}"${el.id ? ` [${el.id}]` : ''}`;
}

/** Meldingen voor één bordstand: [{ ernst: 'fout' | 'waarschuwing', tekst }]. */
function controleer(stand, metingen) {
  const uit = [];
  const perSleutel = new Map(stand.elementen.map((i) => [i.sleutel, i]));
  const meetItems = metingen.map((m) => ({ m, item: perSleutel.get(m.k) })).filter((x) => x.item);

  // 1. Buiten het bord (fout) of buiten de veilige zone (waarschuwing).
  for (const { m, item } of meetItems) {
    if (item.el.soort === 'tekst' && m.w === 0) continue; // een tekst met alleen een spatie tekent niets
    const r = rechthoekVan(m), s = strak(m, item.el.soort === 'tekst' ? KRIMP_INKT : 0);
    const buiten = r.x1 < 0 || r.x2 > BORD_B || s.y1 < 0 || s.y2 > BORD_H;
    if (buiten) {
      uit.push({ ernst: 'fout', tekst: `${omschrijf(item)} valt buiten het bord ${plaats(m)}` });
    } else if (s.x1 < VEILIG.x1 || s.x2 > VEILIG.x2 || s.y1 < VEILIG.y1 || s.y2 > VEILIG.y2) {
      uit.push({ ernst: 'waarschuwing', tekst: `${omschrijf(item)} staat buiten de veilige zone ${plaats(m)}` });
    }
  }

  // 2. Twee teksten over elkaar.
  const teksten = meetItems.filter((x) => x.item.el.soort === 'tekst' && x.m.w > 0);
  for (let i = 0; i < teksten.length; i++) {
    for (let j = i + 1; j < teksten.length; j++) {
      const a = strak(teksten[i].m), b = strak(teksten[j].m);
      const kleinste = Math.min(oppervlak(a), oppervlak(b));
      if (kleinste <= 0) continue;
      const deel = oppervlak(snede(a, b)) / kleinste;
      if (deel > OVERLAP_TEKST) {
        uit.push({
          ernst: 'waarschuwing',
          tekst: `${omschrijf(teksten[i].item)} ${plaats(teksten[i].m)} overlapt ${omschrijf(teksten[j].item)} ${plaats(teksten[j].m)} voor ${Math.round(deel * 100)} %`,
        });
      }
    }
  }

  // 3. Een tekst over een prent.
  const prenten = meetItems.filter((x) => x.item.el.soort === 'prent');
  for (const t of teksten) {
    for (const p of prenten) {
      const a = strak(t.m);
      const opp = oppervlak(a);
      if (opp <= 0) continue;
      const deel = oppervlak(snede(a, rechthoekVan(p.m))) / opp;
      if (deel > OVERLAP_PRENT) {
        uit.push({ ernst: 'waarschuwing', tekst: `${omschrijf(t.item)} ${plaats(t.m)} staat over ${omschrijf(p.item)} ${plaats(p.m)} (${Math.round(deel * 100)} % van de tekst)` });
      }
    }
  }
  return uit;
}

/** Meldingen over `vervangt` van de elementen van deze stap zelf (één keer per stap, niet per bordstand). */
function controleerVervangt(s) {
  const uit = [];
  const opBord = new Set();
  const weg = new Set();
  const eerdere = s.fase.stappen.slice(0, s.idx);
  for (const z of eerdere) for (const e of z.teken) {
    for (const v of lijstVan(e.vervangt)) { opBord.delete(v); weg.add(v); }
    if (e.id) opBord.add(e.id);
  }
  // Binnen de stap zelf: de speler laat alles tegelijk gelden; we controleren tegen wat er voor de stap stond
  // en tegen de elementen die eerder in dezelfde stap kwamen.
  for (const e of s.stap.teken) {
    for (const v of lijstVan(e.vervangt)) {
      if (!opBord.has(v)) {
        const reden = weg.has(v) ? 'is al eerder vervangen' : 'staat niet (meer) op het bord';
        uit.push({ ernst: 'waarschuwing', tekst: `"vervangt" ${e.id ? `bij [${e.id}] ` : ''}wijst naar "${v}", dat ${reden}` });
      }
      opBord.delete(v); weg.add(v);
    }
    if (e.id) opBord.add(e.id);
  }
  return uit;
}

// ── Alle stappen doorlopen ──────────────────────────────────────────────────
const rapport = [];
let aantalBeelden = 0, aantalFouten = 0, aantalWaarschuwingen = 0;
const overzichtStanden = [];

for (const s of stappen) {
  const heeftVerborgen = s.fase.stappen.slice(0, s.idx + 1)
    .some((z) => z.teken.some((e) => e.soort === 'tekst' && e.verborgenTot === s.stap.id));
  const nr = String(s.nr).padStart(nrBreedte, '0');
  const basis = `${nr}-${s.fase.id}-${s.stap.id}`.replace(/[^A-Za-z0-9_.-]/g, '_');
  const varianten = heeftVerborgen ? [['voor', false], ['na', true]] : [['', false]];

  // meldingen per tekst: in welke bordstanden komt hij voor
  const gevonden = new Map();
  let aantalElementen = 0;
  let naStand = null;
  for (const [label, opgelost] of varianten) {
    const stand = bordStand(s, opgelost);
    const metingen = await zet(stapHtml(s, stand, label));
    await foto(`${basis}${label ? `-${label}` : ''}.png`);
    aantalBeelden++;
    aantalElementen = stand.elementen.length;
    for (const m of controleer(stand, metingen)) {
      const sleutel = `${m.ernst}|${m.tekst}`;
      if (!gevonden.has(sleutel)) gevonden.set(sleutel, { ...m, labels: [] });
      gevonden.get(sleutel).labels.push(label);
    }
    naStand = stand;
    naStand.metNa = varianten.length > 1;
  }
  overzichtStanden.push({ s, stand: naStand });

  const meldingen = [...controleerVervangt(s)];
  for (const m of gevonden.values()) {
    const alleen = varianten.length > 1 && m.labels.length < varianten.length ? ` [alleen ${m.labels.join(' en ')}]` : '';
    meldingen.push({ ernst: m.ernst, tekst: `${m.tekst}${alleen}` });
  }
  aantalFouten += meldingen.filter((m) => m.ernst === 'fout').length;
  aantalWaarschuwingen += meldingen.filter((m) => m.ernst === 'waarschuwing').length;
  rapport.push({ s, aantalElementen, meldingen, basis, beelden: varianten.length });
}

// ── Overzichtsbladen: 6 stappen per blad (3 naast elkaar, 2 rijen) ──────────
for (let i = 0; i < overzichtStanden.length; i += 6) {
  const cellen = overzichtStanden.slice(i, i + 6).map(({ s, stand }) => {
    const uitleg = s.stap.uitleg.length > 150 ? `${s.stap.uitleg.slice(0, 150)}…` : s.stap.uitleg;
    const na = stand.metNa ? ' · opgelost' : '';
    return `<div class="cel">${bordSvg(stand, OVERZICHT_BREEDTE)}<div class="t"><b>${String(s.nr).padStart(nrBreedte, '0')} · ${esc(s.fase.id)} › ${esc(s.stap.id)}${na}</b>${esc(uitleg)}</div></div>`;
  }).join('');
  await zet(`<div class="overzicht">${cellen}</div>`);
  await foto(`overzicht-${i / 6 + 1}.png`);
  aantalBeelden++;
}
await browser.close();

// ── Rapport ─────────────────────────────────────────────────────────────────
const regels = [];
regels.push(`Bordkijker: ${les.titel ?? path.basename(lesPad)} (${path.relative(REPO, lesPad)})`);
regels.push('');
for (const r of rapport) {
  regels.push(`${String(r.s.nr).padStart(nrBreedte, '0')} ${r.s.fase.id} › ${r.s.stap.id}: ${r.aantalElementen} ${r.aantalElementen === 1 ? 'element' : 'elementen'} op het bord${r.beelden > 1 ? ' (voor en na)' : ''}`);
  for (const m of r.meldingen) regels.push(`    ${m.ernst.toUpperCase()}: ${m.tekst}`);
}
regels.push('');
regels.push('Samenvatting');
regels.push(`  stappen: ${stappen.length}`);
regels.push(`  beelden: ${aantalBeelden} (inclusief ${Math.ceil(overzichtStanden.length / 6)} overzichtsbladen)`);
regels.push(`  fouten: ${aantalFouten}`);
regels.push(`  waarschuwingen: ${aantalWaarschuwingen}`);
const tekstUit = regels.join('\n');
fs.writeFileSync(path.join(uitMap, 'rapport.txt'), `${tekstUit}\n`);
console.log(tekstUit);

process.exit(aantalFouten > 0 || (streng && aantalWaarschuwingen > 0) ? 1 : 0);
