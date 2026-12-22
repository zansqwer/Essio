import { ShadesIcon, ScrollIcon, GearIcon } from '../icons3d';
import type { VibeCategory } from '../types';

export const VIBE_SEGMENTS = [
  { key: 'shade', label: 'throwing shade', Icon: ShadesIcon, color: '#ffa12e' },
  { key: 'serious', label: 'serious discussion', Icon: ScrollIcon, color: '#2ee6d6' },
  { key: 'bots', label: 'suspected bots', Icon: GearIcon, color: '#8b98a5' },
] as const;

export function vibeMeta(key: VibeCategory) {
  return VIBE_SEGMENTS.find((s) => s.key === key)!;
}
