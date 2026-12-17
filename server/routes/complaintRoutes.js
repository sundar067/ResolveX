const express = require("express");
const { body } = require("express-validator");
const controller = require("../controllers/complaintController");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

router.get("/stats/summary", controller.getStats);
router.get("/", controller.listComplaints);
router.post(
  "/",
  allowRoles("user"),
  [
    body("title").trim().isLength({ min: 4, max: 100 }).withMessage("Title must be 4–100 characters."),
    body("description").trim().isLength({ min: 10, max: 1200 }).withMessage("Description must be 10–1200 characters."),
    body("category").isIn(["Technical", "Facilities", "Account", "Other"]).withMessage("Choose a valid category."),
    body("priority").optional().isIn(["Low", "Medium", "High"]).withMessage("Choose a valid priority.")
  ],
  controller.createComplaint
);
router.get("/:id", controller.getComplaint);
router.put("/:id", controller.updateComplaint);
router.patch("/:id/status", allowRoles("admin", "employee"), controller.updateStatus);
router.patch("/:id/assign", allowRoles("admin"), controller.assignComplaint);
router.delete("/:id", allowRoles("admin", "user"), controller.deleteComplaint);

module.exports = router;
