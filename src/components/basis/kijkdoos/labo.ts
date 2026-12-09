// Het lichtlabo van het 6de leerjaar (LM-3): het decor en de voorwerpen van 'Stoffen in de lichtstraal' en 'Onderzoek:
// welk gordijn houdt het meeste licht tegen?'. Overgezet uit tools/prototypes/lichtkamer/lk-labo.js en de bouw() van de
// zesdeklasoefeningen in lichtkamer.html (r. 736-816), op three r162. Een eigen lui chunk: kijkdoos3d.ts laadt het met
// import('./labo') voor een scène van het 6de.
//
// Regels (zoals poppenhuis.ts en wereld.ts, docs/basisonderwijs/LICHTKAMER-MOMENTEN.md, 'Het decor'):
//  - three komt nooit statisch binnen, alleen als `ctx.T`; het spiegelbeeld als `ctx.maakReflector` (null in 'laag');
//  - `colorSpace` in plaats van `encoding`, ColorManagement staat uit (kijkdoos3d.ts);
//  - elke lichtsterkte × π (`ctx.LICHT`); de spots van het labo hebben geen distance, dus decay 0 (zoals r128);
//  - de lichtformules komen uit zesde.ts (STOFFEN, GORDIJNEN, bolletjes, gordijnMeting): hier staat geen eigen kopie;
//  - geen globale toestand: de cache van texturen hoort bij de wereld van één motor (nooit `TX` zoals in het prototype),
//    het gekreukte folie en het spiegelbeeld bij één opbouw van een scène;
//  - alles gaat in een bak: geometrie, materialen (ook de klonen), texturen, het spiegelbeeld.
//
// De stand 'laag' (decorStanden.ts): geen spiegelbeeld (de stof 'spiegel' glanst dan met de omgevingskaart, de terugval
// van het prototype als THREE.Reflector ontbreekt) en texturen van hoogstens 256 px.
//
// Eenheden van 10 cm: werkblad op y = 0, achterwand op z = 0, de kijker aan +z.

import type * as THREE from 'three';
import {
  GORDIJNEN,
  STOFFEN,
  beschrijfGordijn,
  beschrijfStof,
  bolletjes,
  gordijnMeting,
  type GordijnScene,
  type StoffenScene,
} from '../../../lib/basis/lichtkamer';
import { textuurMaat } from '../../../lib/basis/lichtkamer/kijkdoos/decorStanden';
import type { Opstelling, SceneContext, SpiegelShader } from './sceneContext';
import type { Wereld } from './wereld';

type V3 = [number, number, number];
type Mat = THREE.Material;
type Teken = (g: CanvasRenderingContext2D, w: number, h: number) => void;
type Taak = 'stoffen' | 'gordijn';
type Stof = (typeof STOFFEN)[number];

const PI = Math.PI;

// ───── palet van het labo: warm en gedempt; de leeractie krijgt het contrast (lk-labo.js r. 18) ─────
const P = {
  blad: '#d3a56b',
  verf: '#7f8858',
  tegel: '#ece3cd',
  voeg: '#cdbf9e',
  rand: '#ddb57f',
  lijst: '#b47b46',
  plint: '#80603f',
  bord: '#c49d6c',
  bordRug: '#6e5038',
  kast: '#9b6b40',
  kastFront: '#cca373',
  buiten: '#b58758',
  mat: '#42614f',
  schrift: '#6d8193',
  donker: '#4a3b30',
  scherm: '#faebd0',
  meter: '#2f62d6',
  meterDonker: '#1c3a86',
  badge: '#ffc53d',
  inkt: '#16203a',
} as const;
/** KLEUR.walnoot en KLEUR.houtLicht van wereld.ts (geen waarde-import: dan kwam wereld.ts in dit chunk). */
const WALNOOT = '#4a2e1c';
const HOUT_LICHT = '#e2b884';
/** Zachte vulling via de omgeving (geen lichtbron): het decor blijft warm en leesbaar in het donker. */
const AMB = 0.3;
/** Het scherm oogt crèmewit, maar blijft donker genoeg voor een felle lichtvlek. */
const SCHERM_AMB = 0.25;
/** Hoogte van de zijwanden en van de lambrisering. */
const H = 1.05;
/** Zijde van het spiegelbeeld van de stof 'spiegel': 512, zoals het prototype (lk-labo.js r. 421). */
const SPIEGEL_KAART = 512;
/** Uitslag van de wijzer van een lichtmeter (radialen naar elke kant). */
const WIJZER_A = 0.95;

/** De cache van texturen per wereld (één per motor), vrijgegeven met de wereld. */
const CACHES = new WeakMap<Wereld, Map<string, THREE.Texture>>();

/**
 * De standaardshader van THREE.Reflector in r128 (blendOverlay met `color`), met de kleurfuncties van r162. In r128
 * stond het doel op sRGB en kwam de overlay zonder omzetting op het scherm. In r162 is het doel lineair, mét tone
 * mapping (maakReflector in kijkdoos3d.ts): dus eerst zelf naar sRGB, dan de overlay, dan terug naar lineair en via
 * linearToOutputTexel naar de uitvoer. Zo geeft het beeld hetzelfde, op het scherm en in de keten van de gloed.
 */
