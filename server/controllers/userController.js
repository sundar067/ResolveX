const User = require("../models/User");

exports.listEmployees = async (req, res) => {
  const employees = await User.find({ role: "employee" }).select("name email").sort({ name: 1 });
  res.json({ employees });
};
