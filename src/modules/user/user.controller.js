const asyncWrapper = require("../../common/middleware/async");
const userService = require("./user.service");

const getAllUsers = asyncWrapper(async (req, res) => {
    const users = await userService.getAllUsers();
    return res.status(200).json({ users, count: users.length });
});

const getUser = asyncWrapper(async (req, res) => {
    const user = await userService.getUser(req.params.id);
    return res.status(200).json({ user });
});

const showCurrentUser = asyncWrapper(async (req, res) => {
    const user = await userService.showCurrentUser(req.user.userId);
    return res.status(200).json({ user });
});

const updateUserPassword = asyncWrapper(async(req, res) => {
    const result = await userService.updateUserPassword(
        req.user.userId,
        req.body.oldPassword,
        req.body.newPassword
    )
    return res.status(200).json({ result });
});

const updateUserProfile = asyncWrapper(async(req, res) => {
    const user = await userService.updateUserProfile(
        req.user.userId,
        req.body
    )
    return res.status(200).json({ user });
})
module.exports = {
    getAllUsers,
    getUser,
    showCurrentUser,
    updateUserPassword,
    updateUserProfile,
}