import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  password: { type: String, required: true, select: false },
  phone: { type: String, required: true, trim: true, minlength: 7, maxlength: 20 },
  role: { type: String, enum: ["customer", "agent", "admin"], default: "customer", required: true }
}, { timestamps: true });

export default mongoose.model("Customer", customerSchema);
