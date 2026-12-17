const express = require("express");
const { body } = require("express-validator");
const { register, login, me } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name must be 2–60 characters."),
    body("email").isEmail().withMessage("Enter a valid email address."),
    body("password").isString().bail().custom(value => value.length >= 8 && Buffer.byteLength(value, "utf8") <= 72).withMessage("Password must have at least 8 characters and be at most 72 bytes.")
  ],
  register
);
router.post("/login", login);
router.get("/me", protect, me);

module.exports = router;
