import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import BookParcelPage from "./pages/BookParcelPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyParcelsPage from "./pages/MyParcelsPage.jsx";

const AgentPanel = lazy(() => import("./pages/AgentPanel.jsx"));

function PageLoader() {
  return <div className="loading-state" role="status">Loading page…</div>;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      {user && <NavBar />}
      <main className={user ? "app-main" : "auth-main"}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/parcels" replace /> : <LoginPage />} />
            <Route path="/" element={<Navigate to={user ? "/parcels" : "/login"} replace />} />
            <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
            <Route path="/parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
            <Route path="/agent" element={<ProtectedRoute role="agent"><AgentPanel /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
