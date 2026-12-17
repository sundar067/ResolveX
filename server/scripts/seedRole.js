require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const role = process.argv[2];
if (!["admin", "employee"].includes(role)) {
  console.error("Choose admin or employee.");
  process.exit(1);
}
const prefix = role.toUpperCase();
const email = (process.env[`SEED_${prefix}_EMAIL`] || `${role}@resolvex.local`).trim().toLowerCase();
const password = process.env[`SEED_${prefix}_PASSWORD`];

async function main() {
  if (!password || password.length < 14 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error(`Set SEED_${prefix}_PASSWORD to a unique password (14+ characters, at most 72 bytes).`);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email });
  if (existing && existing.role !== role) throw new Error("That email already belongs to another role.");
  if (!existing) await User.create({ name: `ResolveX ${role}`, email, password, role });
  console.log(existing ? `${role} exists: ${email}. No changes made.` : `Created ${role}: ${email}`);
}
main().catch(err => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
