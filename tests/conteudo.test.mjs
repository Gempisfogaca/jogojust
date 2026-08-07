// Testes automáticos de conteúdo — brief §9.
// Correm sobre o ficheiro de conteúdo TypeScript sem compilador, por extração
// leve: o conteúdo é declarativo e não depende de runtime do browser.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const raiz = new URL("..", import.meta.url).pathname;
const fonte = readFileSync(join(raiz, "src/content/aldeia-tondela.ts"), "utf8");

// --- extração mínima do conteúdo -------------------------------------------------

/** Extrai o tilemap (array de strings dentro de `tilemap: [ ... ]`). */
function tilemap() {
  const m = fonte.match(/tilemap:\s*\[([\s\S]*?)\]/);
  assert.ok(m, "tilemap não encontrado");
  return [...m[1].matchAll(/"([^"]*)"/g)].map((x) => x[1]);
}

function spawn() {
  const m = fonte.match(/spawn:\s*\{\s*x:\s*(\d+),\s*y:\s*(\d+)\s*\}/);
  assert.ok(m, "spawn não encontrado");
  return { x: +m[1], y: +m[2] };
}

function portas() {
  const m = fonte.match(/portas:\s*\[([\s\S]*?)\],\n/);
  assert.ok(m, "portas não encontradas");
  return [...m[1].matchAll(/casaId:\s*"([^"]+)",\s*tile:\s*\{\s*x:\s*(\d+),\s*y:\s*(\d+)\s*\}/g)].map(
    (x) => ({ casaId: x[1], tile: { x: +x[2], y: +x[3] } }),
  );
}

function casaIds() {
  return [...fonte.matchAll(/^\s{6}id:\s*"([^"]+)",\n\s{6}nome:/gm)].map((x) => x[1]);
}

/** Blocos de patologia: id + dependeDe + ancoras + fotoReal. */
function patologias() {
  const bloco = fonte.match(/patologias:\s*\[([\s\S]*)\n\s{6}\],/);
  assert.ok(bloco, "patologias não encontradas");
  const txt = bloco[1];
  const out = [];
  const re = /\{\s*\n\s*id:\s*"([^"]+)",([\s\S]*?)\n\s{8}\},/g;
  let m;
  while ((m = re.exec(txt))) {
    const corpo = m[2];
    const dep = corpo.match(/dependeDe:\s*\[([^\]]*)\]/);
    const ancoras = [...corpo.matchAll(/\{\s*x:\s*([\d.]+),\s*y:\s*([\d.]+),\s*z:\s*([\d.]+)\s*\}/g)].map(
      (a) => ({ x: +a[1], y: +a[2], z: +a[3] }),
    );
    const fotos = [...corpo.matchAll(/foto\("([^"]+)"\)/g)].map((f) => f[1]);
    out.push({
      id: m[1],
      dependeDe: dep ? [...dep[1].matchAll(/"([^"]+)"/g)].map((d) => d[1]) : [],
      ancoras,
      fotos,
      temImpedimento: /impedimento:/.test(corpo),
    });
  }
  return out;
}

function planta() {
  const m = fonte.match(/planta:\s*\[([\s\S]*?)\]/);
  assert.ok(m, "planta não encontrada");
  return [...m[1].matchAll(/"([^"]*)"/g)].map((x) => x[1]);
}

// --- testes -----------------------------------------------------------------------

test("o tilemap é retangular", () => {
  const tm = tilemap();
  assert.ok(tm.length > 0, "tilemap vazio");
  const largura = tm[0].length;
  tm.forEach((linha, i) => {
    assert.equal(linha.length, largura, `linha ${i} do tilemap tem ${linha.length} colunas, esperava ${largura}`);
  });
});

test("o tilemap só usa caracteres conhecidos", () => {
  const VALIDOS = new Set(["#", ".", "H", "C", "T", "W"]);
  tilemap().forEach((linha, y) => {
    [...linha].forEach((c, x) => {
      assert.ok(VALIDOS.has(c), `caractere desconhecido "${c}" em (${x}, ${y})`);
    });
  });
});

test("cada porta assenta numa célula caminhável", () => {
  // A personagem tem de poder pisar a célula da porta — é o contacto que faz
  // entrar na casa. Se fosse sólida, a colisão impedia-a de lá chegar.
  const tm = tilemap();
  const SOLIDOS = new Set(["#", "H", "C", "T", "W"]);
  for (const p of portas()) {
    const c = tm[p.tile.y]?.[p.tile.x];
    assert.ok(c !== undefined, `a porta de ${p.casaId} está fora do mapa`);
    assert.ok(
      !SOLIDOS.has(c),
      `a porta de ${p.casaId} está numa célula sólida ("${c}") — a personagem nunca lá chega`,
    );
  }
});

