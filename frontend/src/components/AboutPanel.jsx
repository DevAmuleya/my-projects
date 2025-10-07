import React, { useState, useEffect } from "react";
import { InformationCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";

export default function AboutPanel({ onClose }) {
  const [visible, setVisible] = useState(false);

  // Trigger the slide-in animation on mount
  useEffect(() => {
    setVisible(true);

    // Close AboutPanel if user clicks anywhere outside
    const handleOutsideClick = (e) => {
      const panel = document.getElementById("about-panel");
      if (panel && !panel.contains(e.target)) {
        handleClose();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Smooth slide-out before unmount
  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300); // wait for animation to finish
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-end">
      {/* Panel content */}
      <div
        id="about-panel"
        className={`w-80 bg-white h-full shadow-xl p-6 overflow-y-auto relative transform transition-transform duration-300 ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Close button */}
        <div className="w-full flex items-center justify-between px-4 py-3 bg-gray-200 border-b border-gray-300 mb-6">
            {/* About button */}
            <button className="flex items-center gap-2 text-gray-600 hover:text-[#fa4516] transition">
                <InformationCircleIcon className="w-8 h-8" />
                <span className="font-medium">About</span>
            </button>

            {/* Close button */}
           <button
                onClick={handleClose}
                className="w-10 h-10 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition"
            >
                <XMarkIcon className="w-8 h-8" />
            </button>
        </div>

        <p className="text-sm text-gray-700 mb-4">
          This chat interface connects you with specialized security agents:
        </p>

        {/* Agents Section */}
        <h3 className="font-semibold mb-2">Available Agents:</h3>
        <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
          <li>🔍 <strong>General Agent:</strong> Security questions and guidance</li>
          <li>🐛 <strong>BlackDuck Agent:</strong> SCA vulnerability information</li>
          <li>🔒 <strong>Nessus Agent:</strong> Asset vulnerability scanning</li>
          <li>🎯 <strong>Vulnerability Coordinator:</strong> Routes queries to appropriate agents</li>
        </ul>

        {/* Example Queries */}
        <h3 className="font-semibold mt-4 mb-2">Example Queries:</h3>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>"What is CVE-2024-1234?"</li>
          <li>"Show me projects affected by CVE-2023-5678"</li>
          <li>"List assets vulnerable to CVE-2024-9999"</li>
          <li>"Help me understand this security vulnerability"</li>
        </ul>
      </div>
    </div>
  );
}
