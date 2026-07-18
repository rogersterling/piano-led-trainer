import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Piano LED Trainer",
        short_name: "Piano Trainer",
        description: "Chord and MIDI-driven LED guidance for piano practice.",
        theme_color: "#11100f",
        background_color: "#11100f",
        display: "standalone",
      },
    }),
  ],
});
