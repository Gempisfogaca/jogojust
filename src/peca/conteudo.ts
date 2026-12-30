// Conteúdo da peça. Como no jogo: isto são dados, não código.
//
// REGRA DOS NÚMEROS (brief §9 e §15): nenhum valor aqui foi inventado. Os custos
// do campo vêm do relatório de Tondela; a derrapagem vem do relatório de Ansião
// 2025. O número de casas reabilitadas vem do brief. Se não está confirmado,
// não aparece.
//
// ENQUADRAMENTO: a peça fala de «este campo», não de «esta casa». O material
// fotográfico é de duas moradas do mesmo campo (a nº 1 na fachada, a nº 105 na
// cobertura) e fingir que é uma só casa seria mentira. Ver proposta §4.

const foto = (n: string) => `${import.meta.env.BASE_URL}fotos/casa1/${n}.webp`;

export type Zona = {
  id: string;
  /** posição em percentagem da fotografia, para a zona tocável */
  x: number;
  y: number;
  /** o que se vê, em linguagem de obra */
  nome: string;
  /** a que intervenção do relatório pertence */
  intervencao: string;
};

/**
 * Batida 2: o que se vê da rua. Três detalhes, duas intervenções.
 * x/y são percentagens **da fotografia**, não do ecrã — por isso a batida 2
 * mostra a fotografia inteira em vez de a cortar.
 */
export const ZONAS: Zona[] = [
  {
    id: "telha",
    x: 28,
    y: 31,
    nome: "Telha desalinhada no beiral",
    intervencao: "Infiltração na cobertura",
  },
  {
    id: "reboco",
    x: 52,
    y: 59,
    nome: "Reboco manchado e a destacar",
    intervencao: "Fachada e pintura",
  },
  {
    id: "caixilharia",
    x: 14,
    y: 53,
    nome: "Caixilharia de madeira apodrecida",
    intervencao: "Fachada e pintura",
  },
];

/** Proporção da fotografia da fachada, para enquadrar as zonas tocáveis. */
export const PROPORCAO_FACHADA = 1080 / 813;

export type Par = {
  id: string;
  nome: string;
  linha: string;
  antes: string;
  depois: string;
  altAntes: string;
  altDepois: string;
  /** true se só se vê depois de entrar em casa */
  interior: boolean;
};

/** Batida 4: as cinco intervenções documentadas do campo. */
export const PARES: Par[] = [
  {
    id: "cobertura",
    nome: "Infiltração na cobertura",
    linha: "A água entra pelo telhado e escorre para dentro de casa.",
    antes: foto("telhado_antes"),
    depois: foto("telhado_depois"),
    altAntes: "Telhado com telha escura e desalinhada, algumas em falta, ripado à vista.",
    altDepois: "Cobertura nova, alinhada e estanque.",
    interior: false,
  },
  {
    id: "teto",
    nome: "Revestimento de teto em fibrocimento",
    linha: "Placas com bolor, por cima de quem ali dorme.",
    antes: foto("teto_antes"),
    depois: foto("teto_depois"),
    altAntes: "Teto de placas de fibrocimento manchadas de bolor e humidade.",
    altDepois: "Teto branco, liso e limpo.",
    interior: true,
  },
  {
    id: "pavimento",
    nome: "Soalho com apodrecimento das tábuas e das vigas",
    linha: "O chão já não segura o pé.",
    antes: foto("pavimento_antes"),
    depois: foto("pavimento_depois"),
    altAntes: "Soalho de tábua larga escurecida e cedida, com abertura visível.",
    altDepois: "Pavimento novo, assente e nivelado.",
    interior: true,
  },
  {
    id: "wc",
    nome: "Ausência de base de duche ao nível do pavimento",
    linha: "Para tomar banho era preciso subir um degrau.",
    antes: foto("mobilidadewc_antes"),
    depois: foto("mobilidadewc_depois"),
    altAntes: "Casa de banho antiga com banheira de degrau alto e azulejo cor de laranja.",
    altDepois: "Base de duche ao nível do chão, azulejo claro e barra de apoio.",
    interior: true,
  },
  {
    id: "fachada",
    nome: "Fachada e pintura",
    linha: "O reboco a cair, o frio a entrar pela caixilharia.",
    antes: foto("fachada_antes"),
    depois: foto("fachada_depois"),
    altAntes: "Fachada de pedra com reboco manchado e caixilharia de madeira apodrecida.",
    altDepois: "Fachada rebocada e caiada, com caixilharia nova.",
    interior: false,
  },
];

export const FACHADA = {
  antes: foto("fachada_antes"),
  alt: "Casa de dois pisos com o reboco manchado e a destacar, beiral desalinhado e caixilharia de madeira apodrecida.",
};

export const CAMPO = { localidade: "Tondela", ano: 2025 };

/** Derrapagem — relatório de campo de Ansião, 2025. Brief §17. */
export const DERRAPAGEM = {
  orcamentado: 56124,
  real: 64159,
  fonte: "Relatório de campo — Ansião, 2025",
};

export const CASAS_REABILITADAS = 530; // «mais de 530», brief §9

export const CTA = {
  voluntario: "https://justachange.pt/voluntariado/",
  empresas: "https://justachange.pt/all-in/",
};
