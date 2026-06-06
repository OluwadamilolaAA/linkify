const UnauthorizedError = require("../error/unauthorize");
const { verifyJwt } = require("../utils/jwt");

const isAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Authentication invalid");
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    throw new UnauthorizedError("Authentication invalid");
  }

  const decoded = verifyJwt({
    token,
    secret: process.env.ACCESS_TOKEN_SECRET,
  });

  req.user = decoded.payload.user;

  next();
};

const authorizePermissions = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new UnauthorizedError("Authentication invalid");
    }

    if (!roles.includes(req.user.role)) {
      throw new UnauthorizedError("Unauthorized to access this route");
    }

    next();
  };
};

module.exports = {
  isAuth,
  authorizePermissions,
};