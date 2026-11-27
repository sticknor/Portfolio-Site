import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { ingredientsApi } from "./src/lib/ingredients-dev-server.js";

export default defineConfig({
  site: "https://samt.work",
  // Keep Astro 5's HTML whitespace rules so spaces between inline tags stay put.
  compressHTML: true,
  integrations: [react(), sitemap()],
  vite: {
    plugins: [ingredientsApi()],
  },
});
