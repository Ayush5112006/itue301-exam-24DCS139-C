import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { user, logout } = useAuth();
  return (
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">S</span><span>SwiftParcel<small>COURIER MANAGEMENT</small></span></div>
      <div className="nav-section">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        <NavLink to="/my-parcels">My parcels</NavLink>
        {user?.role === "customer" && <NavLink to="/book">Book a parcel</NavLink>}
        {user?.role === "agent" && <NavLink to="/agent">Agent panel</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin">Admin panel</NavLink>}
      </nav>
      <div className="sidebar-bottom">
        <div className="user-chip"><span className="avatar">{user?.name?.slice(0, 1)?.toUpperCase() || "S"}</span><span><strong>{user?.name}</strong><small>{user?.role}</small></span></div>
        <button className="logout-button" onClick={logout}>Sign out</button>
      </div>
    </aside>
  );
}
