export const isInteractionBlocked = (user) => {
  if (!user || user.role === 'admin') return false;
  if (!user.isMuted || !user.mutedUntil) return false;
  return new Date(user.mutedUntil) > new Date();
};

export const formatMuteDate = (mutedUntil) => {
  if (!mutedUntil) return '';
  return new Date(mutedUntil).toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatMuteMessage = (mutedUntil) => {
  const date = formatMuteDate(mutedUntil);
  return `susturuldunuz. yorum ve beğeni ${date}'a kadar kapalı.`;
};
