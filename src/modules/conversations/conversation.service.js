const Conversation = require("./conversation.model");
const User = require("../user/user.model");
const BadRequestError = require("../../common/error/bad-request");
const NotFoundError = require("../../common/error/not-found");

const createOrGetPrivateChat = async (currentUserId, targetUserId) => {
  if (currentUserId === targetUserId) {
    throw new BadRequestError("Cannot create a private chat with yourself.");
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new NotFoundError("User not found.");
  }

  let conversation = await Conversation.findOne({
    isGroup: false,
    members: { $all: [currentUserId, targetUserId], $size: 2 },
  })
    .populate("members", "username avatar")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "username avatar",
      },
    });

  if (conversation) {
    return conversation;
  }

  conversation = await Conversation.create({
    isGroup: false,
    members: [currentUserId, targetUserId],
    createdBy: currentUserId,
  });
  return conversation.populate("members", "username avatar");
};

const createGroupChat = async (currentUserId, body) => {
  const { groupName, members } = body;

  if (!groupName || groupName.trim() === "") {
    throw new BadRequestError("Group name is required.");
  }

  if (!members || !Array.isArray(members) || members.length < 2) {
    throw new BadRequestError("Group must have at least 2 other members.");
  }

  const allMembers = [...new Set([currentUserId, ...members])];

  const userCount = await User.countDocuments({
    _id: { $in: allMembers },
  });

  if (userCount !== allMembers.length) {
    throw new BadRequestError("One or more users do not exist");
  }

  const conversation = await Conversation.create({
    isGroup: true,
    groupName,
    members: allMembers,
    admins: [currentUserId],
    createdBy: currentUserId,
  });
  return conversation.populate("members", "username avatar");
};

const getMyConversations = async (currentUserId, query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {
    members: currentUserId,
  };

  if (query.type === "group") {
    filter.isGroup = true;
  }

  if (query.type === "private") {
    filter.isGroup = false;
  }

  const conversations = await Conversation.find(filter)
    .populate("members", "username avatar")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "username avatar",
      },
    })
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Conversation.countDocuments(filter);

  return {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
    conversations,
  };
};

const ensureGroupAdmin = (conversation, userId) => {
  const isAdmin = conversation.admins.some(
    (admin) => admin.toString() === userId,
  );

  if (!isAdmin) {
    throw new BadRequestError("Only group admin can perform this action");
  }
};

const updateGroupName = async (currentUserId, conversationId, groupName) => {
  if (!groupName || groupName.trim() === "") {
    throw new BadRequestError("Group name is required");
  }

  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  if (!conversation.isGroup) {
    throw new BadRequestError("This is not a group conversation");
  }

  ensureGroupAdmin(conversation, currentUserId);

  conversation.groupName = groupName;
  await conversation.save();

  return await conversation.populate("members", "username avatar");
};

const addMembers = async (currentUserId, conversationId, members) => {
  if (!members || !Array.isArray(members) || members.length === 0) {
    throw new BadRequestError("Please provide members to add");
  }

  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  if (!conversation.isGroup) {
    throw new BadRequestError("This is not a group conversation");
  }

  ensureGroupAdmin(conversation, currentUserId);

  const userCount = await User.countDocuments({
    _id: { $in: members },
  });

  if (userCount !== members.length) {
    throw new BadRequestError("One or more users do not exist");
  }

  conversation.members.addToSet(...members);
  await conversation.save();

  return await conversation.populate("members", "username avatar");
};

const removeMember = async (currentUserId, conversationId, memberId) => {
    const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  if (!conversation.isGroup) {
    throw new BadRequestError("This is not a group conversation");
  }

  ensureGroupAdmin(conversation, currentUserId);

  if (memberId === conversation.createdBy.toString()) {
    throw new BadRequestError("You cannot remove the group creator");
  }

  conversation.members = conversation.members.filter(
    (member) => member.toString() !== memberId
  )

  conversation.admins = conversation.admins.filter(
    (admin) => admin.toString() !== memberId
  )

  await conversation.save();

  return await conversation.populate("members", "username avatar")
}

const leaveGroup = async (currentUserId, conversationId) => {
    const conversation = await Conversation.findById(conversationId)

    if(!conversation){
        throw new NotFoundError("Conversation not found")
    }

    if (!conversation.isGroup) {
    throw new BadRequestError("This is not a group conversation");
  }

  if(!conversation.members.some((member) => member.toString() === currentUserId)){
    throw new BadRequestError("You are not a member of this group")
  }

  conversation.members = conversation.members.filter(
    (member) => member.toString() !== currentUserId
  );

  conversation.admins = conversation.admins.filter(
    (admin) => admin.toString() !== currentUserId
  );

  await conversation.save();

  return { message: "You left the group successfully" };
}

module.exports = {
  createOrGetPrivateChat,
  createGroupChat,
  getMyConversations,
  updateGroupName,
  addMembers,
  removeMember,
  leaveGroup,
};
