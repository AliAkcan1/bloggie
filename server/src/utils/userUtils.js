const GENDERS = ['Erkek', 'Kadın', 'Diğer', 'Belirtmek_Istemiyorum'];

const MUTE_DURATIONS = {
  '1h': 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
};

const isMuted = (user) => {
  if (!user?.mutedUntil) return false;
  return new Date(user.mutedUntil) > new Date();
};

const clearExpiredMute = async (user) => {
  if (!user?.mutedUntil) return user;
  if (new Date(user.mutedUntil) <= new Date()) {
    user.mutedUntil = null;
    await user.save();
  }
  return user;
};

const formatUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  displayName: user.displayName || user.username,
  profilePhoto: user.profilePhoto || '',
  bio: user.bio || '',
  age: user.age ?? null,
  gender: user.gender || null,
  isBanned: !!user.isBanned,
  mutedUntil: user.mutedUntil || null,
  isMuted: isMuted(user),
});

const formatAdminUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  displayName: user.displayName || user.username,
  profilePhoto: user.profilePhoto || '',
  isBanned: !!user.isBanned,
  mutedUntil: user.mutedUntil || null,
  isMuted: isMuted(user),
  createdAt: user.createdAt,
});

const getMuteExpiry = (duration) => {
  const ms = MUTE_DURATIONS[duration];
  if (!ms) return null;
  return new Date(Date.now() + ms);
};

module.exports = {
  GENDERS,
  MUTE_DURATIONS,
  isMuted,
  clearExpiredMute,
  formatUser,
  formatAdminUser,
  getMuteExpiry,
};
