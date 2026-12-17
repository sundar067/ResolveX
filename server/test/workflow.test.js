const test = require("node:test");
const assert = require("node:assert/strict");
const { nextStatuses, serviceWindow } = require("../domain/workflow");
const createdAt = "2026-01-01T00:00:00.000Z";

test("status transitions require work to start before resolution", () => {
  assert.deepEqual(nextStatuses("Pending"), ["In Progress"]);
  assert.deepEqual(nextStatuses("In Progress"), ["Pending", "Resolved"]);
  assert.deepEqual(nextStatuses("Resolved"), ["In Progress"]);
  assert.deepEqual(nextStatuses("unknown"), []);
});
test("different priorities create different targets on the same clock", () => {
  const now = Date.parse(createdAt) + 9 * 3600000;
  assert.equal(serviceWindow({ priority: "High", status: "Pending", createdAt }, now).overdue, true);
  assert.equal(serviceWindow({ priority: "Medium", status: "Pending", createdAt }, now).overdue, false);
  assert.equal(serviceWindow({ priority: "Low", status: "Pending", createdAt }, now).targetHours, 72);
});
test("resolved tickets preserve elapsed time and no longer appear overdue", () => {
  const r = serviceWindow({ priority: "High", status: "Resolved", createdAt, resolvedAt: "2026-01-01T01:42:00.000Z" }, Date.parse("2026-01-02"));
  assert.equal(r.resolvedInMinutes, 102);
  assert.equal(r.overdue, false);
});
