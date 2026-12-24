import { useEffect } from 'react';
import type { Post } from '../types';
import { useEssio, type EssioView, type Feature } from '../store';
import { Prop3D } from '../three/canvases';
import { CROSS_MS } from '../three/campWorld';
import { CampWorld } from './CampWorld';
import { reducedMotion } from './reducedMotion';
import { CAMP_LOOK, CLEAR_LOOK, ROOMS, SCOUT_LINE_MS, SCOUT_LINES, VIBE_LOOK } from './config';
import { Room } from './Room';
import { Scan } from './Scan';
import { SlantCard } from './SlantCard';
import { Vibe } from './Vibe';
import { Wordmark } from '../Wordmark';

const READ_MS = 1500;
const SCOUT_MS = SCOUT_LINES.length * SCOUT_LINE_MS;

/** Where a finished search leads for this post. */
function resultOf(post: Post, feature: Feature): EssioView {
  if (feature === 'vibe') return post.vibe ? 'vibe' : 'nothing';
  return post.enemyCamp ? 'rooms' : 'nothing';
}

export function EssioSpace({ post }: { post: Post }) {
  const { view, feature, room, roomDir, enter, markSearched, setView, back, close } = useEssio();

  // scan -> (cross the wall ->) result
  useEffect(() => {
    if (view !== 'scan' && view !== 'crossing') return;
    const result = resultOf(post, feature);
    const t = setTimeout(() => {
      if (view === 'scan') markSearched();
      setView(view === 'scan' && result === 'rooms' && !reducedMotion() ? 'crossing' : result);
    }, view === 'crossing' ? CROSS_MS : feature === 'camp' ? SCOUT_MS : READ_MS);
    return () => clearTimeout(t);
  }, [view, feature, post, markSearched, setView]);

  useEffect(() => {
    if (view === 'closed') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && back();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, back]);

  const activeRoom = ROOMS.find((r) => r.id === room);
  const inCamp = feature === 'camp' && view !== 'hub' && view !== 'closed' && view !== 'nothing';

  return (
    <section className={`space ${inCamp ? 'hostile' : ''}`} inert={view === 'closed'} aria-label="Essio">
      <div className="space-glow" />
      <header className="space-head">
        {view !== 'hub' && view !== 'closed' && (
          <button className="round-btn" onClick={back} aria-label="Back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
        )}
        <Wordmark plain />
        <button className="round-btn space-x" onClick={close} aria-label="Close Essio">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>

      {(view === 'crossing' || view === 'rooms') && <CampWorld />}

      <div className="space-body" key={view === 'room' ? room : view} data-dir={view === 'room' ? roomDir : 0}>
        {view === 'hub' && (
          <div className="slants hub">
            <SlantCard {...VIBE_LOOK} title="Vibe forecast" sub="Read the room before you walk in" onSelect={() => enter('vibe', resultOf(post, 'vibe'))} />
            <SlantCard {...CAMP_LOOK} title="Enemy Camp" sub="Hear the other side, word for word" onSelect={() => enter('camp', resultOf(post, 'camp'))} />
          </div>
        )}

        {view === 'scan' && (
          <Scan feature={feature} />
        )}

        {view === 'nothing' && (
          <div className="nothing">
            <div className="nothing-prop"><Prop3D {...CLEAR_LOOK} /></div>
            <h2 className="page-title">All clear</h2>
            <p>{post.nothingHere}</p>
          </div>
        )}

        {view === 'room' && activeRoom && post.enemyCamp && (
          <Room room={activeRoom} posts={post.enemyCamp[activeRoom.id]} />
        )}

        {view === 'vibe' && post.vibe && <Vibe post={post} vibe={post.vibe} />}
      </div>
    </section>
  );
}
