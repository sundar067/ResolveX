const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const app = require("../server");
const User = require("../models/User");
const Complaint = require("../models/Complaint");

test("requester → admin → employee, validation, authorization and persistence", async t => {
  assert.ok(process.env.MONGO_TEST_URI, "Set MONGO_TEST_URI to a local or dedicated test MongoDB server.");
  process.env.JWT_SECRET = randomUUID() + randomUUID();
  const password = randomUUID();
  // Generate a new database name per run; never reset the database in the supplied URI.
  await mongoose.connect(process.env.MONGO_TEST_URI, { dbName: "resolvex_test_" + randomUUID().replaceAll("-", ""), serverSelectionTimeoutMS: 8000 });
  t.after(async () => { try { await mongoose.connection.dropDatabase(); } finally { await mongoose.disconnect(); } });
  const http = app.listen(0, "127.0.0.1");
  await once(http, "listening");
  t.after(() => new Promise(resolve => http.close(resolve)));
  const base = `http://127.0.0.1:${http.address().port}/api`;
  async function call(method, path, expected, token, body) {
    const response = await fetch(base + path, {
      method, headers: {"Content-Type": "application/json", ...(token ? {Authorization: `Bearer ${token}`} : {})},
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const json = await response.json();
    assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(json)}`);
    return json;
  }
  await User.init();
  const user = await call("POST", "/auth/register", 201, null, {name:"Request Owner", email:"owner@example.test", password});
  const other = await call("POST", "/auth/register", 201, null, {name:"Other User", email:"other@example.test", password});
  assert.notEqual((await User.findOne({email:"owner@example.test"}).select("+password")).password, password);
  await call("POST", "/auth/register", 409, null, {name:"Repeat User", email:"owner@example.test", password});
  const admin = await User.create({name:"QA Admin", email:"admin@example.test", password, role:"admin"});
  const employee = await User.create({name:"QA Employee", email:"employee@example.test", password, role:"employee"});
  const adminToken = (await call("POST", "/auth/login", 200, null, {email: admin.email, password})).token;
  const employeeToken = (await call("POST", "/auth/login", 200, null, {email: employee.email, password})).token;
  await call("POST", "/auth/login", 401, null, {email: admin.email, password:"incorrect"});
  await call("GET", "/complaints", 401);
  await call("POST", "/complaints", 400, user.token, {title:"X", description:"short"});
  const fields = {title:"Training room display", description:"The training room display flickers during workshops.", category:"Facilities", priority:"High"};
  const { complaint } = await call("POST", "/complaints", 201, user.token, fields);
  const path = "/complaints/" + complaint._id;
  await call("GET", path, 404, other.token);
  await call("GET", path, 404, employeeToken);
  await call("PUT", path, 200, user.token, {description:"The display currently flickers every few minutes."});
  await call("PATCH", path + "/status", 409, adminToken, {status:"Resolved"});
  await call("PATCH", path + "/status", 409, adminToken, {status:"In Progress"});
  await call("PATCH", path + "/assign", 200, adminToken, {employeeId: employee.id});
  assert.equal((await call("GET", "/complaints", 200, employeeToken)).complaints.length, 1);
  await call("PATCH", path + "/status", 200, employeeToken, {status:"In Progress"});
  await call("DELETE", path, 403, user.token);
  await call("PATCH", path + "/status", 200, employeeToken, {status:"Resolved"});
  const { complaint: final } = await call("GET", path, 200, user.token);
  assert.deepEqual(final.activity.map(x => x.type), ["Created", "Details edited", "Assigned", "Status changed", "Status changed"]);
  assert.equal(final.status, "Resolved");
  assert.equal(final.serviceWindow.targetHours, 8);
  assert.equal(typeof final.serviceWindow.resolvedInMinutes, "number");
  assert.equal((await Complaint.findById(complaint._id)).status, "Resolved");
  assert.equal((await call("GET", "/complaints/stats/summary", 200, user.token)).stats.resolved, 1);
});
