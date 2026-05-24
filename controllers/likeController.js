const Like = require('../models/Like');

exports.toggleLike = async (req, res) => {
  try {
    const existing = await Like.findOne({ blog: req.params.blogId, user: req.user._id });
    if (existing) {
      await existing.deleteOne();
      const count = await Like.countDocuments({ blog: req.params.blogId });
      return res.json({ liked: false, count });
    }
    await Like.create({ blog: req.params.blogId, user: req.user._id });
    const count = await Like.countDocuments({ blog: req.params.blogId });
    res.json({ liked: true, count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getLikes = async (req, res) => {
  try {
    const count = await Like.countDocuments({ blog: req.params.blogId });
    const userLiked = req.user
      ? !!(await Like.findOne({ blog: req.params.blogId, user: req.user._id }))
      : false;
    res.json({ count, userLiked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
