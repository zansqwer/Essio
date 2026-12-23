import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FontLoader, type FontData } from 'three/examples/jsm/loaders/FontLoader.js';
import fontData from 'three/examples/fonts/helvetiker_bold.typeface.json';

// Clay-style game props. Everything is modelled facing +z, standing on y = 0.

const font = new FontLoader().parse(fontData as unknown as FontData);

export type ModelId =
  | 'camp' | 'scanner' | 'bomb' | 'scales' | 'clown' | 'skull'
  | 'glasses' | 'bubbles' | 'bubble' | 'thumb' | 'clear';

type V3 = [number, number, number];

/** Four shared materials per prop; `tint` eases between stone grey and lit ivory. */
export class Kit {
  a = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  b = new THREE.MeshStandardMaterial({ roughness: 0.62 });
  c = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  g = new THREE.MeshStandardMaterial({ roughness: 0.4 });
  private k: number;
  private accent: THREE.Color;

  constructor(accent: string, lit: boolean) {
    this.accent = new THREE.Color(accent);
    this.k = lit ? 1 : 0;
    this.apply();
  }
  tint(lit: boolean, dt: number) {
    const target = lit ? 1 : 0;
    if (this.k === target) return;
    this.k += (target - this.k) * Math.min(1, dt * 7);
    if (Math.abs(this.k - target) < 0.005) this.k = target;
    this.apply();
  }
  private apply() {
    const mix = (m: THREE.MeshStandardMaterial, off: string, on: THREE.Color | string) =>
      m.color.set(off).lerp(new THREE.Color(on), this.k);
    mix(this.a, '#8b8d91', '#f3efe6');
    mix(this.b, '#63656a', '#aaa59a');
    mix(this.c, '#2b2c30', '#35302f');
    mix(this.g, '#a9abb0', this.accent);
    this.g.emissive.copy(this.accent);
    this.g.emissiveIntensity = this.k * 0.28;
  }
}

function put(
  parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material,
  pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1],
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function group(parent: THREE.Object3D, pos: V3, rot: V3 = [0, 0, 0], s = 1) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  g.scale.setScalar(s);
  parent.add(g);
  return g;
}

const box = (w: number, h: number, d: number, r = 0.07) =>
  new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const ball = (r: number) => new THREE.SphereGeometry(r, 40, 28);
const rod = (r1: number, r2: number, h: number) => new THREE.CylinderGeometry(r1, r2, h, 28);

function slab(shape: THREE.Shape, depth: number, bevel = 0.05) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20,
  });
  return g.translate(0, 0, -depth / 2);
}

function roundRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r)
    .lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
    .lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r)
    .lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}

function tube(points: V3[], r: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 28, r, 12);
}

/** Cobbled plinth, with a word embossed on the front edge if there is one. */
function base(p: THREE.Object3D, k: Kit, label: string | null) {
  const lift = [0.02, -0.05, 0.03, -0.03, 0.01, -0.04, 0.04, 0, -0.03];
  for (let i = 0; i < 9; i++) {
    const x = (i % 3) - 1, z = Math.floor(i / 3) - 1;
    put(p, box(1.02, 0.4, 1.02, 0.1), k.b, [x * 1.05, -0.2 + Math.min(0, lift[i]), z * 1.05]);
  }
  put(p, box(3.24, 0.56, 3.24, 0.14), k.b, [0, -0.6, 0]);
  if (!label) return;
  const text = new TextGeometry(label, {
    font, size: 0.36, depth: 0.1, curveSegments: 8,
    bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.03, bevelSegments: 3,
  });
  text.center();
  put(p, text, k.a, [0, -0.61, 1.66]);
}

