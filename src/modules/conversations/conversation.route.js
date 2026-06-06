const express = require("express");
const { createOrGetPrivateChat, createGroupChat, getMyConversations, updateGroupName,addMembers,removeMember,leaveGroup } = require("./conversation.controller");
const { isAuth } = require("../../common/middleware/isAuth")
const router = express.Router();

router.post("/private/:targetUserId", isAuth, createOrGetPrivateChat);
router.post("/group", isAuth, createGroupChat);
router.get("/", isAuth, getMyConversations);
router.patch("/:conversationId/group-name", isAuth, updateGroupName);
router.patch("/:conversationId/add-member", isAuth, addMembers);
router.delete("/:conversationId/remove-member/:memberId", isAuth, removeMember);
router.delete("/:conversationId/leave-group", isAuth, leaveGroup);

module.exports = router;