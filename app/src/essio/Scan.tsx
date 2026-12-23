import { useEffect, useState } from 'react';
import { Prop3D } from '../three/canvases';
import type { Feature } from '../store';
import { CAMP_LOOK, SCOUT_LINE_MS, SCOUT_LINES, VIBE_LOOK } from './config';

/** The short wait before a result. Scouting also says what it is searching for, line by line. */
export function Scan({ feature }: { feature: Feature }) {
  const camp = feature === 'camp';
  const [line, setLine] = useState(0);
  useEffect(() => {
    if (!camp) return;
    const t = setInterval(() => setLine((n) => Math.min(n + 1, SCOUT_LINES.length - 1)), SCOUT_LINE_MS);
    return () => clearInterval(t);
  }, [camp]);

  return (
    <div className="scan" role="status">
      <div className="scan-prop"><Prop3D {...VIBE_LOOK} accent={camp ? CAMP_LOOK.accent : VIBE_LOOK.accent} /></div>
      <p>{camp ? 'Scouting the other side' : 'Reading the comments'}</p>
      {camp && <span className="scan-line" key={line} aria-hidden="true">{SCOUT_LINES[line]}</span>}
    </div>
  );
}
