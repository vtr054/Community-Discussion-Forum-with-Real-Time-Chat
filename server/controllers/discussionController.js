const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');
const Message = require('../models/Message');

// @desc    Create a new discussion
// @route   POST /api/discussions
// @access  Private
const createDiscussion = async (req, res) => {
  try {
    const { title, description, category, tags } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }

    const discussion = await Discussion.create({
      title,
      description,
      creator: req.user.id,
      category: category || 'General',
      tags: tags ? tags.split(',').map((tag) => tag.trim()) : [],
    });

    res.status(201).json({
      success: true,
      data: discussion,
    });
  } catch (error) {
    console.error('Create discussion error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all discussions
// @route   GET /api/discussions
// @access  Public
const getDiscussions = async (req, res) => {
  try {
    const discussions = await Discussion.find()
      .populate('creator', 'username avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: discussions,
    });
  } catch (error) {
    console.error('Get discussions error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get discussion by ID
// @route   GET /api/discussions/:id
// @access  Public
const getDiscussionById = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id)
      .populate('creator', 'username avatar');

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }

    res.status(200).json({
      success: true,
      data: discussion,
    });
  } catch (error) {
    console.error('Get discussion by ID error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete a discussion
// @route   DELETE /api/discussions/:id
// @access  Private
const deleteDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }

    // Make sure user is discussion creator
    if (discussion.creator.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'User not authorized to delete this discussion' });
    }

    // Delete associated comments and chat messages
    await Comment.deleteMany({ discussion: req.params.id });
    await Message.deleteMany({ discussion: req.params.id });
    await discussion.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Discussion and related resources deleted successfully',
    });
  } catch (error) {
    console.error('Delete discussion error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  createDiscussion,
  getDiscussions,
  getDiscussionById,
  deleteDiscussion,
};
