import { defineConfig } from "vite";
import { resolve } from "node:path";

// Payload inicial deve arrancar só com o mapa 2D. A cena 3D (three.js) e as
// fotografias reais são carregadas a pedido (dynamic import / lazy). Ver brief §13.
export default defineConfig({
  base: "./",
  build: {
    target: "es2020",
    rollupOptions: {
      // Duas páginas: o jogo (index) e a peça em scrollytelling (peca).
      // Vivem lado a lado de propósito, para se poderem comparar.
      input: {
        index: resolve(__dirname, "index.html"),
        peca: resolve(__dirname, "peca.html"),
      },
      output: {
        // three.js num chunk próprio para não pesar o arranque do mapa.
        manualChunks: {
          three: ["three"],
        },
      },
    },
  },
});
