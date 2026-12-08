import mongoose from "mongoose";
import HttpError from "../utils/httpError.js";

export default function validateParcel(request, _response, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = request.body;
  const weight = Number(weightKg);
  if (!mongoose.isValidObjectId(originHubId)) return next(new HttpError(400, "A valid origin hub is required"));
  if (typeof destinationCity !== "string" || destinationCity.trim().length < 2 || destinationCity.trim().length > 80) {
    return next(new HttpError(400, "Destination city must be between 2 and 80 characters"));
  }
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) return next(new HttpError(400, "Weight must be between 0.1 and 30 kg"));
  if (!["standard", "express"].includes(serviceType)) return next(new HttpError(400, "Service type must be standard or express"));
  request.body.weightKg = weight;
  request.body.destinationCity = destinationCity.trim();
  next();
}
