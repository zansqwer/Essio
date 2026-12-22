import type { RoomId } from '../../types';

export interface RoomDef {
  id: RoomId;
  label: string;
  short: string;
  color: string;
}

export const ROOMS: RoomDef[] = [
  { id: 'meltingDown', label: 'The ones melting down', short: 'Melting down', color: '#ff5a2e' },
  { id: 'arguing', label: 'The ones making arguments', short: 'Making arguments', color: '#2ee6d6' },
  { id: 'funny', label: 'The ones being funny', short: 'Being funny', color: '#ffc933' },
  { id: 'attacking', label: 'The ones doing personal attacks', short: 'Personal attacks', color: '#ff2e6e' },
];
