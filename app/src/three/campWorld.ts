import * as THREE from 'three';
import { addLights, type StageItem } from './stage';
import { box, Kit, put } from './kit';
import { buildModel, flame, type ModelId } from './models';

export const CROSS_MS = 2300;
export const ENTER_MS = 520;
/** The camps fade in once the bricks have flown past, in seconds from the start of the crossing. */
const REVEAL = [1.45, CROSS_MS / 1000];
const STEP = Math.PI / 4;
const UI_FONT = "-apple-system, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif";

export interface CampWorldState {
  /** Ring rotation. Camp i sits at angle + i * 90deg, where 0 is front and centre. */
  angle: number;
  target: number;
  dragging: boolean;
  opened: boolean[];
  entering: number | null;
}

export interface Projected {
  x: number; // centre, 0..1 of the canvas
  y: number;
  size: number; // width as a fraction of canvas width
  bottom: number; // lower edge, including the name
  focus: number; // 0..1, how fully this camp's subtitle shows
  depth: number; // 0 at the back, 1 at the front
}

/** Two camps near the edges, two further back: the resting view. */
export const REST_ANGLE = -STEP;
export const snap = (a: number) => Math.round(a / STEP) * STEP;
/** The nearest rotation that brings camp i to the front. */
export function facing(i: number, from: number) {
  const a = -i * STEP * 2;
  return a + Math.round((from - a) / (Math.PI * 2)) * Math.PI * 2;
}

export const rnd = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5;
  return x - Math.floor(x);
};

/** A round floor that fades out at its edge. */
export function floor(color: string, radius: number) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.55, '#999');
  g.addColorStop(1, '#000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: 0.95, transparent: true, alphaMap: new THREE.CanvasTexture(c),
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 64), mat);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}

/**
 * Lets a whole prop fade as one solid shape. Its depth is drawn first, so inner parts
 * do not show through while it is half transparent.
 */
function fader(model: THREE.Object3D, kit: Kit) {
  const mats = kit.materials;
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
  const meshes: THREE.Mesh[] = [];
  model.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o); });
  const ghosts = meshes.map((mesh) => {
    const ghost = new THREE.Mesh(mesh.geometry, depthOnly);
    ghost.renderOrder = 1;
    mesh.renderOrder = 2;
    mesh.add(ghost);
    return ghost;
  });
  for (const mat of mats) mat.transparent = true;
  let done = false;
  return (opacity: number) => {
    if (done) return;
    done = opacity >= 1;
    for (const g of ghosts) g.visible = opacity > 0 && !done;
    for (const mat of mats) {
      mat.opacity = opacity;
      // a textured material would need a new shader here, a visible stutter; it stays blended
      if (!done || mat.bumpMap || mat.map) continue;
      mat.transparent = false;
      mat.needsUpdate = true;
    }
  };
}

/** Text standing in the scene. */
function sign(text: string, face: string, weight: number, height: number, color: string) {
  const PX = 96;
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const font = `${weight} ${PX}px ${face}`;
  const paint = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(12, 8, 8, 0.85)'; // keeps it readable over another camp
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.fillText(text, c.width / 2, c.height / 2);
    map.needsUpdate = true;
  };
  paint();
  document.fonts.load(font).then(paint);
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry((height * c.width) / c.height, height), mat);
  m.renderOrder = 3; // after the see-through floor and fading camps
  return { mesh: m, mat };
}

