import { create } from 'zustand';
import type { RoomId } from './types';

export type EssioView =
  | 'closed'
  | 'panel'
  | 'vibe'
  | 'vibeResult'
  | 'scouting'
  | 'crossing'
  | 'rooms';

interface EssioState {
  activePostId: string | null;
  view: EssioView;
  openRoom: RoomId | null;
  togglePanel: (postId: string) => void;
  setView: (view: EssioView) => void;
  setOpenRoom: (room: RoomId | null) => void;
  close: () => void;
}

export const useEssio = create<EssioState>((set, get) => ({
  activePostId: null,
  view: 'closed',
  openRoom: null,
  togglePanel: (postId) => {
    const { activePostId, view } = get();
    if (activePostId === postId && view === 'panel') {
      set({ activePostId: null, view: 'closed' });
    } else {
      set({ activePostId: postId, view: 'panel', openRoom: null });
    }
  },
  setView: (view) => set({ view }),
  setOpenRoom: (room) => set({ openRoom: room }),
  close: () => set({ activePostId: null, view: 'closed', openRoom: null }),
}));
