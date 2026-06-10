const express = require('express');
const {
  deleteComment,
  togglePin,
  voteComment,
} = require('../controllers/commentController');
const { protect, isAdmin } = require('../middleware/auth');
const { rejectMuted } = require('../middleware/moderation');

const router = express.Router();

router.post('/:id/vote', protect, rejectMuted, voteComment);
router.patch('/:id/pin', protect, isAdmin, togglePin);
router.delete('/:id', protect, deleteComment);

module.exports = router;
