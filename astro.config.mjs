import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";

export default defineConfig({
  output: "static",
  adapter: undefined,
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
  site: "https://dad-travel-astro.pages.dev",
});