export function campWorldScene(
  camps: { model: ModelId; accent: string; title: string; sub: string }[],
  state: CampWorldState,
  withWall: boolean,
  onProject: (p: Projected[]) => void,
): StageItem {
  const scene = new THREE.Scene();
  const sun = addLights(scene, 7);
  scene.add(floor('#3a2a26', 10));

  // ---- the four camps on an oval ring ----
  const RX = 2.5, RZ = 4.7, SCALE = 0.84;
  const ring = camps.map((c, i) => {
    const kit = new Kit(c.accent, state.opened[i]);
    const model = buildModel(c.model, kit);
    model.scale.setScalar(SCALE);
    const title = sign(c.title, `Prompt, ${UI_FONT}`, 700, 0.47, '#ffffff');
    title.mat.depthTest = false; // names always show, even behind another camp
    const sub = sign(c.sub, UI_FONT, 400, 0.24, '#b9b3ae'); // reads like the swipe hint
    scene.add(model, title.mesh, sub.mesh);
    return { kit, model, title, sub, fade: withWall ? fader(model, kit) : null };
  });

  // ---- campfire in the middle ----
  const fireKit = new Kit('#ff5a1c', true);
  const fire = new THREE.Group();
  for (let i = 0; i < 3; i++) put(fire, new THREE.CylinderGeometry(0.09, 0.09, 1, 14), fireKit.b, [0, 0.1, 0], [Math.PI / 2, 0, (i * Math.PI) / 3]);
  flame(fire, fireKit, [0, 0.1, 0], 0.8);
  scene.add(fire);
  const glow = new THREE.PointLight('#ff6a2a', 40, 14, 1.5);
  glow.position.set(0, 1.6, 0);
  scene.add(glow);

  // ---- rubble from the wall, kept clear of the names at the front ----
  const m = new THREE.Object3D();
  const RUBBLE = 34;
  const rubble = new THREE.InstancedMesh(box(0.5, 0.26, 0.28, 0.05), new THREE.MeshStandardMaterial({ color: '#6d625b', roughness: 0.8 }), RUBBLE);
  rubble.castShadow = rubble.receiveShadow = true;
  for (let i = 0; i < RUBBLE; i++) {
    const a = 1 + rnd(i, 11) * (Math.PI * 2 - 2), r = 6.2 + rnd(i, 12) * 2.4;
    m.position.set(Math.sin(a) * r * 0.75, 0.1, Math.cos(a) * r);
    m.rotation.set(rnd(i, 13) * 0.6, rnd(i, 14) * 6, rnd(i, 15) * 0.6);
    m.updateMatrix();
    rubble.setMatrixAt(i, m.matrix);
  }
  scene.add(rubble);

  // ---- camera ----
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 60);
  const home = new THREE.Vector3(0, 5.5, 9.6);
  const look = new THREE.Vector3(0, 0, 0.9);
  const dir = look.clone().sub(home).normalize();
  camera.position.copy(home);
  camera.lookAt(look);
  for (const r of ring) {
    r.title.mesh.quaternion.copy(camera.quaternion);
    r.sub.mesh.quaternion.copy(camera.quaternion);
  }

  // ---- the wall, square to the camera ----
  const COLS = 9, ROWS = 19, W = 1.12, H = 0.58;
  const wall = new THREE.InstancedMesh(box(W - 0.05, H - 0.05, 0.6, 0.08), new THREE.MeshStandardMaterial({ roughness: 0.75 }), COLS * ROWS);
  wall.frustumCulled = false;
  wall.quaternion.copy(camera.quaternion);
  wall.position.copy(home).addScaledVector(dir, 0.4);
  wall.visible = withWall;
  scene.add(wall);
  const bricks = Array.from({ length: COLS * ROWS }, (_, i) => {
    const row = Math.floor(i / COLS);
    const x = ((i % COLS) - (COLS - 1) / 2 + (row % 2 ? 0.25 : -0.25)) * W;
    const y = (row - (ROWS - 1) / 2) * H;
    const dist = Math.hypot(x, y);
    wall.setColorAt(i, new THREE.Color('#7b736c').multiplyScalar(0.72 + rnd(i, 1) * 0.5));
    return {
      x, y, z: (rnd(i, 2) - 0.5) * 0.1,
      delay: 0.75 + dist * 0.07,
      v: new THREE.Vector3((x / (dist + 0.5)) * (3 + rnd(i, 3) * 3), (y / (dist + 0.5)) * 3 + rnd(i, 4) * 2, 4 + rnd(i, 5) * 7),
      spin: new THREE.Vector3(rnd(i, 6) - 0.5, rnd(i, 7) - 0.5, rnd(i, 8) - 0.5).multiplyScalar(11),
    };
  });

  // Where the front camp's subtitle ends, as a slope below the camera's axis, and the strip kept clear under it.
  const SUB_END = 0.7;
  const CLEAR = 0.08;
  let width = 1, height = 1, pan = 0;
  let zoom = 0;
  const p = new THREE.Vector3();
  // where the name stands, measured from its camp's spot on the floor
  const titleAt = new THREE.Vector3(0, 0.26, 2.3);
  const subAt = new THREE.Vector3(0, 0.15, 2.52);
  return {
    scene,
    camera,
    resize(w, h) {
      camera.aspect = w / h;
      // hold the horizontal view steady so the ring is framed alike on every phone
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(0.45 / Math.min(camera.aspect, 0.8)));
      camera.updateProjectionMatrix();
      // on short screens the subtitle would fall off the bottom: how far to look down when a camp is in front
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      width = w;
      height = h;
      pan = Math.max(0, SUB_END - half * (1 - CLEAR * 2)) / (half * 2);
    },
    update(dt, t) {
      if (!state.dragging) state.angle += (state.target - state.angle) * Math.min(1, dt * 8);
      if (state.entering !== null) zoom += (1 - zoom) * Math.min(1, dt * 5);

      let back = 0;
      let rumble = 0;
      if (withWall && t < 5) {
        back = 5.6 * (1 - THREE.MathUtils.smootherstep(t, 0.2, CROSS_MS / 1000));
        rumble = t < 0.8 ? t * 0.05 : Math.max(0, 0.05 - (t - 0.8) * 0.04);
        bricks.forEach((b, i) => {
          const s = Math.max(0, t - b.delay);
          m.position.set(b.x + b.v.x * s, b.y + b.v.y * s - 4.5 * s * s, b.z + b.v.z * s);
          m.rotation.set(b.spin.x * s, b.spin.y * s, b.spin.z * s);
          m.updateMatrix();
          wall.setMatrixAt(i, m.matrix);
        });
        wall.instanceMatrix.needsUpdate = true;
      } else {
        wall.visible = false;
      }
      const shown = withWall ? THREE.MathUtils.smoothstep(t, REVEAL[0], REVEAL[1]) : 1;
      sun.shadow.intensity = shown; // shadows arrive with the camps
      for (const r of ring) {
        r.fade?.(shown);
        r.title.mat.opacity = shown;
      }
      camera.position.copy(home).addScaledVector(dir, -back + zoom * 2.6);
      camera.position.x += Math.sin(t * 61) * rumble;
      camera.position.y += Math.cos(t * 53) * rumble;
      camera.updateMatrixWorld();
      const nearest = Math.max(...ring.map((_, i) => (Math.cos(state.angle + i * STEP * 2) + 1) / 2));
      const down = THREE.MathUtils.smoothstep(nearest, 0.86, 1);
      camera.setViewOffset(width, height, 0, pan * down * height, width, height);
      glow.intensity = 38 + Math.sin(t * 9) * 4 + Math.sin(t * 23) * 3;
      fire.scale.set(1, 1 + Math.sin(t * 11) * 0.06, 1);

      onProject(ring.map(({ kit, model, title, sub }, i) => {
        const a = state.angle + i * STEP * 2;
        const front = (Math.cos(a) + 1) / 2;
        model.position.set(Math.sin(a) * RX, 0.76 + Math.sin(t * 1.4 + i * 2) * 0.04, Math.cos(a) * RZ);
        model.rotation.y = 0.5 + Math.sin(a) * -0.35;
        title.mesh.position.set(model.position.x, 0, model.position.z).add(titleAt);
        sub.mesh.position.set(model.position.x, 0, model.position.z).add(subAt);
        const focus = Math.max(0, (front - 0.93) / 0.07);
        sub.mat.opacity = focus * shown;
        kit.tint(state.opened[i] || front > 0.93, dt);
        p.copy(model.position).setY(model.position.y + 0.45);
        const dist = p.distanceTo(camera.position);
        p.project(camera);
        const x = (p.x + 1) / 2, y = (1 - p.y) / 2;
        p.copy(title.mesh.position).setY(0).project(camera);
        return { x, y, bottom: (1 - p.y) / 2, size: (3.5 * SCALE) / (dist * 0.9), focus, depth: front };
      }));
    },
  };
}
