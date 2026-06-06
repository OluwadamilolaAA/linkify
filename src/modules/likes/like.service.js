const Post = require("../posts/post.model");
const Like = require("./like.model");
const NotFoundError = require("../../common/error/not-found");

const likePost = async (userId, postId) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new NotFoundError("Post not found");
  }

  const alreadyLiked = await Like.findOne({ user: userId, post: postId });

  if (alreadyLiked) {
    await alreadyLiked.deleteOne();

    post.likesCount = Math.max(0, post.likesCount - 1);
    await post.save();

    return {
      message: "Post unliked",
      liked: false,
      likesCount: post.likesCount,
    };
  };

  await Like.create({ user: userId, post: postId });

  post.likesCount += 1;
  await post.save();

    return {
        message: "Post liked",
        liked: true,
        likesCount: post.likesCount,
    }
};

module.exports = {
  likePost,
};
