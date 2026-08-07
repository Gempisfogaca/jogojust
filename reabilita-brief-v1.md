# Reabilita — brief de construção

Documento para entregar ao Claude Code. Escrito em português europeu; o produto final também.

---

## 1. O que é e para que serve

Jogo de browser onde a pessoa é voluntária do Just a Change e tem de reabilitar uma casa degradada com verba e dias insuficientes. Não é um jogo de construção livre: é um jogo de **prioridades**.

A lição que o jogador deve descobrir sozinho, sem ninguém lha explicar: pintar a sala antes de resolver o telhado é dinheiro perdido. É esse o argumento real do Just a Change traduzido em jogabilidade.

**Objetivo de negócio:** sensibilização pública, com captação de voluntários como conversão medível.

**Público:** público geral em redes sociais, maioritariamente em telemóvel. Secundariamente, empresas a avaliar programas de teambuilding.

---

## 2. Decisões já tomadas — não reabrir

| Decisão | Escolha |
|---|---|
| Vista | Isométrica, casa em corte, câmara fixa |
| Plataforma | **Telemóvel primeiro**, desktop como consequência |
| Interação | Toque. Sem teclado, sem rato obrigatório |
| Stack | Vite + TypeScript + three.js, GitHub, Vercel |
| Backend | Supabase, apenas estatísticas agregadas |
| Idioma | pt-PT na v1, arquitetura preparada para EN |
| CTA final | Um principal (voluntariado) + dois secundários |

Existe um protótipo anterior em primeira pessoa (`reabilita.html`, three.js num único ficheiro). **É andaime.** Serve como referência de paleta, vocabulário e economia. O código deve ser descartado.

---

## 3. O núcleo do jogo — já validado, não alterar sem recalcular

Verba: **2 500 €**. Dias-voluntário: **10**.

| Patologia | Custo | Dias | Peso | Depende de |
|---|---|---|---|---|
| Teto cedido e telhado a meter água | 900 € | 4 | 24 | — |
| Casa de banho sem acessibilidade | 800 € | 4 | 26 | — |
| Instalação elétrica à vista | 550 € | 2 | 22 | — |
| Pavimento apodrecido | 700 € | 3 | 14 | telhado |
| Caixilharia da fachada | 250 € | 1 | 10 | — |
| Paredes e fachada por pintar | 200 € | 1 | 4 | telhado |
| **Total necessário** | **3 400 €** | **15** | **100** | |

**Regra da dependência:** se o telhado não for reparado, as patologias que dependem dele contam **zero pontos** mesmo que sejam executadas, e o custo aparece no ecrã final como trabalho desperdiçado que vai ter de ser refeito.

Consequências desta economia, verificadas por força bruta:

- 50 combinações viáveis dentro das duas restrições
- Máximo alcançável: **72 pontos** (telhado + WC + elétrica, 2 250 €, 10 dias exatos)
- Segunda melhor: 70 pontos (telhado + elétrica + pavimento + caixilharia) — a margem é estreita de propósito, para que a decisão seja realmente uma decisão
- Ignorando o telhado, o teto máximo é **58 pontos**
- Os 100 pontos são inalcançáveis. É intencional

Escalões do ecrã final: ≥68 «priorizaste bem» · 50–67 «melhor, mas incompleta» · 30–49 «bonita por fora» · <30 «a casa continua insegura».

---

## 4. Modelo de dados — a decisão mais importante da arquitetura

O Just a Change já reabilitou mais de 530 casas. O jogo vai querer mais do que uma. **Uma casa tem de ser conteúdo, não código.**

Definir uma casa como JSON e carregar a partir daí:

