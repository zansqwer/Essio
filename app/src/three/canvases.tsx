import { useEffect, useRef } from 'react';
import { mountStage, type StageItem } from './stage';
import { iconScene, propScene, type IconSpec } from './scenes';
import type { ModelId } from './models';

/** `afterPaint`: let the page show first. The very first scene also starts WebGL, which blocks for a while. */
export function useStage(build: () => StageItem, afterPaint = false) {
  const ref = useRef<HTMLCanvasElement>(null);
  const first = useRef(build);
  useEffect(() => {
    if (!afterPaint) return mountStage(ref.current!, first.current());
    let unmount: (() => void) | undefined;
    // a frame's callbacks run before it is painted, so start from a task after them
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        unmount = mountStage(ref.current!, first.current());
        ref.current!.classList.add('ready');
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      unmount?.();
    };
  }, [afterPaint]);
  return ref;
}

export function Prop3D({ model, accent }: { model: ModelId; accent: string }) {
  const ref = useStage(() => propScene(model, accent));
  return <canvas ref={ref} className="prop3d" aria-hidden="true" />;
}

export function Icons3D({ specs, selected }: { specs: IconSpec[]; selected: number | null }) {
  const state = useRef({ selected });
  useEffect(() => {
    state.current.selected = selected;
  }, [selected]);
  const ref = useStage(() => iconScene(specs, state.current));
  return <canvas ref={ref} className="icons3d" aria-hidden="true" />;
}
