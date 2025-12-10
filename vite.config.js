import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 1. Force IPv4 to fix the "slow load/hang" issue
    host: "127.0.0.1",
    port: 5173,

    // 2. Force the server to watch for file changes
    watch: {
      usePolling: true, // Checks for changes every interval (fixes wsl/windows watch issues)
      interval: 100, // Check every 100ms
    },

    // 3. Open browser automatically (optional, set to false if annoying)
    open: true,
  },
});
