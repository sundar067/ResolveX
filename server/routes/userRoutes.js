const express = require("express");
const { protect, allowRoles } = require("../middleware/auth");
const { listEmployees } = require("../controllers/userController");

const router = express.Router();
router.get("/employees", protect, allowRoles("admin"), listEmployees);
module.exports = router;
