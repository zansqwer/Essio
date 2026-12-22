import { Prop3D } from '../three/canvases';
import type { ModelId } from '../three/models';

interface SlantCardProps {
  model: ModelId;
  accent: string;
  grad: string;
  title: string;
  sub: string;
  onSelect: () => void;
}

export function SlantCard({ model, accent, grad, title, sub, onSelect }: SlantCardProps) {
  return (
    <button className="slant" onClick={onSelect}>
      <span className="slant-bg" style={{ background: grad }} />
      <Prop3D model={model} accent={accent} />
      <span className="slant-text">
        <span className="slant-title">{title}</span>
        <span className="slant-sub">{sub}</span>
      </span>
    </button>
  );
}
