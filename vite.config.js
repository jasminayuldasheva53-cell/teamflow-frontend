import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Dev rejimda /api so'rovlari backend'ga yo'naltiriladi (CORS kerak emas)
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": process.env.VITE_PROXY || "http://localhost:4989", "/socket.io": { target: process.env.VITE_PROXY || "http://localhost:4989", ws: true } } }
});
