const router = require('express').Router();
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

router.get('/:id', getProfile);
router.put('/profile', protect, uploadAvatar.single('avatar'), updateProfile);

module.exports = router;
