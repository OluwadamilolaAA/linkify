const User = require("./user.model");
const NotFoundError = require("../../common/error/not-found");
const BadRequestError = require("../../common/error/bad-request");
const bcrypt = require("bcrypt");

const getAllUsers = async () => {
    const users = await User.find({ role: "user" });
    return users;
}

const getUser = async (userId) => {
    const user = await User.findById(userId);

    if(!user){
        throw new NotFoundError(`No user with id ${userId}`);
    }
    return user;
};

const showCurrentUser = async (userId) => {
    const user = await User.findById(userId);
    if(!user){
        throw new NotFoundError("User not found");
    }
    return user;
};

const updateUserPassword = async (userId, oldPassword, newPassword) => {
    if(!oldPassword || !newPassword){
        throw new BadRequestError("Please provide both old and new password");
    }

    const user = await User.findById(userId)
    if(!user){
        throw new NotFoundError(`No user with id ${userId}`);
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if(!isPasswordValid){
        throw new BadRequestError("Invalid credentials");
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    return{ message: "Password updated successfully" };
};

const updateUserProfile = async (userId, { name, email, username, bio, avatar }) => {
    if(!name && !email && !username && !bio && !avatar){
        throw new BadRequestError("Please provide at least one field to update");
    }

    const user = await User.findById(userId);

  if (!user) {
    throw new BadRequestError("User not found");
  }

  if(email) {
    const exisitingEmail = await User.findOne({ email });

    if(exisitingEmail && exisitingEmail._id.toString() !== userId){
        throw new BadRequestError("Email already in use");
    }
    user.email = email;
  }
  if(username) {
    const exisitingUsername = await User.findOne({ username });

    if(exisitingUsername && exisitingUsername._id.toString() !== userId){
        throw new BadRequestError("Username already in use");
    }
    user.username = username;
    }

    if(name) user.name = name;

    if(bio) user.bio = bio;

    if(avatar) user.avatar = avatar;

    await user.save();
    return user;
}
module.exports = {
    getAllUsers,
    getUser,
    showCurrentUser,
    updateUserPassword,
    updateUserProfile,
}

