import data from './data/posts.json';
import type { Post } from './types';
import { useEssio } from './store';
import { Feed } from './feed/Feed';
import { EssioSpace } from './essio/EssioSpace';

const posts = data.posts as Post[];

export default function App() {
  const view = useEssio((s) => s.view);
  const postId = useEssio((s) => s.postId);

  return (
    <div className="device">
      <main className={`screen view-${view}`}>
        <EssioSpace post={posts.find((p) => p.id === postId) ?? posts[0]} />
        <Feed posts={posts} />
        <div className="island" />
        <div className="home-bar" />
      </main>
    </div>
  );
}
