import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

const statusOptions = ["All", "booked", "in-transit", "out-for-delivery", "delivered", "cancelled"];

export default function MyParcelsPage() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadParcels = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiRequest("/parcels/my", { token });
      setParcels(data.parcels);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError("Unable to load your parcels. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => { loadParcels(); }, [loadParcels]);

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    setError("");
    setNotice("");
    try {
      const { data } = await apiRequest(`/parcels/${parcel._id}/cancel`, { method: "PATCH", token });
      setParcels((current) => current.map((item) => (item._id === data.parcel._id ? data.parcel : item)));
      setNotice(`Parcel ${trackingId} was cancelled.`);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(requestError.message);
    }
  }

  const visibleParcels = statusFilter === "All"
    ? parcels
    : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-content">
      <div className="page-heading heading-with-action">
        <div><span className="eyebrow">YOUR SHIPMENTS</span><h1>My parcels</h1><p>Welcome back, {user?.name}. Here’s the latest on your deliveries.</p></div>
        <div className="heading-actions">
          <select aria-label="Filter parcels by status" className="filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {statusOptions.map((option) => <option key={option} value={option}>{option === "All" ? "All statuses" : option}</option>)}
          </select>
          {user?.role === "customer" && <Link className="primary-button button-link" to="/book">+ Book a parcel</Link>}
        </div>
      </div>
      {error && <div className="error-message" role="alert">{error}</div>}
      {notice && <div className="success-message" role="status">{notice}</div>}
      {loading ? <div className="loading-state">Loading your parcels…</div> : visibleParcels.length ? <div className="parcel-grid">{visibleParcels.map((parcel) => <ParcelCard key={parcel._id} {...parcel} originHub={parcel.originHubId} onCancel={cancelParcel} />)}</div> : <div className="empty-state"><div className="empty-icon">↗</div><h2>{parcels.length ? "No matching parcels" : "No parcels yet"}</h2><p>{parcels.length ? "Try selecting a different status filter." : "Your bookings will appear here once you send your first parcel."}</p>{!parcels.length && user?.role === "customer" && <Link className="primary-button button-link" to="/book">Book your first parcel</Link>}</div>}
    </section>
  );
}
