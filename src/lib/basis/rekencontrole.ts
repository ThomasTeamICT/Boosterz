// Rekencontrole voor de bordlessen wiskunde: vindt elke rekenzin met een gelijkheidsteken in de tekst van een les en
// zegt of ze klopt. Zuiver (geen React, geen opslag) en niet geïmporteerd door de app: alleen door tests.
// Ontwerp: docs/basisonderwijs/REKENPAKKET.md § 3.
//
// Regel: liever een zin missen dan een goede zin fout noemen. Alles wat geen volledige rekenzin is (een vraagteken, een
// letter als term, een benadering, een macht, twee verschillende maateenheden) wordt overgeslagen. Er wordt exact gerekend
// met breuken van gehele getallen (BigInt), nooit met kommagetallen van JavaScript. Geen lookbehind (Safari 14).

import type { BordElement, BordlesConfig, BordlesStap } from '../types';

export interface Rekenzin {
  /** Het gevonden stuk tekst, met enkele spaties. */
  zin: string;
  klopt: boolean;
  /** De juiste uitkomst als tekst, voor de foutmelding (alleen bij een zin die niet klopt). */
  verwacht?: string;
}

// ── Exacte getallen ─────────────────────────────────────────────────────────

interface Rat { n: bigint; d: bigint }
const nul = BigInt(0);
const een = BigInt(1);

function ggd(a: bigint, b: bigint): bigint {
  let x = a < nul ? -a : a;
  let y = b < nul ? -b : b;
  while (y !== nul) { const t = x % y; x = y; y = t; }
  return x;
}
function rat(n: bigint, d: bigint = een): Rat | null {
  if (d === nul) return null;
  const g = ggd(n, d) || een;
  let nn = n / g, dd = d / g;
  if (dd < nul) { nn = -nn; dd = -dd; }
  return { n: nn, d: dd };
}
const gelijk = (a: Rat, b: Rat): boolean => a.n === b.n && a.d === b.d;
const isHeel = (a: Rat): boolean => a.d === een;

