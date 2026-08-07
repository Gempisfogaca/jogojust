// Processa as fotografias de obra para uso no jogo.
// Regra do brief §13: redimensionar para o máximo que o ecrã usa (~1080 px de
// largura), WebP qualidade 75, nunca servir o PNG original. Alvo: <150 KB cada,
// e abaixo de 3 MB no total para a aldeia inteira.

import { mkdir, readdir, stat } from "node:fs/promises";
import { join, parse } from "node:path";
import sharp from "sharp";

const ORIGEM = "casa1";
const DESTINO = "public/fotos/casa1";
const LARGURA = 1080;
const QUALIDADE = 75;

// Correções de nome: os originais têm gralhas/espaços que não devem ir para URLs.
const RENOMEAR = {
  telhado_depos: "telhado_depois",
};

// Ficheiros que não são pares antes/depois e não são servidos ao jogador.
const IGNORAR = new Set(["custo da obra"]);

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

async function main() {
  await mkdir(DESTINO, { recursive: true });
  const ficheiros = (await readdir(ORIGEM)).filter((f) => /\.(png|jpe?g)$/i.test(f));

  let total = 0;
  let excedidos = 0;

  for (const f of ficheiros) {
    const { name } = parse(f);
    if (IGNORAR.has(name)) {
      console.log(`  ignorado  ${f}`);
      continue;
    }
    const saidaNome = `${RENOMEAR[name] ?? name}.webp`;
    const entrada = join(ORIGEM, f);
    const saida = join(DESTINO, saidaNome);

    const antes = (await stat(entrada)).size;
    await sharp(entrada)
      .resize({ width: LARGURA, withoutEnlargement: true })
      .webp({ quality: QUALIDADE })
      .toFile(saida);
    const depois = (await stat(saida)).size;
    total += depois;

    const alerta = depois > 150 * 1024 ? "  ⚠ acima de 150 KB" : "";
    if (alerta) excedidos++;
    console.log(`  ${f.padEnd(28)} ${kb(antes).padStart(9)} → ${kb(depois).padStart(8)}${alerta}`);
  }

  console.log(`\n  total servido: ${kb(total)} (orçamento: 3 MB)`);
  if (total > 3 * 1024 * 1024) console.log("  ⚠ acima do orçamento de fotografias");
  if (excedidos) console.log(`  ⚠ ${excedidos} ficheiro(s) acima de 150 KB`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
