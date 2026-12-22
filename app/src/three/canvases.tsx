import { useEffect, useRef } from 'react';
import { mountStage, type StageItem } from './stage';
import { pillarScene, propScene, type PillarSpec } from './scenes';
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

export function Pillars3D({ specs, selected }: { specs: PillarSpec[]; selected: number | null }) {
  const state = useRef({ selected });
  useEffect(() => {
    state.current.selected = selected;
  }, [selected]);
  const ref = useStage(() => pillarScene(specs, state.current));
  return <canvas ref={ref} className="pillars3d" aria-hidden="true" />;
}
