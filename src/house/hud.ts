import type { FirstPersonControls } from "./controls";

// Sobreposição da primeira pessoa: mira, joystick visível e etiqueta do que
// está sob a mira. Tudo em DOM — mais barato e mais acessível do que em canvas.

export class HouseHud {
  private raiz: HTMLDivElement;
  private mira: HTMLDivElement;
  private etiqueta: HTMLDivElement;
  private stick: HTMLDivElement;
  private base: HTMLDivElement;

  constructor(container: HTMLElement) {
    this.raiz = document.createElement("div");
    this.raiz.className = "fp-hud";

    this.mira = document.createElement("div");
    this.mira.className = "fp-mira";

    this.etiqueta = document.createElement("div");
    this.etiqueta.className = "fp-etiqueta";
    this.etiqueta.setAttribute("role", "status");
    this.etiqueta.setAttribute("aria-live", "polite");

    this.base = document.createElement("div");
    this.base.className = "fp-stick-base";
    this.stick = document.createElement("div");
    this.stick.className = "fp-stick";

    this.raiz.append(this.mira, this.etiqueta, this.base, this.stick);
    container.appendChild(this.raiz);
  }

  /** Chamado a cada frame — só toca no DOM quando algo muda. */
  atualizar(controls: FirstPersonControls) {
    const j = controls.joystick;
    if (j.ativo) {
      this.base.style.display = "block";
      this.stick.style.display = "block";
      this.base.style.transform = `translate(${j.ox}px, ${j.oy}px) translate(-50%, -50%)`;
      this.stick.style.transform = `translate(${j.kx}px, ${j.ky}px) translate(-50%, -50%)`;
    } else if (this.base.style.display !== "none") {
      this.base.style.display = "none";
      this.stick.style.display = "none";
    }
  }

  /** `zona` é null quando não há nada sob a mira. */
  definirAlvo(zona: string | null, acao: string) {
    if (zona) {
      this.mira.classList.add("on");
      this.etiqueta.innerHTML = `<span class="z">${zona}</span><span class="a">${acao}</span>`;
      this.etiqueta.classList.add("on");
    } else {
      this.mira.classList.remove("on");
      this.etiqueta.classList.remove("on");
    }
  }

  destroy() {
    this.raiz.remove();
  }
}
