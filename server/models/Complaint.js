const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  type: { type: String, enum: ["Created", "Assigned", "Status changed", "Details edited"], required: true },
  actor: { type: String, required: true },
  role: { type: String, enum: ["user", "employee", "admin"], required: true },
  detail: { type: String, maxlength: 180, default: "" },
  at: { type: Date, required: true }
}, { _id: false });

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 4, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1200 },
    category: {
      type: String,
      required: true,
      enum: ["Technical", "Facilities", "Account", "Other"]
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending"
    },
    resolvedAt: { type: Date, default: null },
    activity: { type: [activitySchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true, optimisticConcurrency: true }
);

complaintSchema.index({ createdBy: 1, createdAt: -1 });
complaintSchema.index({ assignedTo: 1, status: 1 });

module.exports = mongoose.model("Complaint", complaintSchema);
