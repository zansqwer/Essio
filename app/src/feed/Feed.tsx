import { useEffect, useRef, useState } from 'react';
import type { Post } from '../types';
import { useEssio } from '../store';
import { PostCard } from './PostCard';
import { XHeader, XTabBar } from './XChrome';

/** Matches --logo-row in styles.css. */
const LOGO_ROW = 44;

export function Feed({ posts }: { posts: Post[] }) {
  const isOpen = useEssio((s) => s.view !== 'closed');
  const postId = useEssio((s) => s.postId);
  const close = useEssio((s) => s.close);
  const scroller = useRef<HTMLDivElement>(null);
  const [everOpened, setEverOpened] = useState(false);

  // Bring the held post under the tabs (the logo row folds away, 44px) while the space is open, then put the feed back.
  useEffect(() => {
    if (!isOpen) return;
    setEverOpened(true);
    const el = scroller.current!;
    const before = el.scrollTop;
    const post = document.getElementById(`post-${postId}`)!;
    el.scrollTo({ top: post.offsetTop - parseFloat(getComputedStyle(el).paddingTop) + LOGO_ROW, behavior: 'smooth' });
    return () => el.scrollTo({ top: before, behavior: 'smooth' });
  }, [isOpen, postId]);

  return (
    <div className="sheet">
      <div className="sheet-inner" inert={isOpen}>
        <XHeader />
        <div className="scroller" ref={scroller}>
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
          <div className="feed-end">You're all caught up</div>
        </div>
        <XTabBar />
      </div>
      {isOpen && <button className="sheet-return" onClick={close} aria-label="Return to feed" />}
      {!everOpened && <div className="hint">Hold any post to look underneath</div>}
    </div>
  );
}
