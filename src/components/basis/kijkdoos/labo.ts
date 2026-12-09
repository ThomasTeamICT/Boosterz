// Het lichtlabo van het 6de leerjaar (LM-2: nog een stub). Een eigen lui chunk, geladen door kijkdoos3d.ts met
// import('./labo') als de kijkdoos een scène van het 6de toont.
//
// Wat er al staat: de terugval van het prototype (een eenvoudige vloer en een scherm, lk.html r. 440) met de zaklamp,
// de houder met de gekozen stof, het zijscherm en de twee bundels in 'Stoffen in de lichtstraal', en de zaklamp met het
// gordijnstaal in 'Onderzoek gordijn'; de camera, het hemellicht, de sterktes en de plaatsen uit de bouw() van het
// prototype (lk.html r. 741-768 en 803-815); de beschrijving voor wie het beeld niet ziet (zesde.ts).
// Wat LM-3 invult: het labo van lk-labo.js (tafel, lichtmeters A, B en M met hun wijzer, het gordijnstaal met de stang,
// de Reflector voor de stof 'spiegel', de texturen), binnen dezelfde SceneContext en met dezelfde regels als
// poppenhuis.ts. Zie docs/basisonderwijs/LICHTKAMER-MOMENTEN.md, 'Het decor'.
//
// three komt nooit statisch binnen: alleen als `ctx.T`. Alles wat hier gemaakt wordt, gaat in de bak van de scène.

import type * as THREE from 'three';
import { GORDIJNEN, STOFFEN, beschrijfGordijn, beschrijfStof, gordijnMeting, type GordijnScene, type StoffenScene } from '../../../lib/basis/lichtkamer';
import type { Opstelling, SceneContext } from './sceneContext';

/** De terugval van het prototype: een vloer en een papieren scherm. */
function terugval(ctx: SceneContext): void {
  const { T, w, root } = ctx;
  const vloer = new T.Mesh(w.geo.g(new T.BoxGeometry(7.0, 0.14, 4.9)), w.mat.std(0xc9a77c));
  vloer.position.set(0, -0.07, 2.35);
  vloer.receiveShadow = true;
  root.add(vloer);
  const scherm = new T.Mesh(w.geo.g(new T.PlaneGeometry(6.3, 2.55)), w.mat.std(0xeeeae0, { roughness: 1 }));
  scherm.position.set(0, 1.275, 0);
  scherm.receiveShadow = true;
  root.add(scherm);
}

