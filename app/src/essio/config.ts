import type { RoomId, VibeCategory } from '../types';
import type { ModelId } from '../three/models';

// `grad` runs top to bottom: fades out of black, peaks in the middle, burns at the lower edge.
interface Look {
  model: ModelId;
  accent: string;
  grad: string;
}

const grad = (top: string, mid: string, low: string) =>
  `linear-gradient(180deg, #0b0c0e 0%, ${top} 34%, ${mid} 66%, ${low} 100%)`;

export const CAMP_LOOK: Look = {
  model: 'camp', accent: '#ff5a24', grad: grad('#5c2a2e', '#8c1420', '#ffa63c'),
};
export const VIBE_LOOK: Look = {
  model: 'scanner', accent: '#2fe08a', grad: grad('#1f4a43', '#0b6b55', '#8af06a'),
};
export const CLEAR_LOOK: Look = {
  model: 'clear', accent: '#ff8f8f', grad: grad('#2d3f55', '#2a5d86', '#9fdcff'),
};

export interface RoomDef extends Look {
  id: RoomId;
  title: string;
  sub: string;
}

export const ROOMS: RoomDef[] = [
  { id: 'meltingDown', title: 'Meltdown', sub: 'Rage, rants and ALL CAPS', model: 'bomb', accent: '#ff6a1f', grad: grad('#6b2f22', '#a3240f', '#ffb03a') },
  { id: 'arguing', title: 'Arguments', sub: 'Reasons, data and sources', model: 'scales', accent: '#35c8ff', grad: grad('#23405c', '#0d4f8f', '#5fe0ff') },
  { id: 'funny', title: 'Clowning', sub: 'Memes, jokes and trolling', model: 'clown', accent: '#ff4f5e', grad: grad('#5b4a1c', '#a86a00', '#ffe14d') },
  { id: 'attacking', title: 'Attacks', sub: 'Insults and name-calling', model: 'skull', accent: '#d64bff', grad: grad('#472356', '#74138a', '#ff6ad5') },
];

/** Shown one after another while scouting; the wall breaks after the last one. */
export const SCOUT_LINES = ['Searching for the loudest rants…', 'Searching for real arguments…', 'Searching for the best jokes…'];
export const SCOUT_LINE_MS = 700;

export interface VibeDef {
  key: VibeCategory;
  label: string;
  model: ModelId;
  color: string;
}

export const VIBES: VibeDef[] = [
  { key: 'shade', label: 'Sarcasm', model: 'glasses', color: '#ff8a2a' },
  { key: 'serious', label: 'Serious talk', model: 'bubbles', color: '#35d6a0' },
  { key: 'agree', label: 'Agreement', model: 'thumb', color: '#6f9bff' },
];
