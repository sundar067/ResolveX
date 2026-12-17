const STATUSES = Object.freeze(["Pending", "In Progress", "Resolved"]);
const NEXT = {
  Pending: ["In Progress"],
  "In Progress": ["Pending", "Resolved"],
  Resolved: ["In Progress"]
};
const HOURS = { High: 8, Medium: 24, Low: 72 };

function nextStatuses(status) {
  return NEXT[status] || [];
}

function serviceWindow(complaint, now = Date.now()) {
  const created = new Date(complaint.createdAt).getTime();
  const target = created + HOURS[complaint.priority] * 3600000;
  const resolved = complaint.resolvedAt && new Date(complaint.resolvedAt).getTime();
  return {
    dueAt: new Date(target).toISOString(),
    targetHours: HOURS[complaint.priority],
    overdue: complaint.status !== "Resolved" && now > target,
    resolvedInMinutes: resolved ? Math.max(0, Math.floor((resolved - created) / 60000)) : null
  };
}

function event(type, user, detail = "") {
  return { type, actor: user.name, role: user.role, detail, at: new Date() };
}

module.exports = { STATUSES, nextStatuses, serviceWindow, event };
