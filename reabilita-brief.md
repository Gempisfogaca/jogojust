# Reabilita — brief de construção

Documento para entregar ao Claude Code. Escrito em português europeu; o produto final também.

**Versão 2.** Substitui integralmente o brief anterior. A secção 2 explica o que mudou e porquê, para quem já conhecia a v1.

---

## 1. O que é e para que serve

Jogo de browser onde a pessoa é voluntária do Just a Change num campo de trabalho. Percorre uma aldeia em 2D, entra nas casas degradadas que encontra, diagnostica o que está mal e repara. Cada reparação abre uma fotografia real de antes e depois de uma obra do Just a Change. Cada casa concluída fecha com o relatório de custos reais da intervenção.

**Não há verba. Não há dias. Não há pontuação.** O jogo não pune, não avalia e não obriga a escolher. É deliberado: o objetivo não é testar o julgamento do jogador, é levá-lo pelo processo de uma obra do princípio ao fim e deixá-lo perceber, por si, a dimensão do problema — quantas patologias tem uma casa que por fora parece apenas velha, o que é preciso fazer a cada uma, e quanto custa realmente.

A conversão faz-se pela tomada de consciência, não pela frustração. A pessoa acaba a partida a saber o que é uma obra do Just a Change, e é nesse momento que lhe é feito o convite.

**Objetivo de negócio:** sensibilização pública, com captação de voluntários como conversão medível.

**Público:** público geral em redes sociais, maioritariamente em telemóvel. Secundariamente, empresas a avaliar programas de teambuilding.

---

## 2. O que mudou em relação à v1

Para quem leu o brief anterior. Se este é o primeiro contacto com o projeto, saltar para a secção 3.

| Saiu | Entrou |
|---|---|
| Verba de 2 500 € e 10 dias-voluntário | Nenhuma restrição de recursos |
| Pontuação 0–100, pesos por patologia, escalões finais | Sem pontuação e sem escalões |
| Jogo de prioridades sob escassez | Percurso de descoberta pela obra |
| Uma casa, ecrã de entrada estático | Aldeia navegável em 2D com 4–5 casas |
| Antes/depois apenas em geometria 3D | Antes/depois em **fotografia real** do Just a Change a cada reparação |
| Texturas fotográficas só nas superfícies degradadas | Textura pintada, mais matérica, sem fotografia dentro da cena 3D |
| Ecrã final com balanço da pontuação | Relatório de custos reais por casa, e do campo no fim |

Consequência importante: a economia da v1 (custos, dias, pesos, combinações viáveis, os 72 pontos máximos) **deixa de existir**. Não a reaproveitar. Os únicos números que o jogo mostra passam a ser números reais de obras reais.

Consequência menos óbvia: sem escassez, a força do jogo passa toda para o **material real** — as fotografias e os custos. Se esse material não estiver disponível e autorizado, o jogo fica sem o seu argumento. Ver secção 12; é o principal risco do projeto.

O protótipo `reabilita_2.html` (primeira pessoa, three.js num só ficheiro) é andaime. Serve como referência de paleta e vocabulário. O código descarta-se.

---

## 3. Decisões tomadas — não reabrir

| Decisão | Escolha |
|---|---|
| Mapa exterior | 2D, vista de cima, deslocação livre, tipo RPG clássico |
| Interior / obra | Isométrica 3D, casa em corte, câmara fixa |
| Plataforma | **Telemóvel primeiro**, desktop como consequência |
| Interação | Toque. Sem teclado, sem rato obrigatório |
| Stack | Vite + TypeScript + three.js, GitHub, Vercel |
| Backend | Supabase, apenas estatísticas agregadas |
| Idioma | pt-PT na v1, arquitetura preparada para EN |
| Âmbito v1 | Aldeia completa: 4 a 5 casas jogáveis |
| Restrições de jogo | Nenhuma. Sem verba, sem dias, sem pontos |
| Custos | Reais, revelados no fim de cada casa. Nunca inventados |
| CTA final | Um principal (voluntariado) + dois secundários |

---

## 4. Estrutura do jogo

Quatro camadas, nesta ordem:

```
ALDEIA (2D, vista de cima)
  └─ entrar numa casa
       CASA (isométrico 3D, corte)
         └─ tocar numa patologia
              INSPEÇÃO → REPARAÇÃO
                └─ ANTES/DEPOIS REAL (fotografia, sobreposição)
         └─ todas as patologias resolvidas
              RELATÓRIO DA CASA (custos reais)
  └─ todas as casas concluídas
       RELATÓRIO DO CAMPO + CTAs
```

