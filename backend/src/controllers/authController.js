import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";
import HttpError from "../utils/httpError.js";

function createToken(customer) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
  return jwt.sign({ sub: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, { expiresIn: "12h" });
}

function publicUser(customer) {
  return { id: customer._id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role };
}

export async function register(request, response) {
  const { name, email, password, phone } = request.body;
  if (![name, email, password, phone].every((value) => typeof value === "string" && value.trim())) {
    throw new HttpError(400, "Name, email, password, and phone are required");
  }
  if (password.length < 8) throw new HttpError(400, "Password must be at least 8 characters");
  const customer = await Customer.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: await bcrypt.hash(password, 12),
    phone: phone.trim(),
    role: "customer"
  });
  return response.status(201).json({ token: createToken(customer), user: publicUser(customer) });
}

export async function login(request, response) {
  const { email, password } = request.body;
  if (typeof email !== "string" || typeof password !== "string") throw new HttpError(400, "Email and password are required");
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!customer || !await bcrypt.compare(password, customer.password)) throw new HttpError(401, "Email or password is incorrect");
  return response.status(200).json({ token: createToken(customer), user: publicUser(customer) });
}
