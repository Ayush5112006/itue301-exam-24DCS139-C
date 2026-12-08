import HttpError from "../utils/httpError.js";

export function notFound(_request, _response, next) {
  next(new HttpError(404, "Route not found"));
}

export function globalErrorHandler(error, _request, response, _next) {
  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "value";
    return response.status(409).json({ success: false, message: `${field} already exists` });
  }
  if (error?.name === "ValidationError") {
    return response.status(400).json({ success: false, message: Object.values(error.errors).map((item) => item.message).join(", ") });
  }
  if (error?.name === "CastError") return response.status(400).json({ success: false, message: "Invalid resource ID" });
  const status = Number.isInteger(error?.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  return response.status(status).json({ success: false, message: status >= 500 ? "Internal server error" : error.message });
}
