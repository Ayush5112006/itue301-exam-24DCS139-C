import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

const nextStatus = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered"
};

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [parcelId, setParcelId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyHub, setBusyHub] = useState("");
  const [busyParcel, setBusyParcel] = useState("");
  const [advancing, setAdvancing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function handleRequestError(requestError, fallbackMessage) {
    if (requestError.status === 401) {
      logout();
      navigate("/", { replace: true });
      return;
    }
    setError(requestError.message || fallbackMessage);
  }

  const loadData = useCallback(async () => {
    try {
      const [hubRes, parcelRes] = await Promise.all([
        apiRequest("/hubs"),
        apiRequest("/parcels", { token })
      ]);
      setHubs(hubRes.data.hubs);
      setParcels(parcelRes.data.parcels);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(requestError.message || "Unable to load agent data.");
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);
  useEffect(() => { loadData(); }, [loadData]);

  async function toggleHub(hub) {
    setError("");
    setNotice("");
    setBusyHub(hub._id);
    try {
      await apiRequest(`/hubs/${hub._id}`, { method: "PATCH", token, body: { isOperational: !hub.isOperational } });
      setNotice(`${hub.name} is now ${hub.isOperational ? "offline" : "operational"}.`);
      await loadData();
    } catch (requestError) {
      handleRequestError(requestError, "Unable to update hub status.");
    } finally {
      setBusyHub("");
    }
  }

  async function advanceById(id) {
    setError("");
    setNotice("");
    setBusyParcel(id);
    try {
      const { data } = await apiRequest(`/parcels/${id}/status`, { method: "PATCH", token });
      setParcels((current) => current.map((item) => (item._id === data.parcel._id ? data.parcel : item)));
      setNotice(`Parcel ${data.parcel.trackingId} status updated to ${data.parcel.status}.`);
    } catch (requestError) {
      handleRequestError(requestError, "Unable to advance parcel status.");
    } finally {
      setBusyParcel("");
    }
  }

  async function advanceParcel(event) {
    event.preventDefault();
    const trimmedId = parcelId.trim();
    if (!trimmedId) {
      setError("Please enter a valid parcel ID.");
      return;
    }
    setAdvancing(true);
    await advanceById(trimmedId);
    setParcelId("");
    setAdvancing(false);
  }

  return (
    <section className="page-content">
      <div className="page-heading"><div><span className="eyebrow">OPERATIONS</span><h1>Agent panel</h1><p>Manage hub availability and move parcels through their delivery journey.</p></div></div>
      {error && <div className="error-message" role="alert">{error}</div>}
      {notice && <div className="success-message" role="status">{notice}</div>}
      <div className="agent-grid">
        <section className="form-card">
          <div className="section-title"><div><span className="eyebrow">NETWORK</span><h2>Hub operations</h2></div></div>
          {loading ? <div className="loading-state">Loading hubs…</div> : hubs.length ? (
            <div className="hub-list">{hubs.map((hub) => (
              <div className="hub-row" key={hub._id}>
                <span className="hub-icon">⌖</span>
                <div className="hub-info"><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span></div>
                <span className={`hub-state ${hub.isOperational ? "is-open" : ""}`}>{hub.isOperational ? "Operational" : "Offline"}</span>
                <button className="text-button" disabled={busyHub === hub._id} onClick={() => toggleHub(hub)}>
                  {busyHub === hub._id ? "Saving…" : hub.isOperational ? "Disable" : "Enable"}
                </button>
              </div>
            ))}</div>
          ) : <div className="empty-note">No hubs found.</div>}
        </section>
        <section className="form-card">
          <span className="eyebrow">PARCEL MOVEMENT</span><h2>Advance a parcel</h2>
          <p className="muted">Enter a parcel’s MongoDB ID to move it to its next valid delivery status.</p>
          <form onSubmit={advanceParcel}>
            <label>Parcel ID<input value={parcelId} onChange={(event) => setParcelId(event.target.value)} required placeholder="Parcel ID" /></label>
            <button className="primary-button" disabled={advancing}>{advancing ? "Advancing…" : "Advance status"}</button>
          </form>
          <div className="status-sequence"><span>Booked</span><i>→</i><span>In transit</span><i>→</i><span>Out for delivery</span><i>→</i><span>Delivered</span></div>
          <p className="subtle-note">Status can advance only one step at a time.</p>
        </section>
      </div>
      <section className="form-card" style={{ marginTop: "18px" }}>
        <div className="section-title"><div><span className="eyebrow">CUSTOMER SHIPMENTS</span><h2>All parcels</h2></div></div>
        {loading ? <div className="loading-state">Loading parcels…</div> : parcels.length ? (
          <div className="hub-list">{parcels.map((parcel) => (
            <div className="hub-row" key={parcel._id}>
              <div className="hub-info">
                <strong>{parcel.trackingId} · {parcel.originHubId?.city || "Origin"} → {parcel.destinationCity}</strong>
                <span>{parcel.customerId?.name || "Customer"} ({parcel.customerId?.email || "—"}) · {parcel.weightKg} kg · ₹{parcel.charge}</span>
              </div>
              <span className={`status-badge status-${parcel.status}`}>{parcel.status}</span>
              {nextStatus[parcel.status] && (
                <button className="text-button" disabled={busyParcel === parcel._id} onClick={() => advanceById(parcel._id)}>
                  {busyParcel === parcel._id ? "Updating…" : `Move to ${nextStatus[parcel.status]}`}
                </button>
              )}
            </div>
          ))}</div>
        ) : <div className="empty-note">No customer parcels booked yet.</div>}
      </section>
    </section>
  );
}

