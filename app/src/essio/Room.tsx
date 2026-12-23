import { useRef, type PointerEvent } from 'react';
import type { EnemyPost } from '../types';
import { useEssio } from '../store';
import { PostRow } from '../feed/PostRow';
import { Prop3D } from '../three/canvases';
import { ROOMS, type RoomDef } from './config';

const SLOP = 10;
/** Let go past this distance (px), or with this speed (px/ms), to change camp. */
const SWIPE_DISTANCE = 70;
const SWIPE_SPEED = 0.4;

/** Inside a camp. Swipe sideways, or use the button at the end, to walk to the next one. */
export function Room({ room, posts }: { room: RoomDef; posts: EnemyPost[] }) {
  const openRoom = useEssio((s) => s.openRoom);
  const page = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, sideways: false, x: 0, y: 0, t: 0 });
  const index = ROOMS.indexOf(room);
  const at = (dir: 1 | -1) => ROOMS[(index + dir + ROOMS.length) % ROOMS.length];
  const next = at(1);

  const settle = () => {
    drag.current.on = false;
    page.current?.style.removeProperty('transform');
    page.current?.style.removeProperty('transition');
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary) return;
    drag.current = { on: true, sideways: false, x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.on || !e.isPrimary) return;
    const dx = e.clientX - d.x;
    if (!d.sideways) {
      const dy = Math.abs(e.clientY - d.y);
      if (dy > SLOP && dy > Math.abs(dx)) d.on = false; // scrolling, not swiping
      if (!d.on || Math.abs(dx) < SLOP) return;
      d.sideways = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    page.current!.style.transition = 'none';
    page.current!.style.transform = `translateX(${dx * 0.7}px)`;
  };
  const onUp = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.on || !e.isPrimary) return;
    const dx = e.clientX - d.x;
    const speed = Math.abs(dx) / Math.max(1, e.timeStamp - d.t);
    const change = d.sideways && (Math.abs(dx) > SWIPE_DISTANCE || (Math.abs(dx) > SLOP * 2 && speed > SWIPE_SPEED));
    settle();
    if (change) openRoom(at(dx < 0 ? 1 : -1).id, dx < 0 ? 1 : -1);
  };

  return (
    <div
      className="page room" ref={page}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={settle}
    >
      <div className="room-hero">
        <span className="slant-bg" style={{ background: room.grad }} />
        <Prop3D model={room.model} accent={room.accent} />
        <div className="slant-text">
          <h2 className="slant-title">{room.title}</h2>
          <p className="slant-sub">{posts.length} posts, word for word</p>
        </div>
      </div>
      <div className="room-dots" role="img" aria-label={`Camp ${index + 1} of ${ROOMS.length}`}>
        {ROOMS.map((r) => <i key={r.id} style={r === room ? { background: r.accent } : undefined} className={r === room ? 'on' : ''} />)}
      </div>
      {posts.map((p) => (
        <PostRow key={p.handle} name={p.name} handle={p.handle} avatar={p.avatar} text={p.text} />
      ))}
      <button className="room-next" onClick={() => openRoom(next.id, 1)}>
        <span>Next camp</span>
        <b style={{ color: next.accent }}>{next.title}</b>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
  );
}
