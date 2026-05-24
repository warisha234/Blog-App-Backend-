const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { name, bio } = req.body;
    if (name) user.name = name;
    if (bio) user.bio = bio;

    if (req.file) {
      if (user.avatarPublicId) await cloudinary.uploader.destroy(user.avatarPublicId);
      user.avatar = req.file.path;
      user.avatarPublicId = req.file.filename;
    }

    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, avatar: user.avatar, bio: user.bio, role: user.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
