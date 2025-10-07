import { InformationCircleIcon } from "@heroicons/react/24/outline";

export default function Header({ onAboutClick }) {
  return (
    <div className="flex items-center justify-between px-6 py-2 bg-white border-b border-gray-200 sticky top-0 z-10">
      {/* Left side: Title */}
      <h1 className="text-lg font-bold text-gray-800">
        🛡️ Security Vulnerability Assistant
      </h1>

      {/* Right side: About button with tooltip */}
      <div className="relative group">
        <button
          onClick={onAboutClick}
          className="text-gray-600 hover:text-[#fa4516] transition"
        >
          <InformationCircleIcon className="w-10 h-10" />
        </button>
        {/* Tooltip */}
        <span className="absolute right-0 top-full mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[#fa4516] text-white text-xs font-medium px-2 py-1 rounded shadow">
          About
        </span>
      </div>
    </div>
  );
}
