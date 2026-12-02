import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "./src/db/db.js";
import User from "./src/models/user.model.js";

const ADMIN_EMAIL = "alexa@gmail.com";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "alexa1234";

async function seedAdmin() {
  await connectDB();

  const existingByEmail = await User.findOne({ email: ADMIN_EMAIL });
  if (existingByEmail) {
    console.log(`Admin account already exists: ${existingByEmail.email} (role: ${existingByEmail.role})`);
    await mongoose.disconnect();
    process.exit(0);
  }

  const existingAdmin = await User.findOne({ role: "admin" });
  if (existingAdmin) {
    console.log(`An Admin account already exists (${existingAdmin.email}). Skipping to avoid creating additional Admin accounts.`);
    await mongoose.disconnect();
    process.exit(0);
  }

  // Uses User model's pre-save bcryptjs hashing hook
  const admin = await User.create({
    name: "Alexa Admin",
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: "admin",
    isActive: true,
  });

  console.log(`Created Admin account: ${admin.email} (role: ${admin.role}, active: ${admin.isActive})`);
  await mongoose.disconnect();
  process.exit(0);
}

seedAdmin().catch(async (err) => {
  console.error("Seed failed:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
