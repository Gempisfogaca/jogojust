import * as THREE from "three";

// Controlos de primeira pessoa. O toque é o alvo principal (brief §3): polegar
// esquerdo anda, polegar direito olha, toque curto inspeciona. O teclado e o
// rato existem para o desktop, nunca como requisito (§16).

const VELOCIDADE = 3.2; // unidades por segundo
const SENSIBILIDADE_TOQUE = 0.0055;
const SENSIBILIDADE_RATO = 0.0022;
const LIMITE_PITCH = 1.45;
const ZONA_JOYSTICK = 0.45; // fração da largura reservada ao joystick
const RAIO_JOYSTICK = 58;
const ZONA_MORTA = 9;
const TOQUE_MAX_MS = 300;
const TOQUE_MAX_PX = 12;

export type ControlsOpcoes = {
  /** Devolve true se a posição (x, z) é caminhável. */
  livre: (x: number, z: number) => boolean;
  /** Chamado quando o jogador carrega para inspecionar (E, clique ou toque). */
  onInteragir: () => void;
  /** Toque directo no ecrã, para apontar sem mira. */
  onTocarEcra?: (x: number, y: number) => void;
};

type Dedo = { id: number; x0: number; y0: number; x: number; y: number; t0: number };

export class FirstPersonControls {
  pos = new THREE.Vector3();
  yaw = 0;
  pitch = 0;

  /** Estado do joystick, para a UI o poder desenhar. */
  joystick: { ativo: boolean; ox: number; oy: number; kx: number; ky: number } = {
    ativo: false,
    ox: 0,
    oy: 0,
    kx: 0,
    ky: 0,
  };

  private alvo: HTMLElement;
  private op: ControlsOpcoes;
  private teclas: Record<string, boolean> = {};
  private dedoMover: Dedo | null = null;
  private dedoOlhar: Dedo | null = null;
  private bloqueado = false;

  constructor(alvo: HTMLElement, op: ControlsOpcoes) {
    this.alvo = alvo;
    this.op = op;

    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onLockChange = this.onLockChange.bind(this);

    alvo.addEventListener("pointerdown", this.onPointerDown);
    alvo.addEventListener("pointermove", this.onPointerMove);
    alvo.addEventListener("pointerup", this.onPointerUp);
    alvo.addEventListener("pointercancel", this.onPointerUp);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    document.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener("pointerlockchange", this.onLockChange);
  }

  destroy() {
    this.alvo.removeEventListener("pointerdown", this.onPointerDown);
    this.alvo.removeEventListener("pointermove", this.onPointerMove);
    this.alvo.removeEventListener("pointerup", this.onPointerUp);
    this.alvo.removeEventListener("pointercancel", this.onPointerUp);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    document.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener("pointerlockchange", this.onLockChange);
    if (document.pointerLockElement === this.alvo) document.exitPointerLock?.();
    this.teclas = {};
  }

  olhar(yaw: number, pitch: number) {
    this.yaw = yaw;
    this.pitch = pitch;
  }

  // --- toque -------------------------------------------------------------------

  private onPointerDown(e: PointerEvent) {
    // A captura é uma comodidade: mantém o dedo agarrado se sair do elemento.
    // Se falhar, o controlo tem de continuar a funcionar à mesma.
    try {
      this.alvo.setPointerCapture(e.pointerId);
    } catch {
      /* ponteiro já libertado ou não capturável */
    }
    const dedo: Dedo = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      x: e.clientX,
      y: e.clientY,
      t0: performance.now(),
    };

    if (e.pointerType === "mouse") {
      // desktop: clicar prende o rato; já preso, clicar inspeciona
      if (document.pointerLockElement === this.alvo) this.op.onInteragir();
      else this.alvo.requestPointerLock?.();
      return;
    }

