import { useEffect, useMemo, useRef } from 'react';
import { useEssio } from '../../store';
import type { Post } from '../../types';
import { ROOMS } from './config';
import { ROOM_ICONS } from '../../icons3d';
import { RoomContent } from './RoomContent';
import { ReconScout } from './ReconScout';
import { useReducedMotion } from './useReducedMotion';

const SCOUT_MS = 1500;
const CROSS_MS = 1300;
const EMBER_COUNT = 16;

export function EnemyCamp({ post }: { post: Post }) {
  const { view, setView, openRoom, setOpenRoom, close } = useEssio();
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const crossing = view === 'crossing';

  const embers = useMemo(
    () =>
      Array.from({ length: EMBER_COUNT }, (_, i) => ({
        left: `${(i * 6.3 + ((i * 37) % 11)) % 100}%`,
        delay: `${(i * 0.37) % 4}s`,
        duration: `${3.2 + ((i * 13) % 30) / 10}s`,
        scale: 0.6 + ((i * 7) % 10) / 10,
      })),
    [],
  );

  useEffect(() => {
    rootRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);

  // scout the other side -> cross the wall -> settle into the rooms
  useEffect(() => {
    if (view === 'scouting') {
      const t = setTimeout(() => setView('crossing'), reduced ? 200 : SCOUT_MS);
      return () => clearTimeout(t);
    }
    if (view === 'crossing') {
      const t = setTimeout(() => setView('rooms'), reduced ? 200 : CROSS_MS);
      return () => clearTimeout(t);
    }
  }, [view, reduced, setView]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openRoom) setOpenRoom(null);
      else close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openRoom, setOpenRoom, close]);

  if (!post.enemyCamp) return null;
  const camp = post.enemyCamp;
  const activeRoom = openRoom ? ROOMS.find((r) => r.id === openRoom) ?? null : null;

  return (
    <div className={`camp-root ${crossing && !reduced ? 'shaking' : ''}`} ref={rootRef}>
      {/* enemy side: ember corridor with the four doors */}
      <div className="camp-stage">
        <div className="camp-embers" aria-hidden="true">
          {embers.map((e, i) => (
            <span
              key={i}
              className="ember"
              style={{
                left: e.left,
                animationDelay: e.delay,
                animationDuration: e.duration,
                transform: `scale(${e.scale})`,
              }}
            />
          ))}
        </div>

        <div className="door-row">
          {ROOMS.map((r) => {
            const Icon = ROOM_ICONS[r.id];
            const isOpen = openRoom === r.id;
            return (
              <button
                key={r.id}
                className={`iso-door ${isOpen ? 'open' : ''}`}
                style={{ ['--c' as string]: r.color }}
                disabled={view !== 'rooms'}
                onClick={() => setOpenRoom(isOpen ? null : r.id)}
              >
                <span className="iso-icon">
                  <Icon size={34} />
                </span>
                <span className="iso-box">
                  <span className="iso-face iso-top" />
                  <span className="iso-face iso-side" />
                  <span className="iso-face iso-front">
                    <span className="iso-way" />
                    <span className="iso-leaf">
                      <span className="iso-knob" />
                    </span>
                  </span>
                </span>
                <span className="iso-label">{r.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* scout the other side before crossing */}
      {view === 'scouting' && (
        <div className="recon-overlay">
          <ReconScout />
        </div>
      )}

      {/* the wall: gates that split apart to let you cross */}
      {crossing && !reduced && (
        <div className="wall2" aria-hidden="true">
          <div className="wall2-half wall2-left" />
          <div className="wall2-half wall2-right" />
          <div className="wall2-seam" />
          <div className="wall2-flash" />
          <div className="camp-caption">CROSSING THE WALL</div>
        </div>
      )}

      <button className="camp-back" onClick={close}>
        ← Back to your side
      </button>

      {view === 'rooms' && !activeRoom && (
        <div className="camp-hint">
          Four doors, sorted by <em>how</em> they're talking — never by which side. Push one open.
        </div>
      )}

      {activeRoom && (
        <RoomContent room={activeRoom} posts={camp[activeRoom.id]} onBack={() => setOpenRoom(null)} />
      )}
    </div>
  );
}
