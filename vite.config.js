import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: "127.0.0.1",    // OK for dev
    port: 5173,
    strictPort: true,
  },
  // Force preview to use localhost (important for auth/recaptcha)
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // include only assets present in public
      includeAssets: ["e-192x192.png", "e-512x512.png"],
      manifest: {
        name: "EXIGENT",
        short_name: "EXIGENT",
        description: "Book and manage doctor appointments",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#0f172a",
        icons: [
          { src: "e-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "e-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "e-192x192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "e-512x512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
        // 🔑 SPA should fall back to index.html, not offline.html
        navigateFallback: "/index.html",
        // don't intercept API/internal calls
        navigateFallbackDenylist: [/^\/api\//, /^\/__\//],
        sourcemap: true
      },
      // keep SW off in dev; preview is still a prod build—see the env switch below
      devOptions: { enabled: false },
    }),
  ],
});
