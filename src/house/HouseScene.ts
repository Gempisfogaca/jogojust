import * as THREE from "three";
import type { Casa, EstadoCasa, Patologia } from "../types";
import { FirstPersonControls } from "./controls";
import { HouseHud } from "./hud";
import { COR } from "./palette";
import { MARCA } from "../brand";
import { CAMINHO_LOGO } from "../marca-assets";

// Interior em primeira pessoa, construído em blocos — herdado do protótipo v1.
// O jogador entra pela rua, percorre a casa e olha para o que está mal.
// Sem shadow maps (brief §13): sombras não são pintadas, a luz é chapada.

const REDUZIR_MOV = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const ALT = 3; // altura das paredes, em blocos
const OLHO = 1.62; // altura dos olhos
const ALCANCE = 6; // distância máxima a que se consegue inspecionar

export type HouseCallbacks = {
  onTocarPatologia: (patologiaId: string) => void;
  onSair: () => void;
};

/** O que está sob a mira neste momento. */
export type Alvo = { patologiaId: string; distancia: number } | null;

export class HouseScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private relogio = new THREE.Clock();
  private raf = 0;
  private ativo = false;

  private controls: FirstPersonControls | null = null;
  private hud: HouseHud | null = null;
  private callbacks: HouseCallbacks | null = null;
  private estadoCasa: EstadoCasa | null = null;
  private casa: Casa | null = null;

  private planta: string[] = [];
  private larg = 0;
  private prof = 0;

  private tags = new Map<string, THREE.Object3D[]>();
  private interativos: THREE.Object3D[] = [];
  private marcadores = new Map<string, THREE.Sprite>();
  private raycaster = new THREE.Raycaster();
  private alvo: Alvo = null;

  private pos = new THREE.Vector3();
  private descartaveis: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [];

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.domElement.className = "house-canvas";
    this.renderer.domElement.style.touchAction = "none";
    this.camera = new THREE.PerspectiveCamera(74, 1, 0.1, 160);
    this.camera.rotation.order = "YXZ";
    this.onResize = this.onResize.bind(this);
  }

  // --- ciclo de vida -----------------------------------------------------------

  abrir(casa: Casa, estado: EstadoCasa, callbacks: HouseCallbacks) {
    this.casa = casa;
    this.callbacks = callbacks;
    this.planta = casa.planta;
    this.larg = casa.planta[0].length;
    this.prof = casa.planta.length;

    this.container.appendChild(this.renderer.domElement);
    window.addEventListener("resize", this.onResize);

    this.scene.background = new THREE.Color(COR.ceu);
    this.scene.fog = new THREE.Fog(COR.ceu, 24, 70);

    this.construirLuz();
    this.construirEnvolvente();
    this.construirCasa();
    this.construirMobiliario();
    this.construirEstadosPatologia();
    this.registarInterativos(casa);
    this.construirMarcadores(casa);

    // O jogador começa na rua, em frente à porta: vê a fachada antes de entrar.
    const portaX = this.colunaDaPorta() + 0.5;
    this.pos.set(portaX, OLHO, this.prof + 3.4);

    this.controls = new FirstPersonControls(this.renderer.domElement, {
      livre: (x, z) => this.livre(x, z),
      onInteragir: () => this.interagir(),
      onTocarEcra: (x, y) => this.tocarEm(x, y),
    });
    this.controls.pos.copy(this.pos);
    this.controls.olhar(0, -0.06);
    this.hud = new HouseHud(this.container);
    this.estadoCasa = estado;

    // reflete patologias já reparadas (o jogador pode reentrar na casa)
    for (const p of casa.patologias) {
      if (estado.patologias[p.id] === "reparada") this.aplicarReparacao(p, false);
    }

    this.onResize();
    this.ativo = true;
    this.relogio.start();
    this.loop();
  }

  fechar() {
    this.ativo = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    this.controls?.destroy();
    this.controls = null;
    this.hud?.destroy();
    this.hud = null;
    this.estadoCasa = null;
    this.renderer.domElement.parentElement?.removeChild(this.renderer.domElement);

    for (const d of this.descartaveis) d.dispose();
    this.descartaveis = [];
    this.scene.clear();
    this.scene.fog = null;
    this.tags.clear();
    this.marcadores.clear();
    this.interativos = [];
    this.alvo = null;
    this.casa = null;
    this.callbacks = null;
  }

  destroy() {
    this.fechar();
    this.renderer.dispose();
  }

  get controlos(): FirstPersonControls | null {
    return this.controls;
  }

  // --- construção ---------------------------------------------------------------

  private guardar<T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(x: T): T {
    this.descartaveis.push(x);
    return x;
  }

  private mat(cor: number, extra?: THREE.MeshLambertMaterialParameters) {
    return this.guardar(new THREE.MeshLambertMaterial({ color: cor, ...extra }));
  }

  private caixa(
    w: number,
    h: number,
    d: number,
    cor: number | THREE.Material,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh {
    const material = cor instanceof THREE.Material ? cor : this.mat(cor);
    const m = new THREE.Mesh(this.guardar(new THREE.BoxGeometry(w, h, d)), material);
    m.position.set(x, y, z);
    this.scene.add(m);
    return m;
  }

  /** Blocos repetidos num só draw call. */
  private instanciar(
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    lista: [number, number, number, number?][],
  ): THREE.InstancedMesh {
    const m = new THREE.InstancedMesh(this.guardar(geo), material, lista.length);
    const aux = new THREE.Object3D();
    lista.forEach((t, i) => {
      aux.position.set(t[0], t[1], t[2]);
      aux.rotation.set(0, t[3] ?? 0, 0);
      aux.updateMatrix();
      m.setMatrixAt(i, aux.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    this.scene.add(m);
    return m;
  }

  private tag(nome: string, obj: THREE.Object3D) {
    obj.userData.estadoTag = nome;
    const arr = this.tags.get(nome) ?? [];
    arr.push(obj);
    this.tags.set(nome, arr);
    if (!obj.parent) this.scene.add(obj);
  }

  private construirLuz() {
    // Uma hemisférica + uma direcional, sem sombras. Duas pontuais fracas para
    // o interior não ficar cego — o mínimo para se ver dentro de casa.
    // O tom de baixo é claro de propósito: sem sombras a sério, é ele que
    // impede que o sub-beirado e os tetos fiquem pretos.
    this.scene.add(new THREE.HemisphereLight(0xc3d8ec, 0x9d8b70, 1.05));
    // O sol bate de frente para a rua: é ali que estão a fachada e a cobertura,
    // e é ali que a parede caiada tem de se ler como caiada.
    const sol = new THREE.DirectionalLight(0xfff6e6, 1.15);
    sol.position.set(-9, 20, 26);
    this.scene.add(sol);
    for (const [x, z, i] of [
      [3, 3, 0.55],
      [3.5, 7, 0.45],
      [8, 6.5, 0.4],
    ]) {
      const luz = new THREE.PointLight(0xffe7bc, i, 11);
      luz.position.set(x, 2.35, z);
      this.scene.add(luz);
    }
  }

  private construirEnvolvente() {
    const terreno = new THREE.Mesh(
      this.guardar(new THREE.PlaneGeometry(160, 160)),
      this.mat(COR.terra),
    );
    terreno.rotation.x = -Math.PI / 2;
    terreno.position.set(this.larg / 2, -0.2, this.prof / 2);
    this.scene.add(terreno);

    // calçada irregular à entrada, em cubos
    const pedras: [number, number, number, number?][] = [];
    for (let x = -1.5; x < this.larg + 1.5; x += 0.34) {
      for (let z = this.prof + 0.2; z < this.prof + 6; z += 0.34) {
        pedras.push([x, -0.12, z, ((x * 7 + z * 13) % 1) * 0.4]);
      }
    }
    this.instanciar(new THREE.BoxGeometry(0.3, 0.18, 0.3), this.mat(COR.calcada), pedras);

    // casas vizinhas encostadas, muro de pedra, poste com cabos
    this.vizinha(-3.4, 3, 5, 7, 4.6, COR.vizinhoA);
    this.vizinha(this.larg + 3.4, 5, 5, 8, 3.4, COR.vizinhoB);
    this.caixa(0.22, 6.2, 0.22, COR.viga, this.larg + 1.6, 3.1, this.prof + 1.4);
    this.caixa(9, 0.06, 0.06, 0x2a2a2a, this.larg - 3, 5.6, this.prof + 1.2);
  }

  private vizinha(x: number, z: number, w: number, d: number, h: number, cor: number) {
    this.caixa(w, h, d, cor, x, h / 2, z);
    this.caixa(w + 0.4, 0.5, d + 0.4, COR.telhaNova, x, h + 0.22, z);
  }

  /** Paredes, vãos e cobertura, tudo em blocos de 1 m. */
  private construirCasa() {
    const paredeMat = this.mat(COR.paredeSuja);
    const socoMat = this.mat(COR.socoVelho);
    const blocos: [number, number, number, number?][] = [];
    const socos: [number, number, number, number?][] = [];
    const janelas: [number, number, number, number?][] = [];

    for (let j = 0; j < this.prof; j++) {
      for (let i = 0; i < this.larg; i++) {
        const c = this.planta[j][i];
        if (c !== "W" && c !== "N") continue;
        const x = i + 0.5;
        const z = j + 0.5;
        if (c === "W") {
          for (let y = 0; y < ALT; y++) blocos.push([x, y + 0.5, z]);
        } else {
          // parede com vão de janela: cheia em baixo e em cima, vazia ao meio
          blocos.push([x, 0.5, z]);
          blocos.push([x, 2.5, z]);
          janelas.push([x, 1.5, z]);
        }
        socos.push([x, 0.12, z]);
      }
    }

    this.instanciar(new THREE.BoxGeometry(1, 1, 1), paredeMat, blocos);
    this.instanciar(new THREE.BoxGeometry(1.04, 0.25, 1.04), socoMat, socos);
    this.instanciar(
      new THREE.BoxGeometry(1.02, 1, 1.02),
      this.mat(COR.vidro, { transparent: true, opacity: 0.45 }),
      janelas,
    );

    // travessas de madeira sobre os vãos de porta
    for (let i = 0; i < this.larg; i++) {
      for (let j = 0; j < this.prof; j++) {
        if (this.planta[j][i] !== "D") continue;
        this.caixa(1, 1, 1, COR.viga, i + 0.5, 2.5, j + 0.5);
      }
    }
  }

  private construirMobiliario() {
    const madeira = this.mat(COR.madeiraMovel);
    const tecido = this.mat(COR.tecido);
    // cama encostada à parede do fundo
    this.caixa(1.4, 0.45, 2.1, madeira, 1.9, 0.25, 2.2);
    this.caixa(1.4, 0.22, 1.5, tecido, 1.9, 0.58, 2.5);
    this.caixa(1.3, 0.5, 0.25, madeira, 1.9, 0.72, 1.25);
    // cómoda com fotografias
    this.caixa(1.6, 1, 0.6, madeira, 7.5, 0.5, 1.4);
    this.caixa(0.25, 0.32, 0.06, COR.caixilho, 7.1, 1.16, 1.4);
    this.caixa(0.22, 0.28, 0.06, COR.caixilho, 7.7, 1.14, 1.4);
    // mesa e cadeiras
    this.caixa(1.5, 0.12, 1.1, madeira, 3.4, 0.85, 6.4);
    for (const [px, pz] of [
      [2.8, 6],
      [2.8, 6.8],
      [4, 6],
      [4, 6.8],
    ]) {
      this.caixa(0.12, 0.85, 0.12, madeira, px, 0.42, pz);
    }
    this.caixa(0.55, 0.95, 0.55, madeira, 4.5, 0.48, 6.4);
    this.caixa(0.5, 0.3, 0.5, tecido, 4.5, 1.05, 6.4); // roupa na cadeira
    // fogão e banca
    this.caixa(1.2, 0.9, 0.7, this.mat(COR.louca), 1.6, 0.45, 8.2);
  }

  private construirEstadosPatologia() {
    const meiaL = this.larg / 2;

    // ---- COBERTURA -----------------------------------------------------------
    // Duas águas assentes no topo das paredes, com beirado. O degrau entre
    // fiadas (0.08) é menor do que a espessura da telha (0.13), por isso a
    // cobertura fecha — não se vê o vão por baixo.
    const telhaVelha: [number, number, number, number?][] = [];
    const telhaNova: [number, number, number, number?][] = [];
    const ripas: [number, number, number, number?][] = [];
    const cumeeiras: [number, number, number, number?][] = [];
    const alturaTelha = (i: number) => ALT + (1 - Math.abs(i - meiaL) / meiaL);

    for (let j = -0.7; j < this.prof + 0.7; j += 0.62) {
      for (let i = -0.7; i < this.larg + 0.7; i += 0.44) {
        const y = alturaTelha(i);
        // algumas telhas em falta, com o ripado à vista por baixo
        const falta = ((i * 3.1 + j * 5.7) | 0) % 11 === 0;
        if (falta) ripas.push([i, y - 0.13, j]);
        else telhaVelha.push([i, y, j]);
        telhaNova.push([i, y, j]);
      }
      cumeeiras.push([meiaL, ALT + 1.06, j]);
    }
    const grupoVelho = new THREE.Group();
    const tv = this.instanciar(
      new THREE.BoxGeometry(0.46, 0.13, 0.66),
      this.mat(COR.telhaMusgo),
      telhaVelha,
    );
    const rp = this.instanciar(
      new THREE.BoxGeometry(0.5, 0.08, 0.7),
      this.mat(COR.ripa),
      ripas,
    );
    const cvOld = this.instanciar(
      new THREE.BoxGeometry(0.55, 0.2, 0.7),
      this.mat(COR.telhaVelha),
      cumeeiras,
    );
    grupoVelho.add(tv, rp, cvOld);
    this.scene.add(grupoVelho);
    this.tag("telhado-degradado", grupoVelho);

    const grupoNovo = new THREE.Group();
    const tn = this.instanciar(
      new THREE.BoxGeometry(0.46, 0.13, 0.66),
      this.mat(COR.telhaNova),
      telhaNova,
    );
    const cvNew = this.instanciar(
      new THREE.BoxGeometry(0.55, 0.2, 0.7),
      this.mat(COR.cumeeira),
      cumeeiras,
    );
    grupoNovo.add(tn, cvNew);
    grupoNovo.visible = false;
    this.scene.add(grupoNovo);
    this.tag("telhado-limpo", grupoNovo);

    // poça no soalho, por baixo da infiltração
    const poca = new THREE.Mesh(
      this.guardar(new THREE.CircleGeometry(0.7, 20)),
      this.mat(0x2b3a44, { transparent: true, opacity: 0.75 }),
    );
    poca.rotation.x = -Math.PI / 2;
    poca.position.set(3.2, 0.06, 2.6);
    this.tag("poca", poca);

    // ---- TETO INTERIOR --------------------------------------------------------
    // Cobre a planta toda, incluindo por cima das paredes: assim o telhado não
    // se vê de dentro. O ladrilhado é calculado para assentar exactamente na
    // planta — se transbordar, tapa o telhado quando se olha da rua.
    const nx = Math.ceil(this.larg / 0.9);
    const nz = Math.ceil(this.prof / 0.9);
    const placaW = this.larg / nx;
    const placaD = this.prof / nz;
    const placas: [number, number, number, number?][] = [];
    for (let a = 0; a < nz; a++) {
      for (let b = 0; b < nx; b++) {
        placas.push([(b + 0.5) * placaW, ALT - 0.08, (a + 0.5) * placaD]);
      }
    }
    const tetoVelho = this.instanciar(
      new THREE.BoxGeometry(placaW, 0.1, placaD),
      this.mat(COR.fibrocimento),
      placas,
    );
    this.tag("teto-manchado", tetoVelho);
    // mancha de infiltração a alastrar de um canto
    for (const [mx, mz, r] of [
      [3, 2.4, 1.3],
      [2.2, 1.6, 0.9],
      [3.9, 3.1, 0.6],
    ]) {
      const mancha = new THREE.Mesh(
        this.guardar(new THREE.CircleGeometry(r, 20)),
        this.mat(0x2e2317, { transparent: true, opacity: 0.7 }),
      );
      mancha.rotation.x = Math.PI / 2;
      mancha.position.set(mx, ALT - 0.14, mz);
      this.tag("teto-manchado", mancha);
    }
    const tetoNovo = this.instanciar(
      new THREE.BoxGeometry(placaW, 0.1, placaD),
      this.mat(COR.tetoNovo),
      placas,
    );
    tetoNovo.visible = false;
    this.tag("teto-liso", tetoNovo);

    // ---- PAVIMENTO ------------------------------------------------------------
    // Duas tábuas por célula, e só nas células caminháveis — sem entrar pelas
    // paredes nem sair pela porta fora.
    // Quatro tábuas por célula, e só nas células caminháveis. Por baixo vai uma
    // base contínua: sem ela, um raio que passe exactamente na junta entre duas
    // tábuas não acerta em nada e o soalho deixa de ser inspecionável.
    const tabuas: [number, number, number, number?][] = [];
    const bases: [number, number, number, number?][] = [];
    for (let j = 0; j < this.prof; j++) {
      for (let i = 0; i < this.larg; i++) {
        if (this.solidoEm(i, j)) continue;
        bases.push([i + 0.5, 0.01, j + 0.5]);
        for (const [dx, dz] of [
          [0.25, 0.25],
          [0.75, 0.25],
          [0.25, 0.75],
          [0.75, 0.75],
        ]) {
          tabuas.push([i + dx, 0.04, j + dz]);
        }
      }
    }

    const grupoPodre = new THREE.Group();
    grupoPodre.add(
      this.semAdicionar(new THREE.BoxGeometry(1, 0.04, 1), this.mat(COR.tabuaPodre), bases),
      this.semAdicionar(new THREE.BoxGeometry(0.46, 0.06, 0.46), this.mat(COR.tabuaPodre), tabuas),
    );
    this.scene.add(grupoPodre);
    this.tag("chao-podre", grupoPodre);

    const grupoCeramico = new THREE.Group();
    grupoCeramico.add(
      this.semAdicionar(new THREE.BoxGeometry(1, 0.04, 1), this.mat(COR.ceramicoBase), bases),
      this.semAdicionar(new THREE.BoxGeometry(0.46, 0.06, 0.46), this.mat(COR.ceramico), tabuas),
    );
    grupoCeramico.visible = false;
    this.scene.add(grupoCeramico);
    this.tag("chao-novo", grupoCeramico);

    // ---- CASA DE BANHO --------------------------------------------------------
    const wcVelho = new THREE.Group();
    // azulejo cor de laranja até meia altura
    const azul: [number, number, number, number?][] = [];
    for (let j = 5; j <= 8; j++) {
      for (let i = 7; i <= 9; i++) {
        if (this.solidoEm(i, j)) continue;
        azul.push([i + 0.5, 0.75, j + 0.02]);
      }
    }
    wcVelho.add(
      this.semAdicionar(
        new THREE.BoxGeometry(1, 1.5, 0.08),
        this.mat(COR.azulejoLaranja),
        azul,
      ),
    );
    // banheira com degrau alto
    const banheira = new THREE.Mesh(
      this.guardar(new THREE.BoxGeometry(1.5, 0.75, 0.9)),
      this.mat(COR.louca),
    );
    banheira.position.set(8.2, 0.38, 6);
    wcVelho.add(banheira);
    this.scene.add(wcVelho);
    this.tag("wc-antigo", wcVelho);

    const wcNovo = new THREE.Group();
    const base = new THREE.Mesh(
      this.guardar(new THREE.BoxGeometry(1.6, 0.06, 1)),
      this.mat(COR.louca),
    );
    base.position.set(8.2, 0.06, 6);
    const barra = new THREE.Mesh(
      this.guardar(new THREE.BoxGeometry(0.08, 0.08, 0.9)),
      this.mat(COR.metal),
    );
    barra.position.set(8.95, 0.95, 6);
    wcNovo.add(base, barra);
    wcNovo.visible = false;
    this.scene.add(wcNovo);
    this.tag("wc-novo", wcNovo);

    // ---- FACHADA --------------------------------------------------------------
    const sujos: [number, number, number, number?][] = [];
    const caiados: [number, number, number, number?][] = [];
    const jFrente = this.prof - 1;
    for (let i = 0; i < this.larg; i++) {
      const c = this.planta[jFrente][i];
      if (c !== "W" && c !== "N") continue;
      for (let y = 0; y < ALT; y++) {
        if (c === "N" && y === 1) continue; // o vão da janela fica livre
        sujos.push([i + 0.5, y + 0.5, jFrente + 1.03]);
        caiados.push([i + 0.5, y + 0.5, jFrente + 1.03]);
      }
    }
    const fachadaSuja = this.instanciar(
      new THREE.BoxGeometry(1, 1, 0.1),
      this.mat(COR.rebocoManchado),
      sujos,
    );
    this.tag("parede-suja", fachadaSuja);
    const fachadaCaiada = this.instanciar(
      new THREE.BoxGeometry(1, 1, 0.1),
      this.mat(COR.paredeNova),
      caiados,
    );
    fachadaCaiada.visible = false;
    this.tag("parede-caiada", fachadaCaiada);

    this.construirPlaca(jFrente);
  }

  /**
   * Placa de azulejo com o logótipo, ao lado da porta. Aparece com a fachada
   * caiada — na obra a placa é o último gesto, quando a casa fica pronta.
   */
  private construirPlaca(jFrente: number) {
    const porta = this.colunaDaPorta();
    // painel de parede imediatamente à esquerda do vão; se não houver, à direita
    const ehParede = (i: number) => {
      const c = this.planta[jFrente]?.[i];
      return c === "W" || c === "N";
    };
    const col = ehParede(porta - 1) ? porta - 1 : ehParede(porta + 2) ? porta + 2 : porta - 1;

    const largura = 0.52;
    const altura = 0.27;
    const zFace = jFrente + 1.08; // rente à face exterior da fachada

    const textura = this.guardar(new THREE.TextureLoader().load(CAMINHO_LOGO));
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = 4;

    const louça = this.mat(0xf6f4ef);
    const frente = this.guardar(
      new THREE.MeshLambertMaterial({ map: textura, color: 0xffffff }),
    );
    // ordem das faces de um Box: +x, -x, +y, -y, +z, -z. A frente é a +z.
    const materiais = [louça, louça, louça, louça, frente, louça];

    const placa = new THREE.Mesh(
      this.guardar(new THREE.BoxGeometry(largura, altura, 0.025)),
      materiais,
    );
    placa.position.set(col + 0.5, 1.62, zFace);
    placa.visible = false;
    this.tag("parede-caiada", placa);
  }

  /** Como `instanciar`, mas sem adicionar à cena (para agrupar). */
  private semAdicionar(
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    lista: [number, number, number, number?][],
  ): THREE.InstancedMesh {
    const m = new THREE.InstancedMesh(this.guardar(geo), material, lista.length);
    const aux = new THREE.Object3D();
    lista.forEach((t, i) => {
      aux.position.set(t[0], t[1], t[2]);
      aux.updateMatrix();
      m.setMatrixAt(i, aux.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    return m;
  }

  /**
   * O que se olha é o próprio defeito: as peças do estado degradado passam a ser
   * os alvos da patologia. Sem caixas invisíveis a pairar.
   */
  private registarInterativos(casa: Casa) {
    for (const p of casa.patologias) {
      for (const nome of p.cena?.esconderAoReparar ?? []) {
        for (const obj of this.tags.get(nome) ?? []) {
          obj.traverse((o) => {
            o.userData.patologiaId = p.id;
          });
          this.interativos.push(obj);
        }
      }
    }
  }

  /** Marcador discreto sobre cada patologia por resolver. */
  private construirMarcadores(casa: Casa) {
    const textura = this.guardar(marcadorTextura());
    for (const p of casa.patologias) {
      const a = p.ancoras[0];
      if (!a) continue;
      const mat = this.guardar(
        new THREE.SpriteMaterial({ map: textura, transparent: true, depthTest: false }),
      );
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(a.x, a.y, a.z);
      sprite.scale.set(0.5, 0.5, 0.5);
      sprite.renderOrder = 5;
      this.scene.add(sprite);
      this.marcadores.set(p.id, sprite);
    }
  }

  private colunaDaPorta(): number {
    const ultima = this.planta[this.prof - 1];
    const i = ultima.indexOf("D");
    return i >= 0 ? i : Math.floor(this.larg / 2);
  }

  // --- colisão -------------------------------------------------------------------

  private solidoEm(i: number, j: number): boolean {
    if (j < 0 || j >= this.prof || i < 0 || i >= this.larg) return false; // quintal
    const c = this.planta[j][i];
    return c === "W" || c === "N";
  }

  /** Colisão por grelha, com meio-corpo de 0.34 — o mesmo raio da v1. */
  private livre(x: number, z: number): boolean {
    const R = 0.34;
    if (x < -3 || x > this.larg + 3 || z < -3 || z > this.prof + 6.5) return false;
    const pts: [number, number][] = [
      [x - R, z - R],
      [x + R, z - R],
      [x - R, z + R],
      [x + R, z + R],
    ];
    for (const [px, pz] of pts) {
      if (this.solidoEm(Math.floor(px), Math.floor(pz))) return false;
    }
    return true;
  }

  // --- alvo e interação -------------------------------------------------------------

  private olhandoPara(): Alvo {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    this.raycaster.far = ALCANCE;
    const hits = this.raycaster.intersectObjects(this.interativos, true);
    for (const h of hits) {
      const pid = h.object.userData.patologiaId as string | undefined;
      if (pid && h.object.visible) return { patologiaId: pid, distancia: h.distance };
    }
    return null;
  }

  private interagir() {
    if (this.alvo) this.callbacks?.onTocarPatologia(this.alvo.patologiaId);
  }

  /**
   * Sincroniza a câmara com os controlos e devolve já o que está sob a mira,
   * sem esperar por um frame. Usado pelos testes.
   */
  mirarAgora(): Alvo {
    const c = this.controls;
    if (!c) return null;
    this.camera.position.copy(c.pos);
    this.camera.rotation.set(c.pitch, c.yaw, 0);
    this.camera.updateMatrixWorld();
    return this.olhandoPara();
  }

  /** Toque directo num defeito, sem passar pela mira. */
  tocarEm(clienteX: number, clienteY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const nx = ((clienteX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clienteY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    this.raycaster.far = ALCANCE;
    const hits = this.raycaster.intersectObjects(this.interativos, true);
    for (const h of hits) {
      const pid = h.object.userData.patologiaId as string | undefined;
      if (pid && h.object.visible) {
        this.callbacks?.onTocarPatologia(pid);
        return;
      }
    }
  }

  // --- reparação -------------------------------------------------------------------

  aplicarReparacao(patologia: Patologia, animar = true) {
    const cena = patologia.cena;
    if (cena) {
      for (const nome of cena.esconderAoReparar ?? []) {
        for (const obj of this.tags.get(nome) ?? []) {
          obj.visible = false;
          obj.traverse((o) => {
            o.userData.patologiaId = null;
          });
        }
      }
      for (const nome of cena.mostrarAoReparar ?? []) {
        for (const obj of this.tags.get(nome) ?? []) {
          obj.visible = true;
          if (animar && !REDUZIR_MOV) this.surgir(obj);
        }
      }
    }
    this.interativos = this.interativos.filter((o) => o.userData.patologiaId);
    const marcador = this.marcadores.get(patologia.id);
    if (marcador) {
      marcador.visible = false;
      this.marcadores.delete(patologia.id);
    }
    if (this.alvo?.patologiaId === patologia.id) this.definirAlvo(null);
  }

  private surgir(obj: THREE.Object3D) {
    const inicio = performance.now();
    const passo = () => {
      const t = Math.min((performance.now() - inicio) / 280, 1);
      const s = 0.92 + 0.08 * t;
      obj.scale.set(s, s, s);
      if (t < 1) requestAnimationFrame(passo);
      else obj.scale.set(1, 1, 1);
    };
    passo();
  }

  private chaveAlvo = "";

  private definirAlvo(a: Alvo) {
    const agora = a?.patologiaId ?? null;
    const p = agora ? this.casa?.patologias.find((x) => x.id === agora) : undefined;
    const diagnosticada = p ? this.estadoCasa?.patologias[p.id] === "diagnosticada" : false;
    // A chave inclui o estado: inspecionar uma patologia muda a etiqueta sem
    // que o alvo mude, e sem isto ficava a dizer «algo não está bem».
    const chave = `${agora ?? ""}:${diagnosticada}`;
    this.alvo = a;
    if (chave === this.chaveAlvo) return;
    this.chaveAlvo = chave;

    this.hud?.definirAlvo(
      p?.zona ?? null,
      diagnosticada && p ? p.nome : "Algo não está bem — inspecionar",
    );
  }

  // --- loop / resize -------------------------------------------------------------------

  private onResize() {
    const rect = this.container.getBoundingClientRect();
    this.renderer.setSize(rect.width, rect.height, false);
    this.camera.aspect = rect.width / Math.max(rect.height, 1);
    this.camera.updateProjectionMatrix();
  }

  private loop = () => {
    if (!this.ativo) return;
    const dt = Math.min(this.relogio.getDelta(), 0.05);
    const c = this.controls;
    if (c) {
      c.atualizar(dt);
      this.camera.position.copy(c.pos);
      this.camera.rotation.set(c.pitch, c.yaw, 0);
      this.hud?.atualizar(c);
    }
    // marcadores pulsam devagar, sem piscar
    const t = this.relogio.elapsedTime;
    const s = 0.46 + Math.sin(t * 2.2) * 0.05;
    for (const m of this.marcadores.values()) m.scale.set(s, s, s);

    this.definirAlvo(this.olhandoPara());
    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.loop);
  };
}

/** Anel amarelo desenhado em canvas — evita carregar um ficheiro de imagem. */
function marcadorTextura(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.strokeStyle = MARCA.amarelo;
  g.lineWidth = 7;
  g.beginPath();
  g.arc(32, 32, 22, 0, Math.PI * 2);
  g.stroke();
  return new THREE.CanvasTexture(c);
}
