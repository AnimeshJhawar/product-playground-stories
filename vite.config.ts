import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  // Two pages: the home page, and Agent Wrapped, which is plain HTML with the site header on it.
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        wrapped: path.resolve(__dirname, "agent-wrapped/index.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
