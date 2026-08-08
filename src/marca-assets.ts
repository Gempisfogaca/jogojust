// Logótipo do Just a Change, extraído do Manual de Identidade Gráfica:
//   brandmark.png — o ícone isolado (p. 12)
//   logo.png      — logótipo completo, ícone + marca nominativa (p. 8)
//
// Ambos vêm com fundo branco, de propósito: os dois sítios onde aparecem — a
// t-shirt do voluntário e a placa de azulejo na fachada — são brancos, por isso
// não é preciso recorte com transparência (que estraga o verde claro da figura).

const base = import.meta.env.BASE_URL;

export const CAMINHO_BRANDMARK = `${base}marca/brandmark.png`;
export const CAMINHO_LOGO = `${base}marca/logo.png`;

const cache = new Map<string, HTMLImageElement>();

/**
 * Carrega uma imagem da marca. Devolve a mesma instância em chamadas seguintes.
 * Quem desenha deve verificar `complete` — nunca esperar por isto num loop.
 */
export function imagemDaMarca(src: string): HTMLImageElement {
  let img = cache.get(src);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.src = src;
    cache.set(src, img);
  }
  return img;
}

/** Pede as duas imagens ao arranque, para já estarem prontas quando forem precisas. */
export function precarregarMarca() {
  imagemDaMarca(CAMINHO_BRANDMARK);
  imagemDaMarca(CAMINHO_LOGO);
}
