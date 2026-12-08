import cache from "../config/cache.js";
import Hub from "../models/Hub.js";
import HttpError from "../utils/httpError.js";

export async function listHubs(_request, response) {
  const cachedHubs = cache.get("hubs:all");
  if (cachedHubs) {
    response.set("X-Cache", "HIT");
    return response.status(200).json({ hubs: cachedHubs });
  }
  const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
  cache.set("hubs:all", hubs);
  response.set("X-Cache", "MISS");
  return response.status(200).json({ hubs });
}

export async function createHub(request, response) {
  const { name, city, pincode, isOperational = true } = request.body;
  if (![name, city, pincode].every((value) => typeof value === "string" && value.trim())) {
    throw new HttpError(400, "Name, city, and 6-digit pincode are required");
  }
  const hub = await Hub.create({
    name: name.trim(),
    city: city.trim(),
    pincode: pincode.trim(),
    isOperational: Boolean(isOperational)
  });
  cache.del("hubs:all");
  return response.status(201).json({ hub });
}

export async function updateHub(request, response) {
  const keys = Object.keys(request.body);
  if (keys.length !== 1 || keys[0] !== "isOperational" || typeof request.body.isOperational !== "boolean") {
    throw new HttpError(400, "Only a boolean isOperational value can be updated");
  }
  const hub = await Hub.findByIdAndUpdate(
    request.params.id,
    { isOperational: request.body.isOperational },
    { new: true, runValidators: true }
  );
  if (!hub) throw new HttpError(404, "Hub not found");
  cache.del("hubs:all");
  return response.status(200).json({ hub });
}
