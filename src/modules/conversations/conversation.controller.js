const conversationService = require("./conversation.service");
const asyncWrapper = require("../../common/middleware/async");
const UnauthorizedError = require("../../common/error/unauthorize");

const createOrGetPrivateChat = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const conversation = await conversationService.createOrGetPrivateChat(
    req.user.userId,
    req.params.targetUserId,
  );
  res.status(200).json(conversation);
});

const createGroupChat = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const conversation = await conversationService.createGroupChat(
    req.user.userId,
    req.body,
  );
  res.status(200).json(conversation);
});

const getMyConversations = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const conversations = await conversationService.getMyConversations(
    req.user.userId,
    req.query,
  );
  res.status(200).json(conversations);
});

const updateGroupName = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const conversations = await conversationService.updateGroupName(
    req.user.userId,
    req.params.conversationId,
    req.body.groupName
  );
  res.status(200).json(conversations);
});

const addMembers = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const conversations = await conversationService.addMembers(
    req.user.userId,
    req.params.conversationId,
    req.body.members
  );
  res.status(200).json(conversations);
});

const removeMember = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const conversations = await conversationService.removeMember(
    req.user.userId,
    req.params.conversationId,
    req.params.memberId
  );
  res.status(200).json(conversations);
});

const leaveGroup = asyncWrapper(async (req, res) => {
  if (!req.user) {
    throw new UnauthorizedError("Invalid authorization");
  }

  const conversations = await conversationService.leaveGroup(
    req.user.userId,
    req.params.conversationId,
  );
  res.status(200).json(conversations);
});

module.exports = {
  createOrGetPrivateChat,
  createGroupChat,
  getMyConversations,
  updateGroupName,
  addMembers,
  removeMember,
  leaveGroup
};
