import { useEffect } from 'react';
import type { Post } from '../types';
import { useEssio } from '../store';
import { Prop3D } from '../three/canvases';
import { CROSS_MS } from '../three/campWorld';
import { PostRow } from '../feed/PostRow';
import { CampWorld } from './CampWorld';
import { reducedMotion } from './reducedMotion';
import { CAMP_LOOK, CLEAR_LOOK, ROOMS, VIBE_LOOK } from './config';
import { SlantCard } from './SlantCard';
import { Vibe } from './Vibe';

const SCAN_MS = 1500;

export function EssioSpace({ post }: { post: Post }) {
  const { view, feature, room, enter, setView, back, close } = useEssio();

  // scan -> (cross the wall ->) result
  useEffect(() => {
    if (view !== 'scan' && view !== 'crossing') return;
    const next =
      view === 'crossing' ? 'rooms'
      : feature === 'vibe' ? (post.vibe ? 'vibe' : 'nothing')
      : !post.enemyCamp ? 'nothing'
      : reducedMotion() ? 'rooms' : 'crossing';
    const t = setTimeout(() => setView(next), view === 'crossing' ? CROSS_MS : SCAN_MS);
    return () => clearTimeout(t);
  }, [view, feature, post, setView]);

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
        <span className="wordmark">ESSIO</span>
        <button className="round-btn space-x" onClick={close} aria-label="Close Essio">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>

      {(view === 'crossing' || view === 'rooms') && <CampWorld />}

      <div className="space-body" key={view === 'room' ? room : view}>
        {view === 'hub' && (
          <div className="slants hub">
            <SlantCard {...CAMP_LOOK} title="Enemy Camp" sub="Hear the other side, word for word" onSelect={() => enter('camp')} />
            <SlantCard {...VIBE_LOOK} title="Vibe forecast" sub="Read the room before you walk in" onSelect={() => enter('vibe')} />
          </div>
        )}

        {view === 'scan' && (
          <div className="scan" role="status">
            <div className="scan-prop"><Prop3D {...VIBE_LOOK} accent={feature === 'camp' ? CAMP_LOOK.accent : VIBE_LOOK.accent} /></div>
            <p>{feature === 'camp' ? 'Scouting the other side' : 'Reading the comments'}</p>
          </div>
        )}

        {view === 'nothing' && (
          <div className="nothing">
            <div className="nothing-prop"><Prop3D {...CLEAR_LOOK} /></div>
            <h2 className="page-title">All clear</h2>
            <p>{post.nothingHere}</p>
          </div>
        )}

        {view === 'room' && activeRoom && post.enemyCamp && (
          <div className="page">
            <div className="room-hero">
              <span className="slant-bg" style={{ background: activeRoom.grad }} />
              <Prop3D model={activeRoom.model} accent={activeRoom.accent} />
              <div className="slant-text">
                <h2 className="slant-title">{activeRoom.title}</h2>
                <p className="slant-sub">{post.enemyCamp[activeRoom.id].length} posts, word for word</p>
              </div>
            </div>
            {post.enemyCamp[activeRoom.id].map((p) => (
              <PostRow key={p.handle} name={p.name} handle={p.handle} avatar={p.avatar} text={p.text} />
            ))}
          </div>
        )}

        {view === 'vibe' && post.vibe && <Vibe post={post} vibe={post.vibe} />}
      </div>
    </section>
  );
}
