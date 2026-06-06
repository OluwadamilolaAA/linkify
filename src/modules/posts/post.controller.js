const postService = require("./post.service");
const asyncWrapper = require("../../common/middleware/async");
const UnauthorizedError = require("../../common/error/unauthorize");

const createPost = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const post = await postService.createPost(
    req.user.userId,
    req.body,
    req.files
  );

  res.status(201).json({
    message: "Post created successfully",
    post,
  });
});

const getFeed = asyncWrapper(async (req, res) => {
  const result = await postService.getFeed(req.query);

  res.status(200).json(result)
});

const getMyPosts = asyncWrapper(async (req, res) => {
    if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }
  const posts = await postService.getMyPosts(req.user.userId);

  res.status(200).json({
    posts,
  });
});

const getPost = asyncWrapper(async (req, res) => {
  const post = await postService.getPost(req.params.id);

  res.status(200).json({
    post,
  });
});

const deletePost = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const result = await postService.deletePost(req.params.id, req.user.userId);

  res.status(200).json(result);
});

module.exports = {
  createPost,
  getFeed,
  getMyPosts,
  getPost,
  deletePost,
};