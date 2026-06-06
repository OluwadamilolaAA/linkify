const messageService = require("./message.service");
const asyncWrapper = require("../../common/middleware/async");
const UnauthorizeError = require("../../common/error/unauthorize");

const sendMessage = asyncWrapper(async (req, res) => {
     if (!req.user) {
    throw new UnauthorizeError("Invalid authorization");
  }

  const result = await messageService.sendMessage(
    req.params.conversationId,
    req.user.userId,
    req.body,
  );
  return res.status(201).json(result);
});

const getMessages = asyncWrapper(async (req, res) => {
     if (!req.user) {
    throw new UnauthorizeError("Invalid authorization");
  }

  const results = await messageService.getMessages(
    req.params.conversationId,
    req.user.userId,
    req.query,
  );
  return res.status(200).json(results);
});

const markMessagesAsSeen = asyncWrapper(async (req, res) => {
     if (!req.user) {
    throw new UnauthorizeError("Invalid authorization");
  }
  const result = await messageService.markMessagesAsSeen(
    req.params.conversationId,
    req.user.userId,
  );
  return res.status(200).json(result);
});

module.exports = {
  sendMessage,
  getMessages,
  markMessagesAsSeen,
};
