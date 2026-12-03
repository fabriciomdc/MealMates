import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      useCredentials: true, // o manifest também passa pelo Cloudflare Access
      manifest: {
        name: "MealMates",
        short_name: "MealMates",
        lang: "pt-BR",
        display: "standalone",
        theme_color: "#1f7a4d",
        background_color: "#f6f7f4",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // HTML sempre tenta a rede primeiro, para o login do Access funcionar
        globPatterns: ["**/*.{js,css,png}"],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: { cacheName: "pages" },
          },
        ],
      },
    }),
  ],
  server: { proxy: { "/api": { target: "http://localhost:8787", changeOrigin: true } } },
});
