import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: "", destinationCity: "", weightKg: "", serviceType: "standard" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedTrackingId, setBookedTrackingId] = useState("");
  const charge = useMemo(() => {
    const weight = Number(form.weightKg);
    if (!Number.isFinite(weight) || weight <= 0) return 0;
    const standard = 50 + 20 * weight;
    return Math.round(form.serviceType === "express" ? standard * 1.5 : standard);
  }, [form.weightKg, form.serviceType]);

  useEffect(() => {
    apiRequest("/hubs")
      .then(({ data }) => {
        const operational = data.hubs.filter((hub) => hub.isOperational);
        setHubs(operational);
        if (operational.length) setForm((current) => ({ ...current, originHubId: operational[0]._id }));
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBookedTrackingId("");
    setSubmitting(true);
    try {
      const { data } = await apiRequest("/parcels", {
        method: "POST",
        token,
        body: { ...form, weightKg: Number(form.weightKg) }
      });
      setBookedTrackingId(data.parcel.trackingId);
      setForm((current) => ({ ...current, destinationCity: "", weightKg: "", serviceType: "standard" }));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-content">
      <div className="page-heading"><div><span className="eyebrow">SHIP WITH SWIFTPARCEL</span><h1>Book a parcel</h1><p>Tell us where it’s going and we’ll take it from here.</p></div></div>
      {bookedTrackingId && (
        <div className="success-message" role="status">
          Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong> · <Link to="/my-parcels">View my parcels</Link>
        </div>
      )}
      {loading ? <div className="loading-state">Loading available hubs…</div> : (
        <form className="booking-layout" onSubmit={submit}>
          <div className="form-card">
            <h2>Delivery details</h2>
            <label>Origin hub<select name="originHubId" value={form.originHubId} onChange={update} required disabled={!hubs.length}><option value="">Select an operational hub</option>{hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}</select></label>
            <label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={update} required minLength="2" maxLength="80" placeholder="e.g. Pune" /></label>
            <label>Parcel weight (kg)<input name="weightKg" type="number" value={form.weightKg} onChange={update} required min="0.1" max="30" step="0.1" placeholder="0.1 – 30 kg" /></label>
            <label>Service type<select name="serviceType" value={form.serviceType} onChange={update}><option value="standard">Standard</option><option value="express">Express</option></select></label>
            {error && <div className="error-message" role="alert">{error}</div>}
            {!hubs.length && !error && <div className="empty-note">No operational hubs are currently available.</div>}
            <button className="primary-button" disabled={submitting || !hubs.length}>{submitting ? "Booking parcel…" : "Confirm booking"}</button>
          </div>
          <aside className="charge-card"><span className="eyebrow">ESTIMATED CHARGE</span><div className="charge-amount">₹{charge}</div><p>{form.serviceType === "express" ? "Express delivery" : "Standard delivery"}</p><div className="charge-rule" /><span className="charge-hint">Standard: ₹50 + ₹20 per kg<br />Express: standard rate × 1.5<br />Final charge is confirmed at booking.</span></aside>
        </form>
      )}
    </section>
  );
}
