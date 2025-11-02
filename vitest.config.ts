import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules/", "tests/", "**/*.config.*", "**/*.d.ts", ".next/"],
    },
  },
  resolve: {
    alias: {
      "@/src": path.resolve(__dirname, "./src"),
      "@/domain": path.resolve(__dirname, "./src/domain"),
      "@/lib": path.resolve(__dirname, "./src/lib"),
      "@/app": path.resolve(__dirname, "./app"),
      "@": path.resolve(__dirname, "./"),
    },
  },
});
