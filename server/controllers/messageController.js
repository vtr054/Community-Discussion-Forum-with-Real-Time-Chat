const Message = require('../models/Message');
const Discussion = require('../models/Discussion');

// @desc    Get chat message history for a discussion
// @route   GET /api/messages/:discussionId
// @access  Private (or public depending on forum visibility, we will make it JWT protected)
const getMessagesByDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;

    // Verify discussion exists
    const discussion = await Discussion.findById(discussionId);
    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }

    const messages = await Message.find({ discussion: discussionId })
      .populate('sender', 'username avatar')
      .sort({ createdAt: 1 }); // Oldest first to display bottom-up

    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error('Get messages error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getMessagesByDiscussion,
};