/** Een spot zonder schaduw die naar `doel` schijnt; decay 0 zoals een spot met distance 0 in r128. */
function spot(ctx: SceneContext, pos: [number, number, number], doel: [number, number, number], hoek: number, penumbra: number): THREE.SpotLight {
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

function bouwStoffen(ctx: SceneContext): Opstelling {
  const { T, w, root, LICHT } = ctx;
  ctx.hemi.intensity = 0.2 * LICHT;
  terugval(ctx);
  ctx.view.target.set(0.8, 0.75, 1.8);
  ctx.view.yaw = -0.42;
  ctx.view.pitch = 0.36;
  ctx.view.dist = 7.6;
  ctx.camUpdate();
  const zl = w.zaklamp({ angle: 0.11, penumbra: 0.25, intensity: 1.6, y: 0.6, bundelLengte: 1.45, bundelSterkte: 0.55, stofjes: true });
  zl.groep.position.set(0, 0.6, 3.6);
  zl.sp.target.position.set(0, 0, -5);
  root.add(zl.groep);
  // zijscherm voor het teruggekaatste licht
  const zij = new T.Mesh(w.geo.g(new T.PlaneGeometry(2.6, 1.6)), w.mat.std(0xe4e7ee, { roughness: 1, side: T.DoubleSide }));
  zij.position.set(2.3, 0.8, 2.0);
  zij.rotation.y = -Math.PI / 2;
  zij.receiveShadow = true;
  root.add(zij);
  // de houder met de stof
  const houder = new T.Group();
  const velMat = w.mat.std(0xffffff, { side: T.DoubleSide });
  const vel = new T.Mesh(w.geo.g(new T.PlaneGeometry(0.8, 0.8)), velMat);
  vel.castShadow = true;
  houder.add(vel);
  const stok = new T.Mesh(w.geo.g(new T.CylinderGeometry(0.03, 0.03, 0.5, 8)), w.mat.std(0x6b4f35));
  stok.position.y = -0.5;
  houder.add(stok);
  houder.position.set(0, 0.6, 2.0);
  houder.rotation.y = Math.PI / 4;
  root.add(houder);
  // zichtbare bundels: doorgelaten (naar achter) en teruggekaatst (opzij)
  const bDoor = w.bundel({ lengte: 1.9, hoek: 0.07, sterkte: 0.6 });
  bDoor.position.set(0, 0.6, 1.98);
  bDoor.lookAt(0, 0.6, 0);
  root.add(bDoor);
  const bTerug = w.bundel({ lengte: 2.2, hoek: 0.07, sterkte: 0.6 });
  bTerug.position.set(0.03, 0.6, 2.0);
  bTerug.lookAt(2.3, 0.6, 2.0);
  root.add(bTerug);
  const door = spot(ctx, [0, 0.6, 1.95], [0, 0.6, 0], 0.14, 0.5);
  const terug = spot(ctx, [0.05, 0.6, 2.0], [2.3, 0.6, 2.0], 0.14, 0.5);
  const sterkte = (b: THREE.Mesh) => (b.material as THREE.ShaderMaterial).uniforms.sterkte as { value: number };
  return {
    zaklamp: zl,
    werkBij() {
      const t = ctx.toestand;
      if (t.scene !== 'stoffen') return;
      const s = STOFFEN.find((x) => x.id === t.stof) ?? (STOFFEN[0] as (typeof STOFFEN)[number]);
      velMat.color.set(s.kleur);
      velMat.transparent = s.opac < 1;
      velMat.opacity = s.opac;
      velMat.metalness = s.metaal ? 0.6 : 0;
      velMat.roughness = s.metaal ? (s.id === 'alu' ? 0.35 : 0.08) : 0.9;
      velMat.needsUpdate = true;
      const gm = t.gemeten;
      zl.zet(gm);
      sterkte(bDoor).value = 0.65 * s.T;
      sterkte(bTerug).value = 0.65 * s.R;
      bDoor.visible = gm && s.T > 0.02;
      bTerug.visible = gm && s.R > 0.02;
      door.intensity = gm ? s.T * 1.6 * LICHT : 0;
      door.angle = s.wijd ? 0.5 : 0.12;
      door.penumbra = s.wijd ? 1 : 0.3;
      terug.intensity = gm ? s.R * 1.6 * LICHT : 0;
      terug.angle = s.wijd ? 0.6 : 0.12;
      terug.penumbra = s.wijd ? 1 : 0.3;
      // de lichtmeters A en B met hun wijzer komen in LM-3 (bolletjes() in zesde.ts geeft wat ze aanwijzen)
      ctx.beschrijf(beschrijfStof(s.id, gm));
    },
  };
}

function bouwGordijn(ctx: SceneContext): Opstelling {
  const { T, w, root, LICHT } = ctx;
  ctx.hemi.intensity = 0.22 * LICHT;
  terugval(ctx);
  ctx.zetZicht('schuin');
  const zl = w.zaklamp({ angle: 0.3, penumbra: 0.4, intensity: 1.3, y: 0.6, bundelLengte: 1.6, bundelSterkte: 0.35, stofjes: true });
  // de proef staat op 30 cm met de sterke lamp (lk.html r. 814)
  zl.groep.position.set(0, 0.6, 1.2 + 30 / 10 + 0.23);
  zl.sp.target.position.set(0, 0, -5);
  root.add(zl.groep);
  const staal = new T.Group();
  const stofMat = w.mat.std(0xffffff, { side: T.DoubleSide });
  const stof = new T.Mesh(w.geo.g(new T.PlaneGeometry(1.2, 1.1)), stofMat);
  stof.position.set(0, 0.6, 0);
  stof.castShadow = true;
  staal.add(stof);
  const stang = new T.Mesh(w.geo.g(new T.CylinderGeometry(0.02, 0.02, 1.4, 8)), w.mat.std(0x6b4f35));
  stang.position.set(0, 1.17, 0);
  stang.rotation.z = Math.PI / 2;
  staal.add(stang);
  staal.position.set(0, 0, 1.2);
  root.add(staal);
  const door = spot(ctx, [0, 0.6, 1.15], [0, 0.6, 0], 0.5, 0.8);
  return {
    zaklamp: zl,
    werkBij() {
      const t = ctx.toestand;
      if (t.scene !== 'gordijn') return;
      const g = GORDIJNEN[t.gordijn];
      stofMat.color.set(g.kleur);
      stofMat.transparent = g.op < 1;
      stofMat.opacity = g.op;
      stofMat.needsUpdate = true;
      const v = gordijnMeting(t.gordijn);
      door.intensity = Math.min(1.6, (v / 100) * 1.6) * LICHT;
      ctx.beschrijf(beschrijfGordijn(t.gordijn));
    },
  };
}

export function bouw(ctx: SceneContext, t: StoffenScene | GordijnScene): Opstelling {
  return t.scene === 'stoffen' ? bouwStoffen(ctx) : bouwGordijn(ctx);
}