const SPIEGEL_SHADER: SpiegelShader = {
  name: 'LichtkamerLaboSpiegel',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader:
    'uniform mat4 textureMatrix; varying vec4 vUv; void main(){ vUv = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: [
    'uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv;',
    'vec3 lkNaarSRGB(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }',
    'vec3 lkNaarLineair(vec3 c){ return mix(pow(c * 0.9478672986 + vec3(0.0521327014), vec3(2.4)), c * 0.0773993808, vec3(lessThanEqual(c, vec3(0.04045)))); }',
    'float lkOverlay(float b, float c){ return b < 0.5 ? (2.0 * b * c) : (1.0 - 2.0 * (1.0 - b) * (1.0 - c)); }',
    'void main(){',
    '  vec3 b = lkNaarSRGB(clamp(texture2DProj(tDiffuse, vUv).rgb, 0.0, 1.0));',
    '  vec3 o = vec3(lkOverlay(b.r, color.r), lkOverlay(b.g, color.g), lkOverlay(b.b, color.b));',
    '  gl_FragColor = linearToOutputTexel(vec4(lkNaarLineair(o), 1.0));',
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

type Houder = THREE.Group & { userData: { zetStof(s: Stof): void } };
type Meter = THREE.Group & { userData: { zet(v: number | null): void; label(l: string): void } };
type Staal = THREE.Group & { userData: { zetStof(g: { kleur: number; op: number }): void } };

/** Eén opbouw van een scène in het labo: alle gereedschap, met de toestand van deze opbouw. */
function maakLabo(ctx: SceneContext) {
  const { T, w } = ctx;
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
  const merk = <D extends object>(d: D): D => {
    opgenomen.add(d);
    return d;
  };

  // ── texturen: eigen cache per wereld, nooit groter dan de stand toelaat ──
  let cache = CACHES.get(w);
  if (!cache) {
    const c = new Map<string, THREE.Texture>();
    CACHES.set(w, c);
    ctx.wereldBak.bijHetOpruimen(() => c.clear());
    cache = c;
  }
  const TX = cache;
  function ctex(key: string, bw: number, bh: number, teken: Teken, herhaal?: [number, number], lineair?: boolean): THREE.Texture {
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
    t.colorSpace = lineair ? T.NoColorSpace : T.SRGBColorSpace;
    t.anisotropy = 4;
    if (herhaal) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(herhaal[0], herhaal[1]);
    }
    ctx.wereldBak.neem(t);
    TX.set(key, t);
    return t;
  }
  /** Een kopie van een textuur met een eigen herhaling, bewaard bij de wereld (een nieuwe opbouw maakt er geen nieuwe). */
  function kopie(tex: THREE.Texture, herhaal: [number, number], offset: [number, number] = [0, 0]): THREE.Texture {
    const key = `${tex.uuid}${herhaal.join(',')}|${offset.join(',')}`;
    const oud = TX.get(key);
    if (oud) return oud;
    const t = tex.clone();
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(herhaal[0], herhaal[1]);
    t.offset.set(offset[0], offset[1]);
    t.needsUpdate = true;
    ctx.wereldBak.neem(t);
    TX.set(key, t);
    return t;
  }
  const env = w.staat.env;
  const lin = (k: THREE.ColorRepresentation) => new T.Color(k).convertSRGBToLinear();

  // ── materialen ──
  const nieuwStd = (o: THREE.MeshStandardMaterialParameters) => neem(new T.MeshStandardMaterial(o));
  /** Decormateriaal: mat, met een beetje omgevingsvulling. */
  const dm = (kleur: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) =>
    nieuwStd(Object.assign({ color: kleur, roughness: 0.85, metalness: 0, envMap: env, envMapIntensity: AMB }, o));
  const hm = (kleur: string, tex: { seed?: number; planken?: number; herhaal?: [number, number] } = {}, m: THREE.MeshStandardMaterialParameters = {}) =>
    merk(w.mat.hout(kleur, { tex, m: Object.assign({ envMap: env, envMapIntensity: AMB }, m) })) as THREE.MeshStandardMaterial;
  const glas = (kleur: THREE.ColorRepresentation = 0xd8eef7, opacity = 0.28) =>
    nieuwStd({ color: kleur, roughness: 0.08, metalness: 0, transparent: true, opacity, depthWrite: false, envMap: env, envMapIntensity: 0.7 });
  const metaal = (kleur: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) =>
    merk(w.mat.metaal(kleur, Object.assign({ envMapIntensity: 0.55 }, o))) as THREE.MeshStandardMaterial;
  const rbox = (bw: number, bh: number, d: number, r = 0.04, seg = 3) => merk(w.geo.rbox(bw, bh, d, r, seg));
  function mesh(par: THREE.Object3D, geo: THREE.BufferGeometry, m: Mat | Mat[], pos?: V3 | null, o: { rot?: V3; cast?: boolean; receive?: boolean } = {}): THREE.Mesh {
    neem(geo);
    for (const x of Array.isArray(m) ? m : [m]) neem(x);
    return w.mesh(par, geo, m, pos, o);
  }
  /** Een mesh zonder schaduw (M in het prototype). */
  const M = (par: THREE.Object3D, geo: THREE.BufferGeometry, m: Mat | Mat[], pos: V3, rot?: V3) => mesh(par, geo, m, pos, { rot, cast: false });
  const contact = (par: THREE.Object3D, x: number, z: number, bw: number, d: number, o = 0.45) => w.blob(par, x, z, bw, d, o);

  /**
   * Een zijwand verdwijnt zodra de camera aan die kant buiten de kijkdoos staat (|x| > 3,3): zo kijk je er van opzij in.
   * Op de rechterwand valt geen spotlicht: het teruggekaatste licht werpt geen schaduw en zou door het zijscherm schijnen.
   */
  function wegAlsBuiten<X extends Mat>(mat: X, kant: number): X {
    const rechts = kant > 0;
    mat.onBeforeCompile = (sh) => {
      const lf = T.ShaderChunk && T.ShaderChunk.lights_fragment_begin;
      if (rechts && lf) {
        sh.fragmentShader = sh.fragmentShader.replace(
          '#include <lights_fragment_begin>',
          lf.replace('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )', '#if 0'),
        );
      }
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', `void main() {\n\tif (cameraPosition.x ${rechts ? '> 3.3' : '< -3.3'}) discard;`);
    };
    mat.customProgramCacheKey = () => `lb-zijwand-${rechts ? 'r' : 'l'}`;
    return mat;
  }

  // ───── texturen (canvas, hoogstens 512 px; lk-labo.js r. 67-188) ─────
  const TEX = {
    verf: () =>
      ctex(
        'lb-verf',
        256,
        256,
        (g, bw, bh) => {
          const r = rng(31);
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, bw, bh);
          for (let i = 0; i < 2200; i++) {
            g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.05)';
            const s = 1 + r() * 3;
            g.fillRect(r() * bw, r() * bh, s, s);
          }
        },
        [1, 1],
      ),
    tegels: () =>
      ctex(
        'lb-tegels2',
        256,
        256,
        (g, bw, bh) => {
          const r = rng(41);
          g.fillStyle = P.voeg;
          g.fillRect(0, 0, bw, bh);
          const rh = bh / 8;
          const tw = bw / 2;
          for (let j = 0; j < 8; j++)
            for (let i = -1; i < 3; i++) {
              const x = i * tw + (j % 2 ? tw / 2 : 0);
              const k = 0.95 + r() * 0.08;
              const c = new T.Color(P.tegel).multiplyScalar(k);
              g.fillStyle = '#' + c.getHexString();
              g.fillRect(x + 3, j * rh + 3, tw - 6, rh - 6);
              const gr = g.createLinearGradient(0, j * rh, 0, j * rh + rh);
              gr.addColorStop(0, 'rgba(255,255,255,.25)');
              gr.addColorStop(0.35, 'rgba(255,255,255,0)');
              gr.addColorStop(1, 'rgba(120,90,40,.10)');
              g.fillStyle = gr;
              g.fillRect(x + 3, j * rh + 3, tw - 6, rh - 6);
            }
        },
        [3, 2],
      ),
    snijmat: () =>
      ctex('lb-mat2', 512, 512, (g, bw, bh) => {
        g.fillStyle = P.mat;
        g.fillRect(0, 0, bw, bh);
        for (let i = 0; i <= 32; i++) {
          const p = 16 + i * 15;
          g.strokeStyle = i % 5 === 0 ? 'rgba(225,235,210,.42)' : 'rgba(205,225,195,.16)';
          g.lineWidth = i % 5 === 0 ? 2 : 1;
          g.beginPath();
          g.moveTo(p, 16);
          g.lineTo(p, bh - 16);
          g.stroke();
          g.beginPath();
          g.moveTo(16, p);
          g.lineTo(bw - 16, p);
          g.stroke();
        }
        g.strokeStyle = 'rgba(240,210,120,.35)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(16, bh - 16);
        g.lineTo(bw - 16, 16);
        g.stroke();
        g.strokeStyle = 'rgba(232,240,222,.5)';
        g.lineWidth = 3;
        g.strokeRect(8, 8, bw - 16, bh - 16);
      }),
    // meetrail: 40 cm over 512 px, 0 bovenaan (achteraan, bij het scherm of het gordijn)
    schaal: () =>
      ctex('lb-schaal2', 128, 512, (g, bw, bh) => {
        g.fillStyle = '#ebdfc4';
        g.fillRect(0, 0, bw, bh);
        const px = bh / 40;
        g.fillStyle = '#4a3420';
        for (let cm = 0; cm <= 40; cm++) {
          const y = Math.min(bh - 2, cm * px + 1);
          const L = cm % 10 === 0 ? 40 : cm % 5 === 0 ? 28 : 16;
          g.fillRect(0, y - 1, L, cm % 10 === 0 ? 3 : 2);
          g.fillRect(bw - L, y - 1, L, cm % 10 === 0 ? 3 : 2);
        }
        g.font = 'bold 26px Verdana, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (let cm = 10; cm <= 30; cm += 10) g.fillText(String(cm), bw / 2, cm * px + 1);
      }),
    liniaal: () =>
      ctex('lb-liniaal', 32, 512, (g, bw, bh) => {
        g.fillStyle = '#e3c48f';
        g.fillRect(0, 0, bw, bh);
        g.fillStyle = '#3a2614';
        for (let i = 0; i <= 60; i++) {
          const y = 6 + i * 8.3;
          g.fillRect(0, y, i % 10 === 0 ? 18 : i % 5 === 0 ? 12 : 7, 2);
        }
      }),
    klok: () =>
      ctex('lb-klok', 256, 256, (g, bw) => {
        g.fillStyle = '#efe8d8';
        g.fillRect(0, 0, bw, bw);
        const c = bw / 2;
        g.strokeStyle = '#2b2f3a';
        g.lineCap = 'round';
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * PI * 2;
          const u = i % 5 === 0;
          g.lineWidth = u ? 7 : 2.5;
          g.beginPath();
          g.moveTo(c + Math.sin(a) * (u ? 92 : 104), c - Math.cos(a) * (u ? 92 : 104));
          g.lineTo(c + Math.sin(a) * 114, c - Math.cos(a) * 114);
          g.stroke();
        }
        const wijzer = (a: number, L: number, b: number) => {
          g.lineWidth = b;
          g.beginPath();
          g.moveTo(c - Math.sin(a) * 14, c + Math.cos(a) * 14);
          g.lineTo(c + Math.sin(a) * L, c - Math.cos(a) * L);
          g.stroke();
        };
        wijzer(PI * 2 * (10.17 / 12), 62, 10);
        wijzer(PI * 2 * (10 / 60), 92, 6);
        g.fillStyle = '#2b2f3a';
        g.beginPath();
        g.arc(c, c, 9, 0, PI * 2);
        g.fill();
      }),
    // wijzerplaat 0 tot 10: 0,39 × 0,28 eenheden op 512 × 368 px; de spil zit 0,03 boven de onderrand (px 329)
    wijzerplaat: () =>
      ctex('lb-wijzer2', 512, 368, (g, bw, bh) => {
        g.fillStyle = '#fbf6ea';
        g.fillRect(0, 0, bw, bh);
        const cx = 256;
        const cy = 329;
        const A = WIJZER_A;
        const pt = (a: number, r: number): [number, number] => [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
        const a0 = new T.Color('#b9bec8');
        const a1 = new T.Color('#ffb703');
        for (let i = 0; i < 48; i++) {
          const s = -A + (i / 48) * 2 * A;
          const e = s + (2 * A) / 48 + 0.012;
          g.strokeStyle = '#' + a0.clone().lerp(a1, i / 47).getHexString();
          g.lineWidth = 34;
          g.beginPath();
          g.arc(cx, cy, 205, s - PI / 2, e - PI / 2);
          g.stroke();
        }
        g.strokeStyle = P.inkt;
        g.lineCap = 'butt';
        for (let i = 0; i <= 20; i++) {
          const a = -A + (i / 20) * 2 * A;
          const groot = i % 2 === 0;
          const [x0, y0] = pt(a, groot ? 224 : 238);
          const [x1, y1] = pt(a, 262);
          g.lineWidth = groot ? 9 : 4;
          g.beginPath();
          g.moveTo(x0, y0);
          g.lineTo(x1, y1);
          g.stroke();
        }
        g.lineWidth = 5;
        g.beginPath();
        g.arc(cx, cy, 262, -A - PI / 2, A - PI / 2);
        g.stroke();
        g.fillStyle = P.inkt;
        g.font = 'bold 58px Fredoka, Verdana, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (const n of [0, 5, 10]) {
          const [x, y] = pt(-A + n * ((2 * A) / 10), 150);
          g.fillText(String(n), x, y + 3);
        }
        g.strokeStyle = 'rgba(22,32,58,.35)';
        g.lineWidth = 8;
        g.strokeRect(4, 4, bw - 8, bh - 8);
      }),
    // streepjes van een geodriehoek; uv volgt de vormcoördinaten (−0,26..0,26 × 0..0,26)
    geodrie: () => {
      const nieuw = !TX.has('lb-geodrie');
      const t = ctex('lb-geodrie', 256, 128, (g, bw, bh) => {
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, bw, bh);
        g.fillStyle = '#2b3550';
        for (let i = 0; i <= 50; i++) {
          const x = 6 + i * 4.88;
          g.fillRect(x, bh - (i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6), 1.5, 16);
        }
        g.strokeStyle = 'rgba(43,53,80,.7)';
        g.lineWidth = 1.5;
        for (const r of [70, 92]) {
          g.beginPath();
          g.arc(128, bh, r, PI, 2 * PI);
          g.stroke();
        }
        for (let a = 0; a <= 180; a += 10) {
          const q = PI + (a / 180) * PI;
          g.beginPath();
          g.moveTo(128 + Math.cos(q) * 92, bh + Math.sin(q) * 92);
          g.lineTo(128 + Math.cos(q) * 84, bh + Math.sin(q) * 84);
          g.stroke();
        }
      });
      if (nieuw) {
        t.repeat.set(1 / 0.52, 1 / 0.26);
        t.offset.set(0.5, 0);
        t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
      }
      return t;
    },
    // rond letterbord met een transparante rand (voor de sprite boven de meter)
    letter: (L: string) =>
      ctex('lb-letter2' + L, 128, 128, (g) => {
        g.clearRect(0, 0, 128, 128);
        g.fillStyle = P.badge;
        g.beginPath();
        g.arc(64, 64, 60, 0, PI * 2);
        g.fill();
        g.lineWidth = 8;
        g.strokeStyle = P.inkt;
        g.beginPath();
        g.arc(64, 64, 55, 0, PI * 2);
        g.stroke();
        g.fillStyle = P.inkt;
        g.font = 'bold 74px Fredoka, Verdana, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(L, 64, 69);
      }),
    // vitrage: een grof ruitjesnet met bloemen; wit = draad, zwart = gaatje (alfa)
    kant: () =>
      ctex(
        'lb-kant2',
        256,
        256,
        (g, bw, bh) => {
          g.fillStyle = '#000';
          g.fillRect(0, 0, bw, bh);
          g.strokeStyle = '#fff';
          g.lineWidth = 8;
          g.lineCap = 'round';
          for (let i = -4; i <= 8; i++) {
            g.beginPath();
            g.moveTo(i * 64, 0);
            g.lineTo(i * 64 + bh, bh);
            g.stroke();
            g.beginPath();
            g.moveTo(i * 64, 0);
            g.lineTo(i * 64 - bh, bh);
            g.stroke();
          }
          const bloem = (x: number, y: number, s: number) => {
            g.fillStyle = '#000';
            g.beginPath();
            g.arc(x, y, s * 1.08, 0, PI * 2);
            g.fill();
            g.fillStyle = '#fff';
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * PI * 2;
              g.beginPath();
              g.ellipse(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.42, s * 0.24, a, 0, PI * 2);
              g.fill();
            }
            g.lineWidth = 7;
            g.strokeStyle = '#fff';
            g.beginPath();
            g.arc(x, y, s * 1.02, 0, PI * 2);
            g.stroke();
            g.fillStyle = '#000';
            g.beginPath();
            g.arc(x, y, s * 0.22, 0, PI * 2);
            g.fill();
          };
          bloem(128, 128, 56);
          for (const [x, y] of [
            [0, 0],
            [256, 0],
            [0, 256],
            [256, 256],
          ] as const)
            bloem(x, y, 34);
        },
        [2, 1.85],
        true,
      ),
    weefsel: () =>
      ctex(
        'lb-weefsel',
        128,
        128,
        (g, bw, bh) => {
          const r = rng(13);
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, bw, bh);
          for (let y = 0; y < bh; y += 4)
            for (let x = 0; x < bw; x += 4) {
              const d = ((x + y) / 4) % 2 ? 0.07 : 0.0;
              g.fillStyle = `rgba(0,0,0,${d + r() * 0.06})`;
              g.fillRect(x, y, 4, 4);
            }
          for (let i = 0; i < 20; i++) {
            g.fillStyle = 'rgba(0,0,0,.05)';
            g.fillRect(0, r() * bh, bw, 1);
          }
        },
        [7, 6.5],
      ),
    // het gaatjesbord (LK.tex.patroon(..., 'gaatjes') in lk-wereld.js; wereld.ts kent alleen 'ster')
    gaatjes: () =>
      ctex(
        'lb-gaatjes',
        256,
        256,
        (g, bw, bh) => {
          g.fillStyle = P.bord;
          g.fillRect(0, 0, bw, bh);
          g.fillStyle = '#4a3524';
          for (let y = 12; y < bh; y += 24)
            for (let x = 12; x < bw; x += 24) {
              g.beginPath();
              g.arc(x, y, 3.2, 0, PI * 2);
              g.fill();
            }
        },
        [2.3, 3],
      ),
  };

  // ═════════════════════════ decor: het lichtlabo (lk-labo.js r. 193-420) ═════════════════════════
  function decor(taak: Taak): { scherm: THREE.Mesh; zijscherm: THREE.Mesh | null } {
    const root = ctx.root;
    const g = new T.Group();
    root.add(g);
    const vers = new T.Group();
    root.add(vers);

    // werkblad (vloer)
    mesh(g, rbox(7.0, 0.14, 4.9, 0.03), hm(P.blad, { planken: 9, herhaal: [1, 1], seed: 12 }), [0, -0.07, 2.35], { cast: false });

    // achterwand met dikte en een afgewerkte bovenrand; naast het scherm een tegellambrisering
    mesh(g, rbox(7.0, 3.24, 0.3, 0.02), dm(P.verf, { map: kopie(TEX.verf(), [3.2, 1.5]), envMapIntensity: AMB * 0.8 }), [0, 1.48, -0.155], { cast: false });
    const randMat = hm(P.rand, { seed: 3 }, { roughness: 0.7 });
    M(g, rbox(7.08, 0.07, 0.38, 0.025), randMat, [0, 3.13, -0.14]);
    const tegel = dm(0xffffff, { map: TEX.tegels(), roughness: 0.5 });
    const plintM = dm(P.plint, { roughness: 0.6 });
    for (const s of [-1, 1]) {
      const x0 = 1.95;
      const x1 = 3.25;
      const bx = (s * (x0 + x1)) / 2;
      const bw = x1 - x0;
      M(g, new T.PlaneGeometry(bw, H), tegel, [bx, H / 2, 0.002]);
      M(g, rbox(bw + 0.02, 0.06, 0.06, 0.02), randMat, [bx, H + 0.03, 0.025]);
      M(g, rbox(bw, 0.07, 0.03, 0.01), plintM, [bx, 0.035, 0.015]);
    }
    contact(g, 0, 0.06, 6.6, 0.32, 0.5);

    // lage zijwanden met tegels en een houten afdeklat: één doorlopende lijn met de lambrisering
    const buitenHout = hm(P.buiten, { seed: 33, herhaal: [0.6, 0.6] });
    const tegelZij = dm(0xffffff, { map: kopie(TEX.tegels(), [11, 2]), roughness: 0.5 });
    for (const kant of [-1, 1]) {
      const wk = <X extends Mat>(m: X) => wegAlsBuiten(neem(m.clone() as X), kant);
      M(g, rbox(0.25, H + 0.14, 5.1, 0.02), wk(buitenHout), [kant * 3.375, (H - 0.14) / 2, 2.25]);
      M(g, new T.PlaneGeometry(4.78, H), wk(tegelZij), [kant * 3.248, H / 2, 2.39], [0, (-kant * PI) / 2, 0]);
      M(g, rbox(0.03, 0.07, 4.78, 0.01), wk(plintM), [kant * 3.235, 0.035, 2.39]);
      M(g, rbox(0.36, 0.06, 5.16, 0.025), wk(randMat), [kant * 3.37, H + 0.03, 2.25]);
      wegAlsBuiten(contact(g, kant * 3.12, 2.4, 0.3, 4.7, 0.4).material as Mat, kant);
    }

    // groot crèmewit scherm in een lijst van licht hout (z = 0,01)
    const schermMat = (o: THREE.MeshStandardMaterialParameters = {}) =>
      nieuwStd(Object.assign({ color: 0xffffff, map: w.tex.papier(P.scherm), roughness: 1, envMap: env, envMapIntensity: SCHERM_AMB }, o));
    const scherm = mesh(g, new T.PlaneGeometry(3.6, 2.4), schermMat(), [0, 1.25, 0.01], { cast: false });
    scherm.userData.scherm = true;
    const lm = hm(P.lijst, { seed: 8 }, { roughness: 0.55 });
    mesh(g, rbox(3.86, 0.13, 0.09, 0.03), lm, [0, 2.51, 0.04], { cast: false });
    for (const s of [-1, 1]) mesh(g, rbox(0.13, 2.6, 0.09, 0.03), lm, [s * 1.865, 1.29, 0.04], { cast: false });
    mesh(g, rbox(3.86, 0.05, 0.1, 0.015), lm, [0, 0.025, 0.045], { cast: false });
    const ms = metaal(0xc9a24a, { roughness: 0.35 });
    const schroefGeo = new T.CylinderGeometry(0.035, 0.035, 0.012, 16);
    for (const x of [-1.865, 1.865]) M(g, schroefGeo, ms, [x, 2.51, 0.09], [PI / 2, 0, 0]);

    // zijscherm (alleen bij de stoffen): crèmewit vlak op x = 2,3, naar −x, in dezelfde lijst, op voetjes
    let zijscherm: THREE.Mesh | null = null;
    if (taak === 'stoffen') {
      zijscherm = mesh(g, new T.PlaneGeometry(2.6, 1.6), schermMat({ side: T.DoubleSide, envMapIntensity: SCHERM_AMB * 1.35 }), [2.3, 0.8, 2.0], {
        rot: [0, -PI / 2, 0],
        cast: false,
      });
      zijscherm.userData.scherm = true;
      for (const z of [0.675, 3.325]) {
        mesh(g, rbox(0.07, 1.7, 0.07, 0.02), lm, [2.33, 0.85, z], { cast: false });
        mesh(g, rbox(0.5, 0.05, 0.1, 0.02), lm, [2.5, 0.025, z], { cast: false });
      }
      mesh(g, rbox(0.07, 0.07, 2.72, 0.02), lm, [2.33, 1.635, 2.0], { cast: false });
      contact(g, 2.42, 2.0, 0.5, 2.9, 0.4);
    }

    // meetrail in de lichtweg: vlak, met cm-streepjes; bij het gordijn begint de schaal (0 cm) onder het gordijn
    {
      const z0 = taak === 'stoffen' ? 0.2 : 1.2;
      const z1 = 4.7;
      const L = z1 - z0;
      const railM = metaal(0xbac1ca, { roughness: 0.42 });
      const donker = dm(P.donker, { roughness: 0.5 });
      M(g, rbox(0.21, 0.014, L, 0.005, 2), railM, [0, 0.007, z0 + L / 2]);
      const schaal = kopie(TEX.schaal(), [1, L / 4], [0, 1 - L / 4]); // 1 cm blijft 0,1 eenheid
      M(g, new T.PlaneGeometry(0.15, L), nieuwStd({ map: schaal, roughness: 0.6, envMap: env, envMapIntensity: AMB }), [0, 0.0146, z0 + L / 2], [-PI / 2, 0, 0]);
      const eindGeo = rbox(0.25, 0.035, 0.05, 0.012);
      for (const z of [z0 - 0.035, z1 + 0.035]) M(g, eindGeo, donker, [0, 0.0175, z]);
      contact(g, 0, z0 + L / 2, 0.38, L + 0.2, 0.22);
      // ruiters: klemmetjes op de rail voor en achter de voet van de stofhouder en van de zaklamp (die staan vast)
      if (taak === 'stoffen') {
        const knop = metaal(0xc9a24a, { roughness: 0.35 });
        const ruiter = rbox(0.25, 0.036, 0.05, 0.012);
        const knopGeo = new T.CylinderGeometry(0.016, 0.016, 0.04, 12);
        for (const [z, r] of [
          [2.0, 0.17],
          [3.72, 0.19],
        ] as const)
          for (const s of [-1, 1]) {
            const zz = z + s * (r + 0.028);
            M(g, ruiter, donker, [0, 0.032, zz]);
            M(g, knopGeo, knop, [0.145, 0.032, zz], [0, 0, PI / 2]);
          }
      }
    }

    // schakelaar zonder licht naast het scherm
    M(g, rbox(0.09, 0.13, 0.014, 0.012), dm('#ede6d6', { roughness: 0.5 }), [2.13, 1.36, 0.007]);
    M(g, rbox(0.036, 0.055, 0.014, 0.006), dm('#ddd5c4', { roughness: 0.45 }), [2.13, 1.37, 0.016], [0.12, 0, 0]);

    // ══════════ versiering (verborgen in de prikkelarme stand) ══════════

    // gaatjesbord met gereedschap, links van het scherm
    {
      const bx = -2.6;
      const by = 1.84;
      const bz = 0.02;
      M(vers, rbox(1.08, 1.32, 0.02, 0.01), hm(P.bordRug, { seed: 4 }), [bx, by, 0.006]);
      const bord = nieuwStd({ color: 0xffffff, map: TEX.gaatjes(), roughness: 0.85, envMap: env, envMapIntensity: AMB });
      M(vers, rbox(1.0, 1.24, 0.03, 0.008), bord, [bx, by, bz]);
      const z = 0.06;
      const pin = metaal(0x9aa1aa);
      const rood = dm('#a5483f', { roughness: 0.6 });
      const staal = metaal(0xc6ccd4, { roughness: 0.3 });
      for (const s of [-1, 1]) {
        M(vers, new T.TorusGeometry(0.04, 0.013, 8, 20), rood, [bx - 0.3 + s * 0.045, by + 0.38, z]);
        M(vers, rbox(0.024, 0.24, 0.008, 0.004), staal, [bx - 0.3 + s * 0.01, by + 0.22, z], [0, 0, s * 0.07]);
      }
      M(vers, new T.CylinderGeometry(0.006, 0.006, 0.05, 6), pin, [bx - 0.3, by + 0.44, 0.045], [PI / 2, 0, 0]);
      const koper = metaal(0xb87333, { roughness: 0.45 });
      for (let i = 0; i < 4; i++)
        M(vers, new T.TorusGeometry(0.075 - i * 0.004, 0.0075, 6, 28), koper, [bx + 0.02 + i * 0.004, by + 0.33 - i * 0.006, z + i * 0.006], [0.08 * i, 0.12 * (i - 1.5), 0]);
      M(vers, new T.CylinderGeometry(0.006, 0.006, 0.06, 6), pin, [bx + 0.02, by + 0.42, 0.05], [PI / 2, 0, 0]);
      M(vers, rbox(0.065, 0.66, 0.012, 0.004), nieuwStd({ map: TEX.liniaal(), roughness: 0.7, envMap: env, envMapIntensity: AMB }), [bx + 0.33, by + 0.12, 0.045]);
      M(vers, new T.CylinderGeometry(0.024, 0.02, 0.13, 10), dm('#c9a23f', { roughness: 0.5 }), [bx - 0.36, by - 0.2, z]);
      M(vers, new T.CylinderGeometry(0.006, 0.006, 0.17, 6), staal, [bx - 0.36, by - 0.35, z]);
      M(vers, new T.TorusGeometry(0.085, 0.013, 8, 28), dm('#3a3530', { roughness: 0.4 }), [bx - 0.06, by - 0.16, z]);
      M(vers, new T.CircleGeometry(0.08, 28), glas(0xd6ecf5, 0.35), [bx - 0.06, by - 0.16, z]);
      M(vers, new T.CylinderGeometry(0.017, 0.015, 0.17, 10), hm(WALNOOT, { seed: 6 }), [bx - 0.06, by - 0.33, z]);
      const ring = (r0: number, r1: number, d: number) =>
        new T.LatheGeometry(
          (
            [
              [r0, -d],
              [r1, -d],
              [r1, d],
              [r0, d],
              [r0, -d],
            ] as const
          ).map((q) => new T.Vector2(q[0], q[1])),
          28,
        );
      M(vers, ring(0.032, 0.062, 0.022), dm('#9aa6b4', { roughness: 0.35 }), [bx + 0.24, by - 0.38, z], [PI / 2, 0, 0]);
      M(vers, ring(0.026, 0.033, 0.023), dm('#b88f5f', { roughness: 0.9 }), [bx + 0.24, by - 0.38, z], [PI / 2, 0, 0]);
    }

    // ladekastje met een microscoop, onder het gaatjesbord
    {
      const kx = -2.66;
      const kz = 0.25;
      M(vers, rbox(0.95, 0.52, 0.44, 0.025), hm(P.kast, { seed: 14 }), [kx, 0.26, kz]);
      const front = hm(P.kastFront, { seed: 15 });
      const knop = metaal(0xc9a24a, { roughness: 0.35 });
      const frontGeo = rbox(0.28, 0.2, 0.02, 0.012);
      const knopGeo = new T.SphereGeometry(0.02, 10, 8);
      for (let i = -1; i <= 1; i++)
        for (const y of [0.14, 0.37]) {
          M(vers, frontGeo, front, [kx + i * 0.305, y, kz + 0.225]);
          M(vers, knopGeo, knop, [kx + i * 0.305, y, kz + 0.245]);
        }
      contact(vers, kx, kz + 0.05, 1.3, 0.75, 0.5);
      const mic = new T.Group();
      mic.position.set(kx - 0.12, 0.52, kz);
      mic.rotation.y = 0.35;
      vers.add(mic);
      const room = dm('#ece6d8', { roughness: 0.45 });
      const zwart = dm('#2f2c2a', { roughness: 0.5 });
      M(mic, rbox(0.24, 0.045, 0.3, 0.015), zwart, [0, 0.0225, 0]);
      M(mic, rbox(0.07, 0.4, 0.09, 0.025), room, [0, 0.24, -0.09], [0.12, 0, 0]);
      M(mic, rbox(0.2, 0.022, 0.18, 0.008), zwart, [0, 0.2, 0.04]);
      M(mic, new T.CylinderGeometry(0.04, 0.04, 0.26, 16), room, [0, 0.4, 0.0], [0.42, 0, 0]);
      M(mic, new T.CylinderGeometry(0.028, 0.028, 0.08, 14), zwart, [0, 0.54, 0.06], [0.42, 0, 0]);
      M(mic, new T.CylinderGeometry(0.05, 0.05, 0.03, 16), zwart, [0, 0.29, 0.05]);
      M(mic, new T.CylinderGeometry(0.014, 0.01, 0.06, 8), metaal(0xc6ccd4), [0, 0.25, 0.06]);
      M(mic, new T.CylinderGeometry(0.04, 0.04, 0.11, 16), zwart, [0, 0.16, -0.09], [0, 0, PI / 2]);
      M(mic, new T.CylinderGeometry(0.035, 0.035, 0.01, 18), metaal(0xdfe4ea, { roughness: 0.15 }), [0, 0.09, 0.04], [0.5, 0, 0]);
    }

    // plankje met potjes en stalen, rechts van het scherm
    {
      const sx = 2.6;
      const sy = 1.76;
      const top = sy + 0.0225;
      const sz = 0.15;
      M(vers, rbox(1.16, 0.045, 0.3, 0.012), hm(HOUT_LICHT, { seed: 19 }), [sx, sy, sz]);
      const steun = dm(P.donker, { roughness: 0.5 });
      for (const x of [sx - 0.42, sx + 0.42]) M(vers, rbox(0.03, 0.18, 0.2, 0.01), steun, [x, sy - 0.11, 0.1]);
      const pot = (x: number, h: number, inhoud: string, deksel: string) => {
        M(vers, new T.CylinderGeometry(0.058, 0.058, h * 0.6, 18), dm(inhoud, { roughness: 0.9 }), [x, top + h * 0.3, sz]);
        M(vers, new T.CylinderGeometry(0.066, 0.066, h, 18, 1, true), glas(), [x, top + h / 2, sz]);
        M(vers, new T.CylinderGeometry(0.07, 0.07, 0.035, 18), dm(deksel, { roughness: 0.55 }), [x, top + h + 0.017, sz]);
      };
      pot(sx - 0.45, 0.2, '#c7a873', '#9c4a3f');
      pot(sx - 0.27, 0.16, '#8fa3a8', '#6b7f58');
      const v2 = (lijst: readonly (readonly [number, number])[]) => lijst.map((p) => new T.Vector2(p[0], p[1]));
      const kolf = new T.LatheGeometry(
        v2([
          [0.0, 0],
          [0.085, 0],
          [0.09, 0.012],
          [0.036, 0.15],
          [0.03, 0.165],
          [0.03, 0.23],
          [0.036, 0.236],
        ]),
        24,
      );
      M(vers, kolf, glas(0xd8eef7, 0.3), [sx - 0.04, top, sz]);
      M(
        vers,
        new T.LatheGeometry(
          v2([
            [0, 0.006],
            [0.08, 0.006],
            [0.084, 0.014],
            [0.055, 0.085],
            [0, 0.085],
          ]),
          24,
        ),
        dm('#6c9a8a', { roughness: 0.3, transparent: true, opacity: 0.85 }),
        [sx - 0.04, top, sz],
      );
      M(vers, rbox(0.22, 0.04, 0.16, 0.01), hm(P.kast, { seed: 23 }), [sx + 0.2, top + 0.02, sz]);
      [dm('#f4f1ea', { roughness: 0.9 }), metaal(0xd9dde3, { roughness: 0.3 }), dm('#1d1d20', { roughness: 0.9 }), glas(0xbfe6ff, 0.4)].forEach((mat, i) => {
        const h = 0.12 + i * 0.02;
        M(vers, rbox(0.18, h, 0.008, 0.003), mat, [sx + 0.2, top + 0.04 + h / 2, sz + 0.05 - i * 0.035]);
      });
      const px = sx + 0.47;
      M(vers, new T.CylinderGeometry(0.055, 0.042, 0.1, 16), dm('#b0704f', { roughness: 0.9 }), [px, top + 0.05, sz]);
      M(vers, new T.CylinderGeometry(0.05, 0.05, 0.01, 16), dm('#4a3828'), [px, top + 0.095, sz]);
      const blad = dm('#748f5a', { roughness: 0.7 });
      const bladGeo = new T.SphereGeometry(0.05, 10, 8);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2;
        const b = M(vers, bladGeo, blad, [px + Math.cos(a) * 0.035, top + 0.17, sz + Math.sin(a) * 0.035], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]);
        b.scale.set(0.45, 1.6, 0.2);
      }
    }

    // klok boven het plankje (staat stil)
    M(vers, new T.CylinderGeometry(0.21, 0.21, 0.05, 36), hm(P.lijst, { seed: 41 }, { roughness: 0.5 }), [2.62, 2.5, 0.02], [PI / 2, 0, 0]);
    M(vers, new T.CircleGeometry(0.18, 36), nieuwStd({ map: TEX.klok(), roughness: 0.6, envMap: env, envMapIntensity: AMB }), [2.62, 2.5, 0.047]);

    // plant in een potje op de linker afdeklat, achteraan
    {
      const px = -3.37;
      const pz = 0.75;
      const py = H + 0.06;
      const wv = <X extends Mat>(m: X) => wegAlsBuiten(m, -1);
      M(vers, new T.CylinderGeometry(0.085, 0.065, 0.15, 18), wv(dm('#b0704f', { roughness: 0.85 })), [px, py + 0.075, pz]);
      M(vers, new T.CylinderGeometry(0.09, 0.09, 0.03, 18), wv(dm('#a2664a', { roughness: 0.85 })), [px, py + 0.14, pz]);
      M(vers, new T.CylinderGeometry(0.075, 0.075, 0.01, 18), wv(dm('#4a3828')), [px, py + 0.152, pz]);
      const blad = wv(dm('#6f8c58', { roughness: 0.7 }));
      const bladGeo = new T.SphereGeometry(0.06, 10, 8);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * PI * 2 + 0.3;
        const k = 0.8 + (i % 3) * 0.15;
        const b = M(vers, bladGeo, blad, [px + Math.cos(a) * 0.05, py + 0.2 + 0.07 * k, pz + Math.sin(a) * 0.05], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]);
        b.scale.set(0.5, 1.7 * k, 0.22);
      }
      wegAlsBuiten(contact(vers, px, pz, 0.3, 0.3, 0.35).material as Mat, -1);
    }

    // rekje met reageerbuizen, links midden op de tafel
    {
      const rx = -2.05;
      const rz = 1.6;
      const hout = hm(HOUT_LICHT, { seed: 27 });
      const rek = new T.Group();
      rek.position.set(rx, 0, rz);
      rek.rotation.y = 0.25;
      vers.add(rek);
      M(rek, rbox(0.46, 0.03, 0.15, 0.01), hout, [0, 0.015, 0]);
      M(rek, rbox(0.46, 0.025, 0.15, 0.01), hout, [0, 0.17, 0]);
      for (const s of [-1, 1]) M(rek, rbox(0.03, 0.17, 0.15, 0.008), hout, [s * 0.215, 0.09, 0]);
      ['#6c9a8a', '#c49a4e', '#b07a86', '#8aa57a'].forEach((k, i) => {
        const x = -0.15 + i * 0.1;
        const hv = 0.07 + (i % 2) * 0.04;
        M(rek, new T.CylinderGeometry(0.019, 0.019, hv, 12), dm(k, { roughness: 0.35, transparent: true, opacity: 0.88 }), [x, 0.035 + hv / 2, 0]);
        M(rek, new T.CylinderGeometry(0.023, 0.023, 0.26, 12, 1, true), glas(), [x, 0.15, 0]);
      });
      contact(vers, rx, rz, 0.8, 0.4, 0.4);
    }

    // snijmat met een schrift en een potlood, links vooraan
    {
      const mx = -2.3;
      const mz = 3.65;
      M(vers, new T.BoxGeometry(1.5, 0.008, 1.4), nieuwStd({ map: TEX.snijmat(), roughness: 0.8, envMap: env, envMapIntensity: AMB }), [mx, 0.004, mz], [0, 0.05, 0]);
      const s = new T.Group();
      s.position.set(mx - 0.22, 0.008, mz - 0.05);
      s.rotation.y = 0.28;
      vers.add(s);
      M(s, rbox(0.44, 0.045, 0.58, 0.012), dm(P.schrift, { roughness: 0.75 }), [0, 0.0225, 0]);
      M(s, rbox(0.42, 0.034, 0.56, 0.006), dm('#f3ecdb', { roughness: 0.95 }), [0.012, 0.0225, 0]);
      M(s, rbox(0.02, 0.048, 0.585, 0.004), dm('#2f2c2a'), [0.15, 0.0235, 0]);
      M(s, new T.PlaneGeometry(0.03, 0.14), dm('#a5483f', { side: T.DoubleSide }), [-0.05, 0.004, 0.33], [-PI / 2, 0, 0.15]);
      const p = new T.Group();
      p.position.set(mx + 0.32, 0.026, mz + 0.12);
      p.rotation.y = -0.55;
      vers.add(p);
      M(p, new T.CylinderGeometry(0.018, 0.018, 0.4, 6), dm('#d9b24a', { roughness: 0.5 }), [0, 0, 0], [0, 0, PI / 2]);
      M(p, new T.ConeGeometry(0.018, 0.06, 6), hm(HOUT_LICHT), [-0.23, 0, 0], [0, 0, PI / 2]);
      M(p, new T.CylinderGeometry(0.019, 0.019, 0.04, 8), dm('#d98c8c'), [0.22, 0, 0], [0, 0, PI / 2]);
      const tri = new T.Shape();
      tri.moveTo(-0.26, 0);
      tri.lineTo(0.26, 0);
      tri.lineTo(0, 0.26);
      tri.closePath();
      const gat = new T.Path();
      gat.absarc(0, 0.035, 0.03, 0, PI, false);
      gat.closePath();
      tri.holes.push(gat);
      const geoT = new T.ExtrudeGeometry(tri, { depth: 0.006, bevelEnabled: false, curveSegments: 10 });
      geoT.rotateX(-PI / 2);
      const geodrie = nieuwStd({ color: 0xdff1f7, map: TEX.geodrie(), roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false, envMap: env, envMapIntensity: 0.6 });
      M(vers, geoT, geodrie, [mx + 0.45, 0.009, mz - 0.38], [0, -0.35, 0]);
      M(vers, rbox(0.12, 0.04, 0.07, 0.012), dm('#d98c8c', { roughness: 0.8 }), [mx - 0.5, 0.028, mz + 0.5], [0, 0.4, 0]);
      contact(vers, mx, mz, 1.8, 1.7, 0.25);
    }

    // boeken met een bladwijzer en een beker met potloden, rechts
    {
      const bx = taak === 'stoffen' ? 2.6 : 2.85;
      const bz = taak === 'stoffen' ? 4.15 : 2.55;
      let y = 0;
      for (const [k, d, r] of [
        ['#6a7f86', 0.065, 0.1],
        ['#94704e', 0.055, -0.14],
        ['#76657a', 0.06, 0.04],
      ] as const) {
        M(vers, rbox(0.38, d, 0.5, 0.012), dm(k, { roughness: 0.8 }), [bx, y + d / 2, bz], [0, r, 0]);
        y += d;
      }
      M(vers, new T.PlaneGeometry(0.03, 0.13), dm('#a5483f', { side: T.DoubleSide }), [bx - 0.04, 0.11, bz + 0.29], [0.2, 0, 0]);
      contact(vers, bx, bz, 0.7, 0.8, 0.45);
      const kx = taak === 'stoffen' ? 3.0 : 2.95;
      const kz = taak === 'stoffen' ? 3.6 : 4.2;
      M(vers, new T.CylinderGeometry(0.085, 0.08, 0.22, 20, 1, true), glas(0xd8eef7, 0.32), [kx, 0.11, kz]);
      M(vers, new T.CircleGeometry(0.08, 20), glas(0xd8eef7, 0.32), [kx, 0.004, kz], [-PI / 2, 0, 0]);
      const potloodGeo = new T.CylinderGeometry(0.014, 0.014, 0.34, 6);
      (
        [
          ['#d9b24a', 0.15, 0.1],
          ['#6b7f58', -0.12, 0.2],
          ['#9c4a3f', 0.05, -0.18],
        ] as const
      ).forEach(([k, rx, rz], i) => M(vers, potloodGeo, dm(k, { roughness: 0.55 }), [kx + rz * 0.15, 0.18, kz + rx * 0.15], [rx, i, rz]));
      contact(vers, kx, kz, 0.4, 0.4, 0.4);
    }

    ctx.zetVersiering(vers);
    return { scherm, zijscherm };
  }

  // ═════════════════════════ voorwerpen (lk-labo.js r. 424-538) ═════════════════════════

  /** Het vel van gekreukt aluminiumfolie. */
  function kreukGeo(): THREE.PlaneGeometry {
    const geo = new T.PlaneGeometry(0.8, 0.8, 22, 22);
    const p = geo.attributes.position as THREE.BufferAttribute;
    const r = rng(17);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const rand = Math.abs(x) > 0.39 || Math.abs(y) > 0.39 ? 0.35 : 1;
      p.setZ(i, (Math.sin(x * 23 + y * 7) * 0.006 + Math.sin(y * 31 - x * 11) * 0.005 + (r() - 0.5) * 0.016) * rand);
      p.setX(i, x + (r() - 0.5) * 0.008 * rand);
      p.setY(i, y + (r() - 0.5) * 0.008 * rand);
    }
    geo.computeVertexNormals();
    return geo;
  }

  /** De stofhouder: oorsprong in het midden van het vel (0,6 boven de vloer); het vel kijkt naar +z. */
  function houder(): Houder {
    const g = new T.Group() as Houder;
    const staalM = metaal(0xb9c0c8, { roughness: 0.3, envMapIntensity: 0.9 });
    const voetM = merk(w.mat.std(P.donker, { roughness: 0.5 }));
    const klemM = nieuwStd({ color: lin(P.meter), roughness: 0.38, envMap: env, envMapIntensity: 0.22 });
    mesh(g, new T.CylinderGeometry(0.15, 0.17, 0.04, 32), voetM, [0, -0.58, 0], { cast: false });
    mesh(g, new T.CylinderGeometry(0.045, 0.055, 0.03, 20), staalM, [0, -0.545, 0], { cast: false });
    mesh(g, new T.CylinderGeometry(0.018, 0.018, 0.1, 12), staalM, [0, -0.49, 0], { cast: false });
    const klemGeo = rbox(0.38, 0.085, 0.028, 0.01);
    for (const s of [-1, 1]) mesh(g, klemGeo, klemM, [0, -0.405, s * 0.021], { cast: false });
    mesh(g, rbox(0.38, 0.025, 0.07, 0.008), klemM, [0, -0.45, 0], { cast: false });
    mesh(g, new T.CylinderGeometry(0.03, 0.03, 0.03, 16), voetM, [0.13, -0.405, 0.05], { rot: [PI / 2, 0, 0], cast: false });
    mesh(g, new T.CylinderGeometry(0.008, 0.008, 0.03, 8), staalM, [0.13, -0.405, 0.03], { rot: [PI / 2, 0, 0], cast: false });
    w.blob(g, 0, 0, 0.5, 0.5, 0.45).position.y = -0.596 + 0.016;
    // het vel: plat (karton, papier, glas, spiegel) of gekreukt (aluminiumfolie)
    const velM = nieuwStd({ color: 0xffffff, roughness: 0.9, metalness: 0, envMap: env, envMapIntensity: 0.3 });
    const vel = mesh(g, new T.BoxGeometry(0.8, 0.8, 0.012), velM, [0, 0, 0]);
    vel.castShadow = true;
    const kreukM = metaal(0xd9dde3, { roughness: 0.33, flatShading: true, side: T.DoubleSide, envMapIntensity: 0.8 });
    const kreuk = mesh(g, kreukGeo(), kreukM, [0, 0, 0]);
    kreuk.castShadow = true;
    kreuk.visible = false;
    const rand = new T.Group(); // lichtblauwe glasrand
    g.add(rand);
    rand.visible = false;
    const randM = nieuwStd({ color: 0x8ccfe8, roughness: 0.1, transparent: true, opacity: 0.9, envMap: env, envMapIntensity: 0.8 });
    for (const [bw, bh, x, y] of [
      [0.8, 0.014, 0, 0.4],
      [0.8, 0.014, 0, -0.4],
      [0.014, 0.8, 0.4, 0],
      [0.014, 0.8, -0.4, 0],
    ] as const)
      mesh(rand, new T.BoxGeometry(bw, bh, 0.016), randM, [x, y, 0], { cast: false });
    // een echt spiegelbeeld voor de stof 'spiegel' (niet in de stand 'laag')
    const maak = ctx.maakReflector;
    let refl: THREE.Mesh | null = null;
    if (maak && dInst.spiegels === 'reflector') {
      try {
        const geo = neem(new T.PlaneGeometry(0.77, 0.77));
        const r = maak(geo, { textureWidth: SPIEGEL_KAART, textureHeight: SPIEGEL_KAART, color: 0x8c939b, clipBias: 0.003, shader: SPIEGEL_SHADER });
        // dispose() van het spiegelbeeld geeft zijn doel en zijn materiaal vrij
        ctx.sceneBak.neem(r);
        r.castShadow = false;
        r.receiveShadow = false;
        r.position.set(0, 0, 0.0075);
        r.visible = false;
        g.add(r);
        refl = r;
      } catch (e) {
        console.warn('Kijkdoos: geen spiegelbeeld in het labo', e);
        refl = null;
      }
    }
    const papier = w.tex.papier('#ffffff');
    g.userData = {
      zetStof(s: Stof) {
        const op = s.opac;
        const alu = !!s.metaal && s.id !== 'spiegel';
        const spiegel = !!s.metaal && !alu;
        const isGlas = s.id === 'glas' || (!s.metaal && op < 0.45);
        vel.visible = !alu;
        kreuk.visible = alu;
        rand.visible = isGlas;
        velM.color.copy(lin(s.kleur));
        velM.map = null;
        velM.metalness = 0;
        velM.roughness = 0.92;
        velM.envMapIntensity = 0.3;
        if (refl) refl.visible = spiegel;
        if (spiegel && refl) {
          velM.color.set(0x5b636d);
          velM.metalness = 0.8;
          velM.roughness = 0.35;
          velM.envMapIntensity = 0.4;
        } else if (spiegel) {
          velM.color.set(0xdfe6ee);
          velM.metalness = 1;
          velM.roughness = 0.05;
          velM.envMapIntensity = 0.6;
        } else if (isGlas) {
          velM.roughness = 0.06;
          velM.envMapIntensity = 0.9;
        } else {
          velM.map = papier;
          velM.roughness = s.id === 'calque' ? 0.6 : 0.92;
        }
        velM.transparent = op < 1;
        velM.opacity = op;
        velM.depthWrite = op >= 1;
        velM.needsUpdate = true;
        if (alu) kreukM.color.copy(lin(s.kleur));
      },
    };
    return g;
  }

  /**
   * De lichtmeter: een speelgoedachtig toestel met een grote wijzerplaat (0 tot 10); oorsprong aan de voet, plaat naar
   * +z. Het letterbord staat op een stokje boven het toestel en draait altijd naar de kijker (een sprite).
   */
  function meter(): Meter {
    const g = new T.Group() as Meter;
    const romp = nieuwStd({ color: lin(P.meter), roughness: 0.38, envMap: env, envMapIntensity: 0.3 });
    const donker = merk(w.mat.std(lin(P.meterDonker), { roughness: 0.5 }));
    const rubber = merk(w.mat.std('#22252c', { roughness: 0.9 }));
    const voetGeo = rbox(0.09, 0.03, 0.2, 0.012);
    for (const x of [-0.16, 0.16]) mesh(g, voetGeo, rubber, [x, 0.015, 0], { cast: false });
    mesh(g, rbox(0.46, 0.44, 0.22, 0.05, 4), romp, [0, 0.25, 0]);
    mesh(g, rbox(0.42, 0.32, 0.024, 0.03), donker, [0, 0.27, 0.104], { cast: false });
    const plaat = TEX.wijzerplaat();
    const plaatM = nieuwStd({ map: plaat, roughness: 0.55, envMap: env, envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: plaat, emissiveIntensity: 0.16 });
    mesh(g, new T.PlaneGeometry(0.39, 0.28), plaatM, [0, 0.27, 0.1166], { cast: false });
    // wijzer: draait rond een spil 0,03 boven de onderrand van de plaat
    const spil = new T.Group();
    spil.position.set(0, 0.16, 0.121);
    g.add(spil);
    const wijzerM = merk(w.mat.std('#c81e1e', { roughness: 0.5 })) as THREE.MeshStandardMaterial;
    mesh(spil, rbox(0.016, 0.21, 0.005, 0.002), wijzerM, [0, 0.085, 0], { cast: false });
    mesh(g, new T.CylinderGeometry(0.022, 0.022, 0.012, 16), donker, [0, 0.16, 0.124], { rot: [PI / 2, 0, 0], cast: false });
    // lichtoog bovenop
    mesh(g, new T.CylinderGeometry(0.05, 0.055, 0.025, 20), donker, [0.12, 0.48, 0], { cast: false });
    mesh(g, new T.SphereGeometry(0.045, 20, 10, 0, PI * 2, 0, PI / 2), merk(w.mat.glans('#eef3f8', { roughness: 0.25 })), [0.12, 0.49, 0], { cast: false });
    // letterbord (verschijnt met label())
    const stok = mesh(g, new T.CylinderGeometry(0.012, 0.012, 0.22, 8), donker, [-0.1, 0.58, 0], { cast: false });
    stok.visible = false;
    const bordM = neem(new T.SpriteMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false }));
    const bord = new T.Sprite(bordM);
    bord.scale.set(0.3, 0.3, 1);
    bord.position.set(-0.1, 0.82, 0);
    bord.renderOrder = 3;
    bord.visible = false;
    g.add(bord);
    w.blob(g, 0, 0, 0.7, 0.45, 0.5);
    g.userData = {
      zet(v: number | null) {
        if (v == null || Number.isNaN(v)) {
          spil.rotation.z = WIJZER_A;
          plaatM.color.set(0x80858f);
          plaatM.emissiveIntensity = 0;
          wijzerM.color.set('#8a3a3a');
          return;
        }
        const t = Math.max(0, Math.min(1, v));
        spil.rotation.z = WIJZER_A - t * 2 * WIJZER_A;
        plaatM.color.set(0xffffff);
        plaatM.emissiveIntensity = 0.16;
        wijzerM.color.set('#c81e1e');
      },
      label(L: string) {
        const t = String(L || '').slice(0, 2);
        if (t) {
          bordM.map = TEX.letter(t);
          bordM.needsUpdate = true;
        }
        bord.visible = stok.visible = !!t;
      },
    };
    g.userData.zet(null);
    return g;
  }

  /** Het gordijnstaal: stof (1,2 × 1,1, met plooien) aan een stang op een standaard; oorsprong aan de voet. */
  function gordijnstaal(): Staal {
    const g = new T.Group() as Staal;
    const staalM = metaal(0xc3c9d1, { roughness: 0.3, envMapIntensity: 0.9 });
    const voetM = merk(w.mat.std(P.donker, { roughness: 0.5 }));
    const paalGeo = new T.CylinderGeometry(0.017, 0.017, 1.22, 12);
    const knopGeo = new T.SphereGeometry(0.03, 14, 10);
    for (const s of [-1, 1]) {
      mesh(g, rbox(0.08, 0.04, 0.46, 0.015), voetM, [s * 0.72, 0.02, 0], { cast: false });
      mesh(g, paalGeo, staalM, [s * 0.72, 0.65, 0], { cast: false });
      mesh(g, knopGeo, staalM, [s * 0.72, 1.27, 0], { cast: false });
      w.blob(g, s * 0.72, 0, 0.3, 0.6, 0.4);
    }
    mesh(g, new T.CylinderGeometry(0.014, 0.014, 1.44, 12), staalM, [0, 1.21, 0], { rot: [0, 0, PI / 2], cast: false });
    const ringGeo = new T.TorusGeometry(0.028, 0.006, 6, 16);
    const klemGeo = rbox(0.025, 0.04, 0.014, 0.004);
    for (let i = 0; i < 6; i++) {
      const x = -0.55 + i * 0.22;
      mesh(g, ringGeo, staalM, [x, 1.21, 0], { rot: [0, PI / 2, 0], cast: false });
      mesh(g, klemGeo, voetM, [x, 1.165, 0], { cast: false });
    }
    // de stof
    const geo = new T.PlaneGeometry(1.2, 1.1, 72, 12);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = (0.55 - y) / 1.1;
      p.setZ(i, Math.sin((x / 1.2) * PI * 2 * 5 + 0.4) * (0.02 + 0.02 * t) + Math.sin((x / 1.2) * PI * 2 * 2.2) * 0.012 * t);
    }
    geo.computeVertexNormals();
    const stofM = nieuwStd({ color: 0xffffff, roughness: 0.88, side: T.DoubleSide, envMap: env, envMapIntensity: 0.3 });
    const stof = mesh(g, geo, stofM, [0, 0.6, 0]);
    stof.castShadow = true;
    stof.receiveShadow = true;
    w.blob(g, 0, 0.05, 1.5, 0.45, 0.35);
    // De schaduw van de vitrage volgt de gaatjes (alfa). Het prototype gaf daarvoor een eigen customDepthMaterial met
    // alphaTest 0,5; r162 overschrijft alphaTest (en alphaMap, side) van dat materiaal met die van de stof
    // (WebGLShadowMap.getDepthMaterial), dus zou de schaduw een volle rechthoek worden. Daarom staat alphaTest 0,5 op de
    // stof zelf: de schaduw volgt de gaatjes, en wat je ziet verandert nauwelijks (de gaatjes waren al doorzichtig;
    // alleen de randjes van de draden zijn scherper).
    g.userData = {
      zetStof(gd: { kleur: number; op: number }) {
        const op = gd.op;
        const vitrage = op < 0.6;
        stofM.color.copy(lin(gd.kleur));
        if (vitrage) {
          stofM.map = null;
          stofM.alphaMap = TEX.kant();
          stofM.opacity = Math.min(1, op + 0.4);
          stofM.transparent = true;
          stofM.depthWrite = false;
          stofM.roughness = 0.8;
          stofM.alphaTest = 0.5;
        } else {
          const o2 = Math.min(1, op + 0.1);
          stofM.alphaMap = null;
          stofM.map = TEX.weefsel();
          stofM.opacity = o2;
          stofM.transparent = o2 < 1;
          stofM.depthWrite = o2 >= 1;
          stofM.roughness = op >= 1 ? 0.95 : 0.85;
          stofM.alphaTest = 0;
        }
        stofM.needsUpdate = true;
      },
    };
    return g;
  }

  return { decor, houder, meter, gordijnstaal };
}

