const express = require("express");
const { sendMessage, getMessages, markMessagesAsSeen } = require("./message.controller");
const { isAuth } = require("../../common/middleware/isAuth");
const router = express.Router();

router.post("/:conversationId", isAuth, sendMessage);
router.get("/:conversationId", isAuth, getMessages);
router.patch("/:conversationId/seen", isAuth, markMessagesAsSeen);

module.exports = router;
