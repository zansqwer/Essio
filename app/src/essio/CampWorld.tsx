import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import type { RoomId } from '../types';
import { useEssio } from '../store';
import { useStage } from '../three/canvases';
import { campWorldScene, ENTER_MS, facing, REST_ANGLE, snap, type CampWorldState, type Projected } from '../three/campWorld';
import { ROOMS } from './config';
import { reducedMotion } from './reducedMotion';

const TAP_SLOP = 8;

/** Past the wall: four camps standing in one 3D space. Swipe to turn the ring, tap one to walk in. */
export function CampWorld() {
  const { view, room, opened, turned, openRoom, markTurned } = useEssio();
  const ready = view === 'rooms';
  const root = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef({ x: 0, t: 0, v: 0, moved: false });

  // coming back out of a camp, stand in front of it again
  const start = room ? facing(ROOMS.findIndex((r) => r.id === room), 0) : REST_ANGLE;
  const world = useRef<CampWorldState>({
    angle: start, target: start, dragging: false, entering: null,
    opened: ROOMS.map((r) => opened.includes(r.id)),
  });

  const place = (spots: Projected[]) => {
    const { clientWidth: w, clientHeight: h } = root.current!;
    // the hint steps aside for the front camp's subtitle
    root.current!.style.setProperty('--focus', String(Math.max(...spots.map((s) => s.focus))));
    spots.forEach((s, i) => {
      const el = tags.current[i];
      if (!el) return;
      const size = s.size * w;
      const top = s.y * h - size / 2;
      el.style.width = `${size}px`;
      el.style.height = `${s.bottom * h - top}px`;
      el.style.transform = `translate(${s.x * w - size / 2}px, ${top}px)`;
      el.style.zIndex = String(Math.round(s.depth * 10));
    });
  };
  const canvas = useStage(() => campWorldScene(ROOMS, world.current, view === 'crossing', place));

  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const enter = (id: RoomId, i: number) => {
    const s = world.current;
    if (drag.current.moved || s.entering !== null) return;
    s.target = facing(i, s.angle);
    s.entering = i;
    timer.current = window.setTimeout(() => openRoom(id), reducedMotion() ? 0 : ENTER_MS);
  };

  const onDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, t: e.timeStamp, v: 0, moved: false };
    world.current.dragging = ready && world.current.entering === null;
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    const s = world.current;
    if (!s.dragging) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < TAP_SLOP) return;
      d.moved = true;
      markTurned();
      root.current!.setPointerCapture(e.pointerId);
    }
    const turn = (dx / root.current!.clientWidth) * 1.9;
    s.angle += turn;
    d.v = turn / Math.max(1, e.timeStamp - d.t);
    d.x = e.clientX;
    d.t = e.timeStamp;
  };
  const onUp = () => {
    const s = world.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (drag.current.moved) s.target = snap(s.angle + drag.current.v * 160);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? -1 : e.key === 'ArrowLeft' ? 1 : 0;
    if (!step) return;
    world.current.target = snap(world.current.target + (step * Math.PI) / 4);
    markTurned();
  };

  return (
    <div
      className={`world ${ready ? 'ready' : ''}`} ref={root} inert={!ready}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}
    >
      <canvas ref={canvas} className="world3d" aria-hidden="true" />
      {ROOMS.map((r, i) => (
        <button
          key={r.id}
          ref={(el) => { tags.current[i] = el; }}
          className="camp-tag"
          aria-label={`${r.title}. ${r.sub}`}
          onClick={() => { drag.current.moved ? (drag.current.moved = false) : enter(r.id, i); }}
          onFocus={(e) => {
            if (e.currentTarget.matches(':focus-visible')) world.current.target = facing(i, world.current.angle);
          }}
        />
      ))}
      <p className={`world-note ${turned ? 'done' : ''}`}>Swipe to look around. Tap a camp to walk in.</p>
    </div>
  );
}
