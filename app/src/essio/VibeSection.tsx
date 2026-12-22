import { useEffect } from 'react';
import type { Post, VibeCategory } from '../types';
import { useEssio } from '../store';
import { VibeForecast } from './VibeForecast';

const VIBE_MS = 1500;

interface VibeSectionProps {
  post: Post;
  activeTab: VibeCategory | null;
  onSelectTab: (t: VibeCategory) => void;
  onOpenComments: () => void;
}

export function VibeSection({ post, activeTab, onSelectTab, onOpenComments }: VibeSectionProps) {
  const view = useEssio((s) => s.view);
  const setView = useEssio((s) => s.setView);

  useEffect(() => {
    if (view !== 'vibe') return;
    const t = setTimeout(() => setView('vibeResult'), VIBE_MS);
    return () => clearTimeout(t);
  }, [view, setView]);

  if (view === 'vibe') {
    return (
      <div className="vibe-card vibe-loading">
        <div className="sweep">
          <span className="sweep-arm" />
          <span className="sweep-dot" />
        </div>
        <div>
          <span className="tac-label">essio ⌁ field scan</span>
          <p className="vibe-loading-text">
            gathering vibe<span className="blink">_</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <VibeForecast
      post={post}
      activeTab={activeTab}
      onSelectTab={onSelectTab}
      onOpenComments={onOpenComments}
    />
  );
}
