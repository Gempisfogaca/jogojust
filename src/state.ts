import type { Aldeia, Casa, EstadoJogo, EstadoPatologia, Patologia } from "./types";

// Estado em memória durante a sessão. Não persiste entre sessões na v1 (brief §4).

export function novoEstado(aldeia: Aldeia): EstadoJogo {
  const casas: EstadoJogo["casas"] = {};
  for (const casa of aldeia.casas) {
    const patologias: Record<string, EstadoPatologia> = {};
    for (const p of casa.patologias) patologias[p.id] = "nao_diagnosticada";
    casas[casa.id] = { patologias, concluida: false };
  }
  return { aldeiaId: aldeia.id, casas, inicioMs: performance.now() };
}

export function estadoPatologia(
  estado: EstadoJogo,
  casaId: string,
  patologiaId: string,
): EstadoPatologia {
  return estado.casas[casaId]?.patologias[patologiaId] ?? "nao_diagnosticada";
}

export function casaConcluida(estado: EstadoJogo, casaId: string): boolean {
  return estado.casas[casaId]?.concluida ?? false;
}

export function casasFeitas(estado: EstadoJogo): number {
  return Object.values(estado.casas).filter((c) => c.concluida).length;
}

export function casasTotal(estado: EstadoJogo): number {
  return Object.keys(estado.casas).length;
}

/**
 * Uma patologia só é reparável quando todas as suas dependências já estão
 * reparadas (ordem técnica da obra, brief §7). Não há penalização — há
 * impedimento explicado.
 */
export function reparavel(
  estado: EstadoJogo,
  casa: Casa,
  patologia: Patologia,
): boolean {
  if (!patologia.dependeDe?.length) return true;
  return patologia.dependeDe.every(
    (dep) => estadoPatologia(estado, casa.id, dep) === "reparada",
  );
}

/** Marca a patologia como diagnosticada. */
export function diagnosticar(estado: EstadoJogo, casaId: string, patologiaId: string): void {
  const c = estado.casas[casaId];
  if (c && c.patologias[patologiaId] === "nao_diagnosticada") {
    c.patologias[patologiaId] = "diagnosticada";
  }
}

/**
 * Marca a patologia como reparada e devolve true se, com isso, a casa ficou
 * concluída (todas as patologias reparadas).
 */
export function reparar(estado: EstadoJogo, casa: Casa, patologiaId: string): boolean {
  const c = estado.casas[casa.id];
  if (!c) return false;
  c.patologias[patologiaId] = "reparada";
  const todas = casa.patologias.every((p) => c.patologias[p.id] === "reparada");
  if (todas) c.concluida = true;
  return c.concluida;
}

export function duracaoSegundos(estado: EstadoJogo): number {
  return Math.round((performance.now() - estado.inicioMs) / 1000);
}
