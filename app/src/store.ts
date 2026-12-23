import { create } from 'zustand';
import type { RoomId } from './types';

export type Feature = 'camp' | 'vibe';
export type EssioView = 'closed' | 'hub' | 'scan' | 'crossing' | 'rooms' | 'room' | 'vibe' | 'nothing';

interface EssioState {
  view: EssioView;
  postId: string | null;
  feature: Feature;
  room: RoomId | null;
  opened: RoomId[];
  /** Which way the last camp change moved: 1 next, -1 previous, 0 walked in from the ring. */
  roomDir: -1 | 0 | 1;
  /** Searches already finished, as `postId:feature`. These open straight to the result (until reload). */
  searched: string[];
  /** The user has turned the camps at least once, so the swipe hint is done. */
  turned: boolean;
  open: (postId: string) => void;
  /** Tap a feature in the hub. `result` is the view its search leads to. */
  enter: (feature: Feature, result: EssioView) => void;
  markSearched: () => void;
  setView: (view: EssioView) => void;
  markTurned: () => void;
  openRoom: (room: RoomId, dir?: -1 | 0 | 1) => void;
  back: () => void;
  close: () => void;
}

export const useEssio = create<EssioState>((set, get) => ({
  view: 'closed',
  postId: null,
  feature: 'camp',
  room: null,
  opened: [],
  roomDir: 0,
  searched: [],
  turned: false,
  open: (postId) => set({ postId, view: 'hub', room: null, opened: [] }),
  enter: (feature, result) => {
    const { postId, searched } = get();
    set({ feature, view: searched.includes(`${postId}:${feature}`) ? result : 'scan' });
  },
  markSearched: () => {
    const { postId, feature, searched } = get();
    set({ searched: [...searched, `${postId}:${feature}`] });
  },
  setView: (view) => set({ view }),
  markTurned: () => set({ turned: true }),
  openRoom: (room, dir = 0) => {
    const { opened } = get();
    set({ room, roomDir: dir, view: 'room', opened: opened.includes(room) ? opened : [...opened, room] });
  },
  back: () => {
    const { view } = get();
    set({ view: view === 'room' ? 'rooms' : view === 'hub' ? 'closed' : 'hub' });
  },
  close: () => set({ view: 'closed' }),
}));
