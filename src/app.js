const express = require("express");
const app = express();
const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./modules/auth/auth.route");
const userRoutes = require("./modules/user/user.route");
const followRoutes = require("./modules/follows/follow.route");
const postRoutes = require("./modules/posts/post.route");
const likeRoutes = require("./modules/likes/like.route");
const commentRoutes = require("./modules/comments/comment.route");
const conversationRoutes = require("./modules/conversations/conversation.route");
const messageRoutes = require("./modules/messages/message.route");
const errorHandler = require("./common/middleware/error-handler");

app.use(express.json());
app.use(morgan("dev"));
app.use(cors());
app.use(helmet());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);

app.use(errorHandler);

module.exports = app;