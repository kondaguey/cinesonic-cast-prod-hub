import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  RefreshCw,
  Save,
  LogOut,
  Calendar,
  Clapperboard,
  Users,
  Play,
  Filter,
  CheckCircle,
  XCircle,
  AlertTriangle,
  LayoutDashboard,
  FileSignature,
  Lock,
  Mail,
  Check,
  Edit2,
  ChevronRight,
  ChevronDown, // Added for the dropdown arrow
} from "lucide-react";

// COMPONENTS
import Login from "./components/Login";
import DashboardStats from "./components/DashboardStats";

// UTILS
import { runCreativeMatch } from "./utils/matchmaker";
import { checkSchedule } from "./utils/scheduler";

// ⚠️ PASTE YOUR API URL HERE
const API_URL =
  "https://script.google.com/macros/s/AKfycbz6-2UHXpQYQGAPG_ft4xHcu4m-T4HrelZzA5dfwM_kIjx5NKa_prlVPT0Dy1A61zQb/exec";

// 1. NEW META STATUSES (Column W)
const META_STATUSES = [
  "NEW",
  "NEGOTIATING",
  "CASTING",
  "IN PRODUCTION",
  "COMPLETE",
];

// 2. SUB-STEPS (Stored inside JSON)
const PROGRESS_STEPS = [
  "Cast and Crew Confirmed",
  "Pre-production",
  "Recording",
  "CRX",
  "Post Production",
  "Complete",
  "Awaiting Payment",
  "Paid",
];

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("cinesonic_user")) || null
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // STATE: FILTERING & VIEW
  const [activeTab, setActiveTab] = useState("casting");
  const [selectedProject, setSelectedProject] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");

  // STATE: DATA
  const [projects, setProjects] = useState([]);
  const [roles, setRoles] = useState([]);
  const [roster, setRoster] = useState([]);

  // STATE: MATCHING RESULTS
  const [matchResults, setMatchResults] = useState({});

  // CONSTANT: DURATION FOR CHECKS
  const PROJECT_DURATION_DAYS = 5;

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
      alert("Error loading data. Check console.");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleLogin = (u) => {
    localStorage.setItem("cinesonic_user", JSON.stringify(u));
    setUser(u);
  };
  const handleLogout = () => {
    localStorage.removeItem("cinesonic_user");
    setUser(null);
  };

  // --- HELPER: HANDLE CONTRACT JSON ---
  const getContractStatus = () => {
    if (!selectedProject) return {};
    try {
      const val = selectedProject["Contract Data"];
      if (typeof val === "object") return val;
      return JSON.parse(val || "{}");
    } catch (e) {
      return {};
    }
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
      status: selectedProject["Status"], // Uses the new META Status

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
      contracts: getContractStatus(), // Includes production_step now
    };

    try {
      await axios.post(API_URL, JSON.stringify(payload));
      const updatedProjects = projects.map((p) =>
        p["Project ID"] === selectedProject["Project ID"] ? selectedProject : p
      );
      setProjects(updatedProjects);
      alert("Project Saved Successfully!");
    } catch (e) {
      alert("Error saving: " + e.message);
    }
    setSaving(false);
  };

  // --- UPDATE FIELD ---
  const updateField = (field, value) => {
    setSelectedProject((prev) => {
      const updated = { ...prev, [field]: value };
      return updated;
    });
    setProjects((prevProjects) =>
      prevProjects.map((p) =>
        p["Project ID"] === selectedProject["Project ID"]
          ? { ...p, [field]: value }
          : p
      )
    );
  };

  // --- UPDATE CONTRACT STATUS (OR JSON KEY) ---
  const updateContract = (key, value) => {
    const currentContracts = getContractStatus();
    const newContracts = { ...currentContracts, [key]: value };
    updateField("Contract Data", newContracts);

    // If unchecking a role boolean, clear the field
    if (value === false && !key.includes("step")) {
      updateField(key, "");
    }
  };

  // --- ASSIGN ACTOR ---
  const assignActor = (actorName, roleIndex, type = "primary") => {
    const primaryKeys = ["Talent A", "Talent B", "Talent C", "Talent D"];
    const backupKeys = ["Backup A", "Backup B", "Backup C", "Backup D"];

    const field =
      type === "primary" ? primaryKeys[roleIndex] : backupKeys[roleIndex];
    const emailField = field + " Email";

    const currentValue = selectedProject[field];

    if (currentValue === actorName) {
      updateField(field, "");
      updateField(emailField, "");
    } else {
      const actorData = roster.find((r) => r.name === actorName);
      const actorEmail = actorData ? actorData.email : "";
      updateField(field, actorName);
      updateField(emailField, actorEmail);
    }
  };

  const handleRunMatch = (role, index) => {
    const results = runCreativeMatch(role, roster);
    setMatchResults((prev) => ({ ...prev, [index]: results }));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "TBD";
    const d = new Date(dateStr);
    return isNaN(d) ? dateStr : d.toLocaleDateString();
  };

  // --- EMAIL HELPERS ---
  const handleEmailIndividual = (email) => {
    if (!email) return alert("No email address found.");
    window.location.href = `mailto:${email}`;
  };

  const handleEmailTeam = () => {
    const contractStatus = getContractStatus();
    let emails = [];
    const crewKeys = ["Coordinator", "Script Prep", "Engineer", "Proofer"];
    crewKeys.forEach((k) => {
      if (contractStatus[k] === true && selectedProject[`${k} Email`]) {
        emails.push(selectedProject[`${k} Email`]);
      }
    });
    ["Talent A", "Talent B", "Talent C", "Talent D"].forEach((k) => {
      if (contractStatus[k] === true && selectedProject[`${k} Email`]) {
        emails.push(selectedProject[`${k} Email`]);
      }
    });
    if (emails.length === 0)
      return alert("No accepted team members with emails found.");
    window.location.href = `mailto:?bcc=${emails.join(
      ","
    )}&subject=Project Update: ${selectedProject["Title"]}`;
  };

  // --- FILTERING ---
  const filteredProjects = projects.filter((p) => {
    if (filterStatus === "All") return true;
    return p["Status"] === filterStatus;
  });

  if (!user) return <Login onLogin={handleLogin} />;

  const projectRoles = selectedProject
    ? roles.filter(
        (r) => String(r["Project ID"]) === String(selectedProject["Project ID"])
      )
    : [];

  const dateOptions = selectedProject
    ? [
        { label: "Option 1", date: selectedProject["Start Date 1"] },
        { label: "Option 2", date: selectedProject["Start Date 2"] },
        { label: "Option 3", date: selectedProject["Start Date 3"] },
      ]
    : [];

  const contractStatus = getContractStatus();

  // Retrieve the current sub-step from JSON, default to first step
  const currentProductionStep =
    contractStatus.production_step || PROGRESS_STEPS[0];

  return (
    <div className="min-h-screen bg-[#020014] text-white font-sans flex h-screen overflow-hidden">
      {/* SIDEBAR */}
      <div className="w-72 bg-midnight border-r border-gold/20 flex flex-col shrink-0 z-20 shadow-2xl">
        <div className="p-6 border-b border-gold/20 flex justify-between items-center bg-midnight">
          <div>
            <h1 className="text-gold font-serif font-bold text-xl tracking-wider">
              CINESONIC
            </h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">
              Hello, {user.name}
            </p>
          </div>
          <button onClick={handleLogout}>
            <LogOut className="w-4 h-4 text-gray-500 hover:text-white" />
          </button>
        </div>

        {/* DASHBOARD BUTTON */}
        <div className="p-4 border-b border-white/10">
          <button
            onClick={() => {
              setSelectedProject(null);
              setFilterStatus("All");
            }}
            className={`w-full py-2 rounded font-bold uppercase tracking-widest text-xs transition flex items-center justify-center gap-2 ${
              !selectedProject
                ? "bg-gold text-midnight shadow-glow"
                : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Studio Dashboard
          </button>
        </div>

        {/* ✅ COMPACT FILTER BAR */}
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
            {META_STATUSES.map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded text-[10px] uppercase font-bold border transition ${
                  filterStatus === status
                    ? "bg-gold text-midnight border-gold"
                    : "text-gray-500 border-white/10 hover:border-white/30"
                }`}
              >
                {/* Abbreviate IN PRODUCTION for space if needed, or keep full */}
                {status === "IN PRODUCTION" ? "PROD" : status}
              </button>
            ))}
          </div>
        </div>

        {/* PROJECT LIST SCROLL AREA */}
        <div className="flex-1 overflow-y-auto bg-midnight scrollbar-thin scrollbar-thumb-gold/20 p-4">
          <div className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mb-3">
            Projects ({filteredProjects.length})
          </div>
          <div className="space-y-1">
            {filteredProjects.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedProject(p);
                  setActiveTab("casting");
                }}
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
            {filteredProjects.length === 0 && (
              <div className="text-center text-xs text-gray-600 py-4 italic">
                No projects in this view.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative bg-[#020014]">
        {selectedProject ? (
          <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-gold/20">
            {/* HEADER */}
            <header className="mb-8 border-b border-white/10 pb-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-gold text-xs font-bold uppercase tracking-widest mb-2 block">
                    Active Production
                  </span>

                  {/* ✅ TITLE & MANUAL STATUS DROPDOWN */}
                  <div className="flex items-center gap-4 mb-2">
                    <h2 className="text-3xl font-serif font-bold text-white">
                      {selectedProject["Title"]}
                    </h2>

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

                  {/* DATE OPTIONS READ-ONLY */}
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

              {/* TABS */}
              <div className="flex gap-8">
                <button
                  onClick={() => setActiveTab("casting")}
                  className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
                    activeTab === "casting"
                      ? "border-gold text-gold"
                      : "border-transparent text-gray-500 hover:text-gray-300"
                  }`}
                >
                  <Users className="w-4 h-4" /> Casting
                </button>
                <button
                  onClick={() => setActiveTab("crew")}
                  className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
                    activeTab === "crew"
                      ? "border-gold text-gold"
                      : "border-transparent text-gray-500 hover:text-gray-300"
                  }`}
                >
                  <Calendar className="w-4 h-4" /> Schedule
                </button>
                <button
                  onClick={() => setActiveTab("contracts")}
                  className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
                    activeTab === "contracts"
                      ? "border-gold text-gold"
                      : "border-transparent text-gray-500 hover:text-gray-300"
                  }`}
                >
                  <FileSignature className="w-4 h-4" /> Contracts & Crew
                </button>
                <button
                  onClick={() => setActiveTab("production")}
                  className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
                    activeTab === "production"
                      ? "border-gold text-gold"
                      : "border-transparent text-gray-500 hover:text-gray-300"
                  }`}
                >
                  <Clapperboard className="w-4 h-4" /> Production Hub
                </button>
              </div>
            </header>

            {/* --- TAB: CASTING --- */}
            {activeTab === "casting" && (
              <div className="space-y-6 pb-20 animate-fade-in">
                {projectRoles.map((role, rIdx) => {
                  const matches = matchResults[rIdx] || [];
                  const keys = ["Talent A", "Talent B", "Talent C", "Talent D"];
                  const currentActor = selectedProject[keys[rIdx]];
                  const backupKey = `Backup ${["A", "B", "C", "D"][rIdx]}`;
                  const currentBackup = selectedProject[backupKey];

                  return (
                    <div
                      key={rIdx}
                      className="bg-[#0A0A1F] border border-white/10 rounded-xl overflow-hidden shadow-lg hover:border-white/20 transition"
                    >
                      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-white/5 to-transparent">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-lg">
                            {rIdx + 1}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-3">
                              {role["Character Name"]}
                            </h3>
                            <div className="text-xs text-gray-400 font-mono mt-0.5 flex gap-2">
                              <span className="bg-white/10 px-2 py-0.5 rounded">
                                {role["Gender"]}
                              </span>
                              <span className="bg-white/10 px-2 py-0.5 rounded">
                                {role["Age Range"]}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRunMatch(role, rIdx)}
                          className="bg-gold hover:bg-white text-midnight px-4 py-2 rounded font-bold text-xs uppercase tracking-widest flex items-center gap-2 transition"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          {matches.length > 0 ? "Re-Run Match" : "Run Match"}
                        </button>
                      </div>

                      <div className="p-6 bg-black/20">
                        <div className="flex gap-8 mb-4 border-b border-white/5 pb-4">
                          <div className="text-xs">
                            <span className="text-gray-500 uppercase tracking-widest text-[9px]">
                              Primary:
                            </span>
                            <div
                              className={`text-lg font-bold ${
                                currentActor ? "text-gold" : "text-gray-600"
                              }`}
                            >
                              {currentActor || "None"}
                            </div>
                          </div>
                          <div className="text-xs">
                            <span className="text-gray-500 uppercase tracking-widest text-[9px]">
                              Backup:
                            </span>
                            <div
                              className={`text-lg font-bold ${
                                currentBackup
                                  ? "text-blue-400"
                                  : "text-gray-600"
                              }`}
                            >
                              {currentBackup || "None"}
                            </div>
                          </div>
                        </div>

                        {matches.length === 0 ? (
                          <div className="text-center text-gray-600 text-xs italic py-8 border border-white/5 border-dashed rounded">
                            Click "Run Match" to scan the actor database.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                            {[0, 1, 2, 3, 4].map((slotIdx) => {
                              const candidate = matches[slotIdx];
                              const isThisBackup =
                                selectedProject[backupKey] === candidate?.name;
                              return (
                                <div
                                  key={slotIdx}
                                  className={`relative p-3 rounded border border-white/5 flex flex-col justify-between min-h-[120px] transition ${
                                    candidate
                                      ? "bg-white/5 hover:border-gold/30"
                                      : "bg-transparent border-dashed border-white/10 opacity-50"
                                  }`}
                                >
                                  <div className="flex justify-between items-start mb-2">
                                    <span className="text-[9px] text-gold font-bold uppercase">
                                      Choice {slotIdx + 1}
                                    </span>
                                    {candidate && (
                                      <span className="text-[9px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded font-bold">
                                        {candidate.score}%
                                      </span>
                                    )}
                                  </div>
                                  {candidate ? (
                                    <div className="flex-1 mb-2">
                                      <div className="font-bold text-sm text-white truncate">
                                        {candidate.name}
                                      </div>
                                      <div className="text-[10px] text-gray-400">
                                        {candidate.status}
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex-1 flex items-center justify-center text-[10px] text-gray-600 font-bold uppercase tracking-widest">
                                      Empty
                                    </div>
                                  )}
                                  {candidate && (
                                    <div className="flex flex-col gap-1">
                                      <button
                                        onClick={() =>
                                          assignActor(
                                            candidate.name,
                                            rIdx,
                                            "primary"
                                          )
                                        }
                                        disabled={
                                          isThisBackup ||
                                          (currentActor &&
                                            currentActor !== candidate.name)
                                        }
                                        className={`w-full py-1 text-[9px] uppercase tracking-wider rounded border transition ${
                                          currentActor === candidate.name
                                            ? "bg-green-500 text-midnight border-green-500 font-bold"
                                            : "border-white/20 hover:bg-gold hover:text-midnight"
                                        } ${
                                          isThisBackup ||
                                          (currentActor &&
                                            currentActor !== candidate.name)
                                            ? "opacity-20 cursor-not-allowed"
                                            : ""
                                        }`}
                                      >
                                        {currentActor === candidate.name
                                          ? "Selected (Remove)"
                                          : "Select Primary"}
                                      </button>
                                      <button
                                        onClick={() =>
                                          assignActor(
                                            candidate.name,
                                            rIdx,
                                            "backup"
                                          )
                                        }
                                        disabled={
                                          currentActor === candidate.name ||
                                          (currentBackup &&
                                            currentBackup !== candidate.name)
                                        }
                                        className={`w-full py-1 text-[9px] uppercase tracking-wider rounded border transition ${
                                          isThisBackup
                                            ? "bg-blue-500 text-white border-blue-500 font-bold"
                                            : "border-white/10 text-gray-400 hover:text-blue-300"
                                        } ${
                                          currentActor === candidate.name ||
                                          (currentBackup &&
                                            currentBackup !== candidate.name)
                                            ? "opacity-20 cursor-not-allowed"
                                            : ""
                                        }`}
                                      >
                                        {isThisBackup
                                          ? "Selected (Remove)"
                                          : "Set Backup"}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* --- TAB: SCHEDULE --- */}
            {activeTab === "crew" && (
              <div className="space-y-8 animate-fade-in pb-20">
                <header className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-white font-bold text-lg flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-gold" /> Schedule Matrix
                    </h3>
                    <p className="text-gray-400 text-xs mt-1">
                      Analyzing availability for Primary & Backup choices across
                      all dates.
                    </p>
                  </div>
                </header>
                <div className="space-y-6">
                  {dateOptions.map((opt, optIdx) => {
                    if (!opt.date) return null;
                    const startDate = opt.date;
                    const endDate = new Date(
                      new Date(startDate).getTime() +
                        PROJECT_DURATION_DAYS * 86400000
                    ).toISOString();

                    return (
                      <div
                        key={optIdx}
                        className="bg-[#0A0A1F] border border-white/10 rounded-xl overflow-hidden shadow-lg"
                      >
                        <div className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">
                              {optIdx + 1}
                            </div>
                            <div>
                              <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                                Start Date Option {optIdx + 1}
                              </div>
                              <div className="text-xl font-serif font-bold text-white">
                                {formatDate(opt.date)}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="divide-y divide-white/5">
                          <div className="grid grid-cols-12 gap-4 p-3 bg-black/20 text-[9px] text-gray-500 uppercase tracking-widest font-bold">
                            <div className="col-span-3">Role</div>
                            <div className="col-span-4">Primary Selection</div>
                            <div className="col-span-1"></div>
                            <div className="col-span-4">Backup Selection</div>
                          </div>
                          {projectRoles.map((role, rIdx) => {
                            const primaryKey = [
                              "Talent A",
                              "Talent B",
                              "Talent C",
                              "Talent D",
                            ][rIdx];
                            const backupKey = [
                              "Backup A",
                              "Backup B",
                              "Backup C",
                              "Backup D",
                            ][rIdx];
                            const primaryName = selectedProject[primaryKey];
                            const backupName = selectedProject[backupKey];
                            const pSched = checkSchedule(
                              primaryName,
                              startDate,
                              endDate,
                              roster
                            );
                            const bSched = checkSchedule(
                              backupName,
                              startDate,
                              endDate,
                              roster
                            );

                            return (
                              <div
                                key={rIdx}
                                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/5 transition"
                              >
                                <div className="col-span-3">
                                  <div className="font-bold text-white text-sm">
                                    {role["Character Name"]}
                                  </div>
                                  <div className="text-[10px] text-gray-500">
                                    {role["Gender"]} • {role["Age Range"]}
                                  </div>
                                </div>
                                <div className="col-span-4">
                                  {primaryName ? (
                                    <div
                                      className={`p-2 rounded border flex items-start gap-2 ${
                                        pSched.status === "CONFLICT"
                                          ? "bg-red-500/10 border-red-500/30"
                                          : "bg-green-500/10 border-green-500/30"
                                      }`}
                                    >
                                      {pSched.status === "CONFLICT" ? (
                                        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                      ) : (
                                        <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                                      )}
                                      <div>
                                        <div className="text-xs font-bold text-white">
                                          {primaryName}
                                        </div>
                                        <div
                                          className={`text-[10px] font-bold ${
                                            pSched.status === "CONFLICT"
                                              ? "text-red-300"
                                              : "text-green-300"
                                          }`}
                                        >
                                          {pSched.message}
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-[10px] text-gray-600 italic py-2">
                                      No Primary Selected
                                    </div>
                                  )}
                                </div>
                                <div className="col-span-1 flex justify-center opacity-20">
                                  →
                                </div>
                                <div className="col-span-4">
                                  {backupName ? (
                                    <div
                                      className={`p-2 rounded border flex items-start gap-2 ${
                                        bSched.status === "CONFLICT"
                                          ? "bg-red-500/10 border-red-500/30"
                                          : "bg-blue-500/10 border-blue-500/30"
                                      }`}
                                    >
                                      {bSched.status === "CONFLICT" ? (
                                        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                      ) : (
                                        <CheckCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                                      )}
                                      <div>
                                        <div className="text-xs font-bold text-white">
                                          {backupName}
                                        </div>
                                        <div
                                          className={`text-[10px] font-bold ${
                                            bSched.status === "CONFLICT"
                                              ? "text-red-300"
                                              : "text-blue-300"
                                          }`}
                                        >
                                          {bSched.message}
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-[10px] text-gray-600 italic py-2">
                                      No Backup Selected
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: CONTRACTS & CREW */}
            {activeTab === "contracts" && (
              <div className="space-y-8 animate-fade-in pb-20">
                <header>
                  <h3 className="text-white font-bold text-lg flex items-center gap-2">
                    <FileSignature className="w-5 h-5 text-gold" /> Contracts &
                    Assignments
                  </h3>
                  <p className="text-gray-400 text-xs mt-1">
                    Assign names and emails below.
                  </p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* 1. CREW ASSIGNMENTS */}
                  <div className="space-y-4">
                    <h4 className="text-gold text-xs font-bold uppercase tracking-widest border-b border-white/10 pb-2">
                      Crew Assignments
                    </h4>
                    {[
                      { label: "Production Coordinator", key: "Coordinator" },
                      { label: "Script Prep", key: "Script Prep" },
                      { label: "Engineer", key: "Engineer" },
                      { label: "Proofer", key: "Proofer" },
                    ].map((field) => {
                      const isAccepted = contractStatus[field.key] === true;
                      const emailKey = field.key + " Email";

                      return (
                        <div
                          key={field.key}
                          className="bg-white/5 p-4 rounded-lg border border-white/10"
                        >
                          <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-2 block">
                            {field.label}
                          </label>
                          <div className="space-y-2 mb-3">
                            <input
                              type="text"
                              className="w-full bg-black/40 border border-white/20 rounded px-3 py-2 text-sm text-white focus:border-gold outline-none"
                              placeholder={`Assign Name...`}
                              value={selectedProject[field.key] || ""}
                              onChange={(e) =>
                                updateField(field.key, e.target.value)
                              }
                              disabled={isAccepted}
                            />
                            {/* EMAIL INPUT WITH ICON */}
                            <div className="relative">
                              <input
                                type="email"
                                className={`w-full bg-black/40 border rounded px-3 py-1.5 pr-8 text-xs focus:border-gold outline-none ${
                                  isAccepted
                                    ? "text-gray-500 border-white/5"
                                    : "text-blue-300 border-white/10"
                                }`}
                                placeholder={`Email Address for ${field.label}...`}
                                value={selectedProject[emailKey] || ""}
                                onChange={(e) =>
                                  updateField(emailKey, e.target.value)
                                }
                                disabled={isAccepted}
                              />
                              <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-50">
                                {isAccepted ? (
                                  <Lock className="w-3 h-3 text-green-500" />
                                ) : (
                                  <Edit2 className="w-3 h-3 text-gold" />
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {/* ACTIONS */}
                            <button
                              onClick={() => updateContract(field.key, true)}
                              className={`flex-1 py-1.5 rounded text-[10px] uppercase font-bold transition flex items-center justify-center gap-2 ${
                                isAccepted
                                  ? "bg-green-500 text-midnight"
                                  : "bg-white/10 text-gray-400 hover:bg-green-500/20 hover:text-green-400"
                              }`}
                            >
                              <CheckCircle className="w-3 h-3" />{" "}
                              {isAccepted ? "Accepted" : "Mark Accepted"}
                            </button>
                            {isAccepted && (
                              <button
                                onClick={() => updateContract(field.key, false)}
                                className="px-3 py-1.5 rounded text-[10px] uppercase font-bold bg-white/10 text-gray-400 hover:bg-red-500/20 hover:text-red-400"
                              >
                                Unlock
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 2. TALENT CONFIRMATION */}
                  <div className="space-y-4">
                    <h4 className="text-gold text-xs font-bold uppercase tracking-widest border-b border-white/10 pb-2">
                      Talent Contracts
                    </h4>
                    {["Talent A", "Talent B", "Talent C", "Talent D"].map(
                      (key, i) => {
                        if (i >= projectRoles.length) return null;
                        const roleName = projectRoles[i]
                          ? projectRoles[i]["Character Name"]
                          : `Role ${i + 1}`;
                        const actorName = selectedProject[key];
                        const emailKey = key + " Email";
                        const isAccepted = contractStatus[key] === true;

                        return (
                          <div
                            key={key}
                            className="bg-white/5 p-4 rounded-lg border border-white/10"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div className="w-full">
                                <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                                  {roleName}
                                </div>
                                <div
                                  className={`text-lg font-serif font-bold ${
                                    actorName
                                      ? "text-white"
                                      : "text-gray-600 italic"
                                  }`}
                                >
                                  {actorName || "Unassigned"}
                                </div>

                                {/* EMAIL INPUT WITH ICON */}
                                {actorName && (
                                  <div className="relative mt-2">
                                    <input
                                      type="email"
                                      className={`w-full bg-black/40 border rounded px-3 py-1.5 pr-8 text-xs focus:border-gold outline-none ${
                                        isAccepted
                                          ? "text-gray-500 border-white/5"
                                          : "text-blue-300 border-white/10"
                                      }`}
                                      placeholder="Actor Email..."
                                      value={selectedProject[emailKey] || ""}
                                      onChange={(e) =>
                                        updateField(emailKey, e.target.value)
                                      }
                                      disabled={isAccepted}
                                    />
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-50">
                                      {isAccepted ? (
                                        <Lock className="w-3 h-3 text-green-500" />
                                      ) : (
                                        <Edit2 className="w-3 h-3 text-gold" />
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            {actorName ? (
                              <div className="flex gap-2 mt-3">
                                <button
                                  onClick={() => updateContract(key, true)}
                                  className={`flex-1 py-2 rounded text-[10px] uppercase font-bold transition flex items-center justify-center gap-2 ${
                                    isAccepted
                                      ? "bg-green-500 text-midnight shadow-glow"
                                      : "bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-midnight"
                                  }`}
                                >
                                  <FileSignature className="w-3 h-3" />{" "}
                                  {isAccepted
                                    ? "Proposal Accepted"
                                    : "Accept Proposal"}
                                </button>
                                <button
                                  onClick={() => updateContract(key, false)}
                                  className="px-4 py-2 rounded text-[10px] uppercase font-bold bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white"
                                >
                                  Decline
                                </button>
                              </div>
                            ) : (
                              <div className="text-[10px] text-gray-500 border-t border-white/5 pt-2 mt-2">
                                Select a Primary Actor in the Casting Tab first.
                              </div>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ✅ ✅ ✅ TAB: PRODUCTION HUB (WITH PROGRESS BAR) */}
            {activeTab === "production" && (
              <div className="space-y-8 animate-fade-in pb-20">
                {/* 1. PROGRESS BAR (ONLY IF STATUS IS IN PRODUCTION) */}
                {selectedProject["Status"] === "IN PRODUCTION" ? (
                  <div className="bg-[#0A0A1F] border border-white/10 p-6 rounded-xl overflow-x-auto">
                    <h3 className="text-gold text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" /> Production
                      Workflow
                    </h3>
                    <div className="flex items-center min-w-[800px]">
                      {PROGRESS_STEPS.map((step, idx) => {
                        // Check logic against the stored JSON step, not the main Status
                        const currentIdx = PROGRESS_STEPS.indexOf(
                          currentProductionStep
                        );
                        const isCompleted = idx < currentIdx;
                        const isActive = currentProductionStep === step;

                        return (
                          <div
                            key={idx}
                            className="flex items-center flex-1 last:flex-none relative group"
                          >
                            {/* STEP CIRCLE */}
                            <button
                              onClick={() =>
                                updateContract("production_step", step)
                              }
                              className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold transition-all border-2 ${
                                isActive
                                  ? "bg-gold border-gold text-midnight scale-110 shadow-glow"
                                  : isCompleted
                                  ? "bg-green-500 border-green-500 text-midnight"
                                  : "bg-black border-white/20 text-gray-500 hover:border-white/50"
                              }`}
                            >
                              {isCompleted ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                idx + 1
                              )}
                            </button>

                            {/* STEP LABEL (ABSOLUTE) */}
                            <div
                              className={`absolute top-10 left-1/2 -translate-x-1/2 w-24 text-center text-[9px] font-bold uppercase tracking-wide leading-tight ${
                                isActive
                                  ? "text-gold"
                                  : isCompleted
                                  ? "text-green-400"
                                  : "text-gray-600"
                              }`}
                            >
                              {step}
                            </div>

                            {/* CONNECTOR LINE */}
                            {idx < PROGRESS_STEPS.length - 1 && (
                              <div
                                className={`flex-1 h-0.5 mx-2 ${
                                  idx < currentIdx
                                    ? "bg-green-500"
                                    : "bg-white/10"
                                }`}
                              ></div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="h-12"></div> {/* Spacer for labels */}
                  </div>
                ) : (
                  <div className="bg-white/5 border border-white/10 border-dashed p-8 rounded-xl text-center">
                    <div className="text-gray-400 text-xs mb-2">
                      Production Workflow is active only when Project Status is{" "}
                      <strong>IN PRODUCTION</strong>.
                    </div>
                    <div className="text-[10px] text-gray-600">
                      Current Status: {selectedProject["Status"]}
                    </div>
                  </div>
                )}

                {/* 2. TEAM ROSTER */}
                <header className="flex justify-between items-center mb-6 pt-4 border-t border-white/10">
                  <div>
                    <h3 className="text-white font-bold text-lg flex items-center gap-2">
                      <Lock className="w-5 h-5 text-gold" /> Locked Production
                      Roster
                    </h3>
                    <p className="text-gray-400 text-xs mt-1">
                      Only Crew & Talent with accepted proposals appear here.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleEmailTeam}
                      className="px-4 py-2 bg-gold text-midnight border border-gold rounded text-[10px] font-bold uppercase tracking-widest hover:bg-white flex items-center gap-2 shadow-glow"
                    >
                      <Mail className="w-3 h-3" /> Email All Team
                    </button>
                  </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    {
                      role: "Coordinator",
                      name: selectedProject["Coordinator"],
                      email: selectedProject["Coordinator Email"],
                      key: "Coordinator",
                    },
                    {
                      role: "Script Prep",
                      name: selectedProject["Script Prep"],
                      email: selectedProject["Script Prep Email"],
                      key: "Script Prep",
                    },
                    {
                      role: "Engineer",
                      name: selectedProject["Engineer"],
                      email: selectedProject["Engineer Email"],
                      key: "Engineer",
                    },
                    {
                      role: "Proofer",
                      name: selectedProject["Proofer"],
                      email: selectedProject["Proofer Email"],
                      key: "Proofer",
                    },
                    {
                      role: "Talent A",
                      name: selectedProject["Talent A"],
                      email: selectedProject["Talent A Email"],
                      key: "Talent A",
                    },
                    {
                      role: "Talent B",
                      name: selectedProject["Talent B"],
                      email: selectedProject["Talent B Email"],
                      key: "Talent B",
                    },
                    {
                      role: "Talent C",
                      name: selectedProject["Talent C"],
                      email: selectedProject["Talent C Email"],
                      key: "Talent C",
                    },
                    {
                      role: "Talent D",
                      name: selectedProject["Talent D"],
                      email: selectedProject["Talent D Email"],
                      key: "Talent D",
                    },
                  ].map((item, i) => {
                    if (!item.name || contractStatus[item.key] !== true)
                      return null;
                    return (
                      <div
                        key={i}
                        className="p-4 bg-green-900/10 border border-green-500/30 rounded-lg flex flex-col gap-3 group"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-[10px] text-green-400 uppercase tracking-widest font-bold mb-1">
                              {item.role}
                            </div>
                            <div className="text-white font-bold text-lg leading-tight">
                              {item.name}
                            </div>
                            {item.email && (
                              <div className="text-[10px] text-gray-400 mt-1">
                                {item.email}
                              </div>
                            )}
                          </div>
                          <Lock className="w-4 h-4 text-green-500" />
                        </div>
                        <button
                          onClick={() => handleEmailIndividual(item.email)}
                          className="w-full py-2 mt-1 rounded bg-white/5 border border-white/10 text-gray-300 text-[10px] font-bold uppercase hover:bg-gold hover:text-midnight hover:border-gold transition flex items-center justify-center gap-2"
                        >
                          <Mail className="w-3 h-3" /> Email {item.role}
                        </button>
                      </div>
                    );
                  })}
                  {Object.values(contractStatus).filter((v) => v === true)
                    .length === 0 && (
                    <div className="col-span-3 text-center py-12 text-gray-500 italic border border-white/10 border-dashed rounded-lg">
                      No contracts have been accepted yet. Go to the Contracts
                      tab to finalize the team.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 p-8 overflow-y-auto">
            <header className="mb-12">
              <h2 className="text-3xl font-serif font-bold text-white mb-2">
                Studio Overview
              </h2>
              <p className="text-gray-400 text-sm">
                Welcome back. Here is the production landscape.
              </p>
            </header>
            <DashboardStats projects={projects} roster={roster} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
