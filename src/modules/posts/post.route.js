const express = require("express");
const {
  createPost,
  getFeed,
  getMyPosts,
  getPost,
  deletePost,
} = require("./post.controller");
const { postUpload } = require("../../common/utils/multer.uploads");
const { isAuth } = require("../../common/middleware/isAuth");
const router = express.Router();

router.post("/", isAuth, postUpload.array("media", 4), createPost);

router.get("/feed", getFeed);

router.get("/my-posts", isAuth, getMyPosts);

router.get("/:id", getPost);

router.delete("/:id", isAuth, deletePost);

module.exports = router;
