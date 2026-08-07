import { defineConfig } from "vite";

// Payload inicial deve arrancar só com o mapa 2D. A cena 3D (three.js) e as
// fotografias reais são carregadas a pedido (dynamic import / lazy). Ver brief §13.
export default defineConfig({
  base: "./",
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        // three.js num chunk próprio para não pesar o arranque do mapa.
        manualChunks: {
          three: ["three"],
        },
      },
    },
  },
});
