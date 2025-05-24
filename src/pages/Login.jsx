import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/api/auth/login",
        { username, password },
        { headers: { "Content-Type": "application/json" } }
      );

      login(response.data.jwt);
      navigate("/");
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data.message ||
            "Erreur de connexion. Veuillez réessayer."
        );
      } else {
        console.log(err)
        setError("Erreur serveur. Veuillez vérifier votre connexion.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-100 to-purple-100">
      <div className="flex-grow flex items-center justify-center">
        <div className="bg-white p-10 rounded-xl shadow-2xl w-full max-w-md animate-fade-in">
          <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-8 animate-slide-in">
            Bienvenue à Water Counter
          </h2>
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 animate-shake">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div
              className="mb-6 animate-slide-in"
              style={{ animationDelay: "0.1s" }}
            >
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Nom d'utilisateur
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300"
                placeholder="admin"
                required
              />
            </div>
            <div
              className="mb-8 animate-slide-in relative"
              style={{ animationDelay: "0.2s" }}
            >
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Mot de passe
              </label>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 pr-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[52%] transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
              >
                {showPassword ? (
                  // Icône œil barré (mot de passe visible)
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.03-10-9s4.477-9 10-9c1.362 0 2.65.27 3.838.76M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3l18 18"
                    />
                  </svg>
                ) : (
                  // Icône œil normal (mot de passe caché)
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg hover:from-blue-600 hover:to-blue-800 transition-all duration-300 flex items-center justify-center ${
                isLoading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:animate-pulse-btn"
              }`}
            >
              {isLoading ? (
                <svg
                  className="animate-spin h-5 w-5 mr-2 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  ></path>
                </svg>
              ) : null}
              {isLoading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
          <p
            className="mt-6 text-center text-sm text-gray-500 animate-slide-in"
            style={{ animationDelay: "0.3s" }}
          >
            Pas de compte ?{" "}
            <span className="text-blue-600 font-medium hover:underline">
              Contactez l'administrateur
            </span>
            .
          </p>
        </div>
      </div>
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-4 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm">© 2025 Water Counter. Tous droits réservés.</p>
          <p className="mt-2 text-sm">
            Propulsé par{" "}
            <span className="font-medium text-blue-400">Water Counter</span>
          </p>
          <p className="mt-2 text-sm">
            Problèmes de connexion ?{" "}
            <a
              href="mailto:admin@watercounter.com"
              className="text-blue-400 hover:text-blue-300 hover:underline transition-colors duration-200"
            >
              Contactez l'administrateur
            </a>
            .
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Login;
