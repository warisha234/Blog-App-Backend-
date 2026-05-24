const Blog = require('../models/Blog');
const cloudinary = require('../config/cloudinary');

exports.getAllBlogs = async (req, res) => {

  try {

    const {
      page = 1,
      limit = 6,
      category,
      search,
      sort,
    } = req.query;

    const query = {
      published: true,
    };

    /* CATEGORY */
    if (category) {
      query.category = category;
    }

    /* SEARCH */
    if (search) {
      query.$text = {
        $search: search,
      };
    }

    /* 🔥 SORT LOGIC */
    let sortOption = {
      createdAt: -1,
    };

    if (sort === "recent") {

      sortOption = {
        createdAt: -1,
      };

    }

    /* BLOGS */
    const blogs =
      await Blog.find(query)

        .populate(
          'author',
          'name avatar'
        )

        .sort(sortOption)

        .skip(
          (page - 1) * limit
        )

        .limit(
          Number(limit)
        );

    /* TOTAL */
    const total =
      await Blog.countDocuments(
        query
      );

    res.json({

      blogs,

      total,

      pages: Math.ceil(
        total / limit
      ),

      currentPage:
        Number(page),

    });

  } catch (err) {

    res.status(500).json({
      message: err.message,
    });

  }

};

exports.getBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(
      req.params.id, { $inc: { views: 1 } }, { new: true }
    ).populate('author', 'name avatar bio');
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createBlog = async (req, res) => {
  try {
    const { title, content, excerpt, category, tags, readTime } = req.body;
    const image = req.file?.path || '';
    const imagePublicId = req.file?.filename || '';

    const blog = await Blog.create({
      title, content, excerpt, category,
      tags: tags ? JSON.parse(tags) : [],
      readTime: readTime || 5,
      image, imagePublicId,
      author: req.user._id,
    });
    await blog.populate('author', 'name avatar');
    res.status(201).json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    if (req.file) {
      if (blog.imagePublicId) await cloudinary.uploader.destroy(blog.imagePublicId);
      blog.image = req.file.path;
      blog.imagePublicId = req.file.filename;
    }

    const fields = ['title', 'content', 'excerpt', 'category', 'readTime', 'published'];
    fields.forEach(f => { if (req.body[f] !== undefined) blog[f] = req.body[f]; });
    if (req.body.tags) blog.tags = JSON.parse(req.body.tags);

    await blog.save();
    await blog.populate('author', 'name avatar');
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    if (blog.imagePublicId) await cloudinary.uploader.destroy(blog.imagePublicId);
    await blog.deleteOne();
    res.json({ message: 'Blog deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const cats = await Blog.aggregate([
      { $match: { published: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id }).sort('-createdAt');
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};