import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import type { Post } from '../types';
import { useEssio } from '../store';
import { PostCard } from './PostCard';
import { XHeader, XTabBar } from './XChrome';

/** Matches --logo-row in styles.css. */
const LOGO_ROW = 44;
const DRAG_SLOP = 6;
/** Let go past this distance (px), or with this downward speed (px/ms), and the drawer closes. */
const CLOSE_DISTANCE = 90;
const CLOSE_SPEED = 0.45;

export function Feed({ posts }: { posts: Post[] }) {
  const isOpen = useEssio((s) => s.view !== 'closed');
  const postId = useEssio((s) => s.postId);
  const close = useEssio((s) => s.close);
  const scroller = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, from: 0, height: 0, y: 0, t: 0, v: 0 });
  const [everOpened, setEverOpened] = useState(false);

  // Pull the lifted drawer down: it follows the finger, then closes or springs back.
  const settle = () => {
    drag.current.active = false;
    sheet.current?.style.removeProperty('height');
    sheet.current?.style.removeProperty('transition');
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      active: true, moved: false, from: e.clientY, height: sheet.current!.offsetHeight, y: e.clientY, t: e.timeStamp, v: 0,
    };
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.active || !e.isPrimary) return;
    const dy = e.clientY - d.from;
    if (!d.moved && Math.abs(dy) < DRAG_SLOP) return;
    d.moved = true;
    d.v = (e.clientY - d.y) / Math.max(1, e.timeStamp - d.t);
    d.y = e.clientY;
    d.t = e.timeStamp;
    sheet.current!.style.transition = 'none';
    sheet.current!.style.height = `${d.height + Math.max(0, dy)}px`;
  };
  const onUp = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.active || !e.isPrimary) return;
    const dy = e.clientY - d.from;
    // a pause before letting go is not a flick
    const speed = e.timeStamp - d.t < 80 ? d.v : 0;
    settle();
    if (d.moved && dy > 0 && (dy > CLOSE_DISTANCE || speed > CLOSE_SPEED)) close();
  };
  // a tap (or the keyboard, detail 0) still closes; the click that ends a drag does not
  const onClick = (e: MouseEvent) => {
    if (e.detail === 0 || !drag.current.moved) close();
  };

  // Bring the held post under the tabs (the logo row folds away, 44px) while the space is open, then put the feed back.
  useEffect(() => {
    if (!isOpen) return;
    setEverOpened(true);
    const el = scroller.current!;
    const before = el.scrollTop;
    const post = document.getElementById(`post-${postId}`)!;
    el.scrollTo({ top: post.offsetTop - parseFloat(getComputedStyle(el).paddingTop) + LOGO_ROW, behavior: 'smooth' });
    return () => {
      settle();
      el.scrollTo({ top: before, behavior: 'smooth' });
    };
  }, [isOpen, postId]);

  return (
    <div className="sheet" ref={sheet}>
      <div className="sheet-inner" inert={isOpen}>
        <XHeader />
        <div className="scroller" ref={scroller}>
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
          <div className="feed-end">You're all caught up</div>
        </div>
        <XTabBar />
      </div>
      {isOpen && (
        <button
          className="sheet-return" aria-label="Return to feed" onClick={onClick}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={settle}
        />
      )}
      {!everOpened && (
        <div className="hint"><span className="hint-post" aria-hidden="true"><i /></span>Hold any post to look underneath</div>
      )}
    </div>
  );
}