test("cada porta é adjacente à casa jogável que abre", () => {
  const tm = tilemap();
  for (const p of portas()) {
    const { x, y } = p.tile;
    const vizinhoJogavel = [
      [x, y - 1],
      [x, y + 1],
      [x - 1, y],
      [x + 1, y],
    ].some(([ax, ay]) => tm[ay]?.[ax] === "C");
    assert.ok(vizinhoJogavel, `a porta de ${p.casaId} não encosta a nenhuma casa jogável ('C')`);
  }
});

test("todas as portas apontam para casas que existem", () => {
  const ids = new Set(casaIds());
  for (const p of portas()) {
    assert.ok(ids.has(p.casaId), `porta aponta para casa inexistente: ${p.casaId}`);
  }
});

test("todas as casas são alcançáveis a pé a partir do spawn", () => {
  const tm = tilemap();
  const SOLIDOS = new Set(["#", "H", "C", "T", "W"]);
  const passavel = (x, y) =>
    y >= 0 && y < tm.length && x >= 0 && x < tm[y].length && !SOLIDOS.has(tm[y][x]);

  const s = spawn();
  assert.ok(passavel(s.x, s.y), "o spawn está dentro de uma célula sólida");

  // flood fill a partir do spawn
  const vistos = new Set([`${s.x},${s.y}`]);
  const fila = [[s.x, s.y]];
  while (fila.length) {
    const [x, y] = fila.pop();
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx;
      const ny = y + dy;
      const k = `${nx},${ny}`;
      if (!vistos.has(k) && passavel(nx, ny)) {
        vistos.add(k);
        fila.push([nx, ny]);
      }
    }
  }

  for (const p of portas()) {
    assert.ok(
      vistos.has(`${p.tile.x},${p.tile.y}`),
      `a porta de ${p.casaId} não é alcançável a pé a partir do spawn`,
    );
  }
});

test("não há dependências circulares entre patologias", () => {
  const ps = patologias();
  const mapa = new Map(ps.map((p) => [p.id, p.dependeDe]));
  const estado = new Map();
  const visita = (id, caminho) => {
    if (estado.get(id) === "ok") return;
    assert.ok(estado.get(id) !== "visitando", `ciclo de dependências: ${[...caminho, id].join(" → ")}`);
    estado.set(id, "visitando");
    for (const d of mapa.get(id) ?? []) visita(d, [...caminho, id]);
    estado.set(id, "ok");
  };
  for (const p of ps) visita(p.id, []);
});

test("toda a patologia com dependeDe referencia patologias da mesma casa", () => {
  const ps = patologias();
  const ids = new Set(ps.map((p) => p.id));
  for (const p of ps) {
    for (const d of p.dependeDe) {
      assert.ok(ids.has(d), `${p.id} depende de "${d}", que não existe nesta casa`);
    }
  }
});

test("toda a patologia com dependeDe tem frase de impedimento", () => {
  for (const p of patologias()) {
    if (p.dependeDe.length) {
      assert.ok(p.temImpedimento, `${p.id} tem dependências mas não explica o impedimento`);
    }
  }
});

test("nenhuma âncora cai dentro de uma célula sólida", () => {
  const pl = planta();
  const SOLIDO = new Set(["W", "N"]);
  for (const p of patologias()) {
    assert.ok(p.ancoras.length > 0, `${p.id} não tem âncoras`);
    for (const a of p.ancoras) {
      const cx = Math.floor(a.x);
      const cz = Math.floor(a.z);
      const dentro = cz >= 0 && cz < pl.length && cx >= 0 && cx < pl[cz].length;
      if (!dentro) continue; // âncoras exteriores (fachada, cobertura) são válidas
      assert.ok(
        !SOLIDO.has(pl[cz][cx]),
        `âncora de ${p.id} em (${a.x}, ${a.z}) cai numa parede`,
      );
    }
  }
});

test("toda a fotoReal referenciada existe em disco, nos dois estados", () => {
  const ps = patologias();
  for (const p of ps) {
    if (p.fotos.length === 0) continue;
    assert.equal(p.fotos.length, 2, `${p.id} deve ter exatamente antes e depois`);
    for (const f of p.fotos) {
      const caminho = join(raiz, "public/fotos", f);
      assert.ok(
        existsSync(caminho),
        `foto em falta: ${f} — corre "npm run assets" para gerar public/fotos/`,
      );
    }
  }
});

test("nenhum custo é apresentado sem fonte identificada", () => {
  // Regra dos números (§9): custoReal/custoTotal só com relatório confirmado.
  const temCusto = /custo(Real|Total):\s*[\d.]/.test(fonte);
  if (temCusto) {
    assert.ok(/fonte:\s*"/.test(fonte), "há custos declarados sem campo `fonte`");
  }
});
