import { useEffect, useRef, useState } from 'react';
import type { Post } from '../types';
import { useEssio } from '../store';
import { Avatar } from './Avatar';
import { PostCard } from './PostCard';

export function Feed({ posts }: { posts: Post[] }) {
  const isOpen = useEssio((s) => s.view !== 'closed');
  const postId = useEssio((s) => s.postId);
  const close = useEssio((s) => s.close);
  const scroller = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const [everOpened, setEverOpened] = useState(false);

  // Bring the held post under the header while the space is open, then put the feed back.
  useEffect(() => {
    if (!isOpen) return;
    setEverOpened(true);
    const el = scroller.current!;
    const before = el.scrollTop;
    const post = document.getElementById(`post-${postId}`)!;
    el.scrollTo({ top: post.offsetTop - header.current!.offsetHeight, behavior: 'smooth' });
    return () => el.scrollTo({ top: before, behavior: 'smooth' });
  }, [isOpen, postId]);

  return (
    <div className="sheet">
      <div className="sheet-inner" inert={isOpen}>
        <header className="feed-head" ref={header}>
          <Avatar className="me" name="You" src="https://i.pravatar.cc/96?img=12" />
          <nav className="tabs">
            <span className="tab on">For you</span>
            <span className="tab">Following</span>
            <span className="tab">News Media</span>
          </nav>
        </header>
        <div className="scroller" ref={scroller}>
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
          <div className="feed-end">You're all caught up</div>
        </div>
      </div>
      {isOpen && <button className="sheet-return" onClick={close} aria-label="Return to feed" />}
      {!everOpened && <div className="hint">Hold any post to look underneath</div>}
    </div>
  );
}