```ts
type Casa = {
  id: string;
  nome: string;                 // "Casa 01"
  localidade: string;
  residente: {
    nome: string;               // FICTÍCIO. ver secção 11
    idade: number;
    historia: string;           // 2–3 frases, na 3.ª pessoa
  };
  verba: number;
  dias: number;
  planta: string[];             // grelha de caracteres, ver abaixo
  patologias: Patologia[];
};

type Patologia = {
  id: string;
  nome: string;                 // vocabulário real de obra
  zona: string;                 // "Cobertura", "Sala", "Casa de banho"
  custo: number;
  dias: number;
  peso: number;                 // os pesos de todas as patologias somam 100
  nota: string;                 // o que se vê e porque importa para a pessoa
  dependeDe?: string;
  ancoras: Vec3[];              // pontos tocáveis na cena
};
```

Grelha da planta, um caractere por célula de 1×1: `W` parede, `N` parede com vão de janela, `D` vão de porta, `.` interior. A planta do protótipo (11×10) está validada: todas as células interiores são alcançáveis a partir da porta e nenhuma patologia cai dentro de uma parede.

Um teste automático deve verificar, para cada casa em conteúdo: os pesos somam 100; o total necessário excede a verba e os dias; existe pelo menos uma combinação viável; e nenhuma âncora está dentro de uma célula sólida.

---

## 5. Ecrãs e fluxo

1. **Entrada** — a casa em isométrico, telhado ligeiramente levantado. Título, a história do residente em 2–3 frases, as duas restrições em números grandes. Um botão.
2. **Tutorial de três toques** — sem paredes de texto. Toca aqui para inspecionar → aqui está o custo → toca para reparar. Salta-se.
3. **Jogo** — barra superior persistente com verba e dias (a «folha de obra»). Pontos tocáveis assinalados discretamente. Toque abre uma *bottom sheet*.
4. **Bottom sheet de diagnóstico** — dois estados. Não diagnosticado: «algo não está bem» + botão inspecionar. Diagnosticado: zona, nome, nota, custo, dias, botão reparar (desativado com explicação se não houver verba ou dias).
5. **Fecho de obra** — o jogador fecha quando quiser, ou automaticamente quando nada mais é comportável.
6. **Ecrã final** — pontuação, o texto do escalão, balanço item por item (resolvido / ficou por fazer / feito mas perdido), e os CTAs.

### O ecrã final em detalhe

Hierarquia, não paridade:

- **Principal, grande:** «Quero ser voluntário» → página de voluntariado do justachange.pt
- **Secundário:** «Represento uma empresa» → programas All In
- **Terciário, discreto:** partilhar o resultado

Debaixo de tudo, uma linha de contexto real: quantas pessoas jogaram e que percentagem deixou o telhado por fazer. Vem do Supabase, é honesta e é conteúdo de campanha por si só.

---

## 6. Interação em telemóvel

- Câmara ortográfica, ângulo isométrico fixo. Botão opcional para rodar 90°.
- Telhado permanentemente **levantado e semi-transparente** — a casa lê-se como casa e vê-se o interior ao mesmo tempo. Resolve os dois problemas de uma vez.
- Áreas de toque com mínimo de 44×44 px de área efetiva, independentemente do tamanho do objeto na cena.
- *Raycast* a partir do toque, com tolerância: se o toque cair a menos de ~20 px de uma âncora, conta.
- Toda a interface alcançável com o polegar. Nada de importante no topo do ecrã, exceto informação passiva.
- Sem *hover*. Nunca depender de estados de rato.
- Funciona a partir de 360 px de largura.

---

## 7. Direção visual

A paleta e o vocabulário saem das fotografias de relatórios reais de obra (Torres Vedras 2022, Ansião 2025). Não inventar um estilo genérico de jogo.

O que se repete em todas as casas reais e deve estar no jogo: telha assente em fiadas com musgo, teto de madeira pintado de verde-água com mofo, estrutura do telhado à vista onde o teto cedeu, soco pintado de azul forte, chaminé branca de alvenaria, portadas de madeira, calçada à porta, casas vizinhas encostadas.

Antes → depois de cada reparação tem de ser **visualmente inequívoco**, porque é o antes/depois que é o ativo de comunicação do Just a Change:

