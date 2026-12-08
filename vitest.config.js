import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.spec.js"],
    coverage: {
      provider: "v8",
      include: ["src/components/vue-drag-resize-rotate/**/*.{js,vue}"],
      exclude: ["src/components/vue-drag-resize-rotate/utils/gogocodeTransfer.js"],
      reporter: ["text", "lcov"]
    }
  }
});
