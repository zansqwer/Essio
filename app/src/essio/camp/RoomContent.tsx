import type { EnemyPost } from '../../types';
import type { RoomDef } from './config';
import { Avatar } from '../../feed/Avatar';
import { ROOM_ICONS } from '../../icons3d';
import { ReplyIcon, RepostIcon, LikeIcon, ViewsIcon, ShareIcon } from '../../feed/icons';

interface RoomContentProps {
  room: RoomDef;
  posts: EnemyPost[];
  onBack: () => void;
}

function fmt(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return String(n);
}

// stable pseudo-random engagement counts, seeded by handle (decorative only)
function statsFor(handle: string) {
  let h = 0;
  for (let i = 0; i < handle.length; i++) h = (h * 31 + handle.charCodeAt(i)) >>> 0;
  const likes = 60 + (h % 2400);
  const reposts = Math.floor(likes * (0.08 + ((h >>> 4) % 22) / 100));
  const replies = Math.floor(likes * (0.12 + ((h >>> 7) % 28) / 100));
  const views = likes * (22 + (h % 70));
  return { replies, reposts, likes, views };
}

export function RoomContent({ room, posts, onBack }: RoomContentProps) {
  const RoomIcon = ROOM_ICONS[room.id];
  return (
    <aside className="room2" style={{ ['--c' as string]: room.color }}>
      <header className="room2-head">
        <span className="room2-icon">
          <RoomIcon size={30} />
        </span>
        <div>
          <h2 className="room2-title">{room.label}</h2>
          <p className="room2-sub">{posts.length} voices · verbatim · untouched</p>
        </div>
        <button className="room2-x" onClick={onBack} aria-label="Step back out">
          ✕
        </button>
      </header>

      <div className="room2-posts">
        {posts.map((p) => {
          const s = statsFor(p.handle);
          return (
            <div key={p.handle} className="room2-post">
              <Avatar className="reply-avatar" name={p.name} src={p.avatar} />
              <div className="room2-post-body">
                <div className="post-meta">
                  <span className="post-name">{p.name}</span>
                  <span className="post-handle">{p.handle}</span>
                </div>
                <p className="room2-post-text">{p.text}</p>
                <div className="room2-actions">
                  <span className="act act-reply">
                    <span className="act-icon">
                      <ReplyIcon />
                    </span>
                    {fmt(s.replies)}
                  </span>
                  <span className="act act-repost">
                    <span className="act-icon">
                      <RepostIcon />
                    </span>
                    {fmt(s.reposts)}
                  </span>
                  <span className="act act-like">
                    <span className="act-icon">
                      <LikeIcon />
                    </span>
                    {fmt(s.likes)}
                  </span>
                  <span className="act act-views">
                    <span className="act-icon">
                      <ViewsIcon />
                    </span>
                    {fmt(s.views)}
                  </span>
                  <span className="act act-share">
                    <span className="act-icon">
                      <ShareIcon />
                    </span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="room2-foot">
        <span className="room2-note">Essio sorted the doors by tone. This is exactly what they said.</span>
        <button className="room2-back" onClick={onBack}>
          ← Step back out
        </button>
      </footer>
    </aside>
  );
}
