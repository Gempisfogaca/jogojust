// A paleta é do Manual de Identidade Gráfica do Just a Change. Estes testes
// impedem duas coisas: que os valores derivem do manual, e que a interface
// desça abaixo do contraste AA exigido pelo brief (§16).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const raiz = new URL("..", import.meta.url).pathname;
const brand = readFileSync(join(raiz, "src/brand.ts"), "utf8");
const css = readFileSync(join(raiz, "src/style.css"), "utf8");

/** Valores lidos das páginas 13 e 14 do manual, à letra. */
const MANUAL = {
  verde: "#036633",
  verdeClaro: "#94bd85",
  laranja: "#f79452",
  amarelo: "#faba42",
  azul: "#5973a8",
  verdeEscuro: "#004f26",
  sálvia: "#c2d6c4",
  pêssego: "#fcc7a3",
  creme: "#f7edd6",
  azulClaro: "#abcce0",
  azulEscuro: "#244563",
};

function doBrand(nome) {
  const m = brand.match(new RegExp(`${nome}:\\s*"(#[0-9a-fA-F]{6})"`));
  return m ? m[1].toLowerCase() : null;
}

function doCss(nome) {
  const m = css.match(new RegExp(`--${nome}:\\s*(#[0-9a-fA-F]{6})`));
  return m ? m[1].toLowerCase() : null;
}

// --- contraste (WCAG 2.1) ---------------------------------------------------

function canal(v) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminancia(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = canal((n >> 16) & 255);
  const g = canal((n >> 8) & 255);
  const b = canal(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Mistura `frente` sobre `fundo` com opacidade `a` — para os textos esbatidos. */
function sobre(frente, fundo, a) {
  const f = parseInt(frente.slice(1), 16);
  const b = parseInt(fundo.slice(1), 16);
  const mix = (i) => {
    const cf = (f >> i) & 255;
    const cb = (b >> i) & 255;
    return Math.round(cf * a + cb * (1 - a));
  };
  return `#${[16, 8, 0].map((i) => mix(i).toString(16).padStart(2, "0")).join("")}`;
}

function contraste(a, b) {
  const la = luminancia(a);
  const lb = luminancia(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

// --- testes -----------------------------------------------------------------

test("brand.ts usa exactamente os valores do manual", () => {
  for (const [nome, hex] of Object.entries(MANUAL)) {
    assert.equal(doBrand(nome), hex, `${nome} divergiu do manual`);
  }
});

test("as variáveis CSS não divergem de brand.ts", () => {
  const pares = [
    ["verde", "verde"],
    ["verde-claro", "verdeClaro"],
    ["laranja", "laranja"],
    ["amarelo", "amarelo"],
    ["azul", "azul"],
    ["verde-escuro", "verdeEscuro"],
    ["salvia", "sálvia"],
    ["pessego", "pêssego"],
    ["creme", "creme"],
    ["azul-claro", "azulClaro"],
    ["azul-escuro", "azulEscuro"],
  ];
  for (const [varCss, nomeTs] of pares) {
    assert.equal(doCss(varCss), doBrand(nomeTs), `--${varCss} não bate certo com ${nomeTs}`);
  }
});

test("não sobram cores da paleta antiga no CSS", () => {
  const antigas = ["#2b2620", "#d8c9a8", "#f4ead2", "#e2543a", "#6fbf73", "#ffc83d"];
  for (const c of antigas) {
    assert.ok(!css.toLowerCase().includes(c), `cor antiga ainda presente: ${c}`);
  }
});

test("o texto da interface cumpre contraste AA", () => {
  const { creme, azulEscuro, verdeEscuro, laranja, sálvia } = MANUAL;
  const tintaSuave = "#4a637a";

  // [descrição, frente, fundo, mínimo]
  // 4.5 para texto normal, 3.0 para texto grande (>=18.66px a negrito)
  const casos = [
    ["texto do relatório: creme sobre verde escuro", creme, verdeEscuro, 4.5],
    ["título da sheet: azul escuro sobre creme", azulEscuro, creme, 4.5],
    ["corpo da sheet: tinta suave sobre creme", tintaSuave, creme, 4.5],
    ["etiqueta de zona: verde sobre creme", MANUAL.verde, creme, 4.5],
    ["etiqueta do alvo: amarelo sobre verde escuro", MANUAL.amarelo, verdeEscuro, 4.5],
    ["botão primário: azul escuro sobre laranja (texto grande)", azulEscuro, laranja, 3.0],
    ["botão secundário: azul escuro sobre sálvia", azulEscuro, sálvia, 4.5],
    ["nota de fonte: creme a 72% sobre verde escuro", sobre(creme, verdeEscuro, 0.72), verdeEscuro, 4.5],
    ["partilhar: creme a 76% sobre verde escuro", sobre(creme, verdeEscuro, 0.76), verdeEscuro, 4.5],
  ];

  for (const [desc, frente, fundo, min] of casos) {
    const r = contraste(frente, fundo);
    assert.ok(r >= min, `${desc}: ${r.toFixed(2)}:1, precisa de ${min}:1`);
  }
});

test("os ficheiros do logótipo existem", () => {
  // Vêm do manual e são versionados: não há passo de build que os regenere,
  // porque o PDF do manual não está no repositório.
  for (const f of ["public/marca/brandmark.png", "public/marca/logo.png"]) {
    assert.ok(existsSync(join(raiz, f)), `falta ${f}`);
  }
});

test("o relatório de campo tem saída para o mapa", () => {
  // Sem isto o jogador fica preso no último ecrã.
  const reports = readFileSync(join(raiz, "src/ui/reports.ts"), "utf8");
  const campo = reports.slice(reports.indexOf("mostrarCampo"));
  assert.ok(/data-a="voltar"/.test(campo), "falta o botão de voltar no relatório de campo");
  assert.ok(/onVoltar/.test(campo), "o botão de voltar não está ligado a nada");
});
