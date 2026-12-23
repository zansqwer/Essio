import { useCallback, useState } from 'react';
import data from './data/posts.json';
import type { Post } from './types';
import { useEssio } from './store';
import { Feed } from './feed/Feed';
import { EssioSpace } from './essio/EssioSpace';
import { Intro } from './Intro';

const posts = data.posts as Post[];

export default function App() {
  const view = useEssio((s) => s.view);
  const postId = useEssio((s) => s.postId);
  const [intro, setIntro] = useState(true);
  const enter = useCallback(() => setIntro(false), []);

  return (
    <div className="device">
      <main className={`screen view-${view}`}>
        <EssioSpace post={posts.find((p) => p.id === postId) ?? posts[0]} />
        {intro && <Intro onDone={enter} />}
        <div className="feed-host" inert={intro}><Feed posts={posts} /></div>
        <div className="statusbar" aria-hidden="true">
          <span>9:41</span>
          <svg width="66" height="14" viewBox="0 0 66 14" fill="currentColor">
            <path d="M0 9h3v4H0zM5 6.5h3V13H5zM10 3.5h3V13h-3zM15 1h3v12h-3zM32 13l2.6-3.1a4 4 0 0 0-5.2 0zM27.5 7.6l1.3 1.5a5 5 0 0 1 6.4 0l1.3-1.5a7 7 0 0 0-9 0zM24.8 4.4l1.3 1.6a9.2 9.2 0 0 1 11.8 0l1.3-1.6a11.3 11.3 0 0 0-14.4 0z" />
            <rect x="43.5" y="1.5" width="19" height="11" rx="3.4" fill="none" stroke="currentColor" opacity="0.5" />
            <rect x="45.3" y="3.3" width="15.4" height="7.4" rx="1.9" /><path d="M64 5v4a2 2 0 0 0 0-4z" opacity="0.5" />
          </svg>
        </div>
        <div className="island" />
        <div className="home-bar" />
      </main>
    </div>
  );
}
