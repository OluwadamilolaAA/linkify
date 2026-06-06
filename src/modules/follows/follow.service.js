const Follow = require("./follow.model");
const User = require("../user/user.model");
const BadRequestError = require("../../common/error/bad-request");
const NotFoundError = require("../../common/error/not-found");

const followUser = async (currentUserId, targetUserId) => {
  if (currentUserId === targetUserId) {
    throw new BadRequestError("You cannot follow yourself");
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new NotFoundError("User not found");
  }

  const existingFollow = await Follow.findOne({
    follower: currentUserId,
    following: targetUserId,
  });

  if (existingFollow) {
    if (existingFollow.status === "accepted") {
      throw new BadRequestError("You're already following this user");
    }
    if (existingFollow.status === "pending") {
      throw new BadRequestError("Follow request already sent");
    }
  }

  const status = targetUser.isPrivate ? "pending" : "accepted";

  await Follow.create({
    follower: currentUserId,
    following: targetUserId,
    status,
  });
  return {
    message:
      status === "pending"
        ? "Follow request sent"
        : "User followed successfully",
  };
};

const unfollowUser = async (currentUserId, targetUserId) => {
  if (currentUserId === targetUserId) {
    throw new BadRequestError("You cannot unfollow yourself");
  }

  const follow = await Follow.findOneAndDelete({
    follower: currentUserId,
    following: targetUserId,
    status: "accepted",
  });

  if (!follow) {
    throw new BadRequestError("You are not following this user");
  }
  return { message: "User unfollowed successfully" };
};

const acceptFollowRequest = async (currentUserId, requesterId) => {
  const followRequest = await Follow.findOneAndUpdate(
    {
      follower: requesterId,
      following: currentUserId,
      status: "pending",
    },
    {
      status: "accepted",
    },
    {
      new: true,
    },
  );

  if (!followRequest) {
    throw new BadRequestError("Follow request not found");
  }

  return { message: "Follow request accepted" };
};

const rejectFollowRequest = async (currentUserId, requesterId) => {
  const followRequest = await Follow.findOneAndDelete({
    follower: requesterId,
    following: currentUserId,
    status: "pending"
  });

  if(!followRequest){
    throw new BadRequestError("Follow request not found")
  }
  return { message: "Follow request rejected"}
};

const cancelFollowRequest = async (currentUserId, targetUserId) => {
  const followRequest = await Follow.findOneAndDelete({
    follower: currentUserId,
    following: targetUserId
  });

  if(!followRequest){
    throw new BadRequestError("Follow request not found")
  }
  return { message: "Follow request cancelled"}
};

const getFollowers = async (userId) => {
  const user = await User.findById(userId)

  if(!user){
    throw new NotFoundError("User not found");
  }

  const followers = await Follow.find({
    following: userId,
    status: "accepted"
  }).populate("follower", "username avarta")

  return followers.map((follow) => follow.follower);
};

const getFollowing = async (userId) => {
  const user = await User.findById(userId)

  if(!user){
    throw new NotFoundError("User not found");
  }

  const following = await Follow.find({
    follower: userId,
    status: "accepted"
  }).populate("following", "username avatar")

  return following.map((follow) => follow.following);
};

const getFollowRequest = async (currentUserId) => {
  const requests = await Follow.find({
    following: currentUserId,
    status: "pending"
  }).populate("follower", "username avatar");

  return requests.map((request) => request.follower)
}

module.exports = {
  followUser,
  unfollowUser,
  acceptFollowRequest,
  rejectFollowRequest,
  cancelFollowRequest,
  getFollowers,
  getFollowing,
  getFollowRequest
};
