import type { Aldeia } from "../types";

// Caminho para uma fotografia servida a partir de public/fotos/.
// As fotos são processadas por scripts/process-assets.mjs (resize ~1080px, WebP q75).
const foto = (p: string) => `${import.meta.env.BASE_URL}fotos/${p}`;

// -----------------------------------------------------------------------------
// AVISO DE CONTEÚDO (slice)
// As 5 patologias abaixo usam os pares de fotos existentes em casa1/. O brief §12
// alerta que essa pasta mistura DUAS casas reais (a nº 105 de chapa vermelha nos
// telhado_*, e a nº 1 de dois pisos nos fachada_*). Para efeitos deste slice
// jogável estão todas montadas numa só casa fictícia. A triagem de coerência de
// casa + consentimento é trabalho de conteúdo que fica por fechar antes de público.
// A instalação elétrica não tem par fotográfico -> não é patologia jogável (§12).
// -----------------------------------------------------------------------------

export const aldeiaTondela: Aldeia = {
  id: "aldeia-composta",
  nome: "Vale da Ribeira", // aldeia ficcionada, sem nome de localidade real (§15)
  // Legenda: # muro  . calçada  H casa (cenário)  C casa jogável  T árvore  W lavadouro
  tilemap: [
    "########################",
    "#......................#",
    "#.HHHH...HHH....HHHH...#",
    "#.HHHH...HHH....HHHH...#",
    "#.HHHH...HHH....HHHH...#",
    "#......................#",
    "#......................#",
    "#..T.....T........T....#",
    "#......................#",
    "#.HHH...CCCC.....HHH...#",
    "#.HHH...CCCC.....HHH...#",
    "#.HHH...CCCC.....HHH...#",
    "#......................#",
    "#......................#",
    "#.........WW...........#",
    "#......................#",
    "#..T..............T....#",
    "#......................#",
    "#.HHHH...HHHH...HHHH...#",
    "#.HHHH...HHHH...HHHH...#",
    "#.HHHH...HHHH...HHHH...#",
    "#......................#",
    "#......................#",
    "#..T.........T.....T...#",
    "#......................#",
    "#.HHH....HHHH....HHH...#",
    "#.HHH....HHHH....HHH...#",
    "########################",
  ],
  spawn: { x: 11, y: 16 },
  // `tile` é a célula CAMINHÁVEL em frente à porta — o contacto basta para entrar.
  portas: [{ casaId: "casa1", tile: { x: 9, y: 12 } }],
  financiamento: {
    campo: "Tondela",
    fonte: "Relatório de campo — Tondela",
    colunas: ["Câmara Municipal de Tondela", "EDP + JAC *"],
    rubricas: [
      { nome: "Materiais", valores: [16285.34, 9525.82] },
      { nome: "Mão de obra", valores: [6646.2, 2908.0] },
      { nome: "Deslocação obra voluntários", valores: [410.0, null] },
      { nome: "Logística e gestão", valores: [16820.71, null] },
    ],
    totaisParciais: [40162.25, 12433.82],
    totalFinal: 52596.07,
    nota:
      "* Valor coberto pela EDP no âmbito do projeto de melhoria da eficiência energética habitacional e pelo Just a Change. No caso da EDP este valor diz respeito à mão de obra e materiais com influência nos aspetos energéticos; o restante valor é coberto pelo Just a Change.",
    frase: "Foi isto que custou reabilitar estas casas. Foi feito por voluntários.",
  },
  casas: [
    {
      id: "casa1",
      nome: "Casa 01",
      localidade: "Tondela",
      spriteMapa: { degradado: "casa_degradada", reparado: "casa_reparada" },
      residente: {
        // Residente FICTÍCIA — não corresponde a nenhum beneficiário real (§15).
        nome: "Dona Aurora",
        idade: 81,
        historia:
          "Vive sozinha na casa onde criou os filhos. Dormia com um alguidar ao lado da cama para as noites de chuva. Nunca pediu nada a ninguém.",
      },
      // planta: W parede · N parede com janela · D vão de porta · . interior
      // Uma célula = 1 m. Sala à esquerda, casa de banho no canto direito.
      // O vão duplo da fiada de baixo é a porta da rua.
      planta: [
        "WWNNWWNNWWW",
        "W.........W",
        "W.........W",
        "W.........W",
        "W.....WWWWW",
        "W.....W...W",
        "W.....D...W",
        "W.....W...W",
        "W.....W...W",
        "WWNWDDWNWWW",
      ],
      obraReal: {
        localidade: "Tondela",
        ano: 2025,
        // Sem decomposição por intervenção confirmada -> só o campo tem tabela.
        fonte: "Relatório de campo — Tondela",
      },
      patologias: [
        {
          id: "cobertura",
          nome: "Infiltração na cobertura",
          zona: "Cobertura",
          nota:
            "A água entra pelo telhado desalinhado e escorre para dentro de casa. Enquanto o telhado meter água, tudo o que se faça por baixo volta a estragar-se.",
          // vista da rua, olhando para o telhado
          ancoras: [{ x: 5.5, y: 4.6, z: 7 }],
          cena: { esconderAoReparar: ["telhado-degradado", "poca"], mostrarAoReparar: ["telhado-limpo"] },
          fotoReal: {
            antes: foto("casa1/telhado_antes.webp"),
            depois: foto("casa1/telhado_depois.webp"),
            altAntes: "Telhado com telhas escuras e desalinhadas, algumas em falta, ripado à vista.",
            altDepois: "Cobertura em chapa lacada nova, alinhada e limpa.",
            localidade: "Tondela",
            ano: 2025,
          },
        },
        {
          id: "teto",
          nome: "Revestimento de teto em fibrocimento",
          zona: "Interior",
          nota:
            "O teto é de placas de fibrocimento com bolor e uma mancha de infiltração a alastrar de um canto. Retira-se e faz-se teto novo, liso.",
          dependeDe: ["cobertura"],
          impedimento:
            "Não se faz teto novo por baixo de um telhado que mete água. Primeiro a cobertura.",
          ancoras: [{ x: 3, y: 2.85, z: 2.5 }],
          cena: { esconderAoReparar: ["teto-manchado"], mostrarAoReparar: ["teto-liso"] },
          fotoReal: {
            antes: foto("casa1/teto_antes.webp"),
            depois: foto("casa1/teto_depois.webp"),
            altAntes: "Teto de placas de fibrocimento manchadas de bolor e humidade.",
            altDepois: "Teto branco liso e limpo, com ponto de luz novo.",
            localidade: "Tondela",
            ano: 2025,
          },
        },
        {
          id: "pavimento",
          nome: "Soalho com apodrecimento das tábuas e das vigas",
          zona: "Interior",
          nota:
            "As tábuas do soalho apodreceram e cederam; há vigas que já não seguram o pé. Assenta-se pavimento novo sobre base firme.",
          dependeDe: ["cobertura"],
          impedimento:
            "Não se assenta pavimento com o telhado a pingar em cima dele. Primeiro a cobertura.",
          ancoras: [{ x: 2.5, y: 0.2, z: 5.5 }],
          cena: { esconderAoReparar: ["chao-podre"], mostrarAoReparar: ["chao-novo"] },
          fotoReal: {
            antes: foto("casa1/pavimento_antes.webp"),
            depois: foto("casa1/pavimento_depois.webp"),
            altAntes: "Soalho de tábua larga escurecida e cedida, com abertura visível.",
            altDepois: "Pavimento cerâmico novo, assente e nivelado.",
            localidade: "Tondela",
            ano: 2025,
          },
        },
        {
          id: "wc",
          nome: "Ausência de base de duche ao nível do pavimento",
          zona: "Casa de banho",
          nota:
            "Para tomar banho é preciso subir a um degrau alto — perigoso para quem tem 81 anos. Faz-se base de duche ao nível do chão e coloca-se barra de apoio.",
          ancoras: [{ x: 8, y: 1, z: 6.5 }],
          cena: { esconderAoReparar: ["wc-antigo"], mostrarAoReparar: ["wc-novo"] },
          fotoReal: {
            antes: foto("casa1/mobilidadewc_antes.webp"),
            depois: foto("casa1/mobilidadewc_depois.webp"),
            altAntes: "Casa de banho antiga com banheira de degrau alto e azulejo cor de laranja.",
            altDepois: "Base de duche ao nível do chão, azulejo claro e barra de apoio.",
            localidade: "Tondela",
            ano: 2025,
          },
        },
        {
          id: "fachada",
          nome: "Fachada e pintura",
          zona: "Exterior",
          nota:
            "O reboco está manchado e a cair, a caixilharia apodrecida deixa entrar o frio. Repara-se o reboco, caia-se a parede e mete-se caixilharia nova.",
          dependeDe: ["cobertura", "teto"],
          impedimento:
            "Não se pinta a fachada antes de resolver o que está por dentro. Primeiro a cobertura e o teto.",
          // no exterior da parede da rua, à esquerda da porta
          ancoras: [{ x: 2.5, y: 1.6, z: 10.4 }],
          cena: { esconderAoReparar: ["parede-suja"], mostrarAoReparar: ["parede-caiada"] },
          fotoReal: {
            antes: foto("casa1/fachada_antes.webp"),
            depois: foto("casa1/fachada_depois.webp"),
            altAntes: "Fachada com reboco manchado e bolorento e caixilharia de madeira apodrecida.",
            altDepois: "Parede caiada de fresco com caixilharia nova.",
            localidade: "Tondela",
            ano: 2025,
          },
        },
      ],
    },
  ],
};
