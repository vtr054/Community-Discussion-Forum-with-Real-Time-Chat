const express = require('express');
const router = express.Router();
const { getMessagesByDiscussion } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:discussionId', protect, getMessagesByDiscussion);

module.exports = router;