    const largura = this.alvo.clientWidth;
    const naZonaDeAndar = e.clientX < largura * ZONA_JOYSTICK;
    if (naZonaDeAndar && !this.dedoMover) {
      this.dedoMover = dedo;
      this.joystick = { ativo: true, ox: e.clientX, oy: e.clientY, kx: e.clientX, ky: e.clientY };
    } else if (!this.dedoOlhar) {
      this.dedoOlhar = dedo;
    }
  }

  private onPointerMove(e: PointerEvent) {
    if (this.dedoMover?.id === e.pointerId) {
      this.dedoMover.x = e.clientX;
      this.dedoMover.y = e.clientY;
      const d = this.vetorJoystick();
      this.joystick.kx = this.joystick.ox + d.x * RAIO_JOYSTICK;
      this.joystick.ky = this.joystick.oy + d.y * RAIO_JOYSTICK;
      return;
    }
    if (this.dedoOlhar?.id === e.pointerId) {
      const dx = e.clientX - this.dedoOlhar.x;
      const dy = e.clientY - this.dedoOlhar.y;
      this.dedoOlhar.x = e.clientX;
      this.dedoOlhar.y = e.clientY;
      this.yaw -= dx * SENSIBILIDADE_TOQUE;
      this.pitch -= dy * SENSIBILIDADE_TOQUE;
      this.pitch = Math.max(-LIMITE_PITCH, Math.min(LIMITE_PITCH, this.pitch));
    }
  }

  private onPointerUp(e: PointerEvent) {
    if (this.dedoMover?.id === e.pointerId) {
      this.dedoMover = null;
      this.joystick.ativo = false;
      return;
    }
    if (this.dedoOlhar?.id === e.pointerId) {
      const d = this.dedoOlhar;
      this.dedoOlhar = null;
      // toque curto e quieto = inspecionar o que está debaixo do dedo
      const parado = Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < TOQUE_MAX_PX;
      const rapido = performance.now() - d.t0 < TOQUE_MAX_MS;
      if (parado && rapido) {
        if (this.op.onTocarEcra) this.op.onTocarEcra(e.clientX, e.clientY);
        else this.op.onInteragir();
      }
    }
  }

  private vetorJoystick(): { x: number; y: number } {
    const d = this.dedoMover;
    if (!d) return { x: 0, y: 0 };
    let dx = d.x - d.x0;
    let dy = d.y - d.y0;
    const dist = Math.hypot(dx, dy);
    if (dist < ZONA_MORTA) return { x: 0, y: 0 };
    const clamp = Math.min(dist, RAIO_JOYSTICK);
    dx = (dx / dist) * clamp;
    dy = (dy / dist) * clamp;
    return { x: dx / RAIO_JOYSTICK, y: dy / RAIO_JOYSTICK };
  }

  // --- teclado e rato ------------------------------------------------------------

  private onKeyDown(e: KeyboardEvent) {
    this.teclas[e.code] = true;
    if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      this.op.onInteragir();
    }
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
  }

  private onKeyUp(e: KeyboardEvent) {
    this.teclas[e.code] = false;
  }

  private onMouseMove(e: MouseEvent) {
    if (!this.bloqueado) return;
    this.yaw -= e.movementX * SENSIBILIDADE_RATO;
    this.pitch -= e.movementY * SENSIBILIDADE_RATO;
    this.pitch = Math.max(-LIMITE_PITCH, Math.min(LIMITE_PITCH, this.pitch));
  }

  private onLockChange() {
    this.bloqueado = document.pointerLockElement === this.alvo;
    if (!this.bloqueado) this.teclas = {};
  }

  // --- passo -----------------------------------------------------------------------

  atualizar(dt: number) {
    // frente e direita no plano, a partir do yaw
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const rx = Math.cos(this.yaw);
    const rz = -Math.sin(this.yaw);

    let dx = 0;
    let dz = 0;

    const j = this.vetorJoystick();
    if (j.x !== 0 || j.y !== 0) {
      dx += fx * -j.y + rx * j.x;
      dz += fz * -j.y + rz * j.x;
    }
    const t = this.teclas;
    if (t.KeyW || t.ArrowUp) { dx += fx; dz += fz; }
    if (t.KeyS || t.ArrowDown) { dx -= fx; dz -= fz; }
    if (t.KeyD || t.ArrowRight) { dx += rx; dz += rz; }
    if (t.KeyA || t.ArrowLeft) { dx -= rx; dz -= rz; }

    const mag = Math.hypot(dx, dz);
    if (mag === 0) return;

    const v = VELOCIDADE * dt;
    dx = (dx / mag) * v;
    dz = (dz / mag) * v;
    // resolução por eixo, para deslizar ao longo das paredes
    if (this.op.livre(this.pos.x + dx, this.pos.z)) this.pos.x += dx;
    if (this.op.livre(this.pos.x, this.pos.z + dz)) this.pos.z += dz;
  }
}
