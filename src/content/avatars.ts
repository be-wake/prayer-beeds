export const AVATARS = [
  { id: 'lotus', name: 'Sacred lotus' },
  { id: 'feather', name: 'Peacock feather' },
  { id: 'mandala', name: 'Mandala' },
  { id: 'diya', name: 'Diya' },
  { id: 'bow', name: 'Ram’s bow' },
  { id: 'marigold', name: 'Marigold' },
] as const;
export type AvatarId = (typeof AVATARS)[number]['id'];
