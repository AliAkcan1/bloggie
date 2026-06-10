const Post = require('../models/Post');
const { CATEGORIES } = require('../models/Post');
const { enrichPostsWithLikes, enrichPostWithLikes } = require('../utils/postUtils');
const { toLowercaseText } = require('../utils/textUtils');

const authorFields = 'username displayName profilePhoto';

const getPosts = async (req, res) => {
  try {
    const { search, category, author } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (author) {
      filter.author = author;
    }

    const posts = await Post.find(filter)
      .populate('author', authorFields)
      .sort({ createdAt: -1 });

    const enriched = await enrichPostsWithLikes(posts, req.user._id);

    res.json({ success: true, data: { posts: enriched } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      'author',
      authorFields
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Yazı bulunamadı',
      });
    }

    const enriched = await enrichPostWithLikes(post, req.user._id);

    res.json({ success: true, data: { post: enriched } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const createPost = async (req, res) => {
  try {
    const { title, content, category, imageUrl } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({
        success: false,
        message: 'Başlık, içerik ve kategori zorunludur',
      });
    }

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Geçersiz kategori',
      });
    }

    const post = await Post.create({
      title: toLowercaseText(title),
      content: toLowercaseText(content),
      category,
      imageUrl: imageUrl || '',
      author: req.user._id,
    });

    await post.populate('author', authorFields);
    const enriched = await enrichPostWithLikes(post, req.user._id);

    res.status(201).json({ success: true, data: { post: enriched } });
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

const updatePost = async (req, res) => {
  try {
    const { title, content, category, imageUrl } = req.body;
    const post = req.post;

    if (title) post.title = toLowercaseText(title);
    if (content) post.content = toLowercaseText(content);
    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: 'Geçersiz kategori',
        });
      }
      post.category = category;
    }
    if (imageUrl !== undefined) post.imageUrl = imageUrl;

    await post.save();
    await post.populate('author', authorFields);
    const enriched = await enrichPostWithLikes(post, req.user._id);

    res.json({ success: true, data: { post: enriched } });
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

const deletePost = async (req, res) => {
  try {
    await req.post.deleteOne();
    res.json({ success: true, message: 'Yazı silindi' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası' });
  }
};

const getCategories = (req, res) => {
  res.json({ success: true, data: { categories: CATEGORIES } });
};

module.exports = {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  getCategories,
};
