import React from "react";
import {
  Save,
  ChevronDown,
  Users,
  Calendar,
  FileSignature,
  Clapperboard,
} from "lucide-react";

const META_STATUSES = [
  "NEW",
  "NEGOTIATING",
  "CASTING",
  "IN PRODUCTION",
  "COMPLETE",
];

const ProjectHeader = ({
  selectedProject,
  updateField,
  saveProject,
  saving,
  activeTab,
  setActiveTab,
}) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return "TBD";
    const d = new Date(dateStr);
    return isNaN(d) ? dateStr : d.toLocaleDateString();
  };

  return (
    <header className="mb-8 border-b border-white/10 pb-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <span className="text-gold text-xs font-bold uppercase tracking-widest mb-2 block">
            Active Production
          </span>

          <div className="flex items-center gap-4 mb-2">
            <h2 className="text-3xl font-serif font-bold text-white">
              {selectedProject["Title"]}
            </h2>

            {/* MANUAL META STATUS DROPDOWN */}
            <div className="relative group">
              <select
                value={selectedProject["Status"] || "NEW"}
                onChange={(e) => updateField("Status", e.target.value)}
                className="appearance-none bg-white/10 hover:bg-white/20 border border-white/20 rounded-full pl-4 pr-8 py-1 text-[10px] font-bold uppercase tracking-widest text-gold cursor-pointer outline-none focus:border-gold transition"
              >
                {META_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-gold absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="text-xs text-gray-400 flex gap-4">
            <span>ID: {selectedProject["Project ID"]}</span>
          </div>

          {/* DATE OPTIONS (READ ONLY) */}
          <div className="flex gap-4 mt-4 bg-white/5 p-3 rounded-lg border border-white/10 w-fit">
            {[1, 2, 3].map((num) => (
              <div
                key={num}
                className="border-r border-white/10 pr-4 last:border-0"
              >
                <label className="text-[9px] text-gray-500 uppercase tracking-widest font-bold block mb-1">
                  Start Option {num}
                </label>
                <div className="text-xs font-mono text-gold">
                  {formatDate(selectedProject[`Start Date ${num}`])}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={saveProject}
          disabled={saving}
          className="flex items-center gap-2 bg-gradient-to-r from-gold to-gold-light hover:to-white text-midnight font-bold px-8 py-3 rounded shadow-glow uppercase text-xs tracking-widest transition transform hover:scale-105"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex gap-8">
        {[
          { id: "casting", label: "Casting", icon: Users },
          { id: "crew", label: "Schedule", icon: Calendar },
          { id: "contracts", label: "Contracts & Crew", icon: FileSignature },
          { id: "production", label: "Production Hub", icon: Clapperboard },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
              activeTab === tab.id
                ? "border-gold text-gold"
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
};

export default ProjectHeader;
