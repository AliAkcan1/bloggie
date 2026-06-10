const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Post = require('../models/Post');

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Bu işlem için giriş yapmanız gerekiyor',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Geçersiz token, kullanıcı bulunamadı',
      });
    }

    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        code: 'USER_BANNED',
        message: 'Hesabınız yasaklandı',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Geçersiz veya süresi dolmuş token',
    });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Bu işlem için admin yetkisi gerekiyor',
    });
  }
  next();
};

const notAdmin = (req, res, next) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin hesapları bu işlemi yapamaz',
    });
  }
  next();
};

const isOwnerOrAdmin = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Yazı bulunamadı',
      });
    }

    const isOwner = post.author.toString() === req.user._id.toString();
    const isAdminUser = req.user.role === 'admin';

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({
        success: false,
        message: 'Bu yazıyı düzenleme yetkiniz yok',
      });
    }

    req.post = post;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Sunucu hatası',
    });
  }
};

module.exports = { protect, isAdmin, notAdmin, isOwnerOrAdmin };
