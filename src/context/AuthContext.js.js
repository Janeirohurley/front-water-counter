// src/context/AuthContext.js
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [jwt, setJwt] = useState(() => localStorage.getItem("jwt"));

  const login = (token) => {
    localStorage.setItem("jwt", token);
    setJwt(token);
  };

  const logout = () => {
    localStorage.removeItem("jwt");
    setJwt(null);
  };

  return (
    <AuthContext.Provider value={{ jwt, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
