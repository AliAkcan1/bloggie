const mongoose = require('mongoose');
const { toLowercaseText } = require('../utils/textUtils');

const CATEGORIES = ['Teknoloji', 'Yaşam', 'Seyahat', 'Eğitim', 'Diğer'];

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Başlık zorunludur'],
      trim: true,
      maxlength: [200, 'Başlık en fazla 200 karakter olabilir'],
    },
    content: {
      type: String,
      required: [true, 'İçerik zorunludur'],
    },
    category: {
      type: String,
      required: [true, 'Kategori zorunludur'],
      enum: {
        values: CATEGORIES,
        message: 'Geçersiz kategori',
      },
    },
    imageUrl: {
      type: String,
      default: '',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

postSchema.pre('save', function (next) {
  if (this.isModified('title') && this.title) {
    this.title = toLowercaseText(this.title);
  }
  if (this.isModified('content') && this.content) {
    this.content = toLowercaseText(this.content);
  }
  next();
});

postSchema.index({ title: 'text', content: 'text' });

module.exports = mongoose.model('Post', postSchema);
module.exports.CATEGORIES = CATEGORIES;