O jogador pode sair de uma casa a meio e voltar mais tarde. O estado é mantido em memória durante a sessão. Não há progresso guardado entre sessões na v1.

Duração alvo: **5 a 8 minutos** para a aldeia completa. Mais longo do que a v1 porque há mais para ver, mas continua a ser conteúdo de rede social — não pode pesar como um jogo de sessão.

---

## 5. A aldeia — mapa 2D

Vista de cima, o jogador controla uma personagem de voluntário que anda pelas ruas de uma aldeia do interior. Referência de género: RPG 2D clássico de grelha. Referência de conteúdo: uma aldeia portuguesa de campo de trabalho — casas encostadas, muros de pedra, calçada, videiras, um largo, um lavadouro, eucaliptos ao fundo.

Regras:

- **Grelha de tiles**, 32×32 px em arte, escalados para o ecrã. Colisão por tile, não por pixel.
- Deslocação por **joystick virtual** no canto inferior esquerdo, invocado onde o polegar tocar. Alternativa: toque num ponto do mapa e a personagem caminha até lá. Implementar as duas; medir qual é usada.
- As casas jogáveis distinguem-se à vista: **degradadas**, com um marcador discreto e constante (não intermitente) à porta. Quando concluídas, o sprite da casa muda para o estado reparado — o mapa é, ele próprio, o registo do progresso.
- O resto da aldeia é cenário. Casas de fundo não entráveis, sem marcador e sem promessa de conteúdo. Nada de portas que não abrem com «em breve».
- Entrar numa casa: caminhar até à porta. Sem botão de ação — o contacto basta.
- **Sem NPCs com diálogo na v1.** A tentação vai ser grande. Cada NPC é um sistema de diálogo, uma máquina de estados e uma revisão de textos. Fica para a v2.
- Um HUD mínimo e permanente: nome da aldeia e contador `casas reabilitadas 2/5`. Nada mais.
- O mapa tem de caber inteiro num ecrã de telemóvel com margem, ou a câmara segue a personagem com *deadzone*. Preferir a segunda: dá escala à aldeia.

O mapa é conteúdo, tal como as casas. Definido em JSON com um tilemap e uma lista de portas.

---

## 6. A obra — interior isométrico

Ao entrar, transição curta (300–400 ms, um fundido) e a casa abre-se em isométrico, em corte, com o telhado levantado e semitransparente. Câmara ortográfica, ângulo fixo, botão opcional para rodar 90°.

Isto é herdado da v1 e mantém-se por inteiro:

- Áreas de toque com mínimo de 44×44 px de área efetiva, independentemente do tamanho do objeto na cena.
- *Raycast* a partir do toque, com tolerância de ~20 px em torno de cada âncora.
- Toda a interface alcançável com o polegar. No topo do ecrã, apenas informação passiva.
- Sem *hover*. Nunca depender de estados de rato.
- Funciona a partir de 360 px de largura.

O que é novo: **o interior tem de estar mobilado e habitado.** Na v1 isto era metade do peso emocional do jogo; agora que não há pontuação, é quase todo. Uma cama com manta, uma cómoda com fotografias, uma mesa, uma cadeira, roupa numa cadeira, louça na banca. Um quarto vazio lê-se como estaleiro; com uma cama lê-se como a casa de alguém. As fotografias reais de referência (`teto_antes`) mostram exatamente isso — a degradação acontece por cima da vida de uma pessoa que ali continua a dormir.

Botão de saída sempre visível: volta ao mapa, no sítio da porta.

---

## 7. O ciclo de uma patologia

Três passos. É o coração do jogo e o sítio onde se ganha ou perde a atenção.

**1. Inspecionar.** Os pontos tocáveis estão assinalados discretamente na cena. O toque abre uma *bottom sheet*. Estado não diagnosticado: «algo não está bem aqui» e um botão inspecionar.

**2. Diagnóstico.** A *sheet* passa a mostrar zona, nome técnico, e a nota — duas ou três frases sobre o que se vê e porque é que aquilo importa para quem lá vive. **O vocabulário é de obra a sério**, tirado dos relatórios: «infiltração na cobertura», «revestimento de teto em fibrocimento», «soalho com apodrecimento das tábuas e das vigas», «ausência de base de duche ao nível do pavimento». O valor pedagógico está aqui. Botão reparar.

