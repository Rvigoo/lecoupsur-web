export interface ClientAvatar {
  id: string;
  label: string;
  emoji: string;
  gradient: string;
}

export const CLIENT_AVATARS: ClientAvatar[] = [
  { id: 'crown', label: 'VIP Or', emoji: '👑', gradient: 'from-amber-400 to-orange-500' },
  { id: 'turf', label: 'Turfiste', emoji: '🏇', gradient: 'from-emerald-400 to-teal-500' },
  { id: 'foot', label: 'Buteur', emoji: '⚽', gradient: 'from-cyan-400 to-blue-500' },
  { id: 'trophy', label: 'Champion', emoji: '🏆', gradient: 'from-yellow-300 to-amber-500' },
  { id: 'diamond', label: 'Diamant', emoji: '💎', gradient: 'from-sky-400 to-indigo-500' },
  { id: 'lion', label: 'Stratège', emoji: '🦁', gradient: 'from-orange-400 to-rose-500' },
  { id: 'star', label: 'Étoile', emoji: '⭐', gradient: 'from-violet-400 to-fuchsia-500' },
  { id: 'rocket', label: 'Turbo IA', emoji: '🚀', gradient: 'from-teal-400 to-cyan-500' },
];

export function getAvatarById(id?: string | null): ClientAvatar {
  return CLIENT_AVATARS.find((a) => a.id === id) || CLIENT_AVATARS[0];
}
