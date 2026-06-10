const express = require('express');
const { upload, uploadImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, upload.single('image'), uploadImage);

module.exports = router;