**3. Reparação.** Animação curta na cena 3D (200–400 ms) e, imediatamente a seguir, a sobreposição de antes/depois real.

### Ordem técnica da obra

Não há penalização, mas há **impedimento explicado**. Algumas patologias não podem ser reparadas antes de outras, porque na realidade não podem:

| Patologia | Só depois de |
|---|---|
| Teto interior | Cobertura |
| Pavimento | Cobertura |
| Pintura e fachada | Cobertura, teto interior |

Quando o jogador tenta reparar fora de ordem, o botão está desativado e a *sheet* diz porquê, em linguagem de obra e não de jogo: *«Não se pinta uma parede por baixo de um telhado que mete água. Primeiro a cobertura.»*

Isto guarda a lição central do projeto — primeiro o que não se vê — sem transformar o jogo num teste. A pessoa aprende a ordem por ser conduzida por ela, não por falhar.

### A sobreposição de antes/depois

O momento de recompensa. Tem de ser bom.

- Ocupa o ecrã quase todo. Fundo escurecido, a cena 3D fica atrás.
- Duas fotografias reais, **antes** e **depois**, da mesma zona da mesma casa real.
- Apresentação: empilhadas na vertical em telemóvel, com um cabeçalho curto — o nome da intervenção e a localidade real da obra. Alternativa a avaliar: cursor de arrastar entre as duas. Decidir por teste; a versão empilhada é a mais segura em ecrã estreito e é a que se captura melhor para partilha.
- Uma linha de legenda com o custo real daquela intervenção, **quando esse número existir e estiver confirmado**. Quando não existir, a legenda simplesmente não aparece. Ver secção 9.
- Uma linha de crédito discreta: `Obra real — Just a Change, [localidade], [ano]`.
- Fecha por toque em qualquer sítio. Nunca prender o jogador aqui.
- A fotografia é **carregada só neste momento**, não no arranque. Ver secção 13.

---

## 8. Relatórios

### Relatório de casa

Quando a última patologia de uma casa fica resolvida, a casa fecha com um relatório. Não é um ecrã de pontuação: é uma ficha de obra.

Conteúdo:

- A casa em isométrico, agora reparada, em plano largo.
- Uma frase sobre a residente, ficcionada (ver secção 15).
- Lista das intervenções feitas, com o nome técnico de cada uma.
- **Os custos reais**, no nível de detalhe que existir: por intervenção quando houver decomposição, ou o total da obra quando só houver total.
- Botão para voltar ao mapa.

### Relatório do campo

Quando a última casa fica concluída. Agrega tudo e é aqui que entram os CTAs.

Inclui a tabela de financiamento real do campo, tal e qual, com a fonte identificada:

**Financiamento do campo — Tondela**

| | Câmara Municipal de Tondela | EDP + JAC * |
|---|---|---|
| Materiais | 16 285,34 € | 9 525,82 € |
| Mão de obra | 6 646,20 € | 2 908,00 € |
| Deslocação obra voluntários | 410,00 € | — |
| Logística e gestão | 16 820,71 € | — |
| **Total parcial** | **40 162,25 €** | **12 433,82 €** |
| **Total final** | | **52 596,07 €** |

\* Valor coberto pela EDP no âmbito do projeto de melhoria da eficiência energética habitacional e pelo Just a Change. No caso da EDP este valor diz respeito à mão de obra e materiais com influência nos aspetos energéticos; o restante valor é coberto pelo Just a Change.

Este número — 52 596,07 € para um campo inteiro — é o argumento final do jogo, e é verdadeiro. Não precisa de comentário por cima. Uma linha basta: *«Foi isto que custou reabilitar estas casas. Foi feito por voluntários.»*

### Os CTAs

Hierarquia, não paridade:

- **Principal, grande:** «Quero ser voluntário» → página de voluntariado do justachange.pt
- **Secundário:** «Represento uma empresa» → programas All In
- **Terciário, discreto:** partilhar o resultado

Debaixo de tudo, uma linha de contexto real vinda do Supabase: quantas pessoas percorreram a aldeia até ao fim. É honesta e é conteúdo de campanha por si só.

---

## 9. Modelo de dados

