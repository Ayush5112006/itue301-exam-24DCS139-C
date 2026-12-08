import { randomBytes } from "node:crypto";
import Parcel from "../models/Parcel.js";

export default async function generateTrackingId() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const trackingId = `SP${randomBytes(5).toString("hex").toUpperCase()}`;
    if (!await Parcel.exists({ trackingId })) return trackingId;
  }
  throw new Error("Could not generate a unique tracking ID");
}
