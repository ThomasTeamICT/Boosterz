// Het poppenhuis van Beer (einde kleuter, LM-2): het decor en de voorwerpen van de drie kleuteroefeningen. Overgezet uit
// tools/prototypes/lichtkamer/lk-kleuter.js en de bouw() van de kleuteroefeningen in lichtkamer.html (r. 492-600), op
// three r162. Een eigen lui chunk: kijkdoos3d.ts laadt het met import('./poppenhuis') voor een scène van de kleuters.
//
// Regels (zoals wereld.ts, docs/basisonderwijs/LICHTKAMER-MOMENTEN.md, 'Het decor'):
//  - three komt nooit statisch binnen, alleen als `ctx.T`; het spiegelbeeld (Reflector) als `ctx.maakReflector`;
//  - `colorSpace` in plaats van `encoding`, ColorManagement staat uit (kijkdoos3d.ts);
//  - elke lichtsterkte × π (`ctx.LICHT`); de puntlichten met een `distance` en een `decay` rekende r128 anders dan r162
//    (zie DEMPING hieronder);
//  - RGBAFormat in plaats van RGBFormat; de spiegelshader zonder sRGBToLinear (SPIEGEL_SHADER);
//  - geen globale toestand: de cache van texturen hoort bij de wereld van één motor (nooit `TX` zoals in het prototype),
//    de versie van het licht, de lichtbronnen en het omhulsel bij één opbouw van een scène;
//  - alles gaat in een bak: geometrie, materialen, texturen, de Reflector, de CubeCamera met haar doel, de schaduwkaarten.
//
// De stand 'laag' (decorStanden.ts) tekent zonder Reflector, zonder CubeCamera en zonder puntschaduw, met texturen van
// hoogstens 256 px. Het prototype tekent het zo als THREE.Reflector of de CubeCamera ontbreekt.
//
// Eenheden van 10 cm: vloer op y = 0, achterwand op z = 0, de kijker aan +z.

import type * as THREE from 'three';
import {
  BRONNEN_BEGIN,
  GROOT_KLEIN,
  KLEUTER_VOORWERPEN,
  LAMP_HOOGTE,
  SPIEGEL,
  VOORWERP_Z,
  beschrijfBronnen,
  beschrijfSchaduw,
  beschrijfSpiegel,
  spiegelStraal,
  type BronId,
  type BronnenScene,
  type GrootKleinScene,
  type KleuterVoorwerpId,
  type Lamp,
  type SpiegelScene,
} from '../../../lib/basis/lichtkamer';
import { textuurMaat } from '../../../lib/basis/lichtkamer/kijkdoos/decorStanden';
import type { Opstelling, SceneContext, SpiegelShader } from './sceneContext';
import type { Wereld } from './wereld';

type V3 = [number, number, number];
type Mat = THREE.Material;
type MeshOpts = { rot?: V3; cast?: boolean; receive?: boolean };
type Teken = (g: CanvasRenderingContext2D, w: number, h: number) => void;
type Taak = 'licht' | 'spiegel' | 'schaduw';

const PI = Math.PI;
const H = 2.7; // hoogte van de wanden

// ───── palet van de kinderkamer: warm, gedempt, avond ─────
const P = {
  behang: '#e7ddcb',
  motiefGroen: '#b3bfae',
  motiefRoos: '#d2ada1',
  lambris: '#a7b6a8',
  lambrisDonker: '#8a9b8d',
  room: '#efe7d5',
  vloer: '#bf8a56',
  kleed: '#7d91a5',
  kleedRand: '#e6dac2',
  kleedAccent: '#c58f7c',
  gordijn: '#b07f7b',
  buiten: '#b8c4cf',
  kozijn: '#f2ece0',
  bedHout: '#d8ad78',
  laken: '#f6f3ec',
  kussen: '#f1ebdf',
  snij: '#ead2a8',
  lijstje: '#b9864e',
  kroon: '#f3dfb6',
  schermLaken: '#ede5d3',
} as const;
const HOUT_LICHT = '#e2b884';
const HOUT = '#c9935a';

const RAAM = { z0: 1.7, z1: 3.1, y0: 1.05, y1: 2.25 };
const VLAG = ['#c6837a', '#d4b37c', '#9fb59a', '#8ea9b9', '#e6dccb'];
const VLAGLIJN: V3[] = [
  [-3.25, 2.56, 0.06],
  [-1.6, 2.38, 0.08],
  [0, 2.53, 0.06],
  [1.6, 2.38, 0.08],
  [3.42, 2.56, 0.06],
];
/** Contactschaduw van een voorwerp: net boven een kleed (kleden zijn 0,018 dik). */
const BLOB_Y = 0.021;

/**
 * De puntlichten van het prototype hebben een `distance` D en een `decay`. r128 (zonder physicallyCorrectLights)
 * dempte ze met pow(1 − d/D, decay); r162 dempt met 1/d^decay en een venster (1 − (d/D)⁴)². Per licht staat hier de
 * decay `k` en de factor `s` waarmee r162 de kromme van r128 het best volgt tussen 0,25·D en 0,9·D (kleinste kwadraten,
 * gerekend in de kladmap van LM-2). De sterkte wordt sterkte × π × s.
 */
const DEMPING = {
  lampje: { D: 7, k: 0.55, s: 0.993 },
  kaars: { D: 4, k: 0.7, s: 0.698 },
  zaklampKlein: { D: 2.6, k: 0.85, s: 0.463 },
  beer: { D: 1.6, k: 0.55, s: 0.441 },
  eind: { D: 1.1, k: 0.85, s: 0.223 },
} as const;

/** De cache van texturen per wereld (één per motor), vrijgegeven met de wereld. */
const CACHES = new WeakMap<Wereld, Map<string, THREE.CanvasTexture>>();

