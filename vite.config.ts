import react from "@vitejs/plugin-react";
import { defineConfig, type Connect, type Plugin } from "vite";
import { createApiRouter } from "./server/app";

function expressApi(): Plugin {
  return {
    name: "resumint-express-api",
    configureServer(server) {
      server.middlewares.use(
        "/api",
        createApiRouter() as unknown as Connect.NextHandleFunction,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), expressApi()],
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
  },
  build: {
    outDir: "dist/client",
    emptyOutDir: true,
  },
});
