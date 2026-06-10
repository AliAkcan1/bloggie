const { isMuted, clearExpiredMute } = require('../utils/userUtils');

const rejectBanned = async (req, res, next) => {
  if (req.user.isBanned) {
    return res.status(403).json({
      success: false,
      code: 'USER_BANNED',
      message: 'Hesabınız yasaklandı',
    });
  }
  next();
};

const rejectMuted = async (req, res, next) => {
  if (req.user.role === 'admin') return next();

  await clearExpiredMute(req.user);

  if (isMuted(req.user)) {
    return res.status(403).json({
      success: false,
      code: 'USER_MUTED',
      mutedUntil: req.user.mutedUntil,
      message: 'Susturuldunuz, bu işlemi yapamazsınız',
    });
  }
  next();
};

module.exports = { rejectBanned, rejectMuted };