O Just a Change já reabilitou mais de 530 casas. **Uma casa tem de ser conteúdo, não código.** Uma aldeia também.

```ts
type Aldeia = {
  id: string;
  nome: string;
  tilemap: string[];            // grelha de caracteres, ver abaixo
  spawn: Vec2;                  // onde a personagem começa
  portas: { casaId: string; tile: Vec2 }[];
  casas: Casa[];
};

type Casa = {
  id: string;
  nome: string;                 // "Casa 01"
  localidade: string;
  spriteMapa: {                 // como a casa aparece no mapa 2D
    degradado: string;
    reparado: string;
  };
  residente: {
    nome: string;               // FICTÍCIO. ver secção 15
    idade: number;
    historia: string;           // 2–3 frases, na 3.ª pessoa
  };
  planta: string[];             // grelha do interior isométrico
  patologias: Patologia[];
  obraReal?: ObraReal;          // custos reais da intervenção, se existirem
};

type Patologia = {
  id: string;
  nome: string;                 // vocabulário real de obra
  zona: string;                 // "Cobertura", "Quarto", "Casa de banho"
  nota: string;                 // o que se vê e porque importa para a pessoa
  dependeDe?: string[];         // ordem técnica, ver secção 7
  ancoras: Vec3[];              // pontos tocáveis na cena
  fotoReal?: {                  // a sobreposição de antes/depois
    antes: string;
    depois: string;
    localidade: string;
    ano: number;
    custoReal?: number;         // só se confirmado. ver abaixo
  };
};

type ObraReal = {
  localidade: string;
  ano: number;
  custoTotal?: number;
  rubricas?: { nome: string; valor: number }[];
  fonte: string;                // "Relatório de campo Tondela 2025"
};
```

Grelha do interior, um caractere por célula de 1×1: `W` parede, `N` parede com vão de janela, `D` vão de porta, `.` interior. Grelha do mapa da aldeia: `.` chão caminhável, `#` obstáculo, `C` casa (obstáculo com porta associada), e um caractere por tipo de tile decorativo.

**Regra dos números, sem exceção:** `custoReal` e `custoTotal` são opcionais e só se preenchem com valores confirmados de relatórios reais. Não há valor por omissão, não há estimativa, não há arredondamento «para dar jeito». Quando o campo está vazio, a interface simplesmente não mostra custo. O jogo tem de funcionar e ler-se bem com zero custos preenchidos — é assim que se garante que ninguém é tentado a inventar um para preencher um espaço vazio.

Testes automáticos, para cada aldeia em conteúdo:

- todas as portas apontam para casas que existem
- todas as casas são alcançáveis a pé a partir do *spawn*
- não há dependências circulares entre patologias
- toda a patologia com `dependeDe` referencia patologias da mesma casa
- nenhuma âncora cai dentro de uma célula sólida
- toda a `fotoReal` referenciada existe em disco, nos dois estados

---

## 10. Direção visual — o mapa 2D

Pixel art ou arte pintada em tiles, de paleta contida. A referência de composição é o RPG 2D clássico; a referência de conteúdo é fotografia de aldeia portuguesa do interior, não uma aldeia genérica europeia.

O que se repete nas fotografias reais e tem de estar no mapa: casas baixas encostadas umas às outras, muros de pedra seca, calçada irregular, portões de chapa, videira ou glicínia sobre a entrada, cabos elétricos aéreos a atravessar a rua, eucaliptos ao fundo, um caixote azul, um poste de iluminação inclinado.

As casas degradadas leem-se à distância pelo telhado — telha escura, desalinhada, com musgo — e pelo reboco manchado. As reparadas leem-se por telhado limpo e parede caiada. Esta diferença tem de ser evidente numa miniatura de 32 px.

Personagem: voluntário do Just a Change, com o colete ou t-shirt da instituição. Quatro direções, ciclo de caminhada de 4 frames. Nada mais elaborado.

---

## 11. Direção visual — a obra

A paleta e o vocabulário saem das fotografias de relatórios reais de obra. Não inventar um estilo genérico de jogo.

O que se repete em todas as casas reais e deve estar no interior: teto abobadado com mancha escura de infiltração que se espalha a partir de um canto, teto de fibrocimento em placas quadradas com bolor, azulejo cor de laranja até meia altura na casa de banho, parede pintada de verde-água por cima do azulejo, soalho de tábua larga escurecida e cedida, portadas de madeira, mobiliário antigo e escuro de casa habitada.

