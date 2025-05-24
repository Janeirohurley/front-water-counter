import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MainContent from "./components/MainContent";
import Sidebar from "./components/Sidebar";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.js";

const Dashboard = () => {
  const [colocs, setColocs] = useState([]);
  const [factures, setFactures] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isColocModalOpen, setIsColocModalOpen] = useState(false);
  const [isFactureModalOpen, setIsFactureModalOpen] = useState(false);
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
  const [isEditFactureModalOpen, setIsEditFactureModalOpen] = useState(false);
  const [isEditContributionModalOpen, setIsEditContributionModalOpen] = useState(false);
  const [isUserUpdateModalOpen, setIsUserUpdateModalOpen] = useState(false); // Changé
  const { logout, user } = useAuth();
  const [colocForm, setColocForm] = useState({
    name: "",
    isActive: true,
  });
  const [factureForm, setFactureForm] = useState({
    id: null,
    type: "",
    amount: "",
    startDate: "",
    endDate: "",
    createdBy: null,
  });
  const [contributionForm, setContributionForm] = useState({
    id: null,
    factureId: "",
    colocId: "",
    startDate: "",
    endDate: "",
  });
  const [userForm, setUserForm] = useState({ // Changé
    id: user?.id || null,
    username: user?.username || "",
    password: "",
    role: user?.role || "",
  });
  const [formErrors, setFormErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("jwt");
      if (!token) {
        navigate("/");
        return;
      }

      try {
        const [colocsResponse, facturesResponse, contributionsResponse] = await Promise.all([
          api.get("/api/colocs"),
          api.get("/api/factures"),
          api.get("/api/contributions"),
        ]);
        setColocs(colocsResponse.data);
        setFactures(facturesResponse.data);
        setContributions(contributionsResponse.data);
      } catch (err) {
        if (err.response?.status === 403) {
          setError("Accès refusé. Veuillez vous reconnecter.");
          logout();
        } else {
          setError(
            err.response?.data.error || "Erreur lors du chargement des données."
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [navigate, logout]);

  const handleLogout = () => {
    logout();
  };

  const handleColocSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!colocForm.name.trim()) {
      errors.name = "Le nom du colocataire est requis";
    } else if (colocForm.name.length > 100) {
      errors.name = "Le nom ne peut pas dépasser 100 caractères";
    } else if (!/^[a-zA-Z0-9\s-]+$/.test(colocForm.name)) {
      errors.name = "Le nom ne peut contenir que des lettres, chiffres, espaces ou tirets";
    }
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) return;

    try {
      const payload = {
        name: colocForm.name.trim(),
        isActive: colocForm.isActive,
      };
      console.log("Sending coloc payload:", payload);
      const response = await api.post("/api/colocs", payload);
      setColocs([...colocs, response.data]);
      setColocForm({ name: "", isActive: true });
      setIsColocModalOpen(false);
      setFormErrors({});
    } catch (err) {
      console.error("Error response:", err.response);
      setError(
        err.response?.data.error || "Erreur lors de l’ajout du colocataire."
      );
    }
  };

  const handleFactureSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    const amount = parseFloat(factureForm.amount);
    if (!factureForm.type) {
      errors.type = "Le type de facture est requis";
    } else if (!["EAUX", "ELECTRICITE", "TOUTENSEMBLE"].includes(factureForm.type)) {
      errors.type = "Type invalide. Choisissez EAUX, ELECTRICITE ou TOUTENSEMBLE";
    }
    if (!factureForm.amount || isNaN(amount) || amount <= 0) {
      errors.amount = "Le montant doit être supérieur à 0";
    }
    if (!factureForm.startDate) {
      errors.startDate = "La date de début est requise";
    }
    if (
      factureForm.endDate &&
      new Date(factureForm.endDate) < new Date(factureForm.startDate)
    ) {
      errors.endDate = "La date de fin doit être après la date de début";
    }
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) return;

    try {
      const payload = {
        type: factureForm.type,
        amount,
        startDate: factureForm.startDate,
        endDate: factureForm.endDate || null,
        createdBy: user?.id || null,
      };
      console.log("Sending facture payload:", payload);
      let response;
      if (factureForm.id) {
        response = await api.put(`/api/factures/${factureForm.id}`, payload);
        setFactures(factures.map((f) => (f.id === factureForm.id ? response.data : f)));
        setIsEditFactureModalOpen(false);
      } else {
        response = await api.post("/api/factures", payload);
        setFactures([...factures, response.data]);
        setIsFactureModalOpen(false);
      }
      setFactureForm({ id: null, type: "", amount: "", startDate: "", endDate: "", createdBy: null });
      setFormErrors({});
    } catch (err) {
      console.error("Error response:", err.response);
      setError(
        err.response?.data.error || "Erreur lors de l’ajout ou de la mise à jour de la facture."
      );
    }
  };

  const handleContributionSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!contributionForm.factureId) {
      errors.factureId = "La facture est requise";
    }
    if (!contributionForm.colocId) {
      errors.colocId = "Le colocataire est requis";
    }
    if (!contributionForm.startDate) {
      errors.startDate = "La date de début est requise";
    }
    if (
      contributionForm.endDate &&
      new Date(contributionForm.endDate) < new Date(contributionForm.startDate)
    ) {
      errors.endDate = "La date de fin doit être après la date de début";
    }

    const selectedFacture = factures.find((f) => f.id === parseInt(contributionForm.factureId));
    if (selectedFacture && selectedFacture.endDate && contributionForm.endDate) {
      try {
        const contributionEndDate = new Date(contributionForm.endDate);
        const factureEndDate = new Date(selectedFacture.endDate);
        if (contributionEndDate > factureEndDate) {
          errors.endDate = "La date de fin de la contribution ne peut pas être postérieure à la date de fin de la facture";
        }
      } catch (err) {
        errors.endDate = "Format de date invalide";
      }
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const endDate = contributionForm.endDate || (selectedFacture?.endDate || null);
      let response;
      if (contributionForm.id) {
        const contributionPayload = {
          factureId: contributionForm.factureId,
          colocId: contributionForm.colocId,
          startDate: contributionForm.startDate,
          endDate: endDate,
          amount: 0,
        };
        console.log("Sending contribution update payload:", contributionPayload);
        response = await api.put(`/api/contributions/${contributionForm.id}`, contributionPayload);
        await api.post(`/api/factures/${contributionForm.factureId}/distribute`);
        const contributionsResponse = await api.get("/api/contributions");
        setContributions(contributionsResponse.data);
        setIsEditContributionModalOpen(false);
      } else {
        const payload = {
          [contributionForm.colocId]: [
            contributionForm.startDate,
            endDate,
          ],
        };
        console.log("Sending contribution create payload:", payload);
        response = await api.post(`/api/factures/${contributionForm.factureId}/contributions`, payload);
        const contributionsResponse = await api.get("/api/contributions");
        setContributions(contributionsResponse.data);
        setIsContributionModalOpen(false);
      }
      setContributionForm({ id: null, factureId: "", colocId: "", startDate: "", endDate: "" });
      setFormErrors({});
      setError("");
    } catch (err) {
      console.error("Error response:", err.response);
      setError(
        err.response?.data.error || "Erreur lors de l’ajout ou de la mise à jour de la contribution."
      );
    }
  };

  const handleUserUpdateSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    // Validation du nom d'utilisateur
    if (!userForm.username.trim()) {
      errors.username = "Le nom d'utilisateur est requis";
    } else if (userForm.username.length > 50) {
      errors.username = "Le nom d'utilisateur ne peut pas dépasser 50 caractères";
    } else if (!/^[a-zA-Z0-9_-]+$/.test(userForm.username)) {
      errors.username = "Le nom d'utilisateur ne peut contenir que des lettres, chiffres, tirets ou underscores";
    }

    // Validation du mot de passe (si fourni)
    if (userForm.password) {
      if (userForm.password.length < 8) {
        errors.password = "Le mot de passe doit contenir au moins 8 caractères";
      } else if (!/(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(userForm.password)) {
        errors.password = "Le mot de passe doit contenir au moins une majuscule, un chiffre et un caractère spécial";
      }
    }

    // Validation du rôle
    if (!userForm.role) {
      errors.role = "Le rôle est requis";
    } else if (!["ADMIN", "USER"].includes(userForm.role)) {
      errors.role = "Rôle invalide. Choisissez ADMIN ou USER";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const payload = {
        username: userForm.username.trim(),
        ...(userForm.password && { password: userForm.password }), // Inclure seulement si fourni
        role: userForm.role,
      };
      console.log("Sending user update payload:", payload);
      await api.put(`/api/users/${userForm.id}`, payload);
      // Mettre à jour le contexte utilisateur (facultatif)
      setUserForm({ id: user?.id, username: user?.username, password: "", role: user?.role });
      setIsUserUpdateModalOpen(false);
      setFormErrors({});
      setError("");
      alert("Profil mis à jour avec succès.");
    } catch (err) {
      console.error("Error response:", err.response);
      setError(
        err.response?.data.error || "Erreur lors de la mise à jour du profil."
      );
    }
  };

  const handleDeleteFacture = async (factureId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette facture ?")) return;
    try {
      await api.delete(`/api/factures/${factureId}`);
      setFactures(factures.filter((f) => f.id !== factureId));
      setContributions(contributions.filter((c) => c.factureId !== factureId));
      setError("");
    } catch (err) {
      console.error("Error response:", err.response);
      setError(
        err.response?.data.error || "Erreur lors de la suppression de la facture."
      );
    }
  };

  const handleDeleteContribution = async (contributionId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette contribution ?")) return;
    try {
      await api.delete(`/api/contributions/${contributionId}`);
      setContributions(contributions.filter((c) => c.id !== contributionId));
      setError("");
    } catch (err) {
      console.error("Error response:", err.response);
      setError(
        err.response?.data.error || "Erreur lors de la suppression de la contribution."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 flex">
      <Sidebar
        onAddColoc={() => setIsColocModalOpen(true)}
        onAddFacture={() => setIsFactureModalOpen(true)}
        onAddContribution={() => setIsContributionModalOpen(true)}
      />
      <MainContent
        colocs={colocs}
        factures={factures}
        contributions={contributions}
        error={error}
        isLoading={isLoading}
        isColocModalOpen={isColocModalOpen}
        isFactureModalOpen={isFactureModalOpen}
        isContributionModalOpen={isContributionModalOpen}
        isEditFactureModalOpen={isEditFactureModalOpen}
        isEditContributionModalOpen={isEditContributionModalOpen}
        isUserUpdateModalOpen={isUserUpdateModalOpen}
        colocForm={colocForm}
        factureForm={factureForm}
        contributionForm={contributionForm}
        userForm={userForm}
        formErrors={formErrors}
        setColocForm={setColocForm}
        setFactureForm={setFactureForm}
        setContributionForm={setContributionForm}
        setUserForm={setUserForm}
        setFormErrors={setFormErrors}
        setIsColocModalOpen={setIsColocModalOpen}
        setIsFactureModalOpen={setIsFactureModalOpen}
        setIsContributionModalOpen={setIsContributionModalOpen}
        setIsEditFactureModalOpen={setIsEditFactureModalOpen}
        setIsEditContributionModalOpen={setIsEditContributionModalOpen}
        setIsUserUpdateModalOpen={setIsUserUpdateModalOpen}
        handleColocSubmit={handleColocSubmit}
        handleFactureSubmit={handleFactureSubmit}
        handleContributionSubmit={handleContributionSubmit}
        handleUserUpdateSubmit={handleUserUpdateSubmit}
        handleDeleteFacture={handleDeleteFacture}
        handleDeleteContribution={handleDeleteContribution}
        handleLogout={handleLogout}
        setContributions={setContributions}
      />
    </div>
  );
};

export default Dashboard;