function sword(p: THREE.Object3D, k: Kit, pos: V3, rot: V3, s = 1) {
  const g = group(p, pos, rot, s);
  const blade = new THREE.Shape();
  blade.moveTo(-0.13, 0).lineTo(0.13, 0).lineTo(0.13, 1.45).lineTo(0, 1.75).lineTo(-0.13, 1.45).closePath();
  put(g, slab(blade, 0.03, 0.04), k.a);
  put(g, box(0.05, 1.3, 0.16, 0.02), k.b, [0, 0.68, 0]);
  put(g, box(0.78, 0.17, 0.24, 0.08), k.b, [0, -0.06, 0]);
  put(g, rod(0.075, 0.075, 0.42), k.c, [0, -0.34, 0]);
  for (let i = 0; i < 3; i++) put(g, new THREE.TorusGeometry(0.078, 0.02, 10, 24), k.b, [0, -0.22 - i * 0.12, 0], [Math.PI / 2, 0, 0]);
  put(g, ball(0.13), k.a, [0, -0.62, 0]);
}

function shield(p: THREE.Object3D, k: Kit, pos: V3, rot: V3, s = 1) {
  const g = group(p, pos, rot, s);
  const shape = (f: number) => {
    const h = new THREE.Shape();
    h.moveTo(0, 0.72 * f).quadraticCurveTo(0.3 * f, 0.6 * f, 0.6 * f, 0.6 * f)
      .quadraticCurveTo(0.66 * f, -0.35 * f, 0, -0.85 * f)
      .quadraticCurveTo(-0.66 * f, -0.35 * f, -0.6 * f, 0.6 * f)
      .quadraticCurveTo(-0.3 * f, 0.6 * f, 0, 0.72 * f);
    return h;
  };
  put(g, slab(shape(1), 0.1, 0.06), k.a);
  put(g, slab(shape(0.78), 0.06, 0.03), k.b, [0, 0, 0.12]);
  put(g, box(0.07, 1.1, 0.06, 0.03), k.a, [0, -0.03, 0.2]);
  put(g, ball(0.17), k.g, [0, 0.08, 0.2], [0, 0, 0], [1, 1, 0.7]);
}

function flag(p: THREE.Object3D, k: Kit, pos: V3, h: number, w: number, cloth: THREE.Material) {
  const g = group(p, pos);
  put(g, rod(0.06, 0.07, h), k.b, [0, h / 2, 0]);
  put(g, ball(0.12), k.a, [0, h + 0.06, 0]);
  const c = new THREE.BoxGeometry(w, w * 0.62, 0.06, 24, 1, 1);
  const v = c.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const u = v.getX(i) / w + 0.5;
    v.setZ(i, v.getZ(i) + Math.sin(u * 6.5) * 0.12 * u);
    v.setY(i, v.getY(i) + Math.sin(u * 5) * 0.05);
  }
  c.computeVertexNormals();
  put(g, c, cloth, [w / 2 + 0.05, h - w * 0.36, 0]);
}

function flame(p: THREE.Object3D, k: Kit, pos: V3, s: number) {
  const shape = (f: number) => {
    const h = new THREE.Shape();
    h.moveTo(0, 0).bezierCurveTo(0.34 * f, 0, 0.46 * f, 0.26 * f, 0.36 * f, 0.62 * f)
      .quadraticCurveTo(0.3 * f, 0.5 * f, 0.2 * f, 0.48 * f)
      .quadraticCurveTo(0.24 * f, 0.86 * f, -0.06 * f, 1.12 * f)
      .quadraticCurveTo(-0.02 * f, 0.78 * f, -0.2 * f, 0.6 * f)
      .quadraticCurveTo(-0.24 * f, 0.7 * f, -0.34 * f, 0.76 * f)
      .bezierCurveTo(-0.5 * f, 0.3 * f, -0.34 * f, 0, 0, 0);
    return h;
  };
  const g = group(p, pos, [0, -0.5, 0], s);
  put(g, slab(shape(1), 0.14, 0.07), k.g, [0, 0.06, 0]);
  put(g, slab(shape(0.5), 0.05, 0.04), k.a, [0, 0.08, 0.15]);
}

