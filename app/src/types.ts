export interface EnemyPost {
  handle: string;
  name: string;
  text: string;
  avatar: string;
}

export type RoomId = 'meltingDown' | 'arguing' | 'funny' | 'attacking';

export type EnemyCamp = Record<RoomId, EnemyPost[]>;

export interface Vibe {
  shade: number;
  serious: number;
  bots: number;
}

export type VibeCategory = 'shade' | 'serious' | 'bots';

export interface Reply {
  handle: string;
  name: string;
  avatarColor: string;
  avatar: string;
  time: string;
  likes: number;
  text: string;
  category?: VibeCategory;
}

export interface Post {
  id: string;
  type: 'partisan' | 'lively' | 'mundane';
  author: { handle: string; name: string; avatarColor: string; avatar: string; verified: boolean };
  time: string;
  text: string;
  stats: { replies: number; reposts: number; likes: number; views: number };
  vibe: Vibe | null;
  replies: Reply[];
  enemyCamp: EnemyCamp | null;
  nothingHere?: string;
}
