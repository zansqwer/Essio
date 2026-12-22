import { useMemo, useState } from 'react';
import type { Post, Vibe as VibeData } from '../types';
import { Pillars3D } from '../three/canvases';
import { PostRow } from '../feed/PostRow';
import { VIBES } from './config';

function verdict(v: VibeData): string {
  if (v.shade >= v.serious && v.shade >= v.bots) return 'Heavy shade, scattered serious takes. Bring popcorn.';
  if (v.serious >= v.bots) return 'Actual discussion happening in there. Rare weather.';
  return 'Bot storm. Trust nothing with numbers in its username.';
}

export function Vibe({ post, vibe }: { post: Post; vibe: VibeData }) {
  const [selected, setSelected] = useState<number | null>(null);
  const specs = useMemo(() => VIBES.map((v) => ({ model: v.model, color: v.color, pct: vibe[v.key] })), [vibe]);
  const active = selected === null ? null : VIBES[selected];
  const replies = active ? post.replies.filter((r) => r.category === active.key) : post.replies;

  return (
    <div className="page vibe">
      <h2 className="page-title">Battle forecast</h2>
      <p className="page-sub">{verdict(vibe)}</p>
      <div className="pillars">
        <Pillars3D specs={specs} selected={selected} />
        <div className="pillar-hits">
          {VIBES.map((v, i) => (
            <button
              key={v.key}
              className={`pillar ${selected === null || selected === i ? 'on' : ''}`}
              style={{ ['--c' as string]: v.color }}
              aria-pressed={selected === i}
              onClick={() => setSelected(selected === i ? null : i)}
            >
              <span className="pillar-num">{vibe[v.key]}<i>%</i></span>
              <span className="pillar-label">{v.label}</span>
            </button>
          ))}
        </div>
      </div>
      <h3 className="list-head">{active ? active.label : 'All replies'}<span>{replies.length} shown</span></h3>
      {replies.map((r) => (
        <PostRow key={r.handle} name={r.name} handle={r.handle} time={r.time} avatar={r.avatar} color={r.avatarColor} text={r.text} likes={r.likes} />
      ))}
    </div>
  );
}
