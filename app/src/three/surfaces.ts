import * as THREE from 'three';
import type { Kit } from './kit';

// Surfaces painted in code: cast iron, rope and stone. Iron and rope are one small texture
// each that holds two maps: height in red (bump) and roughness in green. Every copy of the prop shares them.

type Paint = (ctx: CanvasRenderingContext2D, rnd: () => number, w: number, h: number) => void;

const cache = new Map<Paint, THREE.CanvasTexture>();

function surface(paint: Paint, w: number, h: number, repeat: [number, number] = [1, 1]) {
  const known = cache.get(paint);
  if (known) return known;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  paint(c.getContext('2d')!, rnd, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 2;
  t.userData.shared = true; // outlives the scene that first used it
  cache.set(paint, t);
  return t;
}

/** A soft spot. Drawn again across the edges, so the texture tiles without a seam. */
function spot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, alpha: number) {
  const { width: w, height: h } = ctx.canvas;
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    const cx = x + dx, cy = y + dy;
    if (cx + r < 0 || cx - r > w || cy + r < 0 || cy - r > h) continue;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
}

/** Sand-cast grain, patches worn smooth, dents and scratches. */
const iron: Paint = (ctx, rnd, w, h) => {
  ctx.fillStyle = 'rgb(140, 125, 0)';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) spot(ctx, rnd() * w, rnd() * h, 3 + rnd() * 6, rnd() < 0.5 ? '80, 165, 0' : '190, 100, 0', 0.35);
  for (let i = 0; i < 26; i++) spot(ctx, rnd() * w, rnd() * h, 30 + rnd() * 60, '140, 60, 0', 0.55);
  for (let i = 0; i < 24; i++) spot(ctx, rnd() * w, h * (0.15 + rnd() * 0.7), 9 + rnd() * 15, '20, 170, 0', 0.75);
  ctx.strokeStyle = 'rgba(70, 60, 0, 0.8)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 50; i++) {
    const x = rnd() * w, y = h * (0.12 + rnd() * 0.76), a = rnd() * Math.PI, l = 10 + rnd() * 34;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
};

/** One turn of twisted strands; it repeats along the cord. */
const rope: Paint = (ctx, _rnd, w, h) => {
  ctx.fillStyle = 'rgb(30, 245, 0)';
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = 'round';
  for (const [width, red] of [[0.3, 110], [0.2, 180], [0.09, 235]]) {
    ctx.strokeStyle = `rgb(${red}, 235, 0)`;
    ctx.lineWidth = w * width;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo((i * w) / 2, 0);
      ctx.lineTo((i * w) / 2 + w, h);
      ctx.stroke();
    }
  }
};

/** Rough cut stone, in plain colour: it covers the most pixels, so it gets the cheapest kind of map. */
const stone: Paint = (ctx, rnd, w, h) => {
  ctx.fillStyle = '#e6e6e6';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) spot(ctx, rnd() * w, rnd() * h, 25 + rnd() * 40, rnd() < 0.5 ? '190, 188, 184' : '255, 255, 255', 0.4);
  for (let i = 0; i < 1100; i++) spot(ctx, rnd() * w, rnd() * h, 1.5 + rnd() * 3, rnd() < 0.55 ? '150, 147, 142' : '255, 255, 255', 0.4);
  for (let i = 0; i < 34; i++) {
    const x = rnd() * w, y = rnd() * h, r = 2.5 + rnd() * 4;
    spot(ctx, x, y + r * 0.5, r, '255, 255, 255', 0.6); // lit lower lip of a pit
    spot(ctx, x, y, r, '110, 107, 103', 0.6);
  }
};

/** Dresses the Meltdown bomb. Its plinth takes the stone through the kit's own mid grey. */
export function bombMaterials(k: Kit) {
  const ironMap = surface(iron, 1024, 512);
  const ropeMap = surface(rope, 64, 64, [9, 1]);
  const stoneMap = surface(stone, 256, 256);
  stoneMap.colorSpace = THREE.SRGBColorSpace;
  k.b.map = stoneMap;
  k.b.roughness = 0.9;
  return {
    iron: k.add(new THREE.MeshStandardMaterial({
      metalness: 0.55, roughness: 1, roughnessMap: ironMap, bumpMap: ironMap, bumpScale: 2.6,
    }), '#8b8d91', '#a09aa3'),
    metal: k.add(new THREE.MeshStandardMaterial({ metalness: 0.8, roughness: 0.32 }), '#6d6f74', '#8f8684'),
    rope: k.add(new THREE.MeshStandardMaterial({ roughness: 1, roughnessMap: ropeMap, bumpMap: ropeMap, bumpScale: 3 }), '#77797e', '#c79a62'),
  };
}
