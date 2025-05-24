import axios from "axios";

// Liste des routes publiques qui ne nécessitent pas de token
const publicRoutes = [
  "login/",
  "available-roles/",
  "register/",
  "verify-email/",
  "send-email-otp/",
];

// Créer une instance axios personnalisée
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL, // URL de l'API
  // URL de l'API, // URL de l'API
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Intercepteur pour ajouter des headers dynamiques (comme le token)
api.interceptors.request.use(
  (config) => {
    // Vérifier si l'URL est une route publique
    const isPublicRoute = publicRoutes.some((route) =>
      config.url.includes(route)
    );
    console.log(publicRoutes, config);
    // Ajouter le token seulement si ce n'est PAS une route publique
    if (!isPublicRoute) {
      const token = localStorage.getItem("jwt");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        console.log("No token detected");
      }
    }

    return config;
  },
  (error) => {
    // Gestion des erreurs de requête
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les réponses
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Gestion des erreurs de réponse
    return Promise.reject(error);
  }
);

export default api;
