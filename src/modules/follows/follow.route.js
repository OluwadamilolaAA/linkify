const express = require("express");
const { isAuth } = require("../../common/middleware/isAuth")
const {
  followUser,
  unfollowUser,
  acceptFollowRequest,
  rejectFollowRequest,
  cancelFollowRequest,
  getFollowers,
  getFollowing,
  getFollowRequest,
} = require("./follow.controller");
const router = express.Router();

router.get("/request", isAuth, getFollowRequest);

router.post("/follow/:id", isAuth, followUser);
router.delete("/unfollow/:id", isAuth, unfollowUser);
router.patch("/accept-request/:id", isAuth, acceptFollowRequest);
router.delete("/reject-request/:id", isAuth, rejectFollowRequest);
router.delete("/cancel-request/:id", isAuth, cancelFollowRequest);

router.get("/follower/:id", getFollowers);
router.get("/following/:id", getFollowing);

module.exports = router