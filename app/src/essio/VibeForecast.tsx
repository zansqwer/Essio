import type { Post, VibeCategory } from '../types';
import { useEssio } from '../store';
import { VIBE_SEGMENTS, vibeMeta } from './vibeCategories';

function verdictFor(vibe: { shade: number; serious: number; bots: number }): string {
  const top = VIBE_SEGMENTS.reduce((a, b) => (vibe[b.key] > vibe[a.key] ? b : a));
  switch (top.key) {
    case 'shade':
      return 'Heavy shade with scattered serious takes. Bring popcorn.';
    case 'serious':
      return 'Actual discussion happening in there. Rare weather.';
    default:
      return 'Bot storm advisory. Trust nothing with numbers in its username.';
  }
}

interface VibeForecastProps {
  post: Post;
  activeTab: VibeCategory | null;
  onSelectTab: (t: VibeCategory) => void;
  onOpenComments: () => void;
}

export function VibeForecast({ post, activeTab, onSelectTab, onOpenComments }: VibeForecastProps) {
  const close = useEssio((s) => s.close);

  if (!post.vibe) {
    return (
      <div className="vibe-card">
        <div className="vibe-head">
          <span className="tac-label">essio ⌁ field scan</span>
          <span className="vibe-clear">all clear</span>
          <button className="vibe-close" onClick={close} aria-label="Dismiss forecast">
            ✕
          </button>
        </div>
        <p className="vibe-nothing">{post.nothingHere}</p>
      </div>
    );
  }

  const vibe = post.vibe;

  return (
    <div className="vibe-card">
      <div className="vibe-head">
        <span className="tac-label">essio ⌁ battle forecast</span>
        <span className="vibe-tabhint">tap a category to read those replies</span>
        <button className="vibe-close" onClick={close} aria-label="Dismiss forecast">
          ✕
        </button>
      </div>

      <div className="vibe-stats" role="tablist">
        {VIBE_SEGMENTS.map((s, i) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={activeTab === s.key}
            className={`vibe-stat ${activeTab === s.key ? 'sel' : ''}`}
            style={{ ['--seg' as string]: s.color, animationDelay: `${i * 0.1}s` }}
            onClick={() => onSelectTab(s.key)}
          >
            <span className="vibe-stat-3d">
              <s.Icon size={36} />
            </span>
            <span className="vibe-num" style={{ color: s.color }}>
              {vibe[s.key]}
              <i>%</i>
            </span>
            <span className="vibe-stat-label">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="vibe-bar">
        {VIBE_SEGMENTS.map((s, i) => (
          <div
            key={s.key}
            className={`vibe-seg ${activeTab && activeTab !== s.key ? 'dim' : ''}`}
            style={{
              flexBasis: `${vibe[s.key]}%`,
              background: s.color,
              animationDelay: `${0.2 + i * 0.15}s`,
            }}
          />
        ))}
      </div>

      <div className="vibe-foot">
        <span className="vibe-verdict">
          {activeTab
            ? `Reading the ${vibeMeta(activeTab).label} below.`
            : verdictFor(vibe)}
        </span>
        <button className="vibe-open-comments" onClick={onOpenComments}>
          {activeTab ? 'show all →' : 'enter anyway →'}
        </button>
      </div>
    </div>
  );
}
