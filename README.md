# Reabilita

Jogo de browser do Just a Change. Ver [reabilita-brief.md](reabilita-brief.md) — o brief manda,
este ficheiro só regista o estado do código.

## Correr

```bash
npm install
npm run assets   # gera public/fotos/ a partir de casa1/ (obrigatório antes do 1.º arranque)
npm run dev
```

`npm run build` faz typecheck e bundle. `npm run test` corre os testes de conteúdo (§9 do brief).

## Nota: o interior diverge do brief, por decisão do cliente

O brief lista o **interior isométrico** como decisão fechada (§3, «não reabrir») e põe a
**primeira pessoa fora de âmbito na v1** (§17). O interior foi na mesma feito em primeira
pessoa, a pedido explícito do cliente, para retomar a leitura do protótipo v1.

Consequências a assumir, para não haver surpresas:

- Andar em primeira pessoa num telemóvel exige **dois polegares** (andar + olhar). O
  isométrico exigia um toque. O critério de aceitação «a deslocação é confortável com uma
  só mão» (§18) passa a valer só para o mapa 2D — no interior deixa de se aplicar.
- A cena é bastante maior (a casa inteira, a rua, os vizinhos) do que uma casa em corte.
  Ver os números de desempenho abaixo; falta confirmá-los num telemóvel real.
- Enjoo: primeira pessoa com arrasto de câmara incomoda parte das pessoas. Vale a pena
  testar com gente de fora antes de publicar.

Se quiseres reverter, o isométrico está no histórico deste ficheiro e o conteúdo
(`planta`, `ancoras`) é o único que teria de mudar.

## O que está feito

Passos 2 a 6 da ordem de trabalho do brief (§19): andaime, mapa 2D, interior 3D,
ciclo completo de uma patologia, relatórios. Jogável de ponta a ponta com uma casa.

- **Mapa 2D** — tilemap em conteúdo, colisão por tile, joystick virtual **e** toque no
  destino (ambos implementados, por medir), câmara com *deadzone*, *culling* dos tiles
  fora do ecrã. O sprite da casa muda para o estado reparado quando concluída.
- **Interior em primeira pessoa** — ver a nota abaixo. Construído em blocos a partir da
  `planta`, ao jeito da v1: paredes, vãos, cobertura de duas águas com telhas
  instanciadas, soalho, teto e mobiliário. O jogador começa na rua, vê a fachada e entra.
  Toque: polegar esquerdo anda, polegar direito olha, toque curto inspeciona. Desktop:
  WASD + rato preso + `E`. Mira ao centro com etiqueta do que está sob ela.
  Colisão por grelha, raio 0,34 — o mesmo da v1.
- **Ciclo da patologia** — inspecionar → diagnóstico → reparar, com ordem técnica por
  `dependeDe` e impedimento explicado em linguagem de obra. Antes/depois em fotografia
  real, carregada só no momento da reparação, com pré-carregamento da patologia seguinte.
- **Relatórios** — de casa (ficha de obra) e de campo (tabela real de Tondela + CTAs).

### Orçamento de desempenho (§13)

| | Medido |
|---|---|
| Payload inicial | 33 kB (11,6 kB gzip) — sem three.js nem fotografias |
| `three` (chunk à parte) | 479 kB / 120 kB gzip, carregado ao entrar numa casa |
| Fotografias servidas | 262 kB no total (orçamento: 3 MB) |
| Memória em 6 ciclos entrar/sair | 11–13 MB, sem crescer; 0 canvas e 0 HUD órfãos |

**Por medir num telemóvel real** (§18): 60 fps, tempo de carregamento em 4G, conforto do
controlo com uma só mão. O critério do brief é explícito — não vale o emulador.

## O que falta, e que não é código

Por ordem de impacto no âmbito:

1. **Consentimento das fotografias** (§12). Nenhuma das fotos em `casa1/` tem, tanto quanto
   sei, consentimento para uso público. Até existir, a casa não entra. É isto que define
   quantas casas a v1 pode ter.
2. **Coerência de casa** (§12). `casa1/` mistura duas casas reais — `telhado_*` mostram a
   nº 105 (chapa lacada vermelha), `fachada_*` mostram a nº 1 (dois pisos, telha cerâmica).
   Neste protótipo estão todas montadas numa casa fictícia, o que **não pode ir para
   público**. É preciso reorganizar o material por morada, foto a foto.
3. **Resolução dos originais.** Só `fachada_*` tem 1080 px de largura. As restantes são de
   ~450–490 px, ou seja abaixo do que um telemóvel usa a toda a largura. Vão ler-se moles.
   Vale a pena procurar os originais.
4. **Recorte e nivelamento** (§12). As fotos entram num enquadramento 5:4 com `object-fit:
   cover`, recorte centrado. É o mínimo para o par se ler como uma transformação; o recorte
   definitivo de cada foto é curadoria, não CSS.