### Texturas: matéricas, não fotográficas

Alteração à v1. Não usar fotografia como textura dentro da cena 3D. A fotografia real fica reservada para a sobreposição de antes/depois, onde tem contexto e legenda — misturá-la na cena rouba-lhe o impacto e cria uma incoerência visual com o mapa 2D, que é ilustrado.

Em vez de cor chapada em `MeshLambertMaterial`, as superfícies levam **textura pintada**: variação de tom dentro da mesma cor, granulado, manchas irregulares, sujidade acumulada nos cantos e ao longo dos rodapés, desgaste nas arestas. O objetivo é matéria, não realismo fotográfico. Uma parede de reboco velho tem de se ler como reboco velho e não como um plano cinzento.

Regras técnicas:

- Todas as texturas são **repetíveis** (`RepeatWrapping`), 512×512, WebP qualidade 75.
- Sem sombras nem luz pintadas na textura — a iluminação da cena trata disso.
- Sem *normal maps* na v1. Se a leitura ficar demasiado plana, avaliar um único *normal map* partilhado para o reboco, e medir o custo antes de aceitar.
- Cada patologia precisa de dois estados: degradado e reparado.
- Autoria: pintar a partir das fotografias reais como referência de cor e de padrão de degradação. É esse passo — olhar para a mancha de infiltração real e pintá-la — que dá identidade portuguesa ao interior.

Antes → depois de cada reparação tem de ser inequívoco também dentro da cena 3D, não apenas na fotografia:

| Patologia | Antes na cena | Depois na cena |
|---|---|---|
| Cobertura | Telha escura desalinhada, telhas em falta, ripado à vista, poça no chão | Cobertura alinhada e limpa |
| Teto interior | Mancha escura de infiltração a alastrar, placas de fibrocimento com bolor | Teto branco liso, plafonier |
| Instalação elétrica | Quadro escuro, cabos presos à parede, lâmpada nua pendurada | Quadro branco fechado, plafonier |
| Pavimento | Tábuas escuras cedidas, buraco visível | Pavimento cerâmico assente |
| Casa de banho | Banheira com degrau, azulejo laranja, nada onde apoiar | Base de duche ao nível do chão, azulejo branco, barra de apoio |
| Fachada e pintura | Reboco manchado e bolorento, caixilharia apodrecida | Parede caiada, caixilharia nova |

Transições animadas curtas (200–400 ms) em cada reparação, respeitando `prefers-reduced-motion`.

---

## 12. As fotografias reais — o risco principal do projeto

A mecânica central passou a depender de fotografias reais. Sem elas, o jogo perde o argumento. Isto tem três consequências que têm de ser tratadas cedo, não no fim.

**Consentimento.** Fotografias reais em produto público exigem consentimento explícito para uso público, distinto do consentimento que já existe para os relatórios entregues a municípios. Até esse consentimento existir para cada casa, essa casa não entra. Tratar isto como bloqueio de âmbito e não como pormenor jurídico: define quantas casas a v1 pode ter.

**Coerência de casa.** As fotografias em `casa1/` são de **duas casas diferentes** do mesmo campo — `telhado_antes/depois` mostram uma habitação térrea com o número 105 e cobertura em chapa lacada vermelha; `fachada_antes/depois` mostram uma habitação de dois pisos com o número 1 e telha cerâmica. Não podem ser apresentadas ao jogador como a mesma casa: o antes/depois é credível porque é a mesma parede. Antes de qualquer implementação, reorganizar o material por casa real e confirmar, foto a foto, a que morada pertence.

**Cobertura de patologias.** Cada patologia jogável precisa de um par antes/depois da mesma zona da mesma casa. O material atual dá: cobertura, teto interior, pavimento, casa de banho, fachada — cinco. A instalação elétrica não tem par fotográfico; ou se obtém, ou não é patologia jogável na v1. Fazer o levantamento completo antes de fechar a lista de patologias de cada casa.

**Tratamento.** As fotografias de obra não estão prontas para uso: variam em enquadramento, luz e meteorologia (o antes ao sol, o depois com céu carregado). Precisam de recorte para um formato comum, alinhamento aproximado do ponto de vista quando possível, e nivelamento de exposição. Sem isso, o par lê-se como duas fotografias e não como uma transformação.

