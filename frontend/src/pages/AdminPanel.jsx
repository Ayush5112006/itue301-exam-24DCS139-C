import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [users, setUsers] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [hubForm, setHubForm] = useState({ name: "", city: "", pincode: "" });
  const [loading, setLoading] = useState(true);
  const [creatingHub, setCreatingHub] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleError = useCallback((requestError, fallback) => {
    if (requestError.status === 401) {
      logout();
      navigate("/", { replace: true });
      return;
    }
    setError(requestError.message || fallback);
  }, [logout, navigate]);

  const loadAll = useCallback(async () => {
    try {
      const [hubRes, userRes, parcelRes] = await Promise.all([
        apiRequest("/hubs"),
        apiRequest("/auth/users", { token }),
        apiRequest("/parcels", { token })
      ]);
      setHubs(hubRes.data.hubs);
      setUsers(userRes.data.users);
      setParcels(parcelRes.data.parcels);
    } catch (requestError) {
      handleError(requestError, "Unable to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => { loadAll(); }, [loadAll]);

  async function addHub(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setCreatingHub(true);
    try {
      const { data } = await apiRequest("/hubs", { method: "POST", token, body: hubForm });
      setHubs((current) => [...current, data.hub]);
      setHubForm({ name: "", city: "", pincode: "" });
      setNotice(`Hub "${data.hub.name}" added.`);
    } catch (requestError) {
      handleError(requestError, "Unable to create hub.");
    } finally {
      setCreatingHub(false);
    }
  }

  async function toggleHub(hub) {
    setError("");
    setNotice("");
    setBusyId(hub._id);
    try {
      const { data } = await apiRequest(`/hubs/${hub._id}`, {
        method: "PATCH",
        token,
        body: { isOperational: !hub.isOperational }
      });
      setHubs((current) => current.map((item) => (item._id === data.hub._id ? data.hub : item)));
      setNotice(`${data.hub.name} is now ${data.hub.isOperational ? "operational" : "offline"}.`);
    } catch (requestError) {
      handleError(requestError, "Unable to update hub.");
    } finally {
      setBusyId("");
    }
  }

  async function changeRole(user, role) {
    setError("");
    setNotice("");
    setBusyId(user.id);
    try {
      const { data } = await apiRequest(`/auth/users/${user.id}/role`, {
        method: "PATCH",
        token,
        body: { role }
      });
      setUsers((current) => current.map((item) => (item.id === data.user.id ? data.user : item)));
      setNotice(`Updated ${data.user.email} to ${data.user.role}.`);
    } catch (requestError) {
      handleError(requestError, "Unable to update user role.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Admin panel</h1>
          <p>Manage courier hubs, user roles, and system-wide parcel activity.</p>
        </div>
      </div>

      {error && <div className="error-message" role="alert">{error}</div>}
      {notice && <div className="success-message" role="status">{notice}</div>}

      <div className="parcel-details" style={{ marginBottom: "20px", background: "#fff", padding: "18px 22px", borderRadius: "12px", border: "1px solid #e6e8e1", boxShadow: "var(--shadow-3d)" }}>
        <div><span className="eyebrow">USERS</span><strong>{users.length} accounts</strong></div>
        <div><span className="eyebrow">HUBS</span><strong>{hubs.filter((h) => h.isOperational).length} / {hubs.length} operational</strong></div>
        <div><span className="eyebrow">PARCELS</span><strong>{parcels.length} total</strong></div>
      </div>

      <div className="agent-grid">
        <section className="form-card">
          <div className="section-title"><div><span className="eyebrow">NETWORK</span><h2>Hub management</h2></div></div>
          {loading ? <div className="loading-state">Loading hubs…</div> : hubs.length ? (
            <div className="hub-list">{hubs.map((hub) => (
              <div className="hub-row" key={hub._id}>
                <span className="hub-icon">⌖</span>
                <div className="hub-info"><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span></div>
                <span className={`hub-state ${hub.isOperational ? "is-open" : ""}`}>{hub.isOperational ? "Operational" : "Offline"}</span>
                <button className="text-button" disabled={busyId === hub._id} onClick={() => toggleHub(hub)}>
                  {busyId === hub._id ? "Saving…" : hub.isOperational ? "Disable" : "Enable"}
                </button>
              </div>
            ))}</div>
          ) : <div className="empty-note">No hubs found.</div>}
        </section>

        <section className="form-card">
          <span className="eyebrow">NEW LOCATION</span>
          <h2>Add a hub</h2>
          <form onSubmit={addHub}>
            <label>Hub name<input value={hubForm.name} onChange={(e) => setHubForm({ ...hubForm, name: e.target.value })} required placeholder="e.g. West Express Hub" /></label>
            <label>City<input value={hubForm.city} onChange={(e) => setHubForm({ ...hubForm, city: e.target.value })} required placeholder="e.g. Ahmedabad" /></label>
            <label>Pincode<input value={hubForm.pincode} onChange={(e) => setHubForm({ ...hubForm, pincode: e.target.value })} required pattern="\d{6}" title="6-digit pincode" placeholder="6-digit pincode" /></label>
            <button className="primary-button" disabled={creatingHub}>{creatingHub ? "Adding…" : "Add hub"}</button>
          </form>
        </section>
      </div>

      <section className="form-card" style={{ marginTop: "18px" }}>
        <div className="section-title"><div><span className="eyebrow">ACCESS CONTROL</span><h2>Users & roles</h2></div></div>
        {loading ? <div className="loading-state">Loading users…</div> : users.length ? (
          <div className="hub-list">{users.map((u) => (
            <div className="hub-row" key={u.id}>
              <div className="hub-info"><strong>{u.name}</strong><span>{u.email} · {u.phone}</span></div>
              <select aria-label={`Role for ${u.email}`} style={{ width: "auto", minWidth: "130px" }} value={u.role} disabled={busyId === u.id} onChange={(e) => changeRole(u, e.target.value)}>
                <option value="customer">customer</option>
                <option value="agent">agent</option>
                <option value="admin">admin</option>
              </select>
            </div>
          ))}</div>
        ) : <div className="empty-note">No users found.</div>}
      </section>

      <section className="form-card" style={{ marginTop: "18px" }}>
        <div className="section-title"><div><span className="eyebrow">ALL SHIPMENTS</span><h2>System parcels</h2></div></div>
        {loading ? <div className="loading-state">Loading parcels…</div> : parcels.length ? (
          <div className="hub-list">{parcels.map((parcel) => (
            <div className="hub-row" key={parcel._id}>
              <div className="hub-info">
                <strong>{parcel.trackingId} · {parcel.originHubId?.city || "Origin"} → {parcel.destinationCity}</strong>
                <span>{parcel.customerId?.name || "Customer"} ({parcel.customerId?.email || "—"}) · {parcel.weightKg} kg · ₹{parcel.charge}</span>
              </div>
              <span className={`status-badge status-${parcel.status}`}>{parcel.status}</span>
            </div>
          ))}</div>
        ) : <div className="empty-note">No parcels booked yet.</div>}
      </section>
    </section>
  );
}
