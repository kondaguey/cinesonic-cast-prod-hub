import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileSignature,
  Clapperboard,
  FileText,
} from "lucide-react";

// --- 1. CORE COMPONENTS (5 Files) ---
import Login from "./components/Login";
import DashboardStats from "./components/DashboardStats";
import Sidebar from "./components/Sidebar";
import ProjectHeader from "./components/ProjectHeader";
import ProductionView from "./components/ProductionView"; // Logistics & Kickoff Form

// --- 2. TAB COMPONENTS (4 Files) ---
import CastingTab from "./components/tabs/CastingTab";
import ScheduleTab from "./components/tabs/ScheduleTab";
import ContractsTab from "./components/tabs/ContractsTab";
import ProductionHub from "./components/tabs/ProductionHub"; // Workflow & Roster

// --- 3. UTILITIES (2 Files) ---
import { runCreativeMatch } from "./utils/matchmaker";
import { checkSchedule } from "./utils/scheduler";

// ⚠️ API CONFIGURATION
const API_URL =
  "https://script.google.com/macros/s/AKfycbwxBvfUbD15G6jXamHs87q_yP4wFXo7wsLlebORsM69QaDVuIBDDCP39uV6hMbBJ9mo/exec";
const META_STATUSES = [
  "NEW",
  "NEGOTIATING",
  "CASTING",
  "IN PRODUCTION",
  "COMPLETE",
];

