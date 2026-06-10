const Comment = require('../models/Comment');
const { toLowercaseText } = require('../utils/textUtils');
const CommentVote = require('../models/CommentVote');
const Post = require('../models/Post');

const authorFields = 'username displayName profilePhoto role';

const enrichComments = async (comments, userId) => {
  if (comments.length === 0) return [];

  const commentIds = comments.map((c) => c._id);

  const scoreAgg = await CommentVote.aggregate([
    { $match: { comment: { $in: commentIds } } },
    { $group: { _id: '$comment', score: { $sum: '$vote' } } },
  ]);

  const scoreMap = Object.fromEntries(
    scoreAgg.map((s) => [s._id.toString(), s.score])
  );

  let userVoteMap = {};
  if (userId) {
    const userVotes = await CommentVote.find({
      comment: { $in: commentIds },
      user: userId,
    });
    userVoteMap = Object.fromEntries(
      userVotes.map((v) => [v.comment.toString(), v.vote])
    );
  }

  return comments
    .map((comment) => {
      const obj = comment.toObject ? comment.toObject() : { ...comment };
      obj.score = scoreMap[comment._id.toString()] || 0;
      obj.userVote = userVoteMap[comment._id.toString()] || 0;
      return obj;
    })
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return b.isPinned ? 1 : -1;
      if (a.score !== b.score) return b.score - a.score;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
};

const getComments = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Yazı bulunamadı',
      });
    }

    const comments = await Comment.find({ post: req.params.id }).populate(
      'author',
      authorFields
    );

    const enriched = await enrichComments(comments, req.user._id);

    res.json({ success: true, data: { comments: enriched } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const createComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Yorum metni zorunludur',
      });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Yazı bulunamadı',
      });
    }

    const comment = await Comment.create({
      post: req.params.id,
      author: req.user._id,
      text: toLowercaseText(text),
    });

    await comment.populate('author', authorFields);

    const [enriched] = await enrichComments([comment], req.user._id);

    res.status(201).json({ success: true, data: { comment: enriched } });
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

const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Yorum bulunamadı',
      });
    }

    const isOwner = comment.author.toString() === req.user._id.toString();
    const isAdminUser = req.user.role === 'admin';

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({
        success: false,
        message: 'Bu yorumu silme yetkiniz yok',
      });
    }

    await CommentVote.deleteMany({ comment: comment._id });
    await comment.deleteOne();
    res.json({ success: true, message: 'Yorum silindi' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const togglePin = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Yalnızca admin yorum sabitleyebilir',
      });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Yorum bulunamadı',
      });
    }

    comment.isPinned = !comment.isPinned;
    await comment.save();
    await comment.populate('author', authorFields);

    const [enriched] = await enrichComments([comment], req.user._id);

    res.json({ success: true, data: { comment: enriched } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const voteComment = async (req, res) => {
  try {
    const { direction } = req.body;

    if (!['up', 'down'].includes(direction)) {
      return res.status(400).json({
        success: false,
        message: 'Geçersiz oy yönü',
      });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Yorum bulunamadı',
      });
    }

    const targetVote = direction === 'up' ? 1 : -1;
    const existing = await CommentVote.findOne({
      comment: comment._id,
      user: req.user._id,
    });

    if (!existing) {
      await CommentVote.create({
        comment: comment._id,
        user: req.user._id,
        vote: targetVote,
      });
    } else if (existing.vote === targetVote) {
      await existing.deleteOne();
    } else {
      existing.vote = targetVote;
      await existing.save();
    }

    const scoreAgg = await CommentVote.aggregate([
      { $match: { comment: comment._id } },
      { $group: { _id: null, score: { $sum: '$vote' } } },
    ]);

    const userVoteDoc = await CommentVote.findOne({
      comment: comment._id,
      user: req.user._id,
    });

    res.json({
      success: true,
      data: {
        score: scoreAgg[0]?.score || 0,
        userVote: userVoteDoc?.vote || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

module.exports = {
  getComments,
  createComment,
  deleteComment,
  togglePin,
  voteComment,
};
