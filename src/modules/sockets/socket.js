const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const Conversation = require("../conversations/conversation.model");
const Message = require("../messages/message.model");
const messageService = require("../messages/message.service");

const {
  addUserSocket,
  removeUserSocket,
  getUserSocketIds,
  getOnlineUserIds,
} = require("./onlineUsers");

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(" ")[1];

      if (!token) {
        return next(new Error("Authentication token is required"));
      }

      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
      const user = decoded.payload.user;

      socket.user = {
        userId: user.userId,
        email: user.email,
        role: user.role,
      };

      next();
    } catch (error) {
      next(new Error("Invalid socket authentication"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.user.userId;

    addUserSocket(userId, socket.id);

    socket.join(userId);

    io.emit("online_users", getOnlineUserIds());

    socket.on("join_conversation", async ({ conversationId }) => {
      try {
        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
          return socket.emit("message_error", {
            message: "Conversation not found",
          });
        }

        const isMember = conversation.members.some(
          (member) => member.toString() === userId
        );

        if (!isMember) {
          return socket.emit("message_error", {
            message: "You are not part of this conversation",
          });
        }

        socket.join(conversationId);

        socket.emit("joined_conversation", {
          conversationId,
        });
      } catch (error) {
        socket.emit("message_error", {
          message: error.message || "Could not join conversation",
        });
      }
    });

    socket.on("typing", async ({ conversationId }) => {
      socket.to(conversationId).emit("typing", {
        conversationId,
        userId,
      });
    });

    socket.on("stop_typing", async ({ conversationId }) => {
      socket.to(conversationId).emit("stop_typing", {
        conversationId,
        userId,
      });
    });

    socket.on("send_message", async ({ conversationId, text }) => {
      try {
        const message = await messageService.sendMessage(
          userId,
          conversationId,
          { text }
        );

        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
          return socket.emit("message_error", {
            message: "Conversation not found",
          });
        }

        const otherMembers = conversation.members.filter(
          (member) => member.toString() !== userId
        );

        for (const memberId of otherMembers) {
          const socketIds = getUserSocketIds(memberId.toString());

          if (socketIds.size > 0) {
            await Message.findByIdAndUpdate(message._id, {
              $addToSet: {
                deliveredTo: memberId,
              },
            });
          }
        }

        const updatedMessage = await Message.findById(message._id).populate(
          "sender",
          "name username avatar"
        );

        io.to(conversationId).emit("receive_message", updatedMessage);
      } catch (error) {
        socket.emit("message_error", {
          message: error.message || "Could not send message",
        });
      }
    });

    socket.on("mark_seen", async ({ conversationId }) => {
      try {
        await messageService.markMessagesAsSeen(userId, conversationId);

        socket.to(conversationId).emit("messages_seen", {
          conversationId,
          userId,
        });
      } catch (error) {
        socket.emit("message_error", {
          message: error.message || "Could not mark messages as seen",
        });
      }
    });

    socket.on("disconnect", () => {
      removeUserSocket(userId, socket.id);

      io.emit("online_users", getOnlineUserIds());
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }

  return io;
};

module.exports = {
  initializeSocket,
  getIO,
};