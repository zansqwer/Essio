import { useState } from 'react';
import type { Post } from '../types';
import { useEssio } from '../store';
import { Avatar } from './Avatar';
import { PostRow } from './PostRow';
import { QuoteCard } from './QuoteCard';
import { formatCount } from './format';
import { useLongPress } from './useLongPress';
import { ReplyIcon, RepostIcon, LikeIcon, ViewsIcon, BookmarkIcon, ShareIcon, VerifiedIcon, GrokIcon, DotsIcon } from './icons';

export function PostCard({ post }: { post: Post }) {
  const open = useEssio((s) => s.open);
  const active = useEssio((s) => s.view !== 'closed' && s.postId === post.id);
  const [expanded, setExpanded] = useState(false);
  const { holding, handlers } = useLongPress(() => open(post.id));

  return (
    <article
      id={`post-${post.id}`}
      className={`post ${holding ? 'holding' : ''} ${active ? 'active' : ''}`}
      {...handlers}
    >
      <Avatar className="avatar" name={post.author.name} src={post.author.avatar} color={post.author.avatarColor} />
      <div className="post-body">
        <div className="post-meta">
          <span className="post-name">{post.author.name}</span>
          {post.author.verified && <VerifiedIcon />}
          <span className="post-handle">{post.author.handle}</span>
          <span className="post-time">· {post.time}</span>
          <span className="post-grok"><GrokIcon /></span>
          {/* same action as the hold, for keyboard and VoiceOver */}
          <button className="post-dots" onClick={() => open(post.id)} aria-label="Open Essio for this post">
            <DotsIcon />
          </button>
        </div>
        <p className="post-text">{post.text}</p>
        {post.quote && <QuoteCard quote={post.quote} />}
        <div className="post-actions">
          <button className="act" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-label="Show replies">
            <ReplyIcon /> {formatCount(post.stats.replies)}
          </button>
          <span className="act"><RepostIcon /> {formatCount(post.stats.reposts)}</span>
          <span className="act"><LikeIcon /> {formatCount(post.stats.likes)}</span>
          <span className="act"><ViewsIcon /> {formatCount(post.stats.views)}</span>
          <span className="act act-pair"><BookmarkIcon /><ShareIcon /></span>
        </div>
        {expanded && (
          <div className="replies">
            {post.replies.map((r) => (
              <PostRow key={r.handle} name={r.name} handle={r.handle} time={r.time} avatar={r.avatar} color={r.avatarColor} text={r.text} likes={r.likes} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
