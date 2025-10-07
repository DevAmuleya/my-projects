import React, { useState } from "react";
import AboutPanel from "./AboutPanel";
import Header from "./Header";

function AgentCard({ title, description, icon }) {
  const [expanded, setExpanded] = useState(false);
  const MAX_LENGTH = 60;
  const shouldTruncate = description.length > MAX_LENGTH;
  const displayText = expanded ? description : description.slice(0, MAX_LENGTH) + (shouldTruncate ? "..." : "");
  return (
    <div className="flex flex-col items-center justify-between p-4 bg-white rounded-xl shadow-md border text-center hover:shadow-lg hover:-translate-y-1 transition min-w-[200px] h-[220px]">
      <h2 className="text-lg font-semibold">{icon} {title}</h2>
      <p className="text-sm text-gray-600">{displayText}</p>
      {shouldTruncate && (
        <button onClick={() => setExpanded(!expanded)} className="mt-2 text-xs font-medium text-[#fa4516] hover:underline">
          {expanded ? "Read Less" : "Read More"}
        </button>
      )}
    </div>
  );
}

export default function LandingPage({ onStartChat }) {
  const [aboutVisible, setAboutVisible] = useState(false);
  const agents = [
    { title: "General Agent", description: "Security questions and guidance for company-wide cybersecurity and compliance best practices.", icon: "🔍" },
    { title: "BlackDuck Agent", description: "SCA vulnerability information with open-source dependency scanning and license compliance checks.", icon: "🐛" },
    { title: "Nessus Agent", description: "Asset vulnerability scanning with advanced coverage across network, cloud, and container environments.", icon: "🔒" },
    { title: "Vulnerability Coordinator", description: "Routes queries to appropriate agents, manages escalation workflows, and ensures proper vulnerability remediation tracking.", icon: "🎯" },
  ];

  return (
    <div className="grid grid-rows-[auto_1fr_auto] h-full min-h-0 min-w-0 overflow-hidden">
      {/* header fixed */}
      <div className="row-start-1 row-end-2 sticky top-0 z-10">
        <Header onAboutClick={() => setAboutVisible(true)} />
      </div>

      {/* content scrollable */}
      <div className="row-start-2 row-end-3 min-h-0 overflow-y-auto pt-6 px-6 pb-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900"><span className="w-12 h-12">🛡️</span> Security Vulnerability Assistant</h2>
          <span className="text-sm text-gray-500">by Cornerstone OnDemand</span>
          <h3 className="mt-4 text-xl font-semibold text-gray-800">
            <span className="text-lg">👋 Welcome</span> to Security Vulnerability Assistant
          </h3>
          <p className="text-gray-600 mt-2 max-w-xl mx-auto">
            Your intelligent Security assistant powered by Cornerstone OnDemand. Ask questions about CVEs, vulnerabilities, and security information.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl mx-auto">
          {agents.map((a, i) => <AgentCard key={i} {...a} />)}
        </div>
      </div>

      {/* footer fixed */}
      <div className="row-start-3 row-end-4 sticky bottom-0 bg-gray-50 p-4 flex justify-center -translate-y-10">
        <button
          onClick={onStartChat}
          className="flex items-center gap-2 bg-[#fa4516] text-white px-6 py-3 rounded-lg font-medium shadow hover:opacity-90 transition"
        >
          💬 Start New Chat
        </button>
      </div>

      {aboutVisible && <AboutPanel onClose={() => setAboutVisible(false)} />}
    </div>
  );
}
