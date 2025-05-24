
import React from "react";
import { FaUserPlus, FaFileInvoice, FaMoneyBill } from "react-icons/fa";

const Sidebar = ({ onAddColoc, onAddFacture, onAddContribution }) => {
  return (
    <aside className="w-64 bg-white shadow-md p-6 flex flex-col space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Menu</h2>
      <button
        onClick={onAddColoc}
        className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
        title="Ajouter un colocataire"
      >
        <FaUserPlus className="mr-2" /> Ajouter Colocataire
      </button>
      <button
        onClick={onAddFacture}
        className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
        title="Ajouter une facture"
      >
        <FaFileInvoice className="mr-2" /> Ajouter Facture
      </button>
      <button
        onClick={onAddContribution}
        className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center"
        title="Ajouter une contribution"
      >
        <FaMoneyBill className="mr-2" /> Ajouter Contribution
      </button>
    </aside>
  );
};

export default Sidebar;
