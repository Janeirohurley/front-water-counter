import React, { useState } from "react";
import api from "../../services/api";
import {
  FaEdit,
  FaTrash,
  FaList,
  FaPlus,
  FaCalculator,
  FaSave,
  FaTimes,
  FaUserEdit,
} from "react-icons/fa";

const MainContent = ({
  colocs,
  factures,
  contributions,
  error,
  isLoading,
  isColocModalOpen,
  isFactureModalOpen,
  isContributionModalOpen,
  isEditFactureModalOpen,
  isEditContributionModalOpen,
  isUserUpdateModalOpen, // Changé de isAdminUpdateModalOpen
  colocForm,
  factureForm,
  contributionForm,
  userForm, // Changé de adminForm
  formErrors,
  setColocForm,
  setFactureForm,
  setContributionForm,
  setUserForm, // Changé de setAdminForm
  setFormErrors,
  setIsColocModalOpen,
  setIsFactureModalOpen,
  setIsContributionModalOpen,
  setIsEditFactureModalOpen,
  setIsEditContributionModalOpen,
  setIsUserUpdateModalOpen, // Changé de setIsAdminUpdateModalOpen
  handleColocSubmit,
  handleFactureSubmit,
  handleContributionSubmit,
  handleUserUpdateSubmit, // Changé de handleAdminUpdateSubmit
  handleDeleteFacture,
  handleDeleteContribution,
  handleLogout,
  setContributions,
}) => {
  const [expandedFactureId, setExpandedFactureId] = useState(null);
  const [distribution, setDistribution] = useState(null);

  const toggleFactureContributions = (factureId) => {
    setExpandedFactureId(expandedFactureId === factureId ? null : factureId);
  };

  const handleCalculateDistribution = async (factureId) => {
    try {
      const response = await api.get(`/api/factures/${factureId}/distribution`);
      console.log("Distribution response:", response.data);
      setDistribution({ factureId, data: response.data });
    } catch (err) {
      console.error("Distribution error:", err.response);
      alert(err.response?.data.error || "Erreur lors du calcul de la répartition.");
    }
  };

  const handleApplyDistribution = async (factureId) => {
    try {
      await api.post(`/api/factures/${factureId}/distribute`);
      const contributionsResponse = await api.get("/api/contributions");
      setContributions(contributionsResponse.data);
      alert("Répartition appliquée avec succès.");
      setDistribution(null);
    } catch (err) {
      console.error("Apply distribution error:", err.response);
      alert(err.response?.data.error || "Erreur lors de l’application de la répartition.");
    }
  };

  const handleEditFacture = (facture) => {
    setFactureForm({
      id: facture.id,
      type: facture.type,
      amount: facture.amount,
      startDate: facture.startDate,
      endDate: facture.endDate || "",
      createdBy: facture.createdBy || null,
    });
    setIsEditFactureModalOpen(true);
  };

  const handleEditContribution = (contribution) => {
    setContributionForm({
      id: contribution.id,
      factureId: contribution.factureId,
      colocId: contribution.colocId,
      startDate: contribution.startDate,
      endDate: contribution.endDate || "",
    });
    setIsEditContributionModalOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md p-4 flex justify-between items-center animate-fade-in">
        <h1 className="text-xl font-semibold text-gray-800">
          Tableau de bord Admin
        </h1>
        <div className="flex items-center space-x-4">
          <span className="text-gray-600">Bonjour, Admin</span>
          <button
            onClick={() => setIsUserUpdateModalOpen(true)}
            className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
            title="Modifier mon profil"
          >
            <FaUserEdit className="mr-2" /> Profil
          </button>
          <button
            onClick={handleLogout}
            className="py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-300 flex items-center"
            title="Déconnexion"
          >
            <FaTimes className="mr-2" /> Déconnexion
          </button>
        </div>
      </header>

      {/* Main Section */}
      <main className="flex-1 p-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 animate-shake">
            {error}
          </div>
        )}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <svg
              className="animate-spin h-8 w-8 text-blue-600"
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
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-in">
              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800">
                  Colocataires
                </h3>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {colocs.length}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800">
                  Factures récentes
                </h3>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {
                    factures.filter((f) => new Date(f.endDate || new Date()) >= new Date())
                      .length
                  }
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800">
                  Total Factures
                </h3>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {factures.length}
                </p>
              </div>
            </div>

            {/* Colocs List */}
            <div
              className="bg-white p-6 rounded-xl shadow-lg animate-slide-in"
              style={{ animationDelay: "0.1s" }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Colocataires
                </h3>
                <button
                  onClick={() => setIsColocModalOpen(true)}
                  className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                  title="Ajouter un colocataire"
                >
                  <FaPlus className="mr-2" /> Ajouter
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b">
                      <th className="py-2 px-4 text-gray-600">Nom</th>
                      <th className="py-2 px-4 text-gray-600">Actif</th>
                      <th className="py-2 px-4 text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {colocs.map((coloc) => (
                      <tr key={coloc.id} className="border-b hover:bg-gray-50">
                        <td className="py-2 px-4">{coloc.name}</td>
                        <td className="py-2 px-4">
                          {coloc.isActive ? "Oui" : "Non"}
                        </td>
                        <td className="py-2 px-4">
                          <button className="text-blue-600 hover:underline">
                            Voir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Factures List */}
            <div
              className="bg-white p-6 rounded-xl shadow-lg animate-slide-in"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Factures
                </h3>
                <button
                  onClick={() => setIsFactureModalOpen(true)}
                  className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                  title="Ajouter une facture"
                >
                  <FaPlus className="mr-2" /> Ajouter
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b">
                      <th className="py-2 px-4 text-gray-600">Type</th>
                      <th className="py-2 px-4 text-gray-600">Montant</th>
                      <th className="py-2 px-4 text-gray-600">Période début</th>
                      <th className="py-2 px-4 text-gray-600">Période fin</th>
                      <th className="py-2 px-4 text-gray-600">Créé par</th>
                      <th className="py-2 px-4 text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {factures.map((facture) => (
                      <React.Fragment key={facture.id}>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="py-2 px-4">{facture.type}</td>
                          <td className="py-2 px-4">{facture.amount} €</td>
                          <td className="py-2 px-4">
                            {facture.startDate || "-"}
                          </td>
                          <td className="py-2 px-4">
                            {facture.endDate || "-"}
                          </td>
                          <td className="py-2 px-4">{facture.createdBy || "-"}</td>
                          <td className="py-2 px-4 flex space-x-2">
                            <button
                              onClick={() => handleEditFacture(facture)}
                              className="text-yellow-600 hover:text-yellow-800"
                              title="Modifier la facture"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => handleDeleteFacture(facture.id)}
                              className="text-red-600 hover:text-red-800"
                              title="Supprimer la facture"
                            >
                              <FaTrash />
                            </button>
                            <button
                              onClick={() =>
                                toggleFactureContributions(facture.id)
                              }
                              className="text-blue-600 hover:text-blue-800"
                              title={
                                expandedFactureId === facture.id
                                  ? "Masquer les contributions"
                                  : "Voir les contributions"
                              }
                            >
                              <FaList />
                            </button>
                            <button
                              onClick={() => {
                                setContributionForm({
                                  ...contributionForm,
                                  factureId: facture.id,
                                });
                                setIsContributionModalOpen(true);
                              }}
                              className="text-green-600 hover:text-green-800"
                              title="Ajouter une contribution"
                            >
                              <FaPlus />
                            </button>
                            <button
                              onClick={() => handleCalculateDistribution(facture.id)}
                              className="text-purple-600 hover:text-purple-800"
                              title="Calculer la répartition"
                            >
                              <FaCalculator />
                            </button>
                          </td>
                        </tr>
                        {expandedFactureId === facture.id && (
                          <tr>
                            <td colSpan="6" className="py-2 px-4 bg-gray-50">
                              <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                  <thead>
                                    <tr className="border-b">
                                      <th className="py-2 px-4 text-gray-600">
                                        Colocataire
                                      </th>
                                      <th className="py-2 px-4 text-gray-600">
                                        Montant
                                      </th>
                                      <th className="py-2 px-4 text-gray-600">
                                        Date début
                                      </th>
                                      <th className="py-2 px-4 text-gray-600">
                                        Date fin
                                      </th>
                                      <th className="py-2 px-4 text-gray-600">
                                        Actions
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {contributions
                                      .filter((c) => c.factureId === facture.id)
                                      .map((contribution) => (
                                        <tr
                                          key={contribution.id}
                                          className="border-b"
                                        >
                                          <td className="py-2 px-4">
                                            {colocs.find(
                                              (coloc) =>
                                                coloc.id === contribution.colocId
                                            )?.name || contribution.colocId}
                                          </td>
                                          <td className="py-2 px-4">
                                            {contribution.amount} €
                                          </td>
                                          <td className="py-2 px-4">
                                            {contribution.startDate || "-"}
                                          </td>
                                          <td className="py-2 px-4">
                                            {contribution.endDate || "-"}
                                          </td>
                                          <td className="py-2 px-4 flex space-x-2">
                                            <button
                                              onClick={() => handleEditContribution(contribution)}
                                              className="text-yellow-600 hover:text-yellow-800"
                                              title="Modifier la contribution"
                                            >
                                              <FaEdit />
                                            </button>
                                            <button
                                              onClick={() => handleDeleteContribution(contribution.id)}
                                              className="text-red-600 hover:text-red-800"
                                              title="Supprimer la contribution"
                                            >
                                              <FaTrash />
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                  </tbody>
                                </table>
                                {distribution && distribution.factureId === facture.id && (
                                  <div className="mt-4">
                                    <h4 className="text-md font-semibold text-gray-800">
                                      Répartition Calculée
                                    </h4>
                                    <table className="w-full text-left mt-2">
                                      <thead>
                                        <tr className="border-b">
                                          <th className="py-2 px-4 text-gray-600">
                                            Colocataire
                                          </th>
                                          <th className="py-2 px-4 text-gray-600">
                                            Montant
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {Object.entries(distribution.data).map(([colocId, amount]) => (
                                          <tr key={colocId} className="border-b">
                                            <td className="py-2 px-4">
                                              {colocs.find(
                                                (coloc) => coloc.id === parseInt(colocId)
                                              )?.name || colocId}
                                            </td>
                                            <td className="py-2 px-4">
                                              {amount.toFixed(2)} €
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                    <button
                                      onClick={() => handleApplyDistribution(facture.id)}
                                      className="mt-4 py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-300 flex items-center"
                                      title="Appliquer la répartition"
                                    >
                                      <FaSave className="mr-2" /> Appliquer Répartition
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Modal Coloc */}
        {isColocModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md animate-modal-in">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Ajouter un Colocataire
              </h3>
              <form onSubmit={handleColocSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nom
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={colocForm.name}
                    onChange={(e) =>
                      setColocForm({ ...colocForm, name: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.name ? "border-red-500" : "border-gray-200"
                    }`}
                    placeholder="Jean Dupont"
                  />
                  {formErrors.name && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.name}
                    </p>
                  )}
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="isActive"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Actif
                  </label>
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={colocForm.isActive}
                    onChange={(e) =>
                      setColocForm({ ...colocForm, isActive: e.target.checked })
                    }
                    className="h-5 w-5 text-blue-600 focus:ring-blue-400"
                  />
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsColocModalOpen(false)}
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-all duration-300 flex items-center"
                    title="Annuler"
                  >
                    <FaTimes className="mr-2" /> Annuler
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                    title="Ajouter le colocataire"
                  >
                    <FaSave className="mr-2" /> Ajouter
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Facture (Add) */}
        {isFactureModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md animate-modal-in">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Ajouter une Facture
              </h3>
              <form onSubmit={handleFactureSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="type"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Type
                  </label>
                  <select
                    id="type"
                    value={factureForm.type}
                    onChange={(e) =>
                      setFactureForm({ ...factureForm, type: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.type ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <option value="">Sélectionner un type</option>
                    <option value="EAUX">Eaux</option>
                    <option value="ELECTRICITE">Électricité</option>
                    <option value="TOUTENSEMBLE">Tout Ensemble</option>
                  </select>
                  {formErrors.type && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.type}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="amount"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Montant (€)
                  </label>
                  <input
                    type="number"
                    id="amount"
                    value={factureForm.amount}
                    onChange={(e) =>
                      setFactureForm({ ...factureForm, amount: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.amount ? "border-red-500" : "border-gray-200"
                    }`}
                    placeholder="150.50"
                    step="0.01"
                  />
                  {formErrors.amount && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.amount}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="startDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Début de période
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={factureForm.startDate}
                    onChange={(e) =>
                      setFactureForm({
                        ...factureForm,
                        startDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.startDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.startDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.startDate}
                    </p>
                  )}
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="endDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Fin de période (optionnel)
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={factureForm.endDate}
                    onChange={(e) =>
                      setFactureForm({
                        ...factureForm,
                        endDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.endDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.endDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.endDate}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsFactureModalOpen(false)}
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-all duration-300 flex items-center"
                    title="Annuler"
                  >
                    <FaTimes className="mr-2" /> Annuler
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                    title="Ajouter la facture"
                  >
                    <FaSave className="mr-2" /> Ajouter
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Facture (Edit) */}
        {isEditFactureModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md animate-modal-in">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Modifier une Facture
              </h3>
              <form onSubmit={handleFactureSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="type"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Type
                  </label>
                  <select
                    id="type"
                    value={factureForm.type}
                    onChange={(e) =>
                      setFactureForm({ ...factureForm, type: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.type ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <option value="">Sélectionner un type</option>
                    <option value="EAUX">Eaux</option>
                    <option value="ELECTRICITE">Électricité</option>
                    <option value="TOUTENSEMBLE">Tout Ensemble</option>
                  </select>
                  {formErrors.type && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.type}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="amount"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Montant (€)
                  </label>
                  <input
                    type="number"
                    id="amount"
                    value={factureForm.amount}
                    onChange={(e) =>
                      setFactureForm({ ...factureForm, amount: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.amount ? "border-red-500" : "border-gray-200"
                    }`}
                    placeholder="150.50"
                    step="0.01"
                  />
                  {formErrors.amount && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.amount}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="startDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Début de période
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={factureForm.startDate}
                    onChange={(e) =>
                      setFactureForm({
                        ...factureForm,
                        startDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.startDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.startDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.startDate}
                    </p>
                  )}
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="endDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Fin de période (optionnel)
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={factureForm.endDate}
                    onChange={(e) =>
                      setFactureForm({
                        ...factureForm,
                        endDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.endDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.endDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.endDate}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsEditFactureModalOpen(false)}
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-all duration-300 flex items-center"
                    title="Annuler"
                  >
                    <FaTimes className="mr-2" /> Annuler
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                    title="Mettre à jour la facture"
                  >
                    <FaSave className="mr-2" /> Mettre à jour
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Contribution (Add) */}
        {isContributionModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md animate-modal-in">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Ajouter une Contribution
              </h3>
              <form onSubmit={handleContributionSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="factureId"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Facture
                  </label>
                  <select
                    id="factureId"
                    value={contributionForm.factureId}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        factureId: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.factureId ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <option value="">Sélectionner une facture</option>
                    {factures.map((facture) => (
                      <option key={facture.id} value={facture.id}>
                        {facture.type} - {facture.startDate} à{" "}
                        {facture.endDate || "En cours"}
                      </option>
                    ))}
                  </select>
                  {formErrors.factureId && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.factureId}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="colocId"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Colocataire
                  </label>
                  <select
                    id="colocId"
                    value={contributionForm.colocId}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        colocId: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.colocId ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <option value="">Sélectionner un colocataire</option>
                    {colocs
                      .filter((coloc) => coloc.isActive)
                      .map((coloc) => (
                        <option key={coloc.id} value={coloc.id}>
                          {coloc.name}
                        </option>
                      ))}
                  </select>
                  {formErrors.colocId && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.colocId}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="startDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Date de début
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={contributionForm.startDate}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        startDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.startDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.startDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.startDate}
                    </p>
                  )}
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="endDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Date de fin (optionnel)
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={contributionForm.endDate}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        endDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.endDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.endDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.endDate}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsContributionModalOpen(false)}
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-all duration-300 flex items-center"
                    title="Annuler"
                  >
                    <FaTimes className="mr-2" /> Annuler
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                    title="Ajouter la contribution"
                  >
                    <FaSave className="mr-2" /> Ajouter
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Contribution (Edit) */}
        {isEditContributionModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md animate-modal-in">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Modifier une Contribution
              </h3>
              <form onSubmit={handleContributionSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="factureId"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Facture
                  </label>
                  <select
                    id="factureId"
                    value={contributionForm.factureId}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        factureId: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.factureId ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <option value="">Sélectionner une facture</option>
                    {factures.map((facture) => (
                      <option key={facture.id} value={facture.id}>
                        {facture.type} - {facture.startDate} à{" "}
                        {facture.endDate || "En cours"}
                      </option>
                    ))}
                  </select>
                  {formErrors.factureId && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.factureId}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="colocId"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Colocataire
                  </label>
                  <select
                    id="colocId"
                    value={contributionForm.colocId}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        colocId: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.colocId ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <option value="">Sélectionner un colocataire</option>
                    {colocs
                      .filter((coloc) => coloc.isActive)
                      .map((coloc) => (
                        <option key={coloc.id} value={coloc.id}>
                          {coloc.name}
                        </option>
                      ))}
                  </select>
                  {formErrors.colocId && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.colocId}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="startDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Date de début
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={contributionForm.startDate}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        startDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.startDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.startDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.startDate}
                    </p>
                  )}
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="endDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Date de fin (optionnel)
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={contributionForm.endDate}
                    onChange={(e) =>
                      setContributionForm({
                        ...contributionForm,
                        endDate: e.target.value,
                      })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.endDate ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.endDate && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.endDate}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsEditContributionModalOpen(false)}
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-all duration-300 flex items-center"
                    title="Annuler"
                  >
                    <FaTimes className="mr-2" /> Annuler
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                    title="Mettre à jour la contribution"
                  >
                    <FaSave className="mr-2" /> Mettre à jour
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal User Update */}
        {isUserUpdateModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md animate-modal-in">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Modifier mon profil
              </h3>
              <form onSubmit={handleUserUpdateSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="username"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nom d'utilisateur
                  </label>
                  <input
                    type="text"
                    id="username"
                    value={userForm.username}
                    onChange={(e) =>
                      setUserForm({ ...userForm, username: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.username ? "border-red-500" : "border-gray-200"
                    }`}
                    placeholder="Nom d'utilisateur"
                  />
                  {formErrors.username && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.username}
                    </p>
                  )}
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nouveau mot de passe (optionnel)
                  </label>
                  <input
                    type="password"
                    id="password"
                    value={userForm.password}
                    onChange={(e) =>
                      setUserForm({ ...userForm, password: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.password ? "border-red-500" : "border-gray-200"
                    }`}
                    placeholder="Laissez vide pour ne pas modifier"
                  />
                  {formErrors.password && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.password}
                    </p>
                  )}
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="role"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Rôle
                  </label>
                  <select
                    id="role"
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm({ ...userForm, role: e.target.value })
                    }
                    className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      formErrors.role ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <option value="">Sélectionner un rôle</option>
                    <option value="ADMIN">Admin</option>
                    <option value="USER">Utilisateur</option>
                  </select>
                  {formErrors.role && (
                    <p className="text-red-500 text-sm mt-1 animate-shake">
                      {formErrors.role}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsUserUpdateModalOpen(false)}
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-all duration-300 flex items-center"
                    title="Annuler"
                  >
                    <FaTimes className="mr-2" /> Annuler
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
                    title="Mettre à jour le profil"
                  >
                    <FaSave className="mr-2" /> Mettre à jour
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MainContent;