const express = require('express');
const router = express.Router();
const { createComment, getCommentsByDiscussion } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/:discussionId')
  .get(getCommentsByDiscussion)
  .post(protect, createComment);

module.exports = router;
