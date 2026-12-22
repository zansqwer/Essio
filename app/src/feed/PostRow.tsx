import { Avatar } from './Avatar';
import { LikeIcon } from './icons';
import { formatCount } from './format';

interface PostRowProps {
  name: string;
  handle: string;
  avatar: string;
  text: string;
  time?: string;
  color?: string;
  likes?: number;
}

/** A post as shown inside the Essio space and in reply threads. */
export function PostRow({ name, handle, avatar, text, time, color, likes }: PostRowProps) {
  return (
    <div className="row">
      <Avatar className="avatar" name={name} src={avatar} color={color} />
      <div className="row-body">
        <div className="row-name">{name}</div>
        <div className="row-handle">{handle}{time && ` · ${time}`}</div>
        <p className="row-text">{text}</p>
        {likes !== undefined && <div className="row-likes"><LikeIcon /> {formatCount(likes)}</div>}
      </div>
    </div>
  );
}
