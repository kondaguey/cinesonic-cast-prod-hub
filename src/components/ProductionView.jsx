import React from "react";
import { Mail, Calendar, FileText, CheckCircle, User } from "lucide-react";

const ProductionView = ({ project, updateField, roster }) => {
  // 1. Mailto Generator
  const generateKickoffEmail = () => {
    const subject = `PRODUCTION KICKOFF: ${project["Title"]} (${project["Project ID"]})`;
    const body = `Hi Team,%0D%0A%0D%0AWe are officially moving into production.%0D%0A%0D%0ASTART: ${project["Start Date"]}%0D%0AEND: ${project["End Date"]}%0D%0A%0D%0AENGINEER: ${project["Engineer"]}%0D%0ACOORDINATOR: ${project["Coordinator"]}%0D%0A%0D%0APlease confirm receipt.`;
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* TOP ROW: LOGISTICS & COMMS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* A. LOGISTICS CARD */}
        <div className="lg:col-span-2 bg-midnight border border-white/10 rounded-xl p-6 shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition">
            <FileText className="w-32 h-32 text-gold" />
          </div>

          <h3 className="text-white font-bold text-lg mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gold" /> Production Logistics
          </h3>

          {/* Date Row */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">
                Start Date
              </label>
              <input
                type="date"
                value={
                  project["Start Date"]
                    ? new Date(project["Start Date"])
                        .toISOString()
                        .split("T")[0]
                    : ""
                }
                onChange={(e) => updateField("Start Date", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:border-gold outline-none transition"
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">
                End Date
              </label>
              <input
                type="date"
                value={
                  project["End Date"]
                    ? new Date(project["End Date"]).toISOString().split("T")[0]
                    : ""
                }
                onChange={(e) => updateField("End Date", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:border-gold outline-none transition"
              />
            </div>
          </div>

          {/* Crew Grid */}
          <div className="grid grid-cols-2 gap-4">
            {["Coordinator", "Script Prep", "Engineer", "Proofer"].map(
              (role) => (
                <div key={role}>
                  <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">
                    {role}
                  </label>
                  <input
                    type="text"
                    value={project[role] || ""}
                    onChange={(e) => updateField(role, e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:border-gold outline-none placeholder-gray-600 transition"
                    placeholder="Unassigned"
                  />
                </div>
              )
            )}
          </div>
        </div>

        {/* B. COMMS HUB */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex flex-col h-full">
          <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-gold" /> Comms Hub
          </h3>

          <div className="flex-1 space-y-3 mb-4 overflow-y-auto max-h-[200px] scrollbar-thin scrollbar-thumb-gold/20 pr-2">
            <div className="bg-green-500/10 border border-green-500/20 p-3 rounded text-xs">
              <div className="flex justify-between mb-1">
                <span className="text-green-400 font-bold">System</span>
                <span className="text-gray-500 text-[10px]">Today</span>
              </div>
              <p className="text-gray-300">Project moved to Production.</p>
            </div>

            {/* Dynamic Status Log based on assignments */}
            {project["Talent A"] && (
              <div className="bg-white/5 border border-white/10 p-3 rounded text-xs">
                <span className="text-gold font-bold block mb-1">
                  Casting Update
                </span>
                <p className="text-gray-400">
                  Talent A ({project["Talent A"]}) is booked.
                </p>
              </div>
            )}
          </div>

          <button
            onClick={generateKickoffEmail}
            className="w-full bg-gold hover:bg-white text-midnight font-bold py-3 rounded uppercase tracking-widest text-xs transition flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4" /> Draft Kickoff
          </button>
        </div>
      </div>

      {/* C. LOCKED ROSTER */}
      <div className="bg-midnight border border-white/10 rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-6 flex items-center gap-2">
          <User className="w-5 h-5 text-gold" /> Locked Roster
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {["Talent A", "Talent B", "Talent C", "Talent D"].map((key) => {
            const actorName = project[key];
            if (!actorName) return null;

            // Find actor details in roster
            const details = roster.find((r) => r["Name"] === actorName);

            return (
              <div
                key={key}
                className="bg-white/5 border border-gold/30 p-4 rounded flex items-center gap-3 hover:bg-gold/5 transition"
              >
                <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold shrink-0">
                  {actorName.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <div className="text-[10px] text-green-400 uppercase font-bold flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Confirmed
                  </div>
                  <div className="font-bold text-white text-sm truncate">
                    {actorName}
                  </div>
                  <div className="text-[10px] text-gray-500 truncate">
                    {details?.["Email"] || "No Email on File"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductionView;
