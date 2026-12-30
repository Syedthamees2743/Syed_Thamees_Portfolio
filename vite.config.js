import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base './' keeps every asset path relative, so the built site also
// works when the dist/ folder is opened directly from disk.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    chunkSizeWarningLimit: 1200,
  },
});
