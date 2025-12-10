import React from "react";
import { BarChart, Users, Clock, AlertTriangle } from "lucide-react";

const DashboardStats = ({ data }) => {
  // 🛡️ SAFETY CHECK: If data is missing or not an array, default to empty
  const safeData = Array.isArray(data) ? data : [];

  // 1. Calculate Stats
  const totalProjects = safeData.length;
  const inProduction = safeData.filter(
    (p) => p.Status === "IN PRODUCTION"
  ).length;
  const inCasting = safeData.filter((p) => p.Status === "CASTING").length;

  // Example: Find projects passing deadline (mock logic)
  const urgentCount = safeData.filter((p) => {
    if (!p["End Date"]) return false;
    const end = new Date(p["End Date"]);
    const now = new Date();
    return end < now && p.Status !== "COMPLETE";
  }).length;

  // 2. Stat Card Component
  const StatCard = ({ icon: Icon, label, value, color, sub }) => (
    <div className="bg-midnight border border-white/10 p-5 rounded-xl shadow-lg flex items-center gap-4 hover:bg-white/5 transition group">
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center bg-${color}-500/20 text-${color}-400 group-hover:text-white transition`}
      >
        <Icon size={24} />
      </div>
      <div>
        <h4 className="text-gray-400 text-xs uppercase tracking-wider">
          {label}
        </h4>
        <div className="text-2xl font-bold text-white">{value}</div>
        {sub && <div className="text-[10px] text-gray-500 mt-1">{sub}</div>}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in-down">
      {/* Card 1: Total Active */}
      <StatCard
        icon={BarChart}
        label="Total Active"
        value={totalProjects}
        color="blue"
        sub="Projects in pipeline"
      />

      {/* Card 2: Casting */}
      <StatCard
        icon={Users}
        label="In Casting"
        value={inCasting}
        color="purple"
        sub="Awaiting talent lock"
      />

      {/* Card 3: Production */}
      <StatCard
        icon={Clock}
        label="In Production"
        value={inProduction}
        color="green"
        sub="Logistics active"
      />

      {/* Card 4: Urgent / Alerts */}
      <StatCard
        icon={AlertTriangle}
        label="Urgent"
        value={urgentCount}
        color="gold"
        sub="Past due or unassigned"
      />
    </div>
  );
};

export default DashboardStats;
