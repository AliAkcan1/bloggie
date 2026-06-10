const mongoose = require('mongoose');
const { toLowercaseText } = require('../utils/textUtils');

const commentSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Yorum metni zorunludur'],
      trim: true,
      maxlength: [500, 'Yorum en fazla 500 karakter olabilir'],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

commentSchema.pre('save', function (next) {
  if (this.isModified('text') && this.text) {
    this.text = toLowercaseText(this.text);
  }
  next();
});

commentSchema.index({ post: 1, isPinned: -1, createdAt: -1 });

module.exports = mongoose.model('Comment', commentSchema);
