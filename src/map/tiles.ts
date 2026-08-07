// Legenda de tiles do mapa 2D. Cores chapadas por agora — o passo de arte (brief
// §10) substitui isto por pixel/arte pintada. A silhueta e a leitura já contam.

export const TILE = 40; // px por tile em coordenadas de mundo (escalado pela câmara)

export type TileDef = {
  solido: boolean;
  cor: string;
  // desenho opcional de detalhe por cima da cor base
  detalhe?: "arvore" | "casa" | "casaJogavel" | "lavadouro";
};

export const TILES: Record<string, TileDef> = {
  "#": { solido: true, cor: "#6b6154" }, // muro de pedra
  ".": { solido: false, cor: "#b9a888" }, // calçada
  H: { solido: true, cor: "#8a7d6a", detalhe: "casa" }, // casa de cenário
  C: { solido: true, cor: "#9a8b74", detalhe: "casaJogavel" }, // casa jogável
  T: { solido: true, cor: "#b9a888", detalhe: "arvore" }, // árvore
  W: { solido: true, cor: "#b9a888", detalhe: "lavadouro" }, // lavadouro
};

export function tileEm(tilemap: string[], x: number, y: number): TileDef | null {
  if (y < 0 || y >= tilemap.length) return null;
  const linha = tilemap[y];
  if (x < 0 || x >= linha.length) return null;
  return TILES[linha[x]] ?? TILES["."];
}

export function solidoEm(tilemap: string[], x: number, y: number): boolean {
  const t = tileEm(tilemap, x, y);
  return t ? t.solido : true; // fora do mapa = sólido
}
