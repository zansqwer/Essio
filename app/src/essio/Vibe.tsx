import { useMemo, useState } from 'react';
import type { Post, Vibe as VibeData } from '../types';
import { Icons3D } from '../three/canvases';
import { PostRow } from '../feed/PostRow';
import { formatCount } from '../feed/format';
import { VIBES } from './config';

export function Vibe({ post, vibe }: { post: Post; vibe: VibeData }) {
  const [selected, setSelected] = useState<number | null>(null);
  const specs = useMemo(() => VIBES.map((v) => ({ model: v.model, color: v.color })), []);
  const active = selected === null ? null : VIBES[selected];
  const replies = post.replies.filter((r) => (active ? r.category === active.key : r.category !== 'bots'));

  return (
    <div className="page vibe">
      <h2 className="page-title">Vibe forecast</h2>
      <p className="page-sub">{vibe.summary}</p>
      <p className="bot-tag">From {formatCount(post.stats.replies)} replies, minus {vibe.bots}% suspected bots</p>
      <div className="vibe-picks">
        <Icons3D specs={specs} selected={selected} />
        <div className="vibe-hits">
          {VIBES.map((v, i) => (
            <button
              key={v.key}
              className={`vibe-pick ${selected === null || selected === i ? 'on' : ''}`}
              style={{ ['--c' as string]: v.color }}
              aria-pressed={selected === i}
              onClick={() => setSelected(selected === i ? null : i)}
            >
              <span className="vibe-num">{vibe[v.key]}<i>%</i></span>
              <span className="vibe-label">{v.label}</span>
            </button>
          ))}
        </div>
      </div>
      <h3 className="list-head">{active ? active.label : 'All replies'}<span>{replies.length} picked to show</span></h3>
      {replies.map((r) => (
        <PostRow key={r.handle} name={r.name} handle={r.handle} time={r.time} avatar={r.avatar} color={r.avatarColor} text={r.text} likes={r.likes} />
      ))}
    </div>
  );
}
