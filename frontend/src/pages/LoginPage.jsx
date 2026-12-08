import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await register(form);
        navigate("/my-parcels", { replace: true });
      } else {
        const loggedInUser = await login({ email: form.email, password: form.password });
        navigate(loggedInUser?.role === "admin" ? "/admin" : "/my-parcels", { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login-layout">
      <div className="login-aside">
        <div className="brand brand-light"><span className="brand-mark">S</span><span>SwiftParcel<small>COURIER MANAGEMENT</small></span></div>
        <div className="login-message"><span className="eyebrow">DELIVERY, MADE SIMPLE</span><h1>Your parcels,<br />in good hands.</h1><p>Book deliveries and follow every shipment from pickup to doorstep.</p></div>
        <div className="login-footer">SwiftParcel Courier Services</div>
      </div>
      <div className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span>
          <h2>{mode === "login" ? "Sign in to your account" : "Create your account"}</h2>
          <p className="muted">{mode === "login" ? "Enter your details to continue." : "Create a customer account to book a delivery."}</p>
          {mode === "register" && <label>Full name<input name="name" value={form.name} onChange={update} required minLength="2" autoComplete="name" /></label>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} required autoComplete="email" /></label>
          {mode === "register" && <label>Phone number<input name="phone" type="tel" value={form.phone} onChange={update} required minLength="7" autoComplete="tel" /></label>}
          <label>Password<input name="password" type="password" value={form.password} onChange={update} required minLength="8" autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          {error && <div className="error-message" role="alert">{error}</div>}
          <button className="primary-button full-width" type="submit" disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
          <p className="form-switch">{mode === "login" ? "New to SwiftParcel?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create account" : "Sign in"}</button></p>
        </form>
      </div>
    </section>
  );
}
