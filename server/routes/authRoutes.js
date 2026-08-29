const express = require("express");

const {
    login,
    logout,
    registration,
    profile,
    captcha
} = require("../controllers/authControllers");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/captcha", captcha);

router.post("/registration", registration);
router.post("/login", login);
router.post("/logout", logout);

router.get("/profile", authMiddleware, profile);

module.exports = router;