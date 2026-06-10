const express = require('express');
const {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  getCategories,
} = require('../controllers/postController');
const { getComments, createComment } = require('../controllers/commentController');
const { toggleLike } = require('../controllers/likeController');
const { protect, isAdmin, notAdmin, isOwnerOrAdmin } = require('../middleware/auth');
const { rejectMuted } = require('../middleware/moderation');

const router = express.Router();

router.use(protect);

router.get('/categories', getCategories);
router.get('/', getPosts);
router.post('/', isAdmin, createPost);
router.get('/:id/comments', getComments);
router.post('/:id/comments', rejectMuted, createComment);
router.post('/:id/like', notAdmin, rejectMuted, toggleLike);
router.get('/:id', getPost);
router.put('/:id', isOwnerOrAdmin, updatePost);
router.delete('/:id', isOwnerOrAdmin, deletePost);

module.exports = router;
