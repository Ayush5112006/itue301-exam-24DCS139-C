import parcelEvents from "../events/parcelEvents.js";

parcelEvents.on("parcel-booked", (details) => {
  const startedAt = new Date().toISOString();
  console.log(`[NOTIFY] start [${startedAt}] SMS notification for ${details.customerEmail} (parcel ${details.trackingId} to ${details.destinationCity})`);
  setTimeout(() => {
    try {
      console.log(`[NOTIFY] done [${new Date().toISOString()}] SMS notification for ${details.customerEmail} (parcel ${details.trackingId})`);
    } catch (error) {
      console.error(`[NOTIFY] error [${new Date().toISOString()}] SMS notification failed for ${details.trackingId}`, error);
    }
  }, 2000);
});
