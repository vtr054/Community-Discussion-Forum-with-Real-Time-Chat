const Comment = require('../models/Comment');
const Discussion = require('../models/Discussion');

// @desc    Add a comment to a discussion
// @route   POST /api/comments/:discussionId
// @access  Private
const createComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { discussionId } = req.params;

    if (!content) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    // Verify discussion exists
    const discussion = await Discussion.findById(discussionId);
    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }

    // Create comment
    let comment = await Comment.create({
      content,
      creator: req.user.id,
      discussion: discussionId,
    });

    // Populate creator fields for response
    comment = await comment.populate('creator', 'username avatar');

    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    console.error('Create comment error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get comments for a discussion
// @route   GET /api/comments/:discussionId
// @access  Public
const getCommentsByDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;

    // Verify discussion exists
    const discussion = await Discussion.findById(discussionId);
    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }

    const comments = await Comment.find({ discussion: discussionId })
      .populate('creator', 'username avatar')
      .sort({ createdAt: 1 }); // Ascending order for readability

    res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (error) {
    console.error('Get comments error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  createComment,
  getCommentsByDiscussion,
};
