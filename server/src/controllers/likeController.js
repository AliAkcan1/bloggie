const Like = require('../models/Like');
const Post = require('../models/Post');

const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Yazı bulunamadı',
      });
    }

    const existing = await Like.findOne({
      post: req.params.id,
      user: req.user._id,
    });

    if (existing) {
      await existing.deleteOne();
      const likeCount = await Like.countDocuments({ post: req.params.id });
      return res.json({
        success: true,
        data: { isLiked: false, likeCount },
      });
    }

    await Like.create({ post: req.params.id, user: req.user._id });
    const likeCount = await Like.countDocuments({ post: req.params.id });

    res.json({
      success: true,
      data: { isLiked: true, likeCount },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

module.exports = { toggleLike };
