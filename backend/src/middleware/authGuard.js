import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";
import HttpError from "../utils/httpError.js";
import asyncHandler from "../utils/asyncHandler.js";

export default asyncHandler(async (request, _response, next) => {
  const authorization = request.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Authentication required");
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }
  const customer = await Customer.findById(payload.sub).select("-password");
  if (!customer) throw new HttpError(401, "Account no longer exists");
  request.user = customer;
  next();
});