function groepeer(cijfers: string): string {
  return cijfers.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** De uitkomst als tekst: gehele getallen met een spatie bij de duizendtallen, kommagetal als de noemer het toelaat, anders een breuk. */
export function toonRat(a: Rat, alsBreuk = false): string {
  const neg = a.n < nul ? '-' : '';
  const n = a.n < nul ? -a.n : a.n;
  if (a.d === een) return neg + groepeer(n.toString());
  if (alsBreuk) return `${neg}${n.toString()}/${a.d.toString()}`;
  let d = a.d, k = 0;
  while (d % BigInt(2) === nul) { d /= BigInt(2); k++; }
  let m = 0;
  while (d % BigInt(5) === nul) { d /= BigInt(5); m++; }
  if (d !== een) return `${neg}${n.toString()}/${a.d.toString()}`;
  const dec = Math.max(k, m);
  const schaal = BigInt(10) ** BigInt(dec);
  const geschaald = n * (schaal / a.d);
  const s = geschaald.toString().padStart(dec + 1, '0');
  const heel = s.slice(0, s.length - dec);
  return `${neg}${groepeer(heel)},${s.slice(s.length - dec)}`;
}

// ── Woordenlijst van maateenheden ───────────────────────────────────────────

const EENHEDEN = new Set([
  'mm', 'cm', 'dm', 'm', 'km', 'mg', 'g', 'kg', 'ton', 'ml', 'cl', 'dl', 'l', 'liter', 'euro', 'cent',
  'sec', 's', 'min', 'minuten', 'uur', 'u', 'h', 'dag', 'dagen', 'week', 'weken', 'jaar', 'ha', 'are', 'graden', 'stuks',
]);

// ── Lezer: tekst naar tekens ────────────────────────────────────────────────

type Op = '+' | '-' | '*' | '/';
type Teken =
  | { t: 'getal'; waarde: Rat; start: number; end: number; eenheid: string[]; breuk: boolean; procent: boolean; heel: boolean }
  | { t: 'op'; op: Op; start: number; end: number }
  | { t: 'is' | 'open' | 'sluit' | 'van' | 'rest' | 'woord' | 'punt' | 'raar'; start: number; end: number };

const LETTER = 'A-Za-zÀ-ÖØ-öø-ÿ';
const PUNT_TEKENS = '.,;!"\'“”‘’…';

function lees(invoer: string): { s: string; tekens: Teken[] } {
  // Vaste en smalle spaties worden gewone spaties; de lengte blijft gelijk, zodat de plaatsen kloppen.
  const s = invoer.replace(/[\u00A0\u202F\u2009]/g, ' ');
  const tekens: Teken[] = [];
  const n = s.length;
  let i = 0;
  let wachtendeEenheid: string | null = null;
  let wachtendeStart = -1;
  const spatieVoor = (p: number) => p > 0 && s[p - 1] === ' ';
  const spatieNa = (p: number) => p + 1 < n && s[p + 1] === ' ';

  while (i < n) {
    const c = s[i];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }

    if (/\d/.test(c)) {
      const rest = s.slice(i);
      const gegroepeerd = /^\d{1,3}(?: \d{3})+(?!\d)/.exec(rest);
      const heelDeel = gegroepeerd ? gegroepeerd[0] : /^\d+/.exec(rest)![0];
      let len = heelDeel.length;
      const cijfers = heelDeel.replace(/ /g, '');
      // Kommagetal: de komma moet direct door een cijfer gevolgd worden.
      const dec = /^,\d+/.exec(rest.slice(len));
      // Een punt tussen cijfers (3.75, 12.5.2026) is geen Nederlands getal: te dubbelzinnig.
      if (!dec && /^\.\d/.test(rest.slice(len))) {
        let e = len;
        while (e < rest.length && /[\d.]/.test(rest[e])) e++;
        tekens.push({ t: 'raar', start: i, end: i + e });
        i += e;
        continue;
      }
      let waarde: Rat;
      let breuk = false;
      let heel = true;
      if (dec) {
        const dd = dec[0].slice(1);
        len += dec[0].length;
        waarde = rat(BigInt(cijfers + dd), BigInt(10) ** BigInt(dd.length))!;
        heel = false;
      } else {
        const br = !gegroepeerd ? /^\/(\d+)/.exec(rest.slice(len)) : null;
        if (br) {
          const noemer = rat(BigInt(cijfers), BigInt(br[1]));
          len += br[0].length;
          if (!noemer || /^[/\d]/.test(rest.slice(len, len + 1))) {
            tekens.push({ t: 'raar', start: i, end: i + len });
            i += len;
            continue;
          }
          waarde = noemer;
          breuk = true;
          heel = false;
        } else {
          waarde = rat(BigInt(cijfers))!;
        }
      }
      let end = i + len;
      const tok: Teken = { t: 'getal', waarde, start: i, end, eenheid: [], breuk, procent: false, heel };
      if (wachtendeEenheid) { tok.eenheid.push(wachtendeEenheid); wachtendeEenheid = null; tok.start = wachtendeStart; }
      // Procent: "25 %" of "25%".
      const pct = /^ ?%/.exec(s.slice(end));
      if (pct && !breuk) { tok.procent = true; end += pct[0].length; tok.end = end; }
      else {
        // Een maateenheid of teken direct na het getal: gewoon negeren (maar onthouden voor de controle op twee eenheden).
        const eh = new RegExp(`^( ?)([${LETTER}]+|€|°)`).exec(s.slice(end));
        if (eh) {
          const woord = eh[2];
          const achter = s[end + eh[0].length];
          const eindeWoord = achter === undefined || !new RegExp(`[${LETTER}\\d]`).test(achter);
          const kleinW = woord.toLowerCase();
          const isX = kleinW === 'x' && eh[1] === ' ' && achter === ' ';
          if (woord === '€' || woord === '°' || (EENHEDEN.has(kleinW) && eindeWoord && !isX)) {
            tok.eenheid.push(woord === '€' ? '€' : woord === '°' ? '°' : kleinW);
            end += eh[0].length;
            // Een macht van de eenheid: cm², m³.
            const macht = /^[²³]/.exec(s.slice(end));
            if (macht) end += 1;
            tok.end = end;
          } else if (eh[1] === '' && woord !== '€' && woord !== '°') {
            // Een letter vast aan een getal die geen eenheid is ("2x"): algebra, overslaan.
            let e = end;
            while (e < n && new RegExp(`[${LETTER}\\d]`).test(s[e])) e++;
            tekens.push(tok);
            tekens.push({ t: 'raar', start: end, end: e });
            i = e;
            continue;
          }
        }
        if (/^[²³^]/.test(s.slice(tok.end))) {
          // 5² of 5^2: een macht rekenen we niet na.
          tekens.push(tok);
          tekens.push({ t: 'raar', start: tok.end, end: tok.end + 1 });
          i = tok.end + 1;
          continue;
        }
      }
      tekens.push(tok);
      i = tok.end;
      continue;
    }

    if (c === '€') {
      const vorig = tekens[tekens.length - 1];
      if (vorig && vorig.t === 'getal' && vorig.end === i) { vorig.eenheid.push('€'); vorig.end = i + 1; }
      else { wachtendeEenheid = '€'; wachtendeStart = i; }
      i++;
      continue;
    }

    if (new RegExp(`[${LETTER}]`).test(c)) {
      let e = i;
      while (e < n && new RegExp(`[${LETTER}\\d_]`).test(s[e])) e++;
      const woord = s.slice(i, e);
      const klein = woord.toLowerCase();
      if (woord === 'x' && spatieVoor(i) && spatieNa(e - 1)) tekens.push({ t: 'op', op: '*', start: i, end: e });
      else if (klein === 'van') tekens.push({ t: 'van', start: i, end: e });
      else if (klein === 'rest') tekens.push({ t: 'rest', start: i, end: e });
      else tekens.push({ t: 'woord', start: i, end: e });
      i = e;
      continue;
    }

    switch (c) {
      case '+': tekens.push({ t: 'op', op: '+', start: i, end: i + 1 }); break;
      case '\u2212': tekens.push({ t: 'op', op: '-', start: i, end: i + 1 }); break;
      case '-':
        tekens.push(spatieVoor(i) && spatieNa(i) ? { t: 'op', op: '-', start: i, end: i + 1 } : { t: 'raar', start: i, end: i + 1 });
        break;
      case '×': case '·':
        tekens.push(spatieVoor(i) && spatieNa(i) ? { t: 'op', op: '*', start: i, end: i + 1 } : { t: 'raar', start: i, end: i + 1 });
        break;
      case ':':
        tekens.push(spatieVoor(i) && spatieNa(i) ? { t: 'op', op: '/', start: i, end: i + 1 } : { t: 'punt', start: i, end: i + 1 });
        break;
      case '=': tekens.push({ t: 'is', start: i, end: i + 1 }); break;
      case '(': tekens.push({ t: 'open', start: i, end: i + 1 }); break;
      case ')': tekens.push({ t: 'sluit', start: i, end: i + 1 }); break;
      default:
        tekens.push({ t: PUNT_TEKENS.includes(c) ? 'punt' : 'raar', start: i, end: i + 1 });
    }
    i++;
  }
  return { s, tekens };
}