/** Een spot zonder schaduw die naar `doel` schijnt; decay 0 zoals een spot met distance 0 in r128. */
function spot(ctx: SceneContext, pos: V3, doel: V3, hoek: number, penumbra: number): THREE.SpotLight {
  const { T, root } = ctx;
  const s = new T.SpotLight(0xfff1c9, 0, 0, hoek, penumbra, 0);
  s.position.set(pos[0], pos[1], pos[2]);
  const d = new T.Object3D();
  d.position.set(doel[0], doel[1], doel[2]);
  root.add(d);
  s.target = d;
  root.add(s);
  return s;
}

/** 'Stoffen in de lichtstraal' (lk.html r. 741-768). */
function bouwStoffen(ctx: SceneContext): Opstelling {
  const { w, root, LICHT } = ctx;
  const lb = maakLabo(ctx);
  ctx.hemi.intensity = 0.2 * LICHT;
  lb.decor('stoffen');
  ctx.zetZicht('schuin');
  ctx.view.target.set(0.8, 0.75, 1.8);
  ctx.view.yaw = -0.42;
  ctx.view.pitch = 0.36;
  ctx.view.dist = 7.6;
  ctx.camUpdate();
  const zl = w.zaklamp({ angle: 0.11, penumbra: 0.25, intensity: 1.6, y: 0.6, bundelLengte: 1.45, bundelSterkte: 0.55, stofjes: true });
  zl.groep.position.set(0, 0.6, 3.6);
  zl.sp.target.position.set(0, 0, -5);
  root.add(zl.groep);
  const h = lb.houder();
  h.position.set(0, 0.6, 2.0);
  h.rotation.y = Math.PI / 4;
  root.add(h);
  // zichtbare bundels: doorgelaten (naar achter) en teruggekaatst (opzij)
  const bDoor = w.bundel({ lengte: 1.9, hoek: 0.07, sterkte: 0.6 });
  bDoor.position.set(0, 0.6, 1.98);
  bDoor.lookAt(0, 0.6, 0);
  root.add(bDoor);
  const bTerug = w.bundel({ lengte: 2.2, hoek: 0.07, sterkte: 0.6 });
  bTerug.position.set(0.03, 0.6, 2.0);
  bTerug.lookAt(2.3, 0.6, 2.0);
  root.add(bTerug);
  const meterA = lb.meter();
  meterA.position.set(-1.15, 0, 0.42);
  meterA.userData.label('A');
  root.add(meterA);
  const meterB = lb.meter();
  meterB.position.set(1.95, 0, 1.0);
  meterB.rotation.y = -Math.PI / 2.6;
  meterB.userData.label('B');
  root.add(meterB);
  // doorgelaten licht (naar het scherm achter) en teruggekaatst licht (naar het zijscherm)
  const door = spot(ctx, [0, 0.6, 1.95], [0, 0.6, 0], 0.14, 0.5);
  const terug = spot(ctx, [0.05, 0.6, 2.0], [2.3, 0.6, 2.0], 0.14, 0.5);
  const sterkte = (b: THREE.Mesh) => (b.material as THREE.ShaderMaterial).uniforms.sterkte as { value: number };
  return {
    zaklamp: zl,
    werkBij() {
      const t = ctx.toestand;
      if (t.scene !== 'stoffen') return;
      const s = STOFFEN.find((x) => x.id === t.stof) ?? (STOFFEN[0] as Stof);
      h.userData.zetStof(s);
      // voorspel eerst: tot er gemeten is, blijft de zaklamp uit en verraadt het beeld niets
      const gm = t.gemeten;
      zl.zet(gm);
      sterkte(bDoor).value = 0.65 * s.T;
      sterkte(bTerug).value = 0.65 * s.R;
      bDoor.visible = gm && s.T > 0.02;
      bTerug.visible = gm && s.R > 0.02;
      const bb = bolletjes(s);
      meterA.userData.zet(gm ? bb.door / 10 : null);
      meterB.userData.zet(gm ? bb.terug / 10 : null);
      door.intensity = gm ? s.T * 1.6 * LICHT : 0;
      door.angle = s.wijd ? 0.5 : 0.12;
      door.penumbra = s.wijd ? 1 : 0.3;
      terug.intensity = gm ? s.R * 1.6 * LICHT : 0;
      terug.angle = s.wijd ? 0.6 : 0.12;
      terug.penumbra = s.wijd ? 1 : 0.3;
      ctx.beschrijf(beschrijfStof(s.id, gm));
    },
  };
}

