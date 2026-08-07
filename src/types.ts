// Modelo de dados — espelha a secção 9 do brief.
// Uma casa é conteúdo, não código. Uma aldeia também.

export type Vec2 = { x: number; y: number };
export type Vec3 = { x: number; y: number; z: number };

export type Aldeia = {
  id: string;
  nome: string;
  tilemap: string[]; // grelha de caracteres do mapa 2D (ver map/tiles.ts)
  spawn: Vec2; // tile onde a personagem começa
  portas: { casaId: string; tile: Vec2 }[];
  casas: Casa[];
  /** Financiamento real do campo — mostrado no relatório final. */
  financiamento?: Financiamento;
};

export type Casa = {
  id: string;
  nome: string; // "Casa 01"
  localidade: string;
  spriteMapa: {
    degradado: string; // chave de sprite/estilo no mapa 2D
    reparado: string;
  };
  residente: Residente;
  planta: string[]; // grelha do interior isométrico (ver house/plan.ts)
  patologias: Patologia[];
  obraReal?: ObraReal; // custos reais da intervenção, se existirem
};

export type Residente = {
  nome: string; // FICTÍCIO — nunca o nome real de um beneficiário. Brief §15
  idade: number;
  historia: string; // 2-3 frases, 3.ª pessoa
};

export type Patologia = {
  id: string;
  nome: string; // vocabulário real de obra
  zona: string; // "Cobertura", "Quarto", "Casa de banho"
  nota: string; // o que se vê e porque importa para quem lá vive
  dependeDe?: string[]; // ids de patologias que têm de estar feitas antes (ordem técnica)
  /** Frase de impedimento, em linguagem de obra, quando se tenta reparar fora de ordem. */
  impedimento?: string;
  ancoras: Vec3[]; // pontos tocáveis na cena 3D
  fotoReal?: FotoReal;
  /** Objetos da cena 3D que trocam do estado degradado -> reparado. */
  cena?: CenaPatologia;
};

export type FotoReal = {
  antes: string; // caminho servido (public/…)
  depois: string;
  altAntes: string; // texto alternativo descritivo (acessibilidade, brief §16)
  altDepois: string;
  localidade: string;
  ano: number;
  custoReal?: number; // SÓ se confirmado num relatório. Brief §9 — regra dos números
};

/** Descrição declarativa do antes/depois dentro da cena 3D. */
export type CenaPatologia = {
  /** ids de meshes marcados com userData.estadoTag para alternar visibilidade. */
  mostrarAoReparar?: string[];
  esconderAoReparar?: string[];
};

export type ObraReal = {
  localidade: string;
  ano: number;
  custoTotal?: number;
  rubricas?: { nome: string; valor: number }[];
  fonte: string; // "Relatório de campo Tondela 2025"
};

export type Financiamento = {
  campo: string;
  fonte: string;
  colunas: string[]; // ["Câmara Municipal de Tondela", "EDP + JAC"]
  rubricas: { nome: string; valores: (number | null)[] }[];
  totaisParciais: (number | null)[];
  totalFinal: number;
  nota?: string;
  frase: string; // a linha que fecha o argumento
};

// ---- Estado de jogo em memória (não persistido entre sessões na v1) ----

export type EstadoPatologia = "nao_diagnosticada" | "diagnosticada" | "reparada";

export type EstadoCasa = {
  patologias: Record<string, EstadoPatologia>;
  concluida: boolean;
};

export type EstadoJogo = {
  aldeiaId: string;
  casas: Record<string, EstadoCasa>;
  inicioMs: number;
};
