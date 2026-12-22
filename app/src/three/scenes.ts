import * as THREE from 'three';
import { addLights, type StageItem } from './stage';
import { box, buildModel, Kit, put, type ModelId } from './models';

function fitOrtho(cam: THREE.OrthographicCamera, halfW: number, halfH: number) {
  return (w: number, h: number) => {
    const k = Math.max(halfW / w, halfH / h);
    Object.assign(cam, { left: -w * k, right: w * k, top: h * k, bottom: -h * k });
    cam.updateProjectionMatrix();
  };
}

/** A single prop, seen isometrically. */
export function propScene(id: ModelId, accent: string): StageItem {
  const scene = new THREE.Scene();
  addLights(scene);
  const kit = new Kit(accent, true);
  const model = buildModel(id, kit);
  scene.add(model);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.set(-6.4, 6.6, 8.6);
  camera.lookAt(0, 0.72, 0);
  const phase = id.length * 1.7;
  return {
    scene,
    camera,
    resize: fitOrtho(camera, 2.45, 2.5),
    update(_dt, t) {
      model.rotation.y = Math.sin(t * 0.8 + phase) * 0.13;
      model.position.y = Math.sin(t * 1.5 + phase) * 0.05;
    },
  };
}

export interface PillarSpec {
  model: ModelId;
  color: string;
  pct: number;
}

/** Vibe forecast: stone pillars whose heights are the real percentages. */
export function pillarScene(specs: PillarSpec[], state: { selected: number | null }): StageItem {
  const scene = new THREE.Scene();
  addLights(scene, 5);
  const HEIGHT = 3.1; // world height of 100%
  const pillars = specs.map((s, i) => {
    const kit = new Kit(s.color, true);
    const h = (s.pct / 100) * HEIGHT;
    const g = new THREE.Group();
    g.position.x = (i - 1) * 2;
    const column = put(g, box(1.42, h, 1.42, 0.1), kit.b, [0, h / 2, 0]);
    const cap = put(g, box(1.6, 0.16, 1.6, 0.06), kit.g);
    put(g, box(1.72, 0.22, 1.72, 0.08), kit.b, [0, -0.05, 0]);
    const prop = buildModel(s.model, kit, false);
    prop.scale.setScalar(0.5);
    g.add(prop);
    scene.add(g);
    return { kit, h, column, cap, prop, grow: 0 };
  });
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.set(0, 5, 11);
  camera.lookAt(0, 1.62, 0);
  return {
    scene,
    camera,
    resize: fitOrtho(camera, 3, 2.05),
    update(dt, t) {
      pillars.forEach((p, i) => {
        p.kit.tint(state.selected === null || state.selected === i, dt);
        p.grow += (1 - p.grow) * Math.min(1, dt * 3.4);
        const top = Math.max(0.02, p.h * p.grow);
        p.column.scale.y = Math.max(0.02, p.grow);
        p.column.position.y = top / 2;
        p.cap.position.y = top + 0.06;
        p.prop.position.y = top + 0.15;
        p.prop.rotation.y = -0.3 + Math.sin(t * 0.9 + i * 2) * 0.22;
      });
    },
  };
}
