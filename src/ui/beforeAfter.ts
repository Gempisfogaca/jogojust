import type { FotoReal } from "../types";
import { esc } from "./sheet";
import { euros } from "./format";

// A sobreposição de antes/depois — o momento de recompensa (brief §7).
// Versão empilhada na vertical, a mais segura em ecrã estreito.
// As fotografias são carregadas SÓ neste momento (brief §13).

export class BeforeAfter {
  private raiz: HTMLDivElement;
  private aoFechar: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.raiz = document.createElement("div");
    this.raiz.className = "overlay";
    this.raiz.style.display = "none";
    this.raiz.setAttribute("role", "dialog");
    this.raiz.setAttribute("aria-modal", "true");
    container.appendChild(this.raiz);
    this.raiz.addEventListener("click", () => this.fechar());
  }

  async mostrar(titulo: string, foto: FotoReal, aoFechar: () => void) {
    this.aoFechar = aoFechar;
    const custo =
      foto.custoReal !== undefined
        ? `<div class="custo">${euros(foto.custoReal)}</div>`
        : ""; // sem número confirmado -> a legenda simplesmente não aparece (§9)

    this.raiz.innerHTML = `
      <div class="cabecalho">
        <div class="titulo">${esc(titulo)}</div>
        <div class="local">${esc(foto.localidade)}, ${foto.ano}</div>
      </div>
      <div class="par">
        <figure>
          <img src="${foto.antes}" alt="${esc(foto.altAntes)}" decoding="async" />
          <figcaption class="etiqueta">Antes</figcaption>
        </figure>
        <figure>
          <img src="${foto.depois}" alt="${esc(foto.altDepois)}" decoding="async" />
          <figcaption class="etiqueta">Depois</figcaption>
        </figure>
      </div>
      ${custo}
      <div class="rodape">Obra real — Just a Change, ${esc(foto.localidade)}, ${foto.ano}</div>
      <div class="toque">Toca para continuar</div>`;

    this.raiz.style.display = "flex";
    void this.raiz.offsetHeight;
    this.raiz.classList.add("aberta");
  }

  /** Pré-carrega um par de fotos (a patologia mais provável a seguir). */
  static precarregar(foto: FotoReal) {
    for (const src of [foto.antes, foto.depois]) {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    }
  }

  private fechar() {
    this.raiz.classList.remove("aberta");
    setTimeout(() => {
      this.raiz.style.display = "none";
      this.raiz.innerHTML = ""; // liberta as imagens da memória
      this.aoFechar?.();
      this.aoFechar = null;
    }, 250);
  }
}
