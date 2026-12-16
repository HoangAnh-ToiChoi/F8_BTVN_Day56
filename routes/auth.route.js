const express = require("express");
const authController = require("../controllers/auth.controller");
const authRequired = require("../middlewares/authRequired");

const router = express();

router.post("/login", authController.login);
router.post("/register", authController.register);
router.post("/verify-email", authController.verifyEmail);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", authRequired, authController.logout);
router.post("/change-password", authRequired, authController.changePassword);

module.exports = router;
