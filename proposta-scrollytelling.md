# Reabilita — proposta de peça em scrollytelling

Alternativa ao jogo. Noventa segundos, um dedo, uma página.

Escrita para ser julgada: a copy está toda escrita. Lê-se como se lê a peça.

---

## 1. A ideia

**O dedo que desliza é o que repara.**

O scroll não é navegação — é a obra. Cada vez que o leitor desliza, uma casa real
avança do antes para o depois diante dele. Não carrega em «reparar»: faz o gesto,
e a casa muda. É a única coisa que esta peça pede, e é por isso que funciona em
qualquer telemóvel, com uma mão, sem explicação.

A tese do projeto mantém-se inteira e fica mais afiada: **o que estraga uma casa
é o que não se vê**. Aqui isso deixa de ser dito e passa a acontecer — o leitor
procura, encontra três coisas, e descobre que havia nove.

---

## 2. Os 90 segundos, batida a batida

A copy abaixo é para usar. O que está entre parênteses retos é instrução, não texto.

### 1 · A casa · 0–8 s

[Fotografia da fachada a ocupar o ecrã todo, escurecida. Sem interface.]

> **Esta casa não está abandonada.**

[scroll]

> **Alguém dorme aqui esta noite.**

[A fotografia abre para cor cheia.]

---

### 2 · Olha com atenção · 8–22 s

> Toca no que te parece mal.

[**Única interação da peça.** Três a cinco zonas tocáveis sobre a fotografia.
Cada acerto fixa um alfinete e escreve o nome técnico, tirado dos relatórios:]

- Reboco manchado e a destacar
- Caixilharia de madeira apodrecida
- Telha desalinhada, com telhas em falta

[Contador discreto a canto: «encontraste 3». Sem tempo, sem erro, sem penalização
— tocar no sítio errado não faz nada. Ao fim de ~12 s aparece «continua» para quem
não quiser procurar.]

---

### 3 · A dobradiça · 22–34 s

Esta é a batida que faz a peça. Tudo antes a prepara, tudo depois decorre dela.

> **Encontraste 3.**

[scroll]

> **Havia mais seis. Estavam por dentro.**

[A fachada desvanece e a casa abre-se — as fotografias do interior entram, uma
sobre a outra, com os nomes por cima.]

> Os voluntários também só as viram quando abriram a parede.

---

### 4 · A obra · 34–62 s

[Cinco pares antes/depois reais. **O scroll conduz a transição**: o depois entra
por cima do antes à medida que o dedo desliza. Uma linha por par, nome técnico
primeiro.]

| | |
|---|---|
| **Infiltração na cobertura** | A água entra pelo telhado e escorre para dentro de casa. |
| **Revestimento de teto em fibrocimento** | Placas com bolor, por cima de quem ali dorme. |
| **Soalho com apodrecimento das tábuas e das vigas** | O chão já não segura o pé. |
| **Ausência de base de duche ao nível do pavimento** | Para tomar banho era preciso subir um degrau. |
| **Fachada e pintura** | O reboco a cair, o frio a entrar pela caixilharia. |

[Crédito fixo e discreto, sempre visível: `Obra real — Just a Change, Tondela, 2025`.]

---

### 5 · A conta · 62–80 s

[Os números sobem à medida que se desliza. A tabela real do campo, tal e qual.]

**Financiamento do campo — Tondela**

|  | Câmara Municipal de Tondela | EDP + JAC |
|---|---|---|
| Materiais | 16 285,34 € | 9 525,82 € |
| Mão de obra | 6 646,20 € | 2 908,00 € |
| Deslocação obra voluntários | 410,00 € | — |
| Logística e gestão | 16 820,71 € | — |
| **Total parcial** | **40 162,25 €** | **12 433,82 €** |
| **Total final** | | **52 596,07 €** |

> **Foi isto que custou reabilitar estas casas.**

[scroll — a derrapagem, que é o remate do argumento da batida 3]

> Noutro campo, no mesmo ano, estavam orçamentados **56 124 €**.
>
> Custou **64 159 €**.
>
> **Abrir uma parede é descobrir mais do que se contava.**

---

### 6 · Quem fez · 80–90 s

> **Foi feito por voluntários.**
>
> O Just a Change já reabilitou mais de 530 casas.

[CTA, com hierarquia e não paridade:]

- **Quero ser voluntário** — principal
- Represento uma empresa — secundário
- Partilhar — terciário, discreto

