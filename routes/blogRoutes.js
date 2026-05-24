const router = require('express').Router();
const {
  getAllBlogs, getBlog, createBlog, updateBlog, deleteBlog,
  getCategories, getMyBlogs
} = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');
const { uploadBlogImage } = require('../middleware/uploadMiddleware');

router.get('/', getAllBlogs);
router.get('/categories', getCategories);
router.get('/my-blogs', protect, getMyBlogs);
router.get('/:id', getBlog);
router.post('/', protect, uploadBlogImage.single('image'), createBlog);
router.put('/:id', protect, uploadBlogImage.single('image'), updateBlog);
router.delete('/:id', protect, deleteBlog);

module.exports = router;
