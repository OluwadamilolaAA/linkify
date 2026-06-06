const express = require('express');
const { likePost } = require('./like.controller');
const { isAuth } = require("../../common/middleware/isAuth")
const router = express.Router();

router.post('/:postId', isAuth, likePost);

module.exports = router;