import { useState } from 'react';
import type { Post, Reply, VibeCategory } from '../types';
import { useEssio } from '../store';
import { EssioTrigger } from './EssioTrigger';
import { Avatar } from './Avatar';
import { VibeSection } from '../essio/VibeSection';
import { vibeMeta } from '../essio/vibeCategories';
import { EnemyCamp } from '../essio/camp/EnemyCamp';
import { EnemyScan } from '../essio/camp/EnemyScan';
import { SwordIcon, OrbIcon } from '../icons3d';
import {
  ReplyIcon,
  RepostIcon,
  LikeIcon,
  ViewsIcon,
  ShareIcon,
  VerifiedIcon,
  DotsIcon,
} from './icons';

function formatCount(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return String(n);
}

function ReplyCard({ reply }: { reply: Reply }) {
  return (
    <div className="reply">
      <div className="reply-gutter">
        <Avatar
          className="reply-avatar"
          name={reply.name}
          src={reply.avatar}
          color={reply.avatarColor}
        />
      </div>
      <div className="reply-body">
        <div className="post-meta">
          <span className="post-name">{reply.name}</span>
          <span className="post-handle">
            {reply.handle} · {reply.time}
          </span>
        </div>
        <p className="post-text">{reply.text}</p>
        <div className="reply-like">
          <LikeIcon /> {formatCount(reply.likes)}
        </div>
      </div>
    </div>
  );
}

export function PostCard({ post }: { post: Post }) {
  const activeView = useEssio((s) => (s.activePostId === post.id ? s.view : 'closed'));
  const setView = useEssio((s) => s.setView);
  const [expanded, setExpanded] = useState(false);
  const [vibeTab, setVibeTab] = useState<VibeCategory | null>(null);
  const panelOpen = activeView === 'panel';

  const shownReplies = vibeTab
    ? post.replies.filter((r) => r.category === vibeTab)
    : post.replies;

  const selectTab = (t: VibeCategory) => {
    setVibeTab((prev) => (prev === t ? null : t));
    setExpanded(true);
  };

  return (
    <article className="post">
      <div className="post-gutter">
        <Avatar
          className="post-avatar"
          name={post.author.name}
          src={post.author.avatar}
          color={post.author.avatarColor}
        />
        {expanded && <div className="thread-line" />}
      </div>
      <div className="post-body">
        <div className="post-meta">
          <span className="post-name">{post.author.name}</span>
          {post.author.verified && <VerifiedIcon />}
          <span className="post-handle">
            {post.author.handle} · {post.time}
          </span>
          <span className="post-dots">
            <DotsIcon />
          </span>
        </div>
        <p className="post-text">{post.text}</p>
        <div className="post-actions">
          <button
            className={`act act-reply ${expanded ? 'on' : ''}`}
            onClick={() => {
              setVibeTab(null);
              setExpanded((e) => !e);
            }}
            aria-expanded={expanded}
            aria-label="Show replies"
          >
            <span className="act-icon">
              <ReplyIcon />
            </span>
            {formatCount(post.stats.replies)}
          </button>
          <button className="act act-repost" aria-label="Repost">
            <span className="act-icon">
              <RepostIcon />
            </span>
            {formatCount(post.stats.reposts)}
          </button>
          <button className="act act-like" aria-label="Like">
            <span className="act-icon">
              <LikeIcon />
            </span>
            {formatCount(post.stats.likes)}
          </button>
          <button className="act act-views" aria-label="Views">
            <span className="act-icon">
              <ViewsIcon />
            </span>
            {formatCount(post.stats.views)}
          </button>
          <button className="act act-share" aria-label="Share">
            <span className="act-icon">
              <ShareIcon />
            </span>
          </button>
          <EssioTrigger postId={post.id} />
          <div className={`essio-inline ${panelOpen ? 'open' : ''}`} aria-hidden={!panelOpen}>
            <button
              className="essio-inline-btn essio-inline-camp"
              tabIndex={panelOpen ? 0 : -1}
              onClick={() => setView('scouting')}
            >
              <SwordIcon size={16} /> Enemy Camp
            </button>
            <button
              className="essio-inline-btn essio-inline-vibe"
              tabIndex={panelOpen ? 0 : -1}
              onClick={() => setView('vibe')}
            >
              <OrbIcon size={16} /> Vibe
            </button>
          </div>
        </div>
        {(activeView === 'vibe' || activeView === 'vibeResult') && (
          <VibeSection
            post={post}
            activeTab={vibeTab}
            onSelectTab={selectTab}
            onOpenComments={() => {
              setVibeTab(null);
              setExpanded(true);
            }}
          />
        )}
        {(activeView === 'scouting' || activeView === 'crossing' || activeView === 'rooms') &&
          (post.enemyCamp ? <EnemyCamp post={post} /> : <EnemyScan post={post} />)}
        {expanded && (
          <div className="replies">
            {vibeTab && (
              <div className="replies-filter" style={{ ['--seg' as string]: vibeMeta(vibeTab).color }}>
                <span className="replies-filter-label">
                  Showing <b>{vibeMeta(vibeTab).label}</b> · {shownReplies.length}
                </span>
                <button className="replies-filter-clear" onClick={() => setVibeTab(null)}>
                  show all
                </button>
              </div>
            )}
            {shownReplies.map((r) => (
              <ReplyCard key={r.handle} reply={r} />
            ))}
            <button
              className="replies-collapse"
              onClick={() => {
                setExpanded(false);
                setVibeTab(null);
              }}
            >
              Hide replies
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
