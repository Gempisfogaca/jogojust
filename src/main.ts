import "./style.css";
import { precarregarMarca } from "./marca-assets";
import { aldeiaTondela } from "./content/aldeia-tondela";
import { MapScene } from "./map/MapScene";
import { BeforeAfter } from "./ui/beforeAfter";
import { Reports } from "./ui/reports";
import { Sheet } from "./ui/sheet";
import {
  casasFeitas,
  casasTotal,
  diagnosticar,
  duracaoSegundos,
  estadoPatologia,
  novoEstado,
  reparar,
  reparavel,
} from "./state";
import type { Casa, Patologia } from "./types";
import type { HouseScene } from "./house/HouseScene";

const app = document.querySelector<HTMLDivElement>("#app")!;
const aldeia = aldeiaTondela;
const estado = novoEstado(aldeia);

// --- camadas ------------------------------------------------------------------

const camadaMapa = div("camada");
const camadaCasa = div("camada");
camadaCasa.style.display = "none";
app.append(camadaMapa, camadaCasa);

const hud = document.createElement("div");
hud.className = "hud";
hud.innerHTML = `<div class="pill" id="hud-aldeia">${aldeia.nome}</div><div class="pill" id="hud-casas"></div>`;
app.appendChild(hud);

const fade = div("fade");
app.appendChild(fade);

const sheet = new Sheet(app);
const antesDepois = new BeforeAfter(app);
const relatorios = new Reports(app);

let botaoSair: HTMLButtonElement | null = null;

// --- estado de navegação -------------------------------------------------------

let mapScene: MapScene | null = null;
let houseScene: HouseScene | null = null;
let casaAtual: Casa | null = null;

function atualizarHud() {
  const el = document.querySelector("#hud-casas")!;
  el.textContent = `casas reabilitadas ${casasFeitas(estado)}/${casasTotal(estado)}`;
}

// --- arranque -------------------------------------------------------------------

function boot() {
  const ecra = div("boot");
  ecra.innerHTML = `
    <h1>Reabilita</h1>
    <p>És voluntário do Just a Change. Percorre a aldeia, entra nas casas degradadas e repara o que está mal.</p>
    <button class="btn btn-primario" id="comecar">Começar</button>`;
  app.appendChild(ecra);
  ecra.querySelector("#comecar")!.addEventListener("click", () => {
    ecra.remove();
    iniciarMapa();
  });
}

function iniciarMapa() {
  mapScene = new MapScene(camadaMapa, aldeia, { onEntrarCasa: entrarCasa });
  atualizarHud();
  mapScene.resume();
}

// --- mapa <-> casa ---------------------------------------------------------------

async function entrarCasa(casaId: string) {
  const casa = aldeia.casas.find((c) => c.id === casaId);
  if (!casa || casaAtual) return;

  await transicao(async () => {
    mapScene?.pause();
    camadaMapa.style.display = "none";
    camadaCasa.style.display = "block";
    hud.style.display = "none"; // o HUD é do mapa; dentro da casa daria conflito
    casaAtual = casa;

    // A cena 3D só é carregada ao entrar numa casa (brief §13).
    const { HouseScene } = await import("./house/HouseScene");
    houseScene = new HouseScene(camadaCasa);
    houseScene.abrir(casa, estado.casas[casa.id], {
      onTocarPatologia: (pid) => abrirPatologia(casa, pid),
      onSair: sairCasa,
    });
    mostrarBotoesCasa();

    // pré-carregar o par de fotos da patologia mais provável a seguir
    const proxima = proximaReparavel(casa);
    if (proxima?.fotoReal) BeforeAfter.precarregar(proxima.fotoReal);
  });
}

async function sairCasa() {
  if (!casaAtual) return;
  await transicao(async () => {
    sheet.fechar();
    esconderBotoesCasa();
    houseScene?.destroy();
    houseScene = null;
    casaAtual = null;
    camadaCasa.style.display = "none";
    camadaMapa.style.display = "block";
    hud.style.display = "flex";
    relatorios.esconder();
    mapScene?.resume();
    atualizarHud();
  });
}

function mostrarBotoesCasa() {
  const canto = div("canto canto-topo-dir");
  canto.id = "canto-casa";
  botaoSair = botao("↩", "Sair da casa e voltar ao mapa", sairCasa);
  canto.append(botaoSair);
  canto.style.display = "flex";
  canto.style.gap = "8px";
  app.appendChild(canto);
}

function esconderBotoesCasa() {
  document.querySelector("#canto-casa")?.remove();
  botaoSair = null;
}

// --- ciclo de uma patologia --------------------------------------------------------

function abrirPatologia(casa: Casa, patologiaId: string) {
  const p = casa.patologias.find((x) => x.id === patologiaId);
  if (!p) return;
  const est = estadoPatologia(estado, casa.id, p.id);
  if (est === "reparada") return;

  sheet.mostrar({
    patologia: p,
    diagnosticada: est === "diagnosticada",
    reparavel: reparavel(estado, casa, p),
    onInspecionar: () => {
      diagnosticar(estado, casa.id, p.id);
      abrirPatologia(casa, p.id); // reabre já no estado diagnosticado
    },
    onReparar: () => executarReparacao(casa, p),
    onFechar: () => sheet.fechar(),
  });
}

