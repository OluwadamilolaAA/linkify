const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getUser,
  showCurrentUser,
  updateUserPassword,
  updateUserProfile,
} = require("./user.controller");
const { isAuth, authorizePermissions } = require("../../common/middleware/isAuth");

router.get("/", isAuth, authorizePermissions("admin"), getAllUsers);
router.get("/showMe", isAuth, showCurrentUser);
router.get("/:id", isAuth, authorizePermissions("admin"), getUser);

router.patch("/update-password", isAuth, updateUserPassword);
router.patch("/update-me", isAuth, updateUserProfile);

module.exports = router