// ── Ontleder: rekenzinnen vinden en nalopen ─────────────────────────────────

class Mislukt extends Error {}
const mislukt = (): never => { throw new Mislukt(); };

interface Zijde { waarde: Rat; deling?: { a: Rat; b: Rat }; enkel: boolean }

class Ontleder {
  p: number;
  hadBreuk = false;
  constructor(private tekens: Teken[], start: number, readonly eenheden: Set<string>) { this.p = start; }

  private kijk(): Teken | undefined { return this.tekens[this.p]; }

  /** zijde := term (('+' | '−') term)* */
  zijde(): Zijde {
    let { waarde, deling, enkel } = this.term();
    for (;;) {
      const t = this.kijk();
      if (!t || t.t !== 'op' || (t.op !== '+' && t.op !== '-')) break;
      this.p++;
      const r = this.term();
      const som = t.op === '+' ? rat(waarde.n * r.waarde.d + r.waarde.n * waarde.d, waarde.d * r.waarde.d)
        : rat(waarde.n * r.waarde.d - r.waarde.n * waarde.d, waarde.d * r.waarde.d);
      if (!som) return mislukt();
      waarde = som;
      deling = undefined;
      enkel = false;
    }
    return { waarde, deling, enkel };
  }

  /** term := factor (('×' | ':') factor)* */
  private term(): Zijde {
    const eerste = this.factor();
    let waarde = eerste.waarde;
    let deling: Zijde['deling'];
    let enkel = eerste.enkel;
    let aantal = 0;
    for (;;) {
      const t = this.kijk();
      if (!t || t.t !== 'op' || (t.op !== '*' && t.op !== '/')) break;
      this.p++;
      const r = this.factor();
      aantal++;
      enkel = false;
      if (t.op === '*') {
        const m = rat(waarde.n * r.waarde.n, waarde.d * r.waarde.d);
        if (!m) return mislukt();
        waarde = m;
        deling = undefined;
      } else {
        if (r.waarde.n === nul) return mislukt();
        const a = waarde;
        const q = rat(waarde.n * r.waarde.d, waarde.d * r.waarde.n);
        if (!q) return mislukt();
        waarde = q;
        deling = aantal === 1 ? { a, b: r.waarde } : undefined;
      }
    }
    return { waarde, deling, enkel };
  }

