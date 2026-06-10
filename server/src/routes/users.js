const express = require('express');
const {
  getMe,
  updateMe,
  getUserById,
  listUsers,
  setBan,
  setMute,
} = require('../controllers/userController');
const { protect, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/me', getMe);
router.put('/me', updateMe);
router.get('/', isAdmin, listUsers);
router.patch('/:id/ban', isAdmin, setBan);
router.patch('/:id/mute', isAdmin, setMute);
router.get('/:id', getUserById);

module.exports = router;
