import * as THREE from 'three';
import { addLights, type StageItem } from './stage';
import { box, buildModel, Kit } from './models';
import { floor, rnd } from './campWorld';

export const LEAVE_MS = 650;

/** Seconds. The chamber stands closed, bursts open, then the other voice floats in. */
const BURST = 0.9;
const ARRIVE = [1.5, 2.5];

/** The two front voices take turns: dots add up one by one, stay a moment, then go one by one. */
const TALK = 2.2;
const TURN = 2.2;
/** The voice that is listening keeps its first dot, this small. */
const LISTENING = 0.75;

/** Size (0..1) of dot i, `p` seconds into that voice's turn. The last dots go as the reply begins. */
function dotSize(p: number, i: number) {
  const { smoothstep } = THREE.MathUtils;
  const size = smoothstep(p, i * 0.28, i * 0.28 + 0.24) * (1 - smoothstep(p, 1.9 + (2 - i) * 0.22, 2.1 + (2 - i) * 0.22));
  const rest = i === 0 ? LISTENING : 0.001;
  return rest + (1 - rest) * size;
}

/** Frosted glass in the voice's colour: what is behind shows through, blurred and tinted. */
function glass(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.18),
    roughness: 0.45, transmission: 0.8, thickness: 0.6, ior: 1.25,
    emissive: color, emissiveIntensity: 0.3,
    clearcoat: 0.6, clearcoatRoughness: 0.25,
  });
}

/** Duller and barely lit: the copies stay behind the voice they repeat. */
function echoed(kit: Kit & { g: THREE.MeshPhysicalMaterial }) {
  kit.g.color.set('#4a7596');
  kit.g.emissiveIntensity = 0.07;
  kit.g.roughness = 0.65;
  kit.g.clearcoat = 0.1;
  kit.a.color.set('#8797a4');
  return kit;
}

const RADIUS = 1.95, ROWS = 5, AROUND = 15, BRICK_H = 0.42;

/**
 * The idea in one object: an echo chamber. One voice and its copies sit inside a round
 * brick wall. The front bursts open, and a different voice shows up at the gap.
 */
