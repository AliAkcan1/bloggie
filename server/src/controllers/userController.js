const User = require('../models/User');
const {
  formatUser,
  formatAdminUser,
  GENDERS,
  clearExpiredMute,
  getMuteExpiry,
  MUTE_DURATIONS,
} = require('../utils/userUtils');
const { toLowercaseText } = require('../utils/textUtils');

const getMe = async (req, res) => {
  await clearExpiredMute(req.user);
  res.json({ success: true, data: { user: formatUser(req.user) } });
};

const updateMe = async (req, res) => {
  try {
    const { displayName, bio, age, gender, profilePhoto } = req.body;
    const user = req.user;

    if (displayName !== undefined) {
      user.displayName = displayName ? toLowercaseText(displayName) : displayName;
    }
    if (bio !== undefined) user.bio = bio ? toLowercaseText(bio) : bio;
    if (profilePhoto !== undefined) user.profilePhoto = profilePhoto;
    if (age !== undefined) user.age = age === '' || age === null ? undefined : age;
    if (gender !== undefined) {
      if (gender === '' || gender === null) {
        user.gender = undefined;
      } else if (!GENDERS.includes(gender)) {
        return res.status(400).json({
          success: false,
          message: 'Geçersiz cinsiyet seçimi',
        });
      } else {
        user.gender = gender;
      }
    }

    await user.save();

    res.json({ success: true, data: { user: formatUser(user) } });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors)
        .map((e) => e.message)
        .join(', ');
      return res.status(400).json({ success: false, message });
    }
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Kullanıcı bulunamadı',
      });
    }

    const formatted = formatUser(user);
    const { email, isBanned, mutedUntil, isMuted, ...publicProfile } = formatted;
    res.json({ success: true, data: { user: publicProfile } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const listUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      data: { users: users.map(formatAdminUser) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const assertCanModerate = (admin, target) => {
  if (target.role === 'admin') {
    return 'Admin hesapları moderasyon hedefi olamaz';
  }
  if (target._id.toString() === admin._id.toString()) {
    return 'Kendi hesabınızı moderasyon altına alamazsınız';
  }
  return null;
};

const setBan = async (req, res) => {
  try {
    const { banned } = req.body;

    if (typeof banned !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'banned alanı boolean olmalıdır',
      });
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: 'Kullanıcı bulunamadı',
      });
    }

    const moderationError = assertCanModerate(req.user, target);
    if (moderationError) {
      return res.status(403).json({ success: false, message: moderationError });
    }

    target.isBanned = banned;
    if (banned) {
      target.mutedUntil = null;
    }
    await target.save();

    res.json({
      success: true,
      data: { user: formatAdminUser(target) },
      message: banned ? 'Kullanıcı yasaklandı' : 'Yasak kaldırıldı',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const setMute = async (req, res) => {
  try {
    const { duration } = req.body;

    if (duration !== null && !MUTE_DURATIONS[duration]) {
      return res.status(400).json({
        success: false,
        message: 'Geçersiz süre. 1h, 1d, 7d veya null kullanın',
      });
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: 'Kullanıcı bulunamadı',
      });
    }

    const moderationError = assertCanModerate(req.user, target);
    if (moderationError) {
      return res.status(403).json({ success: false, message: moderationError });
    }

    if (duration === null) {
      target.mutedUntil = null;
    } else {
      target.mutedUntil = getMuteExpiry(duration);
    }
    await target.save();

    res.json({
      success: true,
      data: { user: formatAdminUser(target) },
      message:
        duration === null ? 'Susturma kaldırıldı' : 'Kullanıcı susturuldu',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

module.exports = {
  getMe,
  updateMe,
  getUserById,
  listUsers,
  setBan,
  setMute,
};