/** 'Onderzoek: welk gordijn houdt het meeste licht tegen?' (lk.html r. 803-816), op 30 cm met de sterke lamp. */
function bouwGordijn(ctx: SceneContext): Opstelling {
  const { w, root, LICHT } = ctx;
  const lb = maakLabo(ctx);
  ctx.hemi.intensity = 0.22 * LICHT;
  lb.decor('gordijn');
  ctx.zetZicht('schuin');
  const zl = w.zaklamp({ angle: 0.3, penumbra: 0.4, intensity: 1.3, y: 0.6, bundelLengte: 1.6, bundelSterkte: 0.35, stofjes: true });
  zl.groep.position.set(0, 0.6, 1.2 + 30 / 10 + 0.23);
  zl.sp.target.position.set(0, 0, -5);
  root.add(zl.groep);
  const staal = lb.gordijnstaal();
  staal.position.set(0, 0, 1.2);
  root.add(staal);
  const meterM = lb.meter();
  meterM.position.set(1.55, 0, 0.5);
  meterM.rotation.y = -0.35;
  meterM.userData.label('M');
  root.add(meterM);
  const door = spot(ctx, [0, 0.6, 1.15], [0, 0.6, 0], 0.5, 0.8);
  return {
    zaklamp: zl,
    werkBij() {
      const t = ctx.toestand;
      if (t.scene !== 'gordijn') return;
      staal.userData.zetStof(GORDIJNEN[t.gordijn]);
      const v = gordijnMeting(t.gordijn);
      door.intensity = Math.min(1.6, (v / 100) * 1.6) * LICHT;
      meterM.userData.zet(v / 100);
      ctx.beschrijf(beschrijfGordijn(t.gordijn));
    },
  };
}

export function bouw(ctx: SceneContext, t: StoffenScene | GordijnScene): Opstelling {
  return t.scene === 'stoffen' ? bouwStoffen(ctx) : bouwGordijn(ctx);
}
