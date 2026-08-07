import { MARCA } from "../brand";

// Joystick virtual invocado onde o polegar tocar (brief §5). Tolerância generosa:
// a deslocação não pode exigir precisão fina (§16).

const RAIO = 56; // raio máximo do curso, em px de ecrã
const ZONA_MORTA = 8;

export class VirtualJoystick {
  ativo = false;
  private ox = 0;
  private oy = 0;
  private px = 0;
  private py = 0;
  pointerId: number | null = null;

  begin(id: number, x: number, y: number) {
    this.pointerId = id;
    this.ativo = true;
    this.ox = this.px = x;
    this.oy = this.py = y;
  }

  move(x: number, y: number) {
    if (!this.ativo) return;
    this.px = x;
    this.py = y;
  }

  end() {
    this.ativo = false;
    this.pointerId = null;
  }

  /** Vetor de deslocação normalizado (-1..1), (0,0) se dentro da zona morta. */
  get vetor(): { x: number; y: number } {
    if (!this.ativo) return { x: 0, y: 0 };
    let dx = this.px - this.ox;
    let dy = this.py - this.oy;
    const dist = Math.hypot(dx, dy);
    if (dist < ZONA_MORTA) return { x: 0, y: 0 };
    const clamp = Math.min(dist, RAIO);
    dx = (dx / dist) * clamp;
    dy = (dy / dist) * clamp;
    return { x: dx / RAIO, y: dy / RAIO };
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.ativo) return;
    const kx = this.ox + this.vetor.x * RAIO;
    const ky = this.oy + this.vetor.y * RAIO;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(this.ox, this.oy, RAIO, 0, Math.PI * 2);
    ctx.fillStyle = MARCA.verdeEscuro;
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(kx, ky, 24, 0, Math.PI * 2);
    ctx.fillStyle = MARCA.creme;
    ctx.fill();
    ctx.restore();
  }
}