---

## 3. O que o leitor faz

Três gestos, e só três:

1. **Desliza.** É o relógio da peça e é o verbo da obra.
2. **Toca**, uma vez, na batida 2. É a única coisa que lhe é pedida.
3. **Carrega** no CTA, se quiser.

Nada mais. Sem joystick, sem câmara, sem dois polegares, sem tutorial.

---

## 4. O que isto exige do material — e aqui está o problema

**As fotografias passam a ser tudo o que se vê.** No jogo viviam numa moldura de
~350 px; aqui ocupam o ecrã inteiro. Medi os originais:

| | largura |
|---|---|
| `fachada_antes` / `fachada_depois` | 1608 px / 1238 px — chegam |
| telhado, teto, pavimento, wc (8 ficheiros) | **344 a 488 px** |

Um telemóvel moderno pede 750 a 1290 px de largura real. Oito das dez fotografias
ficam a menos de metade disso e vão **ampliar duas a três vezes** — moles, a ecrã
cheio, sem nada a disfarçar.

**Isto é um bloqueio, não um pormenor.** No jogo dava para disfarçar. Aqui não.
É preciso ir buscar os originais ao arquivo antes de decidir seguir por este caminho.

### Os outros dois, que já conhecias

- **Consentimento.** Continua por tratar, e continua a ser o que define se isto pode
  sequer existir. As fotos estão neste momento públicas no GitHub e no site.
- **Coerência de casa.** E aqui o scrollytelling é **pior** do que o jogo: a peça
  conta a história de *uma* casa, e o material é de duas (a nº 105 nos `telhado_*`,
  a nº 1 nos `fachada_*`). Duas saídas honestas:
  - **(a)** reunir um conjunto completo de uma só casa — é o ideal e depende do arquivo;
  - **(b)** mudar o sujeito de «esta casa» para «este campo»: *«Tondela, 2025. Nove
    dias, estas casas.»* Perde-se um pouco de intimidade, ganha-se verdade, e
    desbloqueia já com o que existe.

Recomendo (b) para avançar, e (a) se o arquivo responder.

---

## 5. O que se ganha

- **Conclusão.** 90 segundos em scroll terminam-se; 5–8 minutos de jogo, em tráfego
  de redes sociais, não. É o argumento todo.
- **Um polegar**, de pé, no autocarro. O jogo em primeira pessoa pede dois.
- **Carrega quase de imediato.** Sem three.js: cerca de 400 KB contra os 471 KB só
  de motor 3D que o jogo manda hoje.
- **Funciona em todo o lado.** Sem WebGL, sem telemóveis de gama baixa a engasgar.
- **Mede-se muito melhor.** Profundidade de scroll por batida dá um funil a sério —
  sabes exactamente onde as pessoas largam. Hoje só sabes quantas casas fizeram.
- **Partilha-se.** Um link que abre e já está, em vez de um link que pede um compromisso.
- **O custo de arte desaparece.** Sem aldeia em tiles, sem interior em blocos, sem
  texturas. As fotografias são a arte.

---

## 6. O que se perde — e é a sério

Não quero vender isto barato:

- **O sítio.** A aldeia dava escala e dava Portugal. Aqui não há aldeia.
- **A agência.** Uma interação não é um jogo. O leitor é levado, não conduz.
- **A memória.** Uma peça persuade; um jogo fica. Quem jogou lembra-se de ter
  andado dentro da casa.
- **As empresas.** O público secundário do brief — empresas a avaliar teambuilding —
  é mal servido. Um jogo demonstra-se numa sala; uma peça de scroll não.
- **A novidade.** «O Just a Change fez um jogo» é notícia. «Fez uma página» não é.

Se o objectivo principal fosse as empresas, eu não proporia isto. Como o brief diz
que é **sensibilização com captação de voluntários como conversão medível**, e o
público é **rede social em telemóvel**, a troca compensa.

---

## 7. Técnica

- Uma página. HTML, CSS e um pouco de JavaScript. Sem motor 3D, sem framework.
- `IntersectionObserver` para as batidas, transições conduzidas pela posição de scroll.
- Fotografias em WebP, servidas em dois tamanhos (`srcset`), pré-carregadas uma batida
  à frente.