/** De echte weerspiegeling in een vlak, met de kleurfuncties van r162 (lk-kleuter.js r. 862). */
const SPIEGEL_SHADER: SpiegelShader = {
  name: 'LichtkamerSpiegel',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader:
    'uniform mat4 textureMatrix; varying vec4 vUv; void main(){ vUv = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  // In r128 zette de Reflector zijn doel op de uitvoercodering van de renderer (sRGB) en tekende er mét tone mapping in;
  // de shader van het prototype haalde de sRGB er met sRGBToLinear weer af en codeerde opnieuw voor het scherm. Netto
  // komt er dus sRGB(tone mapping(kleur)) op het scherm, zoals bij alles wat je rechtstreeks ziet. r162 kent
  // sRGBToLinear niet meer en tekent in een lineair doel; maakReflector (kijkdoos3d.ts) zet er isXRRenderTarget op, zodat
  // het ook mét tone mapping tekent. Dan hoeft de shader niets terug te rekenen: lineair erin, linearToOutputTexel eruit.
  // Zo geeft het beeld hetzelfde als in het prototype, op het scherm en in de keten van de gloed.
  fragmentShader: [
    'uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv;',
    'void main(){',
    '  vec3 b = texture2DProj(tDiffuse, vUv).rgb;',
    '  gl_FragColor = linearToOutputTexel(vec4(b * color, 1.0));',
    '}',
  ].join('\n'),
};

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Eén opbouw van een scène in het poppenhuis: alle gereedschap, met de toestand van deze opbouw. */
function maakPoppenhuis(ctx: SceneContext) {
  const { T, w, LICHT } = ctx;
  const dInst = ctx.decorInstellingen;

  // ── bakken: alles één keer opnemen, in de bak die nu `huidig` is (de scène) ──
  const opgenomen = new WeakSet<object>();
  const neem = <D extends { dispose(): void }>(d: D): D => {
    if (!opgenomen.has(d)) {
      opgenomen.add(d);
      w.staat.huidig.neem(d);
    }
    return d;
  };
  /** Wat de wereld al in de bak legde, niet nog eens opnemen. */
  const merk = <D extends object>(d: D): D => {
    opgenomen.add(d);
    return d;
  };

  // ── texturen: eigen cache per wereld, nooit groter dan de stand toelaat ──
  let cache = CACHES.get(w);
  if (!cache) {
    const c = new Map<string, THREE.CanvasTexture>();
    CACHES.set(w, c);
    ctx.wereldBak.bijHetOpruimen(() => c.clear());
    cache = c;
  }
  const TX = cache;
  function doek(key: string, bw: number, bh: number, teken: Teken, herhaal?: boolean): THREE.CanvasTexture {
    const oud = TX.get(key);
    if (oud) return oud;
    const c = document.createElement('canvas');
    c.width = bw;
    c.height = bh;
    const g = c.getContext('2d');
    if (g) teken(g, bw, bh);
    // in de stand 'laag' kleiner: eerst op ware grootte tekenen (de tekeningen rekenen in pixels), dan verkleinen
    const m = textuurMaat(bw, bh, dInst.maxTextuur);
    let bron: HTMLCanvasElement = c;
    if (m.b !== bw || m.h !== bh) {
      const k = document.createElement('canvas');
      k.width = m.b;
      k.height = m.h;
      k.getContext('2d')?.drawImage(c, 0, 0, m.b, m.h);
      bron = k;
    }
    const t = new T.CanvasTexture(bron);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    if (herhaal) t.wrapS = t.wrapT = T.RepeatWrapping;
    ctx.wereldBak.neem(t);
    TX.set(key, t);
    return t;
  }
  function shade(hex: string, f: number): string {
    const c = new T.Color(hex);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l * f)));
    return '#' + c.getHexString();
  }
  function ruis(g: CanvasRenderingContext2D, bw: number, bh: number, r: () => number, n: number, a: number): void {
    for (let i = 0; i < n; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(90,70,50,${a})` : `rgba(255,255,255,${a * 1.4})`;
      g.fillRect(r() * bw, r() * bh, 1 + r() * 2, 1 + r());
    }
  }
  function hexA(hex: string, a: number): string {
    const c = new T.Color(hex);
    return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
  }
  function gemeleerd(g: CanvasRenderingContext2D, x0: number, y0: number, bw: number, bh: number, kleur: string, r: () => number): void {
    g.fillStyle = kleur;
    g.fillRect(x0, y0, bw, bh);
    for (let i = 0; i < 70; i++) {
      const x = x0 + r() * bw;
      const y = y0 + r() * bh;
      const s = 18 + r() * 46;
      const rg = g.createRadialGradient(x, y, 0, x, y, s);
      const t = shade(kleur, 0.9 + r() * 0.2);
      rg.addColorStop(0, hexA(t, 1));
      rg.addColorStop(1, hexA(t, 0));
      g.globalAlpha = 0.45;
      g.fillStyle = rg;
      g.fillRect(x - s, y - s, 2 * s, 2 * s);
    }
    g.globalAlpha = 1;
  }
  function sterPad(g: CanvasRenderingContext2D, x: number, y: number, ro: number, ri: number, n = 5): void {
    g.beginPath();
    for (let k = 0; k < n * 2; k++) {
      const a = (k * PI) / n;
      const rr = k % 2 ? ri : ro;
      g.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr);
    }
    g.closePath();
  }

  const tex = {
    behang: () =>
      doek(
        'k-behang',
        256,
        256,
        (g, bw, bh) => {
          g.fillStyle = P.behang;
          g.fillRect(0, 0, bw, bh);
          for (let x = 0; x < bw; x += 64) {
            g.fillStyle = 'rgba(150,170,148,.13)';
            g.fillRect(x + 6, 0, 14, bh);
            g.fillStyle = 'rgba(140,118,90,.09)';
            g.fillRect(x + 2, 0, 1.5, bh);
            g.fillRect(x + 23.5, 0, 1.5, bh);
          }
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 4; j++) {
              const x = i * 64 + 44;
              const y = j * 64 + (i % 2 ? 64 : 32);
              for (const dy of [-bh, 0]) {
                g.fillStyle = i % 2 ? P.motiefRoos : P.motiefGroen;
                sterPad(g, x, y + dy, 5, 2.2);
                g.fill();
                g.fillStyle = 'rgba(150,135,110,.35)';
                g.beginPath();
                g.arc(x, y + dy + 32, 1.6, 0, PI * 2);
                g.fill();
              }
            }
          ruis(g, bw, bh, rng(31), 1500, 0.035);
        },
        true,
      ),
    lambris: () =>
      doek(
        'k-lambris',
        256,
        256,
        (g, bw, bh) => {
          const r = rng(17);
          for (let b = 0; b < 4; b++) {
            const x0 = b * 64;
            g.fillStyle = shade(P.lambris, 0.96 + r() * 0.08);
            g.fillRect(x0, 0, 64, bh);
            for (let i = 0; i < 7; i++) {
              g.strokeStyle = 'rgba(70,90,75,.08)';
              g.lineWidth = 1 + r();
              g.beginPath();
              const x = x0 + 6 + r() * 52;
              g.moveTo(x, 0);
              for (let y = 0; y <= bh; y += 32) g.lineTo(x + Math.sin(y / 40 + i) * 2, y);
              g.stroke();
            }
            g.fillStyle = P.lambrisDonker;
            g.fillRect(x0, 0, 3, bh);
            g.fillStyle = 'rgba(255,255,255,.28)';
            g.fillRect(x0 + 3, 0, 1.5, bh);
          }
          ruis(g, bw, bh, r, 900, 0.03);
        },
        true,
      ),
    vloer: () =>
      doek(
        'k-vloer',
        512,
        512,
        (g, bw, bh) => {
          const r = rng(23);
          const n = 6;
          const pw = bw / n;
          for (let p = 0; p < n; p++) {
            const x0 = p * pw;
            const naden = [r() * bh, r() * bh];
            for (let s = 0; s < 3; s++) {
              const y0 = s === 0 ? 0 : (naden[s - 1] as number);
              const y1 = s === 2 ? bh : (naden[s] as number);
              if (s === 1 && y1 < y0) continue;
              g.fillStyle = shade(P.vloer, 0.86 + r() * 0.24);
              g.fillRect(x0, Math.min(y0, y1), pw, Math.abs(y1 - y0) + 1);
            }
            g.fillStyle = shade(P.vloer, 0.86 + r() * 0.24);
            g.fillRect(x0, 0, pw, bh);
            for (let i = 0; i < 14; i++) {
              g.strokeStyle = shade(P.vloer, 0.72 + r() * 0.2);
              g.globalAlpha = 0.3 + r() * 0.3;
              g.lineWidth = 0.8 + r() * 1.6;
              g.beginPath();
              const x = x0 + 4 + r() * (pw - 8);
              g.moveTo(x, 0);
              for (let y = 0; y <= bh; y += 24) g.lineTo(x + Math.sin(y / 70 + i * 2) * 3 * r(), y);
              g.stroke();
            }
            g.globalAlpha = 1;
            if (r() < 0.6) {
              g.fillStyle = shade(P.vloer, 0.62);
              g.globalAlpha = 0.45;
              g.beginPath();
              g.ellipse(x0 + pw * (0.3 + r() * 0.4), r() * bh, 4, 9, 0, 0, PI * 2);
              g.fill();
              g.globalAlpha = 1;
            }
            g.fillStyle = shade(P.vloer, 0.5);
            g.fillRect(x0, 0, 2.5, bh);
            for (const y of naden) {
              g.fillStyle = shade(P.vloer, 0.55);
              g.fillRect(x0, y, pw, 2);
            }
          }
          ruis(g, bw, bh, r, 2500, 0.04);
        },
        true,
      ),
    kleed: () =>
      doek('k-kleed', 512, 320, (g, bw, bh) => {
        g.fillStyle = P.kleedRand;
        g.fillRect(0, 0, bw, bh);
        g.fillStyle = shade(P.kleed, 0.92);
        g.fillRect(22, 22, bw - 44, bh - 44);
        g.fillStyle = 'rgba(236,226,204,.75)';
        g.fillRect(32, 32, bw - 64, 3);
        g.fillRect(32, bh - 35, bw - 64, 3);
        g.fillRect(32, 32, 3, bh - 64);
        g.fillRect(bw - 35, 32, 3, bh - 64);
        gemeleerd(g, 38, 38, bw - 76, bh - 76, P.kleed, rng(41));
        ruis(g, bw, bh, rng(42), 2600, 0.045);
      }),
    ovaal: (kleur: string, rand: string, key: string) =>
      doek('k-ovaal' + key, 512, 512, (g, bw, bh) => {
        g.clearRect(0, 0, bw, bh);
        g.fillStyle = rand;
        g.beginPath();
        g.ellipse(bw / 2, bh / 2, bw / 2 - 1, bh / 2 - 1, 0, 0, PI * 2);
        g.fill();
        g.fillStyle = shade(kleur, 0.9);
        g.beginPath();
        g.ellipse(bw / 2, bh / 2, bw / 2 - 26, bh / 2 - 26, 0, 0, PI * 2);
        g.fill();
        g.save();
        g.beginPath();
        g.ellipse(bw / 2, bh / 2, bw / 2 - 34, bh / 2 - 34, 0, 0, PI * 2);
        g.clip();
        gemeleerd(g, 0, 0, bw, bh, kleur, rng(44));
        g.restore();
        ruis(g, bw, bh, rng(45), 2200, 0.04);
      }),
    laken: () =>
      doek('k-laken', 512, 320, (g, bw, bh) => {
        g.fillStyle = P.laken;
        g.fillRect(0, 0, bw, bh);
        g.globalAlpha = 0.05;
        g.fillStyle = '#7a6a50';
        for (let y = 0; y < bh; y += 3) g.fillRect(0, y, bw, 1);
        for (let x = 0; x < bw; x += 3) g.fillRect(x, 0, 1, bh);
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(150,135,110,.10)';
        g.fillRect(0, bh - 14, bw, 14);
        g.fillRect(0, 0, 10, bh);
        g.fillRect(bw - 10, 0, 10, bh);
        g.fillRect(0, 0, bw, 10);
        g.strokeStyle = 'rgba(150,135,110,.45)';
        g.lineWidth = 1.2;
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(4, bh - 17);
        g.lineTo(bw - 4, bh - 17);
        g.moveTo(13, 4);
        g.lineTo(13, bh - 4);
        g.moveTo(bw - 13, 4);
        g.lineTo(bw - 13, bh - 4);
        g.moveTo(4, 13);
        g.lineTo(bw - 4, 13);
        g.stroke();
        g.setLineDash([]);
        ruis(g, bw, bh, rng(5), 1800, 0.025);
      }),
    hemel: () =>
      doek('k-hemel', 512, 512, (g, bw, bh) => {
        const gr = g.createLinearGradient(0, 0, 0, bh);
        gr.addColorStop(0, '#111733');
        gr.addColorStop(0.6, '#1d2750');
        gr.addColorStop(1, '#2d3b68');
        g.fillStyle = gr;
        g.fillRect(0, 0, bw, bh);
        const r = rng(77);
        for (let i = 0; i < 90; i++) {
          const x = r() * bw;
          const y = r() * bh * 0.66;
          g.fillStyle = `rgba(255,246,220,${0.25 + r() * 0.5})`;
          g.beginPath();
          g.arc(x, y, 0.6 + r() * 1.1, 0, PI * 2);
          g.fill();
        }
        for (let i = 0; i < 7; i++) {
          const x = 30 + r() * (bw - 60);
          const y = 20 + r() * bh * 0.5;
          const s = 5 + r() * 4;
          const rg = g.createRadialGradient(x, y, 0, x, y, s * 1.8);
          rg.addColorStop(0, 'rgba(255,240,200,.55)');
          rg.addColorStop(1, 'rgba(255,240,200,0)');
          g.fillStyle = rg;
          g.fillRect(x - s * 2, y - s * 2, s * 4, s * 4);
          g.fillStyle = 'rgba(255,248,226,.95)';
          sterPad(g, x, y, s, s * 0.28, 4);
          g.fill();
        }
        g.fillStyle = '#1a2246';
        g.beginPath();
        g.moveTo(0, bh * 0.8);
        for (let x = 0; x <= bw; x += 16) g.lineTo(x, bh * 0.78 - Math.sin(x / 90) * 18 - Math.sin(x / 37) * 5);
        g.lineTo(bw, bh);
        g.lineTo(0, bh);
        g.fill();
        g.fillStyle = '#121937';
        const huis = (x: number, b: number, hh: number, dak: number) => {
          g.fillRect(x, bh - hh, b, hh);
          g.beginPath();
          g.moveTo(x - 6, bh - hh);
          g.lineTo(x + b / 2, bh - hh - dak);
          g.lineTo(x + b + 6, bh - hh);
          g.fill();
        };
        huis(40, 90, 70, 46);
        g.fillRect(105, bh - 140, 12, 30);
        huis(300, 120, 56, 40);
        huis(430, 70, 84, 38);
        for (const [x, s] of [
          [175, 34],
          [215, 26],
          [255, 30],
          [390, 22],
        ] as const) {
          g.fillRect(x - 3, bh - 70, 6, 70);
          g.beginPath();
          g.arc(x, bh - 70 - s * 0.6, s, 0, PI * 2);
          g.fill();
        }
        g.fillRect(0, bh - 22, bw, 22);
      }),
    quilt: () =>
      doek(
        'k-quilt',
        256,
        256,
        (g, bw, bh) => {
          const kl = ['#c6a197', '#a8b7a9', '#e9e0cf', '#8ea2b6', '#d2b48c', '#b9a6c0'];
          const r = rng(9);
          const n = 4;
          const s = bw / n;
          for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++) {
              g.fillStyle = kl[(i * 2 + j * 3) % kl.length] as string;
              g.fillRect(i * s, j * s, s, s);
              g.fillStyle = 'rgba(255,255,255,.22)';
              if ((i + j) % 3 === 0) {
                for (let a = 0; a < 3; a++)
                  for (let b = 0; b < 3; b++) {
                    g.beginPath();
                    g.arc(i * s + 11 + a * 21, j * s + 11 + b * 21, 2.6, 0, PI * 2);
                    g.fill();
                  }
              } else if ((i + j) % 3 === 1) {
                sterPad(g, i * s + s / 2, j * s + s / 2, 11, 4.5);
                g.fill();
              } else {
                g.fillRect(i * s, j * s + s / 2 - 3, s, 6);
                g.fillRect(i * s + s / 2 - 3, j * s, 6, s);
              }
            }
          g.strokeStyle = 'rgba(255,255,255,.55)';
          g.lineWidth = 1.3;
          g.setLineDash([4, 3]);
          for (let i = 0; i <= n; i++) {
            g.beginPath();
            g.moveTo(i * s + 3, 0);
            g.lineTo(i * s + 3, bh);
            g.moveTo(0, i * s + 3);
            g.lineTo(bw, i * s + 3);
            g.stroke();
          }
          g.setLineDash([]);
          g.fillStyle = 'rgba(60,40,30,.18)';
          for (let i = 0; i <= n; i++) {
            g.fillRect(i * s - 1, 0, 2, bh);
            g.fillRect(0, i * s - 1, bw, 2);
          }
          ruis(g, bw, bh, r, 1200, 0.04);
        },
        true,
      ),
    vacht: () =>
      doek(
        'k-vacht',
        128,
        128,
        (g, bw, bh) => {
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, bw, bh);
          const r = rng(61);
          for (let i = 0; i < 900; i++) {
            const x = r() * bw;
            const y = r() * bh;
            const l = 2 + r() * 4;
            const a = r() * PI;
            g.strokeStyle = r() < 0.55 ? `rgba(80,50,20,${0.08 + r() * 0.12})` : `rgba(255,255,255,${0.25 + r() * 0.3})`;
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
            g.stroke();
          }
        },
        true,
      ),
    schilderij: () =>
      doek('k-tekening', 256, 192, (g, bw, bh) => {
        g.fillStyle = '#f4eddd';
        g.fillRect(0, 0, bw, bh);
        g.fillStyle = '#c9d6dd';
        g.fillRect(0, 0, bw, bh * 0.62);
        g.fillStyle = '#9fb59a';
        g.beginPath();
        g.moveTo(0, bh * 0.66);
        g.quadraticCurveTo(bw * 0.3, bh * 0.5, bw * 0.6, bh * 0.64);
        g.quadraticCurveTo(bw * 0.85, bh * 0.74, bw, bh * 0.6);
        g.lineTo(bw, bh);
        g.lineTo(0, bh);
        g.fill();
        g.fillStyle = '#8aa486';
        g.beginPath();
        g.moveTo(0, bh * 0.8);
        g.quadraticCurveTo(bw * 0.5, bh * 0.66, bw, bh * 0.84);
        g.lineTo(bw, bh);
        g.lineTo(0, bh);
        g.fill();
        g.fillStyle = '#d7a08f';
        g.fillRect(40, 92, 56, 44);
        g.fillStyle = '#a8695c';
        g.beginPath();
        g.moveTo(32, 94);
        g.lineTo(68, 64);
        g.lineTo(104, 94);
        g.fill();
        g.fillStyle = '#7d6a5a';
        g.fillRect(62, 112, 14, 24);
        g.fillStyle = '#e9e0cf';
        g.fillRect(46, 102, 11, 10);
        g.fillStyle = '#7d6a5a';
        g.fillRect(186, 92, 8, 40);
        g.fillStyle = '#7f9f78';
        g.beginPath();
        g.arc(190, 84, 24, 0, PI * 2);
        g.fill();
        g.fillStyle = '#e8dfe6';
        for (const [x, y] of [
          [150, 40],
          [170, 34],
          [190, 42],
        ] as const) {
          g.beginPath();
          g.arc(x, y, 12, 0, PI * 2);
          g.fill();
        }
        for (let i = 0; i < 9; i++) {
          g.fillStyle = ['#d2ada1', '#e9e0cf', '#b9a6c0'][i % 3] as string;
          g.beginPath();
          g.arc(20 + i * 26, 160 + (i % 2) * 8, 4, 0, PI * 2);
          g.fill();
        }
        g.strokeStyle = 'rgba(80,60,40,.35)';
        g.lineWidth = 1.5;
        g.strokeRect(1, 1, bw - 2, bh - 2);
      }),
    wekker: () =>
      doek('k-wekker', 128, 128, (g) => {
        g.fillStyle = '#f4eee2';
        g.beginPath();
        g.arc(64, 64, 62, 0, PI * 2);
        g.fill();
        g.fillStyle = '#5b4a3c';
        for (let i = 0; i < 12; i++) {
          const a = (i * PI) / 6;
          const l = i % 3 ? 7 : 13;
          g.save();
          g.translate(64, 64);
          g.rotate(a);
          g.fillRect(-2, -56, 4, l);
          g.restore();
        }
        g.strokeStyle = '#3b2e25';
        g.lineCap = 'round';
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(64, 64);
        g.lineTo(64 - 26, 64 + 6);
        g.stroke();
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(64, 64);
        g.lineTo(64, 18);
        g.stroke();
        g.fillStyle = '#b5523f';
        g.beginPath();
        g.arc(64, 64, 5, 0, PI * 2);
        g.fill();
      }),
    kap: () =>
      doek(
        'k-kap',
        256,
        64,
        (g, bw, bh) => {
          g.fillStyle = '#f1e7d2';
          g.fillRect(0, 0, bw, bh);
          for (let x = 0; x < bw; x += 16) {
            g.fillStyle = 'rgba(190,150,110,.16)';
            g.fillRect(x, 0, 6, bh);
          }
          g.fillStyle = 'rgba(180,120,110,.45)';
          g.fillRect(0, bh - 10, bw, 4);
          g.fillRect(0, 6, bw, 3);
          ruis(g, bw, bh, rng(3), 400, 0.04);
        },
        true,
      ),
    buiten: () =>
      doek(
        'k-buiten',
        256,
        256,
        (g, bw, bh) => {
          const r = rng(19);
          for (let y = 0; y < bh; y += 32) {
            g.fillStyle = shade(P.buiten, 0.94 + r() * 0.1);
            g.fillRect(0, y, bw, 32);
            g.fillStyle = 'rgba(20,30,45,.35)';
            g.fillRect(0, y + 29, bw, 3);
            g.fillStyle = 'rgba(255,255,255,.12)';
            g.fillRect(0, y, bw, 2);
          }
          ruis(g, bw, bh, r, 900, 0.04);
        },
        true,
      ),
    stof: (kleur: string) =>
      doek(
        'k-stof' + kleur,
        128,
        128,
        (g, bw, bh) => {
          g.fillStyle = kleur;
          g.fillRect(0, 0, bw, bh);
          const r = rng(13);
          g.globalAlpha = 0.07;
          g.fillStyle = '#000';
          for (let y = 0; y < bh; y += 2) g.fillRect(0, y, bw, 1);
          g.globalAlpha = 1;
          for (let i = 0; i < 10; i++) {
            g.fillStyle = 'rgba(255,240,225,.22)';
            sterPad(g, r() * bw, r() * bh, 3.5, 1.5);
            g.fill();
          }
          ruis(g, bw, bh, r, 500, 0.05);
        },
        true,
      ),
    streep: () =>
      doek('k-streep', 128, 128, (g, bw, bh) => {
        g.clearRect(0, 0, bw, bh);
        g.save();
        g.translate(bw / 2, bh / 2);
        g.rotate(-PI / 4);
        for (const [x, b, a] of [
          [-26, 16, 0.85],
          [-2, 6, 0.6],
          [30, 4, 0.25],
        ] as const) {
          const gr = g.createLinearGradient(x - b, 0, x + b, 0);
          gr.addColorStop(0, 'rgba(255,255,255,0)');
          gr.addColorStop(0.5, `rgba(255,255,255,${a})`);
          gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr;
          g.fillRect(x - b, -bh, 2 * b, 2 * bh);
        }
        g.restore();
      }),
  };

  // ── kleine helpers (lk-kleuter.js r. 228-239) ──
  const std = (kleur: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) =>
    neem(new T.MeshStandardMaterial(Object.assign({ color: kleur, roughness: 0.8, metalness: 0 }, o)));
  const nieuwStd = (o: THREE.MeshStandardMaterialParameters) => neem(new T.MeshStandardMaterial(o));
  const hout = (kleur: string, o: Parameters<Wereld['mat']['hout']>[1] = {}) => merk(w.mat.hout(kleur, o));
  const metaal = (kleur: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) => merk(w.mat.metaal(kleur, o));
  const gloei = (kleur: THREE.ColorRepresentation) => merk(w.mat.gloei(kleur));
  const basis = (o: THREE.MeshBasicMaterialParameters) => neem(new T.MeshBasicMaterial(o));
  const G = <X extends THREE.BufferGeometry>(g: X): X => neem(g);
  function schaalUV<X extends THREE.BufferGeometry>(geo: X, su: number, sv: number): X {
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    uv.needsUpdate = true;
    return geo;
  }
  function rb(bw: number, bh: number, d: number, r?: number): THREE.BufferGeometry {
    return merk(w.geo.rbox(bw, bh, d, r == null ? Math.min(bw, bh, d) * 0.18 : r, 2));
  }
  function rbox(bw: number, bh: number, d: number, r = 0.04, seg = 3): THREE.BufferGeometry {
    return merk(w.geo.rbox(bw, bh, d, r, seg));
  }
  // dragende vlakken een paar dieptestappen naar achter (geen flikkeren); kleine plaatjes iets naar voor
  function achter<M extends Mat>(m: M, n?: number): M {
    m.polygonOffset = true;
    m.polygonOffsetFactor = 0;
    m.polygonOffsetUnits = n || 2;
    return m;
  }
  function voor<M extends Mat>(m: M, n?: number): M {
    m.polygonOffset = true;
    m.polygonOffsetFactor = 0;
    m.polygonOffsetUnits = -(n || 2);
    return m;
  }
  function mesh(par: THREE.Object3D, geo: THREE.BufferGeometry, m: Mat | Mat[], pos?: V3 | null, o: MeshOpts = {}): THREE.Mesh {
    neem(geo);
    for (const x of Array.isArray(m) ? m : [m]) neem(x);
    return w.mesh(par, geo, m, pos, o);
  }
  function blob(par: THREE.Object3D, x: number, z: number, bw: number, d: number, op?: number, y?: number): THREE.Mesh {
    const b = w.blob(par, x, z, bw, d, op);
    if (y != null) b.position.y = y;
    return b;
  }
  function naarRechts<O extends THREE.Object3D>(m: O): O {
    m.rotation.y = PI / 2;
    return m;
  }
  function rechthoek(x0: number, y0: number, x1: number, y1: number): THREE.Shape {
    const s = new T.Shape();
    s.moveTo(x0, y0);
    s.lineTo(x1, y0);
    s.lineTo(x1, y1);
    s.lineTo(x0, y1);
    s.closePath();
    return s;
  }
  function gat(x0: number, y0: number, x1: number, y1: number): THREE.Path {
    const s = new T.Path();
    s.moveTo(x0, y0);
    s.lineTo(x1, y0);
    s.lineTo(x1, y1);
    s.lineTo(x0, y1);
    s.closePath();
    return s;
  }
  function instanced(geo: THREE.BufferGeometry, m: Mat, n: number): THREE.InstancedMesh {
    neem(geo);
    neem(m);
    return neem(new T.InstancedMesh(geo, m, n));
  }

  // ── de toestand van deze opbouw (in het prototype globaal) ──
  /** Verandert als een lichtbron aan- of uitgaat (voor de weerspiegelingen). */
  let versie = 1;
  let huidigeVers: THREE.Object3D | null = null;
  let omhulsel: THREE.Mesh | null = null;
  const KUBUS = { bezig: false };
  const BRONNEN = new Set<THREE.Light>();
  const handtekening = () => `${versie}|${huidigeVers ? (huidigeVers.visible ? 1 : 0) : 2}|${ctx.root.children.length}`;

  /** Een echte weerspiegeling met een CubeCamera; alleen opnieuw als het licht of het decor verandert (lk-kleuter.js r. 247). */
  function weerspiegel(groep: THREE.Object3D, meshes: THREE.Mesh[], punt: THREE.Object3D, res: number): boolean {
    if (!dInst.kubusCamera) return false;
    try {
      const rt = new T.WebGLCubeRenderTarget(res, { format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
      // Zoals r128: mét tone mapping in het doel tekenen (in r162 alleen voor het scherm of een doel met isXRRenderTarget;
      // zo deed LK-5 het ook voor de gloed). Zonder bleven de bal en de spiegel in het donker zwart.
      (rt as THREE.WebGLCubeRenderTarget & { isXRRenderTarget?: boolean }).isXRRenderTarget = true;
      rt.texture.colorSpace = T.LinearSRGBColorSpace;
      // eerst de textuur (zo geeft three ook de PMREM-omzetting van deze kubus vrij), dan het doel zelf
      ctx.sceneBak.bijHetOpruimen(() => {
        rt.texture.dispose();
        rt.dispose();
      });
      const cam = new T.CubeCamera(0.03, 24, rt);
      let gezien = '';
      const p = new T.Vector3();
      const vooraf = (renderer: THREE.WebGLRenderer, scene: THREE.Scene) => {
        if (KUBUS.bezig) return;
        const hs = handtekening();
        if (hs === gezien || !groep.parent) return;
        KUBUS.bezig = true;
        const auto = renderer.shadowMap.autoUpdate;
        const clear = renderer.autoClear;
        const zicht = groep.visible;
        const omh = omhulsel && omhulsel.parent ? omhulsel : null;
        // CubeCamera.update zet het doel zelf terug, maar niet als het halverwege faalt: dan doen wij het
        const doel = renderer.getRenderTarget();
        const vlak = renderer.getActiveCubeFace();
        const mip = renderer.getActiveMipmapLevel();
        try {
          renderer.shadowMap.autoUpdate = false;
          renderer.autoClear = true;
          groep.visible = false;
          if (omh) omh.visible = true;
          punt.getWorldPosition(p);
          cam.position.copy(p);
          cam.updateMatrixWorld(true);
          cam.update(renderer, scene);
          // r162 zet de omgevingskaart van een standaardmateriaal om naar 'cubeUV' (PMREM). Voor de textuur van een
          // render target hangt three daarbij geen opruimer aan (WebGLCubeUVMaps): elke nieuwe kubus liet zo één
          // textuur achter (gemeten met de lekproef). Daarom: niet als render target laten omzetten, maar de vorige
          // omzetting weggooien (dispose op de textuur ruimt alleen die op); bij de volgende tekenbeurt zet three de
          // kubus opnieuw om, nu wél met een opruimer.
          rt.texture.needsPMREMUpdate = false;
          rt.texture.dispose();
          gezien = hs;
        } catch {
          gezien = hs;
          renderer.setRenderTarget(doel, vlak, mip);
        }
        if (omh) omh.visible = false;
        groep.visible = zicht;
        renderer.shadowMap.autoUpdate = auto;
        renderer.autoClear = clear;
        KUBUS.bezig = false;
      };
      for (const m of meshes) {
        m.onBeforeRender = vooraf as unknown as THREE.Mesh['onBeforeRender'];
        const mt = m.material as THREE.MeshStandardMaterial;
        mt.envMap = rt.texture;
        mt.envMapIntensity = 1;
        mt.needsUpdate = true;
      }
      return true;
    } catch {
      return false;
    }
  }

  /** Een echte weerspiegeling in een vlak (THREE.Reflector), of null (stand 'laag', of geen Reflector). */
  function reflector(geo: THREE.BufferGeometry, kleur: number, res: number): THREE.Mesh | null {
    const maak = ctx.maakReflector;
    if (!maak || dInst.spiegels !== 'reflector') return null;
    try {
      neem(geo);
      const r = maak(geo, { clipBias: 0.003, textureWidth: res, textureHeight: res, color: kleur, shader: SPIEGEL_SHADER });
      // dispose() van de Reflector geeft zijn doel en zijn materiaal vrij
      ctx.sceneBak.neem(r);
      r.castShadow = false;
      r.receiveShadow = false;
      // tijdens de weerspiegeling is de rest van de kamer zichtbaar; geen geneste opnames
      const eigen = r.onBeforeRender;
      r.onBeforeRender = function (this: THREE.Object3D, ...args: Parameters<THREE.Object3D['onBeforeRender']>) {
        if (KUBUS.bezig) return;
        const omh = omhulsel && omhulsel.parent ? omhulsel : null;
        KUBUS.bezig = true;
        if (omh) omh.visible = true;
        try {
          eigen.apply(this, args);
        } finally {
          if (omh) omh.visible = false;
          KUBUS.bezig = false;
        }
      };
      return r;
    } catch (e) {
      console.warn('Kijkdoos: geen spiegelbeeld', e);
      return null;
    }
  }

  // ── een puntlicht of spot met de demping van het prototype ──
  function punt(kleur: number, sterkte: number, d: (typeof DEMPING)[keyof typeof DEMPING]): { licht: THREE.PointLight; sterkte: number } {
    const s = sterkte * LICHT * d.s;
    return { licht: new T.PointLight(kleur, 0, d.D, d.k), sterkte: s };
  }
  function schaduwWeg(l: THREE.Light): void {
    ctx.sceneBak.bijHetOpruimen(() => l.shadow?.dispose());
  }
  function zetBron(l: THREE.Light, aan: boolean): void {
    if (aan) BRONNEN.add(l);
    else BRONNEN.delete(l);
  }
  const _b = new T.Vector3();
  const _n = new T.Vector3();
  const _q = new T.Quaternion();
  const _l = new T.Vector3();
  const _d = new T.Vector3();
  const _t = new T.Vector3();
  /** Hoeveel licht valt er op de voorkant van een vlak (in de sterktes van het prototype)? 0 = niets. */
  function lichtOp(p: THREE.Vector3, n: THREE.Vector3): number {
    let s = 0;
    for (const l of BRONNEN) {
      l.getWorldPosition(_l);
      _d.subVectors(_l, p);
      const r = _d.length();
      _d.normalize();
      let f = Math.max(0, _d.dot(n));
      const sp = l as THREE.SpotLight;
      if (sp.isSpotLight) {
        sp.target.getWorldPosition(_t);
        _t.sub(_l).normalize();
        _d.negate();
        if (_t.dot(_d) < Math.cos(sp.angle)) f = 0;
      }
      s += ((l.userData.protoSterkte as number) * Math.sqrt(f)) / (1 + 0.35 * r * r);
    }
    return s;
  }

  // ───── de kamer (lk-kleuter.js r. 273-369) ─────
  function maakMaterialen(taak: Taak) {
    const avond = taak === 'schaduw' ? 0x9298aa : 0xffffff;
    const behang = achter(nieuwStd({ color: avond, map: tex.behang(), roughness: 0.92 }), 2);
    const lambris = achter(nieuwStd({ color: avond, map: tex.lambris(), roughness: 0.78 }), 2);
    const room = std(P.room, { roughness: 0.6 });
    const rand = std('#e9dfcc', { roughness: 0.85 });
    const snij = hout(P.snij, { tex: { seed: 8 } }) as THREE.MeshStandardMaterial;
    snij.emissive = new T.Color(0x3a2c1c);
    snij.emissiveMap = snij.map;
    const lijstje = hout(P.lijstje, { tex: { seed: 14 }, m: { roughness: 0.5 } }) as THREE.MeshStandardMaterial;
    lijstje.emissive = new T.Color(0x24180c);
    const kroon = hout(P.kroon, { tex: { seed: 19 }, m: { roughness: 0.6 } }) as THREE.MeshStandardMaterial;
    kroon.emissive = new T.Color(0x3a2e1e);
    kroon.emissiveMap = kroon.map;
    const buiten = nieuwStd({ color: 0xffffff, map: tex.buiten(), roughness: 0.85, emissive: 0x1c2533, emissiveMap: tex.buiten() });
    const bedHout = hout(P.bedHout, { tex: { seed: 4 } });
    const houtLicht = hout(HOUT_LICHT, { tex: { seed: 6 } });
    const messing = metaal(0xc9a35a, { roughness: 0.35 });
    return { behang, lambris, room, rand, snij, lijstje, kroon, buiten, hout: bedHout, houtLicht, messing };
  }
  type M = ReturnType<typeof maakMaterialen>;

  function bouwKamer(g: THREE.Group, M: M, taak: Taak): { achter: THREE.Mesh; vloer: THREE.Mesh } {
    const schaduw = taak === 'schaduw';
    const vt = neem(tex.vloer().clone());
    vt.needsUpdate = true;
    vt.wrapS = vt.wrapT = T.RepeatWrapping;
    vt.repeat.set(7.0 / 1.25, 4.9 / 1.25);
    const vtop = achter(nieuwStd({ color: schaduw ? 0xb3aaa4 : 0xffffff, map: vt, roughness: 0.62 }), 3);
    const vzij = M.snij;
    const vloer = mesh(g, rbox(7.0, 0.14, 4.9, 0.03), [vzij, vzij, vtop, vzij, vzij, vzij], [0, -0.07, 2.35], { cast: false });
    vloer.userData.vloer = true;
    mesh(g, rbox(8.16, 0.07, 6.16, 0.03), hout(HOUT, { tex: { seed: 21 } }), [0, -0.14, 2.3], { cast: false });
    mesh(g, rb(7.0, 0.026, 0.02, 0.008), M.lijstje, [0, -0.072, 4.805], { cast: false });
    mesh(g, rb(0.02, 0.026, 4.86, 0.008), M.lijstje, [3.505, -0.072, 2.35], { cast: false });

    // achterwand (binnenkant op z = 0)
    mesh(g, rbox(7.06, H + 0.14, 0.22, 0.02), M.rand, [-0.02, (H - 0.14) / 2, -0.26], { cast: false });
    const xa = -3.3;
    const xb = 3.5;
    const bw = xb - xa;
    const xm = (xa + xb) / 2;
    const wandAchter = mesh(g, schaalUV(new T.PlaneGeometry(bw, H - 0.92), bw / 1.1, (H - 0.92) / 1.1), M.behang, [xm, 0.92 + (H - 0.92) / 2, 0], { cast: false });
    mesh(g, schaalUV(new T.PlaneGeometry(bw, 0.92), bw / 0.6, 1), M.lambris, [xm, 0.46, 0], { cast: false });
    const stukken: [number, number][] = schaduw
      ? [
          [xa, -2.02],
          [2.02, xb],
        ]
      : [[xa, xb]];
    for (const [a, b] of stukken) {
      mesh(g, rb(b - a, 0.13, 0.05, 0.012), M.room, [(a + b) / 2, 0.065, 0.025], { cast: false });
      mesh(g, rb(b - a, 0.05, 0.06, 0.015), M.room, [(a + b) / 2, 0.93, 0.03], { cast: false });
    }
    mesh(g, rb(bw, 0.08, 0.06, 0.02), M.room, [xm, H - 0.04, 0.03], { cast: false });
    mesh(g, rbox(7.25, 0.06, 0.44, 0.02), M.snij, [-0.07, H + 0.03, -0.185], { cast: false });
    mesh(g, rbox(7.36, 0.08, 0.52, 0.025), M.kroon, [-0.07, H + 0.1, -0.17], { cast: false });
    mesh(g, rb(7.3, 0.026, 0.026, 0.01), M.lijstje, [-0.07, H + 0.05, 0.065], { cast: false });
    mesh(g, rbox(0.05, H + 0.2, 0.44, 0.015), M.snij, [3.525, (H + 0.06 - 0.14) / 2, -0.185], { cast: false });
    mesh(g, rb(0.02, H + 0.08, 0.026, 0.008), M.lijstje, [3.552, (H + 0.06 - 0.14) / 2, -0.185], { cast: false });

    // linkerwand (binnenkant op x = −3,3) met een raam
    const zf = 4.8;
    const vorm = rechthoek(-0.37, -0.14, zf, H);
    vorm.holes.push(gat(RAAM.z0, RAAM.y0, RAAM.z1, RAAM.y1));
    const wand = mesh(g, new T.ExtrudeGeometry(vorm, { depth: 0.2, bevelEnabled: false }), [M.buiten, M.rand], [-3.45, 0, 0], { rot: [0, -PI / 2, 0], cast: false });
    wand.userData.wand = true;
    const bv = rechthoek(-zf, 0.92, 0, H);
    bv.holes.push(gat(-RAAM.z1, RAAM.y0, -RAAM.z0, RAAM.y1));
    naarRechts(mesh(g, schaalUV(new T.ShapeGeometry(bv), 1 / 1.1, 1 / 1.1), M.behang, [-3.3, 0, 0], { cast: false }));
    naarRechts(mesh(g, schaalUV(new T.PlaneGeometry(zf, 0.92), zf / 0.6, 1), M.lambris, [-3.3, 0.46, zf / 2], { cast: false }));
    mesh(g, rb(0.05, 0.13, zf, 0.012), M.room, [-3.275, 0.065, zf / 2], { cast: false });
    mesh(g, rb(0.06, 0.05, zf, 0.015), M.room, [-3.27, 0.93, zf / 2], { cast: false });
    mesh(g, rb(0.06, 0.08, zf, 0.02), M.room, [-3.27, H - 0.04, zf / 2], { cast: false });
    mesh(g, rbox(0.42, 0.06, zf + 0.44, 0.02), M.snij, [-3.47, H + 0.03, zf / 2 - 0.22], { cast: false });
    mesh(g, rbox(0.5, 0.075, zf + 0.5, 0.025), M.kroon, [-3.47, H + 0.0975, zf / 2 - 0.2], { cast: false });
    mesh(g, rb(0.026, 0.026, zf + 0.42, 0.01), M.lijstje, [-3.205, H + 0.05, zf / 2 - 0.16], { cast: false });
    mesh(g, rbox(0.42, H + 0.2, 0.05, 0.015), M.snij, [-3.47, (H + 0.06 - 0.14) / 2, zf + 0.025], { cast: false });
    mesh(g, rb(0.026, H + 0.08, 0.02, 0.008), M.lijstje, [-3.47, (H + 0.06 - 0.14) / 2, zf + 0.052], { cast: false });

    // raam: kozijn met vier ruitjes, vensterbank, glas en een nachthemel
    const zw = RAAM.z1 - RAAM.z0;
    const yw = RAAM.y1 - RAAM.y0;
    const zc = (RAAM.z0 + RAAM.z1) / 2;
    const yc = (RAAM.y0 + RAAM.y1) / 2;
    const kv = rechthoek(-zw / 2, -yw / 2, zw / 2, yw / 2);
    const f = 0.065;
    const mm = 0.025;
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as const) {
      const x0 = sx < 0 ? -zw / 2 + f : mm;
      const x1 = sx < 0 ? -mm : zw / 2 - f;
      const y0 = sy < 0 ? -yw / 2 + f : mm;
      const y1 = sy < 0 ? -mm : yw / 2 - f;
      kv.holes.push(gat(x0, y0, x1, y1));
    }
    const kozijn = std(P.kozijn, { roughness: 0.55 });
    const kg = new T.ExtrudeGeometry(kv, { depth: 0.06, bevelEnabled: false });
    kg.translate(0, 0, -0.03);
    naarRechts(mesh(g, kg, kozijn, [-3.55, yc, zc], { cast: false }));
    const lv = rechthoek(-zw / 2 - 0.09, -yw / 2 - 0.02, zw / 2 + 0.09, yw / 2 + 0.09);
    lv.holes.push(gat(-zw / 2, -yw / 2, zw / 2, yw / 2));
    naarRechts(mesh(g, new T.ExtrudeGeometry(lv, { depth: 0.19, bevelEnabled: false }), kozijn, [-3.465, yc, zc], { cast: false }));
    mesh(g, rb(0.22, 0.05, zw + 0.32, 0.015), kozijn, [-3.25, RAAM.y0 - 0.02, zc], { cast: false });
    const glas = nieuwStd({
      color: 0xbfd2e6,
      transparent: true,
      opacity: 0.07,
      roughness: 0.05,
      metalness: 0.1,
      envMap: w.staat.env,
      envMapIntensity: 0.3,
      depthWrite: false,
    });
    naarRechts(mesh(g, new T.PlaneGeometry(zw, yw), glas, [-3.57, yc, zc], { cast: false, receive: false }));
    const hemel = mesh(g, new T.PlaneGeometry(2.8, 1.85), basis({ map: tex.hemel(), toneMapped: false }), [-3.98, 1.75, zc], { cast: false, receive: false });
    naarRechts(hemel);
    return { achter: wandAchter, vloer };
  }

  // ───── versiering: meubels en speelgoed (lk-kleuter.js r. 371-634) ─────
  function gordijnPaneel(b: number, h: number, kleur: string, plooien: number, knijp: number, kant: number): THREE.Mesh {
    const geo = G(new T.PlaneGeometry(b, h, plooien * 6, 26));
    const p = geo.attributes.position as THREE.BufferAttribute;
    const yk = -h * 0.08;
    const anker = (kant * b) / 2;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      let s: number;
      if (y >= yk) {
        const t = (y - yk) / (h / 2 - yk);
        s = 1 - knijp + knijp * Math.pow(t, 1.2);
      } else {
        const t = (yk - y) / (yk + h / 2);
        s = 1 - knijp + knijp * 0.5 * Math.pow(t, 0.9);
      }
      const u = (x + b / 2) / b;
      const amp = 0.022 / Math.sqrt(s);
      p.setXYZ(i, anker + (x - anker) * s, y, Math.sin(u * PI * 2 * plooien) * amp + amp);
    }
    geo.computeVertexNormals();
    return new T.Mesh(geo, nieuwStd({ color: 0xffffff, map: tex.stof(kleur), roughness: 0.82, side: T.DoubleSide }));
  }

  function gordijnen(vers: THREE.Group, M: M): void {
    const zc = (RAAM.z0 + RAAM.z1) / 2;
    const hh = 2.4;
    for (const s of [-1, 1]) {
      const paneel = gordijnPaneel(0.62, hh, P.gordijn, 4, 0.55, -s);
      paneel.position.set(-3.2, 0.03 + hh / 2, zc + s * 1.0);
      naarRechts(paneel);
      paneel.castShadow = false;
      paneel.receiveShadow = false;
      vers.add(paneel);
      const kz = zc + s * (1.0 + 0.62 / 2 - (0.62 * 0.45) / 2 - 0.04);
      mesh(vers, new T.TorusGeometry(0.075, 0.014, 6, 18), M.messing, [-3.17, 0.03 + hh / 2 - hh * 0.08, kz], { rot: [PI / 2, 0, 0], cast: false });
    }
    mesh(vers, new T.CylinderGeometry(0.018, 0.018, 2.9, 10), M.messing, [-3.14, 2.46, zc], { rot: [PI / 2, 0, 0], cast: false });
    const bolGeo = new T.SphereGeometry(0.04, 12, 10);
    for (const s of [-1, 1]) mesh(vers, bolGeo, M.messing, [-3.14, 2.46, zc + s * 1.47], { cast: false });
  }

  function dekenGeo(bw: number, l: number, over: number, r: number): THREE.PlaneGeometry {
    const geo = G(new T.PlaneGeometry(bw + 2 * over, l, 30, 8));
    const p = geo.attributes.position as THREE.BufferAttribute;
    const arc = (r * PI) / 2;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i);
      const v = p.getY(i);
      const d = Math.abs(u) - bw / 2;
      const s = Math.sign(u) || 1;
      let x: number;
      let y: number;
      if (d <= 0) {
        x = u;
        y = 0;
      } else if (d < arc) {
        const a = d / r;
        x = s * (bw / 2 + r * Math.sin(a));
        y = -r * (1 - Math.cos(a));
      } else {
        x = s * (bw / 2 + r);
        y = -r - (d - arc);
      }
      if (d > 0) x += s * Math.sin(v * 11) * 0.01 * Math.min(1, d / 0.06);
      p.setXYZ(i, x, y + (d <= 0 ? Math.sin(u * 7) * 0.005 : 0), -v);
    }
    geo.computeVertexNormals();
    schaalUV(geo, 1.3, 1.1);
    return geo;
  }

  function maakBed(M: M): THREE.Group {
    const b = new T.Group();
    const bw = 0.92;
    const l = 1.36;
    const poot = new T.CylinderGeometry(0.035, 0.03, 0.12, 10);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(b, poot, M.hout, [sx * (bw / 2 - 0.06), 0.06, sz * (l / 2 - 0.06)], { cast: false });
    mesh(b, rb(bw, 0.14, l, 0.03), M.hout, [0, 0.19, 0]);
    mesh(b, rb(bw - 0.08, 0.13, l - 0.1, 0.05), std(P.laken, { roughness: 0.95 }), [0, 0.32, 0.02]);
    const hv = new T.Shape();
    hv.moveTo(-bw / 2, 0);
    hv.lineTo(bw / 2, 0);
    hv.lineTo(bw / 2, 0.62);
    hv.quadraticCurveTo(bw / 2, 0.88, 0, 0.9);
    hv.quadraticCurveTo(-bw / 2, 0.88, -bw / 2, 0.62);
    hv.closePath();
    const st = new T.Path();
    for (let k = 0; k < 10; k++) {
      const a = (k * PI) / 5;
      const rr = k % 2 ? 0.04 : 0.09;
      const x = Math.sin(a) * rr;
      const y = 0.68 + Math.cos(a) * rr;
      if (k) st.lineTo(x, y);
      else st.moveTo(x, y);
    }
    hv.holes.push(st);
    const hg = new T.ExtrudeGeometry(hv, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
    hg.translate(0, 0, -0.03);
    mesh(b, hg, M.hout, [0, 0.0, -l / 2 + 0.03]);
    const vv = new T.Shape();
    vv.moveTo(-bw / 2, 0);
    vv.lineTo(bw / 2, 0);
    vv.lineTo(bw / 2, 0.36);
    vv.quadraticCurveTo(0, 0.46, -bw / 2, 0.36);
    vv.closePath();
    const vg = new T.ExtrudeGeometry(vv, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
    vg.translate(0, 0, -0.025);
    mesh(b, vg, M.hout, [0, 0, l / 2 - 0.025]);
    mesh(b, rb(0.56, 0.1, 0.28, 0.05), std(P.kussen, { roughness: 0.95 }), [0, 0.435, -l / 2 + 0.24], { rot: [0.18, 0, 0], cast: false });
    const qm = voor(nieuwStd({ color: 0xffffff, map: tex.quilt(), roughness: 0.9, side: T.DoubleSide }), 2);
    const dm = new T.Mesh(dekenGeo(bw - 0.06, 0.8, 0.1, 0.03), qm);
    dm.position.set(0, 0.405, 0.2);
    dm.castShadow = true;
    dm.receiveShadow = true;
    b.add(dm);
    mesh(b, rb(bw - 0.02, 0.03, 0.1, 0.012), voor(std(P.laken, { roughness: 0.95 }), 2), [0, 0.405, -0.25], { cast: false });
    blob(b, 0, 0, bw + 0.5, l + 0.4, 0.5);
    return b;
  }

  function maakNachtkastje(M: M): THREE.Group {
    const n = new T.Group();
    const verf = std('#d6ccb8', { roughness: 0.7 });
    mesh(n, rb(0.5, 0.44, 0.4, 0.03), verf, [0, 0.27, 0]);
    mesh(n, rb(0.56, 0.045, 0.46, 0.015), M.hout, [0, 0.51, 0]);
    const voetje = rb(0.05, 0.06, 0.05, 0.01);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(n, voetje, M.hout, [sx * 0.2, 0.03, sz * 0.15], { cast: false });
    mesh(n, rb(0.42, 0.15, 0.04, 0.01), voor(std('#e4dccb', { roughness: 0.7 }), 2), [0, 0.37, 0.205], { cast: false });
    mesh(n, new T.SphereGeometry(0.024, 10, 8), M.messing, [0, 0.37, 0.235], { cast: false });
    const boek = new T.Group();
    boek.position.set(-0.1, 0.533, 0.03);
    boek.rotation.y = 0.35;
    n.add(boek);
    mesh(boek, rb(0.24, 0.045, 0.18, 0.008), std('#7d8fa3', { roughness: 0.8 }), [0, 0.0225, 0], { cast: false });
    mesh(boek, rb(0.23, 0.028, 0.168, 0.004), std('#f1eadb', { roughness: 0.9 }), [0.018, 0.0225, 0], { cast: false });
    mesh(boek, new T.PlaneGeometry(0.02, 0.1), std('#b5523f', { roughness: 0.8, side: T.DoubleSide }), [0.05, -0.025, 0.1], { cast: false });
    const wk = new T.Group();
    wk.position.set(0.14, 0.533, -0.02);
    wk.rotation.y = -0.3;
    n.add(wk);
    const wkMat = std('#9fb3a6', { roughness: 0.45 });
    mesh(wk, new T.CylinderGeometry(0.075, 0.075, 0.05, 24), wkMat, [0, 0.09, 0], { rot: [PI / 2, 0, 0], cast: false });
    mesh(wk, new T.CircleGeometry(0.062, 24), voor(nieuwStd({ map: tex.wekker(), roughness: 0.5 }), 3), [0, 0.09, 0.027], { cast: false });
    const belGeo = new T.SphereGeometry(0.03, 12, 8, 0, PI * 2, 0, PI / 2);
    const pootGeo = new T.CylinderGeometry(0.008, 0.008, 0.03, 6);
    for (const s of [-1, 1]) {
      mesh(wk, belGeo, M.messing, [s * 0.05, 0.16, 0], { rot: [0, 0, -s * 0.5], cast: false });
      mesh(wk, pootGeo, M.messing, [s * 0.045, 0.012, 0], { cast: false });
    }
    blob(n, 0, 0, 0.85, 0.75, 0.45);
    return n;
  }

  function maakBoekenplank(M: M, aantal?: number): THREE.Group {
    const p = new T.Group();
    const L = 1.1;
    mesh(p, rb(L, 0.04, 0.19, 0.012), M.hout, [0, 0, 0.095]);
    for (const s of [-1, 1]) {
      const sh = new T.Shape();
      sh.moveTo(0, 0);
      sh.lineTo(0.16, 0);
      sh.quadraticCurveTo(0.04, -0.03, 0, -0.16);
      sh.closePath();
      const bg = new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false });
      bg.translate(0, 0, -0.015);
      mesh(p, bg, M.hout, [s * (L / 2 - 0.12), -0.02, 0.0], { rot: [0, -PI / 2, 0], cast: false });
    }
    const kl = ['#7d8fa3', '#c6a197', '#a8b7a9', '#d2b48c', '#8a6f9e', '#b07f7b', '#6f8a86', '#e6dccb', '#9a7b5c'];
    const n = aantal || 9;
    const im = instanced(rb(1, 1, 1, 0.08), std(0xffffff, { roughness: 0.82 }), n);
    const o = new T.Object3D();
    const r = rng(55);
    let x = -L / 2 + 0.1;
    for (let i = 0; i < n; i++) {
      const hb = 0.17 + r() * 0.1;
      const db = 0.035 + r() * 0.03;
      const dd = 0.12 + r() * 0.04;
      const leun = i === n - 3 ? 0.28 : 0;
      o.position.set(x + db / 2 + (leun ? 0.04 : 0), 0.02 + hb / 2 - (leun ? 0.01 : 0), 0.09);
      o.rotation.set(0, 0, -leun);
      o.scale.set(db, hb, dd);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, new T.Color(kl[i % kl.length]));
      x += db + 0.004 + (leun ? 0.06 : 0);
    }
    im.castShadow = true;
    im.receiveShadow = true;
    p.add(im);
    mesh(p, new T.CylinderGeometry(0.055, 0.042, 0.09, 16), std('#c98f72', { roughness: 0.85 }), [L / 2 - 0.13, 0.065, 0.1], { cast: false });
    const blad = std('#7f9a7a', { roughness: 0.8 });
    const bladGeo = new T.SphereGeometry(0.035, 8, 6);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2;
      const bl = mesh(p, bladGeo, blad, [L / 2 - 0.13 + Math.cos(a) * 0.03, 0.14 + (i % 2) * 0.03, 0.1 + Math.sin(a) * 0.03], { cast: false });
      bl.scale.set(0.6, 1.5, 0.6);
      bl.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    }
    const boot = new T.Group();
    boot.position.set(x + 0.12, 0.02, 0.1);
    p.add(boot);
    const romp = new T.Shape();
    romp.moveTo(-0.1, 0.04);
    romp.lineTo(0.1, 0.04);
    romp.lineTo(0.07, 0);
    romp.lineTo(-0.07, 0);
    romp.closePath();
    const rg = new T.ExtrudeGeometry(romp, { depth: 0.05, bevelEnabled: false });
    rg.translate(0, 0, -0.025);
    mesh(boot, rg, std('#8ea2b6', { roughness: 0.7 }), [0, 0, 0], { cast: false });
    const zeil = new T.Shape();
    zeil.moveTo(0, 0);
    zeil.lineTo(0, 0.14);
    zeil.lineTo(0.08, 0.01);
    zeil.closePath();
    mesh(boot, new T.ShapeGeometry(zeil), std('#efe6d4', { roughness: 0.9, side: T.DoubleSide }), [-0.01, 0.05, 0], { cast: false });
    return p;
  }

  function maakSchilderij(): THREE.Group {
    const s = new T.Group();
    const lv = rechthoek(-0.36, -0.28, 0.36, 0.28);
    lv.holes.push(gat(-0.3, -0.22, 0.3, 0.22));
    const lg = new T.ExtrudeGeometry(lv, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
    mesh(s, lg, hout(HOUT_LICHT, { tex: { seed: 3 } }), [0, 0, 0.0], { cast: false });
    mesh(s, new T.PlaneGeometry(0.61, 0.45), nieuwStd({ map: tex.schilderij(), roughness: 0.9 }), [0, 0, 0.02], { cast: false });
    return s;
  }

  function maakVlaggetjes(punten: V3[], kleuren: string[]): THREE.Group {
    const g = new T.Group();
    const curve = new T.CatmullRomCurve3(punten.map((p) => new T.Vector3(p[0], p[1], p[2])));
    mesh(g, new T.TubeGeometry(curve, 48, 0.007, 5, false), std('#8a7a68', { roughness: 0.9 }), null, { cast: false });
    const n = 15;
    const sh = new T.Shape();
    sh.moveTo(-0.08, 0);
    sh.lineTo(0.08, 0);
    sh.lineTo(0, -0.17);
    sh.closePath();
    const im = instanced(new T.ShapeGeometry(sh), std(0xffffff, { roughness: 0.9, side: T.DoubleSide }), n);
    const o = new T.Object3D();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const p = curve.getPointAt(t);
      const d = curve.getTangentAt(t);
      o.position.copy(p);
      o.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.6);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, new T.Color(kleuren[i % kleuren.length]));
    }
    im.castShadow = false;
    im.receiveShadow = true;
    g.add(im);
    return g;
  }

  type Blok = [number, number, number, number, number?];
  function maakBlokken(lijst: Blok[]): THREE.InstancedMesh {
    const kl = ['#c6837a', '#d4b37c', '#8ea9b9', '#9fb59a', '#c9a8b8', '#e6dccb'];
    const im = instanced(rb(1, 1, 1, 0.12), hout('#ffffff', { tex: { seed: 12 } }), lijst.length);
    const o = new T.Object3D();
    lijst.forEach((b, i) => {
      o.position.set(b[0], b[1] + b[3] / 2, b[2]);
      o.rotation.set(0, b[4] || 0, 0);
      o.scale.set(b[3], b[3], b[3]);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, new T.Color(kl[i % kl.length]));
    });
    im.castShadow = true;
    im.receiveShadow = true;
    return im;
  }

  function blokjes(par: THREE.Object3D, x: number, y: number, z: number, lijst: Blok[]): THREE.Group {
    const grp = new T.Group();
    grp.position.set(x, y, z);
    par.add(grp);
    grp.add(maakBlokken(lijst));
    blob(grp, 0.0, 0.0, 0.85, 0.7, 0.45, 0.004);
    return grp;
  }

  function maakRingpiramide(M: M): THREE.Group {
    const r = new T.Group();
    mesh(r, new T.CylinderGeometry(0.16, 0.17, 0.05, 24), M.houtLicht, [0, 0.025, 0]);
    mesh(r, new T.CylinderGeometry(0.022, 0.022, 0.42, 10), M.houtLicht, [0, 0.25, 0], { cast: false });
    const kl = ['#c6837a', '#d4b37c', '#9fb59a', '#8ea9b9', '#b9a6c0'];
    for (let i = 0; i < 5; i++) {
      const rr = 0.13 - i * 0.02;
      mesh(r, new T.TorusGeometry(rr, 0.035 - i * 0.002, 10, 24), std(kl[i] as string, { roughness: 0.5 }), [0, 0.085 + i * 0.065, 0], { rot: [PI / 2, 0, 0], cast: i < 2 });
    }
    mesh(r, new T.SphereGeometry(0.045, 14, 10), std('#c6837a', { roughness: 0.5 }), [0, 0.47, 0], { cast: false });
    blob(r, 0, 0, 0.5, 0.5, 0.45);
    return r;
  }

  function maakKist(M: M): THREE.Group {
    const k = new T.Group();
    const verf = std('#9fb3a6', { roughness: 0.7 });
    mesh(k, rb(0.74, 0.04, 0.48, 0.01), M.hout, [0, 0.02, 0]);
    const greepMat = std('#5b4c40', { roughness: 0.9 });
    for (const s of [-1, 1]) {
      mesh(k, rb(0.76, 0.36, 0.05, 0.015), verf, [0, 0.2, s * 0.24]);
      mesh(k, rb(0.05, 0.36, 0.5, 0.015), verf, [s * 0.36, 0.2, 0]);
      mesh(k, rb(0.14, 0.05, 0.06, 0.02), greepMat, [s * 0.36 + s * 0.012, 0.3, 0], { rot: [0, PI / 2, 0], cast: false });
    }
    mesh(k, rb(0.8, 0.04, 0.07, 0.015), M.hout, [0, 0.38, 0.24], { cast: false });
    mesh(k, rb(0.8, 0.04, 0.07, 0.015), M.hout, [0, 0.38, -0.24], { cast: false });
    const trommel = new T.Group();
    trommel.position.set(-0.16, 0.33, 0.02);
    trommel.rotation.set(0.35, 0, 0.25);
    k.add(trommel);
    mesh(trommel, new T.CylinderGeometry(0.11, 0.11, 0.12, 22), std('#c6837a', { roughness: 0.6 }), [0, 0, 0], { cast: false });
    mesh(trommel, new T.CylinderGeometry(0.108, 0.108, 0.125, 22, 1, true), std('#efe6d4', { roughness: 0.6, side: T.DoubleSide }), [0, 0, 0], { cast: false }).scale.set(1.01, 0.2, 1.01);
    mesh(k, rb(0.13, 0.13, 0.13, 0.02), hout('#d4b37c', { tex: { seed: 12 } }), [0.14, 0.34, -0.06], { rot: [0.25, 0.5, 0.15], cast: false });
    mesh(k, new T.CylinderGeometry(0.012, 0.012, 0.34, 6), M.houtLicht, [0.2, 0.42, 0.08], { rot: [0.5, 0, -0.55], cast: false });
    mesh(k, new T.SphereGeometry(0.03, 10, 8), M.houtLicht, [0.29, 0.53, 0.16], { cast: false });
    blob(k, 0, 0, 1.15, 0.85, 0.5);
    return k;
  }

  function maakSloffen(): THREE.Group {
    const s = new T.Group();
    const m = std('#b9a6c0', { roughness: 0.95 });
    for (const [x, z, a] of [
      [-0.07, 0, 0.15],
      [0.08, 0.05, -0.1],
    ] as const) {
      mesh(s, rb(0.11, 0.035, 0.24, 0.017), m, [x, 0.0175, z], { rot: [0, a, 0], cast: false });
      const k = mesh(s, new T.SphereGeometry(0.06, 12, 8, 0, PI * 2, 0, PI / 2), m, [x + Math.sin(a) * 0.06, 0.03, z + Math.cos(a) * 0.06], { cast: false });
      k.scale.set(0.95, 0.7, 1.1);
    }
    blob(s, 0, 0, 0.45, 0.45, 0.35);
    return s;
  }

  function maakMuizengat(): THREE.Group {
    const s = new T.Shape();
    s.moveTo(-0.07, 0);
    s.lineTo(0.07, 0);
    s.lineTo(0.07, 0.05);
    s.absarc(0, 0.05, 0.07, 0, PI, false);
    s.closePath();
    const g = new T.Group();
    mesh(g, new T.ShapeGeometry(s, 16), voor(std(0x1b1410, { roughness: 1 }), 3), [0, 0.004, 0], { cast: false, receive: false });
    return g;
  }

  function maakSchakelaar(): THREE.Group {
    const s = new T.Group();
    mesh(s, rb(0.11, 0.16, 0.04, 0.01), std('#f1ebdf', { roughness: 0.5 }), [0, 0, 0.02], { cast: false });
    mesh(s, rb(0.035, 0.06, 0.03, 0.008), std('#d9cfbd', { roughness: 0.5 }), [0, 0.012, 0.045], { rot: [0.3, 0, 0], cast: false });
    return s;
  }

  function maakKapstok(M: M): THREE.Group {
    const k = new T.Group();
    mesh(k, rb(0.7, 0.08, 0.04, 0.015), M.hout, [0, 0, 0.02], { cast: false });
    const haakGeo = new T.CylinderGeometry(0.014, 0.014, 0.09, 8);
    const knopGeo = new T.SphereGeometry(0.022, 10, 8);
    for (const x of [-0.22, 0, 0.22]) {
      mesh(k, haakGeo, M.messing, [x, 0, 0.08], { rot: [PI / 2 - 0.3, 0, 0], cast: false });
      mesh(k, knopGeo, M.messing, [x, 0.012, 0.125], { cast: false });
    }
    const sj = std('#c6a197', { roughness: 0.95, side: T.DoubleSide });
    const sg = G(new T.PlaneGeometry(0.1, 0.62, 2, 12));
    const p = sg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const t = (y + 0.31) / 0.62;
      p.setZ(i, 0.11 - Math.pow(1 - t, 2) * 0.06 + Math.sin(t * 9) * 0.008);
    }
    sg.computeVertexNormals();
    mesh(k, sg, sj, [-0.22, -0.3, 0], { cast: false });
    mesh(k, new T.TorusGeometry(0.045, 0.02, 8, 16), sj, [-0.22, 0.0, 0.1], { rot: [0, PI / 2, 0], cast: false });
    const rz = new T.Group();
    rz.position.set(0.15, -0.2, 0.1);
    rz.rotation.z = 0.08;
    k.add(rz);
    mesh(rz, rb(0.26, 0.3, 0.13, 0.06), std('#8ea2b6', { roughness: 0.85 }), [0, 0, 0], { cast: false });
    const klep = std('#7d91a5', { roughness: 0.85 });
    mesh(rz, rb(0.2, 0.13, 0.05, 0.04), klep, [0, -0.07, 0.075], { cast: false });
    mesh(rz, rb(0.24, 0.06, 0.14, 0.03), klep, [0, 0.13, 0.01], { rot: [0.2, 0, 0], cast: false });
    mesh(rz, new T.TorusGeometry(0.04, 0.008, 6, 14, PI), std('#5b4c40'), [0, 0.17, -0.02], { cast: false });
    return k;
  }

  function maakVensterbankDingen(): THREE.Group {
    const v = new T.Group();
    mesh(v, new T.CylinderGeometry(0.05, 0.04, 0.08, 14), std('#c98f72', { roughness: 0.85 }), [0, 0.04, 0], { cast: false });
    const cac = std('#7f9a7a', { roughness: 0.75 });
    const c1 = mesh(v, new T.SphereGeometry(0.04, 12, 10), cac, [0, 0.14, 0], { cast: false });
    c1.scale.set(1, 1.8, 1);
    const c2 = mesh(v, new T.SphereGeometry(0.022, 10, 8), cac, [0.04, 0.15, 0], { cast: false });
    c2.scale.set(1, 1.6, 1);
    mesh(v, new T.SphereGeometry(0.012, 8, 6), std('#d2ada1'), [0, 0.215, 0], { cast: false });
    return v;
  }

  function vloerkleed(par: THREE.Object3D, x: number, z: number, bw: number, d: number): THREE.Mesh {
    const top = achter(nieuwStd({ color: 0xffffff, map: tex.kleed(), roughness: 0.95 }), 2);
    const zij = std(P.kleedRand, { roughness: 0.95 });
    return mesh(par, new T.BoxGeometry(bw, 0.018, d), [zij, zij, top, zij, zij, zij], [x, 0.009, z], { cast: false });
  }
  function ovaalkleed(par: THREE.Object3D, x: number, z: number, rx: number, rz: number, kleur: string, rand: string): THREE.Mesh {
    const top = achter(nieuwStd({ color: 0xffffff, map: tex.ovaal(kleur, rand, kleur + rand), roughness: 0.95 }), 2);
    const zij = std(rand, { roughness: 0.95 });
    const m = mesh(par, new T.CylinderGeometry(1, 1, 0.018, 72), [zij, top, zij], [x, 0.009, z], { cast: false });
    m.scale.set(rx, 1, rz);
    return m;
  }

  /** De onzichtbare rest van de kamer (voorwand, rechterwand, plafond): alleen zichtbaar in de weerspiegelingen. */
  function maakOmhulsel(g: THREE.Group): THREE.Mesh {
    const niets = basis({ visible: false });
    const wand = std('#d8cdb8', { roughness: 0.95, side: T.BackSide });
    const plafond = std('#ebe3d2', { roughness: 0.95, side: T.BackSide });
    const m = new T.Mesh(G(new T.BoxGeometry(8.6, 2.9, 6.8)), [wand, niets, plafond, niets, wand, niets]);
    m.position.set(-3.3 + 4.3, 1.45, 3.4);
    m.visible = false;
    m.castShadow = false;
    m.receiveShadow = false;
    g.add(m);
    return m;
  }

  /** Een wit laken tegen de achterwand, aan een stok met wasknijpers (de schaduwopdracht). */
  function laken(g: THREE.Group, M: M): THREE.Mesh {
    const B = 3.96;
    const Hl = 2.42;
    const y0 = 0.04;
    const geo = G(new T.PlaneGeometry(B, Hl, 48, 16));
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const rand = Math.max(0, (Math.abs(x) - 1.86) / 0.12);
      const top = Math.max(0, (y - (Hl / 2 - 0.1)) / 0.1);
      p.setZ(i, rand * rand * 0.03 * (0.6 + 0.4 * Math.sin(y * 7)) + top * 0.012 * (1 - Math.cos(x * 9.5)));
    }
    geo.computeVertexNormals();
    const m = new T.Mesh(geo, nieuwStd({ color: P.schermLaken, map: tex.laken(), roughness: 0.95 }));
    m.position.set(0, y0 + Hl / 2, 0.02);
    m.receiveShadow = true;
    m.castShadow = false;
    m.userData.scherm = true;
    g.add(m);
    const yr = y0 + Hl + 0.03;
    mesh(g, new T.CylinderGeometry(0.024, 0.024, B + 0.36, 12), M.houtLicht, [0, yr, 0.06], { rot: [0, 0, PI / 2], cast: false });
    for (const s of [-1, 1]) {
      mesh(g, new T.SphereGeometry(0.04, 12, 10), M.houtLicht, [s * (B / 2 + 0.2), yr, 0.06], { cast: false });
      mesh(g, rb(0.05, 0.1, 0.08, 0.012), M.messing, [s * (B / 2 + 0.08), yr - 0.02, 0.03], { cast: false });
    }
    const kn = instanced(rb(1, 1, 1, 0.2), std('#d8b88a', { roughness: 0.7 }), 7);
    const o = new T.Object3D();
    for (let i = 0; i < 7; i++) {
      o.position.set(-B / 2 + 0.1 + (i * (B - 0.2)) / 6, yr - 0.04, 0.06);
      o.scale.set(0.035, 0.11, 0.035);
      o.rotation.set(0, 0, (i % 2 ? 1 : -1) * 0.05);
      o.updateMatrix();
      kn.setMatrixAt(i, o.matrix);
    }
    kn.castShadow = false;
    g.add(kn);
    return m;
  }

  /** Het decor (LK.decor.k): de kamer, met de versiering per taak. `envSterkte` dempt de glans van het decor (zoals LK.envSterkte). */
  function decor(taak: Taak, envSterkte: number): { scherm: THREE.Mesh; versiering: THREE.Group } {
    const root = ctx.root;
    const g = new T.Group();
    root.add(g);
    const vers = new T.Group();
    root.add(vers);
    huidigeVers = vers;
    omhulsel = null;
    const M = maakMaterialen(taak);
    const kamer = bouwKamer(g, M, taak);
    let scherm = kamer.achter;
    if (taak !== 'spiegel') gordijnen(vers, M);
    const zet = <O extends THREE.Object3D>(o: O, x: number, y: number, z: number, ry?: number): O => {
      o.position.set(x, y, z);
      if (ry) o.rotation.y = ry;
      vers.add(o);
      return o;
    };
    zet(maakVensterbankDingen(), -3.2, RAAM.y0 + 0.005, RAAM.z0 + 0.32);
    zet(maakSchakelaar(), -3.3, 1.2, 4.58, PI / 2);
    if (taak === 'spiegel') {
      ovaalkleed(vers, 0.2, 1.95, 2.3, 1.38, '#7b8ea4', '#e3d6bd');
      zet(maakBed(M), -2.6, 0, 4.12, PI / 2);
      zet(maakNachtkastje(M), -3.0, 0, 3.12, PI / 2);
      zet(maakBoekenplank(M), 1.9, 1.3, 0.0);
      zet(maakSchilderij(), -1.9, 1.4, 0.0);
      zet(maakVlaggetjes(VLAGLIJN, VLAG), 0, 0, 0);
      zet(maakRingpiramide(M), 3.22, 0, 0.42);
      zet(maakKist(M), 2.4, 0, 4.2, -0.15);
      blokjes(vers, 1.0, 0, 4.05, [
        [-0.05, 0, -0.1, 0.16, 0.2],
        [0.18, 0, 0, 0.16, -0.3],
        [0.05, 0.16, -0.05, 0.16, 0.6],
        [-0.4, 0, 0.2, 0.14, 0.9],
      ]);
    } else {
      if (taak === 'schaduw') {
        scherm = laken(g, M);
        const kh = 0.018;
        ovaalkleed(vers, -2.35, 3.95, 0.95, 0.72, '#8796a8', '#ddd0b6');
        zet(maakKist(M), -2.75, kh, 4.15, 0.45);
        blokjes(vers, -1.98, kh, 4.25, [
          [0.03, 0, 0, 0.17, 0.3],
          [-0.17, 0, 0.11, 0.17, -0.2],
          [-0.07, 0.17, 0.05, 0.17, 0.7],
          [0.23, 0, -0.27, 0.15, 0.5],
        ]);
        zet(maakSloffen(), 2.12, 0, 1.3, 0.3);
        zet(maakRingpiramide(M), -2.88, 0, 2.95);
      } else {
        vloerkleed(vers, 0, 2.25, 5.9, 1.95);
        zet(maakVlaggetjes(VLAGLIJN, VLAG), 0, 0, 0);
        zet(maakKist(M), -2.75, 0, 4.15, 0.45);
        zet(maakRingpiramide(M), -2.95, 0, 0.5);
        omhulsel = maakOmhulsel(g);
      }
      zet(maakBed(M), 2.86, 0, 0.74);
      zet(maakNachtkastje(M), 1.98, 0, 0.29);
      zet(maakBoekenplank(M), 2.86, 1.62, 0.0);
      zet(maakSchilderij(), -3.3, 1.72, 0.46, PI / 2);
      zet(maakKapstok(M), -3.3, 1.62, 4.08, PI / 2);
      zet(maakMuizengat(), -3.248, 0, 2.3, PI / 2);
    }
    // LK.envSterkte: de glans van het decor gedempt (alleen materialen met een omgevingskaart, elk één keer)
    if (envSterkte !== 1) {
      const gedaan = new Set<Mat>();
      for (const groep of [g, vers]) {
        groep.traverse((o) => {
          const m = (o as THREE.Mesh).material as Mat | Mat[] | undefined;
          for (const x of m ? (Array.isArray(m) ? m : [m]) : []) {
            const s = x as THREE.MeshStandardMaterial;
            if (gedaan.has(x) || !s.envMap) continue;
            gedaan.add(x);
            s.envMapIntensity *= envSterkte;
          }
        });
      }
    }
    ctx.zetVersiering(vers);
    return { scherm, versiering: vers };
  }

  // ───────────────────────── voorwerpen (lk-kleuter.js r. 723-1018) ─────────────────────────
  const env = w.staat.env;
  const grijsPeer = () => std(0x8d929c, { roughness: 0.3, metalness: 0.1 });
  type Bron = THREE.Group & { userData: { zet(aan: boolean): void; aan: boolean } };

  function lampje(): Bron {
    const g = new T.Group() as Bron;
    const h = hout(HOUT_LICHT, { tex: { seed: 15 } });
    const messing = std(0xc9a35a, { metalness: 0.75, roughness: 0.32, envMap: env, envMapIntensity: 0.12 });
    mesh(g, new T.CylinderGeometry(0.14, 0.17, 0.06, 32), h, [0, 0.03, 0], { cast: false });
    mesh(g, new T.CylinderGeometry(0.08, 0.1, 0.03, 24), h, [0, 0.075, 0], { cast: false });
    mesh(g, new T.CylinderGeometry(0.018, 0.018, 0.56, 12), messing, [0, 0.36, 0]);
    mesh(g, new T.CylinderGeometry(0.032, 0.032, 0.06, 16), std(0x3a3430, { roughness: 0.5 }), [0, 0.64, 0], { cast: false });
    const uitMat = grijsPeer();
    const aanMat = gloei(0xfff1c4);
    const peer = mesh(g, new T.SphereGeometry(0.06, 20, 16), uitMat, [0, 0.705, 0], { cast: false, receive: false });
    peer.scale.set(1, 1.15, 1);
    const kapMat = nieuwStd({ color: 0xffffff, map: tex.kap(), roughness: 0.9, side: T.DoubleSide, emissive: 0x000000, emissiveMap: tex.kap() });
    mesh(g, new T.CylinderGeometry(0.135, 0.25, 0.3, 40, 1, true), kapMat, [0, 0.72, 0], { cast: false });
    const bies = std('#b07f7b', { roughness: 0.8 });
    mesh(g, new T.TorusGeometry(0.25, 0.008, 6, 40), bies, [0, 0.572, 0], { rot: [PI / 2, 0, 0], cast: false });
    mesh(g, new T.TorusGeometry(0.135, 0.007, 6, 32), bies, [0, 0.868, 0], { rot: [PI / 2, 0, 0], cast: false });
    mesh(g, new T.CylinderGeometry(0.003, 0.003, 0.16, 4), messing, [0.09, 0.52, 0.05], { cast: false });
    mesh(g, new T.SphereGeometry(0.016, 10, 8), h, [0.09, 0.44, 0.05], { cast: false });
    const { licht, sterkte } = punt(0xffd58a, 1.4, DEMPING.lampje);
    licht.position.set(0, 0.705, 0);
    licht.userData.protoSterkte = 1.4;
    if (dInst.puntSchaduw > 0) {
      licht.castShadow = true;
      licht.shadow.mapSize.set(dInst.puntSchaduw, dInst.puntSchaduw);
      licht.shadow.camera.near = 0.12;
      licht.shadow.camera.far = 8;
      licht.shadow.bias = -0.002;
      licht.shadow.normalBias = 0.025;
      licht.shadow.radius = 3;
      schaduwWeg(licht);
    }
    g.add(licht);
    blob(g, 0, 0, 0.55, 0.55, 0.45, BLOB_Y);
    g.userData = {
      aan: false,
      zet(aan: boolean) {
        this.aan = aan;
        licht.intensity = aan ? sterkte : 0;
        peer.material = aan ? aanMat : uitMat;
        kapMat.emissive.set(aan ? 0xb07a3a : 0x000000);
        kapMat.emissiveIntensity = aan ? 0.9 : 0;
        zetBron(licht, aan);
        versie++;
      },
    };
    g.userData.zet(false);
    return g;
  }

  function kaars(): Bron {
    const g = new T.Group() as Bron;
    const email = std('#7f98b3', { roughness: 0.35, envMap: env, envMapIntensity: 0.08, side: T.DoubleSide });
    const schotel = (
      [
        [0, 0],
        [0.12, 0],
        [0.15, 0.008],
        [0.172, 0.034],
        [0.168, 0.042],
        [0.145, 0.022],
        [0.06, 0.02],
        [0, 0.02],
      ] as const
    ).map((q) => new T.Vector2(q[0], q[1]));
    mesh(g, new T.LatheGeometry(schotel, 40), email, [0, 0, 0], { cast: false, receive: false });
    mesh(g, new T.TorusGeometry(0.17, 0.006, 6, 40), std('#efe6d4', { roughness: 0.4 }), [0, 0.04, 0], { rot: [PI / 2, 0, 0], cast: false });
    mesh(g, new T.TorusGeometry(0.04, 0.012, 8, 18, PI * 1.3), email, [0.2, 0.03, 0], { rot: [PI / 2, 0, -PI * 0.65], cast: false });
    const was = std('#f3ead6', { roughness: 0.55, emissive: 0x000000, side: T.DoubleSide });
    const kp = (
      [
        [0, 0.02],
        [0.056, 0.02],
        [0.056, 0.3],
        [0.052, 0.316],
        [0.04, 0.312],
        [0.02, 0.306],
        [0, 0.305],
      ] as const
    ).map((q) => new T.Vector2(q[0], q[1]));
    mesh(g, new T.LatheGeometry(kp, 32), was, [0, 0, 0], { cast: false });
    const druppel = mesh(g, new T.SphereGeometry(0.014, 10, 8), was, [0.05, 0.27, 0.025], { cast: false });
    druppel.scale.set(1, 3, 1);
    mesh(g, new T.CylinderGeometry(0.004, 0.005, 0.04, 6), std(0x2a2420, { roughness: 0.9 }), [0, 0.324, 0], { cast: false });
    const vp: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      vp.push(new T.Vector2(Math.max(0.0005, 0.034 * Math.pow(Math.sin(PI * Math.min(1, t * 1.15)), 0.75) * (1 - 0.55 * t)), t * 0.14));
    }
    const vlam = new T.Group();
    vlam.position.set(0, 0.33, 0);
    g.add(vlam);
    const buiten = new T.Mesh(G(new T.LatheGeometry(vp, 20)), basis({ color: 0xff9a36, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }));
    buiten.renderOrder = 3;
    vlam.add(buiten);
    const kern = new T.Mesh(G(new T.LatheGeometry(vp, 16)), gloei(0xfff3c8));
    kern.scale.set(0.55, 0.6, 0.55);
    kern.position.y = 0.006;
    vlam.add(kern);
    const { licht, sterkte } = punt(0xffa64d, 0.9, DEMPING.kaars);
    licht.position.set(0, 0.42, 0);
    licht.userData.protoSterkte = 0.9;
    g.add(licht);
    blob(g, 0, 0, 0.5, 0.5, 0.4, BLOB_Y);
    g.userData = {
      aan: false,
      zet(aan: boolean) {
        this.aan = aan;
        vlam.visible = aan;
        licht.intensity = aan ? sterkte : 0;
        was.emissive.set(aan ? 0x5a3412 : 0x000000);
        zetBron(licht, aan);
        versie++;
      },
    };
    g.userData.zet(false);
    return g;
  }

  function zaklampKlein(): Bron {
    const g = new T.Group() as Bron;
    const y = 0.085;
    const lijf = std('#2f62d8', { roughness: 0.35, envMap: env, envMapIntensity: 0.06 });
    const rubber = std(0x2b2d33, { roughness: 0.85 });
    const chroom = std(0xd5dbe2, { metalness: 0.9, roughness: 0.25, envMap: env, envMapIntensity: 0.12 });
    mesh(g, new T.CylinderGeometry(0.058, 0.058, 0.24, 28), lijf, [0.04, y, 0], { rot: [0, 0, PI / 2], cast: false });
    mesh(g, new T.CylinderGeometry(0.085, 0.06, 0.1, 32), lijf, [-0.13, y, 0], { rot: [0, 0, PI / 2], cast: false });
    mesh(g, new T.TorusGeometry(0.08, 0.012, 10, 32), chroom, [-0.18, y, 0], { rot: [0, PI / 2, 0], cast: false });
    const ringGeo = new T.TorusGeometry(0.059, 0.008, 6, 24);
    for (let i = 0; i < 3; i++) mesh(g, ringGeo, rubber, [0.05 + i * 0.035, y, 0], { rot: [0, PI / 2, 0], cast: false });
    mesh(g, new T.CylinderGeometry(0.06, 0.06, 0.03, 24), rubber, [0.175, y, 0], { rot: [0, 0, PI / 2], cast: false });
    mesh(g, new T.TorusGeometry(0.025, 0.006, 6, 14), rubber, [0.205, y, 0], { rot: [0, 0, 0], cast: false });
    mesh(g, rb(0.06, 0.03, 0.07, 0.01), rubber, [0.15, 0.015, 0], { cast: false });
    mesh(g, rb(0.06, 0.03, 0.036, 0.01), std('#e76f51', { roughness: 0.45 }), [-0.01, y + 0.06, 0], { cast: false });
    const uitMat = voor(std(0x8a97a8, { roughness: 0.15, metalness: 0.3, envMap: env, envMapIntensity: 0.1 }), 3);
    // een eigen gloeimateriaal: voor() verandert het, en dat mag het gedeelde niet raken
    const aanMat = voor(basis({ color: 0xfff4d6, toneMapped: false }), 3);
    const lens = mesh(g, new T.CircleGeometry(0.07, 32), uitMat, [-0.182, y, 0], { rot: [0, -PI / 2, 0], cast: false, receive: false });
    const neer = Math.tan((8 * PI) / 180);
    const d = DEMPING.zaklampKlein;
    const sterkte = 2.3 * LICHT * d.s;
    const sp = new T.SpotLight(0xfff1c9, 0, d.D, 0.42, 0.45, d.k);
    sp.position.set(-0.2, y, 0);
    sp.userData.protoSterkte = 2.3;
    sp.castShadow = true;
    sp.shadow.mapSize.set(dInst.spotSchaduwKlein, dInst.spotSchaduwKlein);
    sp.shadow.camera.near = 0.05;
    sp.shadow.camera.far = 9;
    sp.shadow.bias = -0.0008;
    sp.shadow.normalBias = 0.02;
    schaduwWeg(sp);
    const doel = new T.Object3D();
    doel.position.set(-0.2 - 3, y - 3 * neer, 0);
    g.add(doel);
    sp.target = doel;
    g.add(sp);
    const bundel = w.bundel({ lengte: 0.75, hoek: 0.4, sterkte: 0.3, kleur: 0xfff1c9 });
    bundel.raycast = () => {};
    bundel.position.set(-0.19, y, 0);
    bundel.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(-1, -neer, 0).normalize());
    bundel.visible = false;
    g.add(bundel);
    blob(g, -0.02, 0, 0.5, 0.26, 0.45, BLOB_Y);
    g.userData = {
      aan: false,
      zet(aan: boolean) {
        this.aan = aan;
        sp.intensity = aan ? sterkte : 0;
        lens.material = aan ? aanMat : uitMat;
        bundel.visible = aan;
        zetBron(sp, aan);
        versie++;
      },
    };
    g.userData.zet(false);
    return g;
  }

  function vormUV<X extends THREE.BufferGeometry>(geo: X, rx: number, ry: number): X {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / rx + 1) / 2, (p.getY(i) / ry + 1) / 2);
    uv.needsUpdate = true;
    return geo;
  }
  /** Twee schuine lichtstrepen die alleen verschijnen als er licht op het glas valt. */
  function glansStreep(par: THREE.Object3D, geo: THREE.BufferGeometry, pos: V3, n0: THREE.Vector3, sterkte: number): THREE.Mesh {
    const mat = basis({ map: tex.streep(), color: 0xfff6e0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
    const m = new T.Mesh(G(geo), mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.renderOrder = 4;
    m.castShadow = false;
    m.receiveShadow = false;
    m.raycast = () => {};
    m.onBeforeRender = () => {
      if (KUBUS.bezig) {
        mat.opacity = 0;
        return;
      }
      m.getWorldPosition(_b);
      m.getWorldQuaternion(_q);
      _n.copy(n0).applyQuaternion(_q);
      mat.opacity = Math.min(0.9, lichtOp(_b, _n) * sterkte);
    };
    par.add(m);
    return m;
  }

  function spiegelKlein(): THREE.Group {
    const g = new T.Group();
    const sp = new T.Group();
    sp.rotation.y = -0.35;
    g.add(sp);
    const h = hout('#cf9a5e', { tex: { seed: 9 } });
    const rx = 0.19;
    const ry = 0.25;
    const yc = 0.37;
    const ov = new T.Shape();
    ov.absellipse(0, 0, rx + 0.04, ry + 0.04, 0, PI * 2, false, 0);
    const opening = new T.Path();
    opening.absellipse(0, 0, rx, ry, 0, PI * 2, true, 0);
    ov.holes.push(opening);
    const lg = new T.ExtrudeGeometry(ov, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 40 });
    lg.translate(0, 0, -0.0175);
    mesh(sp, lg, h, [0, yc, 0]);
    const glasVorm = new T.Shape();
    glasVorm.absellipse(0, 0, rx + 0.002, ry + 0.002, 0, PI * 2, false, 0);
    const glasGeo = G(vormUV(new T.ShapeGeometry(glasVorm, 40), rx, ry));
    const refl = reflector(glasGeo, 0xdfe6ee, dInst.spiegelKaart);
    if (refl) {
      refl.position.set(0, yc, 0.004);
      sp.add(refl);
    } else {
      const spiegelMat = nieuwStd({ color: 0xe6ecf3, metalness: 1, roughness: 0.04, envMap: env, envMapIntensity: 0.35 });
      const glas = mesh(sp, glasGeo, spiegelMat, [0, yc, 0.004], { cast: false, receive: false });
      weerspiegel(g, [glas], glas, dInst.kubusKaart);
    }
    glansStreep(sp, glasGeo, [0, yc, 0.007], new T.Vector3(0, 0, 1), 1.1);
    mesh(sp, new T.ShapeGeometry(glasVorm, 40), h, [0, yc, -0.008], { rot: [0, PI, 0], cast: false });
    const knop = std(0xc9a35a, { metalness: 0.7, roughness: 0.3, envMap: env, envMapIntensity: 0.3 });
    for (const s of [-1, 1]) {
      mesh(sp, rb(0.035, 0.42, 0.035, 0.01), h, [s * (rx + 0.065), 0.21, 0]);
      mesh(sp, new T.SphereGeometry(0.024, 12, 10), knop, [s * (rx + 0.045), yc, 0], { cast: false });
      mesh(sp, rb(0.07, 0.035, 0.22, 0.012), h, [s * (rx + 0.065), 0.0175, 0], { cast: false });
    }
    mesh(sp, rb(2 * rx + 0.13, 0.03, 0.03, 0.01), h, [0, 0.07, 0], { cast: false });
    blob(g, 0, 0, 0.75, 0.4, 0.4, BLOB_Y);
    return g;
  }

  function bal(): THREE.Group {
    const g = new T.Group();
    mesh(g, new T.TorusGeometry(0.08, 0.022, 10, 28), hout(HOUT_LICHT, { tex: { seed: 15 } }), [0, 0.022, 0], { rot: [PI / 2, 0, 0], cast: false });
    const balMat = nieuwStd({ color: 0xe9edf2, metalness: 1, roughness: 0.06, envMap: env, envMapIntensity: 0.25 });
    const b = mesh(g, new T.SphereGeometry(0.165, 48, 32), balMat, [0, 0.2, 0], { cast: true });
    const goud = nieuwStd({ color: 0xe0b45e, metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 0.25 });
    const band = mesh(g, new T.TorusGeometry(0.165, 0.009, 8, 48), goud, [0, 0.2, 0], { rot: [PI / 2, 0, 0], cast: false });
    mesh(g, new T.CylinderGeometry(0.034, 0.04, 0.045, 20), goud, [0, 0.37, 0], { cast: false });
    mesh(g, new T.TorusGeometry(0.02, 0.005, 8, 16), goud, [0, 0.405, 0], { cast: false });
    blob(g, 0, 0, 0.42, 0.42, 0.45, BLOB_Y);
    if (weerspiegel(g, [b, band], b, dInst.kubusKaart)) {
      balMat.envMapIntensity = 1;
      goud.envMapIntensity = 0.8;
    }
    return g;
  }

  function kast(): THREE.Group {
    const g = new T.Group();
    const verf = std('#d6e6dc', { roughness: 0.6 });
    const rand = hout(HOUT_LICHT, { tex: { seed: 27 } });
    for (const s of [-1, 1]) mesh(g, rb(0.05, 0.86, 0.7, 0.015), verf, [s * 0.425, 0.45, 0]);
    mesh(g, rb(0.92, 0.05, 0.72, 0.018), rand, [0, 0.875, 0]);
    mesh(g, rb(0.82, 0.05, 0.66, 0.012), verf, [0, 0.045, 0]);
    mesh(g, rb(0.82, 0.04, 0.64, 0.01), verf, [0, 0.46, 0]);
    mesh(g, rb(0.04, 0.8, 0.64, 0.01), verf, [0, 0.46, 0]);
    mesh(g, rb(0.82, 0.82, 0.03, 0.008), std('#e9e2d2', { roughness: 0.85 }), [0, 0.45, -0.33]);
    mesh(g, rb(0.86, 0.04, 0.04, 0.012), rand, [0, 0.02, 0.33], { cast: false });
    const kl = ['#e3b25c', '#d9796a', '#7fa6d4', '#8fbf86'];
    const bak = instanced(rb(1, 1, 1, 0.06), std(0xffffff, { roughness: 0.95 }), 4);
    const greep = instanced(rb(1, 1, 1, 0.3), voor(std(0x4a3d33, { roughness: 0.9 }), 3), 4);
    const o = new T.Object3D();
    (
      [
        [-0.2, 0.07],
        [0.2, 0.07],
        [-0.2, 0.485],
        [0.2, 0.485],
      ] as const
    ).forEach(([x, y], i) => {
      o.position.set(x, y + 0.15, 0.06);
      o.rotation.set(0, (i % 2 ? -1 : 1) * 0.04, 0);
      o.scale.set(0.34, 0.3, 0.52);
      o.updateMatrix();
      bak.setMatrixAt(i, o.matrix);
      bak.setColorAt(i, new T.Color(kl[i]));
      o.position.set(x, y + 0.24, 0.327);
      o.rotation.set(0, 0, 0);
      o.scale.set(0.1, 0.035, 0.02);
      o.updateMatrix();
      greep.setMatrixAt(i, o.matrix);
    });
    bak.castShadow = true;
    bak.receiveShadow = true;
    g.add(bak);
    greep.castShadow = false;
    g.add(greep);
    mesh(g, rb(0.3, 0.035, 0.24, 0.008), std('#8a6f9e', { roughness: 0.8 }), [-0.2, 0.918, 0.02], { rot: [0, 0.25, 0] });
    mesh(g, rb(0.27, 0.03, 0.21, 0.008), std('#c6837a', { roughness: 0.8 }), [-0.19, 0.95, 0.03], { rot: [0, -0.1, 0] });
    const eend = new T.Group();
    eend.position.set(0.22, 0.9, 0.05);
    eend.rotation.y = -0.6;
    g.add(eend);
    const geel = std('#e2b85e', { roughness: 0.55 });
    const lijf = mesh(eend, new T.SphereGeometry(0.075, 16, 12), geel, [0, 0.06, 0], { cast: false });
    lijf.scale.set(1.3, 0.85, 1);
    mesh(eend, new T.SphereGeometry(0.045, 14, 10), geel, [0.07, 0.13, 0], { cast: false });
    mesh(eend, new T.ConeGeometry(0.018, 0.05, 10), std('#c9774f', { roughness: 0.5 }), [0.125, 0.125, 0], { rot: [0, 0, -PI / 2], cast: false });
    blob(g, 0, 0, 1.25, 1.05, 0.55, BLOB_Y);
    g.castShadow = true;
    return g;
  }

  function spiegelDraai(): THREE.Group {
    const g = new T.Group();
    const verf = std('#c8402f', { roughness: 0.4, envMap: env, envMapIntensity: 0.25 });
    const glasMat = nieuwStd({ color: 0xe3eaf2, metalness: 1, roughness: 0.05, envMap: env, envMapIntensity: 0.75, side: T.DoubleSide });
    mesh(g, new T.PlaneGeometry(0.54, 0.52), glasMat, [0, 0, 0], { cast: false, receive: false });
    const lv = rechthoek(-0.33, -0.32, 0.33, 0.32);
    lv.holes.push(gat(-0.27, -0.26, 0.27, 0.26));
    const lg = new T.ExtrudeGeometry(lv, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
    lg.translate(0, 0, -0.025);
    mesh(g, lg, verf, [0, 0, 0]);
    mesh(g, new T.SphereGeometry(0.035, 14, 10), verf, [0, 0.355, 0], { cast: false });
    const messing = std(0xc9a35a, { metalness: 0.8, roughness: 0.3, envMap: env, envMapIntensity: 0.4 });
    const paal = hout(HOUT_LICHT, { tex: { seed: 15 } });
    for (const s of [-1, 1]) {
      mesh(g, new T.CylinderGeometry(0.02, 0.024, 0.3, 12), paal, [s * 0.365, -0.17, 0]);
      mesh(g, new T.SphereGeometry(0.03, 12, 10), messing, [s * 0.36, 0, 0], { cast: false });
    }
    mesh(g, new T.CylinderGeometry(0.34, 0.37, 0.035, 48), hout(HOUT_LICHT, { tex: { seed: 8 } }), [0, -0.3325, 0], { cast: false });
    mesh(g, new T.CylinderGeometry(0.3, 0.31, 0.03, 48), voor(std('#c23b2e', { roughness: 0.5 }), 2), [0, -0.3, 0], { cast: false });
    blob(g, 0, 0, 0.95, 0.95, 0.5, -0.35 + BLOB_Y);
    return g;
  }

  function beer(): THREE.Group & { userData: { verlicht(aan: boolean): void } } {
    const g = new T.Group() as THREE.Group & { userData: { verlicht(aan: boolean): void } };
    const vt = neem(tex.vacht().clone());
    vt.needsUpdate = true;
    vt.repeat.set(3, 3);
    const vacht = nieuwStd({ color: '#e3a253', map: vt, roughness: 1, emissive: 0x000000 });
    const licht = nieuwStd({ color: '#f7e2bd', map: vt, roughness: 1, emissive: 0x000000 });
    const oog = std(0x15100c, { roughness: 0.15, envMap: env, envMapIntensity: 0.8 });
    const neus = std(0x3b261a, { roughness: 0.35, envMap: env, envMapIntensity: 0.4 });
    const bol = (m: Mat, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, cast = true) => {
      const b = mesh(g, new T.SphereGeometry(r, 24, 18), m, [x, y, z], { cast });
      b.scale.set(sx, sy, sz);
      return b;
    };
    bol(vacht, 0.2, 0, 0.25, 0, 1.08, 1.2, 0.95);
    bol(licht, 0.125, 0, 0.235, 0.138, 1, 1.15, 0.5, false);
    bol(vacht, 0.17, 0, 0.56, 0.01, 1.05, 0.95, 0.95);
    for (const s of [-1, 1]) {
      bol(vacht, 0.065, s * 0.125, 0.69, -0.01, 1, 1, 0.6);
      bol(licht, 0.04, s * 0.125, 0.69, 0.02, 1, 1, 0.4, false);
      const arm = bol(vacht, 0.07, s * 0.2, 0.3, 0.05, 0.9, 1.7, 0.9);
      arm.rotation.z = s * 0.45;
      arm.rotation.x = -0.35;
      bol(vacht, 0.08, s * 0.11, 0.08, 0.13, 1, 0.95, 1.55);
      bol(licht, 0.05, s * 0.11, 0.085, 0.25, 1, 1.05, 0.35, false);
      bol(oog, 0.021, s * 0.062, 0.6, 0.145, 1, 1, 0.7, false);
    }
    bol(licht, 0.075, 0, 0.525, 0.13, 1, 0.78, 0.8, false);
    bol(neus, 0.026, 0, 0.55, 0.2, 1.3, 0.85, 0.8, false);
    mesh(g, new T.CylinderGeometry(0.004, 0.004, 0.04, 6), neus, [0, 0.51, 0.198], { cast: false });
    const sjaal = std('#d23a2e', { roughness: 0.8 });
    const s1 = mesh(g, new T.TorusGeometry(0.12, 0.032, 10, 28), sjaal, [0, 0.42, 0.01], { rot: [PI / 2 - 0.12, 0, 0], cast: false });
    s1.scale.set(1, 0.95, 1);
    mesh(g, rb(0.06, 0.15, 0.025, 0.01), sjaal, [0.07, 0.34, 0.135], { rot: [0.2, 0, 0.25], cast: false });
    blob(g, 0, 0.06, 0.75, 0.7, 0.55, BLOB_Y);
    g.userData = {
      verlicht(aan: boolean) {
        vacht.emissive.set(aan ? 0x5a3a12 : 0x000000);
        licht.emissive.set(aan ? 0x6a4a22 : 0x000000);
      },
    };
    return g;
  }

  return {
    decor,
    lampje,
    kaars,
    zaklampKlein,
    spiegelKlein,
    bal,
    kast,
    spiegelDraai,
    beer,
    punt,
    basis,
    G,
    zetPrikkelarm: () => {
      // de versiering staat aan of uit: de weerspiegeling volgt (handtekening)
      versie++;
    },
  };
}

// ───────────────────────── de drie kleuteroefeningen (lk.html r. 492-600) ─────────────────────────

/** Het licht van de kamer bij de kleuters: koel en gedempt, met het hemellicht van het prototype. */
function hemelKleuter(ctx: SceneContext, sterkte: number): void {
  ctx.hemi.intensity = sterkte * ctx.LICHT;
  ctx.hemi.color.set(0xa9b8ff);
  ctx.hemi.groundColor.set(0x2e2a40);
}

/** 'Wie maakt licht?': vijf voorwerpen op een rij; een tik meldt de motor als terug.tik(id). */
function bouwBronnen(ctx: SceneContext): Opstelling {
  const { T, root } = ctx;
  const ph = maakPoppenhuis(ctx);
  hemelKleuter(ctx, 0.18);
  ph.decor('licht', 0.25);
  ctx.zetZicht('schuin');
  ctx.view.yaw = 0.42;
  ctx.view.pitch = 0.4;
  ctx.view.dist = 6.0;
  ctx.view.target.set(0.1, 0.4, 2.3);
  ctx.camUpdate();
  const maak: Readonly<Record<KleuterVoorwerpId, () => THREE.Group>> = {
    lamp: ph.lampje,
    kaars: ph.kaars,
    spiegel: ph.spiegelKlein,
    zaklamp: ph.zaklampKlein,
    bal: ph.bal,
  };
  const bronnen: Partial<Record<BronId, { userData: { zet(aan: boolean): void; aan: boolean } }>> = {};
  const hitGeo = ph.G(new T.CylinderGeometry(0.34, 0.34, 1.1, 12));
  const hitMat = ph.basis({ visible: false });
  for (const it of KLEUTER_VOORWERPEN) {
    const g = maak[it.id]();
    g.position.set(it.x, 0, 2.2);
    g.userData.pick = it.id;
    // onzichtbaar, ruimer tikgebied rond elk voorwerp (de raycaster raakt ook onzichtbaar materiaal)
    const hit = new T.Mesh(hitGeo, hitMat);
    hit.position.y = 0.5;
    hit.castShadow = false;
    hit.userData.pick = it.id;
    g.add(hit);
    root.add(g);
    if (it.id === 'lamp' || it.id === 'kaars' || it.id === 'zaklamp') bronnen[it.id] = g as unknown as { userData: { zet(aan: boolean): void; aan: boolean } };
  }
  let eerste = true;
  return {
    zetPrikkelarm: ph.zetPrikkelarm,
    werkBij() {
      const t = ctx.toestand;
      if (t.scene !== 'bronnen') return;
      for (const id of ['lamp', 'kaars', 'zaklamp'] as const) {
        const b = bronnen[id];
        if (b && b.userData.aan !== t.aan[id]) b.userData.zet(t.aan[id]);
      }
      const n = [t.aan.lamp, t.aan.kaars, t.aan.zaklamp].filter(Boolean).length;
      ctx.beschrijf(eerste && n === 0 ? BRONNEN_BEGIN : beschrijfBronnen(n));
      eerste = false;
    },
  };
}

/** 'Breng licht bij de beer': de zaklamp schijnt op de draaispiegel; de straal komt uit spiegelStraal (LM-1). */
function bouwSpiegel(ctx: SceneContext): Opstelling {
  const { T, root } = ctx;
  const ph = maakPoppenhuis(ctx);
  hemelKleuter(ctx, 0.2);
  ph.decor('spiegel', 0.35);
  ctx.zetZicht('boven');
  ctx.view.pitch = 1.05;
  ctx.view.dist = 7.2;
  ctx.view.target.set(0.3, 0, 1.7);
  ctx.camUpdate();
  const lampPos = new T.Vector3(SPIEGEL.lamp.x, SPIEGEL.lamp.y, SPIEGEL.lamp.z);
  const spPos = new T.Vector3(SPIEGEL.spiegel.x, SPIEGEL.spiegel.y, SPIEGEL.spiegel.z);
  const zl = ctx.w.zaklamp({ angle: 0.08, penumbra: 0.2, intensity: 1.8, shadow: false, y: 0.35, bundel: false });
  zl.groep.position.copy(lampPos);
  zl.groep.rotation.y = -Math.PI / 2;
  root.add(zl.groep);
  const k = ph.kast();
  k.position.set(-0.7, 0, 1.2);
  root.add(k);
  const spg = ph.spiegelDraai();
  spg.position.copy(spPos);
  root.add(spg);
  const br = ph.beer();
  root.add(br);
  const beerLicht = ph.punt(0xffe2a0, 1.4, DEMPING.beer);
  root.add(beerLicht.licht);
  const eindLicht = ph.punt(0xffd27a, 0.9, DEMPING.eind);
  root.add(eindLicht.licht);
  const bundelMat = ph.basis({ color: 0xffe9a0, transparent: true, opacity: 0.9, toneMapped: false });
  const kernMat = ph.basis({ color: 0xfff8e0, toneMapped: false });
  return {
    zetPrikkelarm: ph.zetPrikkelarm,
    werkBij() {
      const t = ctx.toestand;
      if (t.scene !== 'spiegel') return;
      const b = SPIEGEL.beren[t.ronde];
      br.position.set(b.x, 0, b.z);
      beerLicht.licht.position.set(b.x, 0.6, b.z + 0.3);
      spg.rotation.y = (-t.hoek * Math.PI) / 180;
      const s = spiegelStraal(t.hoek, t.ronde);
      const len = Math.hypot(s.richting.x, s.richting.z) || 1;
      const rd = { x: s.richting.x / len, z: s.richting.z / len };
      const a = new T.Vector3(lampPos.x + 0.25, 0.35, lampPos.z);
      const m = new T.Vector3(spPos.x, 0.35, spPos.z);
      const eind = new T.Vector3(s.eind.x, 0.35, s.eind.z);
      eindLicht.licht.position.set(eind.x - rd.x * 0.12, 0.4, eind.z - rd.z * 0.12);
      eindLicht.licht.intensity = s.raak ? 0 : eindLicht.sterkte;
      ctx.metBak(ctx.vluchtigBak, () => {
        ctx.wisVluchtig();
        ctx.voegToe(ctx.cilinder(a, m, 0.045, bundelMat));
        ctx.voegToe(ctx.cilinder(a, m, 0.016, kernMat));
        ctx.voegToe(ctx.cilinder(m, eind, 0.045, bundelMat));
        ctx.voegToe(ctx.cilinder(m, eind, 0.016, kernMat));
        ctx.voegToe(ctx.pijl(a, m, bundelMat, 0.07));
        ctx.voegToe(ctx.pijl(m, eind, bundelMat, 0.07));
      });
      br.userData.verlicht(s.raak);
      beerLicht.licht.intensity = s.raak ? beerLicht.sterkte : 0;
      ctx.beschrijf(beschrijfSpiegel(t.hoek, t.ronde));
    },
  };
}

/** 'Grote en kleine schaduw': de schaduwopstelling in de avondkamer, met het laken als scherm. */
function bouwGrootKlein(ctx: SceneContext, t0: GrootKleinScene): Opstelling {
  const { root } = ctx;
  const ph = maakPoppenhuis(ctx);
  hemelKleuter(ctx, 0.16);
  ph.decor('schaduw', 1);
  const lamp: Lamp = { x: 0, y: LAMP_HOOGTE, z: t0.lampZ };
  const zl = ctx.w.zaklamp({ angle: 0.98, y: LAMP_HOOGTE, bundelLengte: 1.1, bundelSterkte: 0.32, stofjes: true });
  root.add(zl.groep);
  const fig = ctx.w.figuur(ctx.voorwerp);
  fig.position.set(0, 0, VOORWERP_Z);
  root.add(fig);
  ctx.richtZaklamp(zl, lamp);
  fig.traverse((c) => {
    if (c.userData.silhouet) c.castShadow = true;
  });
  ctx.zetZicht('voor');
  ctx.view.yaw = 0.3;
  ctx.view.pitch = 0.22;
  ctx.view.dist = 6.6;
  ctx.view.target.set(0, 0.8, 2.1);
  ctx.camUpdate();
  return {
    zaklamp: zl,
    lamp,
    zetPrikkelarm: ph.zetPrikkelarm,
    sleepZ(z: number) {
      ctx.verander({ scene: 'groot-klein', lampZ: Math.max(GROOT_KLEIN.zmin, Math.min(GROOT_KLEIN.zmax, z)) });
    },
    werkBij() {
      const t = ctx.toestand;
      if (t.scene !== 'groot-klein') return;
      lamp.z = t.lampZ;
      ctx.richtZaklamp(zl, lamp);
      ctx.metBak(ctx.vluchtigBak, () => {
        ctx.wisVluchtig();
        if (ctx.stralen) ctx.schaduwStralen(lamp);
      });
      ctx.beschrijf(beschrijfSchaduw(lamp, ctx.voorwerp, false));
    },
  };
}

export function bouw(ctx: SceneContext, t: BronnenScene | SpiegelScene | GrootKleinScene): Opstelling {
  if (t.scene === 'bronnen') return bouwBronnen(ctx);
  if (t.scene === 'spiegel') return bouwSpiegel(ctx);
  return bouwGrootKlein(ctx, t);
}
