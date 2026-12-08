import Hub from "../models/Hub.js";
import Parcel from "../models/Parcel.js";
import parcelEvents from "../events/parcelEvents.js";
import HttpError from "../utils/httpError.js";
import generateTrackingId from "../utils/trackingId.js";
import { calculateParcelCharge } from "../utils/parcelPricing.js";

const statusSequence = ["booked", "in-transit", "out-for-delivery", "delivered"];

export async function createParcel(request, response) {
  const hub = await Hub.findById(request.body.originHubId);
  if (!hub) throw new HttpError(404, "Origin hub not found");
  if (!hub.isOperational) throw new HttpError(400, "Selected origin hub is not operational");
  const parcel = await Parcel.create({
    trackingId: await generateTrackingId(),
    customerId: request.user._id,
    originHubId: hub._id,
    destinationCity: request.body.destinationCity,
    weightKg: request.body.weightKg,
    serviceType: request.body.serviceType,
    charge: calculateParcelCharge(request.body.weightKg, request.body.serviceType)
  });
  const populatedParcel = await parcel.populate("originHubId", "name city pincode");
  parcelEvents.emit("parcel-booked", {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: request.user.email
  });
  return response.status(201).json({ parcel: populatedParcel });
}

export async function listMyParcels(request, response) {
  const parcels = await Parcel.find({ customerId: request.user._id })
    .populate("originHubId", "name city pincode")
    .sort({ createdAt: -1 });
  return response.status(200).json({ parcels });
}

export async function listAllParcels(_request, response) {
  const parcels = await Parcel.find()
    .populate("originHubId", "name city pincode")
    .populate("customerId", "name email")
    .sort({ createdAt: -1 });
  return response.status(200).json({ parcels });
}

export async function cancelParcel(request, response) {
  const parcel = await Parcel.findById(request.params.id);
  if (!parcel) throw new HttpError(404, "Parcel not found");
  if (parcel.customerId.toString() !== request.user._id.toString()) {
    throw new HttpError(403, "You are not authorized to cancel this parcel");
  }
  if (parcel.status !== "booked") throw new HttpError(400, "Only booked parcels can be cancelled");
  parcel.status = "cancelled";
  await parcel.save();
  const populatedParcel = await parcel.populate("originHubId", "name city pincode");
  return response.status(200).json({ parcel: populatedParcel });
}

export async function updateParcelStatus(request, response) {
  const parcel = await Parcel.findById(request.params.id);
  if (!parcel) throw new HttpError(404, "Parcel not found");
  const expectedStatus = statusSequence[statusSequence.indexOf(parcel.status) + 1];
  if (!expectedStatus || request.body.status !== undefined && request.body.status !== expectedStatus) {
    throw new HttpError(400, "Parcel status must advance exactly one step in the delivery sequence");
  }
  parcel.status = expectedStatus;
  await parcel.save();
  const populatedParcel = await parcel.populate([
    { path: "originHubId", select: "name city pincode" },
    { path: "customerId", select: "name email" }
  ]);
  return response.status(200).json({ parcel: populatedParcel });
}
