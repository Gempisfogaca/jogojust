import "./estilo.css";
import { aldeiaTondela } from "../content/aldeia-tondela";
import { euros } from "../ui/format";
import {
  CAMPO,
  CASAS_REABILITADAS,
  CTA,
  DERRAPAGEM,
  FACHADA,
  PARES,
  PROPORCAO_FACHADA,
  ZONAS,
} from "./conteudo";

// Peça em scrollytelling. O scroll é o relógio e é a obra: deslizar o dedo é o
// que repara a casa. Uma só interação (batida 2) e nada mais.

const REDUZIR = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const raiz = document.querySelector<HTMLElement>("#peca")!;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Comprimento de scroll de cada batida, em múltiplos de altura de ecrã.
 * O curso útil de uma batida é (comprimento − 1 ecrã), porque o palco é sticky:
 * uma batida de 1,4 só tem 0,4 de curso, e o antes/depois passava num instante.
 * Estes valores são o primeiro palpite — é a primeira coisa a afinar com gente
 * a sério, cronómetro na mão.
 */
const COMPRIMENTO = { casa: 1.9, olhar: 1.5, dobradica: 2, par: 1.9, conta: 2.6 };

type Batida = { el: HTMLElement; aoProgredir: (p: number) => void };
const batidas: Batida[] = [];

function seccao(cls: string, alturas: number, dentro: string): HTMLElement {
  const s = document.createElement("section");
  s.className = `batida ${cls}`;
  s.style.height = REDUZIR ? "auto" : `${alturas * 100}svh`;
  s.innerHTML = `<div class="palco">${dentro}</div>`;
  raiz.appendChild(s);
  return s;
}

/** Mostra as linhas de texto uma a uma, à medida que a batida avança. */
function revelarLinhas(el: HTMLElement, p: number, de = 0.12, ate = 0.68) {
  const linhas = el.querySelectorAll<HTMLElement>(".linha");
  linhas.forEach((l, i) => {
    const limiar = de + ((ate - de) * i) / Math.max(linhas.length, 1);
    l.classList.toggle("on", p >= limiar);
  });
}

// ---------------------------------------------------------------- batida 1
function batidaCasa() {
  const el = seccao(
    "casa",
    COMPRIMENTO.casa,
    `<img class="foto-cheia" src="${FACHADA.antes}" alt="${esc(FACHADA.alt)}" />
     <div class="veu"></div>
     <div class="texto">
       <h1 class="linha">Esta casa não está abandonada.</h1>
       <p class="sub linha">Alguém dorme aqui esta noite.</p>
     </div>`,
  );
  const foto = el.querySelector<HTMLImageElement>(".foto-cheia")!;
  const veu = el.querySelector<HTMLElement>(".veu")!;
  batidas.push({
    el,
    aoProgredir: (p) => {
      // a primeira linha está lá desde o primeiro pixel: a abertura não pode ser muda
      revelarLinhas(el, p, 0, 0.3);
      if (REDUZIR) return;
      // a fotografia abre de dessaturada para cor cheia
      const abre = clamp01((p - 0.4) / 0.4);
      foto.style.filter = `saturate(${0.4 + abre * 0.6}) brightness(${0.78 + abre * 0.22})`;
      veu.style.opacity = String(1 - abre * 0.5);
    },
  });
}

// ---------------------------------------------------------------- batida 2
let achados = 0;

function batidaOlhar() {
  const alvos = ZONAS.map(
    (z) =>
      `<button class="alvo" data-id="${z.id}" style="left:${z.x}%;top:${z.y}%"
        aria-label="Inspecionar ponto da fachada"></button>`,
  ).join("");
  // A lista por baixo da fotografia faz o trabalho das etiquetas flutuantes:
  // num telemóvel lê-se muito melhor, e o nome técnico é o valor pedagógico.
  const itens = ZONAS.map(
    (z) => `<li class="item" data-it="${z.id}">${esc(z.nome)}</li>`,
  ).join("");

  // A fotografia aparece inteira: nesta batida é preciso ver a casa toda, e as
  // coordenadas das zonas são da fotografia, não do ecrã.
  const el = seccao(
    "olhar",
    COMPRIMENTO.olhar,
    `<div class="pista">Toca no que te parece mal.</div>
     <div class="enquadramento" style="aspect-ratio:${PROPORCAO_FACHADA}">
       <img src="${FACHADA.antes}" alt="" aria-hidden="true" />
       <div class="alvos">${alvos}</div>
     </div>
     <ul class="caderneta" aria-live="polite">${itens}</ul>
     <div class="contador"></div>`,
  );

  const contador = el.querySelector<HTMLElement>(".contador")!;
  const pintar = () => {
    contador.textContent =
      achados === 0 ? "" : `${achados} de ${ZONAS.length}`;
  };

  el.querySelectorAll<HTMLButtonElement>(".alvo").forEach((b) => {
    b.addEventListener("click", () => {
      if (b.classList.contains("achado")) return;
      b.classList.add("achado");
      el.querySelector(`[data-it="${b.dataset.id}"]`)?.classList.add("on");
      achados++;
      pintar();
    });
  });

  batidas.push({ el, aoProgredir: () => {} });
}

