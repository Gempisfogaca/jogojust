/**
 * Paleta do Just a Change, tirada do Manual de Identidade Gráfica.
 * Os valores são os do manual, à letra — não afinar «a olho».
 *
 * Fonte: «Cores da identidade» (p. 13) e «Cores secundárias» (p. 14).
 *
 * Estas constantes são a origem única da paleta. Os mesmos valores estão
 * declarados em `:root` no style.css, porque o CSS não importa TypeScript;
 * um teste automático garante que não divergem.
 */
export const MARCA = {
  // --- cores da identidade (p. 13) ---
  verde: "#036633",
  verdeClaro: "#94bd85",
  laranja: "#f79452",
  amarelo: "#faba42",
  azul: "#5973a8",

  // --- cores secundárias (p. 14) ---
  verdeEscuro: "#004f26",
  sálvia: "#c2d6c4",
  pêssego: "#fcc7a3",
  creme: "#f7edd6",
  azulClaro: "#abcce0",
  azulEscuro: "#244563",
} as const;

/**
 * Tom derivado do azul escuro da marca, clareado sobre o creme, para texto
 * corrido. Não é uma cor do manual — existe só para dar hierarquia ao texto
 * sem descer abaixo do contraste AA.
 */
export const TINTA_SUAVE = "#4a637a";
