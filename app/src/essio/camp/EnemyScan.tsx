import { useEffect, useRef } from 'react';
import { useEssio } from '../../store';
import type { Post } from '../../types';
import { useReducedMotion } from './useReducedMotion';
import { ReconScout } from './ReconScout';

const SCAN_MS = 1900;

// a few calm embers for the "no battlefield" field
const EMBERS = Array.from({ length: 7 }, (_, i) => ({
  left: `${(i * 14 + 6) % 100}%`,
  delay: `${(i * 0.5) % 3}s`,
  duration: `${3.4 + ((i * 11) % 24) / 10}s`,
}));

export function EnemyScan({ post }: { post: Post }) {
  const { view, setView, close } = useEssio();
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const scanning = view === 'scouting';

  useEffect(() => {
    rootRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (view !== 'scouting') return;
    const t = setTimeout(() => setView('rooms'), reduced ? 250 : SCAN_MS);
    return () => clearTimeout(t);
  }, [view, reduced, setView]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  return (
    <div className="camp-root camp-scan" ref={rootRef}>
      <div className="camp-stage camp-stage-quiet">
        <div className="camp-embers" aria-hidden="true">
          {EMBERS.map((e, i) => (
            <span
              key={i}
              className="ember"
              style={{ left: e.left, animationDelay: e.delay, animationDuration: e.duration }}
            />
          ))}
        </div>

        {scanning && !reduced ? (
          <ReconScout />
        ) : (
          <div className="camp-nothing">
            <span className="camp-nothing-badge">no contact</span>
            <p className="camp-nothing-text">{post.nothingHere}</p>
          </div>
        )}
      </div>

      <button className="camp-back" onClick={close}>
        ← Back to your side
      </button>
    </div>
  );
}
