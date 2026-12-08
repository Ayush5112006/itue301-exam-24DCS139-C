const statusLabels = {
  booked: "Booked",
  "in-transit": "In transit",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled"
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHub,
  createdAt,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div><span className="eyebrow">TRACKING ID</span><strong className="tracking-id">{trackingId}</strong></div>
        <span className={`status-badge status-${status}`}>{statusLabels[status] || status}</span>
      </div>
      <div className="route-line"><span className="route-dot" /><span className="route-origin">{originHub?.name || "Origin hub"} · {originHub?.city || "—"}</span><span className="route-dash" /><span className="route-destination">{destinationCity}</span></div>
      <div className="parcel-details">
        <div><span className="eyebrow">WEIGHT</span><strong>{weightKg} kg</strong></div>
        <div><span className="eyebrow">SERVICE</span><strong>{serviceType === "express" ? <span className="express-tag">EXPRESS</span> : "Standard"}</strong></div>
        <div><span className="eyebrow">CHARGE</span><strong>₹{Number(charge).toFixed(0)}</strong></div>
      </div>
      <div className="parcel-card-bottom">
        <span>{createdAt ? new Date(createdAt).toLocaleDateString() : "Recently booked"}</span>
        {status === "booked" && <button className="text-button" onClick={() => onCancel?.(trackingId)}>Cancel booking</button>}
      </div>
    </article>
  );
}
