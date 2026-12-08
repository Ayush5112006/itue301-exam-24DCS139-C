import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import BookParcelPage from "./pages/BookParcelPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyParcelsPage from "./pages/MyParcelsPage.jsx";

const AgentPanel = lazy(() => import("./pages/AgentPanel.jsx"));
const AdminPanel = lazy(() => import("./pages/AdminPanel.jsx"));

function PageLoader() {
  return <div className="loading-state" role="status">Loading agent tools…</div>;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      {user && <NavBar />}
      <main className={user ? "app-main" : "auth-main"}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={user ? <Navigate to={user.role === "admin" ? "/admin" : "/my-parcels"} replace /> : <LoginPage />} />
            <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
            <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
            <Route path="/agent" element={<ProtectedRoute role="agent"><AgentPanel /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPanel /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
