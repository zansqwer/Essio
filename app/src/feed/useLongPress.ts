import { useRef, useState, type PointerEvent } from 'react';

export const HOLD_MS = 480;
const MOVE_TOLERANCE = 10;

/** Lifting the finger after a hold still clicks whatever is now under it; drop that one click. */
function swallowReleaseClick() {
  const swallow = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const release = () => {
    window.removeEventListener('pointerup', release, true);
    window.removeEventListener('pointercancel', release, true);
    setTimeout(() => window.removeEventListener('click', swallow, true), 60);
  };
  window.addEventListener('click', swallow, true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
}

/** Press and hold. Scrolling, drifting or lifting early cancels it. */
export function useLongPress(onHold: () => void) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(0);
  const from = useRef({ x: 0, y: 0 });

  const cancel = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };

  return {
    holding,
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        if (e.button !== 0) return;
        from.current = { x: e.clientX, y: e.clientY };
        setHolding(true);
        timer.current = window.setTimeout(() => {
          setHolding(false);
          navigator.vibrate?.(12);
          swallowReleaseClick();
          onHold();
        }, HOLD_MS);
      },
      onPointerMove: (e: PointerEvent) => {
        if (Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) > MOVE_TOLERANCE) cancel();
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
    },
  };
}
