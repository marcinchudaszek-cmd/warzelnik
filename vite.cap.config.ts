import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Numer wersji z android/app/build.gradle (versionName) — jedno źródło prawdy
function readVersionName(): string {
  try {
    const gradle = fs.readFileSync(path.resolve(__dirname, "android/app/build.gradle"), "utf8");
    return gradle.match(/versionName[^"\n]*"([^"]+)"/)?.[1] ?? "?";
  } catch {
    return "?";
  }
}

// Build dla Capacitora (Android) – ścieżki względne, osobny katalog wyjściowy
export default defineConfig({
  base: "./",
  define: { __APP_VERSION__: JSON.stringify(readVersionName()) },
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    outDir: "dist-cap",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
