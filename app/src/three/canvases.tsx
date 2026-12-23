import { useEffect, useRef } from 'react';
import { mountStage, type StageItem } from './stage';
import { iconScene, propScene, type IconSpec } from './scenes';
import type { ModelId } from './models';

export function useStage(build: () => StageItem) {
  const ref = useRef<HTMLCanvasElement>(null);
  const first = useRef(build);
  useEffect(() => mountStage(ref.current!, first.current()), []);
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
