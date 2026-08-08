import type { Aldeia } from "../types";
import { VirtualJoystick } from "./joystick";
import { MARCA } from "../brand";
import { CAMINHO_BRANDMARK, imagemDaMarca } from "../marca-assets";
import { TILE, solidoEm, tileEm } from "./tiles";

type Dir = "baixo" | "cima" | "esq" | "dir";

const VELOCIDADE = 5.2; // tiles por segundo
const RAIO_COLISAO = 0.32; // meio-corpo em tiles
const DPR_MAX = 2;

export type MapCallbacks = {
  onEntrarCasa: (casaId: string) => void;
};

/**
 * Mapa 2D em canvas. Vista de cima, deslocação livre por joystick ou toque no
 * destino. Câmara segue a personagem com deadzone. Culling dos tiles fora do
 * ecrã. Ver brief §5 e §13.
 */
export class MapScene {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private ativo = false;
  private ultimoMs = 0;

  private aldeia: Aldeia;
  private callbacks: MapCallbacks;
  private casasReparadas = new Set<string>();

  // posição da personagem em unidades de tile (float)
  private px: number;
  private py: number;
  private dir: Dir = "baixo";
  private andando = false;
  private passoFase = 0;

  private joystick = new VirtualJoystick();
  private destino: { x: number; y: number } | null = null;
  private forated = new Set<string>(); // portas já "consumidas" até sair do tile

  private cam = { x: 0, y: 0 };
  private largura = 0;
  private altura = 0;
  private dpr = 1;

  constructor(container: HTMLElement, aldeia: Aldeia, callbacks: MapCallbacks) {
    this.aldeia = aldeia;
    this.callbacks = callbacks;
    this.px = aldeia.spawn.x + 0.5;
    this.py = aldeia.spawn.y + 0.5;

    this.canvas = document.createElement("canvas");
    this.canvas.className = "map-canvas";
    this.canvas.style.touchAction = "none";
    container.appendChild(this.canvas);
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponível");
    this.ctx = ctx;

    this.onResize = this.onResize.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    window.addEventListener("resize", this.onResize);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointercancel", this.onPointerUp);
    this.onResize();
  }

  marcarReparada(casaId: string) {
    this.casasReparadas.add(casaId);
  }

  resume() {
    if (this.ativo) return;
    this.ativo = true;
    this.canvas.style.display = "block";
    this.ultimoMs = performance.now();
    this.loop();
  }

  pause() {
    this.ativo = false;
    cancelAnimationFrame(this.raf);
    this.canvas.style.display = "none";
    this.joystick.end();
    this.destino = null;
  }

  destroy() {
    this.pause();
    window.removeEventListener("resize", this.onResize);
    this.canvas.remove();
  }

  // --- input -----------------------------------------------------------------

