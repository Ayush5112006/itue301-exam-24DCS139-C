import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import Hub from "../models/Hub.js";

const hubs = [
  { name: "Central Dispatch Hub", city: "Mumbai", pincode: "400001", isOperational: true },
  { name: "North Logistics Hub", city: "Delhi", pincode: "110001", isOperational: true },
  { name: "Riverside Service Hub", city: "Pune", pincode: "411001", isOperational: false }
];

try {
  await connectDatabase();
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true });
  }
  console.log("Hub seed complete");
} catch (error) {
  console.error("Hub seed failed", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
