import React, { useState } from "react";
import axios from "axios";
import { Key, Loader2, AlertCircle } from "lucide-react";

// Receives apiUrl from App.jsx
const Login = ({ onLogin, apiUrl }) => {
  const [authKey, setAuthKey] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // 1. Call Google Script: ?op=login&key=...
      const response = await axios.get(`${apiUrl}?op=login&key=${authKey}`);

      if (response.data && response.data.success) {
        // SUCCESS: Sheet found the key in Col B
        const user = {
          name: response.data.name, // Name from Col A
          role: "Admin",
          auth_key: authKey,
        };
        onLogin(user);
      } else {
        // FAILURE: Sheet returned success: false
        setError("Access Denied: Key not found in auth_db.");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Connection Error. Check internet or API deployment.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020014] flex items-center justify-center relative overflow-hidden">
      {/* Glow Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-midnight border border-white/10 p-8 rounded-2xl shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold text-gold tracking-wider mb-2">
            CINESONIC
          </h1>
          <p className="text-gray-400 text-xs uppercase tracking-widest">
            Production Studio Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold ml-1">
              Authorization Key
            </label>
            <div className="relative">
              <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/50" />
              <input
                type="password"
                value={authKey}
                onChange={(e) => {
                  setAuthKey(e.target.value);
                  setError("");
                }}
                disabled={isLoading}
                className="w-full bg-black/40 border border-white/10 rounded-lg py-3 pl-12 pr-4 text-white text-sm focus:border-gold focus:ring-1 focus:ring-gold outline-none transition disabled:opacity-50"
                placeholder="Enter Access Code..."
                autoFocus
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 p-3 rounded border border-red-500/20">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-gold to-yellow-600 hover:to-white text-midnight font-bold py-4 rounded-lg uppercase tracking-widest text-xs transition transform hover:scale-[1.02] shadow-glow flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Verifying...
              </>
            ) : (
              "Enter Studio"
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-[10px] text-gray-600">
          Restricted Access • Authorized Personnel Only
        </div>
      </div>
    </div>
  );
};

export default Login;
