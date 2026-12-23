import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// What every prop is made of: its materials and a few rounded shapes.

export type V3 = [number, number, number];

interface Extra {
  mat: THREE.MeshStandardMaterial;
  off: string;
  on: THREE.Color;
}

/** Four shared materials per prop, plus any extras a detailed prop adds; `tint` eases between stone grey and lit. */
export class Kit {
  a = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  b = new THREE.MeshStandardMaterial({ roughness: 0.62 });
  c = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  g = new THREE.MeshStandardMaterial({ roughness: 0.4 });
  private accent: THREE.Color;
  private k: number;
  private extras: Extra[] = [];

  constructor(accent: string, lit: boolean) {
    this.accent = new THREE.Color(accent);
    this.k = lit ? 1 : 0;
    this.apply();
  }
  get materials() {
    return [this.a, this.b, this.c, this.g, ...this.extras.map((e) => e.mat)];
  }
  /** A material of its own for one prop: its stone colour, then its lit one. */
  add(mat: THREE.MeshStandardMaterial, off: string, on: string) {
    this.extras.push({ mat, off, on: new THREE.Color(on) });
    this.apply();
    return mat;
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
    for (const e of this.extras) mix(e.mat, e.off, e.on);
  }
}

export function put(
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

export function group(parent: THREE.Object3D, pos: V3, rot: V3 = [0, 0, 0], s = 1) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  g.scale.setScalar(s);
  parent.add(g);
  return g;
}

export const box = (w: number, h: number, d: number, r = 0.07) =>
  new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const ball = (r: number) => new THREE.SphereGeometry(r, 40, 28);
export const rod = (r1: number, r2: number, h: number) => new THREE.CylinderGeometry(r1, r2, h, 28);

export function slab(shape: THREE.Shape, depth: number, bevel = 0.05) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20,
  });
  return g.translate(0, 0, -depth / 2);
}

export function roundRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r)
    .lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
    .lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r)
    .lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}

export function tube(points: V3[], r: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 28, r, 12);
}

/** Lays a texture on each side at the same scale, so it does not stretch on long blocks. */
function evenUv(geo: THREE.BufferGeometry, scale = 0.42) {
  const { position: p, normal: n, uv } = geo.attributes;
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i));
    if (y >= x && y >= z) uv.setXY(i, p.getX(i) * scale, -p.getZ(i) * scale);
    else if (x >= z) uv.setXY(i, p.getZ(i) * scale, p.getY(i) * scale);
    else uv.setXY(i, p.getX(i) * scale, p.getY(i) * scale);
  }
}

/**
 * Joins all parts that share a material into one mesh each, so a prop costs a handful of draw calls.
 */
export function bake(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const done: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const geo: THREE.BufferGeometry = o.geometry;
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
    geo.applyMatrix4(toRoot.clone().multiply(o.matrixWorld));
    byMaterial.set(o.material, [...(byMaterial.get(o.material) ?? []), geo]);
    done.push(o);
  });
  for (const o of done) o.removeFromParent();
  for (const [mat, geos] of byMaterial) {
    const joined = mergeGeometries(geos);
    if ((mat as THREE.MeshStandardMaterial).map) evenUv(joined);
    put(root, joined, mat);
    for (const g of geos) g.dispose();
  }
}
