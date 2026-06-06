const BadRequestError = require("../../common/error/bad-request");
const forgotPasswordTemplate = require("../../email/forgot-password");
const verifyEmailTemplate = require("../../email/verify-email");
const User = require("../user/user.model");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const Token = require("./token.model")
const hashString = require("../../common/utils/hash-string")
const { createTokenUser, createJwt } = require("../../common/utils/jwt");
const UnauthorizeError = require("../../common/error/unauthorize");
const sendEmail = require("../../common/utils/send-email");

const register = async ({ name, username, email, password }) => {
  if (!username || !email || !password) {
    throw new BadRequestError("All fields are required");
  }

  if (password.length < 6) {
    throw new BadRequestError("Password must be at least 6 characters");
  }

  const existingUser = await User.findOne({ $or: [{ username }, { email }] });
  if (existingUser) {
    throw new BadRequestError("User already exist")
  }

  //first registered user is an admin
  const isFirstAccount = (await User.countDocuments({})) === 0;
  const role = isFirstAccount ? "admin" : "user"

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const verificationToken = crypto.randomBytes(40).toString("hex");

  const user = await User.create({
    name,
    username,
    email,
    role,
    password: hashedPassword,
    verificationToken
  })

  const origin = process.env.APP_URL;
  const verifyEmailUrl = `${origin}/api/auth/verify-email?token=${verificationToken}&email=${email}`;

  console.log("Verify email URL:", verifyEmailUrl);

  /* await sendEmail({
    to: email,
    subject: "Verify your BookNest account",
    html: verifyEmailTemplate({
      name,
      verifyEmailUrl,
    }),
  }); */

  return {
    msg: "Success! Please check your email to verify your account",
  };
};

const login = async ({ username, password, ipAddress, userAgent }) => {
   if (!username || !password) {
    throw new BadRequestError("All field are required");
  }

  const user = await User.findOne({ username }).select("+password");

  if (!user) {
    throw new UnauthorizeError("Invalid credentials");
  }

  if (!user.password) {
  throw new UnauthorizeError("Please provide your password");
}

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizeError("Invalid credentials");
  }

  if (!user.isEmailVerified) {
    throw new UnauthorizeError("Please verify your account");
  }
  const tokenUser = createTokenUser(user);

  const refreshToken = crypto.randomBytes(40).toString("hex");
  await Token.deleteMany({ user: user._id });

  await Token.create({
    refreshToken: hashString(refreshToken),
    ip: ipAddress,
    userAgent,
    user: user._id,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
  });

  const accessToken = createJwt({
    payload: { user: tokenUser },
    secret: process.env.ACCESS_TOKEN_SECRET,
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN,
  });

  const refreshJwt = createJwt({
    payload: { user: tokenUser, refreshToken },
    secret: process.env.REFRESH_TOKEN_SECRET,
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
  });

  return {
    user: tokenUser,
    accessToken,
    refreshToken: refreshJwt,
  };
};

const verifyEmail = async ({ token, email }) => {
  if (!token || !email) {
    throw new BadRequestError("Invalid verification link");
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new UnauthorizeError("Verification failed");
  }

  if (user.verificationToken !== token) {
    throw new UnauthorizeError("Verification failed");
  }

  user.isEmailVerified = true;
  user.verifiedAt = new Date();
  user.verificationToken = "";

  await user.save();
  return { msg: "Email verified successfully" };
};

const forgotPassword = async ({ email }) => {
  if (!email) {
    throw new BadRequestError("Please provide email");
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new BadRequestError("No user with this email");
  }

  const passwordToken = crypto.randomBytes(40).toString("hex");
  const origin = process.env.APP_URL;
  const resetUrl = `${origin}/api/auth/reset-password?token=${passwordToken}&email=${email}`;

  await sendEmail({
    to: email,
    subject: "Reset your BookNest password",
    html: forgotPasswordTemplate({
      name: user.name,
      resetUrl,
    }),
  });

  user.passwordToken = hashString(passwordToken);
  user.passwordTokenExpirationDate = new Date(Date.now() + 1000 * 60 * 10);

  await user.save();
  return {
    msg: "Please check your email for reset password link",
  };
};

const resetPassword = async ({ token, email, password }) => {
  if (!token || !email || !password) {
    throw new BadRequestError("Please provide all fields");
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new BadRequestError("No user with this email");
  }

  const currentTime = new Date();
  const hashToken = hashString(token);

  if (
    user.passwordToken !== hashToken ||
    !user.passwordTokenExpirationDate ||
    user.passwordTokenExpirationDate < currentTime
  ) {
    throw new UnauthorizeError("Invalid or expired reset token");
  }

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(password, salt);

  user.passwordToken = "";
  user.passwordTokenExpirationDate = undefined;

  await user.save();
  return { msg: "Password reset successfully" };
};

const logout = async ({ userId }) => {
  await Token.findOneAndUpdate(
    { user: userId },
    { isValid: false }
  );

  return { msg: "Logout successfully" };
};

module.exports = {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout
};