  /** factor := getal | breuk | (breuk of procent) 'van' getal | '(' zijde ')' */
  private factor(): Zijde {
    const t = this.kijk();
    if (!t) return mislukt();
    if (t.t === 'open') {
      this.p++;
      const z = this.zijde();
      const sl = this.kijk();
      if (!sl || sl.t !== 'sluit') return mislukt();
      this.p++;
      return { waarde: z.waarde, enkel: false };
    }
    if (t.t !== 'getal') return mislukt();
    this.p++;
    t.eenheid.forEach((e) => this.eenheden.add(e.replace(/[²³]/g, '')));
    if (t.procent) {
      const v = this.kijk();
      if (!v || v.t !== 'van') return mislukt();
      this.p++;
      const w = this.maatGetal();
      const proc = rat(t.waarde.n * w.n, t.waarde.d * w.d * BigInt(100));
      return proc ? { waarde: proc, enkel: false } : mislukt();
    }
    if (t.breuk) {
      this.hadBreuk = true;
      const v = this.kijk();
      if (v && v.t === 'van') {
        this.p++;
        const w = this.maatGetal();
        const bv = rat(t.waarde.n * w.n, t.waarde.d * w.d);
        return bv ? { waarde: bv, enkel: false } : mislukt();
      }
    }
    return { waarde: t.waarde, enkel: true };
  }

  /** Waar een procent of breuk van genomen wordt: één gewoon getal (of een zijde tussen haakjes). */
  private maatGetal(): Rat {
    const t = this.kijk();
    if (!t) return mislukt();
    if (t.t === 'open') {
      this.p++;
      const z = this.zijde();
      const sl = this.kijk();
      if (!sl || sl.t !== 'sluit') return mislukt();
      this.p++;
      return z.waarde;
    }
    if (t.t !== 'getal' || t.breuk || t.procent) return mislukt();
    this.p++;
    t.eenheid.forEach((e) => this.eenheden.add(e.replace(/[²³]/g, '')));
    // "1/2 van 4 × 3" is dubbelzinnig: dan liever overslaan.
    const volgend = this.kijk();
    if (volgend && volgend.t === 'op' && (volgend.op === '*' || volgend.op === '/')) return mislukt();
    return t.waarde;
  }
}