// ---------------------------------------------------------------- batida 3
function batidaDobradica() {
  const el = seccao(
    "dobradica",
    COMPRIMENTO.dobradica,
    `<div class="veu" style="background:#06150d"></div>
     <div class="texto">
       <h2 class="linha" data-abre></h2>
       <p class="sub linha" style="margin-bottom:14px" data-duas></p>
       <h2 class="linha" style="color:var(--amarelo)">Foram cinco.</h2>
       <p class="sub linha">As outras três estavam por dentro.</p>
     </div>`,
  );

  batidas.push({
    el,
    aoProgredir: (p) => {
      // o texto depende do que a pessoa encontrou, e zero é a versão mais forte
      const h = el.querySelector<HTMLElement>("[data-abre]")!;
      const d = el.querySelector<HTMLElement>("[data-duas]")!;
      if (achados === 0) {
        h.textContent = "Da rua, não se vê quase nada.";
        d.textContent = "O que se vê é a fachada e o telhado. Duas intervenções.";
      } else {
        h.textContent = `Encontraste ${achados}.`;
        d.textContent =
          "Mas são só duas intervenções: a fachada e a cobertura. É o que se vê da rua.";
      }
      revelarLinhas(el, p, 0.1, 0.62);
    },
  });
}

// ---------------------------------------------------------------- batida 4
function batidaPar(par: (typeof PARES)[number], indice: number) {
  const el = seccao(
    `par-${par.id}`,
    COMPRIMENTO.par,
    `<div class="par">
       <img class="antes" src="${par.antes}" alt="${esc(par.altAntes)}" loading="${indice < 2 ? "eager" : "lazy"}" />
       <img class="depois" src="${par.depois}" alt="${esc(par.altDepois)}" loading="lazy" />
       <div class="costura"></div>
     </div>
     <span class="selo esq">Antes</span>
     <span class="selo dir">Depois</span>
     <div class="veu" style="background:linear-gradient(to bottom,rgba(6,21,13,.1) 40%,rgba(6,21,13,.88) 100%)"></div>
     <div class="legenda">
       <div class="nome">${esc(par.nome)}</div>
       <div class="linha-txt">${esc(par.linha)}</div>
     </div>
     <div class="marca-obra">Obra real — Just a Change, ${CAMPO.localidade}, ${CAMPO.ano}</div>`,
  );

  if (REDUZIR) {
    batidas.push({ el, aoProgredir: () => {} });
    return;
  }

  const depois = el.querySelector<HTMLImageElement>(".depois")!;
  const costura = el.querySelector<HTMLElement>(".costura")!;
  batidas.push({
    el,
    aoProgredir: (p) => {
      // o depois entra por cima do antes conforme o dedo desliza: o scroll é a obra
      const w = clamp01((p - 0.16) / 0.6) * 100;
      depois.style.clipPath = `inset(0 0 0 ${100 - w}%)`;
      costura.style.left = `${100 - w}%`;
      costura.style.opacity = w > 0.5 && w < 99.5 ? "1" : "0";
    },
  });
}

