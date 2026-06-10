const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { GENDERS } = require('../utils/userUtils');
const { toLowercaseText } = require('../utils/textUtils');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Kullanıcı adı zorunludur'],
      unique: true,
      trim: true,
      minlength: [3, 'Kullanıcı adı en az 3 karakter olmalıdır'],
    },
    email: {
      type: String,
      required: [true, 'E-posta zorunludur'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Geçerli bir e-posta adresi giriniz'],
    },
    password: {
      type: String,
      required: [true, 'Şifre zorunludur'],
      minlength: [6, 'Şifre en az 6 karakter olmalıdır'],
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'user',
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: [50, 'Görünen ad en fazla 50 karakter olabilir'],
    },
    profilePhoto: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      maxlength: [300, 'Biyografi en fazla 300 karakter olabilir'],
      default: '',
    },
    age: {
      type: Number,
      min: [13, 'Yaş en az 13 olmalıdır'],
      max: [120, 'Yaş en fazla 120 olabilir'],
    },
    gender: {
      type: String,
      enum: {
        values: GENDERS,
        message: 'Geçersiz cinsiyet seçimi',
      },
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    mutedUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (this.isModified('username') && this.username) {
    this.username = toLowercaseText(this.username);
  }
  if (this.isModified('displayName') && this.displayName) {
    this.displayName = toLowercaseText(this.displayName);
  }
  if (this.isModified('bio') && this.bio) {
    this.bio = toLowercaseText(this.bio);
  }

  if (!this.displayName) {
    this.displayName = this.username;
  }

  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
