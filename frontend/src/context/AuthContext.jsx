import { createContext, useContext, useMemo, useState } from "react";
import { apiRequest } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("swiftparcel-token"));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("swiftparcel-user"));
    } catch {
      return null;
    }
  });

  async function login(credentials) {
    const { data } = await apiRequest("/auth/login", { method: "POST", body: credentials });
    saveSession(data);
    return data.user;
  }

  async function register(details) {
    const { data } = await apiRequest("/auth/register", { method: "POST", body: details });
    saveSession(data);
  }

  function saveSession(data) {
    localStorage.setItem("swiftparcel-token", data.token);
    localStorage.setItem("swiftparcel-user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("swiftparcel-token");
    localStorage.removeItem("swiftparcel-user");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({ token, user, login, register, logout }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
