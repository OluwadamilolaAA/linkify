const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide name"],
      trim: true,
      minlength: 3,
      maxlength: 50,
    },

    username: {
      type: String,
      required: [true, "Please provide username"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Please provide email"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Please provide password"],
      minlength: 6,
      select: false,
    },

    bio: {
      type: String,
      maxlength: 160,
      default: "",
    },

    avatar: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    isPrivate: {
      type: Boolean,
      default: false,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    verifiedAt: Date,

    verificationToken: String,

    passwordToken: String,

    passwordTokenExpirationDate: Date,
  },
  { timestamps: true, versionKey: false },
);

module.exports = mongoose.model("User", userSchema);
