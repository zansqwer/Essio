import * as THREE from 'three';
import { addLights, type StageItem } from './stage';
import { buildModel, Kit, type ModelId } from './models';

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

export interface IconSpec {
  model: ModelId;
  color: string;
}

/** Vibe forecast: one prop per category in a row. The numbers under them carry the data. */
export function iconScene(specs: IconSpec[], state: { selected: number | null }): StageItem {
  const scene = new THREE.Scene();
  const shadow = addLights(scene, 5).shadow.camera;
  const icons = specs.map((s) => {
    const kit = new Kit(s.color, true);
    const prop = buildModel(s.model, kit, false);
    scene.add(prop);
    return { kit, prop, size: 0 };
  });
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.set(0, 4, 11);
  camera.lookAt(0, 0.74, 0);
  const fit = fitOrtho(camera, 3, 0.96);
  return {
    scene,
    camera,
    resize(w, h) {
      fit(w, h);
      // Each prop stands in the middle of its third of the canvas, over its number, however wide the screen is.
      const column = (camera.right * 2) / 3;
      icons.forEach((p, i) => (p.prop.position.x = (i - 1) * column));
      const span = Math.max(5, column + 1.5); // the outer props need shadows too
      Object.assign(shadow, { left: -span, right: span });
      shadow.updateProjectionMatrix();
    },
    update(dt, t) {
      icons.forEach((p, i) => {
        const on = state.selected === null || state.selected === i;
        p.kit.tint(on, dt);
        p.size += ((on ? 0.53 : 0.46) - p.size) * Math.min(1, dt * 7);
        p.prop.scale.setScalar(Math.max(0.01, p.size));
        p.prop.position.y = Math.sin(t * 1.5 + i * 2) * 0.03;
        p.prop.rotation.y = -0.3 + Math.sin(t * 0.9 + i * 2) * 0.22;
      });
    },
  };
}