interface Gevonden { zin: string; klopt: boolean; verwacht?: string }

/** Probeert op plaats i een volledige rekenzin te lezen. Geeft het resultaat en de plaats erachter, of null. */
function probeer(s: string, tekens: Teken[], i: number): { uit: Gevonden | null; einde: number } | null {
  const start = tekens[i];
  if (start.t !== 'getal' && start.t !== 'open') return null;
  // Wat er vlak voor staat mag de zin niet verder laten lopen (een benadering, een letter als term, een bewerking).
  const voor = tekens[i - 1];
  const voorVoor = tekens[i - 2];
  if (voor && voor.t === 'van' && voorVoor && voorVoor.t === 'getal' && (voorVoor.breuk || voorVoor.procent)) return null;
  if (voor && (voor.t === 'raar' || voor.t === 'op' || voor.t === 'is' || voor.t === 'getal' || voor.t === 'sluit' || voor.t === 'rest')) return null;

  const eenheden = new Set<string>();
  const o = new Ontleder(tekens, i, eenheden);
  const zijden: Zijde[] = [];
  let rest: Rat | undefined;
  try {
    zijden.push(o.zijde());
    for (;;) {
      const t = tekens[o.p];
      if (!t || t.t !== 'is') break;
      o.p++;
      zijden.push(o.zijde());
    }
    const t = tekens[o.p];
    if (t && t.t === 'rest' && zijden.length >= 2) {
      const g = tekens[o.p + 1];
      if (g && g.t === 'getal' && g.heel && !g.procent) {
        o.p += 2;
        g.eenheid.forEach((e) => eenheden.add(e.replace(/[²³]/g, '')));
        rest = g.waarde;
      }
    }
  } catch (e) {
    if (e instanceof Mislukt) return null;
    throw e;
  }
  const einde = o.p;
  if (zijden.length < 2) return { uit: null, einde };
  // Wat er vlak achter staat mag de zin ook niet verder laten lopen.
  const na = tekens[einde];
  if (na && (na.t === 'raar' || na.t === 'rest' || na.t === 'op' || na.t === 'getal' || na.t === 'is')) return { uit: null, einde };
  // "12 (want 7 + 5 = 12)" mag; "12 (3 + 4)" is een onduidelijke vermenigvuldiging.
  if (na && na.t === 'open' && (tekens[einde + 1]?.t === 'getal' || tekens[einde + 1]?.t === 'open')) return { uit: null, einde };
  // Vooral omtrek-achtige zinnen met twee verschillende maateenheden (1 m = 100 cm) rekenen we niet na.
  if (eenheden.size > 1) return { uit: null, einde };

  const eerste = tekens[i];
  const laatste = tekens[einde - 1];
  const zin = s.slice(eerste.start, laatste.end).replace(/\s+/g, ' ').trim();

  if (rest !== undefined) {
    if (zijden.length !== 2) return { uit: null, einde };
    const d = zijden[0].deling;
    const q = zijden[1].waarde;
    if (!d || !isHeel(d.a) || !isHeel(d.b) || !isHeel(q) || !isHeel(rest) || d.b.n <= nul || d.a.n < nul) return { uit: null, einde };
    const a = d.a.n, b = d.b.n;
    const klopt = a === b * q.n + rest.n && rest.n >= nul && rest.n < b;
    return { uit: { zin, klopt, verwacht: klopt ? undefined : `${toonRat(rat(a / b)!)} rest ${toonRat(rat(a % b)!)}` }, einde };
  }

  const eerstWaarde = zijden[0].waarde;
  const klopt = zijden.every((z) => gelijk(z.waarde, eerstWaarde));
  if (klopt) return { uit: { zin, klopt: true }, einde };
  const rekenzijde = zijden.find((z) => !z.enkel);
  return { uit: { zin, klopt: false, verwacht: rekenzijde ? toonRat(rekenzijde.waarde, o.hadBreuk) : undefined }, einde };
}

