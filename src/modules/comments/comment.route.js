const express = require('express');
const router = express.Router();
const { addComment, addReply, deleteComment } = require('./comment.controller');
const { isAuth } = require("../../common/middleware/isAuth");

router.post('/posts/:postId', isAuth, addComment);
router.post('/posts/:postId/comments/:commentId/replies', isAuth, addReply);
router.delete('/:commentId', isAuth, deleteComment);

module.exports = router;