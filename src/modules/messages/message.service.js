const Message = require("./message.model");
const Conversation = require("../conversations/conversation.model");
const BadRequestError = require("../../common/error/bad-request");
const NotFoundError = require("../../common/error/not-found");

const isUserInConversation = async (conversation, userId) => {
    return conversation.members.some((member) => member.toString() === userId);
};

const sendMessage = async (conversationId, senderId, body) => {
    const { text } = body;

    if(!text || text.trim() === "") {
        throw new BadRequestError("Message text cannot be empty");
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
        throw new NotFoundError("Conversation not found");
    }

    if (!isUserInConversation(conversation, senderId)) {
        throw new BadRequestError("You are not part of this conversation");
    }

    let message = await Message.create({
        conversation: conversationId,
        sender: senderId,
        text,
        deliveredTo: [senderId],
        seenBy: [senderId],
    });

    //update last message
    conversation.lastMessage = message._id;
    await conversation.save();

    message = await message.populate("sender", "name email avatar");
    return message;
}

const getMessages = async (conversationId, userId, query) => {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 30;
    const skip = (page - 1) * limit;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
        throw new NotFoundError("Conversation not found");
    }

    if (!isUserInConversation(conversation, currentUserId)) {
        throw new BadRequestError("You are not part of this conversation");
    }

    const filter = {
        conversation: conversationId,
        deletedFor: { $ne: currentUserId },
    }

    const messages = await Message.find(filter)
    .populate("sender", "username avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const total = await Message.countDocuments(filter);

    return {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        messages: messages.reverse(),
    }
};

const markMessageAsSeen = async (currentUserId, conversationId) => {
    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
        throw new NotFoundError("Conversation not found");
    }

    if (!isUserInConversation(conversation, currentUserId)) {
        throw new BadRequestError("You are not part of this conversation");
    }

     await Message.updateMany(
    {
      conversation: conversationId,
      sender: { $ne: currentUserId },
      seenBy: { $ne: currentUserId },
    },
    {
      $addToSet: {
        seenBy: currentUserId,
      },
    }
  );
  return { message: "Messages marked as seen" };
}

module.exports = {
    sendMessage,
    getMessages,
    markMessageAsSeen,
    isUserInConversation,
};