| Patologia | Antes | Depois |
|---|---|---|
| Telhado | Telhas desalinhadas e escuras, telhas em falta, teto de madeira caído num canto, ripas à vista, poça no chão | Telha alinhada cor de telha nova, teto branco |
| Elétrica | Quadro escuro, cabos vermelhos presos à parede, lâmpada nua pendurada | Quadro branco fechado, plafonier |
| Pavimento | Tábuas escuras cedidas | Pavimento cerâmico |
| Caixilharia | Cartão nos vãos, portadas apodrecidas | Caixilho branco com vidro |
| Casa de banho | Degrau à entrada, nada onde apoiar | Sem degrau, barras de apoio |
| Pintura | Paredes manchadas, soco desbotado | Paredes brancas, soco azul vivo |

### Texturas fotográficas — só na degradação

Regra: **fotografia onde há dano, cor chapada em todo o resto.** Um quarto inteiro texturado com fotografias por cima de geometria estilizada lê-se como fotografia colada em cartão. Usada apenas nas superfícies degradadas, a fotografia passa a ser o único detalhe do ecrã e é para lá que o olho vai — que é exatamente onde se quer que vá.

Levam textura fotográfica:

- reboco a descascar com bolor (paredes interiores degradadas)
- mancha de humidade em teto de madeira
- madeira apodrecida (soalho, vigas)
- telha com musgo e líquen
- reboco exterior sujo e desbotado

Não levam: mobiliário, telha nova, paredes pintadas, soco, pavimento cerâmico, calçada, envolvente. Ficam em `MeshLambertMaterial` com cor chapada.

Regras técnicas:

- Todas as texturas são **repetíveis** (`RepeatWrapping`), 512×512, WebP qualidade 75. Nunca uma fotografia única por parede — é o que faz a diferença entre 400 KB e 4 MB
- Sem *normal maps* na v1. Se a leitura ficar demasiado plana, avaliar um único *normal map* partilhado para o reboco, e medir o custo antes de aceitar
- A textura tem de estar **deslavada** — sem sombras nem luz cozidas na imagem, senão bate de frente com a iluminação da cena
- Cada patologia precisa de duas: estado degradado e estado reparado. O reparado pode ser cor chapada

Origem das texturas, por ordem de preferência:

1. **Bibliotecas CC0** (Poly Haven, ambientCG) para as superfícies genéricas. Já são repetíveis, já estão deslavadas, licença livre, zero trabalho. Para «reboco a descascar» são tão boas ou melhores do que uma foto de obra
2. **Fotografias reais do Just a Change**, recortadas e tratadas, quando a especificidade valer o trabalho — reboco alentejano, telha lusa com musgo, teto de madeira pintado de verde-água. Estas não existem nas bibliotecas e são o que dá identidade portuguesa ao jogo

Uma fotografia de obra **não é uma textura**. Precisa de correção de perspetiva, remoção das sombras, costura para repetir e nivelamento de cor. Contar com esse trabalho.

Mobiliário não é decoração: uma cama com manta, uma cómoda, uma mesa e uma cadeira. Um quarto vazio lê-se como estaleiro; com uma cama lê-se como a casa de alguém. Isto é metade do peso emocional do jogo.

Transições animadas curtas (200–400 ms) em cada reparação, respeitando `prefers-reduced-motion`.

---

## 8. Orçamento de desempenho

Não negociável, é a razão de ser da escolha do formato:

- 60 fps num Android de gama média de ~2021
- Carregamento completo em menos de 3 s em 4G
- Payload total abaixo de ~1,5 MB. Importar o three.js por módulos via npm, nunca o *bundle* completo por CDN
- **Sem shadow maps.** Sombras de contacto falsas (planos escuros translúcidos sob os objetos) dão melhor resultado por muito menos
- Uma luz direcional + uma hemisférica. `MeshLambertMaterial`. Sem pós-processamento
- `devicePixelRatio` limitado a 2
- Geometria agrupada por material, ou `InstancedMesh` para elementos repetidos (telhas, calçada, mosaico)
- Testar num telemóvel real antes de considerar qualquer fase concluída. Não no emulador