function App() {
  // --- STATE ---
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("cinesonic_user")) || null
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("casting");
  const [selectedProject, setSelectedProject] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");

  const [projects, setProjects] = useState([]);
  const [roles, setRoles] = useState([]);
  const [roster, setRoster] = useState([]);

  const [matchResults, setMatchResults] = useState({});

  // --- INITIALIZATION ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}?op=init`);
      setProjects(res.data.active || []);
      setRoles(res.data.roles || []);
      setRoster(res.data.roster || []);
      setLoading(false);
    } catch (error) {
      console.error("Error loading data:", error);
      alert("Error loading data.");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  // --- HANDLERS ---
  const handleLogin = (u) => {
    localStorage.setItem("cinesonic_user", JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    localStorage.removeItem("cinesonic_user");
    setUser(null);
  };

  // Helper: Get Contract JSON safely
  const getContractStatus = () => {
    if (!selectedProject) return {};
    try {
      const val = selectedProject["Contract Data"];
      return typeof val === "object" ? val : JSON.parse(val || "{}");
    } catch (e) {
      return {};
    }
  };

  // Helper: Update local state and main project list simultaneously
  const updateField = (field, value) => {
    setSelectedProject((prev) => ({ ...prev, [field]: value }));
    setProjects((prev) =>
      prev.map((p) =>
        p["Project ID"] === selectedProject["Project ID"]
          ? { ...p, [field]: value }
          : p
      )
    );
  };

  // --- SAVE FUNCTION ---
  const saveProject = async () => {
    if (!selectedProject) return;
    setSaving(true);

    const payload = {
      op: "save_project",
      id: selectedProject["Project ID"],
      title: selectedProject["Title"],
      date1: selectedProject["Start Date 1"],
      date2: selectedProject["Start Date 2"],
      date3: selectedProject["Start Date 3"],
      qc_status: selectedProject["QC Status"],
      status: selectedProject["Status"],

      crew: {
        coordinator: selectedProject["Coordinator"],
        coord_email: selectedProject["Coordinator Email"],
        engineer: selectedProject["Engineer"],
        eng_email: selectedProject["Engineer Email"],
        prep: selectedProject["Script Prep"],
        prep_email: selectedProject["Script Prep Email"],
        proofer: selectedProject["Proofer"],
        proofer_email: selectedProject["Proofer Email"],
      },
      talent: {
        A: selectedProject["Talent A"],
        A_email: selectedProject["Talent A Email"],
        B: selectedProject["Talent B"],
        B_email: selectedProject["Talent B Email"],
        C: selectedProject["Talent C"],
        C_email: selectedProject["Talent C Email"],
        D: selectedProject["Talent D"],
        D_email: selectedProject["Talent D Email"],
      },
      backup: {
        A: selectedProject["Backup A"] || "",
        A_email: selectedProject["Backup A Email"] || "",
        B: selectedProject["Backup B"] || "",
        B_email: selectedProject["Backup B Email"] || "",
        C: selectedProject["Backup C"] || "",
        C_email: selectedProject["Backup C Email"] || "",
        D: selectedProject["Backup D"] || "",
        D_email: selectedProject["Backup D Email"] || "",
      },
      contracts: getContractStatus(),
    };

    try {
      await axios.post(API_URL, JSON.stringify(payload));
      alert("Project Saved Successfully!");
    } catch (e) {
      alert("Error saving: " + e.message);
    }
    setSaving(false);
  };

  // --- PREPARE PROPS ---

  const filteredProjects = projects.filter((p) => {
    // 1. "All" shows everything
    if (filterStatus === "All") return true;

    // 2. Normalize status
    const pStatus = p["Status"] ? String(p["Status"]).toUpperCase().trim() : "";

    // 3. ROBUST "NEW" FILTER (The Catch-All)
    if (filterStatus === "NEW") {
      // If it says "NEW", OR if it's blank, OR if it's not one of the other known statuses... show it.
      const otherStatuses = [
        "NEGOTIATING",
        "CASTING",
        "IN PRODUCTION",
        "COMPLETE",
      ];
      return (
        pStatus === "NEW" || pStatus === "" || !otherStatuses.includes(pStatus)
      );
    }

    // 4. Standard Exact Match for other tabs
    return pStatus === filterStatus;
  });

  const projectRoles = selectedProject
    ? roles.filter(
        (r) => String(r["Project ID"]) === String(selectedProject["Project ID"])
      )
    : [];

  // --- RENDER ---
  // ⚠️ FIX: Pass apiUrl so Login can check the database
  if (!user) return <Login onLogin={handleLogin} apiUrl={API_URL} />;

  return (
    <div className="min-h-screen bg-[#020014] text-white font-sans flex h-screen overflow-hidden">
      {/* 1. SIDEBAR COMPONENT */}
      <Sidebar
        user={user}
        projects={filteredProjects}
        selectedProject={selectedProject}
        onSelectProject={(p) => {
          setSelectedProject(p);
          setActiveTab("casting"); // Default tab when switching projects
        }}
        onLogout={handleLogout}
        onDashboardClick={() => {
          setSelectedProject(null);
          setFilterStatus("All");
        }}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        metaStatuses={META_STATUSES}
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden relative bg-[#020014]">
        {selectedProject ? (
          <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-gold/20">
            {/* 2. PROJECT HEADER COMPONENT */}
            <ProjectHeader
              project={selectedProject}
              saveProject={saveProject}
              saving={saving}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              updateField={updateField}
              metaStatuses={META_STATUSES}
              // Tab Definitions
              tabs={[
                { id: "casting", label: "Casting", icon: Users },
                { id: "crew", label: "Schedule", icon: Calendar },
                { id: "contracts", label: "Contracts", icon: FileSignature },
                { id: "logistics", label: "Logistics", icon: FileText }, // Uses ProductionView
                { id: "production", label: "Workflow", icon: Clapperboard }, // Uses ProductionHub
              ]}
            />

            {/* --- TAB CONTENT --- */}

            {/* 3. CASTING TAB */}
            {activeTab === "casting" && (
              <CastingTab
                project={selectedProject}
                roles={projectRoles}
                roster={roster}
                updateField={updateField}
                matchResults={matchResults}
                setMatchResults={setMatchResults}
                runCreativeMatch={runCreativeMatch} // Pass util
              />
            )}

            {/* 4. SCHEDULE TAB */}
            {activeTab === "crew" && (
              <ScheduleTab
                project={selectedProject}
                roles={projectRoles}
                roster={roster}
                checkSchedule={checkSchedule} // Pass util
              />
            )}

            {/* 5. CONTRACTS TAB */}
            {activeTab === "contracts" && (
              <ContractsTab
                project={selectedProject}
                roles={projectRoles}
                updateField={updateField}
              />
            )}

            {/* 6. PRODUCTION VIEW (Logistics/Form) */}
            {activeTab === "logistics" && (
              <ProductionView
                project={selectedProject}
                updateField={updateField}
                roster={roster}
              />
            )}

            {/* 7. PRODUCTION HUB (Workflow/Progress) */}
            {activeTab === "production" && (
              <ProductionHub
                project={selectedProject}
                updateField={updateField}
              />
            )}
          </div>
        ) : (
          // 8. DASHBOARD STATS VIEW
          <div className="flex-1 p-8 overflow-y-auto">
            <header className="mb-12">
              <h2 className="text-3xl font-serif font-bold text-white mb-2">
                Studio Overview
              </h2>
            </header>
            <DashboardStats data={projects} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