export function introScene(state: { leaving: boolean }, still: boolean): StageItem {
  const scene = new THREE.Scene();
  const { smoothstep, lerp, clamp } = THREE.MathUtils;
  const sun = addLights(scene, 5);
  sun.intensity = 2.2;
  scene.add(floor('#2b3038', 7));

  // ---- the voices ----
  const kit = (color: string) => Object.assign(new Kit(color, true), { g: glass(color) });
  const blue = kit('#1d9bf0');
  const echo = echoed(kit('#1d9bf0'));
  const voice = (kit: Kit, size: number) => {
    const g = buildModel('bubble', kit);
    g.scale.setScalar(size);
    scene.add(g);
    return g;
  };
  const inside = [
    { g: voice(blue, 0.78), x: -0.25, y: 0.95, z: 0.35 },
    { g: voice(echo, 0.6), x: 0.75, y: 1.75, z: -0.55 },
    { g: voice(echo, 0.46), x: -0.8, y: 2.25, z: -0.95 },
  ];
  const other = voice(kit('#ff4a12'), 0.66);

  const dotsOf = (g: THREE.Object3D) => g.children.filter((c) => c.name === 'dot');
  const blueDots = dotsOf(inside[0].g);
  const otherDots = dotsOf(other);

  const inner = new THREE.PointLight('#1d9bf0', 0, 9, 1.4);
  inner.position.set(0, 1.5, 0.5);
  const outer = new THREE.PointLight('#ff5a1c', 0, 6, 1.5);
  scene.add(inner, outer);

  // ---- the chamber ----
  const width = (Math.PI * 2 * RADIUS) / AROUND;
  const wall = new THREE.InstancedMesh(
    box(width - 0.03, BRICK_H - 0.03, 0.42, 0.07), new THREE.MeshStandardMaterial({ roughness: 0.75 }), ROWS * AROUND,
  );
  wall.castShadow = wall.receiveShadow = true;
  wall.frustumCulled = false;
  scene.add(wall);
  const bricks = Array.from({ length: ROWS * AROUND }, (_, i) => {
    const row = Math.floor(i / AROUND);
    const turn = ((i % AROUND) + (row % 2) / 2) * ((Math.PI * 2) / AROUND);
    const a = Math.atan2(Math.sin(turn), Math.cos(turn)); // 0 faces the camera
    const front = Math.abs(a);
    wall.setColorAt(i, new THREE.Color('#7b736c').multiplyScalar(0.75 + rnd(i, 1) * 0.45));
    const out = RADIUS + 0.2 + row * 0.42 + rnd(i, 2) * 0.12; // each row lands on its own arc
    const land = a * 1.45 + (rnd(i, 3) - 0.5) * 0.12;
    return {
      a, y: (row + 0.5) * BRICK_H,
      falls: row > 0 && front < 0.62 + row * 0.07,
      delay: BURST + front * 0.12 + rnd(i, 4) * 0.12,
      to: new THREE.Vector3(Math.sin(land) * out, 0.2, Math.cos(land) * out),
      spin: new THREE.Vector3(Math.round(rnd(i, 5) * 2) * Math.PI, (rnd(i, 6) - 0.5) * 3, Math.round(rnd(i, 7) * 2) * Math.PI),
      hop: 0.5 + rnd(i, 8) * 0.8,
    };
  });

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  const home = new THREE.Vector3(0, 4.3, 8.6);
  const look = new THREE.Vector3(0, 0.95, 0.5);
  const gap = new THREE.Vector3(0, 1.5, 2.2);
  const m = new THREE.Object3D();
  let leave = 0;

  return {
    scene,
    camera,
    resize(w, h) {
      camera.aspect = w / h;
      // hold the horizontal view steady, so the chamber is framed alike on every phone
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(0.3 / Math.min(camera.aspect, 1.05)));
      camera.updateProjectionMatrix();
    },
    update(dt, clock) {
      const t = still ? 60 : clock;
      const life = still ? 0 : t;

      bricks.forEach((b, i) => {
        const u = b.falls ? clamp((t - b.delay) / 0.75, 0, 1) : 0;
        const x = Math.sin(b.a) * RADIUS, z = Math.cos(b.a) * RADIUS;
        const bump = t < BURST && !still ? Math.sin(t * 60 + i) * 0.012 * smoothstep(t, 0.4, BURST) : 0;
        m.position.set(lerp(x, b.to.x, u) + bump, lerp(b.y, b.to.y, u * u) + Math.sin(u * Math.PI) * b.hop, lerp(z, b.to.z, u));
        m.rotation.set(b.spin.x * u, b.a + b.spin.y * u, b.spin.z * u);
        m.updateMatrix();
        wall.setMatrixAt(i, m.matrix);
      });
      wall.instanceMatrix.needsUpdate = true;

      // the copies move exactly together; the other voice keeps its own time
      const open = smoothstep(t, BURST, BURST + 0.6);
      const nod = Math.sin(life * 1.7) * 0.05;
      for (const v of inside) {
        v.g.position.set(v.x, v.y + nod, v.z);
        v.g.rotation.y = 0.12 + Math.sin(life * 0.85) * 0.12;
      }
      const here = smoothstep(t, ARRIVE[0], ARRIVE[1]);
      other.position.set(lerp(4.4, 1.02, here), 0.85 + Math.sin(life * 1.2 + 2) * 0.07, 2.3);
      other.rotation.y = -0.38 + (1 - here) * -0.8 + Math.sin(life * 0.7 + 1) * 0.08;
      // blue has its say until the other voice arrives, then they answer each other for good
      const talk = 1.7 + (t - TALK);
      const talking = !still && t > TALK;
      blueDots.forEach((d, i) => d.scale.setScalar(talking ? dotSize(talk % (TURN * 2), i) : 1));
      otherDots.forEach((d, i) => d.scale.setScalar(still ? 1 : dotSize(talking ? (talk + TURN) % (TURN * 2) : 0, i)));
      inner.intensity = 10 + open * 16;
      outer.intensity = here * 9;
      outer.position.copy(other.position).add(new THREE.Vector3(0, 0.1, -0.6));

      // leaving: walk in through the gap
      if (state.leaving) leave = Math.min(1, leave + dt / (LEAVE_MS / 1000));
      camera.position.copy(home).lerp(gap, still ? 0 : leave * leave);
      camera.position.x += Math.sin(life * 0.35) * 0.35 * (1 - leave);
      camera.lookAt(look);
    },
  };
}
