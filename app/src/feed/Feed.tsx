import data from '../data/posts.json';
import type { Post } from '../types';
import { PostCard } from './PostCard';

const posts = data.posts as Post[];

export function Feed() {
  return (
    <div className="feed">
      <header className="feed-header">
        <div className="feed-tabs">
          <button className="feed-tab active">
            For you
            <span className="feed-tab-underline" />
          </button>
          <button className="feed-tab">Following</button>
        </div>
      </header>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      <div className="feed-end">You're all caught up</div>
    </div>
  );
}
