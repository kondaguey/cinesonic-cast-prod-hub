import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Users,
  Calendar,
  FileSignature,
  Clapperboard,
  FileText,
  Sun,
  Moon,
} from "lucide-react";

// --- 1. CORE COMPONENTS ---
import Login from "./components/Login";
import DashboardStats from "./components/DashboardStats";
import Sidebar from "./components/Sidebar";
import ProjectHeader from "./components/ProjectHeader";
import ProductionView from "./components/ProductionView";

// --- 2. NEW PAGES ---
import TalentManager from "./components/TalentManager";

// --- 3. TAB COMPONENTS ---
import CastingTab from "./components/tabs/CastingTab";
import ScheduleTab from "./components/tabs/ScheduleTab";
import ContractsTab from "./components/tabs/ContractsTab";
import ProductionHub from "./components/tabs/ProductionHub";

// --- 4. UTILITIES ---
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

  // Theme State
  const [theme, setTheme] = useState("dark");

  // Navigation State
  const [activeTab, setActiveTab] = useState("casting");
  const [selectedProject, setSelectedProject] = useState(null);
  const [viewMode, setViewMode] = useState("dashboard"); // 'dashboard', 'roster', 'reports'
  const [filterStatus, setFilterStatus] = useState("All");

  // Data State
  const [projects, setProjects] = useState([]);
  const [roles, setRoles] = useState([]);
  const [roster, setRoster] = useState([]);

  const [matchResults, setMatchResults] = useState({});

  // --- THEME EFFECT ---
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // --- INITIALIZATION ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}?op=init`);
      const rawProjects = res.data.active || [];

      // PROCESS PROJECTS
      const processedProjects = rawProjects.map((p) => {
        let contractData = {};
        try {
          contractData = JSON.parse(p["Contract Data"] || "{}");
        } catch (e) {}

        return {
          ...p,
          "Start Date": contractData.confirmed_start_date || "",
          "End Date": contractData.confirmed_end_date || "",
        };
      });

      console.log("🔥 DATABASE LOADED:", processedProjects);
      setProjects(processedProjects);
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

  // Central Navigation Handler
  const handleNavigate = (mode, payload = null) => {
    if (mode === "project") {
      setSelectedProject(payload);
      setViewMode("project");
      setActiveTab("casting"); // Reset tab
    } else {
      setSelectedProject(null);
      setViewMode(mode);
    }
  };

  const getContractStatus = () => {
    if (!selectedProject) return {};
    try {
      const val = selectedProject["Contract Data"];
      return typeof val === "object" ? val : JSON.parse(val || "{}");
    } catch (e) {
      return {};
    }
  };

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

    const currentContracts = getContractStatus();
    const updatedContracts = {
      ...currentContracts,
      confirmed_start_date: selectedProject["Start Date"],
      confirmed_end_date: selectedProject["End Date"],
    };

    const payload = {
      op: "save_project",
      id: selectedProject["Project ID"],
      title: selectedProject["Title"],
      // Force Columns
      start_date: selectedProject["Start Date"],
      end_date: selectedProject["End Date"],

      date1: selectedProject["Start Date 1"],
      date2: selectedProject["Start Date 2"],
      date3: selectedProject["Start Date 3"],
      qc_status: selectedProject["QC Status"],
      status: selectedProject["Status"],
      crew: {
        coordinator: selectedProject["Coordinator"],
        coord_email: selectedProject["Coordinator Email"],
        prep: selectedProject["Script Prep"],
        prep_email: selectedProject["Script Prep Email"],
        engineer: selectedProject["Engineer"],
        eng_email: selectedProject["Engineer Email"],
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
      contracts: updatedContracts,
    };

    try {
      const res = await axios.post(API_URL, JSON.stringify(payload));
      if (res.data.status === "success") {
        alert("Project Saved Successfully!");
      } else {
        alert("Save failed: " + (res.data.message || "Unknown Error"));
      }
    } catch (e) {
      console.error(e);
      alert("Network Error: Could not save.");
    }
    setSaving(false);
  };

  const filteredProjects = projects.filter((p) => {
    if (filterStatus === "All") return true;
    const pStatus = p["Status"] ? String(p["Status"]).toUpperCase().trim() : "";
    if (filterStatus === "NEW") {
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
    return pStatus === filterStatus;
  });

  const projectRoles = selectedProject
    ? roles.filter(
        (r) => String(r["Project ID"]) === String(selectedProject["Project ID"])
      )
    : [];

  // --- RENDER ---
  if (!user) return <Login onLogin={handleLogin} apiUrl={API_URL} />;

  return (
    <div className="min-h-screen flex h-screen overflow-hidden transition-colors duration-300">
      {/* THEME TOGGLE BUTTON */}
      <button
        onClick={toggleTheme}
        className="fixed bottom-4 left-4 z-50 p-3 rounded-full bg-gold text-midnight shadow-lg hover:scale-110 transition-transform"
      >
        {theme === "dark" ? (
          <Sun className="w-6 h-6" />
        ) : (
          <Moon className="w-6 h-6" />
        )}
      </button>

      {/* 1. SIDEBAR */}
      <Sidebar
        user={user}
        projects={filteredProjects}
        selectedProject={selectedProject}
        onSelectProject={(p) => handleNavigate("project", p)}
        onLogout={handleLogout}
        onDashboardClick={() => {
          handleNavigate("dashboard");
          setFilterStatus("All");
        }}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        metaStatuses={META_STATUSES}
      />

      {/* 2. MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* VIEW 1: SELECTED PROJECT */}
        {selectedProject ? (
          <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-gold/20">
            <ProjectHeader
              project={selectedProject}
              saveProject={saveProject}
              saving={saving}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              updateField={updateField}
              metaStatuses={META_STATUSES}
              tabs={[
                { id: "casting", label: "Casting", icon: Users },
                { id: "crew", label: "Schedule", icon: Calendar },
                { id: "contracts", label: "Contracts", icon: FileSignature },
                { id: "logistics", label: "Logistics", icon: FileText },
                { id: "production", label: "Workflow", icon: Clapperboard },
              ]}
            />

            {activeTab === "casting" && (
              <CastingTab
                project={selectedProject}
                roles={projectRoles}
                roster={roster}
                updateField={updateField}
                matchResults={matchResults}
                setMatchResults={setMatchResults}
                runCreativeMatch={runCreativeMatch}
              />
            )}
            {activeTab === "crew" && (
              <ScheduleTab
                project={selectedProject}
                roles={projectRoles}
                roster={roster}
                checkSchedule={checkSchedule}
              />
            )}
            {activeTab === "contracts" && (
              <ContractsTab
                project={selectedProject}
                roles={projectRoles}
                updateField={updateField}
              />
            )}
            {activeTab === "logistics" && (
              <ProductionView
                project={selectedProject}
                updateField={updateField}
                roster={roster}
              />
            )}
            {activeTab === "production" && (
              <ProductionHub
                project={selectedProject}
                updateField={updateField}
              />
            )}
          </div>
        ) : (
          // VIEW 2: DASHBOARD / ROSTER / REPORTS
          <div className="flex-1 p-8 overflow-y-auto">
            {viewMode === "dashboard" && (
              <>
                <header className="mb-12">
                  <h2 className="text-3xl font-serif font-bold text-[var(--text-main)] mb-2">
                    Studio Overview
                  </h2>
                </header>
                <DashboardStats
                  data={projects}
                  onNavigate={handleNavigate} // Pass navigation handler
                />
              </>
            )}

            {viewMode === "roster" && (
              <TalentManager
                data={roster}
                onBack={() => handleNavigate("dashboard")}
              />
            )}

            {viewMode === "reports" && <Reports />}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
