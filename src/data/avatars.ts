import type { AccentPaletteId } from '../types/game';

export interface AvatarDefinition {
  id: string;
  label: string;
  bg: string;
  fg: string;
  accent: string;
  motif: 'headphones' | 'camera' | 'compass' | 'sparkles' | 'tea' | 'vinyl' | 'glasses' | 'passport';
}

export const AVATARS: AvatarDefinition[] = [
  { id: 'compass', label: 'Exploratrice', bg: '#E6F4F1', fg: '#0F766E', accent: '#C23B5A', motif: 'compass' },
  { id: 'camera', label: 'Photographe', bg: '#FCECF0', fg: '#B83354', accent: '#0F766E', motif: 'camera' },
  { id: 'headphones', label: 'Mélomane', bg: '#EBF0F7', fg: '#2C4A7A', accent: '#D97706', motif: 'headphones' },
  { id: 'tea', label: 'London Café', bg: '#EEF4EC', fg: '#3F6A4A', accent: '#C23B5A', motif: 'tea' },
  { id: 'sparkles', label: 'Spark', bg: '#FDF3E3', fg: '#B45309', accent: '#0F766E', motif: 'sparkles' },
  { id: 'vinyl', label: 'Camden Indie', bg: '#F2ECF6', fg: '#5B3D78', accent: '#C23B5A', motif: 'vinyl' },
  { id: 'glasses', label: 'Curieuse', bg: '#E8F2F6', fg: '#1D5B72', accent: '#D97706', motif: 'glasses' },
  { id: 'passport', label: 'Globe-trotteuse', bg: '#F5EFE6', fg: '#6B4E2E', accent: '#0F766E', motif: 'passport' },
];

export const ACCENT_PALETTES: Array<{
  id: AccentPaletteId;
  label: string;
  primary: string;
  primaryDark: string;
  soft: string;
}> = [
  { id: 'teal', label: 'Tamise', primary: '#0F766E', primaryDark: '#115E59', soft: '#E6F4F1' },
  { id: 'rose', label: 'Soho Rose', primary: '#C23B5A', primaryDark: '#9D2844', soft: '#FCECF0' },
  { id: 'oxford', label: 'Oxford Blue', primary: '#2C4A7A', primaryDark: '#1E3559', soft: '#EBF0F7' },
  { id: 'sage', label: 'Hyde Sage', primary: '#3F6A4A', primaryDark: '#2F5238', soft: '#EEF4EC' },
];

export function getAvatarById(avatarId: string): AvatarDefinition {
  return AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0];
}
