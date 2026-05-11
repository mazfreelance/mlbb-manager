import { resolve } from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import electron from "vite-plugin-electron/simple";

export default defineConfig({
  plugins: [
    vue(),
    electron({
      main: {
        entry: "src/main/main.ts",
        vite: {
          build: {
            rollupOptions: {
              external: ["better-sqlite3"]
            }
          }
        }
      },
      preload: {
        input: resolve(__dirname, "src/main/preload.ts")
      }
    })
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src/renderer"),
      "@shared": resolve(__dirname, "src/shared")
    }
  },
  server: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: false
  },
  build: {
    outDir: "dist/renderer"
  }
});