const builders: Record<ModelId, (p: THREE.Group, k: Kit) => void> = {
  camp(p, k) {
    // palisade along the back and left
    for (let i = 0; i < 8; i++) {
      const h = 1.05 + (i % 3) * 0.09;
      const at = (x: number, z: number) => {
        put(p, rod(0.17, 0.18, h), k.b, [x, h / 2, z]);
        put(p, new THREE.ConeGeometry(0.17, 0.3, 28), k.a, [x, h + 0.15, z]);
      };
      at(-1.35 + i * 0.385, -1.32);
    }
    // tent
    put(p, new THREE.ConeGeometry(1.0, 1.55, 6), k.a, [-0.38, 0.77, -0.1], [0, Math.PI / 6, 0]);
    const door = new THREE.Shape();
    door.moveTo(-0.3, 0).lineTo(0.3, 0).lineTo(0, 0.85).closePath();
    put(p, slab(door, 0.05, 0.03), k.c, [-0.38, 0.03, 0.7], [-0.5, 0, 0]);
    flag(p, k, [-0.38, 1.35, -0.1], 1.25, 0.85, k.g);
    shield(p, k, [0.98, 0.78, 0.62], [-0.22, 0, -0.08], 0.82);
    sword(p, k, [0.45, 1.75, 0.95], [0, 0, Math.PI - 0.32], 0.95);
  },
  scanner(p, k) {
    const g = group(p, [0, 0.55, 0], [0, 0, 0], 1.12);
    put(g, slab(roundRect(3, 2.05, 0.6), 0.26, 0.09), k.b, [0, 0, -0.24]);
    put(g, slab(roundRect(2.94, 2, 0.58), 0.2, 0.1), k.a, [0, 0, 0.12]);
    put(g, slab(roundRect(1.38, 1.14, 0.12), 0.04, 0.03), k.b, [0, 0.16, 0.32]);
    put(g, slab(roundRect(1.22, 0.98, 0.08), 0.04, 0.02), k.c, [0, 0.16, 0.36]);
    [0.66, 0.42, 0.24].forEach((h, i) =>
      put(g, box(0.22, h, 0.1, 0.05), k.g, [-0.34 + i * 0.34, -0.22 + h / 2, 0.42]));
    put(g, box(0.5, 0.17, 0.2, 0.05), k.c, [-1.08, 0.12, 0.34]);
    put(g, box(0.17, 0.5, 0.2, 0.05), k.c, [-1.08, 0.12, 0.34]);
    ([[1.08, 0.36], [1.08, -0.04], [0.89, 0.16], [1.27, 0.16]] as const).forEach(([x, y], i) =>
      put(g, ball(0.115), i ? k.c : k.g, [x, y, 0.32], [0, 0, 0], [1, 1, 0.8]));
    for (const x of [-0.24, 0.24]) put(g, box(0.36, 0.12, 0.14, 0.06), k.c, [x, -0.72, 0.32], [0, 0, 0.35]);
    for (let i = 0; i < 3; i++) put(g, box(0.05, 0.3, 0.06, 0.02), k.b, [0.95 + i * 0.13, -0.6, 0.33], [0, 0, -0.35]);
    put(g, rod(0.05, 0.06, 0.8), k.b, [0.95, 1.4, -0.15], [0, 0, -0.18]);
    put(g, ball(0.15), k.g, [1.03, 1.85, -0.15]);
  },
  bomb(p, k) {
    put(p, ball(0.98), k.a, [0, 1.0, 0]);
    put(p, new THREE.TorusGeometry(0.99, 0.055, 14, 64), k.b, [0, 1, 0], [Math.PI / 2, 0, 0]);
    put(p, rod(0.27, 0.31, 0.3), k.b, [0.33, 1.98, 0], [0, 0, -0.33]);
    put(p, tube([[0.38, 2.08, 0], [0.52, 2.38, 0], [0.86, 2.42, 0.05], [1.0, 2.18, 0.1]], 0.06), k.c);
    put(p, new THREE.IcosahedronGeometry(0.2), k.g, [1.02, 2.12, 0.1]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      put(p, new THREE.ConeGeometry(0.055, 0.24, 10), k.g, [1.02 + Math.cos(a) * 0.3, 2.12 + Math.sin(a) * 0.3, 0.1], [0, 0, a - Math.PI / 2]);
    }
    // furious face
    for (const s of [-1, 1]) {
      put(p, ball(0.14), k.c, [s * 0.31, 1.13, 0.87], [0, 0, 0], [1, 1.2, 0.6]);
      put(p, box(0.44, 0.12, 0.16, 0.05), k.c, [s * 0.32, 1.38, 0.86], [-0.3, 0, s * 0.42]);
    }
    put(p, new THREE.TorusGeometry(0.22, 0.05, 12, 30, Math.PI), k.c, [0, 0.66, 0.92], [0.3, 0, 0]);
    flame(p, k, [-1.15, 0, 0.85], 0.95);
    flame(p, k, [1.15, 0, 0.75], 0.75);
    flame(p, k, [-1.2, 0, -0.5], 1.25);
    flame(p, k, [1.2, 0, -0.75], 1.15);
  },
  scales(p, k) {
    put(p, box(1.5, 0.28, 1.1, 0.06), k.a, [0, 0.14, -0.35], [0, 0.12, 0]);
    put(p, box(1.3, 0.26, 1, 0.06), k.b, [0, 0.41, -0.35], [0, -0.1, 0]);
    put(p, rod(0.09, 0.13, 1.75), k.a, [0, 1.4, -0.35]);
    put(p, ball(0.18), k.g, [0, 2.36, -0.35]);
    put(p, box(2.5, 0.14, 0.17, 0.06), k.a, [0, 2.12, -0.35], [0, 0, 0.13]);
    const pan = new THREE.SphereGeometry(0.47, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    for (const s of [-1, 1]) {
      const y = 2.12 + s * 0.16;
      for (const [dx, dz] of [[-0.38, 0], [0.38, 0], [0, 0.38]])
        put(p, tube([[s * 1.17, y, -0.35], [s * 1.17 + dx, y - 0.9, -0.35 + dz]], 0.022), k.b);
      put(p, pan.clone(), k.a, [s * 1.17, y - 0.88, -0.35], [0, 0, 0], [1, 0.62, 1]);
      put(p, rod(0.47, 0.47, 0.07), k.b, [s * 1.17, y - 0.88, -0.35]);
    }
    pan.dispose();
    put(p, new THREE.IcosahedronGeometry(0.24), k.g, [-1.17, 1.27, -0.35], [0.4, 0.3, 0]);
    // open book
    const g = group(p, [0, 0.12, 0.92], [0.32, 0, 0]);
    put(g, box(1.72, 0.08, 1, 0.03), k.c, [0, -0.04, 0]);
    for (const s of [-1, 1]) {
      put(g, box(0.8, 0.16, 0.9, 0.06), k.a, [s * 0.41, 0.08, 0], [0, 0, s * 0.12]);
      for (let i = 0; i < 4; i++) put(g, box(0.52, 0.03, 0.05, 0.01), k.b, [s * 0.42, 0.17, -0.27 + i * 0.18], [0, 0, s * 0.12]);
    }
  },
  clown(p, k) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      put(p, ball(0.27), i % 2 ? k.a : k.b, [Math.cos(a) * 0.62, 0.22, Math.sin(a) * 0.62]);
    }
    put(p, ball(0.86), k.a, [0, 1.12, 0]);
    for (const s of [-1, 1]) {
      put(p, ball(0.36), k.g, [s * 0.88, 1.3, -0.1]);
      put(p, ball(0.29), k.g, [s * 1.02, 0.98, -0.02]);
      put(p, ball(0.28), k.g, [s * 0.74, 1.66, -0.12]);
      put(p, ball(0.12), k.c, [s * 0.29, 1.32, 0.75], [0, 0, 0], [1, 1.45, 0.6]);
      put(p, new THREE.TorusGeometry(0.15, 0.03, 10, 24, Math.PI), k.c, [s * 0.29, 1.52, 0.72], [-0.4, 0, 0]);
    }
    put(p, ball(0.21), k.g, [0, 1.12, 0.94]);
    put(p, new THREE.TorusGeometry(0.4, 0.075, 14, 36, Math.PI), k.c, [0, 0.98, 0.72], [0.28, 0, Math.PI]);
    const hat = group(p, [0.14, 1.82, 0], [0, 0, -0.2]);
    put(hat, new THREE.ConeGeometry(0.46, 1.0, 36), k.b, [0, 0.45, 0]);
    put(hat, new THREE.TorusGeometry(0.44, 0.09, 14, 36), k.a, [0, 0, 0], [Math.PI / 2, 0, 0]);
    put(hat, ball(0.17), k.g, [0, 0.98, 0]);
    put(hat, ball(0.09), k.a, [-0.12, 0.38, 0.27]);
    put(hat, ball(0.08), k.a, [0.12, 0.55, 0.2]);
  },
  skull(p, k) {
    sword(p, k, [-1.05, 0.95, -0.42], [0, 0, -0.62], 1.4);
    sword(p, k, [1.05, 0.95, -0.62], [0, 0, 0.62], 1.4);
    put(p, ball(0.9), k.a, [0, 1.32, 0], [0, 0, 0], [1, 0.93, 1.02]);
    put(p, box(1.08, 0.72, 0.95, 0.22), k.a, [0, 0.62, 0.22]);
    for (const s of [-1, 1]) {
      put(p, ball(0.27), k.c, [s * 0.35, 1.2, 0.72], [0, 0, s * 0.3], [1, 0.95, 0.75]);
      put(p, ball(0.085), k.g, [s * 0.35, 1.19, 0.92]);
      put(p, box(0.5, 0.13, 0.2, 0.06), k.a, [s * 0.36, 1.48, 0.8], [-0.3, 0, s * 0.32]);
    }
    put(p, new THREE.ConeGeometry(0.11, 0.2, 3), k.c, [0, 0.93, 0.83]);
    for (let i = 0; i < 5; i++) put(p, box(0.17, 0.32, 0.14, 0.05), k.a, [-0.38 + i * 0.19, 0.46, 0.7]);
    put(p, box(0.94, 0.045, 0.1, 0.02), k.c, [0, 0.47, 0.75]);
  },
  glasses(p, k) {
    const g = group(p, [0, 0.95, 0.35], [-0.08, 0, 0]);
    for (const s of [-1, 1]) {
      put(g, slab(roundRect(1.32, 0.98, 0.32), 0.18, 0.08), k.a, [s * 0.8, 0, 0]);
      put(g, slab(roundRect(1.06, 0.74, 0.24), 0.08, 0.05), k.c, [s * 0.8, 0, 0.15]);
      put(g, box(0.12, 0.62, 0.05, 0.02), k.g, [s * 0.8 - 0.22, 0.02, 0.25], [0, 0, -0.5]);
      put(g, box(0.16, 0.2, 1.7, 0.07), k.a, [s * 1.46, 0.26, -0.8]);
      put(g, box(0.16, 0.5, 0.22, 0.07), k.a, [s * 1.46, 0.06, -1.6], [0.35, 0, 0]);
    }
    put(g, box(0.42, 0.2, 0.22, 0.09), k.a, [0, 0.2, 0]);
    put(p, box(1.1, 0.44, 0.8, 0.12), k.b, [0, 0.2, 0]);
  },
  bubble(p, k) {
    const tail = new THREE.Shape();
    tail.moveTo(-0.72, -0.55).lineTo(-0.22, -0.55).lineTo(-0.66, -1.02).closePath();
    put(p, slab(roundRect(2.2, 1.3, 0.38), 0.34, 0.1), k.g, [0, 1, 0]);
    put(p, slab(tail, 0.22, 0.07), k.g, [0, 1, 0]);
    for (let i = 0; i < 3; i++) put(p, ball(0.15), k.a, [-0.5 + i * 0.5, 1, 0.26]).name = 'dot';
  },
  bubbles(p, k) {
    const bubble = (w: number, h: number, tail: number) => {
      const s = roundRect(w, h, 0.3);
      const t = new THREE.Shape();
      t.moveTo(tail - 0.2, -h / 2 + 0.05).lineTo(tail + 0.22, -h / 2 + 0.05).lineTo(tail - 0.12, -h / 2 - 0.38).closePath();
      return [slab(s, 0.3, 0.08), slab(t, 0.2, 0.06)];
    };
    const back = group(p, [0.5, 1.95, -0.6]);
    bubble(1.75, 1.05, 0.4).forEach((g) => put(back, g, k.b));
    for (let i = 0; i < 3; i++) put(back, ball(0.13), k.c, [-0.4 + i * 0.4, 0, 0.22]);
    const front = group(p, [-0.22, 0.98, 0.5]);
    bubble(2.2, 1.2, -0.45).forEach((g) => put(front, g, k.a));
    [1.5, 1.5, 0.9].forEach((w, i) => put(front, box(w, 0.13, 0.1, 0.05), i ? k.c : k.g, [(w - 1.5) / 2, 0.3 - i * 0.3, 0.25]));
  },
  thumb(p, k) {
    put(p, box(0.5, 1.6, 1.3, 0.16), k.g, [-1.1, 0.92, 0]);
    put(p, box(1.5, 1.4, 1.1, 0.3), k.a, [-0.1, 0.92, -0.05]);
    for (let i = 0; i < 4; i++) put(p, box(1.15, 0.38, 0.62, 0.18), k.a, [0.3 - Math.abs(i - 2) * 0.05, 0.38 + i * 0.36, 0.42]);
    put(p, box(0.52, 1.35, 0.58, 0.25), k.a, [-0.28, 2.0, 0.05], [0, 0, 0.14]);
  },
  clear(p, k) {
    flag(p, k, [-0.75, 0, -0.7], 2.6, 1.7, k.a);
    // sleeping cat
    put(p, ball(0.72), k.a, [0.25, 0.42, 0.45], [0, 0, 0], [1.3, 0.72, 0.9]);
    put(p, ball(0.43), k.a, [-0.68, 0.5, 0.72]);
    for (const s of [-1, 1]) {
      put(p, new THREE.ConeGeometry(0.15, 0.3, 4), k.b, [-0.68 + s * 0.24, 0.92, 0.7], [0, 0, -s * 0.2]);
      put(p, new THREE.TorusGeometry(0.09, 0.025, 8, 20, Math.PI), k.c, [-0.68 + s * 0.17, 0.52, 1.12], [0, 0, Math.PI]);
    }
    put(p, ball(0.06), k.g, [-0.68, 0.43, 1.15]);
    put(p, tube([[1.1, 0.25, 0.3], [1.35, 0.15, 0.8], [0.8, 0.14, 1.2], [0.1, 0.14, 1.25]], 0.13), k.b);
    put(p, new THREE.DodecahedronGeometry(0.26), k.b, [1.15, 0.15, -1.0]);
  },
};