  private onResize() {
    const rect = this.canvas.parentElement!.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX);
    this.largura = rect.width;
    this.altura = rect.height;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
  }

  private onPointerDown(e: PointerEvent) {
    this.canvas.setPointerCapture(e.pointerId);
    const metadeEsq = e.offsetX < this.largura * 0.55;
    if (metadeEsq && this.joystick.pointerId === null) {
      this.joystick.begin(e.pointerId, e.offsetX, e.offsetY);
      this.destino = null;
    } else {
      // toque no destino: converter para tile de mundo
      this.destino = this.ecraParaTile(e.offsetX, e.offsetY);
    }
  }

  private onPointerMove(e: PointerEvent) {
    if (e.pointerId === this.joystick.pointerId) {
      this.joystick.move(e.offsetX, e.offsetY);
    }
  }

  private onPointerUp(e: PointerEvent) {
    if (e.pointerId === this.joystick.pointerId) this.joystick.end();
  }

  private ecraParaTile(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx + this.cam.x) / TILE,
      y: (sy + this.cam.y) / TILE,
    };
  }

  // --- loop -------------------------------------------------------------------

  private loop = () => {
    if (!this.ativo) return;
    const agora = performance.now();
    const dt = Math.min((agora - this.ultimoMs) / 1000, 0.05);
    this.ultimoMs = agora;
    this.update(dt);
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    let vx = 0;
    let vy = 0;

    const j = this.joystick.vetor;
    if (j.x !== 0 || j.y !== 0) {
      vx = j.x;
      vy = j.y;
      this.destino = null;
    } else if (this.destino) {
      const dx = this.destino.x - this.px;
      const dy = this.destino.y - this.py;
      const d = Math.hypot(dx, dy);
      if (d < 0.12) {
        this.destino = null;
      } else {
        vx = dx / d;
        vy = dy / d;
      }
    }

    const mov = Math.hypot(vx, vy);
    this.andando = mov > 0.01;
    if (this.andando) {
      if (Math.abs(vx) > Math.abs(vy)) this.dir = vx > 0 ? "dir" : "esq";
      else this.dir = vy > 0 ? "baixo" : "cima";
      this.passoFase += dt * 8;

      const passo = VELOCIDADE * dt;
      this.moverComColisao(vx * passo, vy * passo);
    }

    this.atualizarPortas();
    this.atualizarCamera();
  }

  private moverComColisao(dx: number, dy: number) {
    // resolução por eixo, para deslizar ao longo das paredes
    const nx = this.px + dx;
    if (!this.colide(nx, this.py)) this.px = nx;
    const ny = this.py + dy;
    if (!this.colide(this.px, ny)) this.py = ny;
  }

  private colide(cx: number, cy: number): boolean {
    const r = RAIO_COLISAO;
    const tm = this.aldeia.tilemap;
    // testa os 4 cantos do círculo de colisão
    const pts = [
      [cx - r, cy - r],
      [cx + r, cy - r],
      [cx - r, cy + r],
      [cx + r, cy + r],
    ];
    for (const [x, y] of pts) {
      if (solidoEm(tm, Math.floor(x), Math.floor(y))) return true;
    }
    return false;
  }

  private atualizarPortas() {
    for (const porta of this.aldeia.portas) {
      const cx = porta.tile.x + 0.5;
      const cy = porta.tile.y + 0.5;
      const perto = Math.hypot(this.px - cx, this.py - cy) < 0.45;
      const chave = porta.casaId;
      if (perto && !this.forated.has(chave)) {
        this.forated.add(chave);
        this.callbacks.onEntrarCasa(porta.casaId);
      } else if (!perto) {
        this.forated.delete(chave);
      }
    }
  }

  private atualizarCamera() {
    const worldX = this.px * TILE;
    const worldY = this.py * TILE;
    const mapaW = this.aldeia.tilemap[0].length * TILE;
    const mapaH = this.aldeia.tilemap.length * TILE;

    // deadzone central
    const dzW = this.largura * 0.28;
    const dzH = this.altura * 0.28;
    const alvoMinX = this.cam.x + this.largura / 2 - dzW / 2;
    const alvoMaxX = this.cam.x + this.largura / 2 + dzW / 2;
    if (worldX < alvoMinX) this.cam.x -= alvoMinX - worldX;
    if (worldX > alvoMaxX) this.cam.x += worldX - alvoMaxX;
    const alvoMinY = this.cam.y + this.altura / 2 - dzH / 2;
    const alvoMaxY = this.cam.y + this.altura / 2 + dzH / 2;
    if (worldY < alvoMinY) this.cam.y -= alvoMinY - worldY;
    if (worldY > alvoMaxY) this.cam.y += worldY - alvoMaxY;

    // clamp aos limites do mapa (centra se o mapa for menor que o ecrã)
    if (mapaW <= this.largura) this.cam.x = (mapaW - this.largura) / 2;
    else this.cam.x = Math.max(0, Math.min(this.cam.x, mapaW - this.largura));
    if (mapaH <= this.altura) this.cam.y = (mapaH - this.altura) / 2;
    else this.cam.y = Math.max(0, Math.min(this.cam.y, mapaH - this.altura));
  }

  // --- render -----------------------------------------------------------------

  private render() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.largura, this.altura);
    ctx.fillStyle = "#a89a7c";
    ctx.fillRect(0, 0, this.largura, this.altura);

    const tm = this.aldeia.tilemap;
    // culling: só os tiles visíveis
    const x0 = Math.max(0, Math.floor(this.cam.x / TILE));
    const y0 = Math.max(0, Math.floor(this.cam.y / TILE));
    const x1 = Math.min(tm[0].length - 1, Math.ceil((this.cam.x + this.largura) / TILE));
    const y1 = Math.min(tm.length - 1, Math.ceil((this.cam.y + this.altura) / TILE));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        this.desenharTile(ctx, x, y);
      }
    }

    this.desenharMarcadoresPorta(ctx);
    this.desenharPersonagem(ctx);
    this.joystick.draw(ctx);
  }

  private worldPx(tx: number, ty: number): [number, number] {
    return [tx * TILE - this.cam.x, ty * TILE - this.cam.y];
  }

  private desenharTile(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const def = tileEm(this.aldeia.tilemap, x, y);
    if (!def) return;
    const [sx, sy] = this.worldPx(x, y);
    ctx.fillStyle = def.cor;
    ctx.fillRect(sx, sy, TILE + 1, TILE + 1);

    if (def.detalhe === "arvore") {
      ctx.fillStyle = "#4a5c3a";
      ctx.beginPath();
      ctx.arc(sx + TILE / 2, sy + TILE / 2, TILE * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5c7048";
      ctx.beginPath();
      ctx.arc(sx + TILE / 2 - 3, sy + TILE / 2 - 3, TILE * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (def.detalhe === "lavadouro") {
      ctx.fillStyle = "#8a9099";
      ctx.fillRect(sx + 2, sy + 6, TILE - 4, TILE - 12);
      ctx.fillStyle = "#6d7a86";
      ctx.fillRect(sx + 6, sy + 10, TILE - 12, TILE - 20);
    } else if (def.detalhe === "casa" || def.detalhe === "casaJogavel") {
      this.desenharCasa(ctx, x, y, sx, sy, def.detalhe === "casaJogavel");
    }
  }

  /**
   * Uma casa é um bloco de tiles, não um tile. A fiada de cima do bloco leva o
   * telhado; as de baixo levam a parede. Sem isto, um bloco 3×3 lê-se às listras.
   */
  private desenharCasa(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    sx: number,
    sy: number,
    jogavel: boolean,
  ) {
    const tm = this.aldeia.tilemap;
    const ehCasa = (cx: number, cy: number) => {
      if (cy < 0 || cy >= tm.length) return false;
      const c = tm[cy][cx];
      return c === "H" || c === "C";
    };
    const topo = !ehCasa(x, y - 1);
    const base = !ehCasa(x, y + 1);
    const reparada = jogavel && this.casasReparadas.has(this.aldeia.portas[0]?.casaId ?? "");

    let telhado: string;
    let parede: string;
    if (!jogavel) {
      telhado = "#7a6c58";
      parede = "#c8bda6";
    } else if (reparada) {
      telhado = MARCA.laranja; // telha limpa
      parede = MARCA.creme; // parede caiada
    } else {
      telhado = "#4b4437"; // telha escura com musgo
      parede = "#8f7d63"; // reboco manchado
    }

    if (topo) {
      ctx.fillStyle = telhado;
      ctx.fillRect(sx, sy, TILE + 1, TILE + 1);
      // linha de cumeeira
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.fillRect(sx, sy + 4, TILE + 1, 3);
    } else {
      ctx.fillStyle = parede;
      ctx.fillRect(sx, sy, TILE + 1, TILE + 1);
      if (base) {
        // rodapé / soco
        ctx.fillStyle = "rgba(0,0,0,0.16)";
        ctx.fillRect(sx, sy + TILE - 6, TILE + 1, 7);
      }
    }
  }

  private desenharMarcadoresPorta(ctx: CanvasRenderingContext2D) {
    for (const porta of this.aldeia.portas) {
      const reparada = this.casasReparadas.has(porta.casaId);
      const [sx, sy] = this.worldPx(porta.tile.x + 0.5, porta.tile.y + 0.5);
      // marcador discreto e constante (não intermitente), brief §5
      ctx.save();
      ctx.globalAlpha = reparada ? 0.5 : 0.95;
      ctx.fillStyle = reparada ? MARCA.verdeClaro : MARCA.amarelo;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 16);
      ctx.lineTo(sx + 7, sy - 4);
      ctx.lineTo(sx - 7, sy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  /**
   * O voluntário, de t-shirt branca com o logótipo do Just a Change.
   * O logótipo só aparece quando a personagem está virada para o jogador — de
   * costas ou de perfil não se veria, e fingir que sim estragava a leitura.
   */
  private desenharPersonagem(ctx: CanvasRenderingContext2D) {
    const [sx, sy] = this.worldPx(this.px, this.py);
    const bob = this.andando ? Math.sin(this.passoFase) * 2 : 0;
    const passo = this.andando ? Math.sin(this.passoFase) * 2.5 : 0;
    const topo = sy - 13 + bob;
    const LARG = 20;
    const ALT = 21;

    // sombra de contacto
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = MARCA.verdeEscuro;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 10, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // pernas
    ctx.fillStyle = "#6b6250";
    ctx.fillRect(sx - 7, sy + 5, 6, 6 + passo);
    ctx.fillRect(sx + 1, sy + 5, 6, 6 - passo);

    // t-shirt branca
    ctx.fillStyle = "#fbfaf6";
    ctx.fillRect(sx - LARG / 2, topo, LARG, ALT);
    // mangas, um tom abaixo, para o tronco se destacar
    ctx.fillStyle = "#e9e6dc";
    ctx.fillRect(sx - LARG / 2 - 3, topo + 2, 3, 9);
    ctx.fillRect(sx + LARG / 2, topo + 2, 3, 9);
    // gola
    ctx.fillStyle = "#d8d4c6";
    ctx.fillRect(sx - 4, topo, 8, 2.5);

    // Logótipo ao peito, visível em qualquer direção. Não é o que aconteceria
    // numa t-shirt a sério, mas a marca tem de se ler sempre — é ela que diz
    // de quem é o voluntário.
    const img = imagemDaMarca(CAMINHO_BRANDMARK);
    if (img.complete && img.naturalWidth > 0) {
      const w = 11;
      const h = (img.naturalHeight / img.naturalWidth) * w;
      ctx.drawImage(img, sx - w / 2, topo + 4.5, w, h);
    } else {
      // enquanto não carrega, uma marca verde no sítio certo
      ctx.fillStyle = MARCA.verde;
      ctx.fillRect(sx - 4, topo + 7, 8, 6);
    }

    // cabeça
    ctx.fillStyle = "#e8c9a0";
    ctx.beginPath();
    ctx.arc(sx, topo - 5, 7, 0, Math.PI * 2);
    ctx.fill();
    // cabelo, do lado oposto ao que se vê a cara
    ctx.fillStyle = "#4a3a2a";
    ctx.beginPath();
    ctx.arc(sx, topo - 7 + (this.dir === "cima" ? 2 : 0), 7, Math.PI, Math.PI * 2);
    ctx.fill();

    // olhos: só de frente ou de perfil
    if (this.dir !== "cima") {
      ctx.fillStyle = "#3a2f26";
      const dx = this.dir === "esq" ? -3 : this.dir === "dir" ? 3 : 0;
      const sep = this.dir === "baixo" ? 2.6 : 0;
      ctx.beginPath();
      ctx.arc(sx + dx - sep, topo - 4, 1.1, 0, Math.PI * 2);
      if (sep) ctx.arc(sx + dx + sep, topo - 4, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
