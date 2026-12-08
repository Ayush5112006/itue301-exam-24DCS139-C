import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ParcelCard from "../components/ParcelCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

export default function MyParcelsPage() {
  const { token, user } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const loadParcels = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiRequest("/parcels/my", { token });
      setParcels(data.parcels);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { loadParcels(); }, [loadParcels]);

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/parcels/${parcel._id}/cancel`, { method: "PATCH", token });
      setNotice(`Parcel ${trackingId} was cancelled.`);
      await loadParcels();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section className="page-content">
      <div className="page-heading heading-with-action"><div><span className="eyebrow">YOUR SHIPMENTS</span><h1>My parcels</h1><p>Welcome back, {user?.name}. Here’s the latest on your deliveries.</p></div>{user?.role === "customer" && <Link className="primary-button button-link" to="/book">+ Book a parcel</Link>}</div>
      {error && <div className="error-message" role="alert">{error}</div>}
      {notice && <div className="success-message" role="status">{notice}</div>}
      {loading ? <div className="loading-state">Loading your parcels…</div> : parcels.length ? <div className="parcel-grid">{parcels.map((parcel) => <ParcelCard key={parcel._id} {...parcel} originHub={parcel.originHubId} onCancel={cancelParcel} />)}</div> : <div className="empty-state"><div className="empty-icon">↗</div><h2>No parcels yet</h2><p>Your bookings will appear here once you send your first parcel.</p>{user?.role === "customer" && <Link className="primary-button button-link" to="/book">Book your first parcel</Link>}</div>}
    </section>
  );
}
