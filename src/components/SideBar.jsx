import React from "react";
import { LogOut, LayoutDashboard, Filter } from "lucide-react";

const Sidebar = ({
  user,
  projects,
  selectedProject,
  onSelectProject,
  onLogout,
  onDashboardClick,
  filterStatus,
  setFilterStatus,
  metaStatuses,
}) => {
  // EXTRACT FIRST NAME HERE
  const firstName = user?.name ? user.name.split(" ")[0] : "User";

  return (
    <div className="w-72 bg-midnight border-r border-gold/20 flex flex-col shrink-0 z-20 shadow-2xl">
      {/* 1. USER HEADER */}
      <div className="p-6 border-b border-gold/20 flex justify-between items-center bg-midnight">
        <div>
          <h1 className="text-gold font-serif font-bold text-xl tracking-wider">
            CINESONIC
          </h1>
          {/* UPDATED GREETING */}
          <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">
            Hello, {firstName}
          </p>
        </div>
        <button onClick={onLogout}>
          <LogOut className="w-4 h-4 text-gray-500 hover:text-white" />
        </button>
      </div>

      {/* 2. DASHBOARD BUTTON */}
      <div className="p-4 border-b border-white/10">
        <button
          onClick={onDashboardClick}
          className={`w-full py-2 rounded font-bold uppercase tracking-widest text-xs transition flex items-center justify-center gap-2 ${
            !selectedProject
              ? "bg-gold text-midnight shadow-glow"
              : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" /> Studio Dashboard
        </button>
      </div>

      {/* 3. FILTER BAR */}
      <div className="p-4 bg-black/40 border-b border-white/10">
        <label className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
          <Filter className="w-3 h-3 text-gold" /> Filter Projects
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterStatus("All")}
            className={`px-3 py-1 rounded text-[10px] uppercase font-bold border transition ${
              filterStatus === "All"
                ? "bg-white text-midnight border-white"
                : "text-gray-500 border-white/10 hover:border-white/30"
            }`}
          >
            All
          </button>
          {metaStatuses.map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1 rounded text-[10px] uppercase font-bold border transition ${
                filterStatus === status
                  ? "bg-gold text-midnight border-gold"
                  : "text-gray-500 border-white/10 hover:border-white/30"
              }`}
            >
              {status === "IN PRODUCTION" ? "PROD" : status}
            </button>
          ))}
        </div>
      </div>

      {/* 4. SCROLLABLE PROJECT LIST */}
      <div className="flex-1 overflow-y-auto bg-midnight scrollbar-thin scrollbar-thumb-gold/20 p-4">
        <div className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mb-3">
          Projects ({projects.length})
        </div>
        <div className="space-y-1">
          {projects.map((p, idx) => (
            <button
              key={idx}
              onClick={() => onSelectProject(p)}
              className={`w-full text-left p-3 rounded text-sm transition-all border group ${
                selectedProject &&
                selectedProject["Project ID"] === p["Project ID"]
                  ? "bg-gold/10 border-gold text-white"
                  : "border-transparent text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <div className="font-bold truncate group-hover:text-gold transition">
                {p["Title"] || "Untitled"}
              </div>
              <div className="text-[10px] opacity-60 flex justify-between mt-1">
                <span>{p["Project ID"]}</span>
                <span
                  className={`px-1.5 rounded ${
                    p["Status"] === "COMPLETE"
                      ? "text-green-400 bg-green-400/10"
                      : "text-yellow-400 bg-yellow-400/10"
                  }`}
                >
                  {p["Status"] || "NEW"}
                </span>
              </div>
            </button>
          ))}
          {projects.length === 0 && (
            <div className="text-center text-xs text-gray-600 py-4 italic">
              No projects in this view.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
