import { Avatar } from './Avatar';
import { BellIcon, ChatIcon, ChevronIcon, GrokIcon, HomeIcon, PlusIcon, SearchIcon, XLogo } from './icons';

/** X's own chrome around the timeline. Scenery only: none of it is interactive in the demo. */
export function XHeader() {
  return (
    <header className="feed-head">
      <div className="brand">
        <Avatar className="me" name="You" src="https://api.dicebear.com/9.x/notionists/svg?seed=Bo&backgroundColor=d1d4f9" />
        <XLogo />
      </div>
      <nav className="tabs">
        <span className="tab on">For You <ChevronIcon /></span>
        <span className="tab">Following</span>
        <span className="tab">News Media</span>
        <span className="tab">Politics</span>
        <span className="tab"><PlusIcon /></span>
      </nav>
    </header>
  );
}

export function XTabBar() {
  return (
    <div aria-hidden="true">
      <span className="compose"><PlusIcon /></span>
      <div className="tabbar">
        <span className="on"><HomeIcon /></span>
        <span><SearchIcon /></span>
        <span><GrokIcon /></span>
        <span><BellIcon /><i>3</i></span>
        <span><ChatIcon /></span>
      </div>
    </div>
  );
}