// ---------------------------------------------------------------- batida 5
function batidaConta() {
  const f = aldeiaTondela.financiamento!;
  const linhas = f.rubricas
    .map(
      (r) =>
        `<tr><td>${esc(r.nome)}</td>${r.valores
          .map((v) => `<td>${v === null ? "—" : euros(v)}</td>`)
          .join("")}</tr>`,
    )
    .join("");

  const el = seccao(
    "conta",
    COMPRIMENTO.conta,
    `<div class="veu" style="background:var(--verde-escuro)"></div>
     <div class="texto" style="text-align:left">
       <div class="linha" style="text-align:center;margin-bottom:18px">
         <div class="numerao" data-n>0 €</div>
       </div>
       <div class="linha">
         <table class="custos">
           <tr><th></th>${f.colunas.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>
           ${linhas}
           <tr class="total"><td>Total final</td><td colspan="${f.colunas.length}">${euros(f.totalFinal)}</td></tr>
         </table>
         <p class="fonte">${f.nota ? esc(f.nota) + "<br />" : ""}Fonte: ${esc(f.fonte)}</p>
       </div>
       <h2 class="linha" style="margin-top:26px;text-align:center">Foi isto que custou reabilitar estas casas.</h2>
       <div class="linha" style="margin-top:34px;text-align:center">
         <p class="sub">Noutro campo, no mesmo ano, estavam orçamentados <strong>${euros(DERRAPAGEM.orcamentado)}</strong>.</p>
         <p class="sub" style="margin-top:8px">Custou <strong style="color:var(--amarelo)">${euros(DERRAPAGEM.real)}</strong>.</p>
         <p class="fonte">Fonte: ${esc(DERRAPAGEM.fonte)}</p>
       </div>
       <h2 class="linha" style="margin-top:28px;text-align:center">Abrir uma parede é descobrir mais do que se contava.</h2>
     </div>`,
  );

  const n = el.querySelector<HTMLElement>("[data-n]")!;
  batidas.push({
    el,
    aoProgredir: (p) => {
      revelarLinhas(el, p, 0.06, 0.8);
      // o total sobe com o scroll até ao valor real, e nunca passa dele
      const t = REDUZIR ? 1 : clamp01(p / 0.3);
      n.textContent = euros(Math.round(f.totalFinal * t * 100) / 100);
    },
  });
}

// ---------------------------------------------------------------- batida 6
function batidaFim() {
  const s = document.createElement("section");
  s.className = "fim";
  s.innerHTML = `
    <div class="texto">
      <img class="logo-fim" src="${import.meta.env.BASE_URL}marca/logo.png"
           alt="Just a Change" />
      <h2>Foi feito por voluntários.</h2>
      <p class="sub">O Just a Change já reabilitou mais de ${CASAS_REABILITADAS} casas.</p>
      <div class="ctas">
        <a class="btn btn-primario" href="${CTA.voluntario}" target="_blank" rel="noopener">Quero ser voluntário</a>
        <a class="btn btn-secundario" href="${CTA.empresas}" target="_blank" rel="noopener">Represento uma empresa</a>
        <button class="btn btn-terciario" id="partilhar">Partilhar</button>
      </div>
    </div>`;
  raiz.appendChild(s);

  s.querySelector("#partilhar")!.addEventListener("click", async () => {
    const texto = `Uma casa que por fora parecia só velha. Custou ${euros(
      aldeiaTondela.financiamento!.totalFinal,
    )} pôr este campo de pé — feito por voluntários do Just a Change.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Just a Change", text: texto, url: location.href });
      } catch {
        /* cancelado */
      }
    } else {
      await navigator.clipboard?.writeText(`${texto} ${location.href}`);
    }
  });
}

// ---------------------------------------------------------------- montagem
function montar() {
  const progresso = document.createElement("div");
  progresso.id = "progresso";
  document.body.appendChild(progresso);

  batidaCasa();
  batidaOlhar();
  batidaDobradica();
  PARES.forEach(batidaPar);
  batidaConta();
  batidaFim();

  const seta = document.createElement("div");
  seta.className = "seta";
  seta.innerHTML = "<span>desliza ↓</span>";
  document.body.appendChild(seta);

  let pendente = false;
  const atualizar = () => {
    pendente = false;
    const alturaEcra = window.innerHeight;
    for (const b of batidas) {
      const r = b.el.getBoundingClientRect();
      if (r.bottom < -alturaEcra || r.top > alturaEcra * 2) continue; // fora de vista
      const curso = Math.max(r.height - alturaEcra, 1);
      b.aoProgredir(clamp01(-r.top / curso));
    }
    const total = document.body.scrollHeight - alturaEcra;
    const p = clamp01(window.scrollY / Math.max(total, 1));
    progresso.style.width = `${p * 100}%`;
    seta.style.opacity = window.scrollY < alturaEcra * 0.6 ? "1" : "0";
  };

  addEventListener(
    "scroll",
    () => {
      if (!pendente) {
        pendente = true;
        requestAnimationFrame(atualizar);
      }
    },
    { passive: true },
  );
  addEventListener("resize", atualizar);
  atualizar();
}

montar();
