import type { Quote } from '../types';
import { Avatar } from './Avatar';
import { VerifiedIcon } from './icons';

/** The quoted post inside a quote repost. Holding it opens Essio for the outer post. */
export function QuoteCard({ quote }: { quote: Quote }) {
  const { author, time, text } = quote;
  return (
    <div className="quote">
      <div className="post-meta">
        <Avatar className="avatar quote-avatar" name={author.name} src={author.avatar} color={author.avatarColor} />
        <span className="post-name">{author.name}</span>
        {author.verified && <VerifiedIcon />}
        <span className="post-handle">{author.handle}</span>
        <span className="post-time">· {time}</span>
      </div>
      <p className="post-text">{text}</p>
    </div>
  );
}
