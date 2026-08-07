import type { Patologia } from "../types";

// Bottom sheet do ciclo de uma patologia (brief §7). Três estados:
// não diagnosticada -> diagnosticada (com ordem técnica) -> reparada.

export type SheetOpcoes = {
  patologia: Patologia;
  diagnosticada: boolean;
  reparavel: boolean;
  onInspecionar: () => void;
  onReparar: () => void;
  onFechar: () => void;
};

export class Sheet {
  private raiz: HTMLDivElement;
  private painel: HTMLDivElement;
  private aberta = false;

  constructor(container: HTMLElement) {
    this.raiz = document.createElement("div");
    this.raiz.className = "sheet-fundo";
    this.raiz.style.display = "none";
    this.painel = document.createElement("div");
    this.painel.className = "sheet";
    this.painel.setAttribute("role", "dialog");
    this.painel.setAttribute("aria-modal", "true");
    this.raiz.appendChild(this.painel);
    container.appendChild(this.raiz);

    this.raiz.addEventListener("pointerdown", (e) => {
      if (e.target === this.raiz) this.fecharPorFora?.();
    });
  }

  private fecharPorFora: (() => void) | null = null;

  mostrar(op: SheetOpcoes) {
    const p = op.patologia;
    this.fecharPorFora = op.onFechar;

    if (!op.diagnosticada) {
      this.painel.innerHTML = `
        <div class="puxador"></div>
        <div class="zona">${esc(p.zona)}</div>
        <h2>Algo não está bem aqui</h2>
        <p>Vale a pena olhar de perto antes de decidir o que fazer.</p>
        <div class="acoes">
          <button class="btn btn-primario" data-a="inspecionar">Inspecionar</button>
        </div>`;
    } else {
      const bloqueado = !op.reparavel;
      const aviso = bloqueado && p.impedimento
        ? `<div class="aviso">${esc(p.impedimento)}</div>`
        : "";
      this.painel.innerHTML = `
        <div class="puxador"></div>
        <div class="zona">${esc(p.zona)}</div>
        <h2>${esc(p.nome)}</h2>
        <p>${esc(p.nota)}</p>
        ${aviso}
        <div class="acoes">
          <button class="btn btn-primario" data-a="reparar" ${bloqueado ? "disabled" : ""}>
            ${bloqueado ? "Ainda não é altura" : "Reparar"}
          </button>
        </div>`;
    }

    this.painel.querySelector<HTMLButtonElement>('[data-a="inspecionar"]')
      ?.addEventListener("click", op.onInspecionar);
    this.painel.querySelector<HTMLButtonElement>('[data-a="reparar"]')
      ?.addEventListener("click", op.onReparar);

    this.raiz.style.display = "flex";
    // força reflow para a transição correr
    void this.painel.offsetHeight;
    this.painel.classList.add("aberta");
    this.aberta = true;
  }

  fechar() {
    if (!this.aberta) return;
    this.aberta = false;
    this.painel.classList.remove("aberta");
    setTimeout(() => {
      if (!this.aberta) this.raiz.style.display = "none";
    }, 280);
  }
}

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}
