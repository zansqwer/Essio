import type { CSSProperties } from 'react';
import { Prop3D } from '../three/canvases';
import type { ModelId } from '../three/models';

interface SlantCardProps {
  model: ModelId;
  accent: string;
  title: string;
  sub: string;
  onSelect: () => void;
}

export function SlantCard({ model, accent, title, sub, onSelect }: SlantCardProps) {
  return (
    <button className="slant" style={{ '--accent': accent } as CSSProperties} onClick={onSelect}>
      <span className="slant-bg" />
      <Prop3D model={model} accent={accent} />
      <span className="slant-text">
        <span className="slant-title">{title}</span>
        <span className="slant-sub">{sub}</span>
      </span>
      <svg className="slant-go" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </button>
  );
}
