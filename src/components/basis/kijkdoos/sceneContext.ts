// Wat de 3D-motor (kijkdoos3d.ts) aan een decor van kleuter of 6de geeft (poppenhuis.ts, labo.ts), en wat het decor
// teruggeeft (LM-2). Alleen types: geen three, geen code. Zo kan een decor in zijn eigen luie chunk staan en importeert
// het statisch alleen de hoofdbundel, vendor en 'lichtkamer' (checkKijkdoosChunks in src/lib/swBuild.ts).
//
// Een decor maakt alles in de bak die op dat moment `w.staat.huidig` is (de motor zet die op de bak van de scène), of in
// `wereldBak` voor wat de hele tijd mag blijven (de cache van texturen). Wat geen bak kent (een Reflector, een
// CubeCamera met haar doel, de schaduwkaart van een licht, een InstancedMesh), legt het decor zelf in `sceneBak`.

import type * as THREE from 'three';
import type { Lamp, Voorwerp } from '../../../lib/basis/lichtkamer';
import type { Bak } from '../../../lib/basis/lichtkamer/kijkdoos/bak';
import type { DecorInstellingen } from '../../../lib/basis/lichtkamer/kijkdoos/decorStanden';
import type { Stand, StandInstellingen } from '../../../lib/basis/lichtkamer/kijkdoos/standen';
import type { SceneToestand, Zicht } from '../../../lib/basis/lichtkamer/kijkdoos/toestand';
import type { Three, Wereld, Zaklamp } from './wereld';

export type View = { yaw: number; pitch: number; dist: number; target: THREE.Vector3 };

/** De shader van een spiegelbeeld: dezelfde vorm als Reflector.ReflectorShader. */
export type SpiegelShader = {
  name?: string;
  uniforms: { color: { value: unknown }; tDiffuse: { value: unknown }; textureMatrix: { value: unknown } };
  vertexShader: string;
  fragmentShader: string;
};
export type SpiegelOpties = { color: THREE.ColorRepresentation; textureWidth: number; textureHeight: number; clipBias: number; shader: SpiegelShader };
/** Een spiegelbeeld zoals THREE.Reflector: een mesh die de scène gespiegeld in een eigen doel tekent. dispose() geeft het doel en het materiaal vrij. */
export type Spiegelbeeld = THREE.Mesh & { getRenderTarget(): THREE.WebGLRenderTarget | null; dispose(): void };

export type SceneContext = {
  T: Three;
  w: Wereld;
  /**
   * Maakt een spiegelbeeld (THREE.Reflector van r162, met three als parameter: zie maakReflector in kijkdoos3d.ts), of
   * null in de stand 'laag' (dan glanst de spiegel met de omgevingskaart, de terugval van het prototype).
   */
  maakReflector: ((geo: THREE.BufferGeometry, o: SpiegelOpties) => Spiegelbeeld) | null;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  /** Waar het decor alles in hangt; de motor maakt het leeg bij elke andere scène. */
  root: THREE.Group;
  hemi: THREE.HemisphereLight;
  /** Elke lichtsterkte van het prototype × π (r162 zonder useLegacyLights). */
  LICHT: number;
  wereldBak: Bak;
  sceneBak: Bak;
  vluchtigBak: Bak;
  /** Maakt nieuwe materialen en geometrie in deze bak. */
  metBak<R>(bak: Bak, f: () => R): R;
  /** Een tijdelijk object (een straal); het verdwijnt bij wisVluchtig(). */
  voegToe(x: THREE.Object3D): void;
  wisVluchtig(): void;
  cilinder(a: THREE.Vector3, b: THREE.Vector3, rad: number, m: THREE.Material): THREE.Mesh;
  pijl(a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material, rad?: number): THREE.Mesh;
  label(tekst: string, kleur?: string, bg?: string, size?: number): THREE.Sprite;
  straalMat(): THREE.Material;
  /** De zaklamp richt zich op het voorwerp (zoals in het schaduwtheater). */
  richtZaklamp(zl: Zaklamp, lamp: Lamp): void;
  /** De lichtstralen van de lens langs het silhouet tot op het scherm (in de vluchtige bak). */
  schaduwStralen(lamp: Lamp): void;
  zetZicht(z: Zicht): void;
  view: View;
  camUpdate(): void;
  vraagBeeld(): void;
  /** De versiering van het decor: de prikkelarme stand verbergt ze. */
  zetVersiering(g: THREE.Object3D | null): void;
  /** Een zin voor wie het beeld niet ziet. */
  beschrijf(tekst: string): void;
  /** Het kind veranderde iets in de kijkdoos zelf (de zaklamp gesleept): bijwerken en terugmelden. */
  verander(t: SceneToestand): void;
  /** Wat de kijkdoos nu toont (altijd genormaliseerd). */
  readonly toestand: SceneToestand;
  readonly stand: Stand;
  readonly instellingen: StandInstellingen;
  readonly decorInstellingen: DecorInstellingen;
  readonly voorwerp: Voorwerp;
  readonly stralen: boolean;
  readonly prikkelarm: boolean;
};

export type Opstelling = {
  /** Zet het beeld volgens ctx.toestand (en stralen, prikkelarm) en geeft de beschrijving. */
  werkBij(): void;
  /** De zaklamp die het kind kan slepen (met `sleepZ` en `lamp`). */
  zaklamp?: Zaklamp;
  lamp?: Lamp;
  /** De lamp slepen langs z. */
  sleepZ?: (z: number) => void;
  /** De prikkelarme stand veranderde (bv. opnieuw weerspiegelen). */
  zetPrikkelarm?: () => void;
};

export type DecorModule = {
  bouw(ctx: SceneContext, t: SceneToestand): Opstelling;
};