---

## 9. Supabase

Uma tabela. Insert apenas, anónimo, via RLS.

```sql
create table partidas (
  id           uuid primary key default gen_random_uuid(),
  criado_em    timestamptz not null default now(),
  casa_id      text not null,
  concluido    boolean not null,
  pontuacao    int not null,
  escolhas     jsonb not null,   -- ["telhado","wc","eletrica"]
  verba_sobra  int not null,
  dias_sobra   int not null
);
```

**Nunca gravar:** IP, user-agent, identificador de dispositivo, localização, nada que identifique uma pessoa. Zero dados pessoais mantém o projeto fora do âmbito do RGPD, o que para uma IPSS poupa trabalho e risco.

Consequência prática: **sem banner de cookies**. Analytics com Vercel Analytics ou Plausible, que não requerem consentimento. Não usar GA4.

---

## 10. Acessibilidade mínima

- Contraste AA em todo o texto de interface
- Alvos de toque de 44 px
- `prefers-reduced-motion` respeitado
- Todo o conteúdo do jogo disponível em texto, não apenas em imagem — a nota de cada patologia explica o que se vê
- Navegável por teclado no desktop, mesmo não sendo o alvo principal

---

## 11. Conteúdo, consentimento e limites

- **Os residentes do jogo são fictícios.** Não usar os nomes reais dos beneficiários dos relatórios. As listas de trabalhos reais podem e devem ser usadas — o vocabulário é o valor.
- Fotografias reais no ecrã final exigem consentimento explícito para uso público, distinto do consentimento que já existe para os relatórios entregues a municípios. Até esse consentimento existir, não usar fotografias reais.
- Os quatro casos de Ansião 2025 dão material para as casas 2 a 5, com residentes reinventados.
- Nenhum número de impacto do Just a Change deve ser inventado. Se não estiver confirmado, não entra.

---

## 12. Fora de âmbito na v1

Escrito para não haver dúvidas:

- Som e música
- Contas de utilizador, progresso guardado, ranking
- Mais do que uma casa
- Inglês (arquitetura preparada, strings externas; tradução não feita)
- Primeira pessoa ou qualquer modo de andar dentro da casa
- Pagamentos ou donativos dentro do jogo

Guardado para a v2, e é a melhor ideia que os relatórios deram: **derrapagem de custos**. Em Ansião 2025 o orçamentado foram 56 124 € e o real 64 159 €; a mão de obra saltou de 10 685 € para 17 815 €. Abrir uma parede e descobrir mais do que se contava é a mecânica que falta.

---

## 13. Critérios de aceitação

A fase só está concluída quando, num telemóvel real:

- [ ] Uma partida completa dura menos de 3 minutos
- [ ] Funciona em Chrome Android e Safari iOS, a 360 px de largura
- [ ] 60 fps estáveis durante o jogo
- [ ] Carrega em menos de 3 s em 4G
- [ ] Não aparece nenhum banner de consentimento
- [ ] O antes/depois de cada uma das seis reparações é distinguível numa captura de ecrã
- [ ] Os três CTAs funcionam e a hierarquia é evidente
- [ ] Um teste automático valida a economia da casa (secção 4)
- [ ] Nenhum dado pessoal é enviado para o Supabase

---

## 14. Ordem de trabalho sugerida

1. Andaime: Vite, TypeScript, three.js por módulos, deploy no Vercel a partir do primeiro dia. Ver a coisa online antes de ser bonita.
2. Cena isométrica com a casa construída a partir do JSON da planta. Sem patologias.
3. Toque, raycast, bottom sheet, e a economia completa com os números da secção 3. Feio mas jogável de ponta a ponta.
4. **Testar num telemóvel. Corrigir o desempenho agora, não depois.**
5. Passo de arte: paleta, antes/depois das seis patologias, mobiliário, envolvente.
6. Ecrã final, CTAs, Supabase, imagem de partilha.
7. Acessibilidade, `prefers-reduced-motion`, revisão de textos.