/** Props that stand on a plinth, and the word on it. The four camps have their names in the scene instead. */
const PLINTHS: Partial<Record<ModelId, string | null>> = {
  camp: 'CAMP', clear: 'CLEAR', bomb: null, scales: null, clown: null, skull: null,
};

/**
 * Joins all parts that share a material into one mesh each, so a prop costs a handful of draw calls.
 * Named parts stay on their own, because a scene moves them.
 */
export function bake(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const parts: THREE.Mesh[] = [];
  root.traverse((o) => { if (o instanceof THREE.Mesh && !o.name) parts.push(o); });
  for (const part of parts) {
    const geo: THREE.BufferGeometry = part.geometry;
    // merging needs every part indexed, and extruded shapes are not
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
    geo.applyMatrix4(toRoot.clone().multiply(part.matrixWorld));
    const mat = part.material as THREE.Material;
    byMaterial.set(mat, [...(byMaterial.get(mat) ?? []), geo]);
    part.removeFromParent();
  }
  for (const [mat, geos] of byMaterial) {
    put(root, mergeGeometries(geos), mat);
    for (const g of geos) g.dispose();
  }
}

export function buildModel(id: ModelId, kit: Kit, withBase = true) {
  const g = new THREE.Group();
  builders[id](g, kit);
  const label = PLINTHS[id];
  if (withBase && label !== undefined) base(g, kit, label);
  bake(g);
  return g;
}

export { put, box, flame };
