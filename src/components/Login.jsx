import React, { useState } from "react";
import { Lock } from "lucide-react";

// ⚠️ PASTE YOUR GOOGLE SCRIPT WEB APP URL HERE
const API_URL =
  "https://script.google.com/macros/s/AKfycbz6-2UHXpQYQGAPG_ft4xHcu4m-T4HrelZzA5dfwM_kIjx5NKa_prlVPT0Dy1A61zQb/exec";

const Login = ({ onLogin }) => {
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // 1. CALL THE GOOGLE SCRIPT
      // We send op='login' and the key entered by the user
      const response = await fetch(
        `${API_URL}?op=login&key=${encodeURIComponent(key)}`
      );

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      // 2. CHECK RESPONSE FROM GOOGLE SHEET
      if (data.user && data.user.valid) {
        // Login Successful - Pass the user object from Sheets to the App
        onLogin(data.user);
      } else {
        // Login Failed (Key not found in Sheet)
        setError("Invalid Access Key");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Connection Failed. Check Internet or API URL.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020014] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-midnight/50 border border-gold/20 p-8 rounded-2xl backdrop-blur-xl shadow-[0_0_50px_rgba(212,175,55,0.1)]">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif text-white font-bold tracking-wider mb-2">
            CINESONIC
          </h1>
          <p className="text-gold text-xs uppercase tracking-[0.3em]">
            Production Portal
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <Lock className="absolute left-3 top-3 w-4 h-4 text-gold/50" />
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-10 text-white focus:border-gold outline-none transition font-mono"
              placeholder="ENTER ACCESS KEY"
            />
          </div>

          {error && (
            <div className="text-red-400 text-xs text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold hover:bg-white text-midnight font-bold py-3 rounded uppercase tracking-widest text-sm transition-all disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Enter Studio"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
