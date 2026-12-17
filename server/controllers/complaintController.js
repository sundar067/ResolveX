const { validationResult } = require("express-validator");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { STATUSES, nextStatuses, serviceWindow, event } = require("../domain/workflow");

function complaintScope(user) {
  if (user.role === "admin") return {};
  if (user.role === "employee") return { assignedTo: user._id };
  return { createdBy: user._id };
}

exports.listComplaints = async (req, res) => {
  const filter = { ...complaintScope(req.user) };
  if (req.query.status) {
    if (!STATUSES.includes(req.query.status)) return res.status(400).json({ message: "Choose a valid status filter." });
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const search = String(req.query.search).trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  const complaints = await Complaint.find(filter)
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .select("-activity")
    .sort({ createdAt: -1 });
  res.json({ complaints: complaints.map(item => ({ ...item.toObject(), serviceWindow: serviceWindow(item) })) });
};

exports.getComplaint = async (req, res) => {
  const complaint = await Complaint.findOne({
    _id: req.params.id,
    ...complaintScope(req.user)
  })
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email");

  if (!complaint) return res.status(404).json({ message: "Complaint not found." });
  res.json({ complaint: { ...complaint.toObject(), serviceWindow: serviceWindow(complaint), nextStatuses: nextStatuses(complaint.status) } });
};

exports.createComplaint = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { title, description, category, priority } = req.body;
  const complaint = await Complaint.create({
    title, description, category, priority, createdBy: req.user._id, activity: [event("Created", req.user, "Complaint submitted")]
  });
  res.status(201).json({ complaint });
};

exports.updateComplaint = async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: "Complaint not found." });

  const isAdmin = req.user.role === "admin";
  const isOwner = complaint.createdBy.toString() === req.user._id.toString();
  if (!isAdmin && !isOwner) return res.status(403).json({ message: "You cannot edit this complaint." });
  if (!isAdmin && complaint.status !== "Pending") {
    return res.status(400).json({ message: "Only pending complaints can be edited by their creator." });
  }

  const fields = ["title", "description", "category", "priority"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) complaint[field] = req.body[field];
  });
  if (complaint.isModified()) complaint.activity.push(event("Details edited", req.user));
  await complaint.save();
  res.json({ complaint });
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: "Choose a valid status." });
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: "Complaint not found." });

  const isAdmin = req.user.role === "admin";
  const isAssignedEmployee = req.user.role === "employee" &&
    complaint.assignedTo?.toString() === req.user._id.toString();

  if (!isAdmin && !isAssignedEmployee) {
    return res.status(403).json({ message: "Only an admin or assigned employee can update status." });
  }

  if (status === complaint.status) return res.json({ complaint });
  if (!nextStatuses(complaint.status).includes(status)) {
    return res.status(409).json({ message: "This status change is not allowed. Refresh and choose the next available step." });
  }
  if (status === "In Progress" && !complaint.assignedTo) {
    return res.status(409).json({ message: "Assign an employee before starting work." });
  }
  complaint.activity.push(event("Status changed", req.user, `${complaint.status} → ${status}`));
  complaint.status = status;
  complaint.resolvedAt = status === "Resolved" ? new Date() : null;
  await complaint.save();
  res.json({ complaint });
};

exports.assignComplaint = async (req, res) => {
  const { employeeId } = req.body;
  const employee = await User.findOne({ _id: employeeId, role: "employee" });
  if (!employee) return res.status(400).json({ message: "Select a valid employee." });

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: "Complaint not found." });
  if (String(complaint.assignedTo) !== String(employee._id)) {
    complaint.assignedTo = employee._id;
    complaint.activity.push(event("Assigned", req.user, employee.name));
    await complaint.save();
  }
  await complaint.populate("assignedTo", "name email");
  res.json({ complaint });
};

exports.deleteComplaint = async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: "Complaint not found." });
  if (req.user.role !== "admin" && (req.user.role !== "user" || String(complaint.createdBy) !== String(req.user._id) || complaint.status !== "Pending")) return res.status(403).json({ message: "You cannot delete this complaint." });
  await complaint.deleteOne();
  res.json({ message: "Complaint deleted successfully." });
};

exports.getStats = async (req, res) => {
  const match = complaintScope(req.user);
  const [total, open, inProgress, resolved] = await Promise.all([
    Complaint.countDocuments(match),
    Complaint.countDocuments({ ...match, status: "Pending" }),
    Complaint.countDocuments({ ...match, status: "In Progress" }),
    Complaint.countDocuments({ ...match, status: "Resolved" })
  ]);
  res.json({ stats: { total, open, inProgress, resolved } });
};
