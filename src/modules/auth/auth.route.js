const express = require("express");
const {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout,
} = require("./auth.controller");
const rateLimiter = require("express-rate-limit");
const { isAuth } = require("../../common/middleware/isAuth")
const router = express.Router();
const apiLimiter = rateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many requests from this IP, please try again after 15 minutes"
});

router.post("/register", apiLimiter, register);
router.post("/login", apiLimiter, login);
router.get("/verify-email", verifyEmail);
router.post("/forgot-pwd", forgotPassword);
router.post("/reset-pwd", resetPassword);
router.post("/logout", isAuth, logout)

module.exports = router