- **Orçamento: abaixo de 500 KB no total**, primeira pintura em menos de 1 s em 4G.
- `prefers-reduced-motion` respeitado: sem movimento, as batidas passam a ser secções
  normais, legíveis de cima a baixo.
- Tudo em texto, não só em imagem — as fotografias levam texto alternativo descritivo.
- Sem cookies, sem RGPD, como hoje.

### O que se aproveita do que já está feito

- A paleta da marca e os testes de contraste AA.
- O pipeline de processamento das fotografias.
- A tabela real de Tondela e a regra de nunca mostrar um número sem relatório por trás.
- O vocabulário técnico tirado dos relatórios — é o valor pedagógico todo.
- O logótipo extraído do manual.

Deita-se fora o three.js, o mapa em tiles, a primeira pessoa e a colisão. Cerca de
1700 das 2775 linhas.

---

## 8. O que fica por decidir

1. **«Esta casa» ou «este campo»?** Ver secção 4. Decide-se com o arquivo fotográfico.
2. **Os originais existem em resolução maior?** Se não existirem, esta proposta
   enfraquece bastante e vale a pena reconsiderar.
3. **Contar ou não contar.** «Encontraste 3» é avaliação, e o brief diz que o jogo
   não avalia (§13). Acho que aqui se justifica, porque o número não é uma nota — é
   a montagem da surpresa, e ninguém encontra as nove. Mas é decisão da comunicação.
4. **Isto substitui o jogo ou convive com ele?** A peça pode ser a porta de entrada
   em rede social e o jogo o destino para quem quer mais. Custa manter os dois.

---

## 9. Ordem de trabalho

1. **Arquivo fotográfico.** Originais em resolução, coerência por casa, consentimento
   para uso público. **Antes de qualquer código**, outra vez — é isto que decide se há
   peça e de que tamanho.
2. Protótipo das batidas 1 a 3 com as fotos que existem. É aí que se sabe se a
   dobradiça funciona. Se não funcionar, nada do resto interessa.
3. Teste com cinco pessoas de fora, num telemóvel. Medir se chegam ao fim.
4. Batidas 4 a 6, números, CTA.
5. Revisão de texto com a comunicação do Just a Change.
6. Acessibilidade, `prefers-reduced-motion`, medição.

O que domina o esforço é o passo 1 e a curadoria das imagens — não o código.

---

## 10. O que o protótipo mostrou

Construí a peça inteira — as seis batidas — em `peca.html`. Três coisas que só
apareceram depois de estar a funcionar:

**O limpa-vidros aumenta a fasquia das fotografias, não a baixa.** Com o antes e o
depois lado a lado, separados por uma costura, a diferença de luz salta à vista: o
antes da cobertura está ao sol, o depois com céu carregado, e os enquadramentos não
coincidem. Empilhadas no jogo isto passava; aqui lê-se como duas fotografias e não
como uma transformação — exactamente o que o brief avisa na §12. **O nivelamento de
exposição e o alinhamento do ponto de vista deixam de ser desejáveis e passam a ser
obrigatórios.**

**A batida de procurar não pode cortar a fotografia.** Ao princípio pus a fachada a
ocupar o ecrã todo, como nas outras batidas, e as zonas tocáveis deixaram de bater
certo com o que apontavam — a janela de caixilharia podre nem sequer estava visível,
porque num ecrã de telemóvel um retrato corta as laterais de uma fotografia
horizontal. Nesta batida a casa aparece inteira, e as coordenadas passaram a ser
percentagens **da fotografia**, não do ecrã.

**O peso confirma-se.** 23 KB de código, 284 KB de fotografias, 56 KB de logótipo:
**cerca de 363 KB**, dentro do orçamento. O jogo manda 481 KB só de motor 3D.

**O que fica por afinar:** a peça tem 18,5 ecrãs de scroll. Isso são 90 segundos a
ler com atenção, ou 40 a passar o dedo depressa. É a primeira coisa a cronometrar
com gente de fora — os comprimentos de cada batida estão num só sítio no código,
feitos para se mexer.

---

## 11. A minha recomendação, em duas linhas

Avançar para o protótipo das batidas 1 a 3, com o sujeito «este campo», **assim que
o arquivo responder sobre resolução e consentimento**. Se a dobradiça funcionar com
cinco pessoas de fora, o resto é execução.

Se o arquivo não tiver melhores fotografias, digo-o já: esta proposta perde o seu
melhor argumento e volto a pôr o jogo em cima da mesa.
