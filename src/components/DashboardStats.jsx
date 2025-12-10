import React from "react";
import { PieChart, Activity } from "lucide-react";

const DashboardStats = ({ projects, roster }) => {
  const totalProjects = projects.length;
  // Count 'New' + 'Casting' + 'Pre-Production' as Active/Yellow
  const activeCount = projects.filter((p) =>
    ["New", "Casting", "Pre-Production"].includes(p["Status"])
  ).length;
  const prodCount = projects.filter(
    (p) => p["Status"] === "In Production"
  ).length;
  const postCount = projects.filter((p) =>
    ["Post-Production", "Complete"].includes(p["Status"])
  ).length;

  const totalActors = roster.length;
  const unionActors = roster.filter((r) =>
    String(r["Union"] || "").includes("SAG")
  ).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-pulse-once">
      <div className="bg-midnight/50 border border-gold/20 p-6 rounded-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Activity className="w-16 h-16 text-gold" />
        </div>
        <div className="text-gray-400 text-xs uppercase tracking-widest mb-2">
          Total Pipeline
        </div>
        <div className="text-4xl font-serif font-bold text-white">
          {totalProjects}
        </div>
      </div>

      <div className="bg-midnight/50 border border-gold/20 p-6 rounded-xl flex flex-col justify-between">
        <div className="flex justify-between items-center mb-4">
          <div className="text-gray-400 text-xs uppercase tracking-widest">
            Project Flow
          </div>
          <PieChart className="w-4 h-4 text-gold opacity-50" />
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[10px] uppercase text-gray-500 mb-1">
              <span>Casting</span> <span>{activeCount}</span>
            </div>
            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-yellow-500 h-full"
                style={{
                  width: `${
                    totalProjects ? (activeCount / totalProjects) * 100 : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] uppercase text-gray-500 mb-1">
              <span>Production</span> <span>{prodCount}</span>
            </div>
            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-red-500 h-full"
                style={{
                  width: `${
                    totalProjects ? (prodCount / totalProjects) * 100 : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-midnight/50 border border-gold/20 p-6 rounded-xl">
        <div className="text-gray-400 text-xs uppercase tracking-widest mb-2">
          Talent Pool
        </div>
        <div className="flex items-end gap-2">
          <div className="text-4xl font-serif font-bold text-white">
            {totalActors}
          </div>
          <div className="text-sm text-gray-500 mb-1">Voices</div>
        </div>
        <div className="mt-4 flex gap-2">
          <span className="bg-white/5 px-2 py-1 rounded text-[10px] text-gray-400 border border-white/5">
            {unionActors} Union
          </span>
          <span className="bg-white/5 px-2 py-1 rounded text-[10px] text-gray-400 border border-white/5">
            {totalActors - unionActors} Non-Union
          </span>
        </div>
      </div>
    </div>
  );
};
export default DashboardStats;
