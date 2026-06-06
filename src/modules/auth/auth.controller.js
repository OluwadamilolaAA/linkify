const asyncWrapper = require("../../common/middleware/async");
const { clearCookies, attachCookiesToResponse } = require("../../common/utils/jwt");
const authService = require("./auth.service");

const register = asyncWrapper(async (req, res) => {
    const user = await authService.register(req.body);
    return res.status(201).json({message: "User registered successfully", user});
});
const login = asyncWrapper(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.login({
        username: req.body.username,
        password: req.body.password,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"]
    });
    attachCookiesToResponse({ res, accessToken, refreshToken });

    return res.status(200).json({message: "User logged in successfully", user, accessToken});
});

const verifyEmail = asyncWrapper(async(req, res) => {
    const result = await authService.verifyEmail(req.query);
    return res.status(200).json(result)
})

const forgotPassword = asyncWrapper(async(req, res) => {
    const result = await authService.forgotPassword(req.body);
    return res.status(200).json(result)
});

const resetPassword = asyncWrapper(async(req, res) => {
    const result = await authService.resetPassword(req.body);
    return res.status(200).json(result)
});

const logout = asyncWrapper(async(req, res) => {
    const result = await authService.logout({ userId: req.user.userId });
    clearCookies(res);
    return res.status(200).json(result)
})

module.exports = {
    register,
    login,
    verifyEmail,
    forgotPassword,
    resetPassword,
    logout
};