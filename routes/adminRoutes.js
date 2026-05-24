const router = require('express').Router();
const { getStats, getAllUsers, deleteUser, toggleUserRole } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect, admin);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/role', toggleUserRole);

module.exports = router;
