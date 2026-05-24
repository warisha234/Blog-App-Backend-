const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const Like = require('../models/Like');

exports.getStats = async (req, res) => {
  try {
    const [users, blogs, comments, likes] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
      Comment.countDocuments(),
      Like.countDocuments(),
    ]);
    const recentBlogs = await Blog.find().sort('-createdAt').limit(5).populate('author', 'name');
    const recentUsers = await User.find().sort('-createdAt').limit(5).select('-password');
    res.json({ users, blogs, comments, likes, recentBlogs, recentUsers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshToken').sort('-createdAt');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.role = user.role === 'admin' ? 'user' : 'admin';
    await user.save();
    res.json({ message: `Role updated to ${user.role}`, role: user.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