5. **URLs dos CTAs por confirmar.** `justachange.pt/voluntariado/` e `justachange.pt/all-in/`
   são suposições minhas. Confirmar com a comunicação antes de publicar.
6. **Instalação elétrica** não é patologia jogável — não tem par fotográfico (§12).

## Paleta

As cores são as do **Manual de Identidade Gráfica do Just a Change**, páginas 13
(«Cores da identidade») e 14 («Cores secundárias»), à letra.
[brand.ts](src/brand.ts) é a origem única; o `:root` do [style.css](src/style.css)
repete os mesmos valores porque o CSS não importa TypeScript, e um teste garante
que não divergem.

A identidade governa a **interface** e os elementos que representam a instituição
— o colete do voluntário, os marcadores, a mira, o céu. **Não** governa a matéria
representada: reboco, telha, soalho e azulejo continuam a sair das fotografias de
obra, como manda o brief (§11: «não inventar um estilo genérico de jogo»).
Um telhado a verde da marca seria bonito e falso.

### O logótipo

`public/marca/brandmark.png` (o ícone isolado, p. 12) e `public/marca/logo.png`
(logótipo completo, p. 8) foram extraídos do PDF do manual. Aparecem em dois sítios:

- **T-shirt do voluntário**, no mapa. Só o ícone, e só quando a personagem está
  virada para o jogador. O manual autoriza o ícone sozinho «em tamanhos muito
  reduzidos ou em contextos de pouca legibilidade» (p. 12) — que é exactamente
  o caso a 20 px.
- **Placa de azulejo na fachada**, ao lado da porta, com o logótipo completo.
  Aparece quando a fachada é reparada: na obra a placa é o último gesto.

Os dois vêm com **fundo branco**, de propósito — a t-shirt e a placa também são
brancas, por isso não é preciso recorte com transparência, que estraga o verde
claro da figura. São versionados: o PDF do manual não está no repositório, por
isso não há passo de build que os regenere. Um teste garante que não desaparecem.

Há um valor derivado, e só um: `TINTA_SUAVE` (`#4a637a`), o azul escuro clareado
para texto corrido. Existe para dar hierarquia sem descer abaixo do contraste AA.

Um teste verifica o contraste de cada par texto/fundo da interface. Foi ele que
apanhou dois problemas: creme sobre o laranja da marca dá **1,95:1** e o laranja
sobre creme dá **1,94:1** — ambos reprovam AA. Por isso o botão primário leva
texto azul escuro a 19px/800 (texto grande, 4,3:1) e a etiqueta de zona usa o
verde da identidade (5,99:1).

## Regra dos números

`custoReal` e `custoTotal` são opcionais e só se preenchem com valores confirmados de
relatórios. Não há valor por omissão nem estimativa. Hoje **nenhuma patologia tem custo
por intervenção** — só existe o total do campo de Tondela — e a interface lê-se bem assim:
a sobreposição não mostra legenda de custo e o relatório de casa remete para o total do
campo. Um teste automático guarda isto.

## Supabase

Ainda não ligado. `registarPartida()` em [main.ts](src/main.ts) monta o payload anónimo do
esquema da §14 e escreve-o na consola em `dev`. Falta credenciais e o `insert` via RLS.
Nenhum dado pessoal é recolhido — sem IP, sem user-agent, sem identificador de dispositivo.

## Atalhos de desenvolvimento

Em `npm run dev`, `window.reabilita` expõe `entrarCasa`, `sairCasa`, `abrirPatologia`,
`reparar`, `ir(x, z, yaw, pitch)` (posiciona e devolve o que fica sob a mira),
`passos(n)` (corre n passos de movimento sem depender do rAF) e `controlos()`.
Não vai para produção (`import.meta.env.DEV`).

## Estrutura

```
src/
  content/aldeia-tondela.ts   a aldeia e a casa como DADOS — o sítio para adicionar casas
  types.ts                    modelo de dados (§9 do brief)
  state.ts                    estado em memória, ordem técnica
  map/                        mapa 2D em canvas
  house/HouseScene.ts         interior em 1.ª pessoa (three.js, importado a pedido)
  house/controls.ts           andar e olhar: toque, teclado e rato
  house/hud.ts                mira, joystick e etiqueta do alvo
  house/palette.ts            cores tiradas das fotografias de obra
  ui/                         bottom sheet, antes/depois, relatórios
scripts/process-assets.mjs    redimensiona e converte as fotos para WebP
tests/conteudo.test.mjs       invariantes de conteúdo (§9)
```

Acrescentar uma casa é acrescentar um objeto em `aldeia-tondela.ts` e um bloco `C` no
tilemap. Não deve ser preciso tocar em código.
