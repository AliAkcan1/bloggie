const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { formatUser, clearExpiredMute } = require('../utils/userUtils');
const { toLowercaseText } = require('../utils/textUtils');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Kullanıcı adı, e-posta ve şifre zorunludur',
      });
    }

    const normalizedUsername = toLowercaseText(username);

    const existingUser = await User.findOne({
      $or: [{ email }, { username: normalizedUsername }],
    });

    if (existingUser) {
      const field = existingUser.email === email ? 'E-posta' : 'Kullanıcı adı';
      return res.status(400).json({
        success: false,
        message: `${field} zaten kullanılıyor`,
      });
    }

    const user = await User.create({
      username: normalizedUsername,
      email,
      password,
    });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      data: {
        user: formatUser(user),
        token,
      },
    });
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

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'E-posta ve şifre zorunludur',
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Geçersiz e-posta veya şifre',
      });
    }

    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        code: 'USER_BANNED',
        message: 'Hesabınız yasaklandı',
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      data: {
        user: formatUser(user),
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const getMe = async (req, res) => {
  await clearExpiredMute(req.user);
  res.json({
    success: true,
    data: {
      user: formatUser(req.user),
    },
  });
};

module.exports = { register, login, getMe };