---

## 13. Orçamento de desempenho

Não negociável. O jogo tem agora dois motores e um acervo de fotografias — é aqui que o projeto pode engordar sem se dar por isso.

- 60 fps num Android de gama média de ~2021, tanto no mapa como no interior
- Carregamento inicial completo em menos de 3 s em 4G
- **Payload inicial abaixo de ~1,5 MB.** O arranque carrega o mapa 2D e nada da cena 3D
- **Carregamento por fases.** A cena 3D de uma casa carrega ao entrar nessa casa, com um ecrã de transição. As fotografias reais carregam no momento da reparação, com pré-carregamento da patologia mais provável a seguir
- **As fotografias reais são o maior peso do projeto.** Redimensionar para o máximo que o ecrã usa (largura ~1080 px), WebP qualidade 75, e nunca servir o PNG original. Os ficheiros atuais chegam a 2,4 MB cada; depois de tratados devem ficar abaixo de 150 KB. Orçamento total de fotografias, para a aldeia inteira: **abaixo de 3 MB**, carregados a pedido
- Importar o three.js por módulos via npm, nunca o *bundle* completo por CDN
- **Sem shadow maps.** Sombras de contacto falsas (planos escuros translúcidos sob os objetos)
- Uma luz direcional + uma hemisférica. Sem pós-processamento
- `devicePixelRatio` limitado a 2
- Geometria agrupada por material, ou `InstancedMesh` para elementos repetidos
- O mapa 2D em canvas com *culling* dos tiles fora do ecrã. Não desenhar a aldeia inteira a cada frame
- Libertar a cena 3D ao sair de uma casa. Cinco casas carregadas em simultâneo em memória é a forma mais fácil de rebentar um telemóvel
- Testar num telemóvel real antes de considerar qualquer fase concluída. Não no emulador

---

## 14. Supabase

Uma tabela. Insert apenas, anónimo, via RLS. O esquema muda: já não há pontuação nem recursos.

```sql
create table partidas (
  id             uuid primary key default gen_random_uuid(),
  criado_em      timestamptz not null default now(),
  aldeia_id      text not null,
  casas_total    int not null,
  casas_feitas   int not null,
  patologias     jsonb not null,  -- ["cobertura","teto","pavimento"]
  concluido      boolean not null,
  duracao_s      int not null
);
```

**Nunca gravar:** IP, user-agent, identificador de dispositivo, localização, nada que identifique uma pessoa. Zero dados pessoais mantém o projeto fora do âmbito do RGPD, o que para uma IPSS poupa trabalho e risco.

Consequência prática: **sem banner de cookies**. Analytics com Vercel Analytics ou Plausible, que não requerem consentimento. Não usar GA4.

O que interessa medir, e que o esquema permite: onde é que as pessoas abandonam (quantas casas fizeram antes de sair), quanto tempo demoram, e que patologias vêem mais.

---

## 15. Conteúdo, consentimento e limites

- **Os residentes do jogo são fictícios.** Não usar os nomes reais dos beneficiários dos relatórios. As listas de trabalhos reais podem e devem ser usadas — o vocabulário é o valor.
- As fotografias são reais e identificadas como tal. As pessoas não aparecem nelas. Ver secção 12 quanto ao consentimento.
- **Nenhum número é inventado.** Custos, totais, número de casas reabilitadas, número de voluntários: ou está confirmado num relatório, ou não entra. A secção 9 desenha o modelo de dados para que a ausência de um número seja um estado normal e não um espaço a preencher.
- A aldeia é ficcionada, composta a partir de casas reais de campos diferentes. Não lhe dar o nome de uma localidade real, para não atribuir a uma aldeia obra que não foi toda feita lá.

---

## 16. Acessibilidade mínima

- Contraste AA em todo o texto de interface
- Alvos de toque de 44 px
- `prefers-reduced-motion` respeitado
- Todo o conteúdo do jogo disponível em texto, não apenas em imagem — a nota de cada patologia explica o que se vê, e as fotografias levam texto alternativo descritivo
- Navegável por teclado no desktop, mapa incluído, mesmo não sendo o alvo principal
- A deslocação no mapa não pode exigir precisão fina: tolerância generosa no joystick e possibilidade de tocar no destino

---

## 17. Fora de âmbito na v1

