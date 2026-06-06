const Comment = require("./comment.model");
const Post = require("../posts/post.model");
const BadRequestError = require("../../common/error/bad-request");
const NotFoundError = require("../../common/error/not-found");
const UnauthorizeError = require("../../common/error/unauthorize");

const addComment = async (userId, postId, text) => {
  if (!text || text.trim() === "") {
    throw new BadRequestError("Comment cannot be empty");
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new NotFoundError("Post not found");
  }

  const comment = await Comment.create({
    post: postId,
    user: userId,
    text,
    parentComment: null,
  });

  post.commentsCount += 1;
  await post.save();

  return comment;
};

const addReply = async (userId, postId, commentId, text) => {
  if (!text || text.trim() === "") {
    throw new BadRequestError("Reply cannot be empty");
  }

  const post = await Post.findById(postId);

  if (!post) {
    throw new NotFoundError("Post not found");
  }

  const parentComment = await Comment.findOne({
    _id: commentId,
    post: postId,
    parentComment: null,
  });

  if (!parentComment) {
    throw new NotFoundError("Parent comment not found");
  }

  const reply = await Comment.create({
    post: postId,
    user: userId,
    text,
    parentComment: commentId,
  });

  post.commentsCount += 1;
  await post.save();

  return reply;
};

const deleteComment = async (userId, commentId) => {
  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new NotFoundError("Comment not found");
  }

  if (comment.user.toString() !== userId) {
    throw new UnauthorizeError("You are not authorized to delete this comment");
  }

  let deleteCount = 1;

  if (comment.parentComment === null) {
    const replies = await Comment.deleteMany({ parentComment: commentId });
    deleteCount += replies.deletedCount;
  }

  await comment.deleteOne();

  await Post.findByIdAndUpdate(comment.post, {
    $inc: { commentsCount: -deleteCount },
  });
  return { msg: "Comment deleted successfully" };
};

module.exports = {
  addComment,
  addReply,
  deleteComment,
};