async function executarReparacao(casa: Casa, p: Patologia) {
  if (!reparavel(estado, casa, p)) return;
  sheet.fechar();

  // 1. animação curta na cena 3D
  houseScene?.aplicarReparacao(p);
  const concluiu = reparar(estado, casa, p.id);

  // 2. imediatamente a seguir, a sobreposição de antes/depois real
  await esperar(380);
  const seguir = () => {
    if (concluiu) {
      mapScene?.marcarReparada(casa.id);
      atualizarHud();
      mostrarRelatorioCasa(casa);
    } else {
      const proxima = proximaReparavel(casa);
      if (proxima?.fotoReal) BeforeAfter.precarregar(proxima.fotoReal);
    }
  };

  if (p.fotoReal) {
    await antesDepois.mostrar(p.nome, p.fotoReal, seguir);
  } else {
    seguir();
  }
}

function proximaReparavel(casa: Casa): Patologia | undefined {
  return casa.patologias.find(
    (x) => estadoPatologia(estado, casa.id, x.id) !== "reparada" && reparavel(estado, casa, x),
  );
}

// --- relatórios ---------------------------------------------------------------------

function mostrarRelatorioCasa(casa: Casa) {
  esconderBotoesCasa();
  relatorios.mostrarCasa(casa, async () => {
    relatorios.esconder();
    await sairCasa();
    if (casasFeitas(estado) === casasTotal(estado)) mostrarRelatorioCampo();
  });
}

function mostrarRelatorioCampo() {
  registarPartida();
  relatorios.mostrarCampo(aldeia, {
    partidas: null, // preenchido pelo Supabase quando existir (brief §8)
    onPartilhar: partilhar,
    // Sem isto o jogo fecha-se aqui: o relatório tapava o mapa e não havia saída.
    onVoltar: () => {
      relatorios.esconder();
      hud.style.display = "flex";
      mapScene?.resume();
    },
  });
}

async function partilhar() {
  const texto = `Percorri ${aldeia.nome} e reabilitei as casas. Estas obras são reais — Just a Change.`;
  if (navigator.share) {
    try {
      await navigator.share({ title: "Reabilita — Just a Change", text: texto, url: location.href });
    } catch {
      /* o utilizador cancelou */
    }
  } else {
    await navigator.clipboard?.writeText(`${texto} ${location.href}`);
  }
}

function registarPartida() {
  // Só estatística agregada e anónima (brief §14). O envio para o Supabase entra
  // com as credenciais; por agora fica o payload montado, sem dados pessoais.
  const payload = {
    aldeia_id: aldeia.id,
    casas_total: casasTotal(estado),
    casas_feitas: casasFeitas(estado),
    patologias: Object.values(estado.casas).flatMap((c) =>
      Object.entries(c.patologias)
        .filter(([, e]) => e === "reparada")
        .map(([id]) => id),
    ),
    concluido: casasFeitas(estado) === casasTotal(estado),
    duracao_s: duracaoSegundos(estado),
  };
  if (import.meta.env.DEV) console.info("[partida]", payload);
}

// --- utilitários ----------------------------------------------------------------------

function div(cls: string): HTMLDivElement {
  const d = document.createElement("div");
  d.className = cls;
  return d;
}

function botao(rotulo: string, aria: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.className = "icone-btn";
  b.textContent = rotulo;
  b.setAttribute("aria-label", aria);
  b.addEventListener("click", onClick);
  return b;
}

function esperar(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Fundido curto entre mapa e casa (300-400 ms, brief §6). */
async function transicao(meio: () => Promise<void> | void) {
  fade.classList.add("on");
  await esperar(200);
  await meio();
  await esperar(60);
  fade.classList.remove("on");
}

// Atalhos de desenvolvimento: entrar numa casa sem atravessar a aldeia, e
// disparar o ciclo de uma patologia. Só em `npm run dev`; não vai para produção.
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).reabilita = {
    aldeia,
    estado,
    entrarCasa,
    sairCasa,
    /** Posiciona o jogador dentro da casa, para inspecionar a cena. */
    ir: (x: number, z: number, yaw = 0, pitch = 0) => {
      const c = houseScene?.controlos;
      if (!c) return "não está dentro de uma casa";
      c.pos.set(x, 1.62, z);
      c.olhar(yaw, pitch);
      return houseScene?.mirarAgora() ?? null;
    },
    /** Corre n passos de movimento sem depender do rAF (testes). */
    passos: (n: number, dt = 1 / 60) => {
      const c = houseScene?.controlos;
      if (!c) return null;
      for (let i = 0; i < n; i++) c.atualizar(dt);
      return c.pos.toArray().map((v) => +v.toFixed(2));
    },
    /** Estado dos controlos, para inspecionar o toque nos testes. */
    controlos: () => {
      const c = houseScene?.controlos;
      return c
        ? { joystick: { ...c.joystick }, yaw: c.yaw, pitch: c.pitch, pos: c.pos.toArray() }
        : null;
    },
    abrirPatologia: (pid: string) => casaAtual && abrirPatologia(casaAtual, pid),
    reparar: (pid: string) => {
      const p = casaAtual?.patologias.find((x) => x.id === pid);
      if (casaAtual && p) return executarReparacao(casaAtual, p);
      return undefined;
    },
  };
}

precarregarMarca();
boot();
