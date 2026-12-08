import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import Customer from "../models/Customer.js";

const email = (process.env.DEMO_USER_EMAIL || "demo@swiftparcel.test").trim().toLowerCase();
const password = process.env.DEMO_USER_PASSWORD;

async function seedDemoUser() {
  if (!password || password.length < 12) {
    throw new Error("Set DEMO_USER_PASSWORD to a password of at least 12 characters in backend/.env");
  }

  await connectDatabase();
  try {
    const existing = await Customer.exists({ email });
    if (existing) {
      console.log(`Demo customer ${email} already exists; no changes made.`);
      return;
    }

    await Customer.create({
      name: "SwiftParcel Demo",
      email,
      password: await bcrypt.hash(password, 12),
      phone: "9999999999",
      role: "customer"
    });
    console.log(`Demo customer ${email} created.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedDemoUser().catch((error) => {
  console.error("Demo user seeding failed:", error.message);
  process.exitCode = 1;
});
