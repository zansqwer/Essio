import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// One WebGL context draws every 3D object and copies it into plain 2D canvases.
// iOS Safari caps live WebGL contexts, and 2D canvases clip, skew and scroll freely.

export interface StageItem {
  scene: THREE.Scene;
  camera: THREE.Camera;
  resize: (w: number, h: number) => void;
  update: (dt: number, t: number) => void;
}

interface Mounted extends StageItem {
  canvas: HTMLCanvasElement;
  visible: boolean;
  drawn: boolean;
  start: number;
}

const FRAME_MS = 1000 / 40;
const items = new Set<Mounted>();
let renderer: THREE.WebGLRenderer | null = null;
let env: THREE.Texture;
let last = 0;
let raf = 0;

function getRenderer() {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.82;
    renderer.setScissorTest(true);
    renderer.transmissionResolutionScale = 0.5; // what shows through the intro's frosted bubbles is blurred anyway
    env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  }
  return renderer;
}

function draw(item: Mounted) {
  const r = getRenderer();
  const { width: w, height: h } = item.canvas;
  const gl = r.domElement;
  if (gl.width < w || gl.height < h) r.setSize(Math.max(gl.width, w), Math.max(gl.height, h), false);
  r.setViewport(0, 0, w, h);
  r.setScissor(0, 0, w, h);
  r.render(item.scene, item.camera);
  const ctx = item.canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(gl, 0, gl.height - h, w, h, 0, 0, w, h);
}

function loop(now: number) {
  raf = requestAnimationFrame(loop);
  if (now - last < FRAME_MS) return;
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const item of items) {
    if (!item.visible || !item.canvas.width) continue;
    // reduced motion: jump to the settled pose instead of animating
    item.update(still ? 10 : dt, still ? 0 : (now - item.start) / 1000);
    draw(item);
    item.drawn = true;
  }
}

/** Compile shaders ahead of time so the first reveal does not stutter. */
export function warmUp(stage: StageItem) {
  const r = getRenderer();
  stage.scene.environment = env;
  stage.resize(64, 64);
  r.setViewport(0, 0, 64, 64);
  r.setScissor(0, 0, 64, 64);
  r.render(stage.scene, stage.camera);
}

export function mountStage(canvas: HTMLCanvasElement, stage: StageItem) {
  getRenderer();
  stage.scene.environment = env;
  stage.scene.environmentIntensity = 0.42;
  const item: Mounted = { ...stage, canvas, visible: true, drawn: false, start: performance.now() };

  const ro = new ResizeObserver(() => {
    const dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    if (!canvas.width) return;
    stage.resize(canvas.width, canvas.height);
    if (item.drawn) draw(item); // resizing blanks the canvas; repaint before it shows
  });
  const io = new IntersectionObserver(([e]) => (item.visible = e.isIntersecting));
  ro.observe(canvas);
  io.observe(canvas);
  items.add(item);
  if (items.size === 1) raf = requestAnimationFrame(loop);

  return () => {
    ro.disconnect();
    io.disconnect();
    items.delete(item);
    if (!items.size) cancelAnimationFrame(raf);
    stage.scene.traverse((o) => {
      if (o instanceof THREE.DirectionalLight) o.dispose();
      if (o instanceof THREE.InstancedMesh) o.dispose();
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.MeshStandardMaterial).alphaMap?.dispose();
        (o.material as THREE.MeshStandardMaterial).map?.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  };
}

export function addLights(scene: THREE.Scene, span = 3.4) {
  const key = new THREE.DirectionalLight('#fff6ea', 2.7);
  key.position.set(1.6, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, far: 20 });
  const rim = new THREE.DirectionalLight('#cfdcff', 1.1);
  rim.position.set(-5, 3, -4);
  scene.add(key, rim);
  return key;
}