Escrito para não haver dúvidas:

- Som e música
- NPCs, diálogos, missões
- Contas de utilizador, progresso guardado entre sessões, ranking
- Inglês (arquitetura preparada, strings externas; tradução não feita)
- Mais do que uma aldeia
- Primeira pessoa ou qualquer modo de andar dentro da casa
- Pagamentos ou donativos dentro do jogo
- Qualquer forma de pontuação, avaliação ou ranking do desempenho do jogador

Guardado para a v2, e continua a ser a melhor ideia que os relatórios deram: **derrapagem de custos**. Em Ansião 2025 o orçamentado foram 56 124 € e o real 64 159 €; a mão de obra saltou de 10 685 € para 17 815 €. Abrir uma parede e descobrir mais do que se contava é a mecânica que falta — e encaixa bem num jogo sem restrições, porque a surpresa não pune, informa.

---

## 18. Critérios de aceitação

A fase só está concluída quando, num telemóvel real:

- [ ] A aldeia completa percorre-se em 5 a 8 minutos
- [ ] Funciona em Chrome Android e Safari iOS, a 360 px de largura
- [ ] 60 fps estáveis no mapa e no interior
- [ ] Carrega em menos de 3 s em 4G, e a entrada numa casa demora menos de 1,5 s
- [ ] A deslocação no mapa é confortável com uma só mão
- [ ] Entrar e sair de uma casa não perde o progresso dessa casa
- [ ] Cada reparação abre a fotografia real antes/depois, e essa fotografia é da mesma casa em ambos os estados
- [ ] O antes/depois de cada reparação é distinguível dentro da cena 3D, numa captura de ecrã
- [ ] Não aparece nenhum banner de consentimento
- [ ] Nenhum custo apresentado ao jogador é inventado; todos são rastreáveis a um relatório
- [ ] O jogo lê-se corretamente com todos os campos de custo vazios
- [ ] Os três CTAs funcionam e a hierarquia é evidente
- [ ] Os testes automáticos de conteúdo passam (secção 9)
- [ ] Nenhum dado pessoal é enviado para o Supabase
- [ ] A memória não cresce ao percorrer as cinco casas seguidas

---

## 19. Ordem de trabalho sugerida

1. **Levantamento do material real, antes de qualquer código.** Organizar as fotografias por casa real, confirmar morada de cada par, verificar o consentimento, reunir os custos que existem. É isto que define quantas casas a v1 tem e que patologias são jogáveis. Fazer primeiro evita construir cinco casas para descobrir que só duas podem ser mostradas.
2. Andaime: Vite, TypeScript, three.js por módulos, deploy no Vercel a partir do primeiro dia. Ver a coisa online antes de ser bonita.
3. Mapa 2D com tilemap em JSON, colisão, deslocação e entrada em casas. Placeholders quadrados. Testar o controlo num telemóvel logo aqui — se andar é desconfortável, nada do resto interessa.
4. Cena isométrica de uma casa a partir do JSON da planta, com transição mapa ↔ casa e libertação de memória.
5. Ciclo completo de uma patologia: âncora, *bottom sheet*, inspeção, ordem técnica, reparação, sobreposição de antes/depois com fotografia real. Feio mas jogável de ponta a ponta.
6. **Testar num telemóvel. Corrigir o desempenho agora, não depois.**
7. Conteúdo: as restantes casas e patologias como dados, sem tocar em código.
8. Passo de arte: tiles da aldeia, personagem, texturas matéricas do interior, mobiliário, antes/depois na cena.
9. Relatórios de casa e de campo, CTAs, Supabase, imagem de partilha.
10. Acessibilidade, `prefers-reduced-motion`, revisão de textos.

---

## 20. Questões em aberto

Por decidir, e cada uma tem impacto no âmbito:

- Quantas casas têm par fotográfico completo **e** consentimento? É o número real de casas da v1, e pode ser menor do que 4.
- Existe decomposição de custos por intervenção, ou só o total do campo? Determina se a legenda de custo aparece na sobreposição ou só no relatório.
- Sobreposição empilhada ou cursor de arrastar entre antes e depois? Decidir por teste em telemóvel.
- Joystick virtual ou toque no destino? Implementar os dois e medir.
- A aldeia é composta ou corresponde a um campo real? A decisão atual é composta e sem nome real (secção 15); confirmar com a comunicação do Just a Change.
