import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from './essio/reducedMotion';
import { Wordmark } from './Wordmark';
import { useStage } from './three/canvases';
import { introScene, LEAVE_MS } from './three/introScene';

/** The first page. The whole screen is one button that leads to the feed. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const state = useRef({ leaving: false });
  const canvas = useStage(() => introScene(state.current, reducedMotion()), true);

  useEffect(() => {
    if (!leaving) return;
    state.current.leaving = true;
    const t = setTimeout(onDone, LEAVE_MS);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <button
      className={`intro ${leaving ? 'leaving' : ''}`}
      onClick={() => setLeaving(true)}
      aria-label="Essio: Your echo chamber debunker. Tap anywhere to enter Essio."
    >
      <span className="space-glow" />
      <canvas ref={canvas} className="intro3d" />
      <Wordmark className="intro-name" />
      <span className="intro-line">Your echo chamber debunker</span>
      <span className="intro-tap">Tap anywhere to enter Essio</span>
    </button>
  );
}
