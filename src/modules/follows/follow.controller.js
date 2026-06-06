const followService = require("./follow.service");
const asyncWrapper = require("../../common/middleware/async");
const UnauthorizeError = require("../../common/error/unauthorize");

const followUser = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const result = await followService.followUser(req.user.userId, req.params.id);
  return res.status(200).json(result);
});

const unfollowUser = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const result = await followService.unfollowUser(
    req.user.userId,
    req.params.id,
  );
  return res.status(200).json(result);
});

const acceptFollowRequest = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const result = await followService.acceptFollowRequest(
    req.user.userId,
    req.params.id,
  );
  return res.status(200).json(result);
});

const rejectFollowRequest = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const result = await followService.rejectFollowRequest(
    req.user.userId,
    req.params.id,
  );
  return res.status(200).json(result);
});

const cancelFollowRequest = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const result = await followService.cancelFollowRequest(
    req.user.userId,
    req.params.id,
  );
  return res.status(200).json(result);
});

const getFollowers = asyncWrapper(async (req, res) => {
  const followers = await followService.getFollowers(req.params.id);
  return res.status(200).json({
    count: followers.length,
    followers,
  });
});

const getFollowing = asyncWrapper(async (req, res) => {
  const following = await followService.getFollowing(req.params.id);
  return res.status(200).json({
    count: following.length,
    following,
  });
});

const getFollowRequest = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const requests = await followService.getFollowRequest(req.user.userId);

  res.status(200).json({
    count: requests.length,
    requests,
  });
});

module.exports = {
  followUser,
  unfollowUser,
  acceptFollowRequest,
  rejectFollowRequest,
  cancelFollowRequest,
  getFollowers,
  getFollowing,
  getFollowRequest,
};
