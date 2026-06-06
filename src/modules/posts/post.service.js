const Post = require("./post.model");
const BadRequestError = require("../../common/error/bad-request");
const NotFoundError = require("../../common/error/not-found");
const UnauthorizedError = require("../../common/error/unauthorize");

const formatMediaFiles = (files) => {
  return files.map((file) => {
    const mediaType = file.mimetype.startsWith("image/") ? "image" : "video";

    return {
      url: `/uploads/posts/${file.filename}`,
      publicId: file.filename,
      type: mediaType,
    };
  });
};

const formatTags = (tags) => {
  if (!tags) {
    return [];
  }

  if (Array.isArray(tags)) {
    return tags;
  }

  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const createPost = async (userId, body, files) => {
  const { content, location } = body;

  if ((!content || content.trim() === "") && (!files || files.length === 0)) {
    throw new BadRequestError("Post must have content or at least one media file");
  }

  const media = files && files.length > 0 ? formatMediaFiles(files) : [];

  const post = await Post.create({
    author: userId,
    content: content || "",
    location: location || "",
    tags: formatTags(body.tags),
    media,
  });

  return post;
};

const getFeed = async ({page= 1, limit= 10}) => {
  page = Number(page);
  limit= Number(limit);

  const skip = (page - 1) * limit;

  const posts = await Post.find()
    .populate("author", "name username avatar")
    .sort("-createdAt")
    .skip(skip)
    .limit(limit);

    const totalPosts = await Post.countDocuments();

  return {
    count: posts.length,
    totalPosts,
    currentPage: page,
    totalPages: Math.ceil(totalPosts / limit),
    posts,
  };
};

const getMyPosts = async (userId) => {
  const post = await Post.find({ author: userId})
  .populate("author", "name username avatar")
  .sort("-createdAt");

  if (!post) {
    throw new NotFoundError("Post not found");
  }
  return post;
}

const getPost = async (postId) => {
  const post = await Post.findById(postId).populate(
    "author",
    "name username avatar"
  );

  if (!post) {
    throw new NotFoundError("Post not found");
  }

  return post;
};

const deletePost = async (postId, userId) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new NotFoundError("Post not found");
  }

  if(post.author.toString() !== userId) {
    throw new UnauthorizedError("You are not authorized to delete this post");
  }

  await post.deleteOne();

  return { message: "Post deleted successfully" };
}

module.exports = {
  createPost,
  getFeed,
  getPost,
  getMyPosts,
  deletePost,
};