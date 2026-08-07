import type { Aldeia, Casa } from "../types";
import { euros } from "./format";
import { esc } from "./sheet";

// Relatório de casa e relatório de campo (brief §8).
// Não é ecrã de pontuação: é ficha de obra. Nenhum número é inventado.

const URL_VOLUNTARIO = "https://justachange.pt/voluntariado/";
const URL_EMPRESAS = "https://justachange.pt/all-in/";

export class Reports {
  private raiz: HTMLDivElement;

  constructor(container: HTMLElement) {
    this.raiz = document.createElement("div");
    this.raiz.className = "relatorio";
    this.raiz.style.display = "none";
    container.appendChild(this.raiz);
  }

  esconder() {
    this.raiz.style.display = "none";
    this.raiz.innerHTML = "";
  }

  mostrarCasa(casa: Casa, onVoltar: () => void) {
    const obra = casa.obraReal;
    let bloqueCustos = "";
    if (obra?.rubricas?.length) {
      const linhas = obra.rubricas
        .map((r) => `<tr><td>${esc(r.nome)}</td><td>${euros(r.valor)}</td></tr>`)
        .join("");
      bloqueCustos = `<h2>Custos reais</h2><table class="custos">${linhas}
        ${obra.custoTotal !== undefined ? `<tr class="total"><td>Total</td><td>${euros(obra.custoTotal)}</td></tr>` : ""}
        </table><p class="nota-fonte">Fonte: ${esc(obra.fonte)}</p>`;
    } else if (obra?.custoTotal !== undefined) {
      bloqueCustos = `<h2>Custo real da obra</h2>
        <table class="custos"><tr class="total"><td>Total</td><td>${euros(obra.custoTotal)}</td></tr></table>
        <p class="nota-fonte">Fonte: ${esc(obra.fonte)}</p>`;
    } else {
      // Sem custo confirmado por casa — o jogo tem de ler-se bem assim (§9).
      bloqueCustos = obra
        ? `<p class="nota-fonte">Os custos desta obra estão contabilizados no total do campo, no fim.</p>`
        : "";
    }

    const intervencoes = casa.patologias
      .map((p) => `<li>${esc(p.nome)}</li>`)
      .join("");

    this.raiz.innerHTML = `
      <div class="conteudo">
        <h1>${esc(casa.nome)} — concluída</h1>
        <p class="sub">${esc(casa.residente.nome)}, ${casa.residente.idade} anos. ${esc(casa.residente.historia)}</p>
        <h2>Intervenções</h2>
        <ul class="lista-obra">${intervencoes}</ul>
        ${bloqueCustos}
        <div class="ctas">
          <button class="btn btn-secundario" data-a="voltar">Voltar ao mapa</button>
        </div>
      </div>`;
    this.raiz.querySelector<HTMLButtonElement>('[data-a="voltar"]')
      ?.addEventListener("click", onVoltar);
    this.raiz.style.display = "block";
    this.raiz.scrollTop = 0;
  }

  mostrarCampo(
    aldeia: Aldeia,
    opts: { partidas?: number | null; onPartilhar: () => void; onVoltar: () => void },
  ) {
    const f = aldeia.financiamento;
    let tabela = "";
    if (f) {
      const cabec = `<tr><th></th>${f.colunas.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>`;
      const linhas = f.rubricas
        .map(
          (r) =>
            `<tr><td>${esc(r.nome)}</td>${r.valores
              .map((v) => `<td>${v === null ? "—" : euros(v)}</td>`)
              .join("")}</tr>`,
        )
        .join("");
      const parciais = `<tr><td><strong>Total parcial</strong></td>${f.totaisParciais
        .map((v) => `<td><strong>${v === null ? "—" : euros(v)}</strong></td>`)
        .join("")}</tr>`;
      const final = `<tr class="total"><td>Total final</td><td colspan="${f.colunas.length}">${euros(f.totalFinal)}</td></tr>`;
      tabela = `<h2>Financiamento do campo — ${esc(f.campo)}</h2>
        <table class="custos">${cabec}${linhas}${parciais}${final}</table>
        ${f.nota ? `<p class="nota-fonte">${esc(f.nota)}</p>` : ""}
        <p class="nota-fonte">Fonte: ${esc(f.fonte)}</p>
        <p class="frase-final">${esc(f.frase)}</p>`;
    }

    const contexto =
      opts.partidas != null
        ? `<p class="contexto">${opts.partidas.toLocaleString("pt-PT")} pessoas já percorreram esta aldeia até ao fim.</p>`
        : "";

    this.raiz.innerHTML = `
      <div class="conteudo">
        <h1>${esc(aldeia.nome)} — campo concluído</h1>
        <p class="sub">Percorreste a aldeia e reabilitaste ${aldeia.casas.length === 1 ? "uma casa" : `${aldeia.casas.length} casas`}. As fotografias que viste são de obras reais do Just a Change.</p>
        ${tabela}
        <div class="ctas">
          <a class="btn btn-primario" href="${URL_VOLUNTARIO}" target="_blank" rel="noopener">Quero ser voluntário</a>
          <a class="btn btn-secundario" href="${URL_EMPRESAS}" target="_blank" rel="noopener">Represento uma empresa</a>
          <button class="partilhar" data-a="partilhar">Partilhar o resultado</button>
        </div>
        ${contexto}
        <div class="saida">
          <button class="voltar" data-a="voltar">Voltar à aldeia</button>
        </div>
      </div>`;
    this.raiz.querySelector<HTMLButtonElement>('[data-a="partilhar"]')
      ?.addEventListener("click", opts.onPartilhar);
    this.raiz.querySelector<HTMLButtonElement>('[data-a="voltar"]')
      ?.addEventListener("click", opts.onVoltar);
    this.raiz.style.display = "block";
    this.raiz.scrollTop = 0;
  }
}
