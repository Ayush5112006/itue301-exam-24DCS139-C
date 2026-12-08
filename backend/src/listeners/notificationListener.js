import parcelEvents from "../events/parcelEvents.js";

parcelEvents.on("parcel-booked", (details) => {
  const startedAt = new Date().toISOString();
  console.log(`[${startedAt}] SMS notification started for ${details.customerEmail} (parcel ${details.trackingId} to ${details.destinationCity})`);
  setTimeout(() => {
    try {
      console.log(`[${new Date().toISOString()}] SMS notification completed for ${details.customerEmail} (parcel ${details.trackingId})`);
    } catch (error) {
      console.error(`[${new Date().toISOString()}] SMS notification failed for ${details.trackingId}`, error);
    }
  }, 2000);
});
