const Comment = require('../models/Comment');

exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ blog: req.params.blogId, parentComment: null })
      .populate('user', 'name avatar')
      .sort('-createdAt');

    const withReplies = await Promise.all(comments.map(async (c) => {
      const replies = await Comment.find({ parentComment: c._id })
        .populate('user', 'name avatar')
        .sort('createdAt');
      return { ...c.toObject(), replies };
    }));

    res.json(withReplies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text, parentComment } = req.body;
    const comment = await Comment.create({
      blog: req.params.blogId,
      user: req.user._id,
      text,
      parentComment: parentComment || null,
    });
    await comment.populate('user', 'name avatar');
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await Comment.deleteMany({ parentComment: comment._id });
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
