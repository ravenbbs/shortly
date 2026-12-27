import { defineConfig, envField } from "astro/config";
import auth from "auth-astro";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://shortlly.vercel.app",
  output: "server",
  adapter: vercel(),
  integrations: [auth(), react()],
  env: {
    schema: {
      // Sin configurar, se usa una base de datos local en el archivo local.db
      TURSO_DATABASE_URL: envField.string({
        context: "server",
        access: "secret",
        default: "file:local.db",
      }),
      TURSO_AUTH_TOKEN: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