/** Vindt elke rekenzin met een gelijkheidsteken in een tekst en zegt of ze klopt. Wat geen volledige rekenzin is, wordt overgeslagen. */
export function rekenzinnen(tekst: string): Rekenzin[] {
  const { s, tekens } = lees(String(tekst ?? ''));
  const uit: Rekenzin[] = [];
  let i = 0;
  while (i < tekens.length) {
    const r = probeer(s, tekens, i);
    if (r) {
      if (r.uit) uit.push(r.uit);
      i = Math.max(r.einde, i + 1);
    } else i++;
  }
  return uit;
}

// ── Een hele les ────────────────────────────────────────────────────────────

/** Alle tekst van een bordles, elk stuk met de plaats in de config (bv. `fases[2].stappen[3].invul.hints[1]`). */
export function tekstenVanBordles(cfg: BordlesConfig): { pad: string; tekst: string }[] {
  const uit: { pad: string; tekst: string }[] = [];
  const zet = (pad: string, tekst: string | undefined) => { if (typeof tekst === 'string' && tekst !== '') uit.push({ pad, tekst }); };

  zet('leerdoel', cfg.leerdoel);
  (cfg.woorden ?? []).forEach((w, i) => { zet(`woorden[${i}].woord`, w.woord); zet(`woorden[${i}].uitleg`, w.uitleg); });

  const stap = (st: BordlesStap, pad: string) => {
    zet(`${pad}.uitleg`, st.uitleg);
    zet(`${pad}.deeldoel`, st.deeldoel);
    if (st.invul) {
      zet(`${pad}.invul.label`, st.invul.label);
      (st.invul.hints ?? []).forEach((h, i) => zet(`${pad}.invul.hints[${i}]`, h));
      (st.invul.gekendeFouten ?? []).forEach((g, i) => zet(`${pad}.invul.gekendeFouten[${i}].uitleg`, g.uitleg));
      zet(`${pad}.invul.naJuist`, st.invul.naJuist);
    }
    if (st.keuze) {
      zet(`${pad}.keuze.vraag`, st.keuze.vraag);
      (st.keuze.opties ?? []).forEach((o, i) => { zet(`${pad}.keuze.opties[${i}].tekst`, o.tekst); zet(`${pad}.keuze.opties[${i}].uitleg`, o.uitleg); });
    }
    if (st.waarom) { zet(`${pad}.waarom.vraag`, st.waarom.vraag); zet(`${pad}.waarom.modelantwoord`, st.waarom.modelantwoord); }
    zet(`${pad}.klasmoment.opdracht`, st.klasmoment?.opdracht);
    (st.teken ?? []).forEach((el: BordElement, i) => {
      if (el.soort === 'tekst') zet(`${pad}.teken[${i}]`, (el.delen ?? []).map((d) => d.tekst).join(''));
    });
  };

  if (cfg.instapvraag) stap(cfg.instapvraag, 'instapvraag');
  (cfg.fases ?? []).forEach((f, fi) => (f.stappen ?? []).forEach((st, si) => stap(st, `fases[${fi}].stappen[${si}]`)));
  return uit;
}

/** Alle rekenzinnen in een les die niet kloppen, met de plaats waar ze staan. */
export function rekenfouten(cfg: BordlesConfig): { pad: string; zin: string; verwacht?: string }[] {
  const uit: { pad: string; zin: string; verwacht?: string }[] = [];
  for (const { pad, tekst } of tekstenVanBordles(cfg)) {
    for (const r of rekenzinnen(tekst)) if (!r.klopt) uit.push({ pad, zin: r.zin, verwacht: r.verwacht });
  }
  return uit;
}
