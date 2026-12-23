export interface EnemyPost {
  handle: string;
  name: string;
  text: string;
  avatar: string;
}

export type RoomId = 'meltingDown' | 'arguing' | 'funny' | 'attacking';

export type EnemyCamp = Record<RoomId, EnemyPost[]>;

/** shade + serious + agree = 100, counted without the suspected bots; `bots` is their share of all replies. */
export interface Vibe {
  summary: string;
  shade: number;
  serious: number;
  agree: number;
  bots: number;
}

export type VibeCategory = 'shade' | 'serious' | 'agree';

export interface Reply {
  handle: string;
  name: string;
  avatarColor: string;
  avatar: string;
  time: string;
  likes: number;
  text: string;
  category?: VibeCategory | 'bots';
}

export interface Author {
  handle: string;
  name: string;
  avatarColor: string;
  avatar: string;
  verified: boolean;
}

/** The post being commented on in a quote repost. */
export interface Quote {
  author: Author;
  time: string;
  text: string;
}

export interface Post {
  id: string;
  type: 'partisan' | 'lively' | 'mundane';
  author: Author;
  time: string;
  text: string;
  quote?: Quote;
  stats: { replies: number; reposts: number; likes: number; views: number };
  vibe: Vibe | null;
  replies: Reply[];
  enemyCamp: EnemyCamp | null;
  nothingHere?: string;
}
