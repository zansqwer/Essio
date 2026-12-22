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
  /** The user has turned the camps at least once, so the swipe hint is done. */
  turned: boolean;
  open: (postId: string) => void;
  enter: (feature: Feature) => void;
  setView: (view: EssioView) => void;
  markTurned: () => void;
  openRoom: (room: RoomId) => void;
  back: () => void;
  close: () => void;
}

export const useEssio = create<EssioState>((set, get) => ({
  view: 'closed',
  postId: null,
  feature: 'camp',
  room: null,
  opened: [],
  turned: false,
  open: (postId) => set({ postId, view: 'hub', room: null, opened: [] }),
  enter: (feature) => set({ feature, view: 'scan' }),
  setView: (view) => set({ view }),
  markTurned: () => set({ turned: true }),
  openRoom: (room) => {
    const { opened } = get();
    set({ room, view: 'room', opened: opened.includes(room) ? opened : [...opened, room] });
  },
  back: () => {
    const { view } = get();
    set({ view: view === 'room' ? 'rooms' : view === 'hub' ? 'closed' : 'hub' });
  },
  close: () => set({ view: 'closed' }),
}));
