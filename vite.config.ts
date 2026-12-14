import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import netlify from "@netlify/vite-plugin";

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    plugins: [
      react(),
      tailwindcss(),
      netlify({ edgeFunctions: { enabled: false } }),
    ],
    publicDir: "client/public",
    build: {
      outDir: "client/dist",
      emptyOutDir: true,
    },
